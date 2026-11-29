/**
 * Parametric jewelry geometry primitives. Units are millimetres.
 * Ring convention: ring axis = Z, centre at origin, top of the ring (stone side) = +Y.
 *
 * These are *visual, parametric previews* — not validated CAD. Nothing produced here is
 * a manufacturing file.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const TAU = Math.PI * 2;
export const deg = (d: number) => (d * Math.PI) / 180;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export function mat(
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: number | [number, number, number] = 1,
) {
  const s = typeof scale === "number" ? new THREE.Vector3(scale, scale, scale) : new THREE.Vector3(...scale);
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...pos),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    s,
  );
}

/** Normalise a geometry so heterogeneous parts can be merged into one mesh. */
export function prep(g: THREE.BufferGeometry, m?: THREE.Matrix4) {
  const n = g.index ? g.toNonIndexed() : g.clone();
  if (!n.getAttribute("normal")) n.computeVertexNormals();
  for (const name of Object.keys(n.attributes)) {
    if (name !== "position" && name !== "normal") n.deleteAttribute(name);
  }
  if (m) n.applyMatrix4(m);
  return n;
}

export function merge(parts: THREE.BufferGeometry[]) {
  if (parts.length === 0) return new THREE.BufferGeometry();
  return mergeGeometries(parts.map((p) => prep(p)), false)!;
}

const spow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

export interface BandOpts {
  innerR: number;
  /** θ = 0 at the top of the ring (+Y), increasing clockwise when viewed from +Z. */
  width: (theta: number) => number;
  thick: (theta: number) => number;
  /** Superellipse exponent of the cross-section. 2 = ellipse, 1 = knife edge, 4+ = soft rectangle. */
  squareness?: number;
  /** Rotation of the cross-section around the band centreline (radians). */
  twist?: (theta: number) => number;
  /** Radial offset of the centreline. */
  lift?: (theta: number) => number;
  /** Axial (Z) offset of the centreline. */
  sway?: (theta: number) => number;
  arc?: [number, number];
  segs?: number;
  prof?: number;
}

/** A band swept around the ring axis with a varying superellipse cross-section. */
export function sweptBand(o: BandOpts) {
  const segs = o.segs ?? 200;
  const prof = o.prof ?? 28;
  const e = 2 / (o.squareness ?? 2.6);
  const [a0, a1] = o.arc ?? [0, TAU];
  const closed = Math.abs(a1 - a0 - TAU) < 1e-6;
  const rings = closed ? segs : segs + 1;
  const pos: number[] = [];
  for (let i = 0; i < rings; i++) {
    const th = a0 + ((a1 - a0) * i) / segs;
    const w = o.width(th);
    const t = o.thick(th);
    const tw = o.twist?.(th) ?? 0;
    const rc = o.innerR + t / 2 + (o.lift?.(th) ?? 0);
    const zc = o.sway?.(th) ?? 0;
    const rx = Math.sin(th);
    const ry = Math.cos(th);
    for (let j = 0; j < prof; j++) {
      const ph = (j / prof) * TAU;
      const pr = (t / 2) * spow(Math.cos(ph), e);
      const pa = (w / 2) * spow(Math.sin(ph), e);
      const r = pr * Math.cos(tw) - pa * Math.sin(tw);
      const a = pr * Math.sin(tw) + pa * Math.cos(tw);
      pos.push(rx * (rc + r), ry * (rc + r), zc + a);
    }
  }
  const idx: number[] = [];
  const last = closed ? segs : segs;
  for (let i = 0; i < last; i++) {
    const i0 = i % rings;
    const i1 = (i + 1) % rings;
    if (!closed && i + 1 >= rings) break;
    for (let j = 0; j < prof; j++) {
      const j1 = (j + 1) % prof;
      const a = i0 * prof + j;
      const b = i1 * prof + j;
      const c = i1 * prof + j1;
      const d = i0 * prof + j1;
      idx.push(a, b, d, b, c, d);
    }
  }
  if (!closed) {
    // end caps
    for (const ring of [0, rings - 1]) {
      const base = ring * prof;
      const centre = pos.length / 3;
      let cx = 0,
        cy = 0,
        cz = 0;
      for (let j = 0; j < prof; j++) {
        cx += pos[(base + j) * 3];
        cy += pos[(base + j) * 3 + 1];
        cz += pos[(base + j) * 3 + 2];
      }
      pos.push(cx / prof, cy / prof, cz / prof);
      for (let j = 0; j < prof; j++) {
        const j1 = (j + 1) % prof;
        if (ring === 0) idx.push(centre, base + j, base + j1);
        else idx.push(centre, base + j1, base + j);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Point on a ring surface. radius measured from the ring axis. */
export function onRing(theta: number, radius: number, z = 0): [number, number, number] {
  return [Math.sin(theta) * radius, Math.cos(theta) * radius, z];
}

/** Build a flat-shaded convex solid from triangles, fixing winding so normals face outward. */
function convexFromTris(tris: THREE.Vector3[][]) {
  const pos: number[] = [];
  const nor: number[] = [];
  const c = new THREE.Vector3();
  let n = 0;
  for (const t of tris) for (const v of t) (c.add(v), n++);
  c.multiplyScalar(1 / n);
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const nn = new THREE.Vector3();
  const mid = new THREE.Vector3();
  for (const [a, b, cc] of tris) {
    ab.subVectors(b, a);
    ac.subVectors(cc, a);
    nn.crossVectors(ab, ac);
    if (nn.lengthSq() < 1e-12) continue;
    nn.normalize();
    mid.copy(a).add(b).add(cc).multiplyScalar(1 / 3).sub(c);
    const order = nn.dot(mid) >= 0 ? [a, b, cc] : [a, cc, b];
    if (nn.dot(mid) < 0) nn.negate();
    for (const v of order) {
      pos.push(v.x, v.y, v.z);
      nor.push(nn.x, nn.y, nn.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

export const BRILLIANT = { crown: 0.155, girdle: 0.03, pavilion: 0.43, table: 0.57 };

/**
 * Round brilliant (57 facets, simplified proportions). Diameter d, table up (+Y), girdle centred on y=0.
 * sx stretches X for oval outlines.
 */
export function brilliant(d: number, sx = 1) {
  const r = d / 2;
  const { crown, girdle, pavilion, table } = BRILLIANT;
  const cH = crown * d;
  const g = (girdle * d) / 2;
  const pH = pavilion * d;
  const V = (ang: number, rad: number, y: number) =>
    new THREE.Vector3(Math.cos(ang) * rad * sx, y, Math.sin(ang) * rad);
  const G = (j: number, y: number) => V((j * Math.PI) / 8, r, y);
  const T = (k: number) => V(((2 * k + 1) * Math.PI) / 8, r * table, g + cH);
  const B = (k: number) => V((2 * k * Math.PI) / 8, r * 0.8, g + cH * 0.52);
  const M = (k: number) => V(((2 * k - 1) * Math.PI) / 8, r * 0.24, -g - pH * 0.76);
  const C = new THREE.Vector3(0, -g - pH, 0);
  const TC = new THREE.Vector3(0, g + cH, 0);
  const tris: THREE.Vector3[][] = [];
  for (let k = 0; k < 8; k++) {
    tris.push([TC, T(k), T(k + 1)]);
    tris.push([T(k - 1), T(k), B(k)]);
    tris.push([T(k), B(k), G(2 * k + 1, g)], [T(k), G(2 * k + 1, g), B(k + 1)]);
    tris.push([B(k), G(2 * k - 1, g), G(2 * k, g)], [B(k), G(2 * k, g), G(2 * k + 1, g)]);
    tris.push([C, M(k), G(2 * k, -g)], [C, G(2 * k, -g), M(k + 1)]);
    tris.push([M(k), G(2 * k - 2, -g), G(2 * k - 1, -g)], [M(k), G(2 * k - 1, -g), G(2 * k, -g)]);
  }
  for (let j = 0; j < 16; j++) {
    tris.push([G(j, g), G(j + 1, g), G(j + 1, -g)], [G(j, g), G(j + 1, -g), G(j, -g)]);
  }
  return convexFromTris(tris);
}

/** Step cut (emerald / baguette). Length l (X), width w (Z), table up. */
export function stepCut(l: number, w: number, corner = 0.22) {
  const depth = w * 0.62;
  const cH = depth * 0.24;
  const g = depth * 0.03;
  const pH = depth * 0.7;
  const outline = (sl: number, sw: number, y: number) => {
    const hl = (l * sl) / 2;
    const hw = (w * sw) / 2;
    const c = Math.min(hl, hw) * corner * 2;
    return [
      [hl - c, hw],
      [hl, hw - c],
      [hl, -hw + c],
      [hl - c, -hw],
      [-hl + c, -hw],
      [-hl, -hw + c],
      [-hl, hw - c],
      [-hl + c, hw],
    ].map(([x, z]) => new THREE.Vector3(x, y, z));
  };
  const levels = [
    outline(0.62, 0.56, g + cH),
    outline(0.82, 0.8, g + cH * 0.55),
    outline(1, 1, g),
    outline(1, 1, -g),
    outline(0.78, 0.7, -g - pH * 0.4),
    outline(0.52, 0.36, -g - pH * 0.78),
    outline(0.3, 0.04, -g - pH),
  ];
  const tris: THREE.Vector3[][] = [];
  const top = levels[0];
  const tc = new THREE.Vector3(0, g + cH, 0);
  for (let i = 0; i < 8; i++) tris.push([tc, top[i], top[(i + 1) % 8]]);
  for (let L = 0; L < levels.length - 1; L++) {
    const a = levels[L];
    const b = levels[L + 1];
    for (let i = 0; i < 8; i++) {
      const i1 = (i + 1) % 8;
      tris.push([a[i], a[i1], b[i1]], [a[i], b[i1], b[i]]);
    }
  }
  const bot = levels[levels.length - 1];
  const bc = new THREE.Vector3(0, -g - pH, 0);
  for (let i = 0; i < 8; i++) tris.push([bc, bot[i], bot[(i + 1) % 8]]);
  return convexFromTris(tris);
}

/** Diameter (mm) of a round brilliant of the given carat weight (diamond density). */
export const caratToMm = (ct: number) => 6.5 * Math.cbrt(ct);

function tube(points: [number, number, number][], radius: number, segs = 40, radial = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, segs, radius, radial, false);
}
export { tube };

/** Claw-prong head for a round/oval stone. Local coords: girdle at y=0, table +Y. */
export function prongHead(d: number, opts: { prongs?: number; sx?: number; drop?: number; wire?: number } = {}) {
  const n = opts.prongs ?? 4;
  const sx = opts.sx ?? 1;
  const r = d / 2;
  const pr = opts.wire ?? clamp(d * 0.062, 0.26, 0.48);
  const pav = d * (BRILLIANT.pavilion + BRILLIANT.girdle / 2);
  const drop = opts.drop ?? pav + 0.7;
  const cH = d * BRILLIANT.crown;
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    const cx = Math.cos(a) * sx;
    const cz = Math.sin(a);
    const P = (rad: number, y: number): [number, number, number] => [cx * rad, y, cz * rad];
    const pts = [
      P(r * 0.2, -drop),
      P(r * 0.62, -pav * 0.62),
      P(r + pr * 0.75, -d * 0.03),
      P(r + pr * 0.7, d * 0.05),
      P(r * 0.86, cH * 0.62 + pr * 0.5),
    ];
    parts.push(tube(pts, pr, 36, 12));
    parts.push(new THREE.SphereGeometry(pr, 14, 10).applyMatrix4(mat(P(r * 0.86, cH * 0.62 + pr * 0.5))));
  }
  const rail = new THREE.TorusGeometry(r * 0.66, pr * 0.62, 10, 48).applyMatrix4(
    mat([0, -pav * 0.6, 0], [Math.PI / 2, 0, 0], [sx, 1, 1]),
  );
  parts.push(rail);
  const collet = new THREE.CylinderGeometry(r * 0.22, r * 0.3, drop - pav * 0.9, 20).applyMatrix4(
    mat([0, -(drop + pav * 0.9) / 2, 0]),
  );
  parts.push(collet);
  return merge(parts);
}

/** Bezel cup for a round/oval stone. Local coords as prongHead. */
export function bezel(d: number, opts: { wall?: number; sx?: number; depth?: number; open?: boolean } = {}) {
  const r = d / 2;
  const wall = opts.wall ?? clamp(d * 0.09, 0.28, 0.6);
  const depth = opts.depth ?? d * 0.5;
  const lip = d * 0.07;
  const pts = [
    new THREE.Vector2(0.001, -depth),
    new THREE.Vector2(r * 0.55, -depth),
    new THREE.Vector2(r + wall, -depth * 0.45),
    new THREE.Vector2(r + wall, lip - wall * 0.3),
    new THREE.Vector2(r + wall * 0.7, lip),
    new THREE.Vector2(r * 0.95, lip),
    new THREE.Vector2(r * 0.985, 0),
  ];
  const g = new THREE.LatheGeometry(pts, 56);
  if (opts.sx && opts.sx !== 1) g.applyMatrix4(mat([0, 0, 0], [0, 0, 0], [opts.sx, 1, 1]));
  return g;
}

/** Rectangular bezel for step-cut stones. */
export function boxBezel(l: number, w: number, wall = 0.4, depth?: number) {
  const dp = depth ?? w * 0.5;
  const shape = new THREE.Shape();
  const hl = l / 2 + wall;
  const hw = w / 2 + wall;
  const c = Math.min(l, w) * 0.2;
  shape.moveTo(hl - c, hw);
  shape.lineTo(hl, hw - c);
  shape.lineTo(hl, -hw + c);
  shape.lineTo(hl - c, -hw);
  shape.lineTo(-hl + c, -hw);
  shape.lineTo(-hl, -hw + c);
  shape.lineTo(-hl, hw - c);
  shape.lineTo(-hl + c, hw);
  shape.closePath();
  const hole = new THREE.Path();
  const il = l / 2 - 0.05;
  const iw = w / 2 - 0.05;
  const ic = c * 0.9;
  hole.moveTo(il - ic, iw);
  hole.lineTo(-il + ic, iw);
  hole.lineTo(-il, iw - ic);
  hole.lineTo(-il, -iw + ic);
  hole.lineTo(-il + ic, -iw);
  hole.lineTo(il - ic, -iw);
  hole.lineTo(il, -iw + ic);
  hole.lineTo(il, iw - ic);
  hole.closePath();
  shape.holes.push(hole);
  const wallGeo = new THREE.ExtrudeGeometry(shape, { depth: dp + w * 0.06, bevelEnabled: false });
  wallGeo.applyMatrix4(mat([0, w * 0.06, 0], [Math.PI / 2, 0, 0]));
  const floor = new THREE.BoxGeometry(l + wall * 2 - c, 0.4, w + wall * 2 - c).applyMatrix4(mat([0, -dp + 0.2, 0]));
  return merge([wallGeo, floor]);
}

/** Fine cable chain following a curve: alternating oval links. */
export function chain(points: [number, number, number][], opts: { link?: number; wire?: number; closed?: boolean } = {}) {
  const link = opts.link ?? 1.15;
  const wire = opts.wire ?? 0.2;
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    opts.closed ?? false,
  );
  const len = curve.getLength();
  const pitch = link * 2.05;
  const n = Math.max(2, Math.floor(len / pitch));
  const base = new THREE.TorusGeometry(link * 0.62, wire, 6, 16);
  base.applyMatrix4(mat([0, 0, 0], [0, 0, 0], [1.75, 1, 1]));
  const parts: THREE.BufferGeometry[] = [];
  const xAxis = new THREE.Vector3(1, 0, 0);
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();
    q.setFromUnitVectors(xAxis, t);
    q2.setFromAxisAngle(xAxis, i % 2 ? Math.PI / 2 : 0);
    q.multiply(q2);
    const m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1));
    parts.push(base.clone().applyMatrix4(m));
  }
  return merge(parts);
}
