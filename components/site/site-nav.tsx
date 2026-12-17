import Link from "next/link";
import { Download } from "lucide-react";
import { homeNav, profile } from "@/content/profile";
import { ThemeToggle } from "./theme-toggle";

export function SiteNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/80 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        <Link
          href="/"
          className="font-mono text-sm font-medium tracking-widest text-foreground"
          aria-label={`${profile.name}, home`}
        >
          {profile.shortName}
          <span className="text-signal" aria-hidden>
            {" "}
            ▸
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {homeNav.map((item) => (
            <li key={item.id}>
              <Link
                href={`/#${item.id}`}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <a
            href={profile.resume.href}
            download
            className="hidden items-center gap-2 rounded-md border border-line-strong px-3 py-1.5 font-mono text-xs tracking-wider text-foreground uppercase transition-colors hover:border-signal hover:text-signal sm:inline-flex"
          >
            <Download className="size-3.5" aria-hidden />
            Resume
          </a>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
