// The Plymouth props: the Rock (whole, its two halves, the halves together with the carved "1620"), an ox pair under a yoke, a
// heavy timber carriage on spoked wheels, Faunce's carrying chair, the tools (hammer, mallet and chisel, screw jack, lever), a
// stack of squared timbers and surveyor's stakes, the desk things (open book, inkwell, quill, candle), the doorstep slab, the
// granite doorstep (a chunk of the Rock) and the chips knocked off it.
// Local origin on the ground under the middle, front toward local -z. Rules: no ink line, nothing floats, wheels have all spokes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { twoTone } from "../bridge/shade";
import { rep } from "../bridge/paint";
import { ROCK } from "./place";
import { bookTex, carveTex, flagTex } from "./ppaint";

export const PKINDS = ["rock", "seam", "rockTop", "rockChunk", "rockBot", "rock1620", "oxen", "team", "cart", "sedan", "hammer", "mallet", "chisel", "jack", "lever", "timbers", "stakes", "desktop", "quill", "slab", "cap", "gull", "pebbles", "bucket", "rod", "drum", "flagp", "rockStep", "chips", "goad"] as const;
export type PKind = typeof PKINDS[number];
export const isPKind = (k: string): k is PKind => (PKINDS as readonly string[]).includes(k);

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
const hsh = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number, z: number) => { // smooth value noise in 3D
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, s = (t: number) => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const c = (a: number, b: number, d: number) => hsh(xi + a, yi + b, zi + d), l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w); };

/** the Rock: a granite boulder (about 3.1 m long, 1.7 m deep, 1.1 m tall above the sand): the intersection of an ellipsoid and a
 *  dozen chiselled planes (a flat top to stand on, a flat front for the carved date, sloped shoulders), edges eased a little so
 *  they read as chipped, flat shaded so every face is a facet; its foot is buried in the sand (no flat rim). `part` keeps only
 *  what lies below or above the split: a rough, pale, freshly broken face, clamped to the true cross-section (no overhanging lip);
 *  the top part's origin is on its split face, so it stands on its break when set on the ground */
const RK = { cy: 0.5, a: 1.58, b: 0.82, c: 0.98, k: 48 };
const unit = (n: number[]) => { const l = Math.hypot(n[0], n[1], n[2]); return [n[0] / l, n[1] / l, n[2] / l]; };
const PLANES: { n: number[]; c: number }[] = ([
  [[0.04, 1, 0.03], 0.625], [[0, 0.74, -0.67], 0.8], [[0.12, 0.7, 0.7], 0.8], [[0.82, 0.58, 0.08], 1.2], [[-0.86, 0.5, 0.1], 1.25],
  [[0.03, 0.02, -1], 0.8], [[-0.06, 0.05, 1], 0.86], [[1, 0.04, 0.12], 1.4], [[-1, 0.06, -0.14], 1.36],
  [[0.7, 0.1, -0.7], 1.12], [[-0.66, 0.12, 0.74], 1.12], [[-0.7, 0.05, -0.7], 1.06], [[0.62, 0.15, 0.77], 1.1], [[0, -0.5, -0.85], 0.8],
] as [number[], number][]).map(([n, c]) => ({ n: unit(n), c }));
/** the Rock's implicit field (metres, negative inside): a smooth max of the ellipsoid and the planes */
const rkField = (x: number, y: number, z: number) => {
  const dy = y - RK.cy, ex = x / RK.a, ey = dy / RK.b, ez = z / RK.c;
  let s = Math.exp(RK.k * (Math.sqrt(ex * ex + ey * ey + ez * ez) - 1) * 0.75);
  for (const p of PLANES) s += Math.exp(RK.k * (p.n[0] * x + p.n[1] * dy + p.n[2] * z - p.c));
  return Math.log(s) / RK.k; };
/** distance along a direction from a point inside, to the surface */
const rkHit = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number) => { let lo = 0, hi = 4; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (rkField(ox + dx * m, oy + dy * m, oz + dz * m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
/** the broken face's roughness (metres): the same on the bottom half's top and the top half's underside, so they mate */
const jagAt = (x: number, z: number) => 0.07 * Math.sin(x * 3.1 + 0.7) + 0.05 * Math.sin(z * 5.3 + x * 1.7) + 0.05 * (vn(x * 4, 0, z * 4) - 0.5) + 0.03 * (vn(x * 11 + 4, 0, z * 11) - 0.5);
const MEND = 0.22; // the 1880 break, mended: nearly straight (the wavy roughness scaled down)
const jagM = (x: number, z: number) => jagAt(x, z) * MEND;
const rockGeo = (part: "whole" | "top" | "bot", mend = false) => {
  const R = ROCK, g = new THREE.IcosahedronGeometry(1, 20), p = g.attributes.position as THREE.BufferAttribute, col: number[] = [];
  const jag = mend ? jagM : jagAt;
  const cutS = new Map<number, number>(); // the section's radius along an azimuth at the split (cached per azimuth bucket)
  const sect = (px: number, pz: number) => { const az = Math.atan2(pz, px), key = Math.round(az * 400); let s = cutS.get(key); if (s === undefined) { s = rkHit(0, R.cut, 0, Math.cos(az), 0, Math.sin(az)); cutS.set(key, s); } return s; };
  const base = new THREE.Color("#8c8880"), fresh = new THREE.Color(mend ? "#cfc8b6" : "#7a7874"), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const ux = p.getX(i), uy = p.getY(i), uz = p.getZ(i), t = rkHit(0, RK.cy, 0, ux, uy, uz);
    let x = ux * t, y = RK.cy + uy * t, z = uz * t, isCut = 0;
    if (part !== "whole") { const cy = R.cut + jag(x, z), out = part === "top" ? y < cy : y > cy;
      if (out) { y = cy; isCut = 1; const r = Math.hypot(x, z), s = sect(x, z) - 0.015; if (r > s) { x *= s / r; z *= s / r; } } }
    // pale near the break: a fresh edge (a hand's width) and the whole broken face
    const dcut = part === "whole" ? 9 : Math.abs(y - R.cut), pale = isCut ? 1 : Math.max(0, 1 - dcut / (mend ? 0.05 : 0.08)) * (mend ? 0.8 : 0.55);
    const n = vn(x * 3 + 5, y * 3, z * 3), wet = part === "top" ? 0 : Math.max(0, 1 - (y + 0.05) / 0.4);
    c.copy(base).lerp(fresh, pale).multiplyScalar((0.92 + 0.16 * n) * (1 - 0.34 * wet));
    col.push(c.r, c.g, c.b);
    if (part === "top") y -= R.cut;
    p.setXYZ(i, x, y, z); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
/** speckled granite on facets: dark mica and pale feldspar flecks, soft blotches, a few hairline cracks (object-space noise, no uv) */
const rockMat = () => { const m = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff", vertexColors: true, flatShading: true })), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRkP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRkP = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vRkP;
float rkH(vec3 p){ p = 50.0 * fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); return -1.0 + 2.0 * fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rkN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rkH(i), rkH(i + vec3(1,0,0)), f.x), mix(rkH(i + vec3(0,1,0)), rkH(i + vec3(1,1,0)), f.x), f.y), mix(mix(rkH(i + vec3(0,0,1)), rkH(i + vec3(1,0,1)), f.x), mix(rkH(i + vec3(0,1,1)), rkH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec3 q = vRkP; float fw = length(fwidth(q));
    float k1 = 1.0 - smoothstep(0.4, 1.2, fw * 80.0), k2 = 1.0 - smoothstep(0.4, 1.2, fw * 30.0);
    float fl = rkN(q * 80.0) * 0.5 + 0.5, fl2 = rkN(q * 30.0 + 9.0) * 0.5 + 0.5, bl = rkN(q * 6.0 + 3.0) * 0.5 + 0.5, bg = rkN(q * 1.6 + 5.0) * 0.5 + 0.5;
    // each flat face (its object-space normal from the screen derivatives) gets its own value: tops pale, sides darker, a little jitter
    vec3 fn = normalize(cross(dFdx(q), dFdy(q))); float up = fn.y, jit = rkH(floor(fn * 5.0) + 3.0);
    float sh = (0.78 + 0.3 * smoothstep(-0.2, 0.95, up) + 0.12 * jit) * (1.0 + 0.2 * (bl - 0.5) + 0.12 * (bg - 0.5));
    sh *= 1.0 - 0.34 * smoothstep(0.72, 0.8, fl) * k1;
    sh *= 1.0 - 0.28 * smoothstep(0.7, 0.8, fl2) * k2;
    sh *= 1.0 + 0.22 * smoothstep(0.72, 0.84, rkN(q * 36.0 + 21.0) * 0.5 + 0.5) * k2;
    diffuseColor.rgb *= sh * mix(vec3(1.0), vec3(1.07, 0.98, 0.94), smoothstep(0.5, 0.8, bl)); }`); };
  m.customProgramCacheKey = () => "plyRockG2"; return m; };

/** the ox: a broad brown body (a stretched sphere), a deep chest, four legs to the ground with dark hooves, a heavy head low in
 *  front with short curved horns, a tail; heading +x */
const OXA = "#583018", OXB = "#6e4a34";
const oxGroup = (b: Batch, ox: number, oz: number, hide: string, seed: number) => {
  const hm = M("plyOx" + hide, hide), dk = M("plyOxD", "#2e1c12"), horn = M("plyHorn", "#f2ead0"), muz = M("plyMuz", "#4a3630"), blaze = M("plyBlaze", "#efe6d2"), eyeW = M("plyEyeW", "#f6f2e8"), eyeP = M("plyEyeP", "#141014");
  const ell = (sx: number, sy: number, sz: number, x: number, y: number, z: number, rz = 0, rx = 0, mat = hm, seg: [number, number] = [18, 12]) => { const g = new THREE.SphereGeometry(1, seg[0], seg[1]); g.scale(sx, sy, sz); g.rotateX(rx); g.rotateZ(rz); g.translate(ox + x, y, oz + z); b.add(g, mat); };
  ell(1.15, 0.5, 0.42, 0, 1.18, 0, 0, 0, hm, [24, 16]); ell(0.45, 0.48, 0.4, 0.78, 1.08, 0); ell(0.4, 0.3, 0.34, 0.7, 1.45, 0, 0, 0, hm, [16, 10]);
  // a thick neck rising from the shoulders to the head, the yoke lying on it; a darker dewlap hangs under it
  ell(0.46, 0.3, 0.3, 1.12, 1.28, 0, -0.5); ell(0.3, 0.14, 0.2, 1.1, 0.96, 0, -0.3, 0, dk, [12, 8]);
  for (const [lx, lz] of [[0.75, -0.2], [0.75, 0.2], [-0.8, -0.2], [-0.8, 0.2]]) { b.add(cyl(0.085, 0.07, 0.9, ox + lx, 0.5, oz + lz, 10), hm); b.add(cyl(0.075, 0.085, 0.1, ox + lx, 0.05, oz + lz, 10), dk); }
  // the head: a long face pointing down and forward, a pale blaze down it, a dark muzzle with two nostrils
  ell(0.4, 0.27, 0.23, 1.46, 1.16, 0, -0.55); ell(0.22, 0.07, 0.07, 1.54, 1.27, 0, -0.55, 0, blaze, [10, 8]);
  ell(0.16, 0.13, 0.16, 1.72, 0.97, 0, -0.5, 0, muz, [14, 10]); for (const sz of [-1, 1]) ell(0.025, 0.025, 0.025, 1.83, 0.97, sz * 0.06, 0, 0, dk, [6, 5]);
  for (const sz of [-1, 1]) {
    // eyes on the sides of the face (white with a dark pupil), ears out to each side, a pale curved horn
    ell(0.05, 0.05, 0.04, 1.5, 1.23, sz * 0.2, 0, 0, eyeW, [8, 6]); ell(0.032, 0.036, 0.03, 1.525, 1.225, sz * 0.222, 0, 0, eyeP, [8, 6]);
    ell(0.07, 0.04, 0.16, 1.3, 1.36, sz * 0.36, 0, sz * 0.35, hm, [10, 8]); ell(0.045, 0.025, 0.1, 1.32, 1.36, sz * 0.37, 0, sz * 0.35, M("plyEarIn", "#c89a88"), [8, 6]);
    const h1 = new THREE.ConeGeometry(0.058, 0.26, 8); h1.translate(0, 0.13, 0); h1.rotateX(sz * 1.15); h1.translate(ox + 1.3, 1.38, oz + sz * 0.14); b.add(h1, horn);
    const h2 = new THREE.ConeGeometry(0.04, 0.22, 8); h2.translate(0, 0.11, 0); h2.rotateX(sz * 0.15); h2.translate(ox + 1.3, 1.38 + 0.26 * Math.cos(1.15) * 0.95, oz + sz * (0.14 + 0.26 * Math.sin(1.15) * 0.95)); b.add(h2, horn); }
  const t = cyl(0.025, 0.02, 0.8, 0, -0.4, 0, 6); t.rotateZ(-0.15); t.translate(ox - 1.15, 1.32, oz); b.add(t, hm); ell(0.07, 0.14, 0.07, -1.28, 0.55, 0, 0, 0, dk, [8, 6]);
  void seed; };

/** a spoked wheel (radius r, in the local x-y plane), hub at (x, y, z) */
const wheel = (b: Batch, x: number, y: number, z: number, r: number) => { const w = M("plyWheel", "#5a3e26"), ir = M("plyIron", "#2c2a2c");
  const rim = new THREE.TorusGeometry(r, 0.045, 8, 32); rim.translate(x, y, z); b.add(rim, ir);
  const rim2 = new THREE.TorusGeometry(r - 0.06, 0.04, 8, 32); rim2.translate(x, y, z); b.add(rim2, w);
  b.add(cyl(0.09, 0.09, 0.2, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(x, y, z), w);
  for (let k = 0; k < 12; k++) { const s = cyl(0.022, 0.022, r - 0.08, 0, (r - 0.08) / 2, 0, 6); s.rotateZ((k / 12) * Math.PI * 2); s.translate(x, y, z); b.add(s, w); } };

/** a hanging chain of oval iron links from a to b (local coords), sagging `sag` m in the middle; links alternate flat and edge-on so it reads as a chain,
 *  dark steel against the hide and the sand */
const chainRun = (b: Batch, a: [number, number, number], c: [number, number, number], sag: number) => { const iron = M("plyTrace", "#4a4d5a"), len = Math.hypot(c[0] - a[0], c[2] - a[2], c[1] - a[1]), n = Math.max(4, Math.round(len / 0.15));
  const at = (t: number): [number, number, number] => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t];
  for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), q0 = at(Math.max(0, t - 0.02)), q1 = at(Math.min(1, t + 0.02)), dx = q1[0] - q0[0], dy = q1[1] - q0[1], dz = q1[2] - q0[2];
    const lk = new THREE.TorusGeometry(0.062, 0.026, 6, 12); lk.scale(1.6, 1, 1); if (i % 2) lk.rotateX(Math.PI / 2);
    lk.rotateZ(Math.atan2(dy, Math.hypot(dx, dz))); lk.rotateY(Math.atan2(-dz, dx)); lk.translate(p[0], p[1], p[2]); b.add(lk, iron); } };

let chairWood: THREE.MeshLambertMaterial | null = null;
let rkM: THREE.Material | null = null;
const rockMatShared = () => (rkM ??= rockMat());

export const buildPProp = (kind: PKind, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const oak = lam("plyPrOak", () => ({ map: planksHD(), color: "#7a5236" })), dark = lam("plyPrDark", () => ({ map: planksHD(), color: "#4e3424" })), iron = M("plyPrIron", "#2c2a2c");
  // the rock keeps its own mesh: Batch drops vertex colours
  const rk = (geo: THREE.BufferGeometry) => { const m = new THREE.Mesh(geo, rockMatShared()); m.castShadow = true; m.receiveShadow = true; g.add(m); };
  if (kind === "rock") rk(rockGeo("whole"));
  if (kind === "rockBot") rk(rockGeo("bot", !!w)); // w = 1: the 1880 mended break (nearly straight, pale)
  if (kind === "rockTop") rk(rockGeo("top", !!w));
  if (kind === "rockChunk") { const t = rockGeo("top"); t.scale(1, 1.6, 1); t.translate(0, -0.1, 0); rk(t); } // the broken top half out in the town: a thick chunk, its fresh split face underneath
  if (kind === "seam") { // the 1880 cement joint: a pale bead round the Rock where the two halves meet (origin as the Rock's; it follows the mended break),
    // with a thin grey shadow line just under it, so the line between the halves reads from every side
    const pts: THREE.Vector3[] = [], low: THREE.Vector3[] = [];
    for (let i = 0; i < 90; i++) { const az = (i / 90) * Math.PI * 2, r = rkHit(0, ROCK.cut, 0, Math.cos(az), 0, Math.sin(az)) - 0.012, x = r * Math.cos(az), z = r * Math.sin(az), y = ROCK.cut + jagM(x, z) + 0.005;
      pts.push(new THREE.Vector3(x, y, z)); low.push(new THREE.Vector3(x * 1.004, y - 0.03, z * 1.004)); }
    const tube = (P: THREE.Vector3[], r: number, col: string) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 270, r, 6, true), M(col, col)); g.add(m); };
    tube(low, 0.007, "#6e6a62"); tube(pts, 0.021, "#dcd6c6"); }
  if (kind === "rock1620") { rk(rockGeo("bot", true)); const t = rockGeo("top", true); t.translate(0, ROCK.cut + 0.005, 0); rk(t); g.add(buildPProp("seam", 0));
    // the carved date on the front's flat middle, UNDER the joint (w = digits cut so far, 0..4): a decal with a recess look (ppaint.carveTex)
    const n = Math.round(w || 4); if (n > 0) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.226), new THREE.MeshLambertMaterial({ map: carveTex(n), transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }));
      const bg = rockGeo("bot", true), bp = bg.attributes.position as THREE.BufferAttribute; let zf = 0; for (let i = 0; i < bp.count; i++) if (Math.abs(bp.getX(i)) < 0.3 && Math.abs(bp.getY(i) - 0.4) < 0.1) zf = Math.min(zf, bp.getZ(i));
      d.position.set(0, 0.4, zf - 0.008); d.rotation.y = Math.PI; g.add(d); } }
  if (kind === "rockStep") { // the doorstep: a rough block of the Rock's own granite (its top half, squashed to a step: flat worn top at 0.3 m, chipped edges,
    // a pale fresh break low on its sides), same speckle as the Rock; origin on the ground under its middle, long side along x
    const t = rockGeo("top"); t.scale(0.5 * (w || 1), 0.85, 0.42 * (1 + ((w || 1) - 1) * 0.6)); t.translate(0, -0.03, 0); rk(t); }
  if (kind === "chips") { // fragments knocked off the Rock: w = 0 five lying on the ground around the origin (about 0.9 m across); w = 1 four in flight, a small
    // fan rising from the origin (frozen mid-air, sparks off a hammer's strike)
    const pts: [number, number, number, number][] = w ? [[-0.1, 0.06, 0.02, 0.026], [0.07, 0.15, -0.03, 0.03], [0.14, 0.26, 0.04, 0.022], [-0.04, 0.34, 0.0, 0.024]]
      : [[-0.3, 0.02, 0.1, 0.05], [0.12, 0.02, -0.18, 0.038], [0.34, 0.02, 0.14, 0.045], [-0.12, 0.02, -0.3, 0.03], [0.02, 0.02, 0.22, 0.034]];
    for (const [x, y, z, r] of pts) { const c = new THREE.IcosahedronGeometry(1, 0); c.scale(r * 1.4, r * 0.8, r); c.rotateY(x * 17 + z * 9); c.rotateZ(y * 11); c.translate(x, y, z);
      const cp = c.attributes.position as THREE.BufferAttribute, col: number[] = []; for (let i = 0; i < cp.count; i++) col.push(0.5, 0.48, 0.45); c.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); rk(c); } }
  if (kind === "slab") { // the doorstep: a rough grey granite slab, its top worn flat, ragged ends
    const s = new THREE.BoxGeometry(1.25, 0.3, 0.62, 10, 3, 6), p = s.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = y > 0.14 ? 0.01 : 0.05; p.setXYZ(i, x + (vn(x * 6, y * 6, z * 6) - 0.5) * k * 2, y + 0.15, z + (vn(x * 5 + 3, y * 5, z * 5) - 0.5) * k * 2); }
    s.computeVertexNormals(); b.add(s, M("plySlab", "#8a847a")); }
  if (kind === "oxen") { // a pair under one yoke (along z), heading +x; the yoke beam lies ON the necks just ahead of the humps, a U-bow hanging round each
    // neck, and a chain of iron links from the yoke's ring sagging back to the carriage's tongue (w = its length in m, default 2.6)
    oxGroup(b, 0, -0.55, OXA, 1); oxGroup(b, 0, 0.55, OXB, 2);
    b.add(B(1.02, 1.4, -0.95, 1.2, 1.54, 0.95), oak); for (const sz of [-1, 1]) { const bw = new THREE.TorusGeometry(0.36, 0.03, 6, 16, Math.PI); bw.rotateZ(Math.PI); bw.rotateY(Math.PI / 2); bw.translate(1.11, 1.44, sz * 0.55); b.add(bw, dark); }
    // dark iron chain: one from the yoke's ring back to the carriage tongue between the two animals, and a trace chain down each flank from the yoke's ends
    // (big dark links, sagging), so the harness reads against the hide and the sand
    const cl = w || 2.6, ironT = M("plyTrace", "#4a4d5a");
    b.add(new THREE.TorusGeometry(0.1, 0.03, 6, 12).translate(1.11, 1.33, 0), ironT);
    chainRun(b, [1.11, 1.3, 0], [1.11 - cl, 0.7, 0], 0.14);
    for (const sz of [-1, 1]) { b.add(new THREE.TorusGeometry(0.075, 0.026, 6, 10).translate(1.11, 1.4, sz * 0.98), ironT); chainRun(b, [1.11, 1.4, sz * 0.98], [-1.3, 1.0, sz * 0.98], 0.3); chainRun(b, [-1.3, 1.0, sz * 0.98], [1.11 - cl, 0.72, sz * 0.05], 0.1); } }
  if (kind === "team") { // two ox pairs in a line, each under its own yoke, heading +x: the lead pair at the origin, the rear pair w m behind it (default 3.9); a trace chain
    // runs down EACH side, from the lead yoke's end along the flank to the rear yoke's end and on back out of the picture toward the load (a heavy log chain: big dark links)
    const sp = w || 3.9;
    for (const px of [0, -sp]) { oxGroup(b, px, -0.55, OXA, 1); oxGroup(b, px, 0.55, OXB, 2);
      b.add(B(px + 1.02, 1.4, -0.95, px + 1.2, 1.54, 0.95), oak);
      for (const sz of [-1, 1]) { const bw = new THREE.TorusGeometry(0.36, 0.03, 6, 16, Math.PI); bw.rotateZ(Math.PI); bw.rotateY(Math.PI / 2); bw.translate(px + 1.11, 1.44, sz * 0.55); b.add(bw, dark);
        b.add(new THREE.TorusGeometry(0.075, 0.026, 6, 10).translate(px + 1.11, 1.4, sz * 0.98), M("plyTrace", "#4a4d5a")); } }
    for (const sz of [-1, 1]) { chainRun(b, [1.11, 1.4, sz * 0.98], [1.11 - sp, 1.4, sz * 0.98], 0.62); chainRun(b, [1.11 - sp, 1.4, sz * 0.98], [1.11 - sp - 9, 0.85, sz * 0.9], 0.5); } }
  if (kind === "cart") { // a heavy low carriage: a plank bed on two axles, four spoked wheels, a tongue out to the front (+x); w tips it (rad)
    b.add(B(-1.25, 0.62, -0.72, 1.25, 0.76, 0.72), oak); for (const sz of [-1, 1]) b.add(B(-1.25, 0.76, sz * 0.72 - 0.05, 1.25, 0.92, sz * 0.72 + 0.05), dark);
    for (const x of [-0.85, 0.85]) b.add(cyl(0.05, 0.05, 1.8, 0, 0, 0, 8).rotateX(Math.PI / 2).translate(x, 0.52, 0), iron);
    for (const x of [-0.85, 0.85]) for (const sz of [-1, 1]) wheel(b, x, 0.52, sz * 0.88, 0.5);
    b.add(B(1.25, 0.6, -0.05, 2.9, 0.7, 0.05), dark); }
  if (kind === "sedan") { // Faunce's carrying chair, ONE wood (oak): a high-backed armchair (front toward local -z, arms on the +-x sides, rails
    // on posts, open underneath), a carrying pole along each side at x = +-0.38 UNDER the seat (y 0.32), held to the chair legs by solid
    // wooden brackets, well outside the sitter's body. w = 1: set down, the poles taken off
    // shade lift 0 (twoTone's second argument): the shared lift is a pale lilac ADDED on every face turned from the sun, which turned the
    // chair's far-side posts and rails into pale lilac-grey panels (Plymouth round 3); without it a shaded plank is just darker wood
    const wood = (chairWood ??= twoTone(new THREE.MeshLambertMaterial({ color: "#8c5c3a", emissive: new THREE.Color("#3a200c") }), 0));
    b.add(B(-0.28, 0.5, -0.26, 0.28, 0.56, 0.26), wood); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.24 - 0.03, 0, sz * 0.22 - 0.03, sx * 0.24 + 0.03, 0.5, sz * 0.22 + 0.03), wood);
    b.add(B(-0.28, 0.56, 0.2, 0.28, 1.25, 0.26), wood);
    for (const sx of [-1, 1]) { b.add(B(sx * 0.27 - 0.03, 0.78, -0.26, sx * 0.27 + 0.03, 0.83, 0.26), wood); b.add(B(sx * 0.27 - 0.03, 0.56, -0.26, sx * 0.27 + 0.03, 0.78, -0.2), wood); b.add(B(sx * 0.27 - 0.03, 0.56, 0.2, sx * 0.27 + 0.03, 0.78, 0.26), wood); }
    const L = 2.6;
    if (!w) for (const sx of [-1, 1]) {
      b.add(B(sx * 0.38 - 0.04, 0.28, -L / 2, sx * 0.38 + 0.04, 0.36, L / 2), wood);
      for (const zc of [-0.22, 0.22]) b.add(B(sx * 0.24 - 0.03, 0.24, zc - 0.055, sx * 0.38 + 0.045, 0.4, zc + 0.055), wood);
    } }
  if (kind === "hammer") { // a hand hammer (origin at the grip, handle along local x, head up at the +x end)
    b.add(cyl(0.018, 0.018, 0.34, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0.12, 0, 0), oak); b.add(B(0.27, -0.03, -0.03, 0.33, 0.11, 0.03), iron); }
  if (kind === "mallet") { // a stonecutter's club hammer (origin at the grip, handle along local x, a plain square iron head across its +x end, bright striking faces)
    const steel = M("plyMalletI", "#4c4f58"), face = M("plyMalletF", "#aab0bc");
    b.add(cyl(0.022, 0.022, 0.38, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0.17, 0, 0), oak);
    b.add(B(0.32, -0.1, -0.06, 0.44, 0.1, 0.06), steel); b.add(B(0.31, -0.115, -0.065, 0.45, -0.1, 0.065), face); b.add(B(0.31, 0.1, -0.065, 0.45, 0.115, 0.065), face); }
  if (kind === "chisel") { // a stone chisel (origin at the butt end, along local x, the cutting edge at +x): a dark flared striking head, a slim steel shaft, a flat wedge
    // blade ground to a bright cutting edge
    const st = M("plyChisel", "#69707d"), edge = M("plyChiselE", "#dde2ea"), bld = M("plyChiselB", "#b4bbc8");
    b.add(cyl(0.036, 0.022, 0.05, 0, 0, 0, 10).rotateZ(Math.PI / 2).translate(0.0, 0, 0), iron); b.add(cyl(0.024, 0.024, 0.3, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0.2, 0, 0), st);
    const bl = new THREE.BoxGeometry(0.14, 0.04, 0.032), bq = bl.attributes.position as THREE.BufferAttribute; // the blade: 0.14 long, ground thin and flared at the edge
    for (let i = 0; i < bq.count; i++) if (bq.getX(i) > 0) { bq.setZ(i, bq.getZ(i) * 0.12); bq.setY(i, bq.getY(i) * 1.5); }
    bl.translate(0.41, 0, 0); b.add(bl, bld); b.add(B(0.478, -0.03, -0.003, 0.482, 0.03, 0.003), edge); }
  if (kind === "jack") { // a screw jack (origin on the ground at its middle; w = how far the screw is wound out, m): a timber base, a squat iron
    // housing, a long bright threaded screw (thread rings), a crank bar through its head toward local +x, a timber pad on top
    const hi = M("plyJackH", "#6e7078"), sc = M("plyJackS", "#b8bcc6"), th = M("plyJackT", "#dfe2e8"), bar = M("plyJackB", "#5a4632"), e = w || 0, yt = 0.64 + e;
    b.add(B(-0.26, 0, -0.26, 0.26, 0.08, 0.26), oak); b.add(cyl(0.13, 0.17, 0.24, 0, 0.2, 0, 14), hi); b.add(cyl(0.155, 0.155, 0.04, 0, 0.34, 0, 14), hi);
    b.add(cyl(0.05, 0.05, yt - 0.34, 0, 0.34 + (yt - 0.34) / 2, 0, 10), sc);
    for (let y = 0.4; y < yt - 0.02; y += 0.05) b.add(new THREE.TorusGeometry(0.056, 0.011, 5, 12).rotateX(Math.PI / 2).translate(0, y, 0), th);
    b.add(cyl(0.085, 0.085, 0.07, 0, yt - 0.05, 0, 12), hi);
    b.add(cyl(0.022, 0.022, 1.12, 0, 0, 0, 7).rotateZ(Math.PI / 2).translate(0.38, yt - 0.05, 0), bar); b.add(new THREE.SphereGeometry(0.045, 8, 6).translate(0.94, yt - 0.05, 0), bar); b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(-0.18, yt - 0.05, 0), bar);
    b.add(cyl(0.14, 0.14, 0.04, 0, yt + 0.02, 0, 14), hi); b.add(B(-0.17, yt + 0.04, -0.17, 0.17, yt + 0.24, 0.17), oak); }
  if (kind === "goad") { // an ox driver's goad: a long straight stick standing on its iron-shod point (origin on the ground at its foot), a rounded grip knob on top
    b.add(cyl(0.022, 0.026, 1.7, 0, 0.85, 0, 8), oak); b.add(cyl(0.03, 0.02, 0.12, 0, 0.06, 0, 8), iron); b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(0, 1.71, 0), dark); }
  if (kind === "lever") { const L = w || 2.4; b.add(cyl(0.05, 0.062, L, 0, 0, 0, 10).rotateZ(Math.PI / 2), oak); b.add(cyl(0.07, 0.055, 0.26, 0, 0, 0, 10).rotateZ(-Math.PI / 2).translate(L / 2, 0, 0), iron); } // a wooden lever along local x (w = its length, default 2.4 m; origin at its middle), an iron-shod tip at +x
  if (kind === "timbers") { // squared timbers stacked in three layers on the sand, their ends toward the cameras' sides (along x)
    const L = w || 3.2; for (const [z, y] of [[-0.42, 0], [-0.14, 0], [0.14, 0], [0.42, 0], [-0.28, 0.26], [0, 0.26], [0.28, 0.26], [-0.14, 0.52], [0.14, 0.52]] as [number, number][]) b.add(B(-L / 2 + (y > 0.3 ? 0.2 : 0), y, z - 0.12, L / 2 - (y > 0.3 ? 0.1 : 0), y + 0.25, z + 0.12, 1), lam("plyTimber", () => ({ map: rep(planksHD(), 1, 0.3), color: "#a07850" }))); }
  if (kind === "stakes") { // three surveyor's stakes driven into the sand in a line along x, a white rag tied to each top
    for (const x of [-1.2, 0, 1.2]) { b.add(B(x - 0.03, 0, -0.03, x + 0.03, 0.9, 0.03), oak); b.add(B(x - 0.06, 0.78, -0.045, x + 0.06, 0.86, 0.045), M("plyRag", "#efe8d8")); } }
  if (kind === "desktop") { // on the table top (origin there): the open book lying flat, an inkwell with a quill in it, a lit candle
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), lam("plyBookM", () => ({ map: bookTex(), emissive: new THREE.Color(0.2, 0.18, 0.15), emissiveMap: bookTex() }))); bk.rotation.x = -Math.PI / 2; bk.position.set(-0.1, 0.012, -0.02); g.add(bk);
    b.add(B(-0.36, 0, -0.2, 0.16, 0.012, 0.16), M("plyBookC", "#3a2216"));
    b.add(cyl(0.035, 0.04, 0.06, 0.32, 0.03, 0.05, 12), M("plyInk", "#2a2a30")); if (!w) { const q = new THREE.ConeGeometry(0.018, 0.28, 6); q.rotateZ(-0.5); q.translate(0.38, 0.17, 0.05); b.add(q, M("plyQuill", "#f0ece2")); }
    b.add(cyl(0.05, 0.06, 0.02, -0.55, 0.01, 0.15, 12), M("plyPew", "#8a8a90")); b.add(cyl(0.022, 0.022, 0.2, -0.55, 0.12, 0.15, 10), M("plyWax", "#efe4c8"));
    const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8).scale(0.016, 0.04, 0.016), new THREE.MeshBasicMaterial({ color: "#ffd890" })); fl.position.set(-0.55, 0.26, 0.15); g.add(fl); }
  if (kind === "quill") { // a quill held in a hand (origin at the grip): feather end up, the nib 0.1 m below the grip
    const q = new THREE.ConeGeometry(0.02, 0.3, 6); q.rotateX(Math.PI); q.translate(0, 0.05, 0); b.add(q, M("plyQuill", "#f0ece2"));
    const n = new THREE.ConeGeometry(0.006, 0.04, 5); n.rotateX(Math.PI); n.translate(0, -0.12, 0); b.add(n, M("plyInk", "#2a2a30")); }
  if (kind === "cap") { // a liberty cap: a soft red cap hung at the pole's top (origin at its base)
    const c = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); c.scale(0.22, 0.3, 0.2); b.add(c, M("plyCap", "#b02a26")); }
  if (kind === "gull") { // a gull standing on the sand (origin under it, beak toward local -z): white body, grey folded wings, yellow beak and legs
    const bd = new THREE.SphereGeometry(1, 12, 9); bd.scale(0.1, 0.1, 0.2); bd.translate(0, 0.25, 0); b.add(bd, M("plyGullW", "#f2f0ea"));
    const wg = new THREE.SphereGeometry(1, 10, 8); wg.scale(0.105, 0.06, 0.17); wg.translate(0, 0.29, 0.04); b.add(wg, M("plyGullG", "#9aa0a8"));
    const hd = new THREE.SphereGeometry(0.065, 10, 8); hd.translate(0, 0.37, -0.17); b.add(hd, M("plyGullW", "#f2f0ea"));
    const bk = new THREE.ConeGeometry(0.02, 0.09, 6); bk.rotateX(-Math.PI / 2); bk.translate(0, 0.365, -0.265); b.add(bk, M("plyGullB", "#e8a424"));
    for (const sx of [-1, 1]) b.add(cyl(0.008, 0.008, 0.17, sx * 0.04, 0.085, -0.02, 5), M("plyGullB", "#e8a424"));
    const tl = new THREE.ConeGeometry(0.05, 0.14, 6); tl.rotateX(Math.PI / 2); tl.translate(0, 0.27, 0.26); b.add(tl, M("plyGullG", "#9aa0a8")); }
  if (kind === "pebbles") { // wet-sand stones scattered over about 5 x 2 m (x, z), half buried; w = a seed
    const sd = (w || 1) * 7.3;
    for (let i = 0; i < 16; i++) { const x = (hsh(i, sd, 1) - 0.5) * 5, z = (hsh(i, sd, 2) - 0.5) * 2, r = 0.05 + hsh(i, sd, 3) * 0.14;
      const g2 = new THREE.IcosahedronGeometry(1, 1); g2.scale(r * 1.3, r * 0.75, r); g2.rotateY(hsh(i, sd, 4) * 6); g2.translate(x, r * 0.3, z);
      b.add(g2, M(i % 3 ? "plyPebA" : "plyPebB", i % 3 ? "#8e887e" : "#b0a898")); } }
  if (kind === "bucket") { // a wooden fish bucket hung from the hand (origin at the handle's top, 0.34 m above the rim): two bands, a silver fish tail sticking out
    b.add(cyl(0.15, 0.11, 0.3, 0, -0.5, 0, 12), lam("plyBuck", () => ({ map: planksHD(), color: "#8a6a44" }))); b.add(cyl(0.155, 0.155, 0.025, 0, -0.42, 0, 12), iron); b.add(cyl(0.12, 0.12, 0.025, 0, -0.6, 0, 12), iron);
    const tl = new THREE.ConeGeometry(0.06, 0.2, 4); tl.rotateZ(0.3); tl.translate(0.03, -0.3, 0); b.add(tl, M("plyFish", "#b8c4cc")); b.add(cyl(0.008, 0.008, 0.2, 0, -0.2, 0, 5), iron); }
  if (kind === "rod") { // a long thin fishing rod lying along local x (origin at its middle), a short line hanging off the tip
    b.add(cyl(0.008, 0.018, 2.4, 0, 0, 0, 6).rotateZ(Math.PI / 2), M("plyRod", "#6a4a2a")); b.add(cyl(0.004, 0.004, 0.6, 1.2, -0.3, 0, 4), M("plyLine", "#d8d4c8")); }
  if (kind === "drum") { // a side drum slung at the belly (origin at its middle, axis up): red shell with white hoops, a pale head, two sticks resting on the
    // head, and a strap rising behind (toward local +x) to where the drummer's neck is
    b.add(cyl(0.2, 0.2, 0.26, 0, 0, 0, 20), M("plyDrumS", "#a8322c")); for (const y of [-0.13, 0.13]) b.add(cyl(0.215, 0.215, 0.03, 0, y, 0, 20), M("plyDrumH", "#f0ead8"));
    b.add(cyl(0.2, 0.2, 0.012, 0, 0.14, 0, 20), M("plyDrumK", "#f6f0e0"));
    for (const sz of [-1, 1]) { const st = cyl(0.014, 0.014, 0.34, 0, 0, 0, 6); st.rotateZ(0.5); st.translate(-0.07, 0.3, sz * 0.09); b.add(st, oak); }
    const sp = cyl(0.016, 0.016, 0.72, 0, 0, 0, 6); sp.rotateZ(-0.22); sp.translate(0.3, 0.3, 0); b.add(sp, M("plyDrumB", "#6a4a2e")); }
  if (kind === "flagp") { // a flag on a staff (origin on the ground at the staff's foot): a tall pole with a gold ball, the nine-stripe cloth streaming toward local +x
    b.add(cyl(0.022, 0.03, 2.8, 0, 1.4, 0, 8), oak); b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(0, 2.84, 0), M("plyFlagBall", "#d8b04a"));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.68), lam("plyFlagP", () => ({ map: flagTex(), side: THREE.DoubleSide }))); f.position.set(0.52, 2.42, 0); g.add(f); }
  b.build(g, true);
  if (kind === "cart" && w) { const inner = new THREE.Group(); while (g.children.length) inner.add(g.children[0]); inner.rotation.x = w; g.add(inner); }
  if (kind === "sedan") g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = false; }); // no self-shadow: it painted lilac ghost panels on the wood
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
