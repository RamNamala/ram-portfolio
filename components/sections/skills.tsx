import { skillGroups } from "@/content/skills";
import { SectionHeader, SectionShell } from "./section-header";
import { Reveal } from "@/components/motion/reveal";

export function Skills() {
  return (
    <SectionShell id="skills">
      <SectionHeader id="skills" index={4} label="SKILLS" title="Skills" />
      <Reveal className="mt-12">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((g) => (
            <section
              key={g.id}
              aria-labelledby={`skills-${g.id}`}
              className="bg-background p-6 md:odd:last:col-span-2 lg:odd:last:col-span-1 lg:[&:nth-child(3n+1):last-child]:col-span-3 lg:[&:nth-child(3n+2):last-child]:col-span-2"
            >
              <h3
                id={`skills-${g.id}`}
                className="font-mono text-xs tracking-widest text-signal uppercase"
              >
                {g.label}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                {g.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Reveal>
    </SectionShell>
  );
}
