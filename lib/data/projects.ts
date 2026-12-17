import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import snapshotJson from "@/content/snapshot/projects.json";
import { projectSchema, projectSnapshotSchema, type Project } from "@/lib/schemas";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Projects data layer — the "never-down" design (CLAUDE.md):
 *  1. Public pages read through cached functions ('use cache' + cacheLife
 *     'hours' + cacheTag 'projects'), never per visitor request.
 *  2. Inside the cache scope we try Supabase (anon, RLS → published only)
 *     with a short timeout.
 *  3. Any failure (not configured, paused, network, invalid data) falls back
 *     to content/snapshot/projects.json and logs a warning.
 * Admin saves invalidate with updateTag('projects') (Phase 9).
 */

export const PROJECTS_TAG = "projects";
const SUPABASE_TIMEOUT_MS = 5000;

export type ProjectsSource = "supabase" | "snapshot";

function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

function readSnapshot(): Project[] {
  const parsed = projectSnapshotSchema.safeParse(snapshotJson);
  if (!parsed.success) {
    console.error("[projects] snapshot file is invalid:", z.prettifyError(parsed.error));
    return [];
  }
  return sortProjects(parsed.data.projects.filter((p) => p.published));
}

async function fetchFromSupabase(): Promise<Project[]> {
  const client = createPublicClient();
  if (!client) throw new Error("Supabase is not configured");

  const { data, error } = await client
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("order", { ascending: true })
    .abortSignal(AbortSignal.timeout(SUPABASE_TIMEOUT_MS));

  if (error) throw new Error(error.message);

  // Validate each row; skip (and report) any that don't match the schema
  // rather than taking the whole site down.
  const rows: Project[] = [];
  for (const row of data ?? []) {
    const parsed = projectSchema.safeParse(row);
    if (parsed.success) rows.push(parsed.data);
    else
      console.warn(
        `[projects] skipping invalid row ${String((row as { slug?: unknown }).slug)}:`,
        z.prettifyError(parsed.error),
      );
  }
  return rows;
}

async function loadPublishedProjects(): Promise<{ projects: Project[]; source: ProjectsSource }> {
  try {
    const projects = await fetchFromSupabase();
    return { projects: sortProjects(projects), source: "supabase" };
  } catch (err) {
    console.warn(
      `[projects] Supabase unavailable (${err instanceof Error ? err.message : String(err)}); using snapshot.`,
    );
    return { projects: readSnapshot(), source: "snapshot" };
  }
}

/** All published projects, ordered. Cached (~1h), tagged 'projects'. */
export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PROJECTS_TAG);
  const { projects } = await loadPublishedProjects();
  return projects;
}

/** Featured projects for the home page bento grid. */
export async function getFeaturedProjects(): Promise<Project[]> {
  const all = await getPublishedProjects();
  return all.filter((p) => p.featured);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const all = await getPublishedProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getProjectSlugs(): Promise<string[]> {
  const all = await getPublishedProjects();
  return all.map((p) => p.slug);
}

/** Previous/next navigation for the case-study footer ("Next project"). */
export async function getAdjacentProjects(slug: string) {
  const all = await getPublishedProjects();
  const i = all.findIndex((p) => p.slug === slug);
  if (i === -1 || all.length < 2) return { next: null as Project | null };
  return { next: all[(i + 1) % all.length] ?? null };
}
