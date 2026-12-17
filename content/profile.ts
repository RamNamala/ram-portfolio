import { profileSchema, type Profile } from "@/lib/schemas";

/**
 * Identity and top-level links. Facts come only from PROMPT.md §3 and the
 * resumes in _source/. No phone number anywhere on the public site.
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
  // Trimmed of stray trailing dots/slashes so a pasted value can't break links.
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000")
    .trim()
    .replace(/[./]+$/, ""),
  // Professional metrics only, exactly as the resumes state them.
  impact: [
    { value: 45, suffix: "K+", label: "daily requests served", source: "aetna" },
    { value: 250, suffix: "K+", label: "policy & clinical docs indexed", source: "aetna" },
    { value: 38, suffix: "%", label: "lower P95 latency (1.85s → 1.14s)", source: "aetna" },
    { value: 30, prefix: ">", suffix: "%", label: "lower token & compute spend", source: "aetna" },
    {
      value: 1.8,
      decimals: 1,
      suffix: "M+",
      label: "unstructured documents processed",
      source: "opentext",
    },
    { value: 650, suffix: "+", label: "req/s at 99.9% uptime", source: "opentext" },
  ],
});

/** In-page anchors for the home page, in PROMPT.md §6 order. */
export const homeNav = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
] as const;
