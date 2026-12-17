"use client";

import { useEffect, useRef } from "react";
import { useProfile } from "./motion-provider";

/** Split into ~3–5 character "tokens", like an LLM streaming its output. */
function tokenize(text: string): string[] {
  const out: string[] = [];
  let i = 0;
  let seed = 7;
  while (i < text.length) {
    seed = (seed * 9301 + 49297) % 233280; // deterministic, no Math.random
    const len = 3 + (seed % 3);
    out.push(text.slice(i, i + len));
    i += len;
  }
  return out;
}

/**
 * tokenStream: the headline "streams in" with a blinking caret, ≤ 1.6 s.
 * Server-rendered complete; screen readers get the full text at once, and a
 * hidden copy reserves the space so nothing shifts. Reduced motion: no
 * streaming. Text is written straight to the DOM node per token.
 */
export function TokenStream({ text, className }: { text: string; className?: string }) {
  const { reduced } = useProfile();
  const out = useRef<HTMLSpanElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = out.current;
    const c = caret.current;
    if (!el || !c || reduced || started.current) return;
    started.current = true;
    const tokens = tokenize(text);
    const step = Math.max(28, Math.min(60, Math.floor(1600 / tokens.length)));
    let n = 0;
    let timer = 0;
    el.textContent = "";
    c.classList.remove("animate-caret");
    const tick = () => {
      n += 1;
      el.textContent = tokens.slice(0, n).join("");
      if (n < tokens.length) {
        timer = window.setTimeout(tick, step + ((n * 17) % 20) - 10);
      } else {
        c.classList.add("animate-caret");
      }
    };
    timer = window.setTimeout(tick, 350);
    return () => {
      window.clearTimeout(timer);
      el.textContent = text;
      c.classList.add("animate-caret");
      started.current = false;
    };
  }, [reduced, text]);

  return (
    <span className={`relative block ${className ?? ""}`}>
      <span className="invisible" aria-hidden>
        {text}
      </span>
      <span className="absolute inset-0" aria-hidden>
        <span ref={out}>{text}</span>
        <span
          ref={caret}
          className="animate-caret ml-0.5 inline-block h-[1em] w-[0.55ch] translate-y-[0.15em] bg-signal"
        />
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
