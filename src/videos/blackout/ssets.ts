// The blackout street's set: four houses under snow, each with what it starts with (generator, well, food shelf, firewood and
// medicine), the street board, dead street lamps and power lines. Built once; world.ts dresses it per frame.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, bushGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { FZ, DEPTH, PAVE_Z, ROAD, HS, HOUSES, House, WINS, RACK, WELL, GEN, PILE, SIGN } from "./place";
import { signTex, dayTex, headTex, mealTex, snowPaveTex, snowRoadTex, snowTex, wallTex, skyTex, rep, guestTex, SkyKind } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** the land: flat where the street stands, low hills rising behind the houses and far across the road */
export const landY = (x: number, z: number) => -0.04 + 13 * sstep(34, 170, z) * (0.75 + 0.25 * Math.sin(x * 0.021 + 1.3)) + 9 * sstep(-70, -240, z) * (0.8 + 0.2 * Math.sin(x * 0.017 + 0.4));
/** the ground under a standing figure: yard, road or land */
export const groundY = (x: number, z: number) => (z >= PAVE_Z && z <= FZ + 0.5 && Math.abs(x) <= 40 ? 0 : Math.abs(z) < ROAD ? -0.1 : landY(x, z));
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
/** a low dome of snow */
const mound = (x: number, y: number, z: number, rx: number, ry: number, rz: number, k = 0) => { const g = new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(rx, ry, rz); g.rotateY(rr(k + 3) * 0.5 - 0.25); g.translate(x, y, z); return g; };

const LOOKS: Record<House, { wall: string; sign: string; bg: string; door: string }> = {
  red: { wall: "#c8463c", sign: "RED HOUSE", bg: "#7f1a18", door: "#4a1c18" },
  blue: { wall: "#4f7fbe", sign: "BLUE HOUSE", bg: "#1d3a6a", door: "#1f2f4a" },
  green: { wall: "#5fa06a", sign: "GREEN HOUSE", bg: "#1e5a36", door: "#24402c" },
  yellow: { wall: "#e3b647", sign: "YELLOW HOUSE", bg: "#8a5a10", door: "#5a3c18" },
};

export type HouseSet = { lit: THREE.Group; dark: THREE.Group; shut: THREE.Group; open: THREE.Group; guest: THREE.Mesh; guestMat: THREE.MeshBasicMaterial };
export type StreetSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; turf: (x: number, z: number) => number | null;
  /** Green's food boxes (set .count); the street board and its face; the lamps' bulbs while the power is on */
  rack: THREE.InstancedMesh; boardG: THREE.Group; board: THREE.MeshLambertMaterial; lamps: THREE.Group; lampsOff: THREE.Group;
  houses: Record<House, HouseSet> };

export function buildStreet(): StreetSet {
  const G = new THREE.Group(), b = new Batch(), sb = new Batch(), snowM = M("boSnow", "#e8edf3");
  // ---- the ground: snow everywhere, a rutted road, the yards ----
  { const gm = lam("boLand", () => ({ map: rep(snowTex(), 1, 1) }));
    const m = new THREE.Mesh(sheet(-700, 700, -420, 420, 160, 120, landY, 7), gm); m.receiveShadow = true; G.add(m);
    b.add(B(-700, -0.6, -ROAD, 700, -0.1, ROAD, 8), lam("boRoad", () => ({ map: snowRoadTex() })));
    b.add(B(-40, -0.6, PAVE_Z, 40, 0, FZ + DEPTH + 0.6, 2.4), lam("boYard", () => ({ map: snowPaveTex() }))); }
  // a ploughed ridge along the road, broken where each path meets it and in front of the board
  for (let k = 0; k < 52; k++) { const x = -39 + k * 1.5; if (HOUSES.some((h) => Math.abs(HS[h].x - x) < 1.3) || Math.abs(x) < 1.4) continue; sb.add(mound(x, 0, PAVE_Z + 0.35, 1.0, 0.3 + 0.2 * rr(k + 5), 0.5, k), snowM); }
  // ---- the four houses ----
  const glassLit = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.02, 0.6) }), glassDark = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.1, 0.16) });
  const trim = M("boTrim", "#f2ece0"), houses = {} as Record<House, HouseSet>;
  for (const d of HOUSES) {
    const { x, w, h } = HS[d], L = LOOKS[d], x0 = x - w / 2, x1 = x + w / 2, wall = lam("boWall_" + d, () => ({ map: wallTex(L.wall) }));
    b.add(B(x0, 0, FZ, x1, h, FZ + DEPTH, 2), wall);
    b.add(B(x0 - 0.05, 0, FZ - 0.08, x1 + 0.05, 0.3, FZ), M("boFoot", "#6f6a66"));
    // the roof: a ridge along the street, all under snow, a painted board along its edge
    { const zm = DEPTH / 2, sh = new THREE.Shape([new THREE.Vector2(-0.6, 0), new THREE.Vector2(DEPTH + 0.6, 0), new THREE.Vector2(zm, 2.5)]), rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false });
      rg.rotateY(-Math.PI / 2); rg.translate(x1 + 0.4, h + 0.12, FZ); sb.add(rg, snowM);
      b.add(B(x0 - 0.4, h - 0.14, FZ - 0.6, x1 + 0.4, h + 0.12, FZ - 0.45), trim); b.add(B(x0 - 0.4, h, FZ - 0.46, x1 + 0.4, h + 0.11, FZ + 0.02), trim);
      b.add(B(x + 2.3, h + 0.6, FZ + 2.6, x + 3.2, h + 3.4, FZ + 3.5), M("boBrick", "#8a4a3c")); sb.add(B(x + 2.2, h + 3.4, FZ + 2.5, x + 3.3, h + 3.58, FZ + 3.6), snowM); }
    // the name over the door, the step, the door frame
    b.add(B(x - 1.5, 2.5, FZ - 0.1, x + 1.5, 3.08, FZ), trim); face(G, 2.86, 0.48, x, 2.79, FZ - 0.12, pic(signTex(L.sign, L.bg, "#ffffff")));
    b.add(B(x - 0.75, 0, FZ - 0.05, x + 0.75, 2.36, FZ), trim); b.add(B(x - 1.0, 0, FZ - 0.7, x + 1.0, 0.12, FZ), M("boStep", "#9a948a"));
    const lit = new THREE.Group(), dark = new THREE.Group(), shut = new THREE.Group(), open = new THREE.Group(); G.add(lit, dark, shut, open);
    { const db = new Batch(); db.add(B(x - 0.6, 0.12, FZ - 0.1, x + 0.6, 2.24, FZ), M("boDoor_" + d, L.door)); db.add(B(x - 0.45, 1.3, FZ - 0.12, x + 0.45, 2.05, FZ - 0.09), M("boPanel_" + d, L.wall)); db.add(new THREE.SphereGeometry(0.05, 8, 8).translate(x - 0.45, 1.1, FZ - 0.14), M("boKnob", "#e0c060")); db.build(shut, true); noInk(shut); }
    { face(open, 1.2, 2.12, x, 1.18, FZ - 0.07, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.98, 0.55) }));
      const db = new Batch(); db.add(B(x + 0.6, 0.12, FZ - 1.05, x + 0.68, 2.24, FZ - 0.06), M("boDoor_" + d, L.door)); db.build(open, true); noInk(open); }
    for (const wx of WINS[d]) { b.add(B(x + wx - 0.85, 1.05, FZ - 0.05, x + wx + 0.85, 2.45, FZ), trim); face(lit, 1.5, 1.2, x + wx, 1.75, FZ - 0.06, glassLit); face(dark, 1.5, 1.2, x + wx, 1.75, FZ - 0.06, glassDark);
      b.add(B(x + wx - 0.03, 1.15, FZ - 0.1, x + wx + 0.03, 2.35, FZ - 0.07), trim); sb.add(mound(x + wx, 1.05, FZ - 0.08, 0.85, 0.12, 0.12, wx), snowM); }
    // people seen through the window beside the door, on nights somebody sleeps over
    const guestMat = new THREE.MeshBasicMaterial({ map: guestTex(["claude"]) }), guest = face(G, 1.5, 1.2, x + 2.75, 1.75, FZ - 0.065, guestMat);
    guest.visible = false; houses[d] = { lit, dark, shut, open, guest, guestMat };
  }
  // ---- Red: the generator ----
  { const { x, z } = GEN, fr = M("boGenFrame", "#22242a"), body = M("boGenBody", "#e0332e");
    b.add(B(x - 0.62, 0.22, z - 0.36, x + 0.62, 0.82, z + 0.36), body); b.add(B(x - 0.5, 0.82, z - 0.3, x + 0.2, 1.02, z + 0.3), fr); b.add(B(x - 0.4, 0.36, z - 0.4, x + 0.1, 0.68, z - 0.36), M("boGenPanel", "#f0c02a"));
    b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 14).rotateX(Math.PI / 2).translate(x + 0.36, 0.52, z - 0.39), fr); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8).translate(x + 0.45, 1.0, z + 0.1), fr);
    for (const px of [x - 0.7, x + 0.7]) for (const pz of [z - 0.42, z + 0.42]) b.add(new THREE.CylinderGeometry(0.035, 0.035, 1.16, 8).translate(px, 0.58, pz), fr);
    for (const pz of [z - 0.42, z + 0.42]) for (const y of [0.1, 1.14]) b.add(B(x - 0.72, y - 0.03, pz - 0.03, x + 0.72, y + 0.03, pz + 0.03), fr); }
  // ---- Blue: the well (a stone ring, two posts, a little snowy roof, a bucket) ----
  { const { x, z, r } = WELL, stone = M("boStone", "#8f8a84"), wood = M("boWood", "#6a4a30");
    b.add(new THREE.CylinderGeometry(r, r + 0.05, 0.8, 18).translate(x, 0.4, z), stone); b.add(new THREE.CylinderGeometry(r - 0.14, r - 0.14, 0.02, 18).translate(x, 0.81, z), M("boWater", "#1c3a5c"));
    for (const px of [x - r + 0.05, x + r - 0.05]) b.add(B(px - 0.05, 0, z - 0.05, px + 0.05, 1.95, z + 0.05), wood);
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 2 * r, 8).rotateZ(Math.PI / 2).translate(x, 1.55, z), wood); b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6).translate(x, 1.35, z), M("boRope", "#d8c8a0"));
    b.add(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 12).translate(x, 1.05, z), M("boBucket", "#9aa4b0"));
    const sh = new THREE.Shape([new THREE.Vector2(-0.6, 0), new THREE.Vector2(0.6, 0), new THREE.Vector2(0, 0.5)]), rg = new THREE.ExtrudeGeometry(sh, { depth: 2 * r + 0.4, bevelEnabled: false }); rg.rotateY(-Math.PI / 2); rg.translate(x + r + 0.2, 1.92, z); sb.add(rg, snowM); }
  // ---- Green: the food shelf ----
  const { x0: rx0, y0: ry0, cols, rows, dx: rdx, dy: rdy } = RACK, rx1 = rx0 + cols * rdx, ry1 = ry0 + rows * rdy, wood = M("boRackWood", "#6a4a30"), woodD = M("boRackBack", "#3a2a1e");
  b.add(B(rx0 - 0.1, 0, FZ - 0.12, rx1 + 0.1, ry1 + 0.12, FZ), woodD);
  for (let r = 0; r <= rows; r++) b.add(B(rx0 - 0.06, ry0 + r * rdy - 0.035, FZ - 0.5, rx1 + 0.06, ry0 + r * rdy, FZ - 0.1), wood);
  for (const px of [rx0 - 0.12, rx1 + 0.02]) b.add(B(px, 0, FZ - 0.5, px + 0.1, ry1 + 0.12, FZ - 0.1), wood);
  b.add(B(rx0 - 0.12, ry1 + 0.12, FZ - 0.52, rx1 + 0.12, ry1 + 0.6, FZ - 0.4), woodD); face(G, rx1 - rx0 + 0.1, 0.4, (rx0 + rx1) / 2, ry1 + 0.36, FZ - 0.54, pic(headTex("FOOD", "#1e7a46")));
  const rack = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.2, 0.26), new THREE.MeshLambertMaterial({ map: mealTex() }), cols * rows);
  for (let k = 0; k < cols * rows; k++) rack.setMatrixAt(k, M4(rx0 + ((k % cols) + 0.5) * rdx, ry0 + Math.floor(k / cols) * rdy + 0.1, RACK.z));
  rack.instanceMatrix.needsUpdate = true; rack.castShadow = false; rack.receiveShadow = true; rack.frustumCulled = false; G.add(rack);
  // ---- Yellow: a stack of firewood, the medicine chest beside it ----
  { const { x, z } = PILE, bark = M("boLog", "#7a5638"), cut = M("boLogEnd", "#d8b078");
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - r; k++) { const lx = x - 0.6 + (k + r / 2) * 0.25, ly = 0.13 + r * 0.215; b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 10).rotateX(Math.PI / 2).translate(lx, ly, z), bark); b.add(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 10).rotateX(Math.PI / 2).translate(lx, ly, z - 0.455), cut); }
    b.add(B(x + 1.05, 0, z - 0.4, x + 1.75, 0.55, z + 0.1), M("boChest", "#fbfaf6")); const red = M("boCross", "#d2262a"); b.add(B(x + 1.35, 0.12, z - 0.43, x + 1.45, 0.44, z - 0.4), red); b.add(B(x + 1.24, 0.23, z - 0.43, x + 1.56, 0.33, z - 0.4), red); }
  // ---- the street board, high on two posts ----
  const board = pic(dayTex(0, 1, false)), boardG = new THREE.Group(); G.add(boardG);
  { const bb = new Batch(), { x, z, y, w, h } = SIGN, back = M("boSignBack", "#3a2c1e"); bb.add(B(x - w / 2 - 0.1, y - h / 2 - 0.1, z - 0.04, x + w / 2 + 0.1, y + h / 2 + 0.1, z), back);
    for (const px of [x - 1.45, x + 1.45]) bb.add(B(px - 0.08, 0, z, px + 0.08, y + h / 2, z + 0.14), back); bb.build(boardG, true); face(boardG, w, h, x, y, z - 0.07, board); sb.add(mound(x, y + h / 2 + 0.1, z, w / 2 + 0.1, 0.16, 0.14), snowM); }
  // ---- street lamps between the houses: bulbs that glow only while the power is on ----
  const lamps = new THREE.Group(), lampsOff = new THREE.Group(), iron = M("boIron", "#3c4048"); G.add(lamps, lampsOff);
  for (const lx of [13, -13, 25, -25]) { b.add(new THREE.CylinderGeometry(0.07, 0.1, 4.8, 10).translate(lx, 2.4, FZ - 0.6), iron); b.add(B(lx - 0.05, 4.7, FZ - 1.6, lx + 0.05, 4.8, FZ - 0.6), iron); b.add(new THREE.ConeGeometry(0.34, 0.24, 14).translate(lx, 4.68, FZ - 1.6), iron);
    for (const [g, c] of [[lamps, new THREE.Color(1.6, 1.35, 0.85)], [lampsOff, new THREE.Color(0.14, 0.16, 0.2)]] as [THREE.Group, THREE.Color][]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), new THREE.MeshBasicMaterial({ color: c })); m.position.set(lx, 4.5, FZ - 1.6); g.add(m); } }
  // ---- the power line behind the houses ----
  { const pole = M("boPole", "#5a4636"), xs = [-52, -26, 0, 26, 52], pz = 24, wire = M("boWire", "#1c1c22");
    for (const px of xs) { b.add(new THREE.CylinderGeometry(0.16, 0.22, 11, 10).translate(px, 5.5, pz), pole); b.add(B(px - 1.7, 9.7, pz - 0.1, px + 1.7, 9.95, pz + 0.1), pole); for (const ox of [-1.4, 0, 1.4]) b.add(new THREE.CylinderGeometry(0.08, 0.1, 0.3, 8).translate(px + ox, 10.1, pz), M("boInsul", "#cfd8e0")); sb.add(B(px - 1.7, 9.95, pz - 0.1, px + 1.7, 10.02, pz + 0.1), snowM); }
    for (let i = 0; i + 1 < xs.length; i++) for (const oy of [0, 0.7]) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => { const u = k / 8; return V(xs[i] + (xs[i + 1] - xs[i]) * u, 10.2 - oy - 4 * 1.0 * u * (1 - u), pz - 0.05); })); b.add(new THREE.TubeGeometry(c, 16, 0.045, 5), wire); } }
  // ---- trees and bushes: on the hills behind the row and far across the road ----
  { const fol: Fol = [], bark: Fol = [], bush: Fol = [];
    for (let i = 0; i < 700; i++) { const back = i % 3 !== 0, x = -420 + rr(i + 10) * 840, z = back ? 34 + Math.pow(rr(i + 20), 0.7) * 300 : -52 - rr(i + 20) * 260, s = 0.8 + rr(i + 30) * 0.8, [f, t] = pineGeo(10 * s, 2.5 * s, i + 3), y = landY(x, z) - 0.2;
      fol.push({ g: f, m: M4(x, y, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y, z, i) }); }
    for (let i = 0; i < 400; i++) { const x = -400 + rr(i + 50) * 800, z = i % 2 ? 30 + rr(i + 60) * 220 : -46 - rr(i + 60) * 240, s = 0.6 + rr(i + 70) * 1.0; bush.push({ g: bushGeo(s, i + 3, 4), m: M4(x, landY(x, z) - 0.1, z, i), tint: 0.8 + 0.4 * rr(i + 80) }); }
    facets(G, fol, "boPine", "#7f9c8c"); facets(G, bark, "boBark", "#4a3c30"); facets(G, bush, "boBush", "#dfe7ee"); }
  const skies = { day: sky(G, "day", "#7f9cc0", 900), dusk: sky(G, "dusk", "#4a4a80", 898), night: sky(G, "night", "#0d1630", 897) };
  b.build(G, true); sb.build(G, true); noInk(G);
  return { group: G, skies, turf: () => null, rack, board, boardG, lamps, lampsOff, houses };
}
