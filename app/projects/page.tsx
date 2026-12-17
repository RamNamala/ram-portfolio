import type { Metadata } from "next";
import { getPublishedProjects } from "@/lib/data/projects";
import { PROJECT_CATEGORIES } from "@/lib/schemas";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectFilter } from "@/components/projects/project-filter";
import { Tilt } from "@/components/motion/tilt";
import { MaskIn } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "AI platform, agentic and full-stack projects by Ram Kishore Namala, plus award-winning academic work.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  // Only offer categories that have at least one project, in schema order.
  const categories = PROJECT_CATEGORIES.filter((c) => projects.some((p) => p.category.includes(c)));

  return (
    <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
      <header className="max-w-3xl">
        <p className="readout">
          SYS.PROJECTS<span aria-hidden>{" // "}</span>
          <span className="text-signal">ALL</span>
        </p>
        <h1 className="mt-3 text-h1 font-semibold tracking-[-0.03em]">
          <MaskIn>Projects</MaskIn>
        </h1>
        <p className="mt-4 text-pretty text-muted-foreground">
          Engineering projects first, then academic work. Each has a write-up with its architecture.
        </p>
      </header>
      <div className="mt-12">
        {projects.length === 0 ? (
          <p className="text-muted-foreground">Projects are on their way.</p>
        ) : (
          <ProjectFilter
            categories={[...categories]}
            items={projects.map((p, i) => ({
              key: p.slug,
              categories: p.category,
              node: (
                <Tilt className="relative flex w-full rounded-xl">
                  <ProjectCard project={p} headingLevel="h2" eager={i < 2} />
                </Tilt>
              ),
            }))}
          />
        )}
      </div>
    </div>
  );
}
