"use client";

import { useEffect, useRef } from "react";
import { buildPointCloud, POINTS_2D } from "@/lib/point-cloud";
import type { CloudColors } from "./point-cloud-scene";

/**
 * 2D canvas fallback (phones, low-power devices, no WebGL) drawn from the
 * same point data. `still` draws a single frame: the static poster used
 * under prefers-reduced-motion.
 */
export function PointCloud2D({ colors, still }: { colors: CloudColors; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const data = buildPointCloud(POINTS_2D);
    const pointer = { x: -9999, y: -9999 };
    let raf = 0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      el.width = el.clientWidth * dpr;
      el.height = el.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const angle = still ? 0.6 : 0.6 + t * 0.00004;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const scale = Math.min(w, h) / 7.5;
      const cx = w / 2;
      const cy = h / 2;
      const proj = new Float32Array(data.count * 3);
      for (let i = 0; i < data.count; i++) {
        const x = data.positions[i * 3];
        const y = data.positions[i * 3 + 1];
        const z = data.positions[i * 3 + 2];
        const rx = x * cos - z * sin;
        const rz = x * sin + z * cos;
        const persp = 9 / (9 - rz);
        proj[i * 3] = cx + rx * scale * persp;
        proj[i * 3 + 1] = cy - y * scale * persp;
        proj[i * 3 + 2] = persp;
      }
      ctx.globalCompositeOperation = colors.additive ? "lighter" : "source-over";
      ctx.strokeStyle = colors.accent;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let e = 0; e < data.edges.length; e += 2) {
        const a = data.edges[e];
        const b = data.edges[e + 1];
        ctx.moveTo(proj[a * 3], proj[a * 3 + 1]);
        ctx.lineTo(proj[b * 3], proj[b * 3 + 1]);
      }
      ctx.stroke();
      for (let i = 0; i < data.count; i++) {
        const x = proj[i * 3];
        const y = proj[i * 3 + 1];
        const d = Math.hypot(x - pointer.x, y - pointer.y);
        const glow = Math.max(0, 1 - d / 120);
        const acc = data.accent[i];
        ctx.globalAlpha = Math.min(1, 0.3 + acc * 0.5 + glow * 0.5);
        ctx.fillStyle = acc || glow > 0.3 ? colors.accent : colors.dim;
        const r = (1 + data.size[i] * 1.1) * proj[i * 3 + 2] * (1 + glow);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });

    resize();
    ro.observe(el);
    if (still) {
      draw(0);
    } else {
      io.observe(el);
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [colors, still]);

  return <canvas ref={canvas} aria-hidden className="size-full" />;
}
