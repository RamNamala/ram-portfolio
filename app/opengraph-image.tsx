import { profile } from "@/content/profile";
import { OG_SIZE, ogCard } from "@/lib/og";

export const alt = `${profile.name}, AI Engineer: LLM platforms, agentic systems and production RAG`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "AI Engineer · portfolio",
    title: profile.name,
    subtitle: profile.valueStatement,
    chips: ["LLM platforms", "Agentic systems", "Production RAG", "Evaluation"],
  });
}
