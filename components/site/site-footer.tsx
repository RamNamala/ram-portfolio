import { Mail } from "lucide-react";
import { profile } from "@/content/profile";
import { GitHubIcon, LinkedInIcon } from "./brand-icons";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row sm:px-8">
        <p className="readout">© {profile.name} · built with Next.js · no tracking</p>
        <ul className="flex items-center gap-1" aria-label="Elsewhere">
          <li>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-signal"
              aria-label="Email"
            >
              <Mail className="size-4" aria-hidden />
            </a>
          </li>
          <li>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-signal"
              aria-label="LinkedIn (opens in a new tab)"
            >
              <LinkedInIcon className="size-4" />
            </a>
          </li>
          <li>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-signal"
              aria-label="GitHub (opens in a new tab)"
            >
              <GitHubIcon className="size-4" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
