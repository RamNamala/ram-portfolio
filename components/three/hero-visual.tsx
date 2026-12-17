"use client";

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useProfile } from "@/components/motion/motion-provider";
import { PointCloud2D } from "./point-cloud-2d";
import type { CloudColors } from "./point-cloud-scene";

// The three.js chunk: client-only and lazy, never part of the hero's LCP.
const PointCloudScene = dynamic(() => import("./point-cloud-scene"), { ssr: false });

type Mode = "none" | "3d" | "2d" | "poster";

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Hero visual: the embedding point cloud.
 *  - 3D (three.js) on capable desktops, loaded after the browser is idle
 *  - 2D canvas on phones, low-power devices or without WebGL
 *  - one static frame under prefers-reduced-motion
 * An error boundary and a 15 s load deadline fall back to the 2D poster.
 */
export function HeroVisual() {
  const profile = useProfile();
  const { resolvedTheme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [idle, setIdle] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  let mode: Mode = "none";
  if (profile.ready) {
    if (profile.reduced) mode = "poster";
    else if (profile.desktop && !profile.lowPower && hasWebGL()) mode = "3d";
    else mode = "2d";
  }
  // Development-only override for checking each tier: ?viz=3d|2d|poster
  if (process.env.NODE_ENV === "development" && profile.ready) {
    const forced = new URLSearchParams(window.location.search).get("viz");
    if (forced === "3d" || forced === "2d" || forced === "poster") mode = forced;
  }
  if (mode === "3d" && timedOut && !loaded) mode = "poster";

  const colors: CloudColors = useMemo(
    () =>
      resolvedTheme === "light"
        ? { accent: "#b26b00", dim: "#64748b", additive: false }
        : { accent: "#f5a524", dim: "#7c8aa3", additive: true },
    [resolvedTheme],
  );

  // Start the 3D chunk only once the main thread is idle (after LCP).
  useEffect(() => {
    if (mode !== "3d") return;
    const start = () => setIdle(true);
    const hasIdle = "requestIdleCallback" in window;
    const id = hasIdle
      ? window.requestIdleCallback(start, { timeout: 1500 })
      : window.setTimeout(start, 600);
    const deadline = window.setTimeout(() => setTimedOut(true), 15000);
    return () => {
      window.clearTimeout(deadline);
      if (hasIdle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [mode]);

  const poster = <PointCloud2D colors={colors} still />;

  return (
    <div
      ref={box}
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 right-0 w-full transition-opacity duration-1000 md:w-[62%] ${
        mode === "3d"
          ? loaded
            ? "opacity-100"
            : "opacity-0"
          : mode === "none"
            ? "opacity-0"
            : "opacity-100"
      } [mask-image:linear-gradient(to_right,transparent_8%,black_55%)] max-md:opacity-40`}
    >
      {mode === "3d" && idle ? (
        <SceneBoundary fallback={poster}>
          <PointCloudScene colors={colors} onReady={() => setLoaded(true)} />
        </SceneBoundary>
      ) : null}
      {mode === "2d" ? <PointCloud2D colors={colors} still={false} /> : null}
      {mode === "poster" ? poster : null}
    </div>
  );
}
