"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineSegments,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { damp } from "maath/easing";
import { buildPointCloud, POINTS_3D } from "@/lib/point-cloud";

export type CloudColors = { accent: string; dim: string; additive: boolean };

const vertex = /* glsl */ `
  attribute float aAccent;
  attribute float aSize;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  uniform float uTime;
  varying float vAccent;
  varying float vGlow;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    // "Query" glow: points near the cursor brighten, like nearest neighbours.
    float d = distance(ndc, uPointer);
    vGlow = smoothstep(0.38, 0.0, d);
    vAccent = aAccent;
    float twinkle = 0.85 + 0.15 * sin(uTime * 1.3 + position.x * 3.1 + position.y * 2.3);
    gl_PointSize = aSize * (1.0 + vGlow * 1.4) * twinkle * uPixelRatio * (64.0 / -mv.z);
    gl_Position = clip;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uDim;
  uniform float uOpacity;
  varying float vAccent;
  varying float vGlow;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.0, r);
    vec3 color = mix(uDim, uAccent, clamp(vAccent + vGlow * 0.85, 0.0, 1.0));
    float alpha = disc * (0.5 + vAccent * 0.45 + vGlow * 0.5) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * The 3D embedding point cloud: plain three.js (named imports, so the lazy
 * chunk stays small), one Points draw + one LineSegments draw, no
 * post-processing. Pauses while the hero is off screen.
 */
export default function PointCloudScene({
  colors,
  onReady,
}: {
  colors: CloudColors;
  onReady: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const colorsRef = useRef(colors);
  const applyColors = useRef<(c: CloudColors) => void>(() => {});

  useEffect(() => {
    colorsRef.current = colors;
    applyColors.current(colors);
  }, [colors]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const section = el.closest("section");

    const renderer = new WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    const data = buildPointCloud(POINTS_3D);
    const pointsGeo = new BufferGeometry();
    pointsGeo.setAttribute("position", new BufferAttribute(data.positions, 3));
    pointsGeo.setAttribute("aAccent", new BufferAttribute(data.accent, 1));
    pointsGeo.setAttribute("aSize", new BufferAttribute(data.size, 1));
    const pointsMat = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPointer: { value: new Vector2(10, 10) },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uAccent: { value: new Color() },
        uDim: { value: new Color() },
      },
    });
    const linesGeo = new BufferGeometry();
    linesGeo.setAttribute("position", new BufferAttribute(data.positions, 3));
    linesGeo.setIndex(new BufferAttribute(data.edges, 1));
    const lineMat = new LineBasicMaterial({ transparent: true, depthWrite: false });

    const group = new Group();
    group.add(new Points(pointsGeo, pointsMat), new LineSegments(linesGeo, lineMat));
    scene.add(group);

    applyColors.current = (c) => {
      const blending = c.additive ? AdditiveBlending : NormalBlending;
      pointsMat.uniforms.uAccent.value.set(c.accent);
      pointsMat.uniforms.uDim.value.set(c.dim);
      pointsMat.blending = blending;
      lineMat.color.set(c.accent);
      lineMat.blending = blending;
      pointsMat.needsUpdate = true;
      lineMat.needsUpdate = true;
    };
    applyColors.current(colorsRef.current);

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const pointer = new Vector2(10, 10);
    const smooth = { x: 10, y: 10 };
    const onMove = (e: PointerEvent) => {
      pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const deg6 = (6 * Math.PI) / 180;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let running = false;
    let first = true;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      elapsed += dt;
      damp(smooth, "x", pointer.x, 0.15, dt);
      damp(smooth, "y", pointer.y, 0.15, dt);
      const px = Math.max(-1, Math.min(1, pointer.x));
      const py = Math.max(-1, Math.min(1, pointer.y));
      // Slow idle drift + damped parallax toward the cursor (±6°).
      damp(group.rotation, "y", elapsed * 0.04 + px * deg6, 0.4, dt);
      damp(group.rotation, "x", -py * deg6, 0.4, dt);
      // Scroll hand-off: dolly back and fade while the hero scrolls away.
      const heroH = section?.clientHeight ?? 900;
      const progress = Math.min(1, Math.max(0, scrollY / Math.max(1, heroH)));
      damp(camera.position, "z", 9 + progress * 4, 0.25, dt);
      const opacity = 1 - progress * 0.9;
      pointsMat.uniforms.uPointer.value.set(smooth.x, smooth.y);
      pointsMat.uniforms.uTime.value = elapsed;
      pointsMat.uniforms.uOpacity.value = opacity;
      lineMat.opacity = 0.28 * opacity;
      renderer.render(scene, camera);
      if (first) {
        first = false;
        onReady();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(el);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      pointsGeo.dispose();
      linesGeo.dispose();
      pointsMat.dispose();
      lineMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // onReady is a stable callback from the parent for this mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="size-full" aria-hidden />;
}
