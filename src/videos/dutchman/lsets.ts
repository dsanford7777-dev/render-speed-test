// The Lost Dutchman sets (place.ts says where). Built to the background rules and the production checklist: every post
// reaches the ground (the headframe and the ramadas stand on the levelled pad / the street), nothing floats (rocks
// and plants are snapped to the terrain), far ground has texture, skies are closed, water moves and meets its banks,
// plants keep clear of structures, the road, the trail and the camera spots.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, bushGeo, rockGeo, dirtTex, dustMotes } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, waterMat, flame } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { signTex } from "../cahaba/cpaint";
import { SET, desertY, groundY, crownY, faceDz, TALUS_Z, FACE_Z, CROWN_Z, MINE, HOIST, DUMP, MILL, PAD, PAD_Y, ROAD_Z, ROAD_W, FRONT_Z, TRAIL, CLEAR,
  townY, STREET_Z0, STREET_Z1, ROW_Z, JULIA, WALTZ_HOUSE, RIVER_Z, RIVER_Y, FLOOD_Y, ROOM, BED, COUNTER, DESK, MAP, NEEDLE, NEEDLE_H, CAMP, canyonY } from "./place";
import { ldSkyTex, SkyKind, desertTex, tuffTex, adobeTex, roadTex, oreTex, boardTex, Page, rep } from "./lpaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rod = (a: THREE.Vector3, c: THREE.Vector3, r: number, seg = 6) => { const d = c.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); return g; };
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = ldSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
export const sign = (G: THREE.Object3D, text: string, x: number, y: number, z: number, w: number, h: number, bg = "#f2ecdc", fg = "#1a1a2a", ry = Math.PI) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex(text, bg, fg, 1024, Math.round(1024 * h / w)) })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; G.add(m); return m; };
const tintTerrain = (g: THREE.BufferGeometry, k: (x: number, y: number, z: number, ny: number) => [number, number, number]) => {
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = k(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); c.set(v, i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
const mk = (G: THREE.Object3D, l: Fol, key: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => { if (!l.length) return null; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true, ...extra }))); shadowAll(a); G.add(a); return a; };

// ---------------- plants ----------------
/** a saguaro: a ribbed trunk (flat-shaded 14-sided cylinder) with 0..3 arms that bend up; base at the origin */
export const saguaro = (h: number, seed: number): Fol => {
  const out: Fol = [], r = 0.26 + 0.05 * rr(seed), I = new THREE.Matrix4();
  const col = (len: number, rad: number) => { const g = new THREE.CylinderGeometry(rad * 0.92, rad, len, 14, 3); return g; };
  out.push({ g: col(h, r).translate(0, h / 2, 0), m: I }, { g: new THREE.SphereGeometry(r * 0.92, 14, 6, 0, 6.3, 0, Math.PI / 2).translate(0, h, 0), m: I });
  const arms = h < 4.5 ? 0 : 1 + Math.floor(rr(seed + 1) * 2.99);
  for (let k = 0; k < arms; k++) {
    const a = rr(seed + 10 + k) * 6.28 + k * 2.1, y0 = h * (0.38 + 0.22 * rr(seed + 20 + k)), out1 = 0.55 + 0.2 * rr(seed + 30 + k), up = Math.min(h - y0 - 0.2, 1.2 + 1.6 * rr(seed + 40 + k)), ar = r * 0.72;
    const dx = Math.cos(a), dz = Math.sin(a);
    out.push({ g: rod(V(0, y0, 0), V(dx * out1, y0 + 0.25, dz * out1), ar, 12), m: I });
    out.push({ g: new THREE.SphereGeometry(ar, 12, 8).translate(dx * out1, y0 + 0.25, dz * out1), m: I });
    out.push({ g: col(up, ar).translate(dx * out1, y0 + 0.25 + up / 2, dz * out1), m: I });
    out.push({ g: new THREE.SphereGeometry(ar * 0.92, 12, 6, 0, 6.3, 0, Math.PI / 2).translate(dx * out1, y0 + 0.25 + up, dz * out1), m: I });
  }
  return out;
};
/** a palo verde: green forked trunks and a low wide crown of small yellow-green clumps */
const paloVerde = (s: number, seed: number): { bark: Fol; leaf: Fol } => {
  const bark: Fol = [], leaf: Fol = [], I = new THREE.Matrix4();
  for (let k = 0; k < 4; k++) { const a = seed + k * 1.7, top = V(Math.cos(a) * 1.4 * s, (1.8 + 0.5 * rr(seed + k)) * s, Math.sin(a) * 1.4 * s); bark.push({ g: rod(V(0, 0, 0), top, 0.09 * s, 6), m: I });
    leaf.push({ g: bushGeo(1.1 * s, seed * 7 + k, 4).scale(1.3, 0.55, 1.3).translate(top.x, top.y - 0.3 * s, top.z), m: I }); }
  leaf.push({ g: bushGeo(1.3 * s, seed * 7 + 9, 5).scale(1.4, 0.5, 1.4).translate(0, 2.2 * s, 0), m: I });
  return { bark, leaf };
};
/** a creosote bush (dark olive, open) or a cholla (pale gold, small) */
const shrub = (s: number, seed: number) => bushGeo(0.55 * s, seed, 4).scale(1.1, 0.8, 1.1);

/** every rock big enough to trip over, per set (world x, base y, z, radius): the framing check fails anyone walking through one */
export const ROCKS: Record<string, [number, number, number, number][]> = {};
const rockAt = (set: string, x: number, y: number, z: number, r: number) => { if (r >= 0.3) (ROCKS[set] ??= []).push([x, y, z, r]); };

/** scatter desert plants and rocks over an area, avoiding `keep(x, z)` (true = keep clear) */
const SETK: Record<string, string> = { ldD: "desert", ldT: "town", ldC: "canyon" };
const scatter = (G: THREE.Object3D, key: string, gy: (x: number, z: number) => number, x0: number, x1: number, z0: number, z1: number, n: { sag: number; palo: number; shrub: number; rock: number }, keep: (x: number, z: number, r: number) => boolean, maxY = 1e9) => {
  const sag: Fol = [], bark: Fol = [], leaf: Fol = [], sh: Fol = [], cho: Fol = [], rk: Fol = [];
  // slope (rise per metre): plants on a steep face read as green saucers stuck to the cliff
  const slope = (x: number, z: number) => Math.hypot(gy(x + 1, z) - gy(x - 1, z), gy(x, z + 1) - gy(x, z - 1)) / 2;
  for (let i = 0; i < n.sag; i++) { const x = x0 + rr(i + 1000) * (x1 - x0), z = z0 + rr(i + 2000) * (z1 - z0), y = gy(x, z); if (y > maxY || keep(x, z, 2.5) || slope(x, z) > 0.6) continue;
    const h = 3 + rr(i + 3000) * 7; for (const e of saguaro(h, i)) sag.push({ g: e.g, m: M4(x, y - 0.15, z, rr(i) * 6), tint: 0.88 + 0.2 * rr(i + 4000) }); }
  for (let i = 0; i < n.palo; i++) { const x = x0 + rr(i + 5000) * (x1 - x0), z = z0 + rr(i + 6000) * (z1 - z0), y = gy(x, z); if (y > maxY || keep(x, z, 4) || slope(x, z) > 0.5) continue;
    const s = 0.9 + rr(i + 7000) * 0.9, p = paloVerde(s, i); for (const e of p.bark) bark.push({ g: e.g, m: M4(x, y - 0.1, z, i) }); for (const e of p.leaf) leaf.push({ g: e.g, m: M4(x, y - 0.1, z, i), tint: 0.85 + 0.25 * rr(i + 8000) }); }
  for (let i = 0; i < n.shrub; i++) { const x = x0 + rr(i + 9000) * (x1 - x0), z = z0 + rr(i + 10000) * (z1 - z0), y = gy(x, z); if (y > maxY || keep(x, z, 1.2) || slope(x, z) > 0.9) continue;
    const s = 0.7 + rr(i + 11000) * 1.2; (i % 5 === 0 ? cho : sh).push({ g: shrub(s, i), m: M4(x, y - 0.05, z, i), tint: 0.82 + 0.3 * rr(i + 12000) }); }
  for (let i = 0; i < n.rock; i++) { const x = x0 + rr(i + 13000) * (x1 - x0), z = z0 + rr(i + 14000) * (z1 - z0), y = gy(x, z); if (keep(x, z, 1.5) || slope(x, z) > 1.2) continue;
    const s = 0.25 + Math.pow(rr(i + 15000), 3) * 2.2; rk.push({ g: rockGeo(s, i, 0, 0.7), m: M4(x, y + s * 0.12, z, i), tint: 0.85 + 0.3 * rr(i + 16000) }); rockAt(SETK[key], x, y, z, s); }
  mk(G, sag, key + "Sag", "#5f8048"); mk(G, bark, key + "PvBark", "#8aa04a"); mk(G, leaf, key + "PvLeaf", "#a8b85a"); mk(G, sh, key + "Creo", "#5e6a3a"); mk(G, cho, key + "Cholla", "#c8b878");
  if (rk.length) { const m = new THREE.Mesh(mergeFacets(rk), lam(key + "RockM", () => ({ map: tuffTex(), vertexColors: true, flatShading: true, color: "#d8c4b0" }))); shadowAll(m); G.add(m); }
};

// ---------------- props ----------------
/** an ore cart: an iron box on four wheels (rails gauge ~0.6 m), its load of ore as lumps on top */
export const oreCart = () => {
  const g = new THREE.Group(), iron = M("ldIron", "#4a4440"), b = new Batch();
  b.add(B(-0.7, 0.32, -0.42, 0.7, 0.36, 0.42), iron); for (const s of [-1, 1]) { b.add(B(-0.7, 0.36, s * 0.42 - 0.03, 0.7, 1.0, s * 0.42 + 0.03), iron); b.add(B(s * 0.7 - 0.03, 0.36, -0.42, s * 0.7 + 0.03, 1.0, 0.42), iron); }
  for (const x of [-0.45, 0.45]) for (const z of [-0.33, 0.33]) b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12).rotateX(Math.PI / 2).translate(x, 0.2, z), M("ldWheel", "#2a2624"));
  b.build(g, true);
  const load: Fol = []; for (let k = 0; k < 18; k++) load.push({ g: rockGeo(0.16 + 0.08 * rr(k), k + 50, 0, 0.8), m: M4(-0.5 + rr(k + 1) * 1.0, 0.98 + 0.08 * rr(k + 2), -0.3 + rr(k + 3) * 0.6, k) });
  const ore = new THREE.Mesh(mergeFacets(load), lam("ldOreM", () => ({ map: oreTex(), vertexColors: true, flatShading: true }))); shadowAll(ore); g.add(ore);
  return g;
};
/** the candle box of ore under the bed: a plain wooden box with the lid off, rich ore inside */
export const oreBox = () => {
  const g = new THREE.Group(), b = new Batch(), wood = lam("ldBoxWood", () => ({ map: planksHD(), color: "#8a6a4a" }));
  b.add(B(-0.3, 0, -0.18, 0.3, 0.02, 0.18), wood); for (const s of [-1, 1]) { b.add(B(-0.3, 0, s * 0.18 - 0.015, 0.3, 0.22, s * 0.18 + 0.015), wood); b.add(B(s * 0.3 - 0.015, 0, -0.18, s * 0.3 + 0.015, 0.22, 0.18), wood); }
  b.build(g, true);
  const load: Fol = []; for (let k = 0; k < 22; k++) load.push({ g: rockGeo(0.05 + 0.03 * rr(k), k + 80, 0, 0.8), m: M4(-0.22 + rr(k + 1) * 0.44, 0.16 + 0.05 * rr(k + 2), -0.12 + rr(k + 3) * 0.24, k) });
  const ore = new THREE.Mesh(mergeFacets(load), lam("ldOreM2", () => ({ map: oreTex(), vertexColors: true, flatShading: true, emissive: "#3a2800" }))); shadowAll(ore); g.add(ore);
  return g;
};
/** a car (today): a boxy SUV or a pickup, coloured; wheels; dark glass */
export const car = (col: string, pickup: boolean) => {
  const g = new THREE.Group(), b = new Batch(), body = M("ldCar" + col, col), glass = M("ldGlass", "#1e2430"), tyre = M("ldTyre", "#1a1a1c"), trim = M("ldTrim", "#2a2a2e");
  b.add(B(-2.2, 0.45, -0.92, 2.2, 1.1, 0.92), body); b.add(B(pickup ? -0.3 : -1.7, 1.1, -0.84, 0.7, 1.7, 0.84), body);
  b.add(B(0.7, 1.12, -0.78, 0.76, 1.64, 0.78), glass); for (const s of [-1, 1]) b.add(B(pickup ? -0.2 : -1.6, 1.16, s * 0.85 - 0.01, 0.62, 1.62, s * 0.85 + 0.01), glass);
  b.add(B(2.28, 0.5, -0.9, 2.36, 0.8, 0.9), trim); b.add(B(-2.36, 0.5, -0.9, -2.28, 0.8, 0.9), trim);
  for (const x of [-1.5, 1.5]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 14).rotateX(Math.PI / 2).translate(x, 0.42, s * 0.88), tyre);
  b.build(g, true);
  return g;
};

// =====================================================================================================================
export type DesertSet = { group: THREE.Group; old: THREE.Group; today: THREE.Group; skies: Record<"day" | "dusk" | "today", THREE.Mesh>;
  cart: THREE.Group; cars: THREE.Group[]; glints: THREE.Sprite[]; motes: ReturnType<typeof dustMotes>; drift: (t: number) => void };
/** keep-clear test for the desert set */
const keepD = (x: number, z: number, r: number) => {
  if (x > PAD.x0 - 8 - r && x < PAD.x1 + 8 + r && z > PAD.z0 - 8 - r && z < PAD.z1 + 8 + r) return true;
  if (Math.abs(z - ROAD_Z) < ROAD_W / 2 + 2 + r && x > -400 && x < 400) return true;
  if (x > -10 - r && x < 150 + r && z > FRONT_Z - 6 - r && z < FRONT_Z + 14 + r) return true;
  for (let k = 0; k + 1 < TRAIL.length; k++) { const a = TRAIL[k], b = TRAIL[k + 1], dx = b[0] - a[0], dz = b[2] - a[2], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - a[0] - u * dx, z - a[2] - u * dz) < 3.5 + r) return true; }
  if (Math.hypot(x - TRAIL[0][0], z - TRAIL[0][2] + 20) < 12 + r) return true;
  for (const [cx, cz, cr] of CLEAR) if (Math.hypot(x - cx, z - cz) < cr + r) return true;
  return false;
};
export function buildDesert(): DesertSet {
  const G = new THREE.Group(), old = new THREE.Group(), today = new THREE.Group(); G.add(old, today);
  // ---- ground: the plain (desert grit) and the mountain (tuff), a fine strip at the seam ----
  const SEAM = TALUS_Z - 20;
  { const g = sheet(-800, 800, -500, SEAM + 2, 320, 130, groundY, 7); tintTerrain(g, (x, y, z) => { const k = 0.9 + 0.14 * rr(Math.floor(x / 11) + Math.floor(z / 11) * 17); const wash = Math.exp(-(((z - 44 - 6 * Math.sin(x * 0.02)) / 3) ** 2)); return [k * (1 + 0.08 * wash), k * (1 + 0.04 * wash), k * (1 - 0.05 * wash)]; });
    const m = new THREE.Mesh(g, lam("ldPlainM", () => ({ map: desertTex(), vertexColors: true }))); m.receiveShadow = true; G.add(m); }
  { const g = sheet(-800, 800, SEAM, 700, 400, 300, groundY, 11);
    // the face in bands: warm tuff, darker in the gullies (where the face line steps back), pale at the crown, desert varnish streaks
    // projected from the front on the face (x, y), so the rock texture stands up the cliff instead of stretching
    { const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 38, (p.getY(i) + 0.3 * p.getZ(i)) / 38); }
    tintTerrain(g, (x, y, z, ny) => { const rib = Math.pow(Math.abs(Math.sin(x * 0.13 + 1.7 * Math.sin(x * 0.031) + 0.5 * Math.sin((z - faceDz(x)) * 0.06))), 0.7), gl = Math.max(0, -Math.sin(x * 0.055 + 0.4)), low = Math.max(0, 1 - y / 40), steep = ny < 0.55 ? 1 : 0;
      const k = 0.82 + 0.12 * Math.min(1, y / 170) + 0.12 * rr(Math.floor(x / 5) * 3 + Math.floor(y / 5)) - 0.3 * gl * (1 - low) * steep + 0.22 * (rib - 0.5) * steep;
      // the top and ledges catch a grey-green lichen; the lower face warmer
      const green = ny > 0.75 && y > 60 ? 0.12 : 0;
      return [k * (1.02 + 0.06 * low - green), k * (0.96 + 0.02 * low + green * 0.4), k * (0.9 - 0.06 * low)]; });
    const m = new THREE.Mesh(g, lam("ldMountM", () => ({ map: tuffTex(), vertexColors: true, flatShading: true }))); m.receiveShadow = true; G.add(m); }
  // ---- plants and rocks: dense on the plain and the bajada, thinning up the talus, none on the face ----
  scatter(G, "ldD", groundY, -700, 700, -420, TALUS_Z + 40, { sag: 1500, palo: 380, shrub: 5200, rock: 2400 }, keepD, 55);
  // talus boulders under the face (big, lighter rock)
  { const big: Fol = []; for (let i = 0; i < 1800; i++) { const x = -600 + rr(i + 20000) * 1200, zf = TALUS_Z + rr(i + 21000) * (FACE_Z + 8 - TALUS_Z), z = zf + faceDz(x), s = 0.6 + Math.pow(rr(i + 22000), 2) * 4; if (keepD(x, z, s)) continue;
      big.push({ g: rockGeo(s, i + 300, 0, 0.75), m: M4(x, groundY(x, z) + s * 0.1, z, i), tint: 0.85 + 0.3 * rr(i + 23000) }); rockAt("desert", x, groundY(x, z), z, s); }
    const m = new THREE.Mesh(mergeFacets(big), lam("ldTalusM", () => ({ map: tuffTex(), vertexColors: true, flatShading: true, color: "#e0ccb4" }))); shadowAll(m); G.add(m); }
  // ---- the road along the foot: dirt (1893), paved with a centre line (today) ----
  { const mkRoad = (par: THREE.Group, mat: THREE.Material, lift: number) => { const g = sheet(-800, 800, ROAD_Z - ROAD_W / 2, ROAD_Z + ROAD_W / 2, 400, 4, (x, z) => groundY(x, z) + lift, 1); const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 36, (p.getZ(i) - (ROAD_Z - ROAD_W / 2)) / ROAD_W); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; par.add(m); };
    mkRoad(old, lam("ldDirtRoad", () => ({ map: rep(dirtTex("ldRoadDirt", "#b49a74", true), 1, 1) })), 0.05);
    mkRoad(today, lam("ldPaved", () => ({ map: rep(roadTex(), 1, 1) })), 0.08); }
  // ---- the Mammoth Mine on its pad: headframe over the shaft, hoist house, ore dump, rails, the mill below ----
  const timber = lam("ldTimber", () => ({ map: planksHD(), color: "#8a6a4a" })), boards = lam("ldBoards", () => ({ map: planksHD(), color: "#a8865e" })), roofM = M("ldRoofTin", "#8a8682"), iron = M("ldIronM", "#3a3634");
  { const b = new Batch(), [mx, , mz] = MINE, y0 = PAD_Y;
    // the pad itself: a slab of packed waste rock so the edge reads
    b.add(B(PAD.x0, y0 - 2.5, PAD.z0, PAD.x1, y0 + 0.02, PAD.z1), lam("ldPadM", () => ({ map: dirtTex("ldPadT", "#a89070"), color: "#c8b498" })));
    // headframe: four legs leaning in to a sheave deck at 14 m, braces, the back legs to the hoist
    const H = 14, legs: [number, number][] = [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]];
    for (const [dx, dz] of legs) b.add(rod(V(mx + dx, y0, mz + dz), V(mx + dx * 0.35, y0 + H, mz + dz * 0.35), 0.16), timber);
    for (let k = 1; k <= 4; k++) { const y = y0 + (k * H) / 5, s = 2.2 - (1.43 * k) / 5;
      for (const [a, c] of [[[-1, -1], [1, -1]], [[-1, 1], [1, 1]], [[-1, -1], [-1, 1]], [[1, -1], [1, 1]]] as [number, number][][]) b.add(rod(V(mx + a[0] * s, y, mz + a[1] * s), V(mx + c[0] * s, y, mz + c[1] * s), 0.1), timber); }
    for (const s of [-1, 1]) b.add(rod(V(mx + s * 2.2, y0, mz - 2.2), V(mx - s * 1.4, y0 + H * 0.55, mz - 1.4), 0.08), timber);
    b.add(B(mx - 1.2, y0 + H, mz - 1.2, mx + 1.2, y0 + H + 0.25, mz + 1.2), timber);
    // the back braces down to the ground toward the hoist house
    for (const s of [-1, 1]) b.add(rod(V(mx + s * 0.8, y0 + H, mz), V(mx + 9, y0, mz + s * 1.6 - 4), 0.13), timber);
    // the shaft collar and the cage
    b.add(B(mx - 1.6, y0, mz - 1.6, mx + 1.6, y0 + 0.4, mz - 1.3), timber); b.add(B(mx - 1.6, y0, mz + 1.3, mx + 1.6, y0 + 0.4, mz + 1.6), timber);
    b.add(B(mx - 0.7, y0 + 0.4, mz - 0.7, mx + 0.7, y0 + 2.6, mz - 0.66), iron); b.add(B(mx - 0.7, y0 + 2.6, mz - 0.7, mx + 0.7, y0 + 2.7, mz + 0.7), iron);
    // hoist house: board walls, a pitched tin roof, a stack
    const [hx, , hz] = HOIST; b.add(B(hx - 4, y0, hz - 3, hx + 4, y0 + 4, hz + 3, 2), boards);
    const sh = new THREE.Shape([new THREE.Vector2(-4.3, 4), new THREE.Vector2(0, 6), new THREE.Vector2(4.3, 4)]), rg = new THREE.ExtrudeGeometry(sh, { depth: 6.6, bevelEnabled: false }); rg.translate(hx, y0, hz - 3.3); b.add(rg, roofM);
    b.add(new THREE.CylinderGeometry(0.35, 0.4, 7, 10).translate(hx + 2.5, y0 + 6.5, hz + 1), iron);
    b.add(B(hx - 0.8, y0, hz - 3.02, hx + 0.8, y0 + 2.4, hz - 3.0), M("ldDoorDark", "#2a2220"));
    // rails from the shaft to the ore dump's edge, ties
    for (const s of [-1, 1]) b.add(B(mx - 22, y0 + 0.12, mz - 4.5 + s * 0.32, mx - 1.8, y0 + 0.2, mz - 4.5 + s * 0.32 + 0.06), iron);
    for (let x = mx - 22; x < mx - 2; x += 1.1) b.add(B(x, y0, mz - 5.2, x + 0.25, y0 + 0.12, mz - 3.8), timber);
    // the mill below the pad (screen left): a stepped shed down the slope
    const [lx, , lz] = MILL, ly = groundY(lx, lz); b.add(B(lx - 7, ly - 3, lz - 5, lx + 7, ly + 6, lz + 5, 2), boards);
    const sh2 = new THREE.Shape([new THREE.Vector2(-7.4, 6), new THREE.Vector2(0, 8.5), new THREE.Vector2(7.4, 6)]), rg2 = new THREE.ExtrudeGeometry(sh2, { depth: 10.8, bevelEnabled: false }); rg2.translate(lx, ly, lz - 5.4); b.add(rg2, roofM);
    sign(G, "MAMMOTH", hx, y0 + 4.9, hz - 3.32, 3.2, 0.6, "#2a2220", "#f2e6c8");
    b.build(G, true);
    // the ore dump: a pale fan of waste rock spilling down from the pad's edge
    const dump: Fol = []; for (let i = 0; i < 600; i++) { const a = rr(i + 500) * 3.14, d = Math.pow(rr(i + 600), 0.7) * 14, x = DUMP[0] - 6 + Math.cos(a) * d * 0.9, z = DUMP[2] + Math.sin(a) * d * 0.6 + 2, s = 0.25 + rr(i + 700) * 0.7; dump.push({ g: rockGeo(s, i + 900, 0, 0.7), m: M4(x, Math.max(groundY(x, z), PAD_Y - d * 0.4) + s * 0.2, z, i), tint: 0.95 + 0.15 * rr(i) }); }
    const dm = new THREE.Mesh(mergeFacets(dump), lam("ldDumpM", () => ({ color: "#b4a088", vertexColors: true, flatShading: true }))); shadowAll(dm); G.add(dm); }
  const cart = oreCart(); cart.position.set(MINE[0] - 8, PAD_Y + 0.12, MINE[2] - 4.5); G.add(cart);
  // ---- 1893: tents and board shacks along the dirt road; today: the ghost town's false fronts along the paved road ----
  { const b = new Batch(), canvas = M("ldCanvas", "#e2d8bc");
    for (let k = 0; k < 9; k++) { const x = 6 + k * 15 + 3 * rr(k), z = FRONT_Z + 2 + 4 * rr(k + 9), y = groundY(x, z), w = 2.2 + rr(k + 20), d = 3.0;
      if (k % 3 === 2) { b.add(B(x - w, y - 0.6, z - d / 2, x + w, y + 2.6, z + d / 2, 2), boards); const s2 = new THREE.Shape([new THREE.Vector2(-w - 0.2, 2.6), new THREE.Vector2(0, 3.6), new THREE.Vector2(w + 0.2, 2.6)]), r2 = new THREE.ExtrudeGeometry(s2, { depth: d + 0.4, bevelEnabled: false }); r2.translate(x, y, z - d / 2 - 0.2); b.add(r2, roofM); b.add(B(x - 0.45, y, z - d / 2 - 0.02, x + 0.45, y + 2, z - d / 2), M("ldDoorDark", "#2a2220")); continue; }
      b.add(B(x - w, y - 0.4, z - d / 2, x + w, y + 1.3, z + d / 2), canvas); const s1 = new THREE.Shape([new THREE.Vector2(-w - 0.1, 1.3), new THREE.Vector2(0, 2.6), new THREE.Vector2(w + 0.1, 1.3)]), r1 = new THREE.ExtrudeGeometry(s1, { depth: d, bevelEnabled: false }); r1.translate(x, y, z - d / 2); b.add(r1, canvas);
      b.add(B(x - 0.5, y, z - d / 2 - 0.02, x + 0.5, y + 1.4, z - d / 2), M("ldTentDoor", "#5a4a36")); }
    b.build(old, true); }
  { const b = new Batch(), fronts: [number, string, string, number][] = [[4, "#a8744a", "ASSAY OFFICE", 6], [20, "#8a5a3a", "MAMMOTH SALOON", 7], [36, "#b8946a", "GENERAL STORE", 6.5], [52, "#7a6a5a", "BAKERY", 5.5], [118, "#9a6a4a", "LIVERY", 6], [134, "#b08a5a", "JAIL", 5]];
    for (const [x, col, name, h] of fronts) { const z = FRONT_Z + 4, y = groundY(x, z), w = 6.4, body = lam("ldFront" + col, () => ({ map: planksHD(), color: col }));
      b.add(B(x - w / 2, y - 0.8, z, x + w / 2, y + h * 0.7, z + 9, 2), body); b.add(B(x - w / 2, y + h * 0.7, z, x + w / 2, y + h, z + 0.25, 2), body);
      // the boardwalk and the porch roof on posts that reach the walk
      b.add(B(x - w / 2, y, z - 2.6, x + w / 2, y + 0.3, z), timber); b.add(B(x - w / 2, y + 3.2, z - 2.6, x + w / 2, y + 3.35, z), roofM);
      for (const dx of [-w / 2 + 0.2, w / 2 - 0.2]) b.add(B(x + dx - 0.08, y + 0.3, z - 2.5, x + dx + 0.08, y + 3.2, z - 2.34), timber);
      b.add(B(x - 0.6, y + 0.3, z - 0.02, x + 0.6, y + 2.5, z), M("ldDoorDark", "#2a2220")); for (const dx of [-2.1, 2.1]) b.add(B(x + dx - 0.6, y + 1.1, z - 0.02, x + dx + 0.6, y + 2.3, z), M("ldWinDark", "#3a3a44"));
      sign(today, name, x, y + h * 0.82, z - 0.03, Math.min(5.6, 0.36 * name.length + 1), 0.8, "#f2e6c8", "#3a2416"); }
    // the ghost town's sign on two posts by the road
    const sx = 86, sz = ROAD_Z + ROAD_W / 2 + 3, sy = groundY(sx, sz); for (const dx of [-3.2, 3.2]) b.add(B(sx + dx - 0.12, sy - 0.4, sz - 0.12, sx + dx + 0.12, sy + 4.4, sz + 0.12), timber);
    sign(today, "GOLDFIELD GHOST TOWN", sx, sy + 3.6, sz - 0.14, 7.2, 1.3, "#3a2416", "#f2d27a");
    b.build(today, true);
    // parked cars in the lot (today)
    [["#c8302a", false, 60], ["#e8e6e0", true, 66], ["#3a5a8a", false, 72], ["#2a2a2e", true, 140]].forEach(([c, pk, x], k) => { const o = car(c as string, pk as boolean), z = ROAD_Z + ROAD_W / 2 + 5 + (k % 2) * 0.6; o.position.set(x as number, groundY(x as number, z), z); o.rotation.y = Math.PI / 2; today.add(o); }); }
  // moving cars on the road (posed per shot)
  const cars = [car("#d8d4cc", false), car("#8a2a2a", true), car("#2a4a6a", false)]; for (const c of cars) { c.visible = false; G.add(c); }
  // gold glints (sparkles on ore, posed per shot)
  const glints: THREE.Sprite[] = []; { const gt = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,210,1)"); gr.addColorStop(0.25, "rgba(255,220,120,0.6)"); gr.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(255,250,220,0.9)"; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 4); g.lineTo(64, 124); g.moveTo(4, 64); g.lineTo(124, 64); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.visible = false; s.layers.set(NOINK); s.renderOrder = 4; G.add(s); glints.push(s); } }
  const skies = { day: skyPl(G, "day", "#2a64b8", 0, 100, 1500, 1000, -80), dusk: skyPl(G, "dusk", "#1e2a66", 0, 100, 1499, 1000, -80), today: skyPl(G, "today", "#306cc0", 0, 100, 1498, 1000, -80) };
  const motes = dustMotes(V(MINE[0], PAD_Y + 3, MINE[2]), V(60, 8, 40), 260, new THREE.Color(1, 0.94, 0.8), 0.06, 0.6); G.add(motes.points);
  noInk(G); for (const s of glints) s.layers.set(NOINK);
  void crownY; void CROWN_Z;
  return { group: G, old, today, skies, cart, cars, glints, motes, drift: (t) => motes.drift(t) };
}

// =====================================================================================================================
export type TownSet = { group: THREE.Group; ranges: Record<string, THREE.Mesh>; flood: THREE.Group; floodWater: ReturnType<typeof waterMat>; river: ReturnType<typeof waterMat>; skies: Record<"day" | "storm" | "dusk", THREE.Mesh>; drift: (t: number) => void };
/** an adobe: thick mud walls, a flat roof behind a parapet, vigas poking out, a plank door, deep windows; an optional ramada */
const adobe = (b: Batch, G: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, wall: THREE.Material, wood: THREE.Material, ramada: boolean, gy: (x: number, z: number) => number, seed: number) => {
  const y = Math.min(gy(x - w / 2, z), gy(x + w / 2, z), gy(x, z + d)) - 0.4;
  b.add(B(x - w / 2, y, z, x + w / 2, y + 0.4 + h, z + d, 3), wall);
  b.add(B(x - w / 2, y + 0.4 + h, z, x + w / 2, y + 0.4 + h + 0.5, z + 0.35), wall); b.add(B(x - w / 2, y + 0.4 + h, z + d - 0.35, x + w / 2, y + 0.4 + h + 0.5, z + d), wall);
  for (let k = 0; k < Math.floor(w / 1.1); k++) { const vx = x - w / 2 + 0.6 + k * 1.1; b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 8).rotateX(Math.PI / 2).translate(vx, y + 0.4 + h - 0.35, z - 0.25), wood); }
  const dx = x + (rr(seed) - 0.5) * (w - 2.4); b.add(B(dx - 0.55, y + 0.4, z - 0.03, dx + 0.55, y + 2.45, z + 0.02), wood);
  for (const wx of [x - w / 2 + 1.2, x + w / 2 - 1.2]) if (Math.abs(wx - dx) > 1.4) { b.add(B(wx - 0.45, y + 1.4, z - 0.03, wx + 0.45, y + 2.2, z + 0.01), M("ldWinDark2", "#2a2420")); b.add(B(wx - 0.55, y + 1.32, z - 0.12, wx + 0.55, y + 1.4, z + 0.02), wood); }
  if (ramada) { const ry = y + 0.4 + 2.7; b.add(B(x - w / 2, ry, z - 2.6, x + w / 2, ry + 0.12, z), wood);
    for (const px of [x - w / 2 + 0.2, x, x + w / 2 - 0.2]) b.add(new THREE.CylinderGeometry(0.1, 0.12, ry - gy(px, z - 2.4) + 0.05, 8).translate(px, (ry + gy(px, z - 2.4)) / 2, z - 2.4), wood);
    // brush on the ramada roof
    const br: Fol = []; for (let k = 0; k < Math.floor(w * 3); k++) br.push({ g: bushGeo(0.35, seed * 31 + k, 2).scale(1.4, 0.35, 1), m: M4(x - w / 2 + 0.2 + rr(seed + k) * (w - 0.4), ry + 0.1, z - 2.4 + rr(seed + k + 50) * 2.2, k) }); mk(G, br, "ldBrush", "#8a7a4a"); }
};
const cottonwoods = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
  const leaf: Fol = [], bark: Fol = [], I = new THREE.Matrix4();
  spots.forEach(([x, y, z, s], i) => { const h = 7 * s; bark.push({ g: rod(V(0, 0, 0), V(0.4 * s, h * 0.6, 0.2 * s), 0.35 * s, 7).applyMatrix4(M4(x, y - 0.2, z, i)), m: I });
    for (let k = 0; k < 4; k++) { const a = i + k * 1.6; leaf.push({ g: bushGeo(2.4 * s, i * 9 + k, 5), m: M4(x + Math.cos(a) * 1.6 * s, y + h * 0.55 + rr(i + k) * 1.5 * s, z + Math.sin(a) * 1.6 * s, i), tint: 0.85 + 0.25 * rr(i * 3 + k) }); } });
  mk(G, leaf, key + "CwLeaf", "#6a8a3a"); mk(G, bark, key + "CwBark", "#6a5a4a");
};
/** a far silhouette of the Superstitions, painted on a plane on the horizon (east of Phoenix) */
const farRangeTex = (kind: "day" | "storm" | "dusk") => { const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const g = c.getContext("2d")!;
  g.clearRect(0, 0, 2048, 512); const col = kind === "day" ? "#8a7a96" : kind === "dusk" ? "#5a4a6a" : "#5e606c";
  g.fillStyle = col; g.beginPath(); g.moveTo(0, 512);
  for (let x = 0; x <= 2048; x += 16) { const u = x / 2048, crown = 210 * Math.max(0, Math.min(1, (u - 0.32) / 0.08)) * Math.max(0, Math.min(1, (0.78 - u) / 0.1)), rib = 18 * Math.abs(Math.sin(x * 0.07)) + 10 * Math.sin(x * 0.013);
    g.lineTo(x, 470 - crown - rib - 40 * Math.max(0, Math.sin(u * 9))); }
  g.lineTo(2048, 512); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export function buildTown(): TownSet {
  const G = new THREE.Group(), ox = SET.town[0], flood = new THREE.Group(); G.add(flood);
  const gy = (x: number, z: number) => townY(x - ox, z);
  { const g = sheet(ox - 700, ox + 700, -400, 600, 280, 200, gy, 6); tintTerrain(g, (x, y, z) => { const k = 0.9 + 0.12 * rr(Math.floor(x / 9) + Math.floor(z / 9) * 13); const st = z > STREET_Z0 - 2 && z < STREET_Z1 + 2 ? 1.06 : 1; return [k * st, k * st * 0.98, k * st * 0.95]; });
    const m = new THREE.Mesh(g, lam("ldTownGround", () => ({ map: dirtTex("ldTownDirt", "#b09070", false), vertexColors: true }))); m.receiveShadow = true; G.add(m); }
  // the street: wheel ruts
  { const g = sheet(ox - 300, ox + 300, STREET_Z0, STREET_Z1, 200, 4, (x, z) => gy(x, z) + 0.03, 1); const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - ox) / 30, (p.getZ(i) - STREET_Z0) / (STREET_Z1 - STREET_Z0));
    const m = new THREE.Mesh(g, lam("ldStreet", () => ({ map: rep(dirtTex("ldStreetT", "#a88a68", true), 1, 1) }))); m.receiveShadow = true; G.add(m); }
  const wall = lam("ldAdobeM", () => ({ map: adobeTex() })), wall2 = lam("ldAdobeM2", () => ({ map: adobeTex("ldAdobe2", "#c8a078") })), whiteM = lam("ldAdobeW", () => ({ map: adobeTex("ldAdobeWh", "#e2d4bc") })), wood = lam("ldWood", () => ({ map: planksHD(), color: "#7a5a3e" }));
  { const b = new Batch(), row: [number, number, number, number, THREE.Material, boolean][] = [[-62, 12, 7, 3.4, wall, false], [-44, 14, 8, 3.8, wall2, true], [-24, 11, 7, 3.6, whiteM, false], [-6, 12, 8, 4.0, wall, false], [12, 10, 7, 3.4, wall2, false], [30, 13, 8, 3.8, whiteM, true], [50, 12, 7, 3.6, wall, false], [70, 14, 8, 4.0, wall2, true]];
    row.forEach(([x, w, d, h, m, ram], k) => adobe(b, G, ox + x, ROW_Z, w, d, h, m, wood, ram, gy, k + 3));
    // Julia's place gets her name over the door
    sign(G, "J. THOMAS", ox + JULIA[0], gy(ox + JULIA[0], ROW_Z) + 3.45, ROW_Z - 0.05, 3.2, 0.55, "#efe4c8", "#3a2416");
    // hitching rails and barrels along the street
    for (const x of [-50, -14, 22, 58]) { const y = gy(ox + x, 6.6); b.add(B(ox + x - 1.6, y + 0.95, 6.55, ox + x + 1.6, y + 1.05, 6.65), wood); for (const dx of [-1.5, 1.5]) b.add(B(ox + x + dx - 0.06, y - 0.1, 6.54, ox + x + dx + 0.06, y + 1.0, 6.66), wood); }
    for (const x of [-30, 40]) for (let k = 0; k < 2; k++) b.add(new THREE.CylinderGeometry(0.32, 0.36, 0.95, 12).translate(ox + x + k * 0.75, gy(ox + x, 7.4) + 0.47, 7.4), M("ldBarrel", "#6a4a30"));
    // Waltz's adobe by the river: small, white-washed, a ramada on the river side
    adobe(b, G, ox + WALTZ_HOUSE[0], WALTZ_HOUSE[2], 7, 5.5, 3.0, whiteM, wood, true, gy, 91);
    // a few more adobes off toward the river (screen left)
    for (const [x, z, w] of [[110, 20, 8], [190, 18, 9], [230, 30, 7]] as [number, number, number][]) adobe(b, G, ox + x, z, w, 6, 3.2, wall, wood, false, gy, x);
    b.build(G, true); }
  // ---- the Salt River: its normal water in the channel, and the 1891 flood (brown, high, over the street) ----
  const river = waterMat("#5a5040", "#8a7a5a", "#c8c0b0", "ldRiver"); river.U.uAmp.value = 0.25;
  { const g = new THREE.PlaneGeometry(1400, 36, 280, 12); g.rotateX(-Math.PI / 2); g.translate(ox, RIVER_Y, RIVER_Z); const w = new THREE.Mesh(g, river.mat); w.receiveShadow = true; G.add(w); }
  const floodWater = waterMat("#6a4422", "#a8763e", "#8a6a44", "ldFlood"); floodWater.U.uAmp.value = 1.3;
  { const g = new THREE.PlaneGeometry(1400, 260, 280, 60); g.rotateX(-Math.PI / 2); g.translate(ox, FLOOD_Y, 70); const w = new THREE.Mesh(g, floodWater.mat); w.receiveShadow = true; flood.add(w);
    // debris riding the flood: planks and brush
    const deb: Fol = []; for (let i = 0; i < 120; i++) { const x = -300 + rr(i + 100) * 600, z = 4 + rr(i + 200) * 90; deb.push({ g: (i % 3 ? B(-0.8, 0, -0.1, 0.8, 0.12, 0.1) : bushGeo(0.5, i, 3)).clone(), m: M4(ox + x, FLOOD_Y + 0.05, z, rr(i) * 6), tint: 0.8 + 0.3 * rr(i + 300) }); }
    mk(flood, deb, "ldDebris", "#6a5238"); }
  // ---- cottonwoods along the river and behind the street; desert plants beyond ----
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 160; i++) { const x = -600 + rr(i + 50000) * 1200, z = RIVER_Z - 22 + rr(i + 51000) * 70; if (Math.abs(z - RIVER_Z) < 12) continue; if (Math.abs(x - WALTZ_HOUSE[0]) < 9 && z < 34) continue; spots.push([ox + x, gy(ox + x, z), z, 0.8 + rr(i + 52000) * 0.6]); }
    for (let i = 0; i < 40; i++) { const x = -300 + rr(i + 53000) * 600, z = 26 + rr(i + 54000) * 10; spots.push([ox + x, gy(ox + x, z), z, 0.9 + rr(i + 55000) * 0.4]); }
    cottonwoods(G, spots, "town"); }
  scatter(G, "ldT", gy, ox - 650, ox + 650, 110, 560, { sag: 400, palo: 160, shrub: 1800, rock: 400 }, () => false);
  // ---- the Superstitions far on the horizon, and the skies ----
  const ranges: Record<string, THREE.Mesh> = {};
  for (const k of ["day", "storm", "dusk"] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2400, 600), new THREE.MeshBasicMaterial({ map: farRangeTex(k), transparent: true, fog: false, depthWrite: false })); m.rotation.y = Math.PI; m.position.set(ox - 300, 200, 1350); m.renderOrder = -4; m.layers.set(NOINK); G.add(m); ranges[k] = m; }
  const skies = { day: skyPl(G, "day", "#2a64b8", ox, 100, 1500, 1000, -80), storm: skyPl(G, "storm", "#3e4250", ox, 100, 1499, 1000, -80), dusk: skyPl(G, "dusk", "#1e2a66", ox, 100, 1498, 1000, -80) };
  noInk(G);
  return { group: G, ranges, flood, floodWater, river, skies, drift: (t) => { river.U.uTime.value = t; floodWater.U.uTime.value = t * 1.6; } };
}

// =====================================================================================================================
export type RoomKind = "sick" | "store" | "news" | "geo";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; board: THREE.MeshLambertMaterial; boardTex: Record<Page, THREE.Texture>; box: THREE.Group;
  lamp: THREE.PointLight; win: THREE.PointLight; flame: { f: THREE.Mesh; h: THREE.Sprite }; dust: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { sick: new THREE.Group(), store: new THREE.Group(), news: new THREE.Group(), geo: new THREE.Group() } as Record<RoomKind, THREE.Group>; for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("ldRmFloor", () => ({ map: planksHD(), color: "#7a6048" })), wood = lam("ldRmWood", () => ({ map: planksHD(), color: "#6a4a30" })), dark = lam("ldRmDark", () => ({ map: planksHD(), color: "#3a2a20" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, fl: THREE.Material = floorM) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), fl); bb.add(B(ox - w, h, z0, ox + w, h + 0.1, z1), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM);
    // vigas across the ceiling
    for (let x = -w + 0.5; x < w; x += 0.9) bb.add(new THREE.CylinderGeometry(0.09, 0.09, z1 - z0, 8).rotateX(Math.PI / 2).translate(ox + x, h - 0.1, (z0 + z1) / 2), dark); };
  const boardTx = { chronicle: boardTex("chronicle"), map: boardTex("map"), volcano: boardTex("volcano"), news: boardTex("news") } as Record<Page, THREE.Texture>;
  const board = new THREE.MeshLambertMaterial({ map: boardTx.chronicle });
  const plaster = lam("ldRmPlaster", () => ({ map: adobeTex("ldPlasterT", "#e0d0b4") })), earth = lam("ldRmEarth", () => ({ map: dirtTex("ldRmEarthT", "#8a6a4e") }));
  // ---- the sickroom: white-washed adobe, an iron bed, the candle box under it, a lamp on a little table, a dark window ----
  const box = oreBox();
  { const S = dress.sick, sb = new Batch(); walls(sb, plaster, M("ldCeilS", "#d8c8a8"), earth);
    const [bx, , bz] = BED, frame = M("ldBedIron", "#3a3634");
    sb.add(B(ox + bx - 1.0, 0.42, bz - 0.5, ox + bx + 1.0, 0.56, bz + 0.5), M("ldMattress", "#d8ceb8")); sb.add(B(ox + bx - 0.98, 0.56, bz - 0.48, ox + bx + 0.6, 0.66, bz + 0.48), M("ldBlanket", "#8a3a2a"));
    sb.add(B(ox + bx + 0.62, 0.56, bz - 0.36, ox + bx + 0.96, 0.7, bz + 0.36), M("ldPillow", "#f2ecdc"));
    for (const sx of [-1, 1]) { sb.add(B(ox + bx + sx * 1.02 - 0.03, 0, bz - 0.52, ox + bx + sx * 1.02 + 0.03, sx > 0 ? 1.15 : 0.85, bz - 0.46), frame); sb.add(B(ox + bx + sx * 1.02 - 0.03, 0, bz + 0.46, ox + bx + sx * 1.02 + 0.03, sx > 0 ? 1.15 : 0.85, bz + 0.52), frame);
      sb.add(B(ox + bx + sx * 1.02 - 0.03, sx > 0 ? 1.08 : 0.78, bz - 0.5, ox + bx + sx * 1.02 + 0.03, sx > 0 ? 1.15 : 0.85, bz + 0.5), frame); sb.add(B(ox + bx + sx * 1.02 - 0.03, 0.38, bz - 0.5, ox + bx + sx * 1.02 + 0.03, 0.44, bz + 0.5), frame); }
    for (const sz of [-1, 1]) sb.add(B(ox + bx - 1.0, 0.38, bz + sz * 0.5 - 0.03, ox + bx + 1.0, 0.44, bz + sz * 0.5 + 0.03), frame);
    box.position.set(ox + bx - 0.15, 0, bz - 0.05); G.add(box);
    // the table and the lamp
    sb.add(B(ox + bx + 1.3, 0.7, bz - 0.3, ox + bx + 1.9, 0.75, bz + 0.3), wood); for (const [dx, dz] of [[1.35, -0.25], [1.85, -0.25], [1.35, 0.25], [1.85, 0.25]]) sb.add(B(ox + bx + dx - 0.03, 0, bz + dz - 0.03, ox + bx + dx + 0.03, 0.7, bz + dz + 0.03), wood);
    sb.add(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12).translate(ox + bx + 1.6, 0.81, bz), M("ldLampBase", "#8a6a2a")); sb.add(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 12, 1, true).translate(ox + bx + 1.6, 0.98, bz), M("ldChimney", "#e8e4d8", { transparent: true, opacity: 0.6 }));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.09, 0.18) })); win.rotation.y = Math.PI; win.position.set(ox + 1.6, 1.7, z1 - 0.02); S.add(win); sb.add(B(ox + 1.15, 1.25, z1 - 0.1, ox + 2.05, 1.3, z1), dark);
    // a chair, a hat on a peg, a pick in the corner
    sb.add(B(ox + bx + 1.3, 0.45, bz - 1.2, ox + bx + 1.8, 0.5, bz - 0.7), wood); for (const [dx, dz] of [[1.33, -1.17], [1.77, -1.17], [1.33, -0.73], [1.77, -0.73]]) sb.add(B(ox + bx + dx - 0.025, 0, bz + dz - 0.025, ox + bx + dx + 0.025, 0.45, bz + dz + 0.025), wood); sb.add(B(ox + bx + 1.3, 0.5, bz - 0.74, ox + bx + 1.8, 1.0, bz - 0.7), wood);
    sb.add(rod(V(ox - 3.6, 0, z1 - 0.4), V(ox - 3.4, 1.1, z1 - 0.2), 0.025), wood); sb.add(B(ox - 3.72, 1.0, z1 - 0.34, ox - 3.28, 1.06, z1 - 0.06), M("ldPickHead", "#4a4440"));
    sb.build(S, true); }
  // ---- the store: adobe, a long counter with the maps on it, shelves of tins and jars, a bright doorway ----
  { const S = dress.store, sb = new Batch(); walls(sb, lam("ldRmAdobe", () => ({ map: adobeTex() })), M("ldCeilT", "#c8b090"));
    const [cx, , cz] = COUNTER; sb.add(B(ox + cx - 1.8, 0, cz - 0.35, ox + cx + 1.8, 0.95, cz + 0.35), wood); sb.add(B(ox + cx - 1.85, 0.95, cz - 0.4, ox + cx + 1.85, 1.0, cz + 0.4), dark);
    for (let k = 0; k < 3; k++) { const y = 1.2 + k * 0.5; sb.add(B(ox - 3.6, y, z1 - 0.4, ox + 3.6, y + 0.04, z1 - 0.02), wood); for (let i = 0; i < 16; i++) { const x = -3.4 + i * 0.44 + 0.1 * rr(i + k * 20), c = ["#a83a2a", "#3a6a8a", "#e8d8a8", "#5a7a3a", "#c89a3a"][(i + k) % 5]; sb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.24 + 0.08 * rr(i + k), 10).translate(ox + x, y + 0.16, z1 - 0.2), M("ldTin" + c, c)); } }
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.3) })); door.rotation.y = -Math.PI / 2; door.position.set(ox + w - 0.02, 1.1, 0.4); S.add(door);
    sb.build(S, true); }
  // ---- the newspaper office: board walls, a desk with paper and an inkstand, a type case, the wall board ----
  { const S = dress.news, sb = new Batch(), wallN = lam("ldNewsWall", () => ({ map: planksHD(), color: "#b8a888" })); walls(sb, wallN, M("ldCeilN", "#d8d0bc"));
    const [dx, , dz] = DESK; sb.add(B(ox + dx - 0.8, 0.74, dz - 0.4, ox + dx + 0.8, 0.8, dz + 0.4), wood); sb.add(B(ox + dx - 0.75, 0, dz - 0.35, ox + dx - 0.25, 0.74, dz + 0.35), wood); sb.add(B(ox + dx + 0.72, 0, dz - 0.35, ox + dx + 0.78, 0.74, dz + 0.35), wood);
    // a modesty panel across the front (it hides the seated writer's legs) and his chair behind the desk (Daniel, Dec 1: the
    // writer sat on nothing, sunk to the mouth behind the desk, one leg dangling between the pedestals)
    sb.add(B(ox + dx - 0.25, 0.22, dz - 0.37, ox + dx + 0.74, 0.74, dz - 0.33), wood);
    sb.add(B(ox + dx - 0.26, 0.46, dz + 0.4, ox + dx + 0.26, 0.51, dz + 0.9), wood); for (const [cx, cz] of [[-0.23, 0.43], [0.23, 0.43], [-0.23, 0.87], [0.23, 0.87]]) sb.add(B(ox + dx + cx - 0.025, 0, dz + cz - 0.025, ox + dx + cx + 0.025, 0.46, dz + cz + 0.025), wood);
    sb.add(B(ox + dx - 0.26, 0.51, dz + 0.87, ox + dx + 0.26, 1.08, dz + 0.92), wood);
    sb.add(B(ox + dx - 0.2, 0.8, dz - 0.25, ox + dx + 0.3, 0.81, dz + 0.1), M("ldPaperM", "#f2ecdc")); sb.add(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 10).translate(ox + dx + 0.5, 0.84, dz), M("ldInk", "#1e1a22"));
    sb.add(B(ox - 3.6, 0, z1 - 0.6, ox - 2.4, 1.3, z1 - 0.05), dark);
    sb.add(B(ox + MAP.x - MAP.w / 2 - 0.08, MAP.y - MAP.h / 2 - 0.08, z1 - 0.1, ox + MAP.x + MAP.w / 2 + 0.08, MAP.y + MAP.h / 2 + 0.08, z1 - 0.03), dark);
    sb.build(S, true); }
  // ---- the geologist's office (today): white walls, the wall board, a table with rock samples and a hammer, a window ----
  { const S = dress.geo, sb = new Batch(); walls(sb, M("ldGeoWall", "#eae6dc"), M("ldCeilG", "#f4f2ec"), lam("ldGeoFloor", () => ({ map: planksHD(), color: "#a89478" })));
    sb.add(B(ox + MAP.x - MAP.w / 2 - 0.08, MAP.y - MAP.h / 2 - 0.08, z1 - 0.1, ox + MAP.x + MAP.w / 2 + 0.08, MAP.y + MAP.h / 2 + 0.08, z1 - 0.03), M("ldGeoFrame", "#3a3a3e"));
    sb.add(B(ox + 1.0, 0.74, 1.4, ox + 2.6, 0.8, 2.2), M("ldGeoTable", "#c8b89a")); for (const [x, z] of [[1.05, 1.45], [2.55, 1.45], [1.05, 2.15], [2.55, 2.15]]) sb.add(B(ox + x - 0.03, 0, z - 0.03, ox + x + 0.03, 0.74, z + 0.03), M("ldGeoLeg", "#3a3a3e"));
    const rk: Fol = []; for (let k = 0; k < 6; k++) rk.push({ g: rockGeo(0.07 + 0.03 * rr(k), k + 700, 0, 0.8), m: M4(ox + 1.3 + k * 0.22, 0.84, 1.8 + 0.12 * rr(k + 1), k), tint: 0.9 + 0.2 * rr(k + 2) });
    const rm = new THREE.Mesh(mergeFacets(rk), lam("ldSample", () => ({ map: tuffTex(), vertexColors: true, flatShading: true }))); shadowAll(rm); S.add(rm);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.42, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + 2.6, 1.75, z1 - 0.02); S.add(wn);
    sb.build(S, true); }
  // the board hangs in the news office and the geologist's office
  for (const k of ["news", "geo"] as RoomKind[]) { const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), board); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.11); dress[k].add(mp); }
  const lamp = new THREE.PointLight("#ffd8a0", 0, 9, 1.3); lamp.position.set(ox + BED[0] + 1.6, 1.15, BED[2]); G.add(lamp);
  const fl = flame(dress.sick, V(ox + BED[0] + 1.6, 0.98, BED[2]), 0.03);
  const win = new THREE.PointLight("#fff4e0", 0, 14, 1.2); win.position.set(ox, 2.3, z1 - 1.2); G.add(win);
  const dust = dustMotes(V(ox, 1.5, 0), V(7, 2.4, 7), 160, new THREE.Color(1, 0.92, 0.75), 0.03, 0.4); G.add(dust.points);
  noInk(G);
  return { group: G, dress, board, boardTex: boardTx, box, lamp, win, flame: fl, dust, drift: (t) => dust.drift(t) };
}

// =====================================================================================================================
export type CanyonSet = { group: THREE.Group; camp: THREE.Group; skies: Record<"day" | "today", THREE.Mesh>; drift: (t: number) => void };
export function buildCanyon(): CanyonSet {
  const G = new THREE.Group(), ox = SET.canyon[0], camp = new THREE.Group(); G.add(camp);
  const gy = (x: number, z: number) => canyonY(x - ox, z);
  { const g = sheet(ox - 600, ox + 600, -300, 700, 300, 250, gy, 8); tintTerrain(g, (x, y, z, ny) => { const k = 0.88 + 0.14 * rr(Math.floor((x - ox) / 7) + Math.floor(z / 7) * 11) + 0.08 * Math.min(1, y / 80) - 0.15 * Math.max(0, 0.7 - ny); return [k, k * 0.97, k * 0.93]; });
    const m = new THREE.Mesh(g, lam("ldCanyonM", () => ({ map: tuffTex(), vertexColors: true, flatShading: true }))); m.receiveShadow = true; G.add(m); }
  // Weaver's Needle: a tall twin-topped spire on its rubble mound, columns of dark rock
  { const [nx, , nz] = NEEDLE, base = gy(ox + nx, nz), parts: Fol = [], I = new THREE.Matrix4();
    for (let k = 0; k < 14; k++) { const a = k * 0.45, r0 = 16 - k * 0.9, hh = NEEDLE_H * (0.35 + 0.65 * rr(k + 5)) * (k < 7 ? 1 : 0.82), dx = Math.cos(a) * (6 - k * 0.2) + (k >= 7 ? -9 : 4), dz = Math.sin(a) * 4;
      const full = hh + base, c = new THREE.CylinderGeometry(r0 * 0.45, r0 * 1.15, full, 8, 12); const p = c.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i), j = 1 + 0.22 * (rr(Math.round(y * 3) * 7 + Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 9) + k * 101) - 0.5); p.setX(i, p.getX(i) * j * (1 + 0.12 * Math.sin(y * 0.2 + k))); p.setZ(i, p.getZ(i) * j * (1 + 0.12 * Math.cos(y * 0.17 + k))); }
      parts.push({ g: c.translate(ox + nx + dx, full / 2 - 2, nz + dz), m: I, tint: 0.8 + 0.25 * rr(k + 9) }); }
    const m = new THREE.Mesh(mergeFacets(parts), lam("ldNeedleM", () => ({ vertexColors: true, flatShading: true, color: "#8c7462" }))); shadowAll(m); G.add(m); }
  scatter(G, "ldC", gy, ox - 300, ox + 300, -200, 420, { sag: 500, palo: 220, shrub: 2200, rock: 1600 }, (x, z, r) => Math.hypot(x - ox - CAMP[0], z - CAMP[2]) < 14 + r || (Math.abs(x - ox) < 6 + r && z < 30 && z > -60), 70);
  // Ruth's camp (1931): a small tent, a fire ring, a pack and a bedroll
  { const [cx, , cz] = CAMP, y0 = gy(ox + cx, cz), cb = new Batch(), canvas = M("ldCampCanvas", "#d8ceb0");
    const sh = new THREE.Shape([new THREE.Vector2(-1.2, 0), new THREE.Vector2(0, 1.5), new THREE.Vector2(1.2, 0)]), tg = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false }); tg.translate(ox + cx + 3, y0, cz); cb.add(tg, canvas);
    const door = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0, 0.9), new THREE.Vector2(0.5, 0)])), M("ldCampDoor", "#3a3226")); door.rotation.y = Math.PI; door.position.set(ox + cx + 3, y0 + 0.01, cz - 0.01); camp.add(door);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; cb.add(rockGeo(0.2, k + 300, 0, 0.6).translate(ox + cx + Math.cos(a) * 0.6, y0 + 0.08, cz - 2 + Math.sin(a) * 0.6), M("ldFireRock", "#6a5a4c")); }
    cb.add(B(ox + cx + 1.4, y0, cz - 0.6, ox + cx + 1.9, y0 + 0.6, cz - 0.3), M("ldPack", "#6a5a3a")); cb.add(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 12).rotateZ(Math.PI / 2).translate(ox + cx + 4.5, y0 + 0.2, cz - 0.8), M("ldBedroll", "#5a3a2a"));
    cb.build(camp, true); }
  const skies = { day: skyPl(G, "canyon", "#2a64b8", ox, 100, 1300, 1000, -80), today: skyPl(G, "today", "#306cc0", ox, 100, 1299, 1000, -80) };
  noInk(G);
  return { group: G, camp, skies, drift: () => {} };
}
void FLOOD_Y; void boardTex;
