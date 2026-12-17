"use client";

import { useRef } from "react";
import { useProfile } from "./motion-provider";
import { magnetic } from "@/lib/motion";

/** magnetic: primary CTAs lean toward the pointer (pull .3, max 10px). */
export function Magnetic({ children }: { children: React.ReactNode }) {
  const { finePointer, reduced } = useProfile();
  const ref = useRef<HTMLSpanElement>(null);
  const enabled = finePointer && !reduced;

  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!enabled || !el) return;
    const r = el.getBoundingClientRect();
    const clamp = (v: number) => Math.max(-magnetic.max, Math.min(magnetic.max, v));
    const dx = clamp((e.clientX - (r.left + r.width / 2)) * magnetic.pull);
    const dy = clamp((e.clientY - (r.top + r.height / 2)) * magnetic.pull);
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="inline-flex transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]"
    >
      {children}
    </span>
  );
}
