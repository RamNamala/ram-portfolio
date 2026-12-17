/**
 * Motion tokens: the one source of easing, duration and variant specs
 * (docs/design-brief.md "Motion plan"). Only transform and opacity animate.
 */
import type { Transition, Variants } from "motion/react";

export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
};
/** Same curves as strings, for GSAP / CSS. */
export const easeCss = {
  out: "cubic-bezier(.16,1,.3,1)",
  inOut: "cubic-bezier(.65,0,.35,1)",
};

export const dur = { fast: 0.2, base: 0.45, slow: 0.8 } as const;

/** Viewport options for whileInView reveals: animate once, when 30% visible. */
export const inViewOnce = { once: true, amount: 0.3 } as const;

export const revealTransition: Transition = { duration: dur.base, ease: ease.out };

/** reveal: opacity 0→1, y 16→0 */
export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: revealTransition },
};

/** Parent that staggers its children by .06s. */
export const staggerVariants = (stagger = 0.06, delay = 0): Variants => ({
  hidden: {},
  shown: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

/** cardPop: opacity, y 24→0, scale .98→1 on a spring */
export const cardPopVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 260, damping: 26 },
  },
};

/** fadeOnly: the quiet Background section */
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.6, ease: ease.out } },
};

/** maskReveal: heading slides up from behind an overflow:hidden mask */
export const maskVariants: Variants = {
  hidden: { y: "110%" },
  shown: { y: "0%", transition: { duration: dur.slow, ease: ease.out } },
};

export const countUpDuration = 1.2; // seconds

export const tilt = { maxDeg: 8, tau: 0.14 } as const;
export const cursor = { dotLerp: 0.2, ringLerp: 0.12, ringScale: 2.2 } as const;
export const magnetic = { pull: 0.3, max: 10 } as const;

/** Sticky nav height, used as the scroll offset for in-page anchors. */
export const NAV_OFFSET = 56;
