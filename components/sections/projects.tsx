import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getFeaturedProjects } from "@/lib/data/projects";
import { projectImageUrl } from "@/lib/images";
import type { Project } from "@/lib/schemas";
import { GitHubIcon } from "@/components/site/brand-icons";
import { SectionHeader, SectionShell } from "./section-header";
import { TagList } from "./tag-list";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { Tilt } from "@/components/motion/tilt";

/** Featured projects (from Supabase via the cached data layer, snapshot fallback). */
export async function Projects() {
  const projects = await getFeaturedProjects();
  return (
    <SectionShell id="projects">
      <SectionHeader
        id="projects"
        index={3}
        label="PROJECTS"
        title="Featured projects"
        intro="Engineering work I built end to end. Each one has a write-up with its architecture."
      />
      {projects.length === 0 ? (
        <p className="mt-10 text-muted-foreground">Projects are on their way.</p>
      ) : (
        <Stagger
          as="ul"
          stagger={0.08}
          amount={0.15}
          className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {projects.map((p) => (
            <StaggerItem as="li" effect="pop" key={p.id} className="flex">
              <Tilt className="relative flex w-full rounded-xl">
                <ProjectCard project={p} />
              </Tilt>
            </StaggerItem>
          ))}
        </Stagger>
      )}
      <Link
        href="/projects"
        className="mt-10 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-signal"
      >
        All projects, including academic work
        <ArrowUpRight className="size-3.5" aria-hidden />
      </Link>
    </SectionShell>
  );
}

function ProjectCard({ project: p }: { project: Project }) {
  const cover = projectImageUrl(p.cover_path);
  const href = `/projects/${p.slug}`;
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
            unoptimized={cover.endsWith(".svg")}
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-semibold tracking-tight">
          {/* Stretched link: the whole card is clickable, one tab stop. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {p.title}
          </Link>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">
          {p.summary}
        </p>
        {p.metrics.length > 0 ? (
          <dl className="mt-5 space-y-1">
            {p.metrics.map((m) => (
              <div key={m.label} className="flex items-baseline gap-2">
                <dd className="font-mono text-lg text-signal tabular-nums">{m.value}</dd>
                <dt className="text-xs text-muted-foreground">{m.label}</dt>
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
