"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { ProjectCategory } from "@/lib/schemas";
import { cardPopVariants } from "@/lib/motion";

export type FilterItem = { key: string; categories: ProjectCategory[]; node: React.ReactNode };

/**
 * Category filter for /projects. Cards are rendered on the server and
 * passed in; this only decides which are shown. Buttons use aria-pressed.
 */
export function ProjectFilter({
  categories,
  items,
}: {
  categories: ProjectCategory[];
  items: FilterItem[];
}) {
  const [active, setActive] = useState<ProjectCategory | "All">("All");
  const shown = active === "All" ? items : items.filter((i) => i.categories.includes(active));
  const options: (ProjectCategory | "All")[] = ["All", ...categories];

  return (
    <>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
        {options.map((c) => {
          const count =
            c === "All" ? items.length : items.filter((i) => i.categories.includes(c)).length;
          const on = active === c;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(c)}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs tracking-wider uppercase transition-colors ${
                on
                  ? "border-signal bg-signal text-signal-ink"
                  : "border-line-strong text-muted-foreground hover:border-signal hover:text-foreground"
              }`}
            >
              {c}
              <span className={on ? "ml-2 opacity-80" : "ml-2 text-dim"}>{count}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {`${shown.length} project${shown.length === 1 ? "" : "s"} shown`}
      </p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((i) => (
            <motion.li
              key={i.key}
              layout
              variants={cardPopVariants}
              initial="hidden"
              animate="shown"
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
              className="flex"
            >
              {i.node}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
