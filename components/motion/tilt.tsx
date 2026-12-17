"use client";

import { useRef } from "react";
import { useProfile } from "./motion-provider";
import { tilt } from "@/lib/motion";

/**
 * tilt: up to 8° toward the pointer, smoothed (τ .14), with a spotlight that
 * follows it. Fine pointers only, never under reduced motion. Writes CSS
 * variables; the transform itself is in CSS (.tilt-card in globals.css).
 */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const { finePointer, reduced } = useProfile();
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef({ rx: 0, ry: 0, tx: 0, ty: 0, raf: 0, last: 0 });
  const enabled = finePointer && !reduced;

  const run = () => {
    const el = ref.current;
    const s = state.current;
    if (!el) return;
    const loop = (now: number) => {
      const dt = s.last ? (now - s.last) / 1000 : 1 / 60;
      s.last = now;
      const k = 1 - Math.exp(-dt / tilt.tau);
      s.rx += (s.tx - s.rx) * k;
      s.ry += (s.ty - s.ry) * k;
      el.style.setProperty("--rx", `${s.rx.toFixed(3)}deg`);
      el.style.setProperty("--ry", `${s.ry.toFixed(3)}deg`);
      if (Math.abs(s.tx - s.rx) > 0.01 || Math.abs(s.ty - s.ry) > 0.01) {
        s.raf = requestAnimationFrame(loop);
      } else {
        s.raf = 0;
        s.last = 0;
      }
    };
    if (!s.raf) s.raf = requestAnimationFrame(loop);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    state.current.ty = (px - 0.5) * 2 * tilt.maxDeg;
    state.current.tx = -(py - 0.5) * 2 * tilt.maxDeg;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    run();
  };
  const onLeave = () => {
    state.current.tx = 0;
    state.current.ty = 0;
    run();
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      data-tilt={enabled ? "" : undefined}
      className={`tilt-card ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
