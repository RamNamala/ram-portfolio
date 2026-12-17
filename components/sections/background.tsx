import Link from "next/link";
import { background } from "@/content/background";
import { SectionHeader, SectionShell } from "./section-header";
import { FadeIn } from "@/components/motion/reveal";

/** Supporting context only: compact and quiet, no dates (privacy rule). */
export function Background() {
  return (
    <SectionShell id="background">
      <SectionHeader id="background" index={6} label="BACKGROUND" title="Education" quiet />
      <FadeIn className="mt-8">
        <ul className="grid gap-8 sm:grid-cols-2">
          {background.map((e) => (
            <li key={e.id} className="border-l border-line pl-5">
              <p className="font-medium">{e.degree}</p>
              <p className="text-sm text-muted-foreground">
                {e.school}
                {e.detail ? <span className="text-dim">{` · ${e.detail}`}</span> : null}
              </p>
              {e.lines.length > 0 ? (
                <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                  {e.lines.map((l) =>
                    l.projectSlug ? (
                      <li key={l.text}>
                        <Link
                          href={`/projects/${l.projectSlug}`}
                          className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
                        >
                          {l.text}
                        </Link>
                      </li>
                    ) : (
                      <li key={l.text}>{l.text}</li>
                    ),
                  )}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </FadeIn>
    </SectionShell>
  );
}
