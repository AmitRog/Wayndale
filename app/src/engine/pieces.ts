/**
 * Archetype builders: DesignSpec -> parametric preview geometry.
 * Output is a visual preview with *estimated* volume/dimensions. Not CAD.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { DesignSpec, StoneKind, StoneSpec } from "@/lib/types";
import { STONES, usSizeToDiameter } from "@/lib/types";
import {
  BRILLIANT,
  TAU,
  bezel,
  boxBezel,
  brilliant,
  caratToMm,
  chain,
  deg,
  lerp,
  mat,
  merge,
  onRing,
  prep,
  prongHead,
  smooth,
  stepCut,
  sweptBand,
  tube,
} from "./geometry";

export interface GemPart {
  geo: THREE.BufferGeometry;
  kind: StoneKind;
  /** large stones get the ray-traced refraction material */
  big: boolean;
}

export interface BuiltPiece {
  metal: THREE.BufferGeometry;
  gems: GemPart[];
  focus: { center: [number, number, number]; radius: number };
  macro: { center: [number, number, number]; radius: number };
  floorY: number;
  /** estimated metal volume in mm³ (overlaps not subtracted — an estimate) */
  metalVolume: number;
  /** estimated outer dimensions (mm), excluding chain */
  dims: { width: number; height: number; depth: number };
  hero: [number, number, number];
}

const topness = (th: number, p = 4) => Math.pow((Math.cos(th) + 1) / 2, p);
const stone = (spec: DesignSpec, role: StoneSpec["role"]) => spec.stones.find((s) => s.role === role);
const HEIGHT = { low: 0.25, classic: 0.9, high: 1.7 } as const;

/** equivalent round diameter for a stone, corrected for density */
function stoneMm(s: StoneSpec) {
  const density = STONES[s.kind].density;
  return caratToMm(s.carat) * Math.cbrt(3.52 / density);
}

function volumeOf(g: THREE.BufferGeometry) {
  const p = g.getAttribute("position");
  if (!p) return 0;
  let v = 0;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    v += a.dot(b.cross(c)) / 6;
  }
  return Math.abs(v);
}

interface Acc {
  metal: THREE.BufferGeometry[];
  gems: GemPart[];
  /** metal excluded from dims/focus (chains) */
  extra: THREE.BufferGeometry[];
}
const acc = (): Acc => ({ metal: [], gems: [], extra: [] });

function setStone(
  a: Acc,
  s: StoneSpec,
  m: THREE.Matrix4,
  o: { d?: number; sx?: number; big?: boolean; drop?: number; prongs?: number; depth?: number; noMount?: boolean } = {},
) {
  const sx = o.sx ?? (s.shape === "oval" ? 1.38 : 1);
  const d = o.d ?? stoneMm(s) / Math.cbrt(sx);
  if (s.shape === "emerald") {
    const w = (o.d ?? stoneMm(s)) * 0.86;
    const l = w * 1.42;
    a.gems.push({ geo: prep(stepCut(l, w), m), kind: s.kind, big: o.big ?? w > 2.2 });
    if (!o.noMount) a.metal.push(prep(boxBezel(l, w, Math.max(0.3, w * 0.08), o.depth ?? w * 0.52), m));
    return { d: w, l };
  }
  a.gems.push({ geo: prep(brilliant(d, sx), m), kind: s.kind, big: o.big ?? d > 2.2 });
  if (!o.noMount) {
    if (s.setting === "prong") a.metal.push(prep(prongHead(d, { sx, drop: o.drop, prongs: o.prongs }), m));
    else if (s.setting === "bezel") a.metal.push(prep(bezel(d, { sx, depth: o.depth }), m));
  }
  return { d, l: d * sx };
}

function pendantChain(a: Acc, topY: number, spread = 1) {
  a.metal.push(new THREE.TorusGeometry(1.25, 0.32, 10, 28).applyMatrix4(mat([0, topY + 0.9, 0], [0, Math.PI / 2, 0])));
  a.extra.push(
    chain(
      [
        [-34 * spread, topY + 62, -10],
        [-17 * spread, topY + 30, -4],
        [-5 * spread, topY + 8.5, -0.6],
        [0, topY + 1.2, 0],
        [5 * spread, topY + 8.5, -0.6],
        [17 * spread, topY + 30, -4],
        [34 * spread, topY + 62, -10],
      ],
      { link: 0.62, wire: 0.13 },
    ),
  );
}

type Builder = (spec: DesignSpec, a: Acc) => Partial<Pick<BuiltPiece, "focus" | "macro" | "hero">> | void;

const builders: Record<DesignSpec["archetype"], Builder> = {
  solitaire(spec, a) {
    const R = usSizeToDiameter(spec.ringSize ?? 6) / 2;
    const w = spec.bandWidth;
    const t = spec.bandThickness;
    a.metal.push(
      sweptBand({
        innerR: R,
        width: (th) => lerp(w * 1.1, w * 0.82, topness(th, 3)),
        thick: (th) => lerp(t, t * 0.92, topness(th, 3)),
        squareness: 2.3,
      }),
    );
    const c = stone(spec, "center")!;
    const sx = c.shape === "oval" ? 1.38 : 1;
    const d = stoneMm(c) / Math.cbrt(sx);
    const lift = HEIGHT[spec.settingHeight];
    const pav = d * (BRILLIANT.pavilion + BRILLIANT.girdle / 2);
    const y = R + t * 0.85 + lift + (c.setting === "bezel" ? d * 0.42 : pav);
    const m = mat([0, y, 0], [0, c.shape === "oval" ? Math.PI / 2 : Math.PI / 4, 0]);
    setStone(a, c, m, { drop: pav + lift + t * 0.45, depth: d * 0.42 + lift + 0.2 });
    const acS = stone(spec, "accent");
    if (acS && acS.qty > 0) {
      const per = Math.floor(acS.qty / 2);
      for (const s of [-1, 1])
        for (let i = 0; i < per; i++) {
          const th = s * deg(24 + i * 9.5);
          const dd = stoneMm(acS);
          a.gems.push({ geo: prep(brilliant(dd), mat(onRing(th, R + t - dd * 0.12), [0, 0, -th])), kind: acS.kind, big: false });
        }
    }
    return { macro: { center: [0, y, 0], radius: d * 1.25 } };
  },

  branches(spec, a) {
    const R = usSizeToDiameter(spec.ringSize ?? 6) / 2;
    const w = spec.bandWidth;
    const t = spec.bandThickness;
    const thA = deg(9);
    const thB = deg(64);
    const br = Math.max(0.42, w * 0.25);
    a.metal.push(
      sweptBand({
        innerR: R,
        width: (th) => lerp(w * 0.55, w * 1.08, smooth((1 - Math.cos(th)) / (1 - Math.cos(thB)) - 0.55)),
        thick: () => t,
        squareness: 2.2,
        arc: [thB - deg(13), TAU - thB + deg(13)],
        segs: 150,
      }),
    );
    const c = stone(spec, "center")!;
    const d = stoneMm(c);
    const lift = HEIGHT[spec.settingHeight] + 0.35;
    const pav = d * (BRILLIANT.pavilion + BRILLIANT.girdle / 2);
    const y = R + t * 0.8 + lift + pav;
    const rise = (u: number) => (1 - smooth(u / 0.3)) * (lift + pav * 0.55);
    for (const s of [-1, 1]) {
      for (const b of [-1, 1]) {
        const pts: [number, number, number][] = [];
        const N = 16;
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const th = s * lerp(thA, thB, u);
          const cross = u < 0.7 ? 1 : Math.cos(((u - 0.7) / 0.3) * Math.PI);
          const z = b * (w * 0.44) * cross * (0.5 + 0.5 * smooth(u / 0.22));
          pts.push(onRing(th, R + t / 2 + rise(u), z));
        }
        a.metal.push(tube(pts, br, 72, 12));
      }
      // leaves
      for (const [u, side] of [
        [0.34, 1],
        [0.5, -1],
        [0.66, 1],
      ] as const) {
        const th = s * lerp(thA, thB, u);
        const leaf = new THREE.SphereGeometry(1, 16, 10).applyMatrix4(
          mat(onRing(th, R + t / 2 + rise(u) + 0.1, side * (w * 0.44 + 0.75)), [0, side * s * 0.5, -th + s * 0.5], [0.95, 0.3, 0.5]),
        );
        a.metal.push(leaf);
      }
    }
    setStone(a, c, mat([0, y, 0], [0, Math.PI / 4, 0]), { drop: pav + lift + t * 0.4 });
    const acS = stone(spec, "accent");
    if (acS) {
      const per = Math.floor(acS.qty / 2);
      const dd = Math.max(1.1, stoneMm(acS));
      for (const s of [-1, 1])
        for (let i = 0; i < per; i++) {
          const u = 0.15 + (i * 0.5) / Math.max(1, per - 1);
          const th = s * lerp(thA, thB, u);
          const m = mat(onRing(th, R + t / 2 + rise(u) + br * 0.75), [0, 0, -th]);
          a.gems.push({ geo: prep(brilliant(dd), m), kind: acS.kind, big: false });
          a.metal.push(prep(bezel(dd, { wall: 0.2, depth: 0.75 }), m));
        }
    }
    const h = stone(spec, "hidden");
    if (h) {
      const hd = Math.max(1.4, stoneMm(h));
      const m = mat([0, R + t + lift * 0.55 + 0.35, d * 0.2 + 0.55], [Math.PI / 2, 0, 0]);
      a.gems.push({ geo: prep(brilliant(hd), m), kind: h.kind, big: false });
      a.metal.push(prep(bezel(hd, { wall: 0.22, depth: 0.9 }), m));
    }
    return { macro: { center: [0, y - 0.8, 0], radius: d * 1.55 }, hero: [0.62, 0.5, 1] };
  },

  orbit(spec, a) {
    const c = stone(spec, "center")!;
    const d = stoneMm(c);
    const OR = Math.max(6.5, d * 1.5);
    const wire = Math.max(0.45, spec.bandThickness * 0.45);
    a.metal.push(new THREE.TorusGeometry(OR, wire, 18, 120));
    const wall = 0.4;
    const ang = deg(232);
    const rr = OR - wire - d / 2 - wall + 0.15;
    const p: [number, number, number] = [Math.cos(ang) * rr, Math.sin(ang) * rr, 0.2];
    setStone(a, c, mat(p, [Math.PI / 2, 0, 0]), { depth: d * 0.46 });
    pendantChain(a, OR + wire);
    return {
      focus: { center: [0, 3.5, 0], radius: OR * 1.75 },
      macro: { center: p, radius: d * 1.3 },
      hero: [0.42, 0.12, 1],
    };
  },

  studs(spec, a) {
    const c = stone(spec, "center")!;
    const d = stoneMm(c);
    const pav = d * (BRILLIANT.pavilion + BRILLIANT.girdle / 2);
    const place = (pos: [number, number, number], rot: [number, number, number]) => {
      const m = mat(pos, rot);
      setStone(a, c, m, { drop: pav + 0.5 });
      a.metal.push(prep(new THREE.CylinderGeometry(0.42, 0.42, 10, 14).applyMatrix4(mat([0, -pav - 0.4 - 5, 0])), m));
    };
    place([-d * 0.95, 0.4, 0.5], [deg(72), 0, deg(8)]);
    place([d * 1.15, -0.3, -1.5], [deg(60), deg(-12), deg(-62)]);
    return {
      focus: { center: [0.4, -0.4, -2.2], radius: d * 2.05 },
      macro: { center: [-d * 0.95, 0.4, 0.5], radius: d * 1.1 },
      hero: [0.2, 0.25, 1],
    };
  },

  line(spec, a) {
    const R = 29;
    const c = stone(spec, "center")!;
    const d = stoneMm(c);
    const n = c.qty;
    const step = deg(Math.max(11, d * 3.6));
    const centres: number[] = [];
    for (let i = 0; i < n; i++) centres.push(Math.PI / 2 + (i - (n - 1) / 2) * step);
    const P = (ang: number): [number, number, number] => [Math.cos(ang) * R, 0, Math.sin(ang) * R];
    for (const ang of centres) setStone(a, c, mat(P(ang)), { depth: d * 0.45 });
    const gap = (d / 2 + 0.75) / R;
    const arc = (from: number, to: number) => {
      const pts: [number, number, number][] = [];
      const k = Math.max(2, Math.ceil(Math.abs(to - from) / deg(6)));
      for (let i = 0; i <= k; i++) pts.push(P(lerp(from, to, i / k)));
      a.metal.push(chain(pts, { link: 0.8, wire: 0.17 }));
    };
    for (let i = 0; i < n - 1; i++) arc(centres[i] + gap, centres[i + 1] - gap);
    arc(centres[n - 1] + gap, centres[0] - gap + TAU);
    return {
      focus: { center: [0, 0, 2], radius: R * 1.08 },
      macro: { center: P(Math.PI / 2), radius: d * 3.2 },
      hero: [0.2, 0.62, 1],
    };
  },

  signet(spec, a) {
    const R = usSizeToDiameter(spec.ringSize ?? 9.5) / 2;
    const w = spec.bandWidth;
    const t = spec.bandThickness;
    const face = Math.max(9, w * 2.6);
    a.metal.push(
      sweptBand({
        innerR: R,
        width: (th) => lerp(w, face, topness(th, 5)),
        thick: (th) => lerp(t, t * 1.75, topness(th, 6)),
        squareness: 3.4,
      }),
    );
    const plate = new THREE.CylinderGeometry(face * 0.5, face * 0.56, 1.5, 8)
      .toNonIndexed()
      .applyMatrix4(mat([0, R + t * 1.75 - 0.35, 0], [0, Math.PI / 8, 0]));
    plate.computeVertexNormals();
    a.metal.push(plate);
    return { macro: { center: [0, R + t, 0], radius: face * 0.9 }, hero: [0.55, 0.75, 1] };
  },

  twofold(spec, a) {
    const R = usSizeToDiameter(spec.ringSize ?? 6) / 2;
    const w = spec.bandWidth;
    const t = spec.bandThickness;
    a.metal.push(sweptBand({ innerR: R, width: (th) => lerp(w, w * 0.8, topness(th, 3)), thick: () => t, squareness: 2.3 }));
    const c = spec.stones.filter((s) => s.role === "center");
    const lift = HEIGHT[spec.settingHeight];
    const [s1, s2] = c;
    const d1 = stoneMm(s1);
    const pav1 = d1 * (BRILLIANT.pavilion + BRILLIANT.girdle / 2);
    const th1 = -deg(17);
    const p1 = onRing(th1, R + t * 0.8 + lift + pav1);
    setStone(a, s1, mat(p1, [0, Math.PI / 4, -th1]), { drop: pav1 + lift + t * 0.4 });
    if (s2) {
      const th2 = deg(19);
      const w2 = stoneMm(s2) * 0.86;
      const p2 = onRing(th2, R + t * 0.8 + lift + w2 * 0.46);
      const m2 = new THREE.Matrix4().multiplyMatrices(mat(p2, [0, 0, -th2]), mat([0, 0, 0], [0, deg(64), 0]));
      setStone(a, s2, m2, { depth: w2 * 0.46 + lift + 0.3 });
    }
    return { macro: { center: [0, R + t + 2, 0], radius: d1 * 1.7 }, hero: [0.35, 0.62, 1] };
  },

  cuff(spec, a) {
    const R = 5.4;
    const w = spec.bandWidth;
    const t = spec.bandThickness;
    const open = deg(38);
    a.metal.push(
      sweptBand({
        innerR: R,
        width: (th) => lerp(w * 0.42, w, Math.pow(Math.sin(th / 2), 2)),
        thick: () => t,
        squareness: 5,
        arc: [open, TAU - open],
        segs: 150,
      }),
    );
    // second, finer parallel line
    a.metal.push(
      sweptBand({
        innerR: R,
        width: () => 0.9,
        thick: () => t * 0.9,
        squareness: 3,
        arc: [open + deg(22), TAU - open - deg(22)],
        sway: () => w * 0.5 + 1.25,
        segs: 120,
      }),
    );
    for (const k of [0.5, 0.26, 0.74]) {
      const th = lerp(open + deg(22), TAU - open - deg(22), k);
      a.metal.push(
        new THREE.CylinderGeometry(0.3, 0.3, 1.6, 10).applyMatrix4(mat(onRing(th, R + t / 2, w * 0.5 + 0.5), [Math.PI / 2, 0, 0])),
      );
    }
    const acS = stone(spec, "accent");
    if (acS) {
      const dd = stoneMm(acS);
      for (let i = 0; i < acS.qty; i++) {
        const th = Math.PI + (i - (acS.qty - 1) / 2) * deg(21);
        a.gems.push({ geo: prep(brilliant(dd), mat(onRing(th, R + t - dd * 0.1), [0, 0, -th])), kind: acS.kind, big: false });
      }
    }
    return { hero: [0.9, 0.35, 0.8], macro: { center: [0, -R - t, 0], radius: 5 } };
  },

  beton(spec, a) {
    const s = spec.bandWidth / 6;
    const acS = stone(spec, "accent");
    for (const side of [-1, 1]) {
      const X = side * 9.5;
      const B = (sz: [number, number, number], p: [number, number, number]) =>
        a.metal.push(new RoundedBoxGeometry(sz[0] * s, sz[1] * s, sz[2] * s, 3, 0.22).applyMatrix4(mat([X + side * p[0] * s, p[1] * s, p[2] * s])));
      B([6, 8, 3], [0, 0, 0]);
      B([4, 4.6, 4.4], [1.5, -5.6, 0.5]);
      B([7.6, 2.6, 2.8], [-0.7, -9.1, -0.2]);
      a.metal.push(
        tube(
          [
            [X, 3.6 * s, 0],
            [X, 8 * s, 0],
            [X, 10.6 * s, -2],
            [X, 9 * s, -4.6],
            [X, 2.5 * s, -5],
          ],
          0.38,
          40,
          10,
        ),
      );
      if (acS) {
        const m = mat([X + side * 1.5 * s, -5.6 * s, (0.5 + 2.2) * s - 0.3], [Math.PI / 2, 0, Math.PI / 2]);
        setStone(a, acS, m, { noMount: true, d: 2.2 * s, big: true });
      }
    }
    return { focus: { center: [0, -1.2 * s, -1], radius: 14.5 * Math.max(1, s) }, macro: { center: [9.5, -5, 0], radius: 7 }, hero: [0.5, 0.18, 1] };
  },

  meander(spec, a) {
    const R = 8;
    a.metal.push(
      sweptBand({
        innerR: R,
        width: () => spec.bandWidth,
        thick: () => spec.bandThickness,
        squareness: 4,
        twist: (th) => th * 1.5,
        segs: 260,
        prof: 32,
      }),
    );
    pendantChain(a, R + spec.bandWidth * 0.5, 1.1);
    return { focus: { center: [0, 4, 0], radius: 17 }, macro: { center: [0, -R, 0], radius: 6 }, hero: [0.45, 0.1, 1] };
  },

  tide(spec, a) {
    const R = usSizeToDiameter(spec.ringSize ?? 7) / 2;
    a.metal.push(
      sweptBand({
        innerR: R,
        width: (th) => spec.bandWidth * (1 + 0.16 * Math.sin(th * 3)),
        thick: () => spec.bandThickness,
        squareness: 1.35,
        sway: (th) => 0.7 * Math.sin(th * 2),
        segs: 240,
      }),
    );
    return { hero: [0.8, 0.45, 1], macro: { center: [0, R, 0], radius: 5 } };
  },

  halcyon(spec, a) {
    const R = usSizeToDiameter(spec.ringSize ?? 6) / 2;
    const w = spec.bandWidth;
    const t = spec.bandThickness;
    a.metal.push(sweptBand({ innerR: R, width: (th) => lerp(w * 1.1, w * 0.9, topness(th, 3)), thick: () => t, squareness: 2.6 }));
    const c = stone(spec, "center")!;
    const sx = 1.38;
    const d = stoneMm(c) / Math.cbrt(sx);
    const lift = HEIGHT[spec.settingHeight] * 0.6;
    const depth = d * 0.45 + lift + 0.3;
    const y = R + t * 0.75 + depth - 0.1;
    setStone(a, c, mat([0, y, 0]), { depth });
    return { macro: { center: [0, y, 0], radius: d * 1.5 }, hero: [0.3, 0.72, 1] };
  },
};

export function buildPiece(spec: DesignSpec): BuiltPiece {
  const a = acc();
  const out = builders[spec.archetype](spec, a) ?? {};
  const core = merge(a.metal);
  core.computeBoundingBox();
  const bb = core.boundingBox!.clone();
  for (const g of a.gems) {
    g.geo.computeBoundingBox();
    bb.union(g.geo.boundingBox!);
  }
  const size = bb.getSize(new THREE.Vector3());
  const centre = bb.getCenter(new THREE.Vector3());
  const extra = a.extra.length ? merge(a.extra) : null;
  const metal = extra ? merge([core, extra]) : core;
  const metalVolume = volumeOf(core) + (extra ? volumeOf(extra) : 0);
  const focus = out.focus ?? { center: centre.toArray() as [number, number, number], radius: size.length() * 0.5 };
  return {
    metal,
    gems: a.gems,
    focus,
    macro: out.macro ?? { center: focus.center, radius: focus.radius * 0.5 },
    floorY: bb.min.y,
    metalVolume,
    dims: { width: size.x, height: size.y, depth: size.z },
    hero: out.hero ?? [0.6, 0.42, 1],
  };
}
