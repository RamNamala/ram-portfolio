import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { skillGroups } from "@/content/skills";
import type { Project } from "@/lib/schemas";

/** schema.org Person for the home page. Public facts only (no phone). */
export function personJsonLd() {
  const current = experience.find((r) => r.end === "Present");
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${profile.siteUrl}/#person`,
    name: profile.name,
    url: profile.siteUrl,
    email: `mailto:${profile.email}`,
    jobTitle: "AI Engineer",
    description: profile.valueStatement,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dallas",
      addressRegion: "TX",
      addressCountry: "US",
    },
    ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
    sameAs: [profile.links.linkedin, profile.links.github],
    knowsAbout: skillGroups.flatMap((g) => g.skills).slice(0, 24),
  };
}

/** schema.org CreativeWork for a project case study. */
export function projectJsonLd(p: Project) {
  const url = `${profile.siteUrl}/projects/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": p.repo_url ? "SoftwareSourceCode" : "CreativeWork",
    name: p.title,
    description: p.summary,
    url,
    keywords: p.tags.join(", "),
    author: { "@type": "Person", "@id": `${profile.siteUrl}/#person`, name: profile.name },
    dateModified: p.updated_at,
    ...(p.repo_url ? { codeRepository: p.repo_url } : {}),
    ...(p.award ? { award: p.award } : {}),
  };
}
