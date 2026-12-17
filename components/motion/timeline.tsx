"use client";

import { useEffect, useRef } from "react";
import { loadScrollStack, whenIdle } from "@/lib/scroll-stack";

/**
 * timelineDraw: an amber rail fills as Experience scrolls past (scaleY,
 * scrubbed), and each role's node lights up as it's reached. GSAP is
 * loaded when the browser is idle. Reduced motion: the rail is drawn and
 * every node lit, statically, with no GSAP at all.
 */
export function Timeline({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const nodes = () => [...root.querySelectorAll<HTMLElement>("[data-node]")];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes().forEach((n) => n.setAttribute("data-lit", ""));
      return;
    }

    let cancelled = false;
    let revert: (() => void) | undefined;
    const cancelIdle = whenIdle(() => {
      void loadScrollStack().then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;
        const ctx = gsap.context(() => {
          gsap.fromTo(
            "[data-rail-fill]",
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
            },
          );
          for (const node of nodes()) {
            ScrollTrigger.create({
              trigger: node,
              start: "top 70%",
              onEnter: () => node.setAttribute("data-lit", ""),
              onLeaveBack: () => node.removeAttribute("data-lit"),
            });
          }
        }, root);
        revert = () => ctx.revert();
      });
    });
    return () => {
      cancelled = true;
      cancelIdle();
      revert?.();
    };
  }, []);

  return (
    <div ref={scope} className="relative">
      <div aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-line sm:left-[11px]">
        {/* Starts empty when motion is allowed, so there's no flash of a full rail before GSAP loads. */}
        <div
          data-rail-fill
          className="absolute inset-0 origin-top bg-gradient-to-b from-signal via-signal to-signal/30 motion-safe:scale-y-0"
        />
      </div>
      {children}
    </div>
  );
}

/** A role's node on the rail. */
export function TimelineNode() {
  return (
    <span
      data-node
      aria-hidden
      className="timeline-node absolute top-8 left-0 size-[15px] rounded-full border border-line-strong bg-background sm:left-1 sm:size-[15px]"
    />
  );
}
