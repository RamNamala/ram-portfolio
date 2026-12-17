import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-6xl flex-col justify-center px-5 py-24 sm:px-8">
      <p className="readout">
        ERR.404<span aria-hidden>{" // "}</span>
        <span className="text-signal">NOT FOUND</span>
      </p>
      <h1 className="mt-4 text-h1 font-semibold tracking-[-0.03em]">Nothing retrieved.</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        That page isn&apos;t in the index. It may have moved, or the link may be wrong.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-md bg-signal px-5 text-sm font-medium text-signal-ink"
        >
          Back home
        </Link>
        <Link
          href="/projects"
          className="inline-flex h-11 items-center rounded-md border border-line-strong px-5 text-sm font-medium transition-colors hover:border-signal hover:text-signal"
        >
          See projects
        </Link>
      </div>
    </div>
  );
}
