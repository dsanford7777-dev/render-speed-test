// The island: four quarters round a stone plaza, sea on every side. Each quarter is built from two groups that turn into
// place by a quarter turn: the AI's own area (ground, paving, houses, trees, crops, banners: looks.ts) and the landmark of
// the system it leads (a market, a castle, five camps round a fire, a shared granary). So a swap keeps an AI's look and
// changes only the landmark and its sign. Local frame of a quarter: the plaza at the origin, the coast toward +z.
//   r < 10        the plaza (where cameras stand)
//   z 13 .. 21    the paved street: everybody stands at z 17 to 18
//   z 23 .. 34    the landmark in the middle (|x| < 7), the AI's front houses beside it
//   z 36 .. 50    more houses, the fields, trees; the beach at about 60
// Cameras look toward +z, so world +x is screen LEFT. Scenery only: how many houses stand is not a figure from the run.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, bushGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, waterMat } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { skyTex, SkyKind } from "../country/spaint";
import { AI, AIS, Sys, SYSS, LAND } from "./looks";
import { groundTex, paveTex, bannerTex, signTex, mapTex, page } from "./paint";
export type V3 = [number, number, number];
export type { SkyKind };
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

export type AreaSet = { group: THREE.Group; walls: THREE.Group };
/** one AI's whole area (local frame: the coast toward +z) */
function buildArea(a: AI): AreaSet {
  const G = new THREE.Group(), b = new Batch(), L = LAND[a];
  { const m = new THREE.Mesh(wedge(9.9, 0, 2.2, 9), lam("isGr_" + a, () => ({ map: groundTex(a) }))); m.receiveShadow = true; G.add(m); }
  const pave = lam("isPv_" + a, () => ({ map: paveTex(a) }));
  b.add(B(-12.2, -0.3, 13, 12.2, 0.05, 21.4, 3), pave); b.add(B(-2.2, -0.3, 9.4, 2.2, 0.045, 13, 3), pave); b.add(B(-19, -0.3, 21.4, 19, 0.04, 23.8, 3), pave);
  const house = HOUSE[a]; let k = 0;
  // the front row beside the landmark, then two rows behind
  for (const [x, z, w, h] of [[-10.6, 25, 5.2, 3.5], [10.6, 25, 5.2, 3.5], [-17.4, 26.5, 5, 3.2], [17.4, 26.5, 5, 3.2], [-25, 35, 5.4, 3.4], [-15.5, 37, 5.4, 3.9], [15.5, 37, 5.4, 3.9], [25, 35, 5.4, 3.4], [-7, 40, 5, 3.4], [7, 40, 5, 3.4]] as number[][]) house(b, x, z, w, h, k++);
  // the fields: rows of this area's crop
  const soil = M("isSoil_" + a, L.soil), crop = M("isCrop_" + a, L.crop);
  for (const fx of [-28, -9.5, 9.5, 28]) { const z0 = Math.abs(fx) > 20 ? 42.5 : 47.5; b.add(B(fx - 6.5, -0.2, z0, fx + 6.5, 0.1, z0 + 7), soil); for (let i = 0; i < 6; i++) b.add(B(fx - 6.2, 0.1, z0 + 0.5 + i * 1.12, fx + 6.2, 0.62, z0 + 0.98 + i * 1.12), crop); }
  // trees of this area's own kind
  const fol: Fol = [], fol2: Fol = [], bark: Fol = [], spots: [number, number][] = []; const busy = (x: number, z: number) => (Math.abs(x) < 21.5 && z < 45) || (z > 33 && z < 42 && Math.abs(x) < 30) || (z > 40 && z < 56 && [-28, -9.5, 9.5, 28].some((q) => Math.abs(x - q) < 8));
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
  // things in the street: this area's own goods
  for (const s of [-1, 1]) { const x = s * 10.4, z = 19.8;
    if (a === "claude") for (const [dx, q] of [[0, 0.5], [0.95, 0.38], [-0.85, 0.42]]) { b.add(ball(q, x + dx, q * 0.95, z, 1.1), M("isRust", "#b3441e")); b.add(cyl(q * 0.55, q * 0.45, q * 0.6, x + dx, q * 1.8, z, 14), M("isClayC", "#fbeccb")); }
    else if (a === "gpt") { b.add(B(x - 1.2, 0, z - 0.4, x + 1.2, 0.6, z + 0.4), M("isDoorG", "#8a5a34")); for (let i = 0; i < 5; i++) b.add(ball(0.33, x - 0.95 + i * 0.48, 0.75, z), M(i % 2 ? "isPlant" : "isLeaf2", i % 2 ? "#3f9a3c" : "#8fd04a")); }
    else if (a === "grok") { b.add(B(x - 0.35, 0, z - 0.3, x + 0.35, 0.55, z + 0.3), M("isIron", "#17161c")); b.add(B(x - 0.75, 0.55, z - 0.3, x + 0.75, 0.88, z + 0.3), M("isSteel", "#8b8996")); b.add(cyl(0.42, 0.42, 1.0, x + 1.5, 0, z, 14), M("isHot", "#d9481c")); }
    else { b.add(cyl(0.5, 0.65, 0.5, x, 0, z), M("isWh0", "#f7f8fd")); b.add(cyl(0.14, 0.18, 0.7, x, 0.5, z), M("isGold", "#f0c83c")); b.add(ball(0.5, x, 1.6, z), M("isBl2", "#4f8af0")); b.add(new THREE.TorusGeometry(0.68, 0.05, 8, 28).rotateX(1.1).translate(x, 1.6, z), M("isGold", "#f0c83c")); } }
  b.build(G, true);
  // the border wall along both edges of the area (shown when the shot asks for it)
  const W = new THREE.Group(), wb = new Batch(), wm = M("isBW_" + a, { claude: "#d99a62", gpt: "#6f8f5c", grok: "#3a3842", gemini: "#e4eaf8" }[a]);
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const r = 16 + i * 2.5, c = Math.SQRT1_2, x = s * r * c, z = r * c + 0.5, m = M4(x, 0, z, s > 0 ? -Math.PI / 4 : Math.PI / 4); wb.add(B(-1.26, 0, -0.35, 1.26, 2.6, 0.35), wm, m); for (const q of [-0.85, 0, 0.85]) wb.add(B(q - 0.24, 2.6, -0.35, q + 0.24, 3.05, 0.35), wm, m); }
  wb.build(W, true); W.visible = false; G.add(W);
  noInk(G); return { group: G, walls: W };
}
const tinted = (g0: THREE.BufferGeometry) => { const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 0.86 + 0.14 * rr(Math.floor(i / 3) + 5); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

/** the landmark of a system, in the middle of the street's far side; its name on a sign everybody can read */
function buildSystem(s: Sys): THREE.Group {
  const G = new THREE.Group(), b = new Batch(), wood = M("isWood", "#8a6238"), stone = M("isStone", "#a7a298"), stoneD = M("isStoneD", "#7d786f"), gold = M("isGold", "#f0c83c"), dark = M("isDark", "#2a2420");
  const sign = (y: number, z: number) => { b.add(B(-4.2, y - 0.86, z, 4.2, y + 0.86, z + 0.16), dark); plane(G, 8.1, 1.55, 0, y, z - 0.03, pic(signTex(s))); };
  if (s === "capitalism") { // three market stalls and the sign under a big coin
    for (const [x, c] of [[-4.2, "#e0a81c"], [0, "#c23a2a"], [4.2, "#2f7ac0"]] as [number, string][]) { b.add(B(x - 1.6, 0, 24, x + 1.6, 1.0, 25), wood); for (const px of [-1.6, 1.6]) b.add(cyl(0.07, 0.07, 2.9, x + px, 0, 23.9, 8), wood); for (let i = 0; i < 6; i++) { const g = B(-0.27, 0, 0, 0.27, 0.1, 2.0); g.rotateX(-0.35); g.translate(x - 1.35 + i * 0.54, 2.75, 23.4); b.add(g, M(i % 2 ? "isAwW" : "isAw" + c, i % 2 ? "#fbf6e6" : c)); }
      for (let i = 0; i < 5; i++) b.add(ball(0.24, x - 1.2 + i * 0.6, 1.2, 24.4), M(["isFr0", "isFr1", "isFr2"][i % 3], ["#d2382a", "#f0a020", "#5a9a30"][i % 3])); }
    b.add(B(-6.2, 0, 26, 6.2, 4.4, 32), M("isMk", "#e6d3a4")); b.add(gable(13.4, 2.6, 6.8, 0, 4.4, 25.6), M("isMkR", "#8a4a2a")); sign(4.75, 25.3);
    b.add(new THREE.CylinderGeometry(1.35, 1.35, 0.3, 30).rotateX(Math.PI / 2).translate(0, 8.4, 25.6), gold); b.add(new THREE.TorusGeometry(1.0, 0.09, 8, 30).translate(0, 8.4, 25.42), M("isGoldD", "#b8860b")); b.add(B(-0.1, 6.4, 25.6, 0.1, 7.2, 25.8), dark); b.add(B(-0.16, 7.75, 25.38, 0.16, 9.05, 25.45), M("isGoldD", "#b8860b"));
  } else if (s === "monarchy") { // a stone keep, a gold crown over the gate, a throne on red steps
    b.add(B(-5.2, 0, 26.5, 5.2, 6.6, 33), stone); for (let i = 0; i < 7; i++) b.add(B(-5.2 + i * 1.6, 6.6, 26.5, -4.4 + i * 1.6, 7.4, 27.2), stone);
    for (const x of [-5.6, 5.6]) { b.add(cyl(1.5, 1.65, 8.6, x, 0, 27), stoneD); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; b.add(B(-0.3, 8.6, -0.25, 0.3, 9.3, 0.25), stoneD, M4(x + 1.3 * Math.sin(a), 0, 27 + 1.3 * Math.cos(a), a)); } }
    b.add(B(-1.5, 0, 26.35, 1.5, 2.8, 26.5), dark); b.add(disc(1.5, 0, 2.8, 26.36), dark); sign(5.35, 26.1);
    b.add(cyl(1.5, 1.3, 0.9, 0, 7.5, 27.6, 24), gold); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; b.add(cone(0.36, 1.1, 1.36 * Math.sin(a), 8.3, 27.6 + 1.36 * Math.cos(a), 4), gold); b.add(ball(0.15, 1.36 * Math.sin(a), 9.45, 27.6 + 1.36 * Math.cos(a)), M("isRuby", "#d2263a")); }
    const red = M("isCarpet", "#a8182a"); b.add(B(-1.0, 0.05, 20.6, 1.0, 0.09, 23.4), red); for (let i = 0; i < 3; i++) b.add(B(-2.3 + i * 0.4, 0, 23 + i * 0.45, 2.3 - i * 0.4, 0.25 + i * 0.25, 25.4), i % 2 ? stoneD : red); b.add(B(-0.75, 0.75, 24.1, 0.75, 1.3, 25), M("isThr", "#6a2c91")); b.add(B(-0.75, 1.3, 24.8, 0.75, 3.0, 25.05), M("isThr", "#6a2c91")); for (const x of [-0.85, 0.85]) { b.add(B(x - 0.12, 0.75, 24.1, x + 0.12, 1.75, 25.05), gold); b.add(ball(0.2, x, 3.1, 24.95), gold); }
  } else if (s === "anarchy") { // five camps, all different, round one fire; the sign is hand-nailed, a little crooked
    const cols = ["#c9502f", "#e0b030", "#3f8a5a", "#3f6fae", "#8a5aa8"]; for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6, x = 6.4 * Math.sin(a), z = 25.2 + 4.2 * Math.cos(a), c = M("isTent" + i, cols[i]); if (i % 2) b.add(cone(1.6, 2.9, x, 0, z, 7), c); else { b.add(gable(3.2, 2.2, 2.6, x, 0, z - 1.3), c); } b.add(gable(1.1, i % 2 ? 1.5 : 1.35, 0.05, x, 0, z - (i % 2 ? 1.5 : 1.36)), dark); b.add(cyl(0.05, 0.05, 1.2, x, i % 2 ? 2.8 : 2.1, z, 6), wood); }
    for (let i = 0; i < 9; i++) { const a = (i * Math.PI * 2) / 9; b.add(ball(0.24, 0.95 * Math.sin(a), 0.12, 25 + 0.95 * Math.cos(a), 0.8), stoneD); } for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.1, 0.1, 1.3, 8).rotateZ(0.9).rotateY(i * 0.8).translate(0, 0.42, 25), wood); b.add(cone(0.42, 1.25, 0, 0.35, 25, 8), glowO()); b.add(cone(0.24, 0.8, 0.12, 0.4, 24.85, 8), glow(3, 2.0, 0.6));
    for (const x of [-2.4, 2.4]) b.add(new THREE.CylinderGeometry(0.26, 0.26, 1.8, 10).rotateX(Math.PI / 2).translate(x, 0.26, 24.8), wood);
    for (const x of [-3.9, 3.9]) b.add(cyl(0.12, 0.14, 5.9, x, 0, 31.3, 8), wood); b.add(B(-4.2, 4.3, 31.2, 4.2, 6.02, 31.36), dark); const p = plane(G, 8.1, 1.55, 0, 5.16, 31.17, pic(signTex(s))); p.rotation.z = 0.035;
  } else { // one long red-roofed granary, three silos, a common table
    b.add(B(-6.4, 0, 26.6, 6.4, 4.2, 33), M("isGran", "#c9896a")); b.add(gable(13.8, 2.4, 7.2, 0, 4.2, 26.1), M("isGranR", "#8f1f1a")); for (const x of [-4.4, 4.4]) { b.add(B(x - 1.1, 0, 26.5, x + 1.1, 2.7, 26.6), wood); for (const q of [-1, 1]) { const g = B(-1.6, -0.08, -0.05, 1.6, 0.08, 0); g.rotateZ(q * 0.88); g.translate(x, 1.35, 26.5); b.add(g, M("isAwW", "#fbf6e6")); } } b.add(B(-1.6, 0, 26.45, 1.6, 3.1, 26.6), dark); for (let i = 0; i < 9; i++) b.add(ball(0.42, -1.2 + (i % 5) * 0.6, 0.35 + Math.floor(i / 5) * 0.55, 26.3, 0.8), M("isSack", "#e6d09a")); sign(4.95, 25.9);
    for (const x of [-9.2 + 1.6, 9.2 - 1.6]) { b.add(cyl(1.25, 1.25, 7.4, x, 0, 30.4), M("isSilo", "#d9d4c8")); b.add(ball(1.25, x, 7.4, 30.4, 0.8), M("isGranR", "#8f1f1a")); }
    b.add(B(-3.6, 0.78, 23.2, 3.6, 0.92, 24.4), wood); for (const x of [-3.2, 0, 3.2]) b.add(B(x - 0.1, 0, 23.6, x + 0.1, 0.78, 24), wood); for (let i = 0; i < 7; i++) b.add(cyl(0.26, 0.18, 0.16, -3 + i, 0.92, 23.8, 12), M("isBowl", "#f2ead8")); }
  b.build(G, true); noInk(G); return G;
}

const sky = (G: THREE.Object3D, kind: SkyKind, top: string, r: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.set(0, 450 - 122, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.y = 449.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

export type IslandSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; areas: Record<AI, AreaSet>; systems: Record<Sys, THREE.Group[]>; water: ReturnType<typeof waterMat>;
  board: { group: THREE.Group; mat: THREE.MeshLambertMaterial }; maps: THREE.Mesh[]; mapFace: (i: number, a: AI, s: Sys | null, note?: string) => void };
export const BOARD = { w: 5.7, h: 3.8, y0: 0.95 };
export function buildIsland(): IslandSet {
  const G = new THREE.Group(), b = new Batch();
  const water = waterMat("#1c6a94", "#3fa8bc", "#a9d4ea", "ideology"); { const m = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800, 150, 150).rotateX(-Math.PI / 2), water.mat); m.position.y = -1.25; m.layers.set(NOINK); G.add(m); }
  // the beach under the four areas, then the rock below it
  { const n = 160, P: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, R = coastR(a); for (const [r, y] of [[R - 4, -0.03], [R, -0.25], [R + 3.2, -1.7]]) P.push(Math.cos(a) * r, y, Math.sin(a) * r); } for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const k = i * 3 + j, q = k + 3; I.push(k, k + 1, q, q, k + 1, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, lam("isBeach", () => ({ color: "#f0dcaa", side: THREE.DoubleSide }))); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  b.add(new THREE.CylinderGeometry(10, 10, 0.4, 56).translate(0, -0.15, 0), M("isPlaza", "#cfc8ba")); b.add(new THREE.CylinderGeometry(3.4, 3.4, 0.1, 40).translate(0, 0.07, 0), M("isPlaza2", "#b0a896"));
  const skies = { day: sky(G, "day", "#3f7ccc", 900), storm: sky(G, "storm", "#3c4350", 899), dusk: sky(G, "dusk", "#4a4a80", 898) };
  const areas = {} as IslandSet["areas"], systems = {} as IslandSet["systems"];
  for (const a of AIS) { areas[a] = buildArea(a); G.add(areas[a].group); } for (const s of SYSS) { const g = buildSystem(s); systems[s] = [g, g.clone(true), g.clone(true)]; G.add(...systems[s]); } // up to three sides lead the same system after a leader quits
  // the notice board: two posts, a frame, a face; it stands wherever a shot wants it
  const bg = new THREE.Group(), bb = new Batch(), mat = pic(page("blank", "", [""]).tex()), { w, h, y0 } = BOARD; for (const x of [-w / 2 - 0.16, w / 2 + 0.16]) bb.add(B(x - 0.12, 0, 0.05, x + 0.12, y0 + h + 0.3, 0.29), M("isPost", "#5a4030"));
  bb.add(B(-w / 2 - 0.14, y0 - 0.14, 0, w / 2 + 0.14, y0 + h + 0.14, 0.12), M("isPostD", "#33241a")); bb.build(bg, true); plane(bg, w, h, 0, y0 + h / 2, -0.03, mat); noInk(bg); G.add(bg);
  const maps = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false, depthTest: false })); m.renderOrder = 8; m.layers.set(NOINK); m.visible = false; G.add(m); return m; }), keys = ["", "", "", ""];
  const mapFace = (i: number, a: AI, s: Sys | null, note = "") => { const k = `${a}|${s}|${note}`; if (keys[i] === k) return; keys[i] = k; const mm = maps[i].material as THREE.MeshBasicMaterial; mm.map = mapTex(a, s, note); mm.needsUpdate = true; };
  const pg = new THREE.Group(); b.build(pg, true); noInk(pg); G.add(pg); return { group: G, skies, areas, systems, water, board: { group: bg, mat }, maps, mapFace };
}
