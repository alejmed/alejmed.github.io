// Grow the homepage tree from a fixed seed: a trunk, branches ending in clouds of leaves, and
// a grassy mound. The result is two flat arrays for the GPU, so the shape is the same each visit.
type Vec = [number, number, number];
type Cloud = [x: number, y: number, z: number, rx: number, ry: number, rz: number];

const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec) => scale(a, 1 / (Math.hypot(...a) || 1));
const mix = (a: Vec, b: Vec, t: number) => add(scale(a, 1 - t), b, t);
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const ease = (t: number) => {
  const v = Math.min(1, Math.max(0, t));
  return v * v * (3 - 2 * v);
};
const TAU = Math.PI * 2;
// Consecutive multiples of this angle never line up, which spreads points evenly.
const GOLDEN = 2.39996;

/** A quadratic curve from a to c that leans toward b. */
const curve = (a: Vec, b: Vec, c: Vec, steps = 10) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return mix(mix(a, b, t), mix(b, c, t), t);
  });

/** A Catmull-Rom spline through every point. */
function spline(points: Vec[], steps: number) {
  const out: Vec[] = [];
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push(
        b.map(
          (_, j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        ) as Vec
      );
    }
  }
  return [...out, at(points.length - 1)];
}

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Floats per vertex in `wood`: center 3, offset 3, normal 3, birth, material (0 bark, 1 moss). */
export const WOOD = [3, 3, 3, 2];
/** Floats per leaf: base 3 + size, direction 3 + tint, face 3 + birth, outward 3 + shade, width + droop. */
export const LEAF = [4, 4, 4, 4, 2];
/** Leaves with this birth are the few that drift to the ground. */
const FALLING = -1;

export function growTree() {
  const wood: number[] = [];
  const leaves: number[] = [];
  const random = seeded(7);
  const between = (a: number, b: number) => a + (b - a) * random();

  function skin(rings: number[][][]) {
    for (let i = 1; i < rings.length; i++)
      for (let k = 1; k < rings[i].length; k++) {
        const [a, b, c, d] = [rings[i - 1][k - 1], rings[i - 1][k], rings[i][k - 1], rings[i][k]];
        wood.push(...a, ...b, ...c, ...c, ...b, ...d);
      }
  }
  function branch(path: Vec[], r0: number, r1: number, born: number, done: number, sides = 8) {
    let side: Vec = [1, 0, 0];
    skin(
      path.map((p, i) => {
        const t = i / (path.length - 1);
        const ahead = path[Math.min(i + 1, path.length - 1)];
        const along = unit(add(ahead, path[Math.max(i - 1, 0)], -1));
        side = unit(add(side, along, -dot(side, along)));
        const up = cross(along, side);
        const r = r0 + (r1 - r0) * t ** 0.8;
        return Array.from({ length: sides + 1 }, (_, k) => {
          const a = (k / sides) * TAU;
          const n = add(scale(side, Math.cos(a)), up, Math.sin(a));
          return [...p, ...scale(n, r), ...n, born + (done - born) * t, 0];
        });
      })
    );
  }
  function leaf(o: {
    at: Vec;
    size: number;
    dir: Vec;
    tint: number;
    face: Vec;
    born: number;
    out: Vec;
    shade: number;
    width?: number;
    droop?: number;
  }) {
    const dir = unit(o.dir);
    const face = unit(add(o.face, dir, -dot(o.face, dir)));
    const { at, size, tint, born, shade, width = 0.27, droop = 0.3 } = o;
    leaves.push(...at, size, ...dir, tint, ...face, born, ...unit(o.out), shade, width, droop);
  }

  // Trunk and roots
  const trunk: Vec[] = [
    [0.03, -0.86, 0],
    [0, -0.72, 0.01],
    [-0.06, -0.56, 0.02],
    [-0.07, -0.4, 0.01],
    [-0.02, -0.24, 0],
    [0.03, -0.06, -0.01],
    [0.02, 0.16, 0],
  ];
  branch(spline(trunk, 5), 0.125, 0.045, 0, 0.45, 14);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3;
    const d: Vec = [Math.cos(a), 0, Math.sin(a)];
    const tip = add([0.02, -0.875, 0], d, between(0.2, 0.3));
    branch(curve([0.02, -0.62, 0], add([0.02, -0.8, 0], d, 0.08), tip), 0.065, 0.012, 0, 0.1);
  }

  // Nine clouds make the crown. The last two hang lower on their own branches.
  const clouds: Cloud[] = [
    [0, 0.46, 0, 0.4, 0.27, 0.38],
    [-0.44, 0.2, 0.1, 0.34, 0.21, 0.31],
    [0.45, 0.24, -0.05, 0.34, 0.22, 0.31],
    [0.06, 0.16, 0.4, 0.34, 0.2, 0.28],
    [-0.04, 0.2, -0.4, 0.34, 0.21, 0.28],
    [-0.27, 0.46, -0.14, 0.27, 0.2, 0.27],
    [0.27, 0.52, 0.13, 0.27, 0.19, 0.27],
    [0.66, -0.04, 0.14, 0.21, 0.12, 0.19],
    [-0.64, -0.08, -0.06, 0.22, 0.12, 0.2],
  ];
  clouds.forEach(([x, y, z, rx, ry, rz], i) => {
    const low = i > 6;
    const from = low ? trunk[4] : i ? mix(trunk[4], trunk[5], 0.3 + 0.1 * i) : trunk[6];
    const to: Vec = [x, y - ry * 0.2, z];
    const path = curve(from, add(mix(from, to, 0.55), [0, low ? -0.07 : -0.05, 0]), to, 12);
    branch(path, low ? 0.036 : 0.05, 0.012, 0.3, 0.55);
    for (let k = 0; k < 5; k++) {
      const a = between(0, TAU);
      const end: Vec = [
        to[0] + Math.cos(a) * rx * 0.7,
        to[1] + between(-0.05, 0.1),
        to[2] + Math.sin(a) * rz * 0.7,
      ];
      const bend = add(mix(path[8], end, 0.5), [0, -0.03, 0]);
      branch(curve(path[8], bend, end, 5), 0.014, 0.005, 0.5, 0.66, 5);
    }

    const count = Math.round(1750 * rx * (ry + rz));
    for (let k = 0; k < count; k++) {
      // Spread leaves over the cloud's surface, with a quarter of them tucked inside.
      const h = 1 - (2 * (k + 0.5)) / count;
      const a = k * GOLDEN + between(-0.2, 0.2);
      const q = Math.sqrt(1 - h * h);
      const o: Vec = [q * Math.cos(a), h, q * Math.sin(a)];
      const deep = random() < 0.25 ? between(0.55, 0.85) : between(0.88, 1.06);
      const at: Vec = [
        x + o[0] * rx * deep,
        y + o[1] * ry * deep * (h < 0 ? 0.62 : 1),
        z + o[2] * rz * deep,
      ];
      const hidden = clouds.some(
        ([cx, cy, cz, a, b, c], j) =>
          j !== i &&
          ((at[0] - cx) / a) ** 2 + ((at[1] - cy) / b) ** 2 + ((at[2] - cz) / c) ** 2 < 0.55
      );
      if (hidden) continue;
      const jitter: Vec = [between(-1, 1), between(-1, 1), between(-1, 1)];
      const normal = unit([o[0] / rx, o[1] / ry, o[2] / rz]);
      const turning = random() < 0.045 + 0.05 * ease(at[0] + 0.2);
      leaf({
        at,
        size: between(0.08, 0.118),
        dir: add(add(scale(o, 0.55), jitter, 0.75), [0, -0.25, 0]),
        tint: turning ? 1 : random() * 0.9,
        face: add(normal, jitter, 0.35),
        born: between(0.4, 0.85),
        // Shade by the cloud and the whole crown, so the leaves read as soft volumes.
        out: mix(normal, unit([at[0], (at[1] - 0.11) * 1.5, at[2]]), 0.35),
        shade: Math.min(1, deep) * (0.5 + 0.5 * ease((h + 1) / 1.7)),
      });
    }
  });

  // Mound, grass and leaves on the ground
  const mound = [
    [0, -0.99],
    [0.4, -0.985],
    [0.5, -0.965],
    [0.545, -0.94],
    [0.53, -0.92],
    [0.45, -0.895],
    [0.32, -0.875],
    [0.16, -0.865],
    [0, -0.86],
  ];
  skin(
    mound.map(([r, y], i) => {
      const below = mound[Math.max(i - 1, 0)];
      const above = mound[Math.min(i + 1, mound.length - 1)];
      const n = unit([above[1] - below[1], below[0] - above[0], 0]);
      return Array.from({ length: 65 }, (_, k) => {
        const a = (k / 64) * TAU;
        const edge = r * (1 + 0.04 * Math.sin(a * 3 + 1) + 0.025 * Math.sin(a * 5));
        const [c, s] = [Math.cos(a), Math.sin(a)];
        return [0, y, 0, edge * c, 0, edge * s, n[0] * c, n[1], n[0] * s, -1, 1];
      });
    })
  );
  for (let k = 0; k < 420; k++) {
    const a = between(0, TAU);
    const r = Math.sqrt(random()) * 0.5;
    leaf({
      at: [r * Math.cos(a), -0.875 - 0.13 * r * r, r * Math.sin(a)],
      size: between(0.035, 0.085),
      dir: [between(-0.4, 0.4), 1, between(-0.4, 0.4)],
      tint: random() * 0.8,
      face: [Math.cos(a), 0.1, Math.sin(a)],
      born: between(0.05, 0.3),
      out: [0, 1, 0.2],
      shade: 0.8,
      width: 0.09,
      droop: 0.2,
    });
  }
  for (const [a, r] of [
    [0.9, 0.42],
    [2, 0.33],
    [1.5, 0.5],
    [3.6, 0.4],
    [5.2, 0.45],
  ])
    leaf({
      at: [r * Math.cos(a), -0.872, r * Math.sin(a)],
      size: 0.12,
      dir: [Math.cos(a * 3), 0.12, Math.sin(a * 3)],
      tint: 1,
      face: [0, 1, 0],
      born: 0.95,
      out: [0, 1, 0],
      shade: 1,
      droop: -0.1,
    });
  for (let k = 0; k < 6; k++) {
    const a = k * GOLDEN;
    leaf({
      at: [Math.cos(a) * 0.46, 0.06, Math.sin(a) * 0.34],
      size: 0.095,
      dir: [Math.cos(a), 0.2, Math.sin(a)],
      tint: k % 3 ? 1 : 0.5,
      face: [0, 1, 0],
      born: FALLING,
      out: [-0.3, 0.9, 0.3],
      // Falling leaves are fully lit, so this slot holds where each one is in its fall.
      shade: k / 6,
    });
  }
  return { wood, leaves };
}
