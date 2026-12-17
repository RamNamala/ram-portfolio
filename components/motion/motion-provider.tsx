"use client";

import { createContext, useContext, useEffect } from "react";
import { MotionConfig } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useMotionProfile, type MotionProfile } from "@/hooks/use-motion-profile";
import { NAV_OFFSET } from "@/lib/motion";
import { CursorRing } from "./cursor-ring";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ProfileContext = createContext<MotionProfile | null>(null);

export function useProfile(): MotionProfile {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside <MotionProvider>");
  return ctx;
}

/**
 * Motion plumbing: the perf profile, Motion's reduced-motion config, and
 * Lenis smooth scrolling driven by GSAP's ticker (ScrollTrigger updates on
 * every Lenis scroll). Under prefers-reduced-motion Lenis is never created.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const profile = useMotionProfile();
  useEffect(() => {
    if (profile.reduced) return;
    const lenis = new Lenis({ autoRaf: false, anchors: false });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Same-page anchor links (/#experience): smooth-scroll with Lenis, offset
    // for the sticky nav, update the URL, and move focus to the section.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = e.target instanceof Element ? e.target.closest("a[href*='#']") : null;
      if (!(a instanceof HTMLAnchorElement)) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const id = decodeURIComponent(url.hash.slice(1));
      if (id === "main") return; // skip link: let the browser handle focus
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      history.pushState(null, "", url.hash);
      lenis.scrollTo(target, {
        offset: -NAV_OFFSET,
        onComplete: () => {
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [profile.reduced]);

  return (
    <ProfileContext.Provider value={profile}>
      <MotionConfig reducedMotion="user">
        {children}
        {profile.finePointer && !profile.reduced ? <CursorRing /> : null}
      </MotionConfig>
    </ProfileContext.Provider>
  );
}
