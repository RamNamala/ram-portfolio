import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { profile } from "@/content/profile";
import { PROJECTS_TAG, getPublishedProjects } from "@/lib/data/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag(PROJECTS_TAG);
  const base = profile.siteUrl;
  const projects = await getPublishedProjects();
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/projects`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/resume`, changeFrequency: "monthly", priority: 0.6 },
    ...projects.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: "yearly" as const,
      priority: p.featured ? 0.7 : 0.5,
    })),
  ];
}
