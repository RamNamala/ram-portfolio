import { profileSchema, type Profile } from "@/lib/schemas";

/**
 * Identity and top-level links. Facts come only from PROMPT.md §3 and the
 * resumes in _source/. No phone number anywhere on the public site.
 * Impact stats are filled in Phase 4 (Content).
 */
export const profile: Profile = profileSchema.parse({
  name: "Ram Kishore Namala",
  shortName: "RKN",
  headline: "AI / ML Engineer — LLM platforms, agentic systems, production RAG",
  valueStatement:
    "I build and run production LLM systems (gateways, agents, retrieval and evaluation) for regulated enterprise environments.",
  location: "Dallas, TX",
  email: "ramkishorenamala@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/ramkishore-namala",
    github: "https://github.com/RamNamala",
  },
  resume: {
    href: "/resume/ram-kishore-namala-ai-engineer.pdf",
    label: "Download resume",
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  impact: [],
});

/** In-page anchors for the home page, in PROMPT.md §6 order. */
export const homeNav = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;
