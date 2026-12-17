"use client";

import { useSyncExternalStore } from "react";

export type MotionProfile = {
  /** false on the server and the first client render, true once measured */
  ready: boolean;
  /** prefers-reduced-motion: reduce */
  reduced: boolean;
  /** precise pointer with hover (mouse/trackpad) */
  finePointer: boolean;
  /** viewport ≥ 768px */
  desktop: boolean;
  /** weak device / data saver: gets the 2D fallback and lighter effects */
  lowPower: boolean;
};

const QUERIES = {
  reduced: "(prefers-reduced-motion: reduce)",
  finePointer: "(hover: hover) and (pointer: fine)",
  desktop: "(min-width: 768px)",
} as const;

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

function detectLowPower(): boolean {
  const n = navigator as NavigatorHints;
  return (
    (n.hardwareConcurrency ?? 8) <= 4 ||
    (n.deviceMemory ?? 8) <= 4 ||
    n.connection?.saveData === true
  );
}

/** Server and first client render: assume the calm profile, upgrade after mount. */
const SERVER: MotionProfile = {
  ready: false,
  reduced: true,
  finePointer: false,
  desktop: false,
  lowPower: true,
};

let cached: MotionProfile | null = null;
let cachedKey = "";

function read(): MotionProfile {
  const next: MotionProfile = {
    ready: true,
    reduced: matchMedia(QUERIES.reduced).matches,
    finePointer: matchMedia(QUERIES.finePointer).matches,
    desktop: matchMedia(QUERIES.desktop).matches,
    lowPower: detectLowPower(),
  };
  const key = JSON.stringify(next);
  if (key !== cachedKey) {
    cached = next;
    cachedKey = key;
  }
  return cached as MotionProfile;
}

function subscribe(onChange: () => void) {
  const lists = Object.values(QUERIES).map((q) => matchMedia(q));
  lists.forEach((l) => l.addEventListener("change", onChange));
  return () => lists.forEach((l) => l.removeEventListener("change", onChange));
}

/** The one perf/motion profile hook (feeds MotionConfig, Lenis, tilt, cursor, 3D). */
export function useMotionProfile(): MotionProfile {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}
