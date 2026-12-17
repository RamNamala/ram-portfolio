import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getFeaturedProjects } from "@/lib/data/projects";
import { SectionHeader, SectionShell } from "./section-header";
import { ProjectCard } from "@/components/projects/project-card";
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
