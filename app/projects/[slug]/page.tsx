import type { Metadata } from "next";
import { JsonLd } from "@/components/site/json-ld";
import { projectJsonLd } from "@/lib/structured-data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Award, ExternalLink, GitBranch, Star, Users } from "lucide-react";
import { getAdjacentProjects, getProjectBySlug, getProjectSlugs } from "@/lib/data/projects";
import { getRepoStats } from "@/lib/data/github";
import { projectImageUrl } from "@/lib/images";
import { GitHubIcon } from "@/components/site/brand-icons";
import { TagList } from "@/components/sections/tag-list";
import { Markdown } from "@/components/projects/markdown";
import { MaskText, Reveal } from "@/components/motion/reveal";

/** Prerender every published project; new ones render on first request. */
export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) return { title: "Project not found" };
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      title: p.title,
      description: p.summary,
      type: "article",
      url: `/projects/${p.slug}`,
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary },
  };
}

const STATUS_LABEL = {
  shipped: "Shipped",
  "in-progress": "In progress",
  archived: "Completed",
} as const;

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();

  const [stats, { next }] = await Promise.all([
    getRepoStats(p.repo_url),
    getAdjacentProjects(p.slug),
  ]);
  const cover = projectImageUrl(p.cover_path);
  // The diagram usually appears inside the write-up; don't show it twice.
  const coverInBody = !!p.cover_path && p.body_md.includes(p.cover_path);

  return (
    <article className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <JsonLd data={projectJsonLd(p)} />
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-signal"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        All projects
      </Link>

      <header className="mt-10 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="readout">
            {p.category.join(" · ")}
            <span aria-hidden>{" // "}</span>
            <span className="text-signal">{STATUS_LABEL[p.status]}</span>
          </p>
          <h1 className="mt-4 text-h1 leading-[1.02] font-semibold tracking-[-0.03em] text-balance">
            <MaskText>{p.title}</MaskText>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">{p.summary}</p>
          {p.award ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-md border border-signal/40 px-3 py-1.5 font-mono text-xs tracking-wider text-signal uppercase">
              <Award className="size-4" aria-hidden />
              {p.award}
            </p>
          ) : null}
        </div>

        <Reveal>
          <aside
            aria-label="Project facts"
            className="rounded-xl border border-line bg-raised/60 p-6 text-sm"
          >
            {p.metrics.length > 0 ? (
              <dl className="space-y-4">
                {p.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col-reverse">
                    <dt className="text-muted-foreground">{m.label}</dt>
                    <dd className="font-mono text-2xl text-signal tabular-nums">{m.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {p.role || p.team_size ? (
              <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-muted-foreground">
                <Users className="size-4 shrink-0" aria-hidden />
                {[p.role, p.team_size ? `team of ${p.team_size}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            <TagList
              tags={p.tags}
              label="Technologies"
              className="mt-5 border-t border-line pt-4"
            />
            {p.repo_url || p.demo_url ? (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                {p.repo_url ? (
                  <a
                    href={p.repo_url}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-md border border-line-strong px-3 py-2 font-mono text-xs tracking-wider uppercase transition-colors hover:border-signal hover:text-signal"
                  >
                    <GitHubIcon className="size-4" />
                    Source code
                  </a>
                ) : null}
                {p.demo_url ? (
                  <a
                    href={p.demo_url}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-md border border-line-strong px-3 py-2 font-mono text-xs tracking-wider uppercase transition-colors hover:border-signal hover:text-signal"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    Live demo
                  </a>
                ) : null}
              </div>
            ) : null}
            {stats && (stats.stars > 0 || stats.language) ? (
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                {stats.stars > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="size-3.5" aria-hidden />
                    {stats.stars} {stats.stars === 1 ? "star" : "stars"}
                  </span>
                ) : null}
                {stats.language ? (
                  <span className="inline-flex items-center gap-1.5">
                    <GitBranch className="size-3.5" aria-hidden />
                    {stats.language}
                  </span>
                ) : null}
              </p>
            ) : null}
          </aside>
        </Reveal>
      </header>

      {cover && !coverInBody ? (
        <Reveal className="mt-14">
          {/* eslint-disable-next-line @next/next/no-img-element -- size unknown for admin uploads */}
          <img
            src={cover}
            alt={`${p.title}: cover image`}
            className="w-full rounded-xl border border-line bg-sunken"
            loading="lazy"
          />
        </Reveal>
      ) : null}

      <div className="mt-16 max-w-3xl">
        <Markdown source={p.body_md} />
      </div>

      {next && next.slug !== p.slug ? (
        <nav aria-label="Next project" className="mt-24 border-t border-line pt-10">
          <Link
            href={`/projects/${next.slug}`}
            className="group flex items-center justify-between gap-6 rounded-xl border border-line p-6 transition-colors hover:border-signal sm:p-8"
          >
            <span>
              <span className="readout">Next project</span>
              <span className="mt-2 block text-h3 font-semibold tracking-tight transition-colors group-hover:text-signal">
                {next.title}
              </span>
            </span>
            <ArrowRight
              className="size-6 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-signal"
              aria-hidden
            />
          </Link>
        </nav>
      ) : null}
    </article>
  );
}
