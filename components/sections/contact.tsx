import { Mail, MapPin } from "lucide-react";
import { profile } from "@/content/profile";
import { GitHubIcon, LinkedInIcon } from "@/components/site/brand-icons";
import { ContactForm } from "./contact-form";
import { SectionHeader, SectionShell } from "./section-header";
import { Reveal } from "@/components/motion/reveal";

export function Contact() {
  return (
    <SectionShell id="contact" className="border-b-0">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHeader
            id="contact"
            index={7}
            label="CONTACT"
            title="Let's talk"
            intro="Hiring for an AI Engineer, Agentic AI Engineer or Forward Deployed AI Engineer role? Send a message or email me directly."
          />
          <ul className="mt-8 space-y-3 text-sm">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-3 text-muted-foreground transition-colors hover:text-signal"
              >
                <Mail className="size-4" aria-hidden />
                {profile.email}
              </a>
            </li>
            <li>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="me noopener"
                className="inline-flex items-center gap-3 text-muted-foreground transition-colors hover:text-signal"
              >
                <LinkedInIcon className="size-4" />
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={profile.links.github}
                target="_blank"
                rel="me noopener"
                className="inline-flex items-center gap-3 text-muted-foreground transition-colors hover:text-signal"
              >
                <GitHubIcon className="size-4" />
                GitHub
              </a>
            </li>
            <li className="inline-flex items-center gap-3 text-muted-foreground">
              <MapPin className="size-4" aria-hidden />
              {profile.location}
            </li>
          </ul>
        </div>
        <Reveal className="relative">
          <ContactForm />
        </Reveal>
      </div>
    </SectionShell>
  );
}
