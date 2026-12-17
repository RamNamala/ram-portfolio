/**
 * GSAP + ScrollTrigger + Lenis, loaded on demand (after first paint) so they
 * stay out of the critical path. One shared promise, so the libraries are
 * fetched and the plugin registered once.
 */
type ScrollStack = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  Lenis: typeof import("lenis").default;
};

let stack: Promise<ScrollStack> | null = null;

export function loadScrollStack(): Promise<ScrollStack> {
  stack ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]).then(
    ([g, st, l]) => {
      g.gsap.registerPlugin(st.ScrollTrigger);
      return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger, Lenis: l.default };
    },
  );
  return stack;
}

/** Run once the browser is idle (or soon after, where requestIdleCallback is missing). */
export function whenIdle(fn: () => void): () => void {
  const w: Window = window;
  if (typeof w.requestIdleCallback === "function") {
    const id = w.requestIdleCallback(fn, { timeout: 2000 });
    return () => w.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 200);
  return () => clearTimeout(id);
}
