import { profile } from "@/content/profile";
import type { ImpactStat } from "@/lib/schemas";
import { CountUp } from "@/components/motion/count-up";
import { Stagger, StaggerItem } from "@/components/motion/reveal";

export function formatStat(s: ImpactStat): string {
  return `${s.prefix}${s.value.toFixed(s.decimals)}${s.suffix}`;
}

/** Impact strip: professional metrics only, exactly as the resumes state them. */
export function Impact() {
  return (
    <section
      id="impact"
      aria-labelledby="impact-title"
      className="scroll-mt-14 border-b border-line"
    >
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <p className="readout" aria-hidden>
          SYS.IMPACT{" // "}
          <span className="text-signal">01</span>
        </p>
        <h2 id="impact-title" className="sr-only">
          Impact in production
        </h2>
        <Stagger
          as="dl"
          className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3 lg:grid-cols-6"
        >
          {profile.impact.map((s) => (
            <StaggerItem key={s.label} className="flex flex-col-reverse gap-2 bg-background p-5">
              <dt className="text-xs leading-snug text-muted-foreground">{s.label}</dt>
              <dd className="font-mono text-2xl font-medium tracking-tight text-foreground tabular-nums sm:text-3xl">
                <CountUp
                  value={s.value}
                  decimals={s.decimals}
                  prefix={s.prefix}
                  suffix={s.suffix}
                />
              </dd>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
