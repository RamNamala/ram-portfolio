import { profile } from "@/content/profile";
import { getFeaturedProjects } from "@/lib/data/projects";

/**
 * Phase 2 placeholder: section anchors in PROMPT.md §6 order.
 * Real sections are built in Phase 5 (static) and Phase 6 (motion).
 */
const sections = [
  { id: "impact", label: "Impact" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Featured projects" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Certifications" },
  { id: "background", label: "Background" },
  { id: "contact", label: "Contact" },
] as const;

export default async function HomePage() {
  // Phase 3 probe of the cached data layer; replaced by the real sections in Phase 5.
  const featured = await getFeaturedProjects();

  return (
    <>
      <section aria-labelledby="hero-title" className="bg-grid border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-28 sm:px-8 sm:py-36">
          <p className="readout">
            SYS.ONLINE{" // "}
            {profile.location}
          </p>
          <h1
            id="hero-title"
            className="mt-6 text-display leading-[0.95] font-semibold tracking-[-0.04em]"
          >
            {profile.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            {profile.headline}
          </p>
        </div>
      </section>

      {sections.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          aria-labelledby={`${s.id}-title`}
          className="scroll-mt-16 border-b border-line"
        >
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
            <p className="readout">
              SYS.{s.id.toUpperCase()}
              {" // "}
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 id={`${s.id}-title`} className="mt-3 text-h3 font-medium">
              {s.label}
            </h2>
            {s.id === "projects" && (
              <ul className="mt-4 font-mono text-sm text-muted-foreground">
                {featured.length === 0 ? (
                  <li>No published projects yet.</li>
                ) : (
                  featured.map((p) => <li key={p.id}>{p.title}</li>)
                )}
              </ul>
            )}
          </div>
        </section>
      ))}
    </>
  );
}
