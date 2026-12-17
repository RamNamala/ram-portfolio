import { getProjectBySlug, getProjectSlugs } from "@/lib/data/projects";
import { OG_SIZE, ogCard } from "@/lib/og";

export const alt = "Project case study by Ram Kishore Namala";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) {
    return ogCard({ eyebrow: "Projects", title: "Project not found", subtitle: "" });
  }
  return ogCard({
    eyebrow: `Case study · ${p.category.join(" · ")}`,
    title: p.title,
    subtitle: p.summary,
    chips: p.metrics.length > 0 ? p.metrics.map((m) => `${m.value} ${m.label}`) : p.tags,
  });
}
