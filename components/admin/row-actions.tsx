"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { deleteProject, moveProject, setFeatured, setPublished } from "@/app/admin/actions";

const btn =
  "inline-flex size-8 items-center justify-center rounded-md border border-line text-muted-foreground transition-colors hover:border-signal hover:text-signal disabled:opacity-40";

export function ProjectRowActions({
  id,
  title,
  published,
  featured,
  first,
  last,
}: {
  id: string;
  title: string;
  published: boolean;
  featured: boolean;
  first: boolean;
  last: boolean;
}) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<void>) =>
    start(async () => {
      setError(null);
      try {
        await fn();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed");
      }
    });

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5" aria-busy={pending}>
      <button
        type="button"
        className={btn}
        disabled={pending || first}
        onClick={() => run(() => moveProject(id, "up"))}
        aria-label={`Move ${title} up`}
      >
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        className={btn}
        disabled={pending || last}
        onClick={() => run(() => moveProject(id, "down"))}
        aria-label={`Move ${title} down`}
      >
        <ArrowDown className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        className={btn}
        disabled={pending}
        aria-pressed={featured}
        onClick={() => run(() => setFeatured(id, !featured))}
        aria-label={`${featured ? "Unfeature" : "Feature"} ${title}`}
      >
        <Star className={`size-4 ${featured ? "fill-signal text-signal" : ""}`} aria-hidden />
      </button>
      <button
        type="button"
        className={btn}
        disabled={pending}
        onClick={() => run(() => setPublished(id, !published))}
        aria-label={`${published ? "Unpublish" : "Publish"} ${title}`}
      >
        {published ? (
          <EyeOff className="size-4" aria-hidden />
        ) : (
          <Eye className="size-4" aria-hidden />
        )}
      </button>
      {confirming ? (
        <>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => deleteProject(id))}
            className="rounded-md border border-destructive/60 px-2 py-1 font-mono text-xs text-destructive uppercase"
          >
            Delete for good
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="px-2 py-1 font-mono text-xs text-muted-foreground uppercase"
          >
            Cancel
          </button>
        </>
      ) : (
        <button
          type="button"
          className={btn}
          disabled={pending}
          onClick={() => setConfirming(true)}
          aria-label={`Delete ${title}`}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      )}
      {error ? (
        <p role="alert" className="w-full text-right text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
