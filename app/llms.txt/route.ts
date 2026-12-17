import { cacheLife, cacheTag } from "next/cache";
import { certifications } from "@/content/certifications";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { skillGroups } from "@/content/skills";
import { PROJECTS_TAG, getPublishedProjects } from "@/lib/data/projects";

/**
 * /llms.txt: a plain-text summary for AI assistants and crawlers
 * (llmstxt.org format). Same facts as the site; no phone, no education dates.
 */
async function build(): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag(PROJECTS_TAG);
  const base = profile.siteUrl;
  const projects = await getPublishedProjects();
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.headline}. ${profile.valueStatement}`,
    "",
    `Location: ${profile.location}. Email: ${profile.email}. Open to AI Engineer, Agentic AI Engineer and Forward Deployed AI Engineer roles.`,
    "",
    "## Experience",
    "",
    ...experience.flatMap((r) => [
      `### ${r.title}, ${r.company} (${r.start} – ${r.end})`,
      "",
      r.summary,
      "",
      ...r.highlights.map((h) => `- ${h.metric} ${h.text}`),
      "",
    ]),
    "## Projects",
    "",
    ...projects.map((p) => `- [${p.title}](${base}/projects/${p.slug}): ${p.summary}`),
    "",
    "## Skills",
    "",
    ...skillGroups.map((g) => `- ${g.label}: ${g.skills.join(", ")}`),
    "",
    "## Certifications",
    "",
    ...certifications.map(
      (c) => `- ${c.name} (${c.issuer})${c.status === "in-progress" ? ", in progress" : ""}`,
    ),
    "",
    "## Links",
    "",
    `- [Resume (PDF)](${base}${profile.resume.href})`,
    `- [All projects](${base}/projects)`,
    `- [LinkedIn](${profile.links.linkedin})`,
    `- [GitHub](${profile.links.github})`,
    "",
  ];
  return lines.join("\n");
}

export async function GET() {
  return new Response(await build(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
