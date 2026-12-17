"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/**
 * timelineDraw: an amber rail fills as Experience scrolls past (scaleY,
 * scrubbed), and each role's node lights up as it's reached. Reduced
 * motion: the rail is drawn and every node lit, statically.
 */
export function Timeline({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-rail-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: scope.current,
              start: "top 70%",
              end: "bottom 60%",
              scrub: 0.6,
            },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-node]").forEach((node) => {
          ScrollTrigger.create({
            trigger: node,
            start: "top 70%",
            onEnter: () => node.setAttribute("data-lit", ""),
            onLeaveBack: () => node.removeAttribute("data-lit"),
          });
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-rail-fill]", { scaleY: 1 });
        gsap.utils
          .toArray<HTMLElement>("[data-node]")
          .forEach((n) => n.setAttribute("data-lit", ""));
      });
      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div ref={scope} className="relative">
      <div aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-line sm:left-[11px]">
        <div
          data-rail-fill
          className="absolute inset-0 origin-top bg-gradient-to-b from-signal via-signal to-signal/30"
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
