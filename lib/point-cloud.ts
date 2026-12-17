/**
 * "Embedding point cloud" data, shared by the 3D scene and the 2D fallback.
 * Deterministic (seeded): every visitor and every render sees the same
 * cloud, and server/client never disagree. Gaussian clusters stand in for
 * groups of document embeddings; sparse nearest-neighbour edges inside each
 * cluster stand in for retrieval links.
 */

export type PointCloud = {
  /** xyz per point */
  positions: Float32Array;
  /** 1 = amber "accent" point, 0 = dim point */
  accent: Float32Array;
  /** per-point size multiplier */
  size: Float32Array;
  /** pairs of point indices */
  edges: Uint16Array;
  count: number;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildPointCloud(count: number, seed = 20251): PointCloud {
  const rand = mulberry32(seed);
  const gauss = () => {
    // Box–Muller
    const u = Math.max(rand(), 1e-9);
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  const CLUSTERS = 7;
  const centers: [number, number, number, number][] = [];
  for (let c = 0; c < CLUSTERS; c++) {
    const ang = (c / CLUSTERS) * Math.PI * 2 + rand() * 0.6;
    const r = 1.9 + rand() * 1.3;
    centers.push([
      Math.cos(ang) * r,
      (rand() - 0.5) * 2.6,
      Math.sin(ang) * r * 0.7,
      0.28 + rand() * 0.22,
    ]);
  }

  const positions = new Float32Array(count * 3);
  const accent = new Float32Array(count);
  const size = new Float32Array(count);
  const clusterOf = new Uint8Array(count);
  const background = Math.floor(count * 0.12); // diffuse "noise" points

  for (let i = 0; i < count; i++) {
    let x: number, y: number, z: number;
    if (i < background) {
      x = (rand() - 0.5) * 9;
      y = (rand() - 0.5) * 6;
      z = (rand() - 0.5) * 5;
      clusterOf[i] = 255;
    } else {
      const c = i % CLUSTERS;
      const [cx, cy, cz, spread] = centers[c];
      x = cx + gauss() * spread;
      y = cy + gauss() * spread * 0.8;
      z = cz + gauss() * spread;
      clusterOf[i] = c;
    }
    positions.set([x, y, z], i * 3);
    accent[i] = clusterOf[i] !== 255 && rand() < 0.16 ? 1 : 0;
    size[i] = 0.6 + rand() * 0.9 + accent[i] * 0.5;
  }

  // Sparse edges: each accent point links to its 2 nearest neighbours in the
  // same cluster (O(n·k) over a sampled set; fine for ≤ 2,000 points).
  const edgeList: number[] = [];
  for (let i = background; i < count; i++) {
    if (!accent[i]) continue;
    let best1 = -1;
    let best2 = -1;
    let d1 = Infinity;
    let d2 = Infinity;
    for (let j = background; j < count; j++) {
      if (j === i || clusterOf[j] !== clusterOf[i]) continue;
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < d1) {
        d2 = d1;
        best2 = best1;
        d1 = d;
        best1 = j;
      } else if (d < d2) {
        d2 = d;
        best2 = j;
      }
    }
    // Only short links: long edges across a cluster read as noise.
    const MAX = 0.42 * 0.42;
    if (best1 >= 0 && d1 < MAX) edgeList.push(i, best1);
    if (best2 >= 0 && d2 < MAX) edgeList.push(i, best2);
  }

  return { positions, accent, size, edges: Uint16Array.from(edgeList), count };
}

/** Point counts per tier (design brief: ~1,800 on desktop). */
export const POINTS_3D = 1800;
export const POINTS_2D = 700;
