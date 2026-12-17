/**
 * pnpm seed — upsert the starting projects (content/seed/projects.ts) into
 * Supabase by slug, uploading any local cover/gallery files to the
 * project-images bucket. Safe to run repeatedly. Then run `pnpm snapshot`.
 */
import { readFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { z } from "zod";
import { projectInputSchema } from "../lib/schemas.ts";
import { projectSeeds } from "../content/seed/projects.ts";
import { serviceClient } from "./_supabase-admin.ts";

const BUCKET = "project-images";
const MIME: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

const supabase = serviceClient();

async function upload(slug: string, file: string): Promise<string> {
  const ext = extname(file).toLowerCase();
  const contentType = MIME[ext];
  if (!contentType) throw new Error(`Unsupported image type: ${file}`);
  const key = `${slug}/${basename(file)}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(key, readFileSync(file), { contentType, upsert: true });
  if (error) throw new Error(`upload ${file}: ${error.message}`);
  return key;
}

if (projectSeeds.length === 0) {
  console.log("seed: content/seed/projects.ts is empty (filled in Phase 4). Nothing to do.");
  process.exit(0);
}

let ok = 0;
for (const seed of projectSeeds) {
  const { coverFile, galleryFiles, ...fields } = seed;
  const row = { ...fields };
  if (coverFile) row.cover_path = await upload(fields.slug, coverFile);
  if (galleryFiles?.length) {
    row.gallery_paths = [];
    for (const f of galleryFiles) row.gallery_paths.push(await upload(fields.slug, f));
  }

  const parsed = projectInputSchema.safeParse(row);
  if (!parsed.success) {
    console.error(`seed: ${fields.slug} invalid:\n` + z.prettifyError(parsed.error));
    process.exit(1);
  }

  const { error } = await supabase.from("projects").upsert(parsed.data, { onConflict: "slug" });
  if (error) {
    console.error(`seed: ${fields.slug}: ${error.message}`);
    process.exit(1);
  }
  ok++;
  console.log(`seed: upserted ${fields.slug}`);
}
console.log(`seed: done (${ok} project(s)). Now run: pnpm snapshot`);
