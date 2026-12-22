// The "Yes, Virginia" set (place.ts says where): one room with seven dressings. Built to the background rules: sets carry no
// ink line (NOINK), every object reads as what it is (a mantel with a grate and fender, a hat stand with a hat, desks with legs
// to the floor), no flat black holes, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, ROOM, DESK, V3 } from "./place";
import { rep } from "./cpaint";
import { wallpaperTex, pigeonTex, garlandTex, envTex, boardTex, drapeTex, landscapeTex, newsTex } from "./spaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

export type RoomKind = "parlor" | "news" | "school" | "home" | "hall" | "back";
export const ROOM_KINDS: RoomKind[] = ["parlor", "news", "school", "home", "hall", "back"];
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; plain: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight; garland: THREE.Mesh; hallTable: THREE.Group };

/** one room: plaster walls over a wood wainscot, a plank floor, a ceiling, tall windows on the +x wall (screen left), a
 *  panelled door on the -x wall (screen right); the hall and backstage dressings hang drapes over the walls */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], rb = new Batch(), W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = M("vgPlaster", "#d8ccb0"), wain = lam("vgWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a5434" })), floorM = lam("vgFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a7a58" }));
  rb.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM); rb.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#c2b8a2" }));
  rb.build(G, true);
  const plain = new THREE.Group(); G.add(plain);
  { const b = new Batch();
    b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
    b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
    b.add(B(ox - W / 2, h - 0.18, z1 - 0.08, ox + W / 2, h, z1), M("vgCrown", "#f0e8d8"));
    for (const wz of [-2.4, 0.6]) { b.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.75, ox + W / 2 - 0.02, 2.9, wz + 0.75), M("vgWinF", "#4a3424"));
      const gl = new THREE.PlaneGeometry(1.3, 1.7); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.95, wz); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.2, 1.25) }));
      b.add(B(ox + W / 2 - 0.1, 1.92, wz - 0.65, ox + W / 2 - 0.07, 1.98, wz + 0.65), M("vgSashW", "#f2eee4")); b.add(B(ox + W / 2 - 0.1, 1.1, wz - 0.03, ox + W / 2 - 0.07, 2.8, wz + 0.03), M("vgSashW", "#f2eee4")); }
    { const dz = -1.4; b.add(B(ox - W / 2 + 0.02, 0, dz - 0.62, ox - W / 2 + 0.1, 2.35, dz + 0.62), M("vgDoorF", "#4a3424")); b.add(B(ox - W / 2 + 0.06, 0, dz - 0.5, ox - W / 2 + 0.12, 2.2, dz + 0.5), M("vgDoorL", "#6a4428"));
      for (const [y0, y1] of [[0.25, 1.0], [1.2, 2.0]]) b.add(B(ox - W / 2 + 0.12, y0, dz - 0.38, ox - W / 2 + 0.14, y1, dz + 0.38), M("vgDoorP", "#5a3820"));
      b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(ox - W / 2 + 0.17, 1.05, dz + 0.38), M("vgKnob", "#d8b04a")); }
    b.build(plain, true); }
  const dress = Object.fromEntries(ROOM_KINDS.map((k) => [k, new THREE.Group()])) as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  // a pedestal desk: a lighter top with a green leather blotter, a drawer pedestal (raised on four feet, three drawers with brass
  // knobs) at each end and an open kneehole between them (the one sitting behind it shows through), a rail under the top
  const desk = (b: Batch, x: number, z: number, w: number, d: number, col: string, y = DESK.y) => { const m = M("vgDesk" + col, col), top = M("vgDeskTop" + col, "#8a5c36"), drw = M("vgDrawer" + col, "#6a4228"), brs = M("vgBrass", "#c89a40");
    b.add(B(ox + x - w / 2 - 0.03, y - 0.05, z - d / 2 - 0.03, ox + x + w / 2 + 0.03, y, z + d / 2 + 0.03), top);
    b.add(B(ox + x - w / 2 + 0.2, y, z - d / 2 + 0.12, ox + x + w / 2 - 0.2, y + 0.006, z + d / 2 - 0.12), M("vgBlotter", "#2e4a3a"));
    const pw = Math.min(0.46, w * 0.28), fz = z - d / 2;
    for (const sx of [-1, 1]) { const x0 = ox + x + sx * (w / 2 - pw / 2 - 0.02);
      b.add(B(x0 - pw / 2, 0.09, z - d / 2 + 0.02, x0 + pw / 2, y - 0.05, z + d / 2 - 0.02), m);
      for (const fx of [-1, 1]) for (const fz2 of [-1, 1]) b.add(B(x0 + fx * (pw / 2 - 0.04) - 0.035, 0, z + fz2 * (d / 2 - 0.08) - 0.035, x0 + fx * (pw / 2 - 0.04) + 0.035, 0.09, z + fz2 * (d / 2 - 0.08) + 0.035), m);
      const dh = (y - 0.05 - 0.09) / 3; for (let k = 0; k < 3; k++) { const y0 = 0.09 + k * dh + 0.015;
        b.add(B(x0 - pw / 2 + 0.03, y0, fz - 0.004, x0 + pw / 2 - 0.03, y0 + dh - 0.03, fz + 0.022), drw);
        b.add(new THREE.SphereGeometry(0.022, 8, 6).translate(x0, y0 + (dh - 0.03) / 2, fz - 0.012), brs); } }
    b.add(B(ox + x - w / 2 + pw + 0.04, y - 0.15, fz + 0.06, ox + x + w / 2 - pw - 0.04, y - 0.05, fz + 0.09), m); };
  const paperStack = (b: Batch, x: number, y: number, z: number, n: number, seed: number) => { for (let k = 0; k < n; k++) b.add(new THREE.BoxGeometry(0.3, 0.012, 0.22).rotateY((rr(k + seed) - 0.5) * 0.7).translate(ox + x + (rr(k * 3 + seed) - 0.5) * 0.05, y + 0.006 + k * 0.013, z), M("vgSheet" + (k % 3), ["#f2ead6", "#e8dcc0", "#f6f2e6"][k % 3])); };
  const envStack = (b: Batch, x: number, y: number, z: number, n: number, seed: number) => { for (let k = 0; k < n; k++) b.add(new THREE.BoxGeometry(0.24, 0.012, 0.15).rotateY((rr(k + seed) - 0.5) * 0.8).translate(ox + x + (rr(k * 5 + seed) - 0.5) * 0.18, y + 0.006 + k * 0.013, z + (rr(k * 7 + seed) - 0.5) * 0.12), lam("vgEnvM" + (k % 4), () => ({ map: envTex(k % 4) }))); };
  const wallPlane = (R: THREE.Object3D, mat: THREE.Material, inset: number, y0: number, y1: number) => {
    const pb = new THREE.PlaneGeometry(W - 2 * inset, y1 - y0); pb.rotateY(Math.PI); pb.translate(ox, (y0 + y1) / 2, z1 - inset); const mb = new THREE.Mesh(pb, mat); R.add(mb);
    for (const sx of [-1, 1]) { const ps = new THREE.PlaneGeometry(z1 - z0, y1 - y0); ps.rotateY(sx * Math.PI / 2); ps.translate(ox + sx * (W / 2 - inset), (y0 + y1) / 2, (z0 + z1) / 2); R.add(new THREE.Mesh(ps, mat)); } };
  const rug = (b: Batch, x: number, z: number, w: number, d: number, field: string, rim: string) => { b.add(B(ox + x - w / 2, 0, z - d / 2, ox + x + w / 2, 0.012, z + d / 2), M("vgRugR" + rim, rim)); b.add(B(ox + x - w / 2 + 0.12, 0.012, z - d / 2 + 0.12, ox + x + w / 2 - 0.12, 0.016, z + d / 2 - 0.12), M("vgRugF" + field, field)); };
  const frame = (R: THREE.Object3D, b: Batch, x: number, y: number, w: number, hh: number) => { b.add(B(ox + x - w / 2 - 0.07, y - hh / 2 - 0.07, z1 - 0.07, ox + x + w / 2 + 0.07, y + hh / 2 + 0.07, z1 - 0.02), M("vgFrameG", "#b08a3a"));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), lam("vgLandM", () => ({ map: landscapeTex() }))); p.rotation.y = Math.PI; p.position.set(ox + x, y, z1 - 0.075); R.add(p); };

  // ---- the parlor (1897): wallpaper above the wainscot, a marble mantel with a grate and brass fender, a landscape over it,
  // a buttoned armchair, a round table with a cloth and an oil lamp, a rug ----
  { const R = dress.parlor, b = new Batch();
    wallPlane(R, lam("vgPaperM", () => ({ map: rep(wallpaperTex(), 4, 2) })), 0.045, 1.0, h - 0.18);
    const mx = 1.2, marble = M("vgMarble", "#e4ddd0"), iron = M("vgIron", "#6a625c"), brass = M("vgBrass", "#c89a40");
    b.add(B(ox + mx - 0.85, 0, z1 - 0.4, ox + mx + 0.85, 1.15, z1 - 0.04), marble);
    b.add(B(ox + mx - 0.95, 1.15, z1 - 0.48, ox + mx + 0.95, 1.23, z1 - 0.04), marble);
    // the grate opening is filled: a cast-iron summer front with a brass rim, coal lumps in a basket in front, a fender
    b.add(B(ox + mx - 0.45, 0.12, z1 - 0.42, ox + mx + 0.45, 0.85, z1 - 0.4), iron); b.add(B(ox + mx - 0.5, 0.82, z1 - 0.44, ox + mx + 0.5, 0.88, z1 - 0.4), brass);
    for (let k = 0; k < 7; k++) b.add(B(ox + mx - 0.39 + k * 0.13 - 0.018, 0.16, z1 - 0.43, ox + mx - 0.39 + k * 0.13 + 0.018, 0.8, z1 - 0.41), M("vgBar", "#2e2a28"));
    b.add(B(ox + mx - 0.42, 0.14, z1 - 0.45, ox + mx + 0.42, 0.3, z1 - 0.41), M("vgCoal", "#26221f"));
    b.add(B(ox + mx - 0.9, 0, z1 - 0.72, ox + mx + 0.9, 0.12, z1 - 0.68), brass);
    for (const sx of [-1, 1]) b.add(B(ox + mx + sx * 0.9 - 0.02, 0, z1 - 0.72, ox + mx + sx * 0.9 + 0.02, 0.12, z1 - 0.4), brass);
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 12).translate(ox + mx - 0.6, 1.38, z1 - 0.25), brass); b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 12).translate(ox + mx + 0.6, 1.38, z1 - 0.25), brass);
    frame(R, b, mx, 2.25, 1.1, 0.8);
    // (no armchair: round 3 turned the chair out; a red block cut by the frame edge read as a slab)
    // (no round table either: its white cylinder was cut by the frame edge in shots at the right side)
    rug(b, 0, 0.8, 3.2, 3.0, "#6c302a", "#33404e");
    b.build(R, true); }
  // ---- The Sun's editorial room (1897): two desks heaped with papers and letters, the pigeonhole case, a hat stand ----
  { const R = dress.news, b = new Batch();
    desk(b, -0.3, 1.9, 1.8, 0.85, "#4a2e1c"); desk(b, 1.9, 2.9, 1.5, 0.8, "#4a2e1c");
    paperStack(b, -0.9, DESK.y, 1.9, 9, 1); paperStack(b, 0.35, DESK.y, 2.0, 6, 2); envStack(b, 2.15, DESK.y, 2.9, 10, 3); paperStack(b, 1.5, DESK.y, 2.95, 5, 4);
    b.add(B(ox - 2.9, 1.0, z1 - 0.32, ox - 0.9, 2.6, z1 - 0.02), M("vgCase", "#4a3020"));
    const pg = new THREE.PlaneGeometry(1.86, 1.46); pg.rotateY(Math.PI); pg.translate(ox - 1.9, 1.8, z1 - 0.33); b.add(pg, lam("vgPigeonM", () => ({ map: pigeonTex(), emissive: new THREE.Color("#141008") })));
    b.add(B(ox - 3.0, 0, z1 - 0.5, ox - 0.8, 1.0, z1 - 0.02), M("vgCaseLow", "#5a3a22"));
    // a green-shaded desk lamp on the near desk
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8).translate(ox - 1.05, DESK.y + 0.17, 2.15), M("vgBrass", "#c89a40")); b.add(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 16).translate(ox - 1.05, DESK.y + 0.38, 2.15), M("vgShade", "#2e6a4a"));
    // newspapers pinned on the back wall right of the case (files of the day's paper)
    for (const [x, y] of [[-0.3, 2.0], [0.25, 2.05]] as [number, number][]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), lam("vgNewsWall", () => ({ map: newsTex(false) }))); p.rotation.y = Math.PI; p.position.set(ox + x, y, z1 - 0.03); R.add(p); }
    b.build(R, true); }
  // ---- the schoolroom: a blackboard on the back wall, the teacher's desk with a globe, two rows of pupils' desks ----
  { const R = dress.school, b = new Batch();
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), lam("vgBoardM", () => ({ map: boardTex() }))); bd.rotation.y = Math.PI; bd.position.set(ox, 1.55, z1 - 0.03); R.add(bd);
    b.add(B(ox - 1.1, 0.9, z1 - 0.12, ox + 1.1, 0.94, z1 - 0.02), M("vgLedge", "#6a4a2e"));
    desk(b, 1.9, 2.8, 1.3, 0.7, "#6a4a2e");
    b.add(new THREE.CylinderGeometry(0.02, 0.06, 0.18, 10).translate(ox + 2.25, DESK.y + 0.09, 2.8), M("vgBrass", "#c89a40"));
    b.add(new THREE.SphereGeometry(0.16, 20, 14).translate(ox + 2.25, DESK.y + 0.34, 2.8), lam("vgGlobe", () => ({ color: "#4a7aa8" })));
    paperStack(b, 1.6, DESK.y, 2.8, 4, 9);
    const pw = M("vgPupilD", "#8a6440"), pi = M("vgPupilI", "#2c2a2c");
    for (const pz of [-0.9, 0.3]) for (const px of [-1.6, 0, 1.6]) { b.add(B(ox + px - 0.32, 0.64, pz - 0.22, ox + px + 0.32, 0.68, pz + 0.22), pw);
      for (const sx of [-1, 1]) b.add(B(ox + px + sx * 0.28 - 0.025, 0, pz - 0.18, ox + px + sx * 0.28 + 0.025, 0.64, pz + 0.18), pi);
      b.add(B(ox + px - 0.3, 0.38, pz - 0.6, ox + px + 0.3, 0.42, pz - 0.36), pw); for (const sx of [-1, 1]) b.add(B(ox + px + sx * 0.26 - 0.02, 0, pz - 0.58, ox + px + sx * 0.26 + 0.02, 0.38, pz - 0.38), pi); }
    b.build(R, true); }
  // ---- the family's living room at Christmas: a sofa, a decorated tree, a garland, a side lamp, a rug ----
  let garland!: THREE.Mesh;
  const hallTable = new THREE.Group();
  { const R = dress.home, b = new Batch();
    const sofa = M("vgSofa", "#4a6a8a"), cush = M("vgCush", "#5a7a9a");
    b.add(B(ox - 2.4, 0.08, z1 - 1.0, ox + 0.4, 0.45, z1 - 0.15), sofa); b.add(B(ox - 2.4, 0.45, z1 - 0.4, ox + 0.4, 1.05, z1 - 0.15), sofa);
    for (const sx of [-2.4, 0.4]) b.add(B(ox + sx - 0.15, 0.08, z1 - 1.0, ox + sx + 0.15, 0.68, z1 - 0.15), sofa);
    for (const cx of [-1.6, -0.4]) b.add(B(ox + cx - 0.55, 0.45, z1 - 0.95, ox + cx + 0.55, 0.58, z1 - 0.4), cush);
    for (const sx of [-2.3, 0.3]) for (const sz of [-0.95, -0.2]) b.add(B(ox + sx - 0.03, 0, z1 + sz - 0.03, ox + sx + 0.03, 0.08, z1 + sz + 0.03), M("vgSofaL", "#2a1e16"));
    // the tree: stacked cones on a trunk in a red pot, baubles, a star
    const tg = M("vgTree", "#2e6a3a"), tx = 2.2, tz = 3.0; for (const [y, r, hh] of [[0.35, 0.75, 1.0], [0.95, 0.58, 0.9], [1.5, 0.38, 0.75]] as [number, number, number][]) b.add(new THREE.ConeGeometry(r, hh, 14).translate(ox + tx, y + hh / 2, tz), tg);
    b.add(new THREE.CylinderGeometry(0.22, 0.18, 0.35, 12).translate(ox + tx, 0.175, tz), M("vgPot", "#b8322a"));
    for (let k = 0; k < 14; k++) { const a = k * 2.1, y = 0.55 + (k % 7) * 0.2, r = 0.66 - (k % 7) * 0.075; b.add(new THREE.SphereGeometry(0.055, 8, 6).translate(ox + tx + Math.sin(a) * r * 0.9, y, tz - Math.abs(Math.cos(a)) * r * 0.9), M("vgBall" + (k % 3), ["#d8322a", "#e0b030", "#e8e8f0"][k % 3])); }
    b.add(new THREE.OctahedronGeometry(0.12).translate(ox + tx, 2.32, tz), M("vgStar", "#f0c830"));
    // wrapped presents under the tree
    for (const [px, pz, s, c] of [[1.7, 2.6, 0.3, "#c8322a"], [2.6, 2.4, 0.26, "#2e6a9a"], [2.2, 2.3, 0.22, "#e0b030"]] as [number, number, number, string][]) { b.add(B(ox + px - s / 2, 0, pz - s / 2, ox + px + s / 2, s * 0.8, pz + s / 2), M("vgGift" + c, c)); b.add(B(ox + px - 0.02, 0, pz - s / 2 - 0.005, ox + px + 0.02, s * 0.8 + 0.005, pz + s / 2 + 0.005), M("vgRibbon", "#f2eee4")); }
    // a side lamp on a small table (screen right of the sofa)
    b.add(B(ox - 3.05, 0, z1 - 0.7, ox - 2.6, 0.6, z1 - 0.25), M("vgSide", "#6a4a2e")); b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8).translate(ox - 2.82, 0.8, z1 - 0.47), M("vgBrass", "#c89a40")); b.add(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 16).translate(ox - 2.82, 1.08, z1 - 0.47), M("vgLShade", "#f0e4c8"));
    frame(R, b, -1.0, 2.2, 0.9, 0.65);
    rug(b, 0, 1.0, 3.4, 3.2, "#8a6a4a", "#4a3424");
    b.build(R, true);
    const gar = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, (W - 0.4) * 160 / 1024), lam("vgGarlandM", () => ({ map: garlandTex(), transparent: false, alphaTest: 0.4 }))); gar.rotation.y = Math.PI; gar.position.set(ox, h - 0.45, z1 - 0.03); R.add(gar); garland = gar; }
  // ---- the appraisal hall (1997): royal blue drapes on every wall, an appraisal table with a white cloth, two light stands ----
  { const R = dress.hall, b = new Batch();
    wallPlane(R, lam("vgDrapeBlue", () => ({ map: rep(drapeTex("#2a4a8a"), 3, 1) })), 0.2, 0, h);
    // the appraisal table is its own group (hallTable) so a close shot can leave it out (St3.noTable)
    // round 3 group 5: was a featureless white box. Now a table you can read: four wooden legs, a cream cloth over the top that hangs
    // front and sides to a red hem band (the legs show below it), vertical fold strips down the front, a darker wooden edge under the top
    { const tb = new Batch(), x0 = ox - 0.95, x1 = ox + 0.95, za = 1.25, zb = 1.95, wood = M("vgTblWood", "#5a3a22"), cl = M("vgTblCloth", "#e9e1cd"), fold = M("vgTblFold", "#cdc3aa"), hem = M("vgTblHem", "#a82c2c"), edge = M("vgTblEdge", "#7a5030");
      for (const lx of [x0 + 0.07, x1 - 0.07]) for (const lz of [za + 0.07, zb - 0.07]) tb.add(B(lx - 0.045, 0, lz - 0.045, lx + 0.045, 0.74, lz + 0.045), wood);
      tb.add(B(x0 - 0.02, 0.72, za - 0.02, x1 + 0.02, 0.77, zb + 0.02), edge);
      tb.add(B(x0 - 0.04, 0.77, za - 0.04, x1 + 0.04, 0.795, zb + 0.04), cl);
      tb.add(B(x0 - 0.04, 0.4, za - 0.06, x1 + 0.04, 0.795, za - 0.035), cl); tb.add(B(x0 - 0.06, 0.4, za - 0.06, x0 - 0.035, 0.795, zb + 0.04), cl); tb.add(B(x1 + 0.035, 0.4, za - 0.06, x1 + 0.06, 0.795, zb + 0.04), cl);
      tb.add(B(x0 - 0.04, 0.4, za - 0.066, x1 + 0.04, 0.47, za - 0.06), hem); tb.add(B(x0 - 0.066, 0.4, za - 0.066, x0 - 0.06, 0.47, zb + 0.04), hem); tb.add(B(x1 + 0.06, 0.4, za - 0.066, x1 + 0.066, 0.47, zb + 0.04), hem);
      for (let k = 1; k < 10; k++) { const fx = x0 + (k * (x1 - x0)) / 10; tb.add(B(fx - 0.014, 0.47, za - 0.066, fx + 0.014, 0.78, za - 0.06), fold); }
      tb.build(hallTable, true); R.add(hallTable); }
    for (const sx of [-2.4, 2.4]) { b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 8).translate(ox + sx, 1.15, 3.0), M("vgStand", "#2a2a2e"));
      for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3; b.add(new THREE.BoxGeometry(0.03, 0.03, 0.55).rotateX(-0.6).rotateY(a).translate(ox + sx + Math.sin(a) * 0.15, 0.18, 3.0 + Math.cos(a) * 0.15), M("vgStand", "#2a2a2e")); }
      b.add(B(ox + sx - 0.22, 2.25, 2.85, ox + sx + 0.22, 2.6, 3.15), M("vgLampBox", "#2a2a2e")); b.add(B(ox + sx - 0.18, 2.29, 2.84, ox + sx + 0.18, 2.56, 2.85), new THREE.MeshBasicMaterial({ color: "#fff4d8" })); }
    b.build(R, true); }
  // ---- backstage: charcoal drapes, black road cases with metal corners, a work light on a stand ----
  { const R = dress.back, b = new Batch();
    wallPlane(R, lam("vgDrapeDark", () => ({ map: rep(drapeTex("#3a3640"), 3, 1) })), 0.2, 0, h);
    const caseM = M("vgCase2", "#26262a"), metal = M("vgMetal", "#a8a8b0");
    for (const [x, z, w, y0, hh] of [[-2.2, 2.6, 1.0, 0, 0.9], [-2.2, 2.6, 0.7, 0.9, 0.55]] as [number, number, number, number, number][]) { b.add(B(ox + x - w / 2, y0, z - 0.35, ox + x + w / 2, y0 + hh, z + 0.35), caseM);
      for (const sx of [-1, 1]) for (const yy of [y0 + 0.06, y0 + hh - 0.06]) b.add(B(ox + x + sx * (w / 2 - 0.04) - 0.04, yy - 0.05, z - 0.37, ox + x + sx * (w / 2 - 0.04) + 0.04, yy + 0.05, z - 0.34), metal); }
    b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.8, 8).translate(ox + 2.3, 1.4, 2.6), M("vgStand", "#2a2a2e")); b.add(new THREE.CylinderGeometry(0.25, 0.28, 0.05, 16).translate(ox + 2.3, 0.025, 2.6), M("vgStand", "#2a2a2e")); b.add(B(ox + 2.12, 2.75, 2.5, ox + 2.48, 3.0, 2.8), M("vgLampBox", "#2a2a2e"));
    b.add(B(ox + 2.15, 2.78, 2.49, ox + 2.45, 2.97, 2.5), new THREE.MeshBasicMaterial({ color: "#fff4d8" }));
    b.build(R, true); }
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.2, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, dress, plain, lamp, win, garland, hallTable };
}
export type { V3 };
