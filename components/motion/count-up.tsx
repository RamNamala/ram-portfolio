"use client";

import { useEffect, useRef } from "react";
import { useInView } from "motion/react";
import { useProfile } from "./motion-provider";
import { countUpDuration } from "@/lib/motion";

type Props = { value: number; decimals?: number; prefix?: string; suffix?: string };

/**
 * countUp: the final value is server-rendered (no-JS, SEO, reduced motion).
 * With motion allowed, the number parks at 0 and counts up once in view.
 * A hidden copy of the final string reserves the width: nothing shifts.
 * Digits are written straight to the DOM node (no React re-render per frame).
 */
export function CountUp({ value, decimals = 0, prefix = "", suffix = "" }: Props) {
  const { reduced } = useProfile();
  const box = useRef<HTMLSpanElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  const inView = useInView(box, { once: true, amount: 0.6 });
  const format = (n: number) => `${prefix}${n.toFixed(decimals)}${suffix}`;
  const final = format(value);

  useEffect(() => {
    const el = out.current;
    if (!el || done.current) return;
    if (reduced) {
      el.textContent = final;
      return;
    }
    if (!inView) {
      el.textContent = format(0);
      return;
    }
    done.current = true;
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / (countUpDuration * 1000));
      el.textContent = format(value * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // format is derived from the props listed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, inView, value, decimals, prefix, suffix, final]);

  return (
    <span ref={box} className="relative inline-block tabular-nums">
      <span className="invisible" aria-hidden>
        {final}
      </span>
      <span ref={out} className="absolute inset-0" aria-hidden>
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
