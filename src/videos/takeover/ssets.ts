// The takeover city (place.ts says where): six places in a row, towers behind them, the two AI screens and the scoreboard
// on posts, and the subway platform underground. Every post reaches the ground, the sky is closed, no logo anywhere.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, bushGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { FZ, DEPTH, PAVE_Z, ROAD, BLD, PLACES, Place, SCR, BRD, TUN } from "./place";
import { signTex, paveTex, roadTex, lawnTex, wallTex, skyTex as sky1, rep } from "../hunger/spaint";
import { skyTex as sky2 } from "../truce/spaint";
import { tileTex, towerTex, SkyKind } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const underground = (x: number) => x > 200;
export const landY = (x: number, z: number) => -0.04 + 0 * (x + z);
const PX = 96;
/** the ground under a standing figure: platform, pavement, road or grass */
export const groundY = (x: number, z: number) => (underground(x) ? (z >= 4 ? TUN.y : TUN.y - 1.2) : z >= PAVE_Z && z <= FZ + 0.5 && Math.abs(x) <= PX ? 0 : Math.abs(z) < ROAD ? -0.1 : landY(x, z));
const face = (G: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };
const pic = (tex: THREE.Texture) => new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color(0.28, 0.28, 0.28), emissiveMap: tex });
const sky = (G: THREE.Object3D, tex: THREE.Texture, top: string, r: number) => {
  const tx = tex.clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(0, 340, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = 449.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
const prism = (pts: [number, number][], depth: number) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), { depth, bevelEnabled: false });

const LOOKS: Record<Place, { wall: string; trim: string; bg: string; wins: [number, number][]; sy: number }> = {
  subway: { wall: "#59636e", trim: "#cfd6da", bg: "#1f5f8a", wins: [], sy: 3.35 },
  hospital: { wall: "#f1eee8", trim: "#c9d4dc", bg: "#c22a2c", wins: [[-3.7, 2], [3.7, 2], [-3.7, 5.3], [-1.3, 5.3], [1.3, 5.3], [3.7, 5.3]], sy: 3.45 },
  school: { wall: "#e3b647", trim: "#f6f0dc", bg: "#2f4d7a", wins: [[-3.9, 2], [-2, 2], [2, 2], [3.9, 2]], sy: 3.45 },
  mall: { wall: "#d9c8b8", trim: "#7a3f8a", bg: "#7a3f8a", wins: [], sy: 4.85 },
  church: { wall: "#f4f1e8", trim: "#b8b09c", bg: "#5a4634", wins: [[-2.6, 2.1], [2.6, 2.1]], sy: 3.45 },
  farm: { wall: "#b23a30", trim: "#f6f0e0", bg: "#7a241e", wins: [], sy: 3.85 },
};

export type CitySet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; turf: (x: number, z: number) => number | null;
  rogue: THREE.MeshLambertMaterial; lead: THREE.MeshLambertMaterial; board: THREE.MeshLambertMaterial; glass: THREE.MeshBasicMaterial; lamps: THREE.MeshBasicMaterial };

export function buildCity(): CitySet {
  const G = new THREE.Group(), b = new Batch();
  { const m = new THREE.Mesh(sheet(-700, 700, -420, 420, 40, 24, landY, 7), lam("tkLawn", () => ({ map: rep(lawnTex(), 1, 1) }))); m.receiveShadow = true; G.add(m);
    b.add(B(-700, -0.6, -ROAD, 700, -0.02, ROAD, 8), lam("tkRoad", () => ({ map: roadTex() })));
    b.add(B(-PX, -0.6, PAVE_Z, PX, 0, FZ + DEPTH + 0.6, 2.4), lam("tkPave", () => ({ map: paveTex() })));
    b.add(B(-PX, -0.6, PAVE_Z - 0.18, PX, 0.01, PAVE_Z), M("tkCurb", "#a8a296")); }
  const glass = new THREE.MeshBasicMaterial({ color: "#2a3648" }), door = M("tkDoor", "#3b2c22"), dark = new THREE.MeshBasicMaterial({ color: "#0d0f16" });
  for (const d of PLACES) {
    const { x, w, h } = BLD[d], L = LOOKS[d], x0 = x - w / 2, x1 = x + w / 2, trim = M("tkTrim_" + d, L.trim);
    if (d !== "subway") { b.add(B(x0, 0, FZ, x1, h, FZ + DEPTH, 2), lam("tkWall_" + d, () => ({ map: wallTex(L.wall) }))); b.add(B(x0 - 0.05, 0, FZ - 0.08, x1 + 0.05, 0.3, FZ), M("tkFoot", "#6f6a66")); }
    if (d !== "church" && d !== "farm") b.add(B(x0 - 0.15, h, FZ - 0.15, x1 + 0.15, h + 0.35, FZ + DEPTH + 0.15), trim);
    for (const [wx, wy] of L.wins) { b.add(B(x + wx - 0.75, wy - 0.72, FZ - 0.05, x + wx + 0.75, wy + 0.72, FZ), trim); face(G, 1.3, 1.24, x + wx, wy, FZ - 0.07, glass); }
    const sw = d === "mall" ? 5.6 : 4.2, sh = d === "mall" ? 1.2 : 0.86; b.add(B(x - sw / 2 - 0.1, L.sy - sh / 2 - 0.1, FZ - 0.12, x + sw / 2 + 0.1, L.sy + sh / 2 + 0.1, FZ), trim); face(G, sw, sh, x, L.sy, FZ - 0.14, pic(signTex(d.toUpperCase(), L.bg, "#ffffff")));
    if (d === "hospital" || d === "school" || d === "church") { b.add(B(x - 1.05, 0, FZ - 0.06, x + 1.05, 2.6, FZ), trim); for (const s of [-1, 1]) b.add(B(x + s * 0.47 - 0.42, 0, FZ - 0.12, x + s * 0.47 + 0.42, 2.42, FZ), door); }
  }
  // the hospital's red cross on the roof line
  { const { x, h } = BLD.hospital, red = M("tkRed", "#d2262a"); b.add(B(x - 1.1, h + 0.35, FZ - 0.05, x + 1.1, h + 2.55, FZ + 0.25), M("tkWhite", "#fbfaf6")); b.add(B(x - 0.26, h + 0.62, FZ - 0.1, x + 0.26, h + 2.28, FZ - 0.05), red); b.add(B(x - 0.83, h + 1.19, FZ - 0.1, x + 0.83, h + 1.71, FZ - 0.05), red); }
  // the school's bell cupola
  { const { x, h } = BLD.school; b.add(B(x - 0.9, h + 0.35, FZ + 0.4, x + 0.9, h + 1.8, FZ + 2.2), M("tkCup", "#f6f0dc")); b.add(new THREE.ConeGeometry(1.55, 1.3, 4).rotateY(Math.PI / 4).translate(x, h + 2.45, FZ + 1.3), M("tkCupRoof", "#2f4d7a")); b.add(new THREE.SphereGeometry(0.3, 12, 10).translate(x, h + 1.15, FZ + 0.36), M("tkBell", "#c9a23a")); }
  // the mall: a glass front under a striped awning
  { const { x, w } = BLD.mall, fr = M("tkMallFrame", "#5a5664"); b.add(B(x - w / 2 + 0.8, 0, FZ - 0.08, x + w / 2 - 0.8, 3.3, FZ), fr); for (let k = 0; k < 8; k++) face(G, 1.72, 2.9, x - w / 2 + 1.78 + k * 1.92, 1.65, FZ - 0.1, glass);
    for (let k = 0; k < 20; k++) { const g = B(-0.385, 0, -1.3, 0.385, 0.07, 0); g.rotateX(-0.36); g.translate(x - w / 2 + 0.85 + k * 0.805, 3.72, FZ - 0.05); b.add(g, M(k % 2 ? "tkAwnA" : "tkAwnB", k % 2 ? "#7a3f8a" : "#f6f0e0")); }
  }
  // the church: a gable, a bell tower and spire
  { const { x, w, h } = BLD.church, wall = lam("tkWall_church", () => ({})), roof = M("tkChRoof", "#5b5f6e"); void wall; b.add(prism([[-w / 2, 0], [0, 3.4], [w / 2, 0]], DEPTH).translate(x, h, FZ), M("tkChGable", "#eeeade"));
    for (const s of [-1, 1]) { const g = B(0, 0, -0.25, Math.hypot(w / 2 + 0.3, 3.65), 0.22, DEPTH + 0.2); g.rotateZ(Math.atan2(3.4, w / 2)); g.translate(-w / 2 - 0.3, h - 0.25, FZ); if (s > 0) { g.scale(-1, 1, 1); const ix = g.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, a); } else { for (const n of Object.keys(g.attributes)) { const at = g.attributes[n], c = at.itemSize, arr = at.array as Float32Array; for (let i = 0; i < at.count; i += 3) for (let q = 0; q < c; q++) { const u = arr[i * c + q]; arr[i * c + q] = arr[(i + 2) * c + q]; arr[(i + 2) * c + q] = u; } } } g.computeVertexNormals(); } g.translate(x, 0, 0); b.add(g, roof); }
    b.add(B(x - 1.1, h + 1.6, FZ - 0.2, x + 1.1, h + 5.4, FZ + 2.0, 2), M("tkChGable", "#eeeade")); b.add(new THREE.ConeGeometry(1.9, 4.2, 4).rotateY(Math.PI / 4).translate(x, h + 7.5, FZ + 0.9), roof); face(G, 1.0, 1.6, x, h + 3.7, FZ - 0.22, dark); b.add(new THREE.SphereGeometry(0.34, 12, 10).translate(x, h + 3.6, FZ - 0.24), M("tkBell", "#c9a23a")); }
  // the farm: a red barn with a gambrel roof and white-crossed doors, a silo beside it
  { const { x, w, h } = BLD.farm, tr = M("tkTrim_farm", "#f6f0e0"), hw = w / 2; b.add(prism([[-hw, 0], [-hw * 0.62, 2.6], [0, 4.0], [hw * 0.62, 2.6], [hw, 0]], DEPTH).translate(x, h, FZ), M("tkBarn", "#a83429"));
    const pts: [number, number][] = [[-hw - 0.2, -0.2], [-hw * 0.62, 2.7], [0, 4.15], [hw * 0.62, 2.7], [hw + 0.2, -0.2]]; for (let i = 0; i < 4; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], g = B(-0.1, 0, -0.3, Math.hypot(bx - ax, by - ay) + 0.1, 0.22, DEPTH + 0.2); g.rotateZ(Math.atan2(by - ay, bx - ax)); g.translate(x + ax, h + ay, FZ); b.add(g, M("tkBarnRoof", "#4a4650")); }
    b.add(B(x - 1.9, 0, FZ - 0.08, x + 1.9, 3.25, FZ), tr); for (const s of [-1, 1]) { b.add(B(x + s * 0.92 - 0.8, 0.1, FZ - 0.12, x + s * 0.92 + 0.8, 3.1, FZ), M("tkBarnDoor", "#8a2a22")); const g = B(-1.62, -0.09, -0.02, 1.62, 0.09, 0.02); g.rotateZ(s * 1.09); g.translate(x + s * 0.92, 1.6, FZ - 0.15); b.add(g, tr); }
    b.add(new THREE.CylinderGeometry(1.7, 1.7, 9.4, 24).translate(x + hw + 2.3, 4.7, FZ + 3.2), M("tkSilo", "#c9ccd0")); b.add(new THREE.SphereGeometry(1.72, 24, 12, 0, 6.3, 0, 1.6).translate(x + hw + 2.3, 9.4, FZ + 3.2), M("tkSiloTop", "#8d949c")); }
  // the subway entrance: a canopy over a dark stairway
  { const { x, w, h } = BLD.subway, wl = lam("tkWall_subway", () => ({ map: wallTex(LOOKS.subway.wall) })); for (const s of [-1, 1]) b.add(B(x + s * (w / 2) - (s > 0 ? 1.4 : 0), 0, FZ, x + s * (w / 2) + (s > 0 ? 0 : 1.4), h, FZ + DEPTH, 2), wl); b.add(B(x - w / 2, 2.7, FZ, x + w / 2, h, FZ + DEPTH, 2), wl); b.add(B(x - w / 2, 0, FZ + 3.2, x + w / 2, h, FZ + DEPTH), M("tkBlack", "#0d0f16"));
    face(G, w - 2.9, 2.7, x, 1.35, FZ + 0.5, dark); for (let k = 0; k < 3; k++) b.add(B(x - 2.05, 0, FZ + 0.1 + 0.1 * k, x + 2.05, 0.05 + 0.02 * k, FZ + 0.4), M("tkStep", "#8d949c")); for (const s of [-0.9, 0.9]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8).translate(x + s, 0.55, FZ - 0.05), M("tkRail", "#d8b04a")); }
  // the two screens on their posts; the scoreboard on its posts
  const rogue = pic(signTex("A", "#000", "#fff")), lead = pic(signTex("A", "#000", "#fff")), board = pic(signTex("A", "#000", "#fff"));
  for (const m of [rogue, lead, board]) { m.emissive = new THREE.Color(0.35, 0.35, 0.35); m.emissiveMap = m.map; }
  { const { x, z, w, h, yRogue, yLead } = SCR, post = M("tkPost", "#3c4048"), back = M("tkScrBack", "#16121a"); for (const s of [-1, 1]) b.add(B(x + s * (w / 2 - 0.4) - 0.14, -0.4, z + 0.12, x + s * (w / 2 - 0.4) + 0.14, yRogue + h / 2, z + 0.4), post);
    for (const [y, m] of [[yRogue, rogue], [yLead, lead]] as [number, THREE.Material][]) { b.add(B(x - w / 2 - 0.1, y - h / 2 - 0.08, z, x + w / 2 + 0.1, y + h / 2 + 0.08, z + 0.2), back); face(G, w, h, x, y, z - 0.02, m); }
    const r = BRD; for (const s of [-1, 1]) b.add(B(r.x + s * (r.w / 2 - 0.4) - 0.14, -0.4, r.z + 0.12, r.x + s * (r.w / 2 - 0.4) + 0.14, r.y + r.h / 2, r.z + 0.4), post); b.add(B(r.x - r.w / 2 - 0.12, r.y - r.h / 2 - 0.12, r.z, r.x + r.w / 2 + 0.12, r.y + r.h / 2 + 0.12, r.z + 0.2), back); face(G, r.w, r.h, r.x, r.y, r.z - 0.02, board); }
  // the city's towers behind the street, and far across the grass
  { const tm = lam("tkTower", () => ({ map: rep(towerTex(), 1, 1) })); for (let i = 0; i < 90; i++) { const front = i % 6 === 0, x = -260 + rr(i + 3) * 520, z = front ? -150 - rr(i + 5) * 120 : 36 + Math.pow(rr(i + 5), 0.8) * 130, w = 9 + rr(i + 7) * 9, h = 12 + rr(i + 9) * 34; b.add(B(x, -1, z, x + w, h, z + w, 14), tm); b.add(B(x - 0.3, h, z - 0.3, x + w + 0.3, h + 0.5, z + w + 0.3), M("tkTowerTop", "#5c6472")); } }
  { const bush: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = []; for (let i = 0; i < 240; i++) { const x = -260 + rr(i + 50) * 520, z = i % 3 ? 24 + rr(i + 60) * 14 : -46 - rr(i + 60) * 80, s = 0.6 + rr(i + 70) * 1.1; bush.push({ g: bushGeo(s, i + 3, 4), m: M4(x, 0, z, i), tint: 0.8 + 0.3 * rr(i + 80) }); } const a = new THREE.Mesh(mergeFacets(bush), lam("tkBush", () => ({ color: "#5a8a44", vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); }
  // ---- the platform ----
  const lamps = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.42, 1.15) });
  { const { x, y, w, back, h } = TUN, x0 = x - w / 2, x1 = x + w / 2, u = new THREE.Group(), ub = new Batch(), conc = M("tkConc", "#8c8880");
    ub.add(B(x0, y - 1.4, 4, x1, y, back, 2.4), lam("tkPave", () => ({ map: paveTex() }))); ub.add(B(x0, y - 0.01, 4, x1, y + 0.015, 4.45), M("tkEdge", "#f0c02a")); ub.add(B(x0, y - 1.6, -7, x1, y - 1.2, 4), M("tkPit", "#4a4644")); for (const rz of [0.2, 1.7]) ub.add(B(x0, y - 1.2, rz, x1, y - 1.05, rz + 0.12), M("tkRailT", "#9aa0a8"));
    ub.add(B(x0, y, back, x1, y + h, back + 0.4, 3), lam("tkTile", () => ({ map: rep(tileTex(), 1, 1) }))); ub.add(boxGeo(V(x0, y + h, -7), V(x1, y + h + 0.4, back + 0.4), 0, true), conc); for (const s of [x0 - 0.4, x1]) ub.add(B(s, y - 1.6, -7, s + 0.4, y + h, back + 0.4), M("tkBlack", "#0d0f16"));
    for (const px of [-7.2, -2.6, 2.6, 7.2]) { ub.add(B(x + px - 0.24, y, 6.6, x + px + 0.24, y + h, 7.08), M("tkPillar", "#2f6f7a")); ub.add(B(x + px - 0.32, y, 6.52, x + px + 0.32, y + 0.25, 7.16), M("tkPillarF", "#24535c")); }
    ub.add(B(x - 1.3, y + 0.42, back - 0.95, x + 1.3, y + 0.52, back - 0.35), M("tkBench", "#8a6a48")); for (const s of [-1.1, 1.1]) ub.add(B(x + s - 0.06, y, back - 0.9, x + s + 0.06, y + 0.42, back - 0.4), M("tkBenchL", "#3c4048"));
    ub.build(u, true); u.traverse((o) => { o.castShadow = false; }); for (const lx of [-8, -4, 0, 4, 8]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.3), lamps); m.position.set(x + lx, y + h - 0.07, 9.6); u.add(m); }
    for (const sx of [0]) face(u, 3.2, 0.55, x + sx, y + 2.3, back - 0.03, pic(signTex("SUBWAY", "#1f5f8a", "#ffffff"))); G.add(u); }
  const skies = { day: sky(G, sky1("day"), "#3f7ccc", 900), dusk: sky(G, sky1("dusk"), "#4a4a80", 899), night: sky(G, sky2("night"), "#0c1430", 898) };
  b.build(G, true); noInk(G);
  const turf = (x: number, z: number) => (z < -ROAD - 0.3 || z > FZ + DEPTH + 1 ? (underground(x) ? null : landY(x, z) + 0.02) : null);
  return { group: G, skies, turf, rogue, lead, board, glass, lamps };
}
/** a drone: a dark shell, four arms with rotor discs, one glowing eye */
export function buildDrone(eye: THREE.Material, rotor: THREE.Material): THREE.Group {
  const g = new THREE.Group(), b = new Batch(), sh = M("tkDrone", "#2b2e38"), ar = M("tkDroneArm", "#4a4f5c");
  b.add(new THREE.SphereGeometry(0.34, 18, 12).scale(1.15, 0.62, 1.15), sh); b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.07, 20), M("tkDroneBand", "#d2262a"));
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = B(0, -0.035, -0.045, 0.74, 0.035, 0.045); a.rotateY(Math.atan2(-sz, sx)); b.add(a, ar); b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.17, 10).translate(sx * 0.53, 0.05, sz * 0.53), ar);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.012, 24), rotor); r.position.set(sx * 0.53, 0.15, sz * 0.53); g.add(r); b.add(B(sx * 0.32 - 0.025, -0.36, sz * 0.32 - 0.025, sx * 0.32 + 0.025, -0.1, sz * 0.32 + 0.025), ar); }
  b.build(g, true); g.traverse((o) => { o.receiveShadow = false; });
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), eye); e.position.set(0, -0.03, -0.31); e.scale.z = 0.6; g.add(e); g.traverse((o) => o.layers.set(NOINK)); return g;
}
void M4;
