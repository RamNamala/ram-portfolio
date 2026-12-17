"use client";

import { motion, type Variants } from "motion/react";
import {
  cardPopVariants,
  fadeVariants,
  inViewOnce,
  maskVariants,
  revealVariants,
  staggerVariants,
} from "@/lib/motion";

type Common = { children: React.ReactNode; className?: string; id?: string };

/** reveal: fade + rise once when scrolled into view. */
export function Reveal({ children, className, id, delay = 0 }: Common & { delay?: number }) {
  return (
    <motion.div
      id={id}
      className={className}
      variants={revealVariants}
      initial="hidden"
      whileInView="shown"
      viewport={inViewOnce}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </motion.div>
  );
}

/** fadeOnly: opacity only (Background section). */
export function FadeIn({ children, className }: Common) {
  return (
    <motion.div
      className={className}
      variants={fadeVariants}
      initial="hidden"
      whileInView="shown"
      viewport={inViewOnce}
    >
      {children}
    </motion.div>
  );
}

const containers = { ul: motion.ul, ol: motion.ol, div: motion.div, dl: motion.dl } as const;
const items = { li: motion.li, div: motion.div } as const;

/** Parent that staggers StaggerItem children once in view. */
export function Stagger({
  as = "div",
  children,
  className,
  stagger = 0.06,
  delay = 0,
  amount = inViewOnce.amount,
  "aria-label": ariaLabel,
}: Common & {
  as?: keyof typeof containers;
  stagger?: number;
  delay?: number;
  amount?: number;
  "aria-label"?: string;
}) {
  const C = containers[as];
  return (
    <C
      className={className}
      aria-label={ariaLabel}
      variants={staggerVariants(stagger, delay)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
    >
      {children}
    </C>
  );
}

const itemVariants: Record<"reveal" | "pop" | "fade", Variants> = {
  reveal: revealVariants,
  pop: cardPopVariants,
  fade: fadeVariants,
};

export function StaggerItem({
  as = "div",
  children,
  className,
  effect = "reveal",
}: Common & { as?: keyof typeof items; effect?: keyof typeof itemVariants }) {
  const C = items[as];
  return (
    <C className={className} variants={itemVariants[effect]}>
      {children}
    </C>
  );
}

/**
 * maskReveal: text slides up from behind an overflow:hidden line. The
 * in-view observer sits on the (unclipped) wrapper; the inner span inherits
 * the variant. Observing the clipped inner span would never fire.
 */
export function MaskText({ children, className }: Common) {
  return (
    <motion.span
      className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
    >
      <motion.span className="block" variants={maskVariants}>
        {children}
      </motion.span>
    </motion.span>
  );
}

/** Above-the-fold version of MaskText: pure CSS, plays at first paint (no hydration wait). */
export function MaskIn({ children, className }: Common) {
  return (
    <span className={`mask-in block overflow-hidden pb-[0.08em] ${className ?? ""}`}>
      <span className="block">{children}</span>
    </span>
  );
}
