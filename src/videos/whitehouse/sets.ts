// The White House world's sets (place.ts says where). Sets carry no ink line, skies are closed, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V } from "../bridge/build";
import { M } from "../frozen/fsets";
import { SET, F1, SLAB0, F2, TOP, HOLE_X } from "./place";
import { noInk, skyCyl, rr } from "../monument/ssets";
import { glow } from "../frozen/fsets";

export const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), 0, true);
export const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
/** a round-ended rod from a to b */
export const rod = (a: THREE.Vector3, c: THREE.Vector3, r: number) => { const d = c.clone().sub(a), g = new THREE.CapsuleGeometry(r, d.length(), 4, 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); return g; };
const prism = (pts: [number, number][], z0: number, z1: number) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0); };

const white = () => M("whWhite", "#f6f3ea"), shadeW = () => M("whTrim", "#d9d3c2"), glass = () => M("whGlass", "#4c6c8c"), stone = () => M("whStone", "#b6a78c");

/** one tall window on a wall face at z (trim, glass, bars, a small hood) */
const win = (b: Batch, x: number, y: number, z: number, w = 0.8, h = 1.5, pane: THREE.Material = glass()) => {
  b.add(B(x - w / 2 - 0.09, y - 0.09, z - 0.06, x + w / 2 + 0.09, y + h + 0.09, z), shadeW());
  b.add(B(x - w / 2, y, z - 0.08, x + w / 2, y + h, z - 0.06), pane);
  b.add(B(x - 0.025, y, z - 0.1, x + 0.025, y + h, z - 0.08), white()); b.add(B(x - w / 2, y + h * 0.5 - 0.025, z - 0.1, x + w / 2, y + h * 0.5 + 0.025, z - 0.08), white());
  b.add(B(x - w / 2 - 0.17, y + h + 0.1, z - 0.16, x + w / 2 + 0.17, y + h + 0.22, z), white()); };
const balustrade = (b: Batch, x0: number, x1: number, y: number, z: number) => { b.add(B(x0, y, z - 0.08, x1, y + 0.1, z + 0.12), white()); for (let x = x0 + 0.14; x < x1 - 0.05; x += 0.26) b.add(cyl(0.05, 0.07, 0.34, x, y + 0.27, z, 8), white()); b.add(B(x0, y + 0.44, z - 0.1, x1, y + 0.56, z + 0.14), white()); };

export type HouseSet = { group: THREE.Group; closed: THREE.Group; portico: THREE.Group; broke: THREE.Group; fresh: THREE.Group; cracks: THREE.Group; fire: THREE.Group; flames: THREE.Mesh[] };
export function buildHouse(): HouseSet {
  const G = new THREE.Group(), common = new Batch(), sub = () => { const g = new THREE.Group(); G.add(g); return g; };
  const ox = SET.house[0];
  skyCyl(G, "today", "#4a86c8", ox, 0, 400, 260, -30);
  // lawn, the drive, low hedges and flower beds in front
  common.add(B(-80, -0.3, -40, 80, 0, 60), M("whLawn", "#5f9a46"));
  common.add(B(-80, 0, -5.4, 80, 0.012, -3.6), M("whDrive", "#cfc2a4"));
  for (let k = -9; k <= 9; k++) { const x = k * 0.75, s = new THREE.IcosahedronGeometry(0.34, 1).translate(x, 0.2, -2.6 + 0.1 * rr(k)); common.add(s, M("whHedge", "#3f7a36")); for (let j = 0; j < 3; j++) common.add(new THREE.IcosahedronGeometry(0.07, 0).translate(x - 0.2 + j * 0.2, 0.46 + 0.05 * rr(k * 7 + j), -2.88), M("whFlower" + (j % 2), j % 2 ? "#f4f0e6" : "#d8463c")); }
  for (const [x, z, s] of [[-9.5, -1.5, 1.2], [9.8, -1, 1.35], [-14, 6, 1.6], [14.5, 5, 1.5]]) { common.add(cyl(0.18, 0.24, 1.8 * s, x, 0.9 * s, z, 8), M("whBark", "#5a3e2a")); for (const [dx, dy, r] of [[0, 2.5, 1.2], [-0.7, 1.9, 0.8], [0.7, 2.0, 0.85], [0.1, 3.3, 0.8]]) common.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z), M("whLeaf", "#3c7a34")); }
  // the wings either side of the center
  for (const s of [-1, 1]) { common.add(B(s * 2.4, 0, 0, s * 9, TOP + 0.35, 2.6), white()); common.add(B(s * 3.55, 0, -0.05, s * 9.05, F1 + 0.15, 0), shadeW());
    for (let i = 0; i < 4; i++) { const x = s * (4.2 + i * 1.35); win(common, x, 1.0, 0); win(common, x, 3.55, 0, 0.8, 1.4); }
    balustrade(common, Math.min(s * 3.55, s * 9), Math.max(s * 3.55, s * 9), TOP + 0.35, 0); }
  // the step, the cornice over the center
  common.add(B(-3.6, 0, -0.55, 3.6, F1 * 0.5, 0.0), shadeW()); common.add(B(-3.4, F1 * 0.5, -0.4, 3.4, F1, 0.0), white());
  common.add(B(-3.5, TOP, -0.45, 3.5, TOP + 0.35, 2.7), white()); common.add(B(-3.5, TOP + 0.02, -0.47, 3.5, TOP + 0.1, -0.45), shadeW());
  // the pediment and a flag above it
  common.add(prism([[-3.4, TOP + 0.35], [3.4, TOP + 0.35], [0, TOP + 1.55]], -0.35, 0.3), white());
  common.add(prism([[-2.6, TOP + 0.47], [2.6, TOP + 0.47], [0, TOP + 1.33]], -0.37, -0.34), shadeW());
  common.add(B(-2.4, F1 - 0.2, 2.4, 2.4, TOP, 2.6), white());
  common.build(G, true);
  // portico columns (the north portico; not there in 1814)
  const portico = sub(); { const b = new Batch(); for (const x of [-3.12, -2.62, 2.62, 3.12]) { b.add(cyl(0.17, 0.2, TOP - F1 - 0.3, x, (TOP + F1) / 2, -0.25, 20), white()); b.add(B(x - 0.23, F1, -0.5, x + 0.23, F1 + 0.16, 0), shadeW()); b.add(B(x - 0.23, TOP - 0.16, -0.5, x + 0.23, TOP, 0), white()); } b.build(portico, true); }
  // ---- closed front ----
  const closed = sub(); { const b = new Batch(); b.add(B(-3.55, 0, 0, 3.55, TOP, 0.3), white()); for (const x of [-1.6, 0, 1.6]) win(b, x, 3.55, 0, 0.8, 1.4); for (const x of [-1.6, 1.6]) win(b, x, 1.0, 0);
    b.add(B(-0.62, F1, -0.08, 0.62, 2.5, 0), shadeW()); b.add(B(-0.5, F1, -0.1, 0.5, 2.38, -0.08), M("whDoor", "#2e3a46")); b.add(B(-0.01, F1, -0.11, 0.01, 2.38, -0.1), shadeW()); for (const x of [-0.12, 0.12]) b.add(new THREE.SphereGeometry(0.045, 8, 6).translate(x, 1.35, -0.12), M("whBrass", "#e0b84a")); b.build(closed, true); }
  // ---- cut open: two rooms; the upstairs floor either whole or broken by the piano's leg ----
  const edges = (b: Batch) => { for (const s of [-1, 1]) { b.add(B(s * 2.4, F1, -0.02, s * 2.56, TOP, 0.3), stone()); for (let y = F1 + 0.3; y < TOP; y += 0.42) b.add(B(s * 2.395, y, -0.03, s * 2.565, y + 0.03, 0), M("whMortar", "#857863")); } };
  const rooms = (b: Batch, up: string, low: string) => { b.add(B(-2.4, F2, 2.3, 2.4, TOP, 2.4), M("whUp" + up, up)); b.add(B(-2.4, F1, 2.3, 2.4, SLAB0, 2.4), M("whLow" + low, low));
    for (const s of [-1, 1]) { b.add(B(s * 2.36, F2, 0.3, s * 2.4, TOP, 2.3), M("whUp" + up, up)); b.add(B(s * 2.36, F1, 0.3, s * 2.4, SLAB0, 2.3), M("whLow" + low, low)); }
    for (const x of [-1.5, 1.5]) { win(b, x, F2 + 0.55, 2.3, 0.7, 1.4, M("whPaneL", "#cfe4f4")); win(b, x, F1 + 0.65, 2.3, 0.7, 1.3, M("whPaneL", "#cfe4f4")); }
    b.add(B(-2.4, F2 + 0.45, 2.27, 2.4, F2 + 0.52, 2.3), white()); b.add(B(-2.4, F1 + 0.55, 2.27, 2.4, F1 + 0.62, 2.3), white());
    b.add(B(-2.4, F1 - 0.05, 0, 2.4, F1, 2.4), M("whFloor", "#9a6a40")); edges(b); };
  const slab = (b: Batch, x0: number, x1: number) => { b.add(B(x0, F2 - 0.1, 0, x1, F2, 2.4), M("whBoard", "#b07a46")); b.add(B(x0, SLAB0 + 0.1, 0.06, x1, F2 - 0.1, 2.4), M("whJoist", "#7a5434")); b.add(B(x0, SLAB0, 0, x1, SLAB0 + 0.1, 2.4), M("whPlaster", "#f2ead8"));
    for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.42) b.add(B(x, SLAB0 + 0.1, 0.02, x + 0.14, F2 - 0.1, 0.06), M("whJoistE", "#a87c50")); };
  const broke = sub(); { const b = new Batch(), h = HOLE_X, wd = M("whSplint", "#e0b074"); rooms(b, "#b9cdb0", "#c98a72");
    slab(b, -2.4, h - 0.42); slab(b, h + 0.42, 2.4);
    // the hole: the joist space behind it, the ceiling under it still there but cracked
    b.add(B(h - 0.42, SLAB0, 0.5, h + 0.42, F2 - 0.04, 2.4), M("whCavity", "#4a3222")); b.add(B(h - 0.42, SLAB0, 0, h + 0.42, SLAB0 + 0.1, 0.5), M("whPlaster", "#f2ead8"));
    // splintered boards around the hole, jagged plaster
    for (let k = 0; k < 9; k++) { const s = k % 2 ? -1 : 1, x = h + s * (0.24 + 0.2 * rr(k)), len = 0.3 + 0.25 * rr(k + 3), y = F2 - 0.06 + 0.02 * (k % 3); b.add(prism([[x, y - 0.05], [x + s * 0.2, y - 0.02], [x + s * 0.18, y + 0.04], [x - s * len * 0.35, y + len * 0.55]], 0.0 + 0.05 * (k % 4), 0.07 + 0.05 * (k % 4)), wd); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = h + s * 0.42, y = SLAB0 + 0.14 + k * 0.13; b.add(prism([[x + s * 0.02, y], [x - s * (0.1 + 0.1 * rr(k + s)), y + 0.06], [x + s * 0.02, y + 0.12]], 0, 0.3), wd); }
    // cracks running out across the dining-room ceiling and down the back wall
    const ink = M("whCrack", "#3a2a22"), crack = (pts: [number, number][], z: number, r = 0.022) => { for (let i = 1; i < pts.length; i++) b.add(rod(V(pts[i - 1][0], pts[i - 1][1], z), V(pts[i][0], pts[i][1], z), r), ink); };
    crack([[h - 0.2, SLAB0 + 0.06], [h - 0.65, SLAB0 + 0.02], [h - 0.85, SLAB0 + 0.08], [h - 1.25, SLAB0 + 0.04]], -0.02);
    crack([[h + 0.2, SLAB0 + 0.05], [h + 0.7, SLAB0 + 0.08], [h + 1.0, SLAB0 + 0.02], [h + 1.6, SLAB0 + 0.07]], -0.02);
    crack([[h, SLAB0], [h + 0.18, SLAB0 - 0.35], [h + 0.02, SLAB0 - 0.6], [h + 0.25, SLAB0 - 0.95]], 2.28, 0.018); crack([[h + 0.18, SLAB0 - 0.35], [h + 0.5, SLAB0 - 0.45]], 2.28, 0.014);
    b.build(broke, true); }
  const fresh = sub(); { const b = new Batch(), red = M("whSteel", "#b8503a"); rooms(b, "#e6dcc0", "#b8ccd8"); slab(b, -2.4, 2.4);
    // the new steel frame inside the old stone: red-painted columns and beams
    for (const x of [-2.24, 0, 2.24]) b.add(B(x - 0.07, F1, 0.1, x + 0.07, TOP, 0.24), red);
    for (const y of [SLAB0 + 0.17, TOP - 0.2]) b.add(B(-2.36, y, 0.04, 2.36, y + 0.2, 0.2), red);
    b.build(fresh, true); }
  // ---- cracks on the closed front ----
  const cracks = sub(); { const b = new Batch(), ink = M("whCrack", "#3a2a22"); for (const pts of [[[-0.9, 5.8], [-0.75, 5.1], [-1.0, 4.4], [-0.8, 3.7], [-0.95, 3.0], [-0.75, 2.3]], [[2.2, 5.8], [2.05, 5.2], [2.25, 4.7], [2.05, 4.1]], [[0.8, 0.45], [0.95, 1.1], [0.72, 1.7], [0.9, 2.45]]] as [number, number][][]) for (let i = 1; i < pts.length; i++) b.add(rod(V(pts[i - 1][0], pts[i - 1][1], -0.02), V(pts[i][0], pts[i][1], -0.02), 0.035), ink); b.build(cracks, true); }
  // ---- the 1814 fire: windows lit orange, flames off the roof, smoke ----
  const fire = sub(), flames: THREE.Mesh[] = []; { const og = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.3, 0.01) }), ye = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.85, 0.03) });
    const pane = (x: number, y: number, w: number, h: number) => { const m = new THREE.Mesh(B(x - w / 2, y, -0.125, x + w / 2, y + h, -0.11), og); fire.add(m); };
    for (const x of [-1.6, 0, 1.6]) pane(x, 3.57, 0.76, 1.36); for (const x of [-1.6, 1.6]) pane(x, 1.02, 0.76, 1.46); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { pane(s * (4.2 + i * 1.35), 1.02, 0.76, 1.46); pane(s * (4.2 + i * 1.35), 3.57, 0.76, 1.36); }
    for (let k = 0; k < 16; k++) { const x = -5 + k * 0.66 + 0.2 * rr(k), y = Math.abs(x) < 3.4 ? TOP + 0.5 + 1.0 * (1 - Math.abs(x) / 3.4) : TOP + 0.8; const c = new THREE.ConeGeometry(0.3, 1.1 + 0.8 * rr(k + 2), 7); c.translate(0, (1.1 + 0.8 * rr(k + 2)) / 2, 0); const m = new THREE.Mesh(c, k % 3 ? og : ye); m.position.set(x, y - 0.2, -0.1 + 0.3 * (k % 3)); fire.add(m); flames.push(m); } }
  // the night: a dark sky over the day one, and the fire's glow on the front, the roof and the lawn
  { const r = 200, top = new THREE.Color("#05071a"), low = new THREE.Color("#2a1830"), g = new THREE.SphereGeometry(r, 48, 24), pos = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const c = low.clone().lerp(top, Math.min(1, Math.max(0, pos.getY(i) / (r * 0.3)))); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.position.set(ox, 0, 0); sky.renderOrder = -4; fire.add(sky);
    const halo = (x: number, y: number, z: number, s: number, k: number) => { const h = glow(new THREE.Color(1.0 * k, 0.36 * k, 0.05 * k), s); h.position.set(x, y, z); fire.add(h); };
    for (const x of [-4.8, -1.6, 0, 1.6, 4.8]) { halo(x, 1.7, -0.35, 2.4, 0.26); halo(x, 4.2, -0.35, 2.4, 0.26); }
    for (const x of [-5, -2.5, 0, 2.5, 5]) halo(x, TOP + 1.0, -0.5, 3.4, 0.22); }
  noInk(G); return { group: G, closed, portico, broke, fresh, cracks, fire, flames };
}

/** the rooms: a plain box per room, each dressed for its line (0 Blue Room, 20 bath, 40 hall, 60 joists, 80 study, 100 souvenirs) */
export type RoomSet = { group: THREE.Group; lamp: THREE.PointLight };
export function buildRooms(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], b = new Batch(), gold = M("whGold", "#e0b446"), trim = M("whTrim2", "#f2ecdc"), wood = M("whFloor", "#9a6a40"), dk = M("whDkWood", "#5a3a24"), pane = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.08, 1.25) });
  const walls = ["#3c6cb0", "#bcd8d4", "#cbb58e", "#c8ac84", "#e2cf90", "#c4ccd2"];
  walls.forEach((col, i) => { const x = ox + i * 20, z1 = 3.6, wall = M("whWall" + i, col);
    for (let k = -8; k < 8; k++) b.add(B(x + k * 0.5, -0.1, -8, x + k * 0.5 + 0.49, 0, z1), k % 2 ? wood : M("whFloorB", "#8a5c36"));
    b.add(B(x - 4, 0, z1, x + 4, 5.6, z1 + 0.1), wall); b.add(B(x - 4.1, 0, -8, x - 4, 5.6, z1), wall); b.add(B(x + 4, 0, -8, x + 4.1, 5.6, z1), wall); b.add(B(x - 4, 5.6, -8, x + 4, 5.7, z1), M("whCeil", "#ece6d6"));
    b.add(B(x - 4, 0, z1 - 0.06, x + 4, 0.14, z1), trim); if (i !== 3) b.add(B(x - 4, 0.95, z1 - 0.06, x + 4, 1.03, z1), i === 0 ? gold : trim);
    const window_ = (wx: number) => { b.add(B(wx - 0.55, 1.2, z1 - 0.04, wx + 0.55, 3.3, z1 - 0.02), pane); for (const dx of [-0.58, -0.02, 0.54]) b.add(B(wx + dx, 1.15, z1 - 0.08, wx + dx + 0.05, 3.35, z1 - 0.04), trim); for (const y of [1.15, 2.25, 3.3]) b.add(B(wx - 0.62, y, z1 - 0.09, wx + 0.62, y + 0.06, z1 - 0.04), trim); };
    if (i === 0) { for (const s of [-1, 1]) { window_(x + s * 2.0); b.add(B(x + s * 2.55, 0.9, z1 - 0.2, x + s * 2.95, 3.6, z1 - 0.06), gold); b.add(B(x + s * 1.3, 3.35, z1 - 0.2, x + s * 2.95, 3.62, z1 - 0.06), gold); } b.add(B(x - 4, 4.6, z1 - 0.1, x + 4, 4.75, z1), gold); }
    if (i === 1) { for (let y = 0.25; y < 2.2; y += 0.34) b.add(B(x - 4, y, z1 - 0.012, x + 4, y + 0.015, z1), trim); for (let tx = -3.8; tx < 4; tx += 0.34) b.add(B(x + tx, 0, z1 - 0.012, x + tx + 0.015, 2.2, z1), trim); window_(x - 1.7); }
    if (i === 2) { // the sagging hall: cracked plaster walls
      const ink = M("whCrack", "#3a2a22"); for (const pts of [[[0.2, 4.4], [0.45, 3.6], [0.15, 2.9], [0.5, 2.2], [0.3, 1.5], [0.55, 1.05]], [[0.45, 3.6], [1.0, 3.3], [1.35, 3.45]], [[0.15, 2.9], [-0.45, 2.6], [-0.7, 2.75]], [[-1.9, 4.4], [-1.7, 3.8], [-2.0, 3.2]]]) for (let k = 1; k < pts.length; k++) b.add(rod(V(x + pts[k - 1][0], pts[k - 1][1], z1 - 0.01), V(x + pts[k][0], pts[k][1], z1 - 0.01), 0.03), ink);
 }
    if (i === 4) { window_(x - 1.8); window_(x + 1.8); }
    if (i === 5) { for (const y of [1.4, 2.2]) { b.add(B(x - 2.6, y, z1 - 0.45, x + 2.6, y + 0.07, z1), dk); for (let k = 0; k < 14; k++) b.add(B(x - 2.4 + k * 0.36, y + 0.07, z1 - 0.34, x - 2.4 + k * 0.36 + 0.26, y + 0.19 + 0.06 * (k % 3), z1 - 0.1), M("whScrap" + (k % 3), ["#a8503a", "#d8c8a4", "#7a5434"][k % 3])); } }
  });
  b.build(G, true);
  const lamp = new THREE.PointLight("#ffdcaa", 3, 14, 1.3); lamp.position.set(ox, 3.6, -1.5); G.add(lamp);
  noInk(G); return { group: G, lamp };
}

/** the emptied house: the white outer walls (stone inside), every window open to the sky, a dirt floor, the portico kept */
export type ShellSet = { group: THREE.Group; front: THREE.Group; open: THREE.Group };
export function buildShell(): ShellSet {
  const G = new THREE.Group(), ox = SET.shell[0];
  let b = new Batch();
  skyCyl(G, "today", "#4a86c8", ox, 0, 400, 260, -30);
  b.add(B(ox - 60, -0.3, -40, ox + 60, -0.02, 60), M("whLawn", "#5f9a46")); b.add(B(ox - 5.5, -0.02, 0, ox + 5.5, 0.0, 10), M("whDirt", "#a07c52"));
  for (let k = 0; k < 60; k++) { const x = ox - 5 + 10 * rr(k), z = 0.6 + 9 * rr(k + 100), s = 0.05 + 0.1 * rr(k + 7); b.add(new THREE.IcosahedronGeometry(s, 0).translate(x, s * 0.5, z), M("whClod" + (k % 2), k % 2 ? "#8a6a46" : "#b89c74")); }
  /** a wall along x (ax = true) or z at `c`, with two rows of window holes; `inward` = which way its stone face looks */
  const wall = (ax: boolean, c: number, u0: number, u1: number, inward: number, n: number) => {
    const add = (ua: number, ub: number, y0: number, y1: number) => { const put = (d0: number, d1: number, m: THREE.Material) => b.add(ax ? B(ox + ua, y0, d0, ox + ub, y1, d1) : B(ox + d0, y0, ua, ox + d1, y1, ub), m);
      put(c + inward * 0.12, c + inward * 0.3, stone()); put(c - inward * 0.12, c + inward * 0.12, white());
      for (let y = y0 + 0.36; y < y1; y += 0.36) put(c + inward * 0.3, c + inward * 0.31, M("whMortar", "#857863")); };
    const step = (u1 - u0) / n;
    add(u0, u1, 0, 1.0); add(u0, u1, 2.5, 3.6); add(u0, u1, 5.0, 6.0);
    for (let i = 0; i <= n; i++) { const a = Math.max(u0, u0 + i * step - step * 0.22), z = Math.min(u1, u0 + i * step + step * 0.22); add(a, z, 1.0, 2.5); add(a, z, 3.6, 5.0); } };
  wall(true, 10, -5.5, 5.5, -1, 5); wall(false, -5.5, 0, 10, 1, 4); wall(false, 5.5, 0, 10, -1, 4);
  b.build(G, true);
  // the front wall with the north portico outside it; `open` is bare dirt in their place, for a camera standing back there
  const front = new THREE.Group(), open = new THREE.Group(); G.add(front, open); b = new Batch();
  wall(true, 0, -5.5, 5.5, 1, 5);
  for (const x of [-2.2, -1.1, 1.1, 2.2]) b.add(cyl(0.2, 0.24, 5.6, ox + x, 2.8, -1.0, 20), white());
  b.add(B(ox - 2.6, 5.6, -1.35, ox + 2.6, 6.0, 0.1), white()); b.add(prism([[-2.7, 6.0], [2.7, 6.0], [0, 7.1]], -1.3, -0.7).translate(ox, 0, 0), white());
  b.build(front, true);
  { const o = new Batch(); o.add(B(ox - 5.5, -0.02, -9, ox + 5.5, 0.0, 0), M("whDirt", "#a07c52")); for (let k = 0; k < 70; k++) { const x = ox - 4 + 8 * rr(k + 3), z = -5 + 6 * rr(k + 200), s = 0.04 + 0.09 * rr(k + 9); o.add(new THREE.IcosahedronGeometry(s, 0).translate(x, s * 0.5, z), M("whClod" + (k % 2), k % 2 ? "#8a6a46" : "#b89c74")); } o.build(open, true); }
  noInk(G); open.visible = false; return { group: G, front, open };
}

/** across the street: Blair House, a pale yellow townhouse with green shutters and a stoop, brick neighbours */
export type StreetSet = { group: THREE.Group };
export function buildStreet(): StreetSet {
  const G = new THREE.Group(), b = new Batch(), ox = SET.street[0];
  skyCyl(G, "today", "#4a86c8", ox, 0, 400, 260, -30);
  b.add(B(ox - 60, -0.3, -40, ox + 60, -0.04, 60), M("whRoad", "#6c6a6e")); b.add(B(ox - 60, -0.04, 0.6, ox + 60, 0.0, 6), M("whWalk", "#cfc6b4")); b.add(B(ox - 60, -0.03, -4.2, ox + 60, -0.02, -4.0), M("whLine", "#f0d860"));
  const house = (x: number, w: number, h: number, col: string, door: boolean) => { b.add(B(ox + x - w / 2, 0, 3.4, ox + x + w / 2, h, 6), M("whB" + col, col)); b.add(B(ox + x - w / 2 - 0.1, h, 3.3, ox + x + w / 2 + 0.1, h + 0.25, 6), M("whTrim2", "#f2ecdc"));
    const n = Math.floor(w / 1.3); for (let i = 0; i < n; i++) { const wx = ox + x - w / 2 + (i + 0.5) * (w / n); for (const y of door ? [3.0, 4.8] : [1.0, 3.0, 4.8]) if (y + 1.2 < h) { win(b, wx, y, 3.4, 0.6, 1.15); for (const s of [-1, 1]) b.add(B(wx + s * 0.4 - 0.08, y, 3.34, wx + s * 0.4 + 0.08, y + 1.15, 3.4), M("whShut", "#2e5a40")); } }
    if (door) { b.add(B(ox + x - 0.75, 0.45, 3.3, ox + x + 0.75, 2.75, 3.4), M("whTrim2", "#f2ecdc")); b.add(B(ox + x - 0.55, 0.45, 3.26, ox + x + 0.55, 2.45, 3.3), M("whDoorG", "#26463a")); b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(ox + x - 0.3, 1.35, 3.24), M("whBrass", "#e0b84a")); b.add(B(ox + x - 1.0, 2.75, 3.1, ox + x + 1.0, 2.95, 3.4), M("whTrim2", "#f2ecdc"));
      for (let k = 0; k < 3; k++) b.add(B(ox + x - 1.2 + k * 0.1, k * 0.15, 2.3 + k * 0.35, ox + x + 1.2 - k * 0.1, (k + 1) * 0.15, 3.4), M("whStep", "#b8b0a0"));
      for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(0.13, 12, 8).translate(ox + x + s * 0.95, 2.0, 3.24), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.3, 0.8) })); } } };
  house(0, 5.4, 6.6, "#efdca0", true); house(-5.6, 5.4, 5.6, "#a85a40", false); house(5.6, 5.4, 6.0, "#b86a48", false);
  b.add(cyl(0.05, 0.08, 3.2, ox - 2.9, 1.6, 1.2, 10), M("whIron", "#26262c")); b.add(new THREE.SphereGeometry(0.2, 12, 8).translate(ox - 2.9, 3.35, 1.2), M("whLampG", "#f8f0d0"));
  b.build(G, true); noInk(G); return { group: G };
}
