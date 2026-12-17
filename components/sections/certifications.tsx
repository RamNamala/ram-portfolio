import { BadgeCheck, Clock } from "lucide-react";
import { certifications } from "@/content/certifications";
import { SectionHeader, SectionShell } from "./section-header";
import { Reveal } from "@/components/motion/reveal";

export function Certifications() {
  return (
    <SectionShell id="certifications">
      <SectionHeader
        id="certifications"
        index={5}
        label="CERTIFICATIONS"
        title="Certifications"
        quiet
      />
      <Reveal className="mt-10">
        <ul className="grid gap-4 sm:grid-cols-2">
          {certifications.map((c) => (
            <li
              key={c.name}
              className="flex items-start gap-4 rounded-xl border border-line bg-raised/60 p-5"
            >
              {c.status === "earned" ? (
                <BadgeCheck className="mt-0.5 size-5 shrink-0 text-signal" aria-hidden />
              ) : (
                <Clock className="mt-0.5 size-5 shrink-0 text-dim" aria-hidden />
              )}
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {c.issuer}
                  {c.status === "in-progress" ? (
                    <span className="ml-2 rounded-sm border border-line px-1.5 py-0.5 font-mono text-[0.7rem] tracking-wider uppercase">
                      In progress
                    </span>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </SectionShell>
  );
}
