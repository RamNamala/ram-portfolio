import { getSupabasePublicConfig } from "@/lib/env";

export const PROJECT_IMAGES_BUCKET = "project-images";

/**
 * Resolve a stored image path to a URL.
 *  - "/images/…"   → file committed in public/ (e.g. academic SVG diagrams)
 *  - "https://…"   → used as-is
 *  - "covers/x.webp" → Supabase Storage public URL (project-images bucket)
 * Returns null for empty paths or when Storage isn't configured.
 */
export function projectImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("/") || /^https?:\/\//.test(path)) return path;
  const cfg = getSupabasePublicConfig();
  if (!cfg) return null;
  const clean = path.replace(/^\/+/, "");
  return `${cfg.url}/storage/v1/object/public/${PROJECT_IMAGES_BUCKET}/${clean}`;
}
