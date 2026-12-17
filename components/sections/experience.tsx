import { ChevronDown } from "lucide-react";
import { experience } from "@/content/experience";
import type { Role } from "@/lib/schemas";
import { SectionHeader, SectionShell } from "./section-header";
import { TagList } from "./tag-list";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Timeline, TimelineNode } from "@/components/motion/timeline";

/**
 * Professional experience: the main section. Each role shows a summary,
 * 3–4 metric highlights and tech; "Full details" is a native <details>
 * drawer, so it works with no JavaScript and is keyboard accessible.
 */
export function Experience() {
  return (
    <SectionShell id="experience">
      <SectionHeader
        id="experience"
        index={2}
        label="EXPERIENCE"
        title="Professional experience"
        intro="Production AI work across healthcare, enterprise content and the public sector, newest first."
      />
      <Timeline>
        <ol className="mt-14 space-y-6">
          {experience.map((role, i) => (
            <li key={role.id} className="relative pl-8 sm:pl-12">
              <TimelineNode />
              <Reveal>
                <RoleCard role={role} index={i} />
              </Reveal>
            </li>
          ))}
        </ol>
      </Timeline>
    </SectionShell>
  );
}

function RoleCard({ role, index }: { role: Role; index: number }) {
  const headingId = `role-${role.id}`;
  return (
    <article
      aria-labelledby={headingId}
      className="relative rounded-xl border border-line bg-raised/60 p-6 sm:p-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-widest text-dim uppercase">
            {String(index + 1).padStart(2, "0")}
            <span aria-hidden>{" / "}</span>
            {role.location}
          </p>
          <h3 id={headingId} className="mt-2 text-h3 font-semibold tracking-tight">
            {role.title}
            <span className="text-muted-foreground">{" · "}</span>
            <span className="text-signal">{role.company}</span>
          </h3>
        </div>
        <p className="shrink-0 font-mono text-sm text-muted-foreground tabular-nums">
          <time>{role.start}</time>
          {" – "}
          <time>{role.end}</time>
        </p>
      </div>

      <p className="mt-5 max-w-3xl text-pretty text-muted-foreground">{role.summary}</p>

      <Stagger
        as="ul"
        delay={0.15}
        className="mt-8 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2"
      >
        {role.highlights.map((h) => (
          <StaggerItem as="li" key={h.metric} className="bg-background p-5 sm:odd:last:col-span-2">
            <p className="font-mono text-xl font-medium text-signal tabular-nums">{h.metric}</p>
            <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
              {h.text}
            </p>
          </StaggerItem>
        ))}
      </Stagger>

      <TagList tags={role.tech} label={`${role.company} tech stack`} className="mt-6" />

      <details className="group mt-6 border-t border-line pt-4">
        <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-sm font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          <span className="group-open:hidden">Full details</span>
          <span className="hidden group-open:inline">Hide details</span>
          <span className="sr-only">{` for ${role.company}`}</span>
        </summary>
        <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-signal">
          {role.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </details>
    </article>
  );
}
