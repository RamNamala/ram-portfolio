import type { ProjectInput } from "../../lib/schemas.ts";

/**
 * Seed data for the five starting projects (three current, two academic).
 * Filled in Phase 4 from the facts in PROMPT.md §3 only.
 *
 * Optional `coverFile` / `galleryFiles` point to local files (relative to the
 * repo root) that the seed script uploads to the project-images bucket.
 * Paths starting with "/" in cover_path/gallery_paths are served from public/.
 */
export type ProjectSeed = Omit<ProjectInput, "id"> & {
  coverFile?: string;
  galleryFiles?: string[];
};

export const projectSeeds: ProjectSeed[] = [];
