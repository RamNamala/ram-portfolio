import Link from "next/link";
import { ArrowDown, Download, Mail } from "lucide-react";
import { profile } from "@/content/profile";
import { GitHubIcon, LinkedInIcon } from "@/components/site/brand-icons";
import { Magnetic } from "@/components/motion/magnetic";
import { TokenStream } from "@/components/motion/token-stream";
import { HeroVisual } from "@/components/three/hero-visual";

/**
 * Hero: fully server-rendered (it is the LCP). The 3D point cloud is added
 * beside it in Phase 7 as a lazy client-only layer; nothing here waits on it.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="bg-grid relative overflow-hidden border-b border-line"
    >
      <HeroVisual />
      <div className="relative mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-6xl flex-col justify-center px-5 py-24 sm:px-8">
        <p className="readout">
          SYS.ONLINE<span aria-hidden>{" // "}</span>
          {profile.location}
        </p>
        <h1
          id="hero-title"
          className="mt-6 max-w-4xl text-display leading-[0.95] font-semibold tracking-[-0.04em] text-balance"
        >
          {profile.name}
        </h1>
        <p className="mt-6 max-w-2xl font-mono text-sm tracking-wide text-signal sm:text-base">
          <TokenStream text={profile.headline} />
        </p>
        <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
          {profile.valueStatement}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Magnetic>
            <a
              href={profile.resume.href}
              download
              className="inline-flex h-11 items-center gap-2 rounded-md bg-signal px-5 text-sm font-medium text-signal-ink transition-[filter] hover:brightness-110"
            >
              <Download className="size-4" aria-hidden />
              {profile.resume.label}
            </a>
          </Magnetic>
          <Magnetic>
            <Link
              href="/#contact"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong px-5 text-sm font-medium transition-colors hover:border-signal hover:text-signal"
            >
              <Mail className="size-4" aria-hidden />
              Get in touch
            </Link>
          </Magnetic>
          <div className="flex items-center gap-1 pl-1">
            <a
              href={profile.links.github}
              className="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
              aria-label="GitHub profile"
              rel="me noopener"
              target="_blank"
            >
              <GitHubIcon className="size-5" />
            </a>
            <a
              href={profile.links.linkedin}
              className="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
              aria-label="LinkedIn profile"
              rel="me noopener"
              target="_blank"
            >
              <LinkedInIcon className="size-5" />
            </a>
          </div>
        </div>

        <Link
          href="/#impact"
          className="mt-16 inline-flex w-fit items-center gap-2 font-mono text-xs tracking-widest text-dim uppercase transition-colors hover:text-foreground"
        >
          <ArrowDown className="size-3.5" aria-hidden />
          Scroll
        </Link>
      </div>
    </section>
  );
}
