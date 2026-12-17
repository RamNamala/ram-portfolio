"use client";

import { useEffect, useRef } from "react";
import { cursor } from "@/lib/motion";

const INTERACTIVE = "a, button, summary, [data-cursor], input, textarea, label";

/**
 * A soft amber ring that trails the pointer and grows over interactive
 * elements. The system cursor stays visible (accessibility). Mounted only
 * for fine pointers without reduced motion; transform/opacity only.
 */
export function CursorRing() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const r = ring.current;
    const d = dot.current;
    if (!r || !d) return;
    const target = { x: -100, y: -100 };
    const ringPos = { ...target };
    const dotPos = { ...target };
    let scale = 1;
    let scaleTarget = 1;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        visible = true;
        Object.assign(ringPos, target);
        Object.assign(dotPos, target);
        r.style.opacity = "1";
        d.style.opacity = "1";
      }
      const el = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      scaleTarget = el ? cursor.ringScale : 1;
    };
    const onLeave = () => {
      visible = false;
      r.style.opacity = "0";
      d.style.opacity = "0";
    };
    const loop = () => {
      ringPos.x += (target.x - ringPos.x) * cursor.ringLerp;
      ringPos.y += (target.y - ringPos.y) * cursor.ringLerp;
      dotPos.x += (target.x - dotPos.x) * cursor.dotLerp;
      dotPos.y += (target.y - dotPos.y) * cursor.dotLerp;
      scale += (scaleTarget - scale) * 0.18;
      r.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      d.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        data-cursor-ring
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[100] size-7 rounded-full border border-signal/60 opacity-0 transition-opacity duration-200 will-change-transform"
      />
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[100] size-1 rounded-full bg-signal opacity-0 transition-opacity duration-200 will-change-transform"
      />
    </>
  );
}
