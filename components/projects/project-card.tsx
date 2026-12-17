import Image from "next/image";
import Link from "next/link";
import { Award } from "lucide-react";
import { projectImageUrl } from "@/lib/images";
import type { Project } from "@/lib/schemas";
import { GitHubIcon } from "@/components/site/brand-icons";
import { TagList } from "@/components/sections/tag-list";

/** Project card used on the home page and /projects. Whole card is one link. */
export function ProjectCard({
  project: p,
  headingLevel = "h3",
  eager = false,
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
  /** Above the fold: load the cover immediately instead of lazily. */
  eager?: boolean;
}) {
  const cover = projectImageUrl(p.cover_path);
  const href = `/projects/${p.slug}`;
  const Heading = headingLevel;
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-line bg-raised/60 transition-colors hover:border-line-strong">
      {cover ? (
        <div className="relative aspect-[16/9] border-b border-line bg-sunken">
          <Image
            src={cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            unoptimized={cover.endsWith(".svg")}
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        {p.award ? (
          <p className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-sm border border-signal/40 px-2 py-0.5 font-mono text-[0.7rem] tracking-wider text-signal uppercase">
            <Award className="size-3.5" aria-hidden />
            {p.award}
          </p>
        ) : null}
        <Heading className="text-lg font-semibold tracking-tight">
          {/* Stretched link: the whole card is clickable, one tab stop. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {p.title}
          </Link>
        </Heading>
        <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">
          {p.summary}
        </p>
        {p.metrics.length > 0 ? (
          <dl className="mt-5 space-y-1">
            {p.metrics.map((m) => (
              <div key={m.label} className="flex flex-row-reverse items-baseline justify-end gap-2">
                <dt className="text-xs text-muted-foreground">{m.label}</dt>
                <dd className="font-mono text-lg text-signal tabular-nums">{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <TagList tags={p.tags} label={`${p.title} technologies`} className="mt-5" />
        <div className="mt-auto flex items-center justify-between pt-6 font-mono text-xs tracking-widest uppercase">
          <span className="text-muted-foreground transition-colors group-hover:text-signal">
            Read case study
          </span>
          {p.repo_url ? (
            <a
              href={p.repo_url}
              target="_blank"
              rel="noopener"
              className="relative z-10 inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <GitHubIcon className="size-4" />
              Code<span className="sr-only">{` for ${p.title} on GitHub`}</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
