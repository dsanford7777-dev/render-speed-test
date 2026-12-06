// The Day of Two Noons sets (place.ts says where). Built to the background rules and the production checklist: every
// post reaches the ground, nothing floats, skies are closed, no tree anywhere (a bare November town), no flag anywhere
// (a wrong star count reads worse than none), signs sit where every camera on them holds them whole.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { brick } from "../bridge/paint";
import { dirtTex } from "../bridge/scenery";
import { SET, DEP, PLAT, STN, FRONT, WALK, RAILS, TRAIN_X, CLOCKS, ROOM, DESK, TABLE, MAP } from "./place";
import { rep, clockFaceTex, nameTex, nnSkyTex, nnBoardTex, NnPage } from "./dpaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: "day" | "today", top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = nnSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };


// ---------------------------------------------------------------------------------------------------------------------
/** a clock facing the cameras (-z): a dark rim, the enamel face, two black hands turned every frame by the world */
export type Clock = { g: THREE.Group; hour: THREE.Mesh; min: THREE.Mesh };
const hand = (w: number, len: number) => { const g = new THREE.BoxGeometry(w, len, 0.012); g.translate(0, len / 2 - w * 0.6, 0); return g; };
export const clockAt = (G: THREE.Object3D, x: number, y: number, z: number, r: number, rimCol = "#2a2226"): Clock => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.14, 40).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: rimCol })); rim.position.z = -0.03; rim.castShadow = true; g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshLambertMaterial({ map: clockFaceTex() })); face.position.z = 0.045; g.add(face);
  const hm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.025, 0.035) });
  const hour = new THREE.Mesh(hand(r * 0.13, r * 0.52), hm); hour.position.z = 0.06; g.add(hour);
  const min = new THREE.Mesh(hand(r * 0.085, r * 0.8), hm); min.position.z = 0.072; g.add(min);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.09, 16), hm); hub.position.z = 0.08; g.add(hub);
  G.add(g); return { g, hour, min };
};
/** show a time (hours, e.g. 12.15 = nine minutes past twelve): seen from the cameras the hands turn clockwise */
export const setClock = (c: Clock, hours: number) => { const m = ((hours % 1) + 1) % 1; c.min.rotation.z = -m * Math.PI * 2; c.hour.rotation.z = -(((hours % 12) + 12) % 12 / 12) * Math.PI * 2; };

/** a wheel in the x-y plane at (x, r, z): a dark tyre, a red centre, eight spokes */
const wheel = (b: Batch, x: number, z: number, r: number, tyre: THREE.Material, red: THREE.Material) => {
  b.add(new THREE.CylinderGeometry(r, r, 0.14, 24).rotateX(Math.PI / 2).translate(x, r, z), tyre);
  b.add(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.16, 24).rotateX(Math.PI / 2).translate(x, r, z), red);
  for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(r * 1.9, 0.07, 0.18).rotateZ((k * Math.PI) / 4).translate(x, r, z), tyre);
};
/** a standing train, its engine's front at x0, running back toward +x: a 4-4-0 with a diamond stack and a cowcatcher,
 *  a tender, two coaches with a row of lit windows */
const train = (G: THREE.Object3D, x0: number) => {
  const b = new Batch(), zc = (RAILS[0] + RAILS[1]) / 2, zn = RAILS[0] - 0.02, zf = RAILS[1] + 0.02;
  const black = M("nnLocoBlack", "#26242c"), red = M("nnLocoRed", "#a8342a"), brass = M("nnLocoBrass", "#d8a93a"), green = M("nnCoach", "#2f5a44"), roof = M("nnCoachRoof", "#3a3438"), cream = M("nnCoachTrim", "#e8dcb8");
  // engine: cowcatcher, smokebox and boiler, stack, domes, cab, wheels
  { const cw = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.3, 0), new THREE.Vector2(1.3, 0.95)]), cg = new THREE.ExtrudeGeometry(cw, { depth: 1.7, bevelEnabled: false }); cg.translate(x0 - 1.3, 0.15, zc - 0.85); b.add(cg, red); }
  b.add(new THREE.CylinderGeometry(0.82, 0.82, 5.0, 24).rotateZ(Math.PI / 2).translate(x0 + 2.5, 2.05, zc), black);
  b.add(new THREE.CylinderGeometry(0.86, 0.86, 0.5, 24).rotateZ(Math.PI / 2).translate(x0 + 0.25, 2.05, zc), M("nnLocoIron", "#3a3840"));
  b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.9, 14).translate(x0 + 0.7, 3.25, zc), black); b.add(new THREE.CylinderGeometry(0.5, 0.24, 0.7, 14).translate(x0 + 0.7, 4.0, zc), black); b.add(new THREE.CylinderGeometry(0.3, 0.5, 0.25, 14).translate(x0 + 0.7, 4.47, zc), black);
  for (const [dx, m] of [[2.2, brass], [3.6, red]] as [number, THREE.Material][]) { b.add(new THREE.CylinderGeometry(0.3, 0.34, 0.5, 14).translate(x0 + dx, 3.05, zc), m); b.add(new THREE.SphereGeometry(0.3, 14, 8).translate(x0 + dx, 3.3, zc), m); }
  b.add(B(x0 + 4.9, 1.2, zc - 1.15, x0 + 7.1, 3.5, zc + 1.15), red); b.add(B(x0 + 4.7, 3.5, zc - 1.3, x0 + 7.3, 3.66, zc + 1.3), black);
  b.add(B(x0 + 0.1, 0.95, zc - 0.95, x0 + 7.1, 1.25, zc + 0.95), black);
  for (const z of [zn, zf]) { for (const dx of [3.5, 5.4]) wheel(b, x0 + dx, z, 0.9, black, red); for (const dx of [0.8, 1.9]) wheel(b, x0 + dx, z, 0.45, black, red); b.add(B(x0 + 3.3, 0.82, z - 0.05, x0 + 5.6, 0.98, z + 0.05), brass); }
  // tender
  b.add(B(x0 + 7.7, 0.95, zc - 1.1, x0 + 11.6, 2.75, zc + 1.1), black); b.add(B(x0 + 7.9, 2.75, zc - 0.9, x0 + 11.4, 2.95, zc + 0.9), M("nnCoal", "#17151a"));
  for (const z of [zn, zf]) for (const dx of [8.5, 10.8]) wheel(b, x0 + dx, z, 0.45, black, red);
  // two coaches
  const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.95, 0.55) });
  for (let c = 0; c < 2; c++) { const a = x0 + 12.4 + c * 13.6, e = a + 12.8;
    b.add(B(a, 0.95, zc - 1.3, e, 3.55, zc + 1.3), green); b.add(B(a - 0.15, 3.55, zc - 1.45, e + 0.15, 3.75, zc + 1.45), roof); b.add(B(a + 0.6, 3.75, zc - 0.7, e - 0.6, 4.0, zc + 0.7), roof); b.add(B(a, 1.85, zc - 1.32, e, 1.97, zc - 1.3), cream);
    for (let k = 0; k < 8; k++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.0), lit); wn.rotation.y = Math.PI; wn.position.set(a + 1.25 + k * 1.47, 2.6, zc - 1.315); G.add(wn); }
    for (const z of [zn, zf]) for (const dx of [1.2, 2.5, 10.3, 11.6]) wheel(b, a + dx, z, 0.45, black, red); }
  b.build(G, true);
};

/** a shop on the street: a clapboard or brick box, a false front above it, a sign board, a door, a board awning on posts */
const shop = (G: THREE.Object3D, b: Batch, x: number, w: number, h: number, wall: THREE.Material, trim: THREE.Material, name: string, signBg: string) => {
  const z = FRONT; b.add(B(x - w / 2, 0, z, x + w / 2, h, z + 9, 3), wall); b.add(B(x - w / 2 - 0.15, h, z - 0.1, x + w / 2 + 0.15, h + 1.5, z + 0.3, 3), wall); b.add(B(x - w / 2 - 0.25, h + 1.5, z - 0.2, x + w / 2 + 0.25, h + 1.68, z + 0.4), trim);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 0.8, 6.2), 1.05), new THREE.MeshLambertMaterial({ map: nameTex(name, signBg) })); sg.rotation.y = Math.PI; sg.position.set(x, h + 0.72, z - 0.115); G.add(sg);
  b.add(B(x - w / 2, 3.05, z - 1.5, x + w / 2, 3.17, z), trim); for (const dx of [-w / 2 + 0.2, w / 2 - 0.2]) b.add(new THREE.CylinderGeometry(0.07, 0.07, 3.05 - WALK.y, 8).translate(x + dx, WALK.y + (3.05 - WALK.y) / 2, z - 1.4), trim);
};
const pane = (G: THREE.Object3D, x: number, y: number, w: number, h: number, col: THREE.Color, z = FRONT - 0.02) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col })); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };

// =====================================================================================================================
export type TownSet = { group: THREE.Group; skies: Record<"day" | "today", THREE.Mesh>; clocks: Clock[] };
export function buildTown(): TownSet {
  const G = new THREE.Group(), b = new Batch(), clocks: Clock[] = [];
  // ---- the ground: packed earth, rutted where the wagons run ----
  const gm = lam("nnGround", () => ({ map: rep(dirtTex("nnDirt", "#b09a78", true), 60, 60), color: "#e2d8c0" }));
  { const m = new THREE.Mesh(sheet(-700, 1000, -500, 900, 60, 50, () => 0, 1), gm); m.receiveShadow = true; G.add(m); }
  const plank = lam("nnPlank", () => ({ map: planksHD(), color: "#b89a70" })), brown = M("nnTrim", "#5a3e2c"), cream = M("nnCream", "#e6dcc0"), dark = new THREE.Color(0.1, 0.11, 0.14);
  // ---- the street: a board walk, three shops, the brick clock tower behind the roofs ----
  b.add(B(-16, 0, WALK.z0, 16, WALK.y, FRONT, 4), plank);
  const clap = (key: string, col: string) => lam(key, () => ({ map: rep(planksHD(), 3, 2), color: col })), brk = lam("nnBrick", () => ({ map: rep(brick(), 4, 3), color: "#c88a70" }));
  shop(G, b, 0, 9.4, 4.6, clap("nnShopJ", "#d8c8a0"), brown, "JEWELER & WATCHES", "#2a2a34");
  shop(G, b, 10.6, 10.6, 5.2, brk, cream, "BANK", "#3a2a22");
  shop(G, b, -10.6, 10.6, 4.3, clap("nnShopG", "#a8b8a4"), brown, "GENERAL STORE", "#2f4a3a");
  // the jeweler's window: a wide lit pane with its frame, the three clocks standing in it; his door beside it
  pane(G, 0, 1.75, 3.6, 1.7, new THREE.Color(0.2, 0.14, 0.1)); for (const [x0, x1, y0, y1] of [[-1.9, 1.9, 0.72, 0.9], [-1.9, 1.9, 2.6, 2.74], [-1.94, -1.8, 0.72, 2.74], [1.8, 1.94, 0.72, 2.74]]) b.add(B(x0, y0, FRONT - 0.1, x1, y1, FRONT), brown);
  b.add(B(-1.6, 0.9, FRONT - 0.34, 1.6, 1.32, FRONT - 0.02), M("nnShelf", "#6a2a34"));
  b.add(B(-4.0, WALK.y, FRONT - 0.06, -2.9, 2.5, FRONT), brown); b.add(B(2.9, WALK.y, FRONT - 0.06, 4.0, 2.5, FRONT), M("nnShopJ2", "#c8b890"));
  // the other shops' doors and windows
  for (const sx of [10.6, -10.6]) { b.add(B(sx - 0.6, WALK.y, FRONT - 0.06, sx + 0.6, 2.5, FRONT), brown); for (const dx of [-3.1, 3.1]) pane(G, sx + dx, 1.75, 2.4, 1.5, dark); }
  // the tower: brick, a stone base down into the ground, a clock, a slate cap
  { const [tx, , tz] = [-13, 0, 32]; b.add(B(tx - 2.6, -0.3, tz, tx + 2.6, 1.0, tz + 5.2), M("nnStone", "#b8b0a0")); b.add(B(tx - 2.3, 1.0, tz + 0.3, tx + 2.3, 15, tz + 4.9, 4), brk); b.add(B(tx - 2.6, 15, tz, tx + 2.6, 15.4, tz + 5.2), cream);
    b.add(new THREE.ConeGeometry(3.6, 3.4, 4).rotateY(Math.PI / 4).translate(tx, 17.1, tz + 2.6), M("nnSlate", "#4a4a58")); }
  // ---- the depot: the track, the platform, the station house, its clocks ----
  const tie = M("nnTie", "#4a3a2c"), rail = M("nnRail", "#8a8a92");
  for (let x = DEP - 70; x < DEP + 70; x += 0.7) b.add(B(x, 0, RAILS[0] - 0.45, x + 0.24, 0.1, RAILS[1] + 0.45), tie);
  for (const z of RAILS) b.add(B(DEP - 70, 0.1, z - 0.045, DEP + 70, 0.24, z + 0.045), rail);
  b.add(B(DEP - PLAT.hw, 0, PLAT.z0, DEP + PLAT.hw, PLAT.y, PLAT.z1, 4), plank); b.add(B(DEP - PLAT.hw, 0, PLAT.z0 - 0.06, DEP + PLAT.hw, PLAT.y - 0.02, PLAT.z0), brown);
  { const { hw, z0, z1, h } = STN, ochre = clap("nnStation", "#d8b46a");
    b.add(B(DEP - hw - 0.2, -0.3, z0 - 0.2, DEP + hw + 0.2, PLAT.y, z1 + 0.2), M("nnStone", "#b8b0a0")); b.add(B(DEP - hw, PLAT.y, z0, DEP + hw, h, z1, 3), ochre);
    // the roof: a long gable along x, its eave out over the platform as the canopy, on posts that stand on the deck
    const d = z1 - z0, sh = new THREE.Shape([new THREE.Vector2(-d / 2 - 3.0, 0), new THREE.Vector2(0, 2.7), new THREE.Vector2(d / 2 + 0.6, 0)]), rg = new THREE.ExtrudeGeometry(sh, { depth: hw * 2 + 2, bevelEnabled: false }); rg.translate(0, 0, -hw - 1); rg.rotateY(Math.PI / 2); rg.translate(DEP, h, (z0 + z1) / 2); b.add(rg, M("nnStnRoof", "#5a4038"));
    for (let k = 0; k < 7; k++) { const px = DEP - hw + 0.3 + (k * (hw * 2 - 0.6)) / 6; b.add(new THREE.CylinderGeometry(0.09, 0.09, h - PLAT.y + 0.1, 8).translate(px, PLAT.y + (h - PLAT.y + 0.1) / 2, z0 - 2.8), brown); }
    // the clock gable over the middle, the station's name under it
    b.add(B(DEP - 1.5, h, z0 - 0.36, DEP + 1.5, 7.3, z0 + 0.5, 2), ochre); b.add(new THREE.ConeGeometry(2.3, 1.3, 4).rotateY(Math.PI / 4).translate(DEP, 7.95, z0 + 0.07), M("nnStnRoof", "#5a4038"));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.8), new THREE.MeshLambertMaterial({ map: nameTex("UNION DEPOT", "#3a2a22") })); sg.rotation.y = Math.PI; sg.position.set(DEP + 5.0, 3.35, z0 - 0.03); G.add(sg);
    // doors and windows on the platform side
    b.add(B(DEP - 0.7, PLAT.y, z0 - 0.06, DEP + 0.7, 2.6, z0), brown); for (const dx of [3.2, 5.2, 7.2]) pane(G, DEP + dx, 1.85, 1.3, 1.5, dark, z0 - 0.02); pane(G, DEP - 7.6, 1.85, 1.0, 1.5, dark, z0 - 0.02);
    // a board under the three railroad clocks
    b.add(B(DEP - 5.95, 2.42, z0 - 0.06, DEP - 2.75, 3.58, z0), brown); }
  // the post clock: an iron post standing on the deck, the clock on top
  { const [cx, cy, cz] = CLOCKS[0].p; b.add(new THREE.CylinderGeometry(0.07, 0.1, cy - PLAT.y - 0.45, 10).translate(cx, PLAT.y + (cy - PLAT.y - 0.45) / 2, cz + 0.12), M("nnIron", "#2a2a30")); b.add(B(cx - 0.22, PLAT.y, cz - 0.1, cx + 0.22, PLAT.y + 0.12, cz + 0.34), M("nnIron", "#2a2a30")); }
  // a bench against the wall, far from where the cast works
  b.add(B(DEP + 2.6, PLAT.y + 0.42, STN.z0 - 0.6, DEP + 4.6, PLAT.y + 0.5, STN.z0 - 0.15), brown); for (const dx of [2.7, 4.5]) b.add(B(DEP + dx - 0.05, PLAT.y, STN.z0 - 0.55, DEP + dx + 0.05, PLAT.y + 0.42, STN.z0 - 0.2), brown);
  train(G, TRAIN_X);
  CLOCKS.forEach((c, k) => { if (!c.room) clocks[k] = clockAt(G, c.p[0], c.p[1], c.p[2], c.r, k >= 3 && k <= 5 ? "#8a6a1e" : "#2a2226"); });
  const skies = { day: skyPl(G, "day", "#4f8fd0", 150, 60, 1700, 1100, -300), today: skyPl(G, "today", "#4a8ad6", 150, 60, 1698, 1100, -300) };
  b.build(G, true); noInk(G); void M4; void rr; void shadowAll;
  return { group: G, skies, clocks };
}

// =====================================================================================================================
export type RoomKind = "office" | "telegraph" | "hotel" | "washington" | "board";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight; map: THREE.MeshLambertMaterial; pages: Record<NnPage, THREE.Texture>; clock: Clock };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { office: new THREE.Group(), telegraph: new THREE.Group(), hotel: new THREE.Group(), washington: new THREE.Group(), board: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("wrRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("wrRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("wrRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  // four walls, a floor and a ceiling with a bottom face (a reverse angle always has its wall)
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  const desk = (bb: Batch) => { const [dx, , dz] = DESK; bb.add(B(ox + dx - 0.95, 0.76, dz - 0.45, ox + dx + 0.95, 0.82, dz + 0.45), oak); bb.add(B(ox + dx - 0.9, 0, dz - 0.4, ox + dx + 0.9, 0.76, dz - 0.34), oak); for (const sx of [-1, 1]) bb.add(B(ox + dx + sx * 0.9, 0, dz - 0.4, ox + dx + sx * 0.84, 0.76, dz + 0.4), oak); };
  const window = (R: THREE.Group, bb: Batch, x: number, trim: THREE.Material, wd = 1.3, ht = 1.6) => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, 2.0, z1 - 0.04); R.add(wn);
    bb.add(B(ox + x - 0.03, 2.0 - ht / 2, z1 - 0.07, ox + x + 0.03, 2.0 + ht / 2, z1 - 0.045), trim); bb.add(B(ox + x - wd / 2, 1.97, z1 - 0.07, ox + x + wd / 2, 2.03, z1 - 0.045), trim); };
  const books = (bb: Batch, x: number) => { bb.add(B(ox + x, 1.7, z1 - 0.34, ox + x + 1.8, 1.76, z1 - 0.02), darkOak); for (let k = 0; k < 9; k++) bb.add(B(ox + x + 0.1 + k * 0.18, 1.76, z1 - 0.3, ox + x + 0.22 + k * 0.18, 2.12 + 0.06 * (k % 3), z1 - 0.06), M("wrBook" + (k % 5), ["#7a2a24", "#2a4a3a", "#3a3a5a", "#8a6a3a", "#4a2a1a"][k % 5])); };
  // ---- the office (Allen's, the newspaper's) and the telegraph office: green paper over a dark wainscot, a window, the
  // desk, a shelf of ledgers; the telegraph office has the key and its sounder on the desk ----
  for (const kind of ["office", "telegraph"] as const) { const R = dress[kind], rb = new Batch(), paper = M("nnOfWall", "#9aa890"); walls(rb, paper, M("nnOfCeil", "#e8e0cc"));
    rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.0, z1), darkOak); desk(rb); window(R, rb, -3.3, M("nnOfTrim", "#e8e0cc"), 1.2, 1.6); books(rb, 3.0);
    if (kind === "telegraph") { const [dx, , dz] = DESK, brassM = M("nnBrass", "#d8a93a");
      rb.add(B(ox + dx - 0.94, 0.82, dz - 0.36, ox + dx - 0.36, 0.88, dz + 0.02), darkOak); rb.add(B(ox + dx - 0.9, 0.95, dz - 0.2, ox + dx - 0.44, 0.99, dz - 0.14), brassM); rb.add(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 14).translate(ox + dx - 0.84, 1.025, dz - 0.17), M("nnKnob", "#17151a")); rb.add(B(ox + dx - 0.52, 0.88, dz - 0.24, ox + dx - 0.44, 0.99, dz - 0.1), brassM); rb.add(B(ox + dx - 0.72, 0.88, dz - 0.21, ox + dx - 0.66, 0.95, dz - 0.13), brassM);
      rb.add(B(ox + dx + 0.3, 0.82, dz - 0.05, ox + dx + 0.62, 0.98, dz + 0.2), darkOak); rb.add(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12).translate(ox + dx + 0.46, 1.04, dz + 0.07), brassM); }
    rb.build(R, true); }
  // ---- the hotel parlour, Chicago: wine-red paper, a dark wainscot, two tall windows with gold drapes, a long table
  // under a green cloth, an easel for the plan ----
  { const R = dress.hotel, rb = new Batch(), drape = M("nnHtDrape", "#b8923a"); walls(rb, M("nnHtWall", "#8a3a3a"), M("nnHtCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.1, z1), darkOak);
    for (const x of [-3.5, 3.5]) { window(R, rb, x, M("nnHtTrim", "#efe8d8"), 1.3, 1.9); for (const sx of [-1, 1]) rb.add(B(ox + x + sx * 0.95 - 0.28, 0.7, z1 - 0.16, ox + x + sx * 0.95 + 0.28, 3.15, z1 - 0.07), drape); }
    const T = TABLE; rb.add(B(ox + T.x - T.hx, T.y - 0.06, T.z - T.hz, ox + T.x + T.hx, T.y, T.z + T.hz), M("nnHtCloth", "#2f5a44")); rb.add(B(ox + T.x - T.hx + 0.02, 0.12, T.z - T.hz + 0.02, ox + T.x + T.hx - 0.02, T.y - 0.06, T.z + T.hz - 0.02), M("nnHtCloth2", "#284c3a"));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(ox + T.x + sx * (T.hx - 0.12) - 0.05, 0, T.z + sz * (T.hz - 0.1) - 0.05, ox + T.x + sx * (T.hx - 0.12) + 0.05, 0.12, T.z + sz * (T.hz - 0.1) + 0.05), darkOak);
    rb.build(R, true); }
  // ---- Washington: pale plaster, a dark wainscot, tall bright windows with red drapes, the desk, a bookcase ----
  { const R = dress.washington, rb = new Batch(), plaster = M("wrWaWall", "#e4dcc6"), drape = M("wrDrape", "#8a2a2a"); walls(rb, plaster, M("wrWaCeil", "#efe8d8"));
    rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.0, z1), darkOak); desk(rb);
    for (const x of [-3.4, 4.3]) { window(R, rb, x, plaster, 1.3, 1.9); for (const sx of [-1, 1]) rb.add(B(ox + x + sx * 0.95 - 0.28, 0.7, z1 - 0.16, ox + x + sx * 0.95 + 0.28, 3.15, z1 - 0.07), drape); }
    rb.build(R, true); }
  // ---- the board: a plain plastered wall, a wainscot, the framed board ----
  const map = new THREE.MeshLambertMaterial({ map: nnBoardTex("cities") }), pages = { cities: nnBoardTex("cities"), two: nnBoardTex("two"), zones: nnBoardTex("zones"), act: nnBoardTex("act") };
  { const R = dress.board, rb = new Batch(); walls(rb, M("wrBdWall", "#dcd4bc"), M("wrBdCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
    rb.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), darkOak);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), map); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.13); R.add(mp);
    rb.build(R, true); }
  // the wall clock (the regulator): hung where the offices and Washington show it, taken down for the hotel and the board
  const c6 = CLOCKS[6], clock = clockAt(G, ox + c6.p[0], c6.p[1], c6.p[2], c6.r, "#5a3a22"); clock.g.userData.ox = ox;
  const lamp = new THREE.PointLight("#ffe0a8", 0, 12, 1.2); lamp.position.set(ox + 0.6, h - 0.85, 1.4); G.add(lamp);
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox - 1.0, 2.4, 2.0); G.add(win);
  noInk(G);
  return { group: G, dress, lamp, win, map, pages, clock };
}
