"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ImagePlus, Plus, X } from "lucide-react";
import { saveProject, uploadImage, type SaveState } from "@/app/admin/actions";
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type ProjectCategory,
  type ProjectInput,
} from "@/lib/schemas";
import { Markdown } from "@/components/projects/markdown";
import { cn } from "@/lib/utils";

type Draft = ProjectInput;

export const emptyDraft: Draft = {
  slug: "",
  title: "",
  summary: "",
  body_md: "## Problem\n\n\n## My role\n\n\n## Approach\n\n\n## Results\n\n",
  order: 100,
  status: "shipped",
  category: ["AI Platform"],
  tags: [],
  featured: false,
  published: false,
  award: null,
  role: null,
  team_size: null,
  repo_url: null,
  demo_url: null,
  cover_path: "",
  gallery_paths: [],
  metrics: [],
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

const input =
  "mt-1.5 w-full rounded-md border border-line bg-sunken px-3 py-2 text-sm text-foreground focus:border-signal focus:outline-none aria-invalid:border-destructive";
const label = "text-sm font-medium";

export function ProjectEditor({ initial }: { initial: Draft }) {
  const isNew = !initial.id;
  const [d, setD] = useState<Draft>(initial);
  const [tagText, setTagText] = useState(initial.tags.join(", "));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [state, action, saving] = useActionState<SaveState, FormData>(saveProject, {
    status: "idle",
  });
  const body = useRef<HTMLTextAreaElement>(null);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const err = (k: string) => state.fieldErrors?.[k];
  const nullable = (v: string) => (v.trim() === "" ? null : v.trim());

  const payload: Draft = {
    ...d,
    tags: tagText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  };

  const insertAtCursor = (text: string) => {
    const el = body.current;
    const at = el ? el.selectionStart : d.body_md.length;
    set("body_md", d.body_md.slice(0, at) + text + d.body_md.slice(at));
  };

  return (
    <form action={action} className="space-y-10">
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />
      <input type="hidden" name="previousSlug" value={initial.slug} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="font-mono text-xs tracking-widest text-muted-foreground uppercase hover:text-signal"
          >
            ← All projects
          </Link>
          <h1 className="mt-2 text-h2 font-semibold tracking-tight">
            {isNew ? "New project" : d.title || "Untitled"}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {!isNew && d.published ? (
            <Link
              href={`/projects/${initial.slug}`}
              target="_blank"
              className="font-mono text-xs text-muted-foreground uppercase hover:text-signal"
            >
              View live ↗
            </Link>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center rounded-md bg-signal px-5 text-sm font-medium text-signal-ink disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={cn("text-sm", state.status === "error" ? "text-destructive" : "text-ok")}
      >
        {state.message ?? ""}
      </p>

      {/* Basics */}
      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="readout mb-4">Basics</legend>
        <Field id="title" labelText="Title" error={err("title")}>
          <input
            id="title"
            className={input}
            value={d.title}
            maxLength={120}
            aria-invalid={!!err("title") || undefined}
            onChange={(e) => {
              set("title", e.target.value);
              if (!slugTouched) set("slug", slugify(e.target.value));
            }}
          />
        </Field>
        <Field
          id="slug"
          labelText="Slug (URL)"
          error={err("slug")}
          hint={`/projects/${d.slug || "…"}`}
        >
          <input
            id="slug"
            className={cn(input, "font-mono")}
            value={d.slug}
            aria-invalid={!!err("slug") || undefined}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", slugify(e.target.value));
            }}
          />
        </Field>
        <Field
          id="summary"
          labelText="Summary (card text)"
          error={err("summary")}
          hint={`${d.summary.length}/200`}
          className="md:col-span-2"
        >
          <textarea
            id="summary"
            className={input}
            rows={2}
            maxLength={200}
            value={d.summary}
            aria-invalid={!!err("summary") || undefined}
            onChange={(e) => set("summary", e.target.value)}
          />
        </Field>
        <Field id="status" labelText="Status">
          <select
            id="status"
            className={input}
            value={d.status}
            onChange={(e) => set("status", e.target.value as Draft["status"])}
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field id="order" labelText="Order (lower = first)">
          <input
            id="order"
            type="number"
            className={input}
            value={d.order}
            onChange={(e) => set("order", Number(e.target.value) || 0)}
          />
        </Field>
        <div className="md:col-span-2">
          <p className={label}>Categories</p>
          <div className="mt-2 flex flex-wrap gap-4">
            {PROJECT_CATEGORIES.map((c) => (
              <label key={c} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="accent-[var(--signal)]"
                  checked={d.category.includes(c)}
                  onChange={(e) =>
                    set(
                      "category",
                      e.target.checked
                        ? [...d.category, c]
                        : d.category.filter((x: ProjectCategory) => x !== c),
                    )
                  }
                />
                {c}
              </label>
            ))}
          </div>
          {err("category") ? (
            <p className="mt-1 text-xs text-destructive">Pick at least one category.</p>
          ) : null}
        </div>
        <Field
          id="tags"
          labelText="Tags (comma-separated)"
          error={err("tags")}
          className="md:col-span-2"
        >
          <input
            id="tags"
            className={input}
            value={tagText}
            onChange={(e) => setTagText(e.target.value)}
          />
        </Field>
        <div className="flex flex-wrap gap-6 md:col-span-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-[var(--signal)]"
              checked={d.published}
              onChange={(e) => set("published", e.target.checked)}
            />
            Published (visible on the site)
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-[var(--signal)]"
              checked={d.featured}
              onChange={(e) => set("featured", e.target.checked)}
            />
            Featured on the home page
          </label>
        </div>
      </fieldset>

      {/* Context */}
      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="readout mb-4">Context (optional)</legend>
        <Field id="award" labelText="Award" error={err("award")}>
          <input
            id="award"
            className={input}
            value={d.award ?? ""}
            onChange={(e) => set("award", nullable(e.target.value))}
          />
        </Field>
        <Field id="role" labelText="My role" error={err("role")} hint="Never name teammates.">
          <input
            id="role"
            className={input}
            value={d.role ?? ""}
            onChange={(e) => set("role", nullable(e.target.value))}
          />
        </Field>
        <Field id="team_size" labelText="Team size" error={err("team_size")}>
          <input
            id="team_size"
            type="number"
            min={1}
            max={50}
            className={input}
            value={d.team_size ?? ""}
            onChange={(e) => set("team_size", e.target.value ? Number(e.target.value) : null)}
          />
        </Field>
        <Field id="repo_url" labelText="Repo URL" error={err("repo_url")}>
          <input
            id="repo_url"
            type="url"
            className={input}
            value={d.repo_url ?? ""}
            onChange={(e) => set("repo_url", nullable(e.target.value))}
          />
        </Field>
        <Field id="demo_url" labelText="Demo URL" error={err("demo_url")}>
          <input
            id="demo_url"
            type="url"
            className={input}
            value={d.demo_url ?? ""}
            onChange={(e) => set("demo_url", nullable(e.target.value))}
          />
        </Field>
        <Field
          id="cover_path"
          labelText="Cover image path"
          error={err("cover_path")}
          hint="Set by “Use as cover” below, or a /images/… path."
        >
          <input
            id="cover_path"
            className={cn(input, "font-mono")}
            value={d.cover_path}
            onChange={(e) => set("cover_path", e.target.value.trim())}
          />
        </Field>
      </fieldset>

      {/* Metrics */}
      <fieldset>
        <legend className="readout mb-4">Metrics (only numbers you can source)</legend>
        <div className="space-y-2">
          {d.metrics.map((m, i) => (
            <div key={i} className="flex gap-2">
              <input
                aria-label={`Metric ${i + 1} value`}
                placeholder="348"
                className={cn(input, "mt-0 w-32 font-mono")}
                value={m.value}
                onChange={(e) =>
                  set(
                    "metrics",
                    d.metrics.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)),
                  )
                }
              />
              <input
                aria-label={`Metric ${i + 1} label`}
                placeholder="automated tests in CI"
                className={cn(input, "mt-0 flex-1")}
                value={m.label}
                onChange={(e) =>
                  set(
                    "metrics",
                    d.metrics.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                  )
                }
              />
              <button
                type="button"
                aria-label={`Remove metric ${i + 1}`}
                onClick={() =>
                  set(
                    "metrics",
                    d.metrics.filter((_, j) => j !== i),
                  )
                }
                className="inline-flex size-9 items-center justify-center rounded-md border border-line text-muted-foreground hover:text-destructive"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          ))}
        </div>
        {err("metrics") ? <p className="mt-1 text-xs text-destructive">{err("metrics")}</p> : null}
        <button
          type="button"
          onClick={() => set("metrics", [...d.metrics, { label: "", value: "" }])}
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground uppercase hover:text-signal"
        >
          <Plus className="size-3.5" aria-hidden /> Add metric
        </button>
      </fieldset>

      {/* Images */}
      <ImageUploader
        slug={d.slug}
        onUploaded={(path, alt, asCover) => {
          if (asCover) set("cover_path", path);
          set("gallery_paths", [...d.gallery_paths, path]);
          insertAtCursor(`\n\n![${alt.replace(/[[\]]/g, "")}](${path})\n\n`);
        }}
      />

      {/* Body */}
      <fieldset>
        <legend className="readout mb-4">Case study (Markdown)</legend>
        <div role="tablist" aria-label="Editor mode" className="mb-3 flex gap-1">
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-md px-3 py-1.5 font-mono text-xs uppercase",
                tab === t
                  ? "bg-signal text-signal-ink"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        {err("body_md") ? <p className="mb-2 text-xs text-destructive">{err("body_md")}</p> : null}
        <div className="grid gap-6 lg:grid-cols-2">
          <textarea
            ref={body}
            aria-label="Case study Markdown"
            className={cn(
              input,
              "mt-0 min-h-[32rem] font-mono text-[0.8rem] leading-relaxed",
              tab === "preview" && "max-lg:hidden",
            )}
            value={d.body_md}
            aria-invalid={!!err("body_md") || undefined}
            onChange={(e) => set("body_md", e.target.value)}
          />
          <div
            className={cn(
              "max-h-[40rem] overflow-y-auto rounded-md border border-line p-5",
              tab === "write" && "max-lg:hidden",
            )}
          >
            <Markdown source={d.body_md} />
          </div>
        </div>
      </fieldset>
    </form>
  );
}

function Field({
  id,
  labelText,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  labelText: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={label}>
        {labelText}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="mt-1 font-mono text-xs text-dim">{hint}</p>
      ) : null}
    </div>
  );
}

function ImageUploader({
  slug,
  onUploaded,
}: {
  slug: string;
  onUploaded: (path: string, alt: string, asCover: boolean) => void;
}) {
  const [alt, setAlt] = useState("");
  const [asCover, setAsCover] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const file = useRef<HTMLInputElement>(null);

  const upload = () => {
    const f = file.current?.files?.[0];
    if (!f) return setMsg("Choose an image first.");
    if (alt.trim().length < 3) return setMsg("Alt text is required.");
    const fd = new FormData();
    fd.set("file", f);
    fd.set("slug", slug);
    fd.set("alt", alt);
    start(async () => {
      const r = await uploadImage(fd);
      if (!r.ok) return setMsg(r.message);
      onUploaded(r.path, alt.trim(), asCover);
      setMsg("Uploaded (converted to WebP) and inserted into the case study.");
      setAlt("");
      if (file.current) file.current.value = "";
    });
  };

  return (
    <fieldset className="rounded-xl border border-line p-5">
      <legend className="readout px-2">Add an image</legend>
      <p className="text-xs text-muted-foreground">
        Diagrams or your own screenshots only: no results screenshots, posters or photos with other
        people.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
        <div>
          <label htmlFor="img-file" className={label}>
            File (≤ 4 MB)
          </label>
          <input
            id="img-file"
            ref={file}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            className="mt-1.5 block w-full text-sm"
          />
        </div>
        <div>
          <label htmlFor="img-alt" className={label}>
            Alt text (required)
          </label>
          <input
            id="img-alt"
            className={input}
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Architecture: client → gateway → providers"
          />
        </div>
        <button
          type="button"
          disabled={pending || !slug}
          onClick={upload}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong px-4 text-sm hover:border-signal hover:text-signal disabled:opacity-50"
        >
          <ImagePlus className="size-4" aria-hidden />
          {pending ? "Uploading…" : "Upload & insert"}
        </button>
      </div>
      <label className="mt-3 inline-flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="accent-[var(--signal)]"
          checked={asCover}
          onChange={(e) => setAsCover(e.target.checked)}
        />
        Also use as the cover image
      </label>
      <p role="status" aria-live="polite" className="mt-2 text-xs text-muted-foreground">
        {!slug ? "Set a title/slug before uploading." : (msg ?? "")}
      </p>
    </fieldset>
  );
}
