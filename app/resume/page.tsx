import type { Metadata } from "next";
import { Download, ExternalLink } from "lucide-react";
import { profile } from "@/content/profile";
import { MaskText } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Resume",
  description: `${profile.name}: AI Engineer resume (PDF).`,
  alternates: { canonical: "/resume" },
};

/** One resume (decision: merged "AI Engineer" PDF, no phone number). */
export default function ResumePage() {
  const href = profile.resume.href;
  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="readout">
            SYS.RESUME<span aria-hidden>{" // "}</span>
            <span className="text-signal">PDF</span>
          </p>
          <h1 className="mt-3 text-h1 font-semibold tracking-[-0.03em]">
            <MaskText>Resume</MaskText>
          </h1>
          <p className="mt-3 text-muted-foreground">
            {profile.name}, AI Engineer · {profile.location}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={href}
            download
            className="inline-flex h-11 items-center gap-2 rounded-md bg-signal px-5 text-sm font-medium text-signal-ink transition-[filter] hover:brightness-110"
          >
            <Download className="size-4" aria-hidden />
            {profile.resume.label}
          </a>
          <a
            href={href}
            target="_blank"
            rel="noopener"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong px-5 text-sm font-medium transition-colors hover:border-signal hover:text-signal"
          >
            <ExternalLink className="size-4" aria-hidden />
            Open in new tab
          </a>
        </div>
      </header>

      {/* Desktop: inline viewer. Phones rarely render embedded PDFs well, so they get the links above. */}
      <object
        data={`${href}#view=FitH`}
        type="application/pdf"
        aria-label={`${profile.name} resume (PDF)`}
        className="mt-10 hidden h-[85vh] w-full rounded-xl border border-line bg-sunken md:block"
      >
        <p className="p-6 text-sm text-muted-foreground">
          Your browser can&apos;t show PDFs inline.{" "}
          <a href={href} className="text-signal underline underline-offset-4">
            Download the resume
          </a>
          .
        </p>
      </object>
    </div>
  );
}
