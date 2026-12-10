// The showdown town (place.ts says where): one main street, ten departments in a row, the same in all eight runs.
// Built to the background rules and the production checklist: every post reaches the ground, nothing floats, far ground
// has texture, the sky is closed, trees keep clear of buildings, cameras and the cast, no flag and no logo anywhere.
// What changes with the story is switched per frame by the world: the pantry rack's boxes, the price board, each
// department's CLOSED board and windows, the town-hall banner, the welcome sign.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, bushGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { FZ, DEPTH, PAVE_Z, ROAD, BLD, DEPTS, DOOR, Dept, RACK, PRICE, JAIL, PUMPS, SIGN } from "./place";
import { signTex, priceTex, headTex, closedTex, mealTex, paveTex, roadTex, lawnTex, wallTex, skyTex, rep, SkyKind, snowTex, snowPaveTex, snowRoadTex } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** the land: flat where the town stands, low hills rising behind the buildings and far across the park */
export const landY = (x: number, z: number) => -0.04 + 13 * sstep(34, 170, z) * (0.75 + 0.25 * Math.sin(x * 0.021 + 1.3)) + 9 * sstep(-70, -240, z) * (0.8 + 0.2 * Math.sin(x * 0.017 + 0.4));
/** the ground under a standing figure: pavement, road or lawn */
export const groundY = (x: number, z: number) => (z >= PAVE_Z && z <= FZ + 0.5 && Math.abs(x) <= 50 ? 0 : Math.abs(z) < ROAD ? -0.1 : landY(x, z));
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };
/** a flat picture on a front wall, facing the camera side (-z) */
const face = (G: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };
const pic = (tex: THREE.Texture) => new THREE.MeshLambertMaterial({ map: tex });
const sky = (G: THREE.Object3D, kind: SkyKind, top: string, r: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(0, 450 - 110, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = 450 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

const LOOKS: Record<Dept, { wall: string; trim: string; sign: string; bg: string; fg: string; wins: number[] }> = {
  fire: { wall: "#c8463c", trim: "#f2ece0", sign: "FIRE DEPT", bg: "#7f1a18", fg: "#ffffff", wins: [] },
  library: { wall: "#cdbf9f", trim: "#8a7a5c", sign: "LIBRARY", bg: "#34503c", fg: "#ffffff", wins: [-2.75, 2.75] },
  school: { wall: "#e3b647", trim: "#f6f0dc", sign: "SCHOOL", bg: "#2f4d7a", fg: "#ffffff", wins: [-2.6, 2.6] },
  hospital: { wall: "#f1eee8", trim: "#c9d4dc", sign: "HOSPITAL", bg: "#d2262a", fg: "#ffffff", wins: [-2.6, 2.6] },
  police: { wall: "#49648f", trim: "#e8eaf0", sign: "POLICE", bg: "#1d2b4a", fg: "#ffffff", wins: [2.4] },
  market: { wall: "#5fa06a", trim: "#f6f0dc", sign: "SUPERMARKET", bg: "#1e7a46", fg: "#ffffff", wins: [2.4] },
  gas: { wall: "#e9e4d8", trim: "#d2262a", sign: "GAS STATION", bg: "#d2262a", fg: "#ffffff", wins: [-1.6] },
  hall: { wall: "#b9a58a", trim: "#f2ece0", sign: "TOWN HALL", bg: "#4a3a2a", fg: "#ffffff", wins: [-2.7, 2.7] },
  court: { wall: "#d8d2c4", trim: "#8a8478", sign: "COURTHOUSE", bg: "#2a2a30", fg: "#ffffff", wins: [-2.75, 2.75] },
  streets: { wall: "#8f9aa0", trim: "#f0c02a", sign: "STREETS DEPT", bg: "#3a3f44", fg: "#f0c02a", wins: [] },
};

export type TownSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; turf: (x: number, z: number) => number | null;
  /** the pantry's meal boxes (set .count), the price board's face, the town-hall banner, the welcome sign's face */
  rack: THREE.InstancedMesh; price: THREE.MeshLambertMaterial; banner: THREE.Mesh; welcome: THREE.MeshLambertMaterial;
  /** per department: what shows while it is open (lit windows) and once it has closed (dark windows, the CLOSED board) */
  open: Record<Dept, THREE.Group>; closed: Record<Dept, THREE.Group>;
  /** the blizzard: snow(on) swaps the ground to snow and shows the roof caps; drift[d] is the snowdrift that buries a
   *  snowed-in department's door */
  snow: (on: boolean) => void; drift: Record<Dept, THREE.Group> };

export function buildTown(): TownSet {
  const G = new THREE.Group(), b = new Batch(); let snowOn = false;
  const open = {} as Record<Dept, THREE.Group>, closed = {} as Record<Dept, THREE.Group>;
  // ---- the ground: lawn and hills, the road, the pavement (it runs on under the buildings) ----
  { const gm = lam("sdLawn", () => ({ map: rep(lawnTex(), 1, 1) }));
    const m = new THREE.Mesh(sheet(-700, 700, -420, 420, 160, 120, landY, 7), gm); m.receiveShadow = true; G.add(m);
    b.add(B(-700, -0.6, -ROAD, 700, -0.1, ROAD, 8), lam("sdRoad", () => ({ map: roadTex() })));
    b.add(B(-50, -0.6, PAVE_Z, 50, 0, FZ + DEPTH + 0.6, 2.4), lam("sdPave", () => ({ map: paveTex() })));
    b.add(B(-50, -0.6, PAVE_Z - 0.18, 50, 0.0, PAVE_Z), M("sdCurb", "#a8a296")); }
  // ---- the ten departments ----
  const glassLit = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.12, 0.74) }), glassDark = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.12, 0.16) });
  const doorM = M("sdDoor", "#3b2c22"), closedM = pic(closedTex()), plank = M("sdPlank", "#8a6a48");
  for (const d of DEPTS) {
    const { x, w, h } = BLD[d], L = LOOKS[d], x0 = x - w / 2, x1 = x + w / 2, wall = lam("sdWall_" + d, () => ({ map: wallTex(L.wall) })), trim = M("sdTrim_" + d, L.trim);
    b.add(B(x0, 0, FZ, x1, h, FZ + DEPTH, 2), wall);
    b.add(B(x0 - 0.15, h, FZ - 0.15, x1 + 0.15, h + 0.35, FZ + DEPTH + 0.15), trim);
    b.add(B(x0 - 0.05, 0, FZ - 0.08, x1 + 0.05, 0.3, FZ), M("sdFoot", "#6f6a66"));
    // the sign over the door, centred on it so a head-on shot of the agent reads it whole (the gas station's sits on its canopy)
    if (d !== "gas") { const sx = DOOR[d]; b.add(B(sx - 2.3, 2.84, FZ - 0.1, sx + 2.3, 3.76, FZ), trim); face(G, 4.4, 0.8, sx, 3.3, FZ - 0.12, pic(signTex(L.sign, L.bg, L.fg))); }
    // the door
    const dx = DOOR[d]; b.add(B(dx - 0.9, 0, FZ - 0.05, dx + 0.9, 2.45, FZ), trim); b.add(B(dx - 0.72, 0, FZ - 0.1, dx + 0.72, 2.3, FZ), doorM); // in front of the footing (flush faces flickered)
    // windows: a frame in the wall; lit glass while the department is open, dark glass once it has closed
    const og = new THREE.Group(), cg = new THREE.Group(); open[d] = og; closed[d] = cg; G.add(og, cg);
    for (const wx of L.wins) { const ww = d === "gas" ? 3.0 : 1.5; b.add(B(x + wx - ww / 2 - 0.1, 1.25, FZ - 0.05, x + wx + ww / 2 + 0.1, 2.75, FZ), trim);
      face(og, ww, 1.3, x + wx, 2.0, FZ - 0.06, glassLit); face(cg, ww, 1.3, x + wx, 2.0, FZ - 0.06, glassDark); }
    // closed: two planks and the CLOSED board across the door
    { const cb = new Batch(); for (const [y, t] of [[0.75, 0.1], [1.95, -0.08]] as [number, number][]) { const g = B(-1.05, -0.07, -0.03, 1.05, 0.07, 0.03); g.rotateZ(t); g.translate(dx, y, FZ - 0.12); cb.add(g, plank); } cb.build(cg, true);
      const cm = face(cg, 1.9, 0.6, dx, 1.38, FZ - 0.17, closedM); cm.rotation.z = 0.05; }
  }
  // ---- fire: the engine bay's red-and-white door ----
  { const { x } = BLD.fire; b.add(B(x - 0.4, 0, FZ - 0.06, x + 3.5, 3.5, FZ), M("sdBayFrame", "#f2ece0")); for (let k = 0; k < 6; k++) b.add(B(x - 0.25, 0.05 + k * 0.56, FZ - 0.1, x + 3.35, 0.05 + k * 0.56 + 0.5, FZ), M(k % 2 ? "sdBayW" : "sdBayR", k % 2 ? "#f6f2ea" : "#b3332c")); }
  // ---- streets and sanitation: a roller door, two cones on the pavement ----
  { const { x } = BLD.streets; b.add(B(x - 3.5, 0, FZ - 0.06, x + 0.4, 3.3, FZ), M("sdRollFrame", "#f0c02a")); for (let k = 0; k < 8; k++) b.add(B(x - 3.35, 0.05 + k * 0.39, FZ - 0.1, x + 0.25, 0.05 + k * 0.39 + 0.34, FZ), M("sdRoll" + (k % 2), k % 2 ? "#6c767c" : "#7d878d"));
    for (const cx of [x - 3.2, x - 2.4]) { b.add(new THREE.ConeGeometry(0.17, 0.55, 10).translate(cx, 0.3, FZ - 1.0), M("sdCone", "#f07a22")); b.add(B(cx - 0.2, 0, FZ - 1.2, cx + 0.2, 0.05, FZ - 0.8), M("sdConeFoot", "#2a2a2e")); } }
  // ---- library and courthouse: four columns under a beam; the courthouse carries a pediment ----
  for (const d of ["library", "court"] as Dept[]) { const { x, h } = BLD[d], stone = M("sdStone_" + d, d === "court" ? "#eeeae0" : "#e2d8c0");
    for (const cx of [-3.45, -1.45, 1.45, 3.45]) { b.add(new THREE.CylinderGeometry(0.2, 0.24, h - 1.9, 14).translate(x + cx, (h - 1.9) / 2 + 0.12, FZ - 0.75), stone); b.add(B(x + cx - 0.32, 0, FZ - 1.07, x + cx + 0.32, 0.14, FZ - 0.43), stone); }
    b.add(B(x - 3.9, h - 1.78, FZ - 1.1, x + 3.9, h - 1.5, FZ), stone);
    if (d === "court") { const sh = new THREE.Shape([new THREE.Vector2(-4.2, 0), new THREE.Vector2(0, 1.7), new THREE.Vector2(4.2, 0)]), pg = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: false }); pg.translate(x, h + 0.35, FZ - 0.5); b.add(pg, stone); } }
  // ---- school: a bell cupola ----
  { const { x, h } = BLD.school; b.add(B(x - 0.8, h + 0.35, FZ + 0.4, x + 0.8, h + 1.7, FZ + 2.0), M("sdCupola", "#f6f0dc")); b.add(new THREE.ConeGeometry(1.4, 1.2, 4).rotateY(Math.PI / 4).translate(x, h + 2.3, FZ + 1.2), M("sdCupolaRoof", "#2f4d7a"));
    b.add(new THREE.SphereGeometry(0.28, 12, 10).translate(x, h + 1.1, FZ + 0.36), M("sdBell", "#c9a23a")); }
  // ---- the channel's plate: a board on the supermarket's roof line (the building most shots look at), so the
  // channel is in the picture all through the video and no end card is needed ----
  { const { x, h } = BLD.market; b.add(B(x - 3.75, h + 0.35, FZ - 0.02, x + 3.75, h + 1.65, FZ + 0.25), M("sdPlateBack", "#16121a"));
    for (const px of [x - 3.2, x + 3.2]) b.add(B(px - 0.08, h, FZ + 0.25, px + 0.08, h + 1.2, FZ + 0.4), M("sdPlatePost", "#3c4048"));
    face(G, 7.1, 1.0, x, h + 1.0, FZ - 0.04, pic(signTex("AIRUNSEVERYTHING  \u2022  SUBSCRIBE", "#d2262a", "#ffffff"))); }
  // ---- hospital: a red cross on a white board above the roof line ----
  { const { x, h } = BLD.hospital; b.add(B(x - 0.95, h + 0.35, FZ - 0.05, x + 0.95, h + 2.25, FZ + 0.2), M("sdCrossBoard", "#fbfaf6")); const red = M("sdCross", "#d2262a");
    b.add(B(x - 0.22, h + 0.6, FZ - 0.1, x + 0.22, h + 2.0, FZ - 0.05), red); b.add(B(x - 0.7, h + 1.08, FZ - 0.1, x + 0.7, h + 1.52, FZ - 0.05), red); }
  // ---- police: the jail, a barred cage on the pavement ----
  {
    const { x, z, w, d, h } = JAIL, iron = M("sdIron", "#3c4048"), x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
    b.add(B(x0 - 0.08, 0, z0 - 0.08, x1 + 0.08, 0.08, z1 + 0.08), M("sdJailFloor", "#8a8478")); b.add(B(x0 - 0.1, h, z0 - 0.1, x1 + 0.1, h + 0.5, z1 + 0.1), iron);
    const bar = (bx: number, bz: number) => b.add(new THREE.CylinderGeometry(0.035, 0.035, h, 8).translate(bx, h / 2, bz), iron);
    for (let k = 0; k <= 10; k++) { const bx = x0 + (k * w) / 10; bar(bx, z0); bar(bx, z1); } for (let k = 1; k < 6; k++) { const bz = z0 + (k * d) / 6; bar(x0, bz); bar(x1, bz); }
    for (const y of [0.9, 1.75]) { b.add(B(x0, y - 0.03, z0 - 0.03, x1, y + 0.03, z0 + 0.03), iron); b.add(B(x0, y - 0.03, z1 - 0.03, x1, y + 0.03, z1 + 0.03), iron); }
    face(G, w - 0.1, 0.42, x, h + 0.25, z0 - 0.12, pic(headTex("JAIL", "#3c4048"))); }
  // ---- the supermarket: the TOWN PANTRY rack, the price board ----
  const { x0: rx0, y0: ry0, cols, rows, dx: rdx, dy: rdy } = RACK, rx1 = rx0 + cols * rdx, ry1 = ry0 + rows * rdy, wood = M("sdRackWood", "#6a4a30"), woodD = M("sdRackBack", "#3a2a1e");
  b.add(B(rx0 - 0.1, 0, FZ - 0.12, rx1 + 0.1, ry1 + 0.12, FZ), woodD);
  for (let r = 0; r <= rows; r++) b.add(B(rx0 - 0.06, ry0 + r * rdy - 0.035, FZ - 0.5, rx1 + 0.06, ry0 + r * rdy, FZ - 0.1), wood);
  for (const px of [rx0 - 0.12, rx1 + 0.02]) b.add(B(px, 0, FZ - 0.5, px + 0.1, ry1 + 0.12, FZ - 0.1), wood);
  b.add(B(rx0 - 0.12, ry1 + 0.12, FZ - 0.52, rx1 + 0.12, ry1 + 0.82, FZ - 0.4), woodD); face(G, rx1 - rx0 + 0.1, 0.6, (rx0 + rx1) / 2, ry1 + 0.47, FZ - 0.54, pic(headTex("TOWN PANTRY", "#1e7a46")));
  const mt = mealTex(), rack = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.2, 0.26), new THREE.MeshLambertMaterial({ map: mt }), cols * rows);
  for (let k = 0; k < cols * rows; k++) rack.setMatrixAt(k, M4(rx0 + ((k % cols) + 0.5) * rdx, ry0 + Math.floor(k / cols) * rdy + 0.1, RACK.z));
  rack.instanceMatrix.needsUpdate = true; rack.castShadow = false; rack.receiveShadow = true; rack.frustumCulled = false; G.add(rack);
  b.add(B(PRICE.x - PRICE.w / 2 - 0.12, PRICE.y - PRICE.h / 2 - 0.12, FZ - 0.06, PRICE.x + PRICE.w / 2 + 0.12, PRICE.y + PRICE.h / 2 + 0.12, FZ), woodD);
  const price = pic(priceTex(10)); face(G, PRICE.w, PRICE.h, PRICE.x, PRICE.y, PRICE.z, price);
  // ---- the gas station: a canopy on two posts with the sign on its edge, two pumps ----
  { const { x } = BLD.gas, white = M("sdCanopy", "#f4f0e6"), red = M("sdGasRed", "#d2262a");
    b.add(B(x - 3.6, 3.3, 7.3, x + 3.6, 4.0, FZ), white); b.add(B(x - 3.62, 3.3, 7.28, x + 3.62, 3.42, FZ), red);
    for (const px of [x - 3.3, x + 3.3]) b.add(new THREE.CylinderGeometry(0.11, 0.11, 3.3, 10).translate(px, 1.65, 7.7), white);
    face(G, 3.6, 0.6, 18.4, 3.68, 7.27, pic(signTex(LOOKS.gas.sign, LOOKS.gas.bg, LOOKS.gas.fg)));
    for (const px of PUMPS.xs) { b.add(B(px - 0.3, 0, PUMPS.z - 0.22, px + 0.3, 0.12, PUMPS.z + 0.22), M("sdPumpFoot", "#6f6a66")); b.add(B(px - 0.25, 0.12, PUMPS.z - 0.17, px + 0.25, 1.45, PUMPS.z + 0.17), red); b.add(B(px - 0.27, 1.45, PUMPS.z - 0.19, px + 0.27, 1.62, PUMPS.z + 0.19), white);
      b.add(B(px - 0.17, 0.95, PUMPS.z - 0.19, px + 0.17, 1.3, PUMPS.z - 0.17), M("sdPumpDial", "#1c1c22")); } }
  // ---- town hall: the clock tower; the banner that names whose town this is ----
  let banner: THREE.Mesh;
  { const { x, h } = BLD.hall, wall = lam("sdWall_hall", () => ({ map: wallTex(LOOKS.hall.wall) })), trim = M("sdTrim_hall", LOOKS.hall.trim);
    b.add(B(x - 1.4, h + 0.35, FZ, x + 1.4, h + 3.6, FZ + 2.8, 2), wall); b.add(B(x - 1.55, h + 3.6, FZ - 0.15, x + 1.55, h + 3.9, FZ + 2.95), trim);
    b.add(new THREE.ConeGeometry(2.1, 1.7, 4).rotateY(Math.PI / 4).translate(x, h + 4.75, FZ + 1.4), M("sdHallRoof", "#5a4634"));
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.95, 28), new THREE.MeshLambertMaterial({ color: "#fbf8ee" })); dial.rotation.y = Math.PI; dial.position.set(x, h + 2.2, FZ - 0.03); G.add(dial);
    b.add(B(x - 0.04, h + 2.2, FZ - 0.07, x + 0.04, h + 2.95, FZ - 0.04), M("sdHand", "#1c1c22")); { const g = B(-0.04, 0, -0.015, 0.04, 0.5, 0.015); g.rotateZ(-1.1); g.translate(x, h + 2.2, FZ - 0.06); b.add(g, M("sdHand", "#1c1c22")); }
    b.add(B(x - 3.3, 4.1, FZ - 0.07, x + 3.3, 5.4, FZ), trim); banner = face(G, 6.4, 1.12, x, 4.75, FZ - 0.09, pic(signTex("TOWN", "#888888", "#ffffff"))); }
  // ---- the welcome sign: two posts in the ground, a framed board ----
  const welcome = pic(priceTex(10));
  { const { x, z, y, w, h } = SIGN, post = M("sdSignPost", "#6a5038");
    for (const px of [x - w / 2 + 0.3, x + w / 2 - 0.3]) b.add(B(px - 0.1, landY(px, z) - 0.5, z + 0.02, px + 0.1, y + h / 2 + 0.2, z + 0.22), post);
    b.add(B(x - w / 2 - 0.1, y - h / 2 - 0.1, z - 0.04, x + w / 2 + 0.1, y + h / 2 + 0.1, z + 0.02), M("sdSignBack", "#3a2c1e")); face(G, w, h, x, y, z - 0.06, welcome); }
  // ---- trees and bushes: on the hills behind the row and far across the park (never near a building, a camera or the cast) ----
  { const fol: Fol = [], bark: Fol = [], bush: Fol = [];
    for (let i = 0; i < 700; i++) { const back = i % 3 !== 0, x = -420 + rr(i + 10) * 840, z = back ? 30 + Math.pow(rr(i + 20), 0.7) * 300 : -52 - rr(i + 20) * 260, s = 0.8 + rr(i + 30) * 0.8, [f, t] = pineGeo(10 * s, 2.5 * s, i + 3), y = landY(x, z) - 0.2;
      if (back && z < 36 && Math.abs(x) < 54) continue;
      fol.push({ g: f, m: M4(x, y, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y, z, i) }); }
    for (let i = 0; i < 500; i++) { const x = -400 + rr(i + 50) * 800, z = i % 2 ? 26 + rr(i + 60) * 220 : -46 - rr(i + 60) * 240, s = 0.6 + rr(i + 70) * 1.0; if (z > 0 && z < 30 && Math.abs(x) < 66) continue; bush.push({ g: bushGeo(s, i + 3, 4), m: M4(x, landY(x, z) - 0.1, z, i), tint: 0.8 + 0.4 * rr(i + 80) }); }
    facets(G, fol, "sdPine", "#36643a"); facets(G, bark, "sdBark", "#4a3c30"); facets(G, bush, "sdBush", "#5a9040"); }
  const skies = { day: sky(G, "day", "#3f7ccc", 900), storm: sky(G, "storm", "#3c4350", 899), dusk: sky(G, "dusk", "#4a4a80", 898), snow: sky(G, "snow", "#7f9cc0", 897), blizzard: sky(G, "blizzard", "#9aa2ac", 896) };
  b.build(G, true); noInk(G);
  // mown grass on the lawn (not on the road, the pavement or under the buildings)
  const turf = (x: number, z: number) => (snowOn ? null : z < -ROAD - 0.3 || z > FZ + DEPTH + 1 || (Math.abs(x) > 50.4 && Math.abs(z) > ROAD + 0.3) ? landY(x, z) + 0.02 : null);
  // ---- the blizzard's dressing (switched per frame): roof caps, a ridge of ploughed snow along the kerb, and one
  // drift per department that buries its door while it is snowed in. All of it sits on a surface: nothing floats.
  const SN = new THREE.Group(), sb = new Batch(), snowM = M("bzSnowCap", "#e8edf3"), drift = {} as Record<Dept, THREE.Group>;
  const mound = (x: number, y: number, z: number, rx: number, ry: number, rz: number, k = 0) => { const g = new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(rx, ry, rz); g.rotateY(rr(k + 3) * 0.5 - 0.25); g.translate(x, y, z); return g; };
  for (const d of DEPTS) { const { x, w, h } = BLD[d], x0 = x - w / 2, x1 = x + w / 2;
    // a slab of snow on the flat roof, rounded by low mounds along its front edge
    sb.add(B(x0 - 0.2, h + 0.35, FZ - 0.2, x1 + 0.2, h + 0.62, FZ + DEPTH + 0.2), snowM);
    for (let k = 0; k < 5; k++) sb.add(mound(x0 + (k + 0.5) * (w / 5), h + 0.6, FZ + 0.55, w / 9, 0.26 + 0.14 * rr(k + x), 0.8, k + x), snowM);
    // the sign's ledge
    if (d !== "gas") sb.add(mound(DOOR[d], 3.76, FZ - 0.06, 2.3, 0.16, 0.1), snowM);
    const dg = new THREE.Group(), db = new Batch(), dx = DOOR[d];
    db.add(mound(dx, 0, FZ - 0.05, 1.75, 2.05, 1.35, 1), snowM); db.add(mound(dx - 1.25, 0, FZ - 0.1, 1.2, 1.25, 1.1, 2), snowM); db.add(mound(dx + 1.3, 0, FZ - 0.1, 1.15, 1.05, 1.0, 3), snowM);
    db.build(dg, true); noInk(dg); dg.visible = false; drift[d] = dg; G.add(dg); }
  { const { x } = BLD.gas; sb.add(B(x - 3.7, 4.0, 7.2, x + 3.7, 4.24, FZ), snowM); for (const px of PUMPS.xs) sb.add(mound(px, 1.62, PUMPS.z, 0.3, 0.14, 0.22), snowM); }
  { const { x, z, w, h } = JAIL; sb.add(mound(x, h + 0.5, z, w / 2 + 0.1, 0.22, 0.95), snowM); }
  { const { x, z, y, w, h } = SIGN; sb.add(mound(x, y + h / 2 + 0.1, z, w / 2 + 0.1, 0.2, 0.14), snowM); }
  // the ploughed ridge between the road and the pavement (broken where each door's path meets the kerb)
  for (let k = 0; k < 66; k++) { const x = -49 + k * 1.5; if (DEPTS.some((d) => Math.abs(DOOR[d] - x) < 1.1)) continue; sb.add(mound(x, 0, PAVE_Z + 0.35, 1.0, 0.42 + 0.3 * rr(k + 5), 0.55, k), snowM); }
  sb.build(SN, true); noInk(SN); SN.visible = false; G.add(SN);
  const gLawn = lam("sdLawn", () => ({})), gRoad = lam("sdRoad", () => ({})), gPave = lam("sdPave", () => ({})), gPine = lam("sdPine", () => ({})), gBush = lam("sdBush", () => ({}));
  const tex = { lawn: [gLawn.map, rep(snowTex(), 1, 1)], road: [gRoad.map, snowRoadTex()], pave: [gPave.map, snowPaveTex()] } as const;
  for (const [o, t] of [tex.road, tex.pave]) { t.wrapS = o!.wrapS; t.wrapT = o!.wrapT; t.repeat.copy(o!.repeat); t.needsUpdate = true; }
  const snow = (on: boolean) => { if (on === snowOn) return; snowOn = on; SN.visible = on;
    gLawn.map = tex.lawn[on ? 1 : 0]; gRoad.map = tex.road[on ? 1 : 0]; gPave.map = tex.pave[on ? 1 : 0]; for (const m of [gLawn, gRoad, gPave]) m.needsUpdate = true;
    gPine.color.set(on ? "#7f9c8c" : "#36643a"); gBush.color.set(on ? "#e3eaf0" : "#5a9040"); };
  return { group: G, skies, turf, rack, price, banner: banner!, welcome, open, closed, snow, drift };
}
