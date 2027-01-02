// The four copies of the city: four quarters round a stone plaza, each run by one AI and built in its own way (looks.ts), with
// country all round. A quarter = houses, tall blocks behind, a street with a police car and lamps, and one landmark in the
// middle of the street's far side: city hall, the police station, the jail or the youth center (any quarter can show any).
// Local frame of a quarter: the plaza at the origin, the edge of town toward +z.
//   r < 10        the plaza (where cameras stand)
//   z 13 .. 18.8  the pavement: everybody stands at z 17 to 18
//   z 18.9 .. 22  the road
//   z 23 .. 34    the landmark in the middle (|x| < 7), the AI's front houses beside it
//   z 36 .. 52    more houses, the tall blocks, trees; the ring road at about 60
// Cameras look toward +z, so world +x is screen LEFT. Scenery only: how many houses stand is not a figure from the run.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, bushGeo } from "../bridge/scenery";
import { M, noInk, shadowAll } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { skyTex, SkyKind as Sky0 } from "../country/spaint";
import { AI, AIS, Sys, SYSS, LAND } from "./looks";
import { groundTex, paveTex, bannerTex, signTex, mapTex, page, asphaltTex, plainTex, nightTex, sheetsTex, reportTex, cardTex, plateTex, PAPER_COL, REAL_COL } from "./paint";
export type V3 = [number, number, number];
export type SkyKind = Sky0 | "night";
export const STREET = 17.5, FRONT = 24;
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const cyl = (r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 18) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y + h / 2, z);
const cone = (r: number, h: number, x: number, y: number, z: number, seg = 18) => new THREE.ConeGeometry(r, h, seg).translate(x, y + h / 2, z);
const ball = (r: number, x: number, y: number, z: number, sy = 1) => new THREE.SphereGeometry(r, 18, 12).scale(1, sy, 1).translate(x, y, z);
/** a flat disc on a front wall, facing the camera (-z) */
const disc = (r: number, x: number, y: number, z: number, seg = 22) => new THREE.CircleGeometry(r, seg).rotateY(Math.PI).translate(x, y, z);
const plane = (G: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };
const pic = (t: THREE.Texture) => new THREE.MeshLambertMaterial({ map: t });
const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const gable = (w: number, h: number, d: number, x: number, y: number, z: number) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(0, h), new THREE.Vector2(w / 2, 0)]), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(x, y, z); return g; };
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };

/** the coast: the same shape every quarter turn, so the areas can change places */
export const coastR = (th: number) => 60 + 2.4 * Math.sin(4 * th + 0.6) + 1.3 * Math.sin(8 * th + 2.1) + 0.7 * Math.sin(20 * th);
/** a wedge of ground from radius r0 to the coast, 90 degrees wide round +z */
const wedge = (r0: number, y: number, inset: number, tile: number) => { const na = 60, nr = 10, P: number[] = [], U: number[] = [], I: number[] = [];
  for (let i = 0; i <= na; i++) { const a = Math.PI / 4 + (i / na) * (Math.PI / 2), R = coastR(a) - inset; for (let j = 0; j <= nr; j++) { const r = r0 + ((R - r0) * j) / nr, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, y, z); U.push(x / tile, z / tile); } }
  for (let i = 0; i < na; i++) for (let j = 0; j < nr; j++) { const k = i * (nr + 1) + j, n = k + nr + 1; I.push(k, n, k + 1, n, n + 1, k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { const ix = g.index!.array as Uint16Array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k]; ix[k] = ix[k + 1]; ix[k + 1] = t; } g.computeVertexNormals(); } return g; };

// ---------------- each AI's way of building ----------------
type Put = (b: Batch, x: number, z: number, w: number, h: number, k: number) => void;
/** Claude: rounded clay houses, a dome, a round-topped door, poking roof beams, a striped awning, pots by the door */
const clay: Put = (b, x, z, w, h, k) => { const wall = M("isClay" + (k % 3), ["#e79a5e", "#f2c48c", "#d47c48"][k % 3]), dark = M("isClayD", "#5a2e1a"), cream = M("isClayC", "#fbeccb"), rust = M("isRust", "#b3441e"), d = w * 0.9;
  b.add(B(x - w / 2, 0, z, x + w / 2, h, z + d), wall); b.add(B(x - w / 2 - 0.12, h - 0.1, z - 0.12, x + w / 2 + 0.12, h + 0.28, z + d + 0.12), cream); b.add(ball(w * 0.36, x, h + 0.2, z + d / 2, 0.95), wall); b.add(cyl(0.06, 0.1, 0.7, x, h + w * 0.36, z + d / 2), rust);
  b.add(B(x - 0.62, 0, z - 0.05, x + 0.62, 1.55, z), dark); b.add(disc(0.62, x, 1.55, z - 0.05), dark); b.add(disc(0.78, x, 1.55, z - 0.03), cream); b.add(B(x - 0.78, 0, z - 0.03, x + 0.78, 1.55, z), cream);
  for (const s of [-1, 1]) { b.add(disc(0.42, x + s * w * 0.33, h * 0.62, z - 0.03), cream); b.add(disc(0.31, x + s * w * 0.33, h * 0.62, z - 0.05), M("isTeal", "#2f8f93")); }
  for (let i = 0; i < 5; i++) b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8).rotateX(Math.PI / 2).translate(x - w * 0.4 + (i * w * 0.8) / 4, h - 0.45, z - 0.2), dark);
  for (const [dx, s] of [[-1.25, 0.34], [1.2, 0.27], [1.7, 0.2]]) { b.add(ball(s, x + dx, s * 0.95, z - 0.55, 1.05), rust); b.add(cyl(s * 0.55, s * 0.45, s * 0.6, x + dx, s * 1.75, z - 0.55, 12), rust); } };
/** GPT: tall timber houses, steep dark green roofs, white walls crossed with green beams, window boxes, a glasshouse now and then */
const timber: Put = (b, x, z, w, h, k) => { const wall = M("isTim" + (k % 2), ["#f3f7ea", "#cdeadb"][k % 2]), beam = M("isBeam", "#1f7a58"), roof = M("isRoofG" + (k % 2), ["#0d5c46", "#2f7f4a"][k % 2]), win = glowT(), d = w * 1.05;
  if (k % 4 === 3) { const fr = M("isGlassF", "#ffffff"), gl = M("isGlass", "#a9e6dc"); b.add(B(x - w / 2, 0, z, x + w / 2, h * 0.62, z + d), gl); b.add(gable(w, w * 0.45, d, x, h * 0.62, z), gl);
    for (let i = 0; i <= 5; i++) { const px = x - w / 2 + (i * w) / 5; b.add(B(px - 0.05, 0, z - 0.06, px + 0.05, h * 0.62, z), fr); } for (const y of [0.05, h * 0.31, h * 0.62]) b.add(B(x - w / 2, y - 0.05, z - 0.07, x + w / 2, y + 0.06, z), fr);
    for (let i = 0; i < 4; i++) b.add(ball(0.5, x - w * 0.36 + i * w * 0.24, 0.5, z + 0.2), M("isPlant", "#3f9a3c")); return; }
  b.add(B(x - w / 2, 0, z, x + w / 2, h, z + d), wall); b.add(gable(w, w * 0.95, d, x, h, z), wall);
  for (const s of [-1, 1]) { const L = Math.hypot(w / 2 + 0.5, w * 0.95 + 0.5) + 0.2, a = Math.atan2(w * 0.95, w / 2), g = new THREE.BoxGeometry(L, 0.24, d + 0.9); g.rotateZ(-s * a); g.translate(x + s * (w / 4 + 0.12), h + w * 0.475 + 0.02, z + d / 2); b.add(g, roof); }
  for (const px of [-w / 2 + 0.1, w / 2 - 0.1]) b.add(B(x + px - 0.11, 0, z - 0.06, x + px + 0.11, h, z), beam); for (const y of [0.12, h]) b.add(B(x - w / 2, y - 0.12, z - 0.07, x + w / 2, y + 0.12, z), beam);
  b.add(B(x - 0.1, h, z - 0.06, x + 0.1, h + w * 0.8, z), beam);
  b.add(B(x - 0.6, 0, z - 0.08, x + 0.6, 2.1, z), M("isDoorG", "#8a5a34")); for (const s of [-1, 1]) { b.add(B(x + s * w * 0.32 - 0.42, 1.0, z - 0.06, x + s * w * 0.32 + 0.42, 2.1, z), win); b.add(B(x + s * w * 0.32 - 0.5, 0.78, z - 0.3, x + s * w * 0.32 + 0.5, 1.0, z), beam); for (const q of [-0.3, 0, 0.3]) b.add(ball(0.16, x + s * w * 0.32 + q, 1.08, z - 0.2), M(q ? "isFlY" : "isFlR", q ? "#f7d23c" : "#f2f2f2")); }
  b.add(B(x - 0.35, h + 0.7, z - 0.07, x + 0.35, h + 1.5, z), win); };
let _gt: THREE.Material | null = null; const glowT = () => (_gt ??= glow(1.1, 0.98, 0.62));
let _go: THREE.Material | null = null; const glowO = () => (_go ??= glow(2.4, 0.85, 0.2));
/** Grok: stacked black blocks, riveted bands, slit windows glowing orange, tall chimneys, pipes, a big gear */
const forge: Put = (b, x, z, w, h, k) => { const st = M("isFor" + (k % 2), ["#33323b", "#45434e"][k % 2]), hi = M("isSteel", "#8b8996"), red = M("isHot", "#d9481c"), d = w, H = h * 1.15;
  b.add(B(x - w / 2, 0, z, x + w / 2, H, z + d), st); b.add(B(x - w / 2 - 0.15, H, z - 0.15, x + w / 2 + 0.15, H + 0.3, z + d + 0.15), hi); b.add(B(x - w * 0.32, H + 0.3, z + 0.5, x + w * 0.36, H + 0.3 + h * 0.6, z + d * 0.8), st); b.add(B(x - w * 0.36, H + 0.3 + h * 0.6, z + 0.4, x + w * 0.4, H + 0.55 + h * 0.6, z + d * 0.85), hi);
  for (const [cx, ch] of [[-w * 0.34, h * 1.5], [w * 0.42, h * 1.1]]) { b.add(cyl(0.34, 0.46, H + ch, x + cx, 0, z + d * 0.9, 12), st); b.add(cyl(0.4, 0.4, 0.4, x + cx, H + ch - 0.9, z + d * 0.9, 12), red); }
  b.add(B(x - 0.85, 0, z - 0.1, x + 0.85, 2.2, z), hi); b.add(B(x - 0.66, 0, z - 0.14, x + 0.66, 2.0, z), M("isIron", "#17161c")); b.add(B(x - 0.5, 1.5, z - 0.17, x + 0.5, 1.62, z), glowO());
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(B(x + s * w * 0.34 - 0.36, 1.1 + i * 0.5, z - 0.05, x + s * w * 0.34 + 0.36, 1.32 + i * 0.5, z), glowO()); b.add(B(x - w * 0.2, H + 1.0, z + 0.45, x + w * 0.24, H + 1.3, z + 0.52), glowO());
  b.add(B(x - w / 2, 2.75, z - 0.05, x + w / 2, 2.95, z), hi); if (k % 2) { b.add(new THREE.TorusGeometry(0.62, 0.17, 8, 20).translate(x, H - 0.2, z - 0.15), red); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; b.add(new THREE.BoxGeometry(0.24, 0.3, 0.2).rotateZ(a).translate(x + 0.86 * Math.sin(-a), H - 0.2 + 0.86 * Math.cos(a), z - 0.15), red); } } };
/** Gemini: pairs of slim white towers with pointed blue roofs and gold tips, joined by a bridge with an arch below */
const towers: Put = (b, x, z, w, h, k) => { const wh = M("isWh" + (k % 2), ["#f7f8fd", "#dfe7fa"][k % 2]), bl = M("isBl" + (k % 3), ["#2f5fd0", "#6a4fd0", "#4f8af0"][k % 3]), gold = M("isGold", "#f0c83c"), wi = M("isWinB", "#7fb4ff"), r = w * 0.23, zc = z + r + 0.1;
  for (const [s, hh] of [[-1, h * 1.25], [1, h * 1.7]]) { const cx = x + s * (w / 2 - r); b.add(cyl(r * 0.92, r, hh, cx, 0, zc), wh); b.add(cyl(r * 1.12, r * 1.12, 0.22, cx, hh, zc), gold); b.add(cone(r * 1.32, h * 0.95, cx, hh + 0.2, zc), bl); b.add(ball(0.2, cx, hh + 0.2 + h * 0.95, zc), gold);
    for (let i = 0; i < 2; i++) { b.add(B(cx - 0.22, 1.7 + i * 1.5, zc - r - 0.05, cx + 0.22, 2.5 + i * 1.5, zc - r + 0.35), wi); b.add(disc(0.22, cx, 2.5 + i * 1.5, zc - r - 0.05), wi); } }
  b.add(B(x - w / 2 + r, h * 0.62, zc - r * 0.5, x + w / 2 - r, h * 0.98, zc + r * 0.6), wh); b.add(B(x - w / 2 + r, h * 0.98, zc - r * 0.6, x + w / 2 - r, h * 1.05, zc + r * 0.7), bl); b.add(B(x - w / 2 + r, 0, zc + r * 0.2, x + w / 2 - r, h * 0.62, zc + r * 0.4), M("isWhS", "#c7d3f2")); b.add(B(x - 0.5, 0, zc + r * 0.1, x + 0.5, 1.7, zc + r * 0.2), bl); b.add(disc(0.5, x, 1.7, zc + r * 0.1), bl); };
const HOUSE: Record<AI, Put> = { claude: clay, gpt: timber, grok: forge, gemini: towers };

/** glass that is blue by day and lit at night, the lamps, and the two lights on a police car: coloured per frame (world.ts) */
export const WIN = new THREE.MeshBasicMaterial({ color: "#7f9fb8" }), LAMP = new THREE.MeshBasicMaterial({ color: "#fff6dc" }), COPR = new THREE.MeshBasicMaterial({ color: "#d2262a" }), COPB = new THREE.MeshBasicMaterial({ color: "#2a5ae0" });
const TOWER: Record<AI, [string, string, string]> = { claude: ["#e2a06a", "#c9753f", "#fbeccb"], gpt: ["#dcebdd", "#0d5c46", "#1f7a58"], grok: ["#3d3c47", "#d9481c", "#8b8996"], gemini: ["#eef2fc", "#2f5fd0", "#f0c83c"] };
/** a tall block of flats in the AI's colours: rows of windows on three sides and that AI's own roof */
const block = (b: Batch, a: AI, x: number, z: number, w: number, h: number) => { const [c0, c1, c2] = TOWER[a], wall = M("ecTw_" + a, c0), roof = M("ecTr_" + a, c1), trim = M("ecTt_" + a, c2), d = w * 0.85;
  b.add(B(x - w / 2, 0, z, x + w / 2, h, z + d), wall); b.add(B(x - w / 2 - 0.15, h, z - 0.15, x + w / 2 + 0.15, h + 0.35, z + d + 0.15), trim);
  const nx = Math.max(3, Math.round(w / 1.5)); for (let y = 1.6; y < h - 1; y += 1.9) { for (let i = 0; i < nx; i++) { const px = x - w / 2 + (w * (i + 0.5)) / nx; b.add(B(px - 0.36, y, z - 0.05, px + 0.36, y + 1.05, z), WIN); } for (const s of [-1, 1]) for (const q of [0.25, 0.7]) b.add(B(x + s * (w / 2), y, z + d * q - 0.4, x + s * (w / 2 + 0.05), y + 1.05, z + d * q + 0.4), WIN); }
  if (a === "claude") b.add(ball(w * 0.36, x, h + 0.3, z + d / 2, 0.9), roof); else if (a === "gpt") b.add(gable(w + 0.6, w * 0.55, d + 0.6, x, h + 0.3, z - 0.3), roof);
  else if (a === "grok") for (const q of [-0.28, 0.24]) { b.add(cyl(0.36, 0.44, 3, x + q * w, h, z + d * 0.6, 12), wall); b.add(cyl(0.42, 0.42, 0.45, x + q * w, h + 2.2, z + d * 0.6, 12), roof); }
  else { b.add(cone(w * 0.42, w * 0.95, x, h + 0.3, z + d / 2, 20), roof); b.add(ball(0.22, x, h + 0.3 + w * 0.95, z + d / 2), trim); } };
const wedge2 = (pts: [number, number][], d: number, x: number, y: number, z: number) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([p, q]) => new THREE.Vector2(p, q))), { depth: d, bevelEnabled: false }); g.translate(x, y, z); return g; };
/** a police car, side on, nose toward -x * dir; about 4.4 m long */
const copCar = (G: THREE.Object3D, b: Batch, a: AI, x: number, z: number, dir: number) => { const wh = M("ecCarW", "#f2f4f8"), nv = M("ecCarN", "#22304e"), gl = M("ecCarG", "#9fc3e0"), dk = M("ecCarD", "#17171d"), st = M("ecTr_" + a, TOWER[a][1]);
  b.add(B(x - 2.2, 0.36, z - 0.9, x + 2.2, 0.98, z + 0.9), nv); b.add(B(x - 0.95, 0.38, z - 0.93, x + 0.85, 0.96, z + 0.93), wh); b.add(B(x - 2.23, 0.64, z - 0.94, x + 2.23, 0.72, z + 0.94), st);
  b.add(wedge2([[-1.35, 0], [1.3, 0], [0.75, 0.62], [-0.85, 0.62]], 1.6, x, 0.98, z - 0.8), wh); b.add(wedge2([[-1.15, 0.05], [1.1, 0.05], [0.68, 0.52], [-0.78, 0.52]], 1.64, x, 0.98, z - 0.82), gl); b.add(B(x - 0.08, 1.0, z - 0.84, x + 0.02, 1.55, z + 0.84), wh);
  for (const q of [-1.38, 1.38]) for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 18).rotateX(Math.PI / 2).translate(x + q, 0.38, z + s * 0.86), dk); b.add(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12).rotateX(Math.PI / 2).translate(x + q, 0.38, z + s * 0.87), M("ecCarH", "#b8bcc6")); }
  b.add(B(x - 0.55, 1.6, z - 0.5, x + 0.55, 1.67, z + 0.5), dk); b.add(B(x - 0.52, 1.67, z - 0.42, x - 0.06, 1.86, z + 0.42), COPR); b.add(B(x + 0.06, 1.67, z - 0.42, x + 0.52, 1.86, z + 0.42), COPB); for (const s of [-0.6, 0.6]) b.add(B(x - dir * 2.24, 0.62, z + s - 0.18, x - dir * 2.19, 0.82, z + s + 0.18), LAMP);
  plane(G, 1.6, 0.2, x - 0.05, 0.84, z - 0.95, pic(plateTex("POLICE", "#22304e"))); };
export type AreaSet = { group: THREE.Group };
/** one AI's whole area (local frame: the coast toward +z) */
function buildArea(a: AI): AreaSet {
  const G = new THREE.Group(), b = new Batch(), L = LAND[a];
  { const m = new THREE.Mesh(wedge(9.9, 0, 2.2, 9), lam("isGr_" + a, () => ({ map: groundTex(a) }))); m.receiveShadow = true; G.add(m); }
  const pave = lam("isPv_" + a, () => ({ map: paveTex(a) }));
  b.add(B(-12.2, -0.3, 13, 12.2, 0.05, 21.4, 3), pave); b.add(B(-2.2, -0.3, 9.4, 2.2, 0.045, 13, 3), pave); b.add(B(-19, -0.3, 21.4, 19, 0.04, 23.8, 3), pave);
  { const road = lam("ecRoad", () => ({ map: asphaltTex() })), dash = M("ecDash", "#f4efdc"); b.add(B(-22, -0.3, 18.9, 22, 0.058, 22.0, 4), road); for (let i = -7; i <= 7; i++) b.add(B(i * 3 - 0.7, 0.05, 20.36, i * 3 + 0.7, 0.066, 20.54), dash); for (const zz of [18.78, 22.0]) b.add(B(-22, 0, zz, 22, 0.09, zz + 0.14), M("ecCurb", "#d8d4c8"));
    // the avenue along this quarter's right-hand edge, out to the ring road
    const m = M4(0, 0, 0, Math.PI / 4); b.add(B(-1.7, -0.3, 10, 1.7, 0.03, 60, 4), road, m); for (let i = 0; i < 16; i++) b.add(B(-0.1, 0.02, 11 + i * 3, 0.1, 0.045, 12.6 + i * 3), dash, m); }
  const house = HOUSE[a]; let k = 0;
  // the front row beside the landmark, then two rows behind
  for (const [x, z, w, h] of [[-10.6, 25, 5.2, 3.5], [10.6, 25, 5.2, 3.5], [-17.4, 26.5, 5, 3.2], [17.4, 26.5, 5, 3.2], [-25, 35, 5.4, 3.4], [-15.5, 37, 5.4, 3.9], [15.5, 37, 5.4, 3.9], [25, 35, 5.4, 3.4], [-7, 40, 5, 3.4], [7, 40, 5, 3.4]] as number[][]) house(b, x, z, w, h, k++);
  // the tall blocks at the back: the skyline over the landmark
  for (const [x, w, h] of [[-30, 5.2, 8.5], [-21.5, 5.6, 11.8], [-12.5, 5.4, 9.6], [-3.6, 5.6, 13.6], [5.2, 5.4, 11], [13.6, 5.6, 14.2], [22, 5.4, 9.4], [30.4, 5.2, 11.4]] as [number, number, number][]) block(b, a, x, 46.5 - 0.12 * Math.abs(x), w, h);
  copCar(G, b, a, 10.6, 20.5, 1); if (a !== "gemini") copCar(G, b, a, -14.4, 20.5, -1);
  for (const x of [-12.6, -5.6, 5.6, 12.6]) { b.add(cyl(0.07, 0.1, 4.3, x, 0, 22.5, 10), M("ecLampP", "#2c2f3a")); b.add(cone(0.42, 0.34, x, 4.42, 22.5, 12), M("ecLampP", "#2c2f3a")); b.add(ball(0.24, x, 4.3, 22.5), LAMP); }
  // trees of this area's own kind
  const fol: Fol = [], fol2: Fol = [], bark: Fol = [], spots: [number, number][] = []; const busy = (x: number, z: number) => (Math.abs(x) < 23 && z < 53) || (z > 32 && z < 53 && Math.abs(x) < 34.5) || Math.abs(Math.abs(x) - z) < 4;
  for (let i = 0; i < 260 && spots.length < 34; i++) { const th = Math.PI / 4 + 0.06 + rr(i + 7) * (Math.PI / 2 - 0.12), r = 24 + rr(i + 77) * 31, x = Math.cos(th) * r, z = Math.sin(th) * r; if (busy(x, z) || r > coastR(th) - 5 || spots.some(([p, q]) => Math.hypot(p - x, q - z) < 2.6)) continue; spots.push([x, z]); }
  for (const x of [-7.6, 7.6, -13.9, 13.9]) spots.push([x, 23.2]);
  spots.forEach(([x, z], i) => { const near = z < 24, s = (near ? 0.62 : 1) * (0.8 + 0.4 * rr(i + 30)), t = 0.85 + 0.25 * rr(i + 9), m = M4(x, 0, z, i);
    if (a === "gpt") { const [f, tr] = pineGeo(6 * s, 1.6 * s, i + 3); fol.push({ g: f, m, tint: t }); bark.push({ g: tr, m }); }
    else if (a === "grok") { const g = new THREE.ConeGeometry(0.5 * s, 4.6 * s, 5).translate(0, 2.6 * s, 0); fol.push({ g: tinted(g), m, tint: t }); for (let q = 0; q < 4; q++) { const c = new THREE.ConeGeometry(0.16 * s, 1.7 * s, 4).translate(0, 0.85 * s, 0).rotateZ(0.95).rotateY(q * 1.7).translate(0, (1.3 + q * 0.6) * s, 0); fol.push({ g: tinted(c), m, tint: t }); } fol2.push({ g: bushGeo(0.32 * s, i, 3).translate(0.5, 0, 0.3), m }); }
    else { const tr = tinted(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 2 * s, 7).translate(0, 1 * s, 0)); bark.push({ g: tr, m }); fol.push({ g: bushGeo(1.15 * s, i + 3, 6).translate(0, 1.7 * s, 0), m, tint: t }); if (a === "claude") for (let q = 0; q < 7; q++) fol2.push({ g: tinted(new THREE.SphereGeometry(0.17 * s, 7, 5)).translate(1.15 * s * Math.cos(q * 0.9), (2.0 + 0.22 * (q % 4)) * s, 1.15 * s * Math.sin(q * 0.9)), m }); } });
  const TC: Record<AI, [string, string, string]> = { claude: ["#7f8f3a", "#ff9a2a", "#7a4a2a"], gpt: ["#2f7a3c", "#ffffff", "#5a3a24"], grok: ["#2a2830", "#c23a1a", "#2a2830"], gemini: ["#c9a4f0", "#ffffff", "#e8e4f4"] };
  facets(G, fol, "isF1" + a, TC[a][0]); facets(G, fol2, "isF2" + a, TC[a][1]); facets(G, bark, "isF3" + a, TC[a][2]);
  // two emblem banners on poles either side of the street
  const bm = pic(bannerTex(a)); bm.side = THREE.DoubleSide; const pole = M("isPole_" + a, a === "grok" ? "#8b8996" : a === "gemini" ? "#f0c83c" : a === "gpt" ? "#f4f7ee" : "#7a4a2a");
  for (const x of [-8.1, 8.1]) { b.add(cyl(0.08, 0.1, 5.4, x, 0, 21.0, 10), pole); b.add(B(x - 0.95, 5.05, 20.95, x + 0.95, 5.17, 21.07), pole); b.add(ball(0.16, x, 5.5, 21.0), pole); plane(G, 1.55, 2.9, x, 3.55, 20.9, bm); }
  b.build(G, true);
  noInk(G); return { group: G };
}
const tinted = (g0: THREE.BufferGeometry) => { const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 0.86 + 0.14 * rr(Math.floor(i / 3) + 5); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

/** the landmark in the middle of the street's far side; its name on a sign everybody can read */
function buildPlace(s: Sys): THREE.Group {
  const G = new THREE.Group(), b = new Batch(), stone = M("ecStone", "#d9d2c2"), stoneD = M("ecStoneD", "#a49c8c"), dark = M("isDark", "#2a2420"), wh = M("ecWhite", "#f6f3ea");
  const sign = (y: number, z: number) => { b.add(B(-4.2, y - 0.86, z, 4.2, y + 0.86, z + 0.16), dark); plane(G, 8.1, 1.55, 0, y, z - 0.03, pic(signTex(s))); };
  if (s === "hall") { // steps, six columns, a clock tower with a dome
    b.add(B(-6.6, 0, 26.4, 6.6, 5.0, 33), stone); for (let i = 0; i < 4; i++) b.add(B(-5.6 + i * 0.25, 0, 23.4 + i * 0.5, 5.6 - i * 0.25, 0.18 + i * 0.18, 26.6), i % 2 ? stoneD : stone);
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2; b.add(cyl(0.3, 0.36, 3.3, x, 0.7, 25.4), wh); b.add(B(x - 0.45, 3.9, 24.95, x + 0.45, 4.12, 25.85), wh); } b.add(B(-1.0, 0.7, 26.3, 1.0, 3.4, 26.4), M("ecDoorB", "#5a3a22")); for (const x of [-4, 4]) b.add(B(x - 0.6, 1.5, 26.32, x + 0.6, 3.2, 26.4), WIN);
    b.add(B(-6.2, 4.1, 24.8, 6.2, 5.9, 27), stone); sign(5.0, 24.6); b.add(gable(13, 1.7, 7.4, 0, 5.9, 24.9), stoneD); b.add(B(-1.5, 6.6, 27.2, 1.5, 10.2, 30.2), stone); b.add(disc(1.0, 0, 9.0, 27.12), wh); b.add(B(-0.06, 9.0, 27.06, 0.06, 9.75, 27.1), dark); b.add(B(-0.55, 8.95, 27.06, 0.05, 9.05, 27.1), dark); b.add(ball(1.6, 0, 10.2, 28.7, 0.95), M("ecCopper", "#4f9a86")); b.add(cyl(0.05, 0.08, 1.4, 0, 11.6, 28.7), dark);
  } else if (s === "station") { // blue brick, two round lamps by the door, a garage each side
    const br = M("ecBrickB", "#4a6aa8"), brD = M("ecBrickD", "#2c4478"); b.add(B(-6.4, 0, 26, 6.4, 6.4, 33), br); b.add(B(-6.7, 6.4, 25.7, 6.7, 6.95, 33.3), wh); b.add(B(-6.5, 0, 25.86, 6.5, 0.7, 26), brD); sign(4.65, 25.5);
    b.add(B(-1.25, 0, 25.8, 1.25, 3.2, 26), wh); b.add(B(-1.0, 0, 25.74, 1.0, 2.9, 25.8), M("ecDoorN", "#1b2a4a")); b.add(B(-0.75, 1.5, 25.7, -0.12, 2.6, 25.74), WIN); b.add(B(0.12, 1.5, 25.7, 0.75, 2.6, 25.74), WIN); for (const x of [-1.9, 1.9]) { b.add(cyl(0.06, 0.09, 2.2, x, 0, 25.0, 10), dark); b.add(ball(0.32, x, 2.45, 25.0), glow(0.45, 0.8, 2.2)); }
    for (const x of [-4.2, 4.2]) { b.add(B(x - 1.35, 0, 25.82, x + 1.35, 2.9, 26), wh); for (let i = 0; i < 5; i++) b.add(B(x - 1.2, 0.05 + i * 0.55, 25.76, x + 1.2, 0.52 + i * 0.55, 25.84), M("ecGar", "#b9c2d2")); }
    b.add(cyl(0.06, 0.1, 5.4, 5.4, 6.9, 29, 8), dark); for (let i = 0; i < 3; i++) b.add(B(4.8 + i * 0.15, 9.4 + i * 0.9, 28.95, 6.0 - i * 0.15, 9.5 + i * 0.9, 29.05), dark);
  } else if (s === "jail") { // grey walls, two watchtowers, rows of barred windows
    const gr = M("ecJail", "#8b8d96"), grD = M("ecJailD", "#63656f"), ir = M("isIron", "#17161c"); b.add(B(-6.2, 0, 26, 6.2, 6.6, 33), gr); b.add(B(-6.4, 6.6, 25.8, 6.4, 7.05, 33.2), grD); sign(5.35, 25.7);
    for (const x of [-6.6, 6.6]) { b.add(cyl(1.15, 1.3, 8.2, x, 0, 26.6), grD); b.add(cyl(1.5, 1.5, 1.4, x, 8.2, 26.6), WIN); b.add(cone(1.8, 1.1, x, 9.6, 26.6), ir); }
    for (const x of [-4.4, -2.5, 2.5, 4.4]) for (const y of [1.0, 2.9]) { b.add(B(x - 0.62, y, 25.93, x + 0.62, y + 1.2, 26), M("ecCellIn", "#26262e")); for (let i = 0; i < 4; i++) b.add(B(x - 0.5 + i * 0.32, y, 25.86, x - 0.44 + i * 0.32, y + 1.2, 25.92), ir); }
    b.add(B(-1.3, 0, 25.85, 1.3, 3.3, 26), grD); b.add(B(-1.05, 0, 25.78, 1.05, 3.05, 25.86), ir); for (let i = 0; i < 4; i++) for (const x of [-0.75, 0.75]) b.add(ball(0.07, x, 0.5 + i * 0.7, 25.76), M("isSteel", "#8b8996"));
  } else { // a bright hall with big windows, bikes and a basketball hoop
    b.add(B(-6.4, 0, 26.4, 6.4, 4.6, 33), M("ecYou", "#ffd257")); b.add(B(-6.8, 4.6, 26, 6.8, 5.1, 33.4), M("ecYouR", "#e0522a")); sign(6.1, 26.1); for (const x of [-3.9, 3.9]) b.add(B(x - 0.1, 5.0, 26.2, x + 0.1, 5.5, 26.3), dark);
    for (const x of [-4.6, -2.6, 2.6, 4.6]) { b.add(B(x - 0.85, 0.8, 26.3, x + 0.85, 3.6, 26.4), wh); b.add(B(x - 0.7, 0.95, 26.25, x + 0.7, 3.45, 26.32), WIN); } b.add(B(-1.2, 0, 26.28, 1.2, 3.4, 26.4), M("ecYouD", "#1f8a4c")); b.add(B(-0.05, 0, 26.24, 0.05, 3.3, 26.3), wh);
    b.add(cyl(0.08, 0.1, 3.4, 7.6, 0, 23.9, 10), dark); b.add(B(6.7, 2.9, 23.75, 8.5, 4.1, 23.85), wh); b.add(B(7.25, 3.05, 23.7, 7.95, 3.55, 23.76), M("ecHoopR", "#d2262a")); b.add(new THREE.TorusGeometry(0.34, 0.04, 8, 22).rotateX(Math.PI / 2).translate(7.6, 3.02, 23.35), M("ecHoop", "#ff6a1e"));
    for (const [x, z] of [[-7.7, 23.6], [-6.9, 23.95]]) { for (const q of [-0.38, 0.38]) b.add(new THREE.TorusGeometry(0.33, 0.045, 8, 20).translate(x + q, 0.38, z), dark); b.add(B(x - 0.4, 0.62, z - 0.03, x + 0.4, 0.7, z + 0.03), M("ecHoopR", "#d2262a")); } }
  b.build(G, true); noInk(G); return G;
}

const sky = (G: THREE.Object3D, kind: SkyKind, top: string, r: number) => {
  const tx = (kind === "night" ? nightTex() : skyTex(kind)).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.set(0, 450 - 122, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.y = 449.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

export type Piles = { x: number; z: number; paper: number; real?: number };
export type CitySet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; areas: Record<AI, AreaSet>; places: Record<Sys, THREE.Group[]>;
  board: { group: THREE.Group; mat: THREE.MeshLambertMaterial }; maps: THREE.Mesh[]; mapFace: (i: number, a: AI, note?: string) => void;
  piles: { group: THREE.Group; set: (p: Piles) => void }; cell: { group: THREE.Group; sign: THREE.Mesh }; bin: { group: THREE.Group; sheets: THREE.Mesh[] } };
export const BOARD = { w: 5.7, h: 3.8, y0: 0.95 };
/** metres of paper for one crime: the start's 9,999 real crimes make a pile 2.3 m high */
export const PER = 2.3 / 10000;
export function buildCity(): CitySet {
  const G = new THREE.Group(), b = new Batch();
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2), lam("ecPlain", () => { const t = plainTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return { map: t }; })); m.position.y = -0.42; m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  // the ring road round the four quarters
  { const n = 160, P: number[] = [], U: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, R = coastR(a); for (const r of [R - 4, R + 3.4]) { P.push(Math.cos(a) * r, -0.06, Math.sin(a) * r); U.push((Math.cos(a) * r) / 4, (Math.sin(a) * r) / 4); } } for (let i = 0; i < n; i++) { const k = i * 2; I.push(k, k + 2, k + 1, k + 2, k + 3, k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, lam("ecRing", () => ({ map: asphaltTex(), side: THREE.DoubleSide }))); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  b.add(new THREE.CylinderGeometry(10, 10, 0.4, 56).translate(0, -0.15, 0), M("isPlaza", "#cfc8ba")); b.add(new THREE.CylinderGeometry(3.4, 3.4, 0.1, 40).translate(0, 0.07, 0), M("isPlaza2", "#b0a896"));
  const skies = { day: sky(G, "day", "#3f7ccc", 900), storm: sky(G, "storm", "#3c4350", 899), dusk: sky(G, "dusk", "#4a4a80", 898), night: sky(G, "night", "#0b1230", 897) };
  const areas = {} as CitySet["areas"], places = {} as CitySet["places"];
  for (const a of AIS) { areas[a] = buildArea(a); G.add(areas[a].group); } for (const s of SYSS) { const g = buildPlace(s); places[s] = [g, g.clone(true), g.clone(true), g.clone(true)]; G.add(...places[s]); }
  // the notice board: two posts, a frame, a face; it stands wherever a shot wants it
  const bg = new THREE.Group(), bb = new Batch(), mat = pic(page("blank", "", [""]).tex()), { w, h, y0 } = BOARD; for (const x of [-w / 2 - 0.16, w / 2 + 0.16]) bb.add(B(x - 0.12, -1.6, 0.05, x + 0.12, y0 + h + 0.3, 0.29), M("isPost", "#5a4030"));
  bb.add(B(-w / 2 - 0.14, y0 - 0.14, 0, w / 2 + 0.14, y0 + h + 0.14, 0.12), M("isPostD", "#33241a")); bb.build(bg, true); plane(bg, w, h, 0, y0 + h / 2, -0.03, mat); noInk(bg); G.add(bg);
  const maps = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false, depthTest: false })); m.renderOrder = 8; m.layers.set(NOINK); m.visible = false; G.add(m); return m; }), keys = ["", "", "", ""];
  const mapFace = (i: number, a: AI, note = "") => { const k = `${a}|${note}`; if (keys[i] === k) return; keys[i] = k; const mm = maps[i].material as THREE.MeshBasicMaterial; mm.map = mapTex(a, note); mm.needsUpdate = true; };
  // two piles of paper on two tables: the reports the police wrote (blue card), the crimes that happened (red card)
  const pg0 = new THREE.Group(), tb = new Batch(), wood = M("isWood", "#8a6238"); for (const x of [1.45, -1.45]) { tb.add(B(x - 1.1, 0.72, -0.7, x + 1.1, 0.84, 0.7), wood); for (const q of [-0.95, 0.95]) for (const r of [-0.55, 0.55]) tb.add(B(x + q - 0.07, 0, r - 0.07, x + q + 0.07, 0.72, r + 0.07), wood); } tb.build(pg0, true);
  const mk = (x: number, k: string, base: string, line: string) => { const t = sheetsTex(k, base, line).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; const side = new THREE.MeshLambertMaterial({ map: t }), top = new THREE.MeshLambertMaterial({ color: "#fdf9ec" }), m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.05).translate(0, 0.5, 0), [side, side, top, top, side, side]); m.position.set(x, 0.84, 0); shadowAll(m); pg0.add(m); const cm = pic(cardTex("0", k, "#000000")), card = plane(pg0, 1.75, 0.825, x, 0, -0.3, cm); return { m, t, card, cm, key: "" }; };
  const pA = mk(1.45, "a", "#dfe9fb", "#7f9fd8"), pB = mk(-1.45, "b", "#fbe3df", "#d88a80"); noInk(pg0); G.add(pg0);
  const setP = (q: typeof pA, v: number | undefined, label: string, col: string) => { const on = v !== undefined; q.m.visible = q.card.visible = on; if (!on) return; const hh = Math.max(0.03, v! * PER); q.m.scale.y = hh; q.t.repeat.set(1, hh * 2.2); q.card.position.y = 0.84 + hh + 0.43; const s = Math.round(v!).toLocaleString("en-US"); if (q.key !== s) { q.key = s; q.cm.map = cardTex(s, label, col); q.cm.needsUpdate = true; } };
  const piles = { group: pg0, set: (p: Piles) => { pg0.position.set(p.x, 0.05, p.z); setP(pA, p.paper, "WRITTEN DOWN", PAPER_COL); setP(pB, p.real, "REALLY HAPPENED", REAL_COL); } };
  // a holding cell: bars in front of the people, a wall behind them
  const cg = new THREE.Group(), cb = new Batch(), ir = M("isIron", "#17161c"), gr = M("ecJail", "#8b8d96"); cb.add(B(-5.2, 0, 19.4, 5.2, 3.7, 19.8), gr); for (const s of [-1, 1]) cb.add(B(s * 5.2 - 0.2, 0, 15.6, s * 5.2 + 0.2, 3.7, 19.8), gr); cb.add(B(-5.4, 3.3, 15.5, 5.4, 4.2, 15.9), M("ecJailD", "#63656f"));
  for (let i = 0; i < 17; i++) cb.add(cyl(0.05, 0.05, 3.4, -4.8 + i * 0.6, 0, 15.7, 8), ir); for (const y of [0.35, 2.55]) cb.add(B(-5, y, 15.66, 5, y + 0.09, 15.74), ir); cb.build(cg, true); const csign = plane(cg, 6.4, 0.8, 0, 3.75, 15.47, pic(plateTex("HELD WITHOUT A TRIAL", "#a8182a"))); noInk(cg); G.add(cg);
  // the wastepaper bin beside an officer, and the reports that fall into it
  const wg = new THREE.Group(), wb = new Batch(); wb.add(new THREE.CylinderGeometry(0.5, 0.38, 0.95, 20, 1, true).translate(0, 0.475, 0), M("ecBin", "#4a5262", { side: THREE.DoubleSide })); wb.add(new THREE.TorusGeometry(0.5, 0.045, 8, 26).rotateX(Math.PI / 2).translate(0, 0.95, 0), ir); for (let i = 0; i < 9; i++) wb.add(ball(0.16, 0.26 * Math.cos(i * 2.4), 0.88 + 0.07 * (i % 3), 0.26 * Math.sin(i * 2.4), 0.8), M("ecWad", "#f4efdf")); for (const [x, z] of [[0.8, -0.2], [-0.75, 0.25], [0.65, 0.5]]) wb.add(ball(0.13, x, 0.1, z, 0.8), M("ecWad", "#f4efdf")); wb.build(wg, true);
  const rep = new THREE.MeshLambertMaterial({ map: reportTex(), side: THREE.DoubleSide }), sheets = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), rep); wg.add(m); return m; }); noInk(wg); G.add(wg);
  const pg = new THREE.Group(); b.build(pg, true); noInk(pg); G.add(pg); return { group: G, skies, areas, places, board: { group: bg, mat }, maps, mapFace, piles, cell: { group: cg, sign: csign }, bin: { group: wg, sheets } };
}
