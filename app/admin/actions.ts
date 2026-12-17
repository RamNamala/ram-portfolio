"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth";
import { PROJECTS_TAG } from "@/lib/data/projects";
import { PROJECT_IMAGES_BUCKET } from "@/lib/images";
import { findPrivacyIssues } from "@/lib/privacy";
import { projectInputSchema, type ProjectInput } from "@/lib/schemas";

/**
 * Admin Server Actions. Every action re-checks the admin (check #2), then
 * writes through the cookie session client so RLS applies (check #3).
 * After project writes: updateTag('projects') so public pages show the
 * change on the next request (no hourly wait).
 */

export type SaveState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

function refreshPublic(...slugs: (string | null | undefined)[]) {
  updateTag(PROJECTS_TAG);
  revalidatePath("/");
  revalidatePath("/projects");
  for (const s of new Set(slugs.filter(Boolean))) revalidatePath(`/projects/${s}`);
}

export async function saveProject(_prev: SaveState, form: FormData): Promise<SaveState> {
  const { supabase } = await requireAdminAction();

  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("payload") ?? ""));
  } catch {
    return { status: "error", message: "The form data couldn't be read. Reload and try again." };
  }
  const parsed = projectInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors };
  }
  const input: ProjectInput = parsed.data;

  // Privacy rule: no teammate names, roll numbers or phone numbers.
  const issues = findPrivacyIssues({
    title: input.title,
    summary: input.summary,
    body_md: input.body_md,
    award: input.award ?? "",
    role: input.role ?? "",
    tags: input.tags.join(" "),
    metrics: input.metrics.map((m) => `${m.label} ${m.value}`).join(" "),
  });
  if (issues && issues.length > 0) {
    const fieldErrors: Record<string, string> = {};
    for (const i of issues) {
      fieldErrors[i.field] =
        i.kind === "name"
          ? "Contains a teammate's name. Use “my team” or “a team of N”."
          : "Contains a roll number or phone number.";
    }
    return {
      status: "error",
      message: "Not saved: privacy rule. Remove the flagged text (see fields).",
      fieldErrors,
    };
  }

  const { id, ...row } = input;
  const previousSlug = String(form.get("previousSlug") ?? "") || null;

  if (id) {
    const { error } = await supabase.from("projects").update(row).eq("id", id);
    if (error) return { status: "error", message: dbMessage(error.message) };
    refreshPublic(previousSlug, row.slug);
    return { status: "ok", message: row.published ? "Saved and live." : "Saved as a draft." };
  }

  const { data, error } = await supabase.from("projects").insert(row).select("id").single();
  if (error || !data) return { status: "error", message: dbMessage(error?.message) };
  refreshPublic(row.slug);
  redirect(`/admin/projects/${data.id}?created=1`);
}

function dbMessage(msg: string | undefined): string {
  if (msg?.includes("duplicate key") && msg.includes("slug")) return "That slug is already used.";
  return `Database error: ${msg ?? "unknown"}`;
}

const idSchema = z.uuid();

export async function setPublished(id: string, published: boolean) {
  const { supabase } = await requireAdminAction();
  const pid = idSchema.parse(id);
  const { data, error } = await supabase
    .from("projects")
    .update({ published })
    .eq("id", pid)
    .select("slug")
    .single();
  if (error) throw new Error(error.message);
  refreshPublic(data?.slug);
}

export async function setFeatured(id: string, featured: boolean) {
  const { supabase } = await requireAdminAction();
  const pid = idSchema.parse(id);
  const { error } = await supabase.from("projects").update({ featured }).eq("id", pid);
  if (error) throw new Error(error.message);
  refreshPublic();
}

/** Swap `order` with the neighbour above/below. */
export async function moveProject(id: string, direction: "up" | "down") {
  const { supabase } = await requireAdminAction();
  const pid = idSchema.parse(id);
  const { data, error } = await supabase.from("projects").select("id, order").order("order");
  if (error || !data) throw new Error(error?.message ?? "No projects");
  const rows = data as { id: string; order: number }[];
  const i = rows.findIndex((r) => r.id === pid);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rows.length) return;
  const a = rows[i].order;
  let b = rows[j].order;
  if (a === b) b = direction === "up" ? a - 1 : a + 1; // break ties
  const r1 = await supabase.from("projects").update({ order: b }).eq("id", rows[i].id);
  const r2 = await supabase.from("projects").update({ order: a }).eq("id", rows[j].id);
  if (r1.error || r2.error) throw new Error((r1.error ?? r2.error)?.message);
  refreshPublic();
}

export async function deleteProject(id: string) {
  const { supabase } = await requireAdminAction();
  const pid = idSchema.parse(id);
  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", pid)
    .select("slug")
    .single();
  if (error) throw new Error(error.message);
  refreshPublic(data?.slug);
}

/* ------------------------------ images ------------------------------ */

export type UploadResult = { ok: true; path: string } | { ok: false; message: string };

const MAX_UPLOAD = 4 * 1024 * 1024;

/**
 * Convert an upload to WebP (max 2000px wide, EXIF/GPS stripped by sharp)
 * and store it as <slug>/<random>.webp. The original file name is never
 * used (privacy rule: no names in file names).
 */
export async function uploadImage(form: FormData): Promise<UploadResult> {
  const { supabase } = await requireAdminAction();
  const file = form.get("file");
  const slug = String(form.get("slug") ?? "");
  const alt = String(form.get("alt") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose an image." };
  if (!/^image\/(png|jpe?g|webp|avif|gif)$/.test(file.type))
    return { ok: false, message: "Use PNG, JPEG, WebP, AVIF or GIF." };
  if (file.size > MAX_UPLOAD) return { ok: false, message: "Images must be under 4 MB." };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    return { ok: false, message: "Set a valid slug before uploading." };
  if (alt.length < 3) return { ok: false, message: "Alt text is required (describe the image)." };
  const altIssues = findPrivacyIssues({ alt });
  if (altIssues && altIssues.length > 0)
    return { ok: false, message: "Alt text fails the privacy rule (a name or ID)." };

  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 2000, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return { ok: false, message: "That file couldn't be read as an image." };
  }

  const path = `${slug}/${Date.now().toString(36)}-${randomUUID().slice(0, 8)}.webp`;
  const { error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .upload(path, webp, { contentType: "image/webp", upsert: false });
  if (error) return { ok: false, message: `Upload failed: ${error.message}` };
  return { ok: true, path };
}

/* ----------------------------- messages ----------------------------- */

export async function deleteMessage(id: string) {
  const { supabase } = await requireAdminAction();
  const mid = idSchema.parse(id);
  const { error } = await supabase.from("contact_messages").delete().eq("id", mid);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/messages");
}

/* ------------------------------- auth ------------------------------- */

export async function signOut() {
  const { supabase } = await requireAdminAction();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
