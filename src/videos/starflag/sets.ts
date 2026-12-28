// The sets, all at the origin, one switched on per shot: a parlor, a fort on a morning, the bay at night, a churchyard, a museum
// hall. No ink line on sets; every post and leg reaches the floor.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { rep } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { skyTex, brickTex, paperTex, floorTex, groundTex, seaTex } from "./paint";

export type SetName = "parlor" | "fort" | "bay" | "grave" | "museum";
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile);
const plane = (w: number, h: number, mat: THREE.Material, p: [number, number, number], rx = 0, ry = Math.PI) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...p); m.rotation.set(rx, ry, 0); return m; };
const flat = (tex: THREE.Texture) => new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false });
const ground = (g: THREE.Group, mat: THREE.Material, z = 0, d = 120) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(120, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.002, z); g.add(m); };
const tree = (b: Batch, x: number, z: number, s: number) => { b.add(new THREE.CylinderGeometry(0.12 * s, 0.17 * s, 1.4 * s, 8).translate(x, 0.7 * s, z), M("sfTrunk", "#5a3e2a"));
  for (const [dx, dy, r, c] of [[0, 2.1, 0.95, "#4e7a38"], [-0.55, 1.75, 0.65, "#5a883e"], [0.55, 1.8, 0.68, "#46702e"]] as [number, number, number, string][]) b.add(new THREE.SphereGeometry(r * s, 14, 10).translate(x + dx * s, dy * s, z), M("sfLeaf" + c, c)); };

export function buildSets() {
  const G = new THREE.Group();
  const sets = Object.fromEntries((["parlor", "fort", "bay", "grave", "museum"] as SetName[]).map((k) => [k, new THREE.Group()])) as Record<SetName, THREE.Group>;
  for (const g of Object.values(sets)) G.add(g);
  { const g = sets.parlor, b = new Batch(), wood = M("sfWood", "#6a4428"), brass = M("sfBrass", "#c89a40");
    g.add(plane(14, 6, lam("sfWallM", () => ({ map: rep(paperTex(), 9, 4) })), [0, 3, 1.9]));
    ground(g, lam("sfFloorM", () => ({ map: rep(floorTex(), 40, 40) })));
    b.add(B(-7, 0, 1.82, 7, 0.55, 1.9), M("sfWain", "#7a5434")); b.add(B(-7, 0.55, 1.8, 7, 0.62, 1.9), M("sfWainT", "#5a3a22"));
    // the rod the flag hangs from, on two brackets
    b.add(B(-2.1, 3.6, 1.58, 2.1, 3.66, 1.64), brass); for (const x of [-2.0, 2.0]) b.add(B(x - 0.03, 3.6, 1.64, x + 0.03, 3.66, 1.9), brass);
    // a muted rug with a border
    b.add(B(-1.9, 0, -1.4, 1.9, 0.012, 1.2), M("sfRugR", "#33404e")); b.add(B(-1.72, 0.012, -1.22, 1.72, 0.016, 1.02), M("sfRugF", "#7a3a30"));
    // a tall window each side and a chair at the screen-right edge
    for (const x of [-3.0, 3.0]) { b.add(B(x - 0.6, 0.9, 1.84, x + 0.6, 3.2, 1.9), wood); g.add(plane(1.0, 2.1, new THREE.MeshBasicMaterial({ color: "#cfe0ea" }), [x, 2.05, 1.83])); b.add(B(x - 0.02, 1.0, 1.8, x + 0.02, 3.1, 1.83), wood); b.add(B(x - 0.5, 2.03, 1.8, x + 0.5, 2.08, 1.83), wood); }
    b.build(g, true); }
  { const g = sets.fort, b = new Batch(), brick = lam("sfBrickM", () => ({ map: brickTex() }));
    g.add(plane(160, 90, flat(skyTex("Dawn", [[0, "#5a7ab8"], [0.55, "#b8b4cc"], [0.78, "#f8c890"], [1, "#ffe0a8"]], "rgba(255,240,220,0.55)")), [0, 26, 60]));
    ground(g, lam("sfGrassM", () => ({ map: rep(groundTex("G", "#6a8a44"), 40, 40) })));
    b.add(B(-14, 0, 3.4, 14, 1.3, 4.2, 1.6), brick); b.add(B(-14, 1.3, 3.3, 14, 1.45, 4.3), M("sfCap", "#d0c4aa"));
    for (const x of [-6, 5.4]) { b.add(B(x - 1.1, 1.3, 4.4, x + 1.1, 2.5, 6, 1.6), brick); b.add(new THREE.ConeGeometry(1.8, 1.0, 4).rotateY(Math.PI / 4).translate(x, 3.0, 5.2), M("sfRoof", "#4a3a3e")); }
    b.add(new THREE.CylinderGeometry(0.055, 0.09, 8.4, 10).translate(1.25, 4.2, 3.0), M("sfPole", "#e8e2d4")); b.add(new THREE.SphereGeometry(0.12, 10, 8).translate(1.25, 8.45, 3.0), M("sfBrass", "#c89a40"));
    b.build(g, true); }
  // the bay's morning sky, in front of the night one, shown in dawn light only (Key saw it the morning after)
  const morning = plane(200, 110, flat(skyTex("Dawn", [[0, "#5a7ab8"], [0.55, "#b8b4cc"], [0.78, "#f8c890"], [1, "#ffe0a8"]], "rgba(255,240,220,0.55)")), [0, 32, 69.8]);
  sets.bay.add(morning);
  { const g = sets.bay, b = new Batch();
    g.add(plane(200, 110, flat(skyTex("Night", [[0, "#10142e"], [0.6, "#2a2c58"], [0.85, "#6a4a6a"], [1, "#a86a60"]], "rgba(120,110,140,0.35)")), [0, 32, 70]));
    ground(g, lam("sfSeaM", () => ({ map: rep(seaTex(), 30, 30) })));
    // the fort on its point, far off: a low wall with lit embrasures
    b.add(B(-9, 0, 30, 9, 1.8, 34), M("sfFarFort", "#6a4a4a")); b.add(B(-4, 1.8, 31, 4, 3.0, 33), M("sfFarFort", "#6a4a4a"));
    for (let x = -8; x <= 8; x += 2) b.add(B(x - 0.25, 0.8, 29.9, x + 0.25, 1.3, 30), new THREE.MeshBasicMaterial({ color: "#f8b050" }));
    b.build(g, true); }
  { const g = sets.grave, b = new Batch();
    g.add(plane(160, 90, flat(skyTex("Grey", [[0, "#8a9ab0"], [0.7, "#c4c8cc"], [1, "#dcd8cc"]], "rgba(240,240,240,0.6)")), [0, 26, 60]));
    ground(g, lam("sfGraveM", () => ({ map: rep(groundTex("C", "#64804a"), 40, 40) })));
    for (const [x, z, s] of [[-5, 8, 1.3], [-1.8, 11, 1.1], [2.4, 10, 1.4], [5.6, 7.5, 1.2], [8, 12, 1.5], [-8.5, 12, 1.4]]) tree(b, x, z, s);
    for (let x = -10; x <= 10; x += 0.7) b.add(B(x - 0.04, 0, 6, x + 0.04, 0.75, 6.06), M("sfFence", "#4a4448")); b.add(B(-10, 0.55, 6.01, 10, 0.62, 6.05), M("sfFence", "#4a4448"));
    for (const [x, z] of [[-2.4, 3.6], [2.3, 4.2], [-1.1, 5.0], [3.6, 2.8]]) { b.add(B(x - 0.28, 0, z, x + 0.28, 0.7, z + 0.12), M("sfGs", "#a8a296")); b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 16, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(x, 0.7, z + 0.06), M("sfGs", "#a8a296")); }
    b.build(g, true); }
  { const g = sets.museum, b = new Batch(), stone = M("sfMarble", "#d8d2c4");
    g.add(plane(16, 8, lam("sfMusWall", () => ({ color: "#3a4260" })), [0, 4, 2.0]));
    ground(g, lam("sfMusFloor", () => ({ map: rep(floorTex(), 40, 40), color: "#b8a898" })));
    for (const x of [-2.75, 2.75]) { b.add(new THREE.CylinderGeometry(0.24, 0.28, 4.6, 18).translate(x, 2.3, 1.7), stone); b.add(B(x - 0.38, 0, 1.35, x + 0.38, 0.18, 2.0), stone); b.add(B(x - 0.38, 4.5, 1.35, x + 0.38, 4.7, 2.0), stone); }
    b.add(B(-7, 0, 1.9, 7, 0.5, 2.0), stone);
    // a rope barrier on brass posts in front
    for (const x of [-1.8, -0.6, 0.6, 1.8]) { b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8).translate(x, 0.4, 0.75), M("sfBrass", "#c89a40")); b.add(new THREE.SphereGeometry(0.055, 8, 6).translate(x, 0.83, 0.75), M("sfBrass", "#c89a40")); }
    b.add(B(-1.8, 0.7, 0.74, 1.8, 0.74, 0.76), M("sfRope", "#8a2a34"));
    b.build(g, true); }
  G.traverse((o) => o.layers.set(NOINK));
  return { group: G, sets, morning };
}
/** the coffin's outline (x along it, head toward +x; z across): narrow head, wide shoulders, narrow foot */
const COFFIN: [number, number][] = [[0.95, -0.17], [0.95, 0.17], [0.42, 0.34], [-0.95, 0.17], [-0.95, -0.17], [0.42, -0.34]];
/** furniture and things placed per shot, built once per use; origin on the floor under its middle */
export type PropKind = "heap" | "pit" | "pole" | "table" | "desk" | "coffin" | "drawer" | "basket" | "books" | "rail" | "mound" | "deck" | "folded" | "bigtable";
export const buildProp = (k: PropKind): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), wood = M("sfWood", "#6a4428"), dark = M("sfWoodD", "#4a2e1c"), brass = M("sfBrass", "#c89a40");
  if (k === "table" || k === "desk") { const w = k === "desk" ? 1.5 : 1.1; b.add(B(-w / 2, 0.72, -0.34, w / 2, 0.78, 0.34), wood); for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(B(x * (w / 2 - 0.09) - 0.035, 0, z * 0.26 - 0.035, x * (w / 2 - 0.09) + 0.035, 0.72, z * 0.26 + 0.035), dark); b.add(B(-w / 2 + 0.1, 0.6, -0.3, w / 2 - 0.1, 0.72, -0.27), dark); }
  if (k === "coffin") { // a six-sided coffin with a stepped, tapered lid and a brass cross, on two low trestles; head toward +x
    const hex = (kl: number, kw: number, y0: number, y1: number) => { const sh = new THREE.Shape(COFFIN.map(([x, z]) => new THREE.Vector2(x * kl, z * kw))); return new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0); };
    for (const x of [-0.55, 0.5]) b.add(B(x - 0.05, 0, -0.26, x + 0.05, 0.2, 0.26), dark);
    b.add(hex(1, 1, 0.2, 0.47), wood); b.add(hex(1.035, 1.1, 0.47, 0.52), dark); b.add(hex(0.96, 0.9, 0.52, 0.55), M("sfLidA", "#8a5a34")); b.add(hex(0.88, 0.68, 0.55, 0.58), M("sfLidB", "#a06c40"));
    b.add(B(0.34, 0.58, -0.025, 0.8, 0.592, 0.025), brass); b.add(B(0.6, 0.58, -0.13, 0.65, 0.592, 0.13), brass);
    for (const z of [-1, 1]) for (const [x, w] of [[-0.5, 0.245], [0.05, 0.31], [0.6, 0.31]]) b.add(B(x - 0.11, 0.33, z * w - 0.025, x + 0.11, 0.37, z * w + 0.025), brass); }
  if (k === "pit") { // the open grave: a dark earth floor with its far wall showing, a rim of clods, the dug heap and a spade in it
    const floor = M("sfPitF", "#2e2014"), wall = M("sfPitW", "#5a3e26"), soil = M("sfSoil", "#6a5238"), soil2 = M("sfSoil2", "#7e6242");
    b.add(B(-1.05, 0.002, -0.36, 1.05, 0.008, 0.36), floor); b.add(B(-1.05, 0.008, 0.14, 1.05, 0.012, 0.36), wall); b.add(B(-1.05, 0.012, 0.25, 1.05, 0.014, 0.27), soil2);
    const clod = (x: number, y: number, z: number, r: number, m: THREE.Material) => b.add(new THREE.DodecahedronGeometry(r).rotateY(x * 7).rotateX(z * 5).translate(x, y, z), m);
    for (let i = 0; i <= 20; i++) { const x = -1.08 + i * 0.108; clod(x, 0.02, 0.4, 0.07, i % 2 ? soil : soil2); clod(x, 0.02, -0.4, 0.07, i % 3 ? soil : soil2); }
    for (let i = 0; i <= 6; i++) for (const x of [-1.1, 1.1]) clod(x, 0.02, -0.36 + i * 0.12, 0.07, i % 2 ? soil2 : soil); }
  if (k === "heap") { // the dug earth with the spade stood in it
    const soil = M("sfSoil", "#6a5238"), soil2 = M("sfSoil2", "#7e6242");
    const clod = (x: number, y: number, z: number, r: number, m: THREE.Material) => b.add(new THREE.DodecahedronGeometry(r).rotateY(x * 7).rotateX(z * 5).translate(x, y, z), m);
    b.add(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.42, 0.34, 0.42).translate(0, 0, 0.1), soil);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.08 + (i % 7) * 0.055; clod(0 + Math.cos(a) * r, 0.34 * Math.sqrt(Math.max(0, 1 - (r / 0.42) ** 2)), 0.1 + Math.sin(a) * r, 0.06, i % 2 ? soil2 : soil); }
    const lean = new THREE.Matrix4().makeRotationZ(0.3).setPosition(0.05, 0.3, 0.1);
    b.add(B(-0.022, 0, -0.022, 0.022, 0.75, 0.022), M("sfSpadeW", "#b08450"), lean); b.add(B(-0.09, 0.75, -0.025, 0.09, 0.8, 0.025), M("sfSpadeW", "#b08450"), lean); b.add(B(-0.11, -0.12, -0.015, 0.11, 0.14, 0.015), M("sfSpadeI", "#8a929c"), lean); }
  if (k === "pole") { b.add(new THREE.CylinderGeometry(0.075, 0.11, 8, 10).translate(0, 4, 0), M("sfPole", "#e8e2d4")); b.add(new THREE.SphereGeometry(0.15, 10, 8).translate(0, 8.05, 0), brass); }
  if (k === "drawer") { // a chest of drawers with its top drawer pulled out toward the camera
    b.add(B(-0.75, 0.08, 0, 0.75, 0.95, 0.55), wood); for (const x of [-0.68, 0.68]) b.add(B(x - 0.05, 0, 0.03, x + 0.05, 0.08, 0.13), dark); b.add(B(-0.8, 0.95, -0.02, 0.8, 1.01, 0.57), dark);
    for (const y of [0.14, 0.4]) { b.add(B(-0.66, y, -0.015, 0.66, y + 0.22, 0), dark); b.add(new THREE.SphereGeometry(0.03, 8, 6).translate(0, y + 0.11, -0.04), brass); }
    b.add(B(-0.66, 0.68, -0.62, 0.66, 0.72, 0), M("sfDrawerIn", "#c8a880")); for (const x of [-0.66, 0.62]) b.add(B(x, 0.68, -0.62, x + 0.04, 0.84, 0), wood); b.add(B(-0.68, 0.66, -0.66, 0.68, 0.86, -0.62), wood); b.add(new THREE.SphereGeometry(0.035, 8, 6).translate(0, 0.76, -0.69), brass); }
  if (k === "basket") { b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.2, 14).translate(0, 0.1, 0), M("sfWicker", "#a88448")); b.add(new THREE.TorusGeometry(0.2, 0.018, 6, 20).rotateX(Math.PI / 2).translate(0, 0.2, 0), M("sfWickerD", "#7a5a2e")); for (const [x, c] of [[-0.07, "#c0262f"], [0.07, "#f2ead8"], [0, "#26386e"]] as [number, string][]) b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(x, 0.21, x === 0 ? 0.06 : -0.03), M("sfYarn" + c, c)); }
  if (k === "books") { let y = 0; for (const [i, c] of ["#7a2a2a", "#2e4a6a", "#4a5a2e"].entries()) { b.add(new THREE.BoxGeometry(0.36 - i * 0.03, 0.07, 0.25).rotateY((i - 1) * 0.25).translate(0, y + 0.035, 0), M("sfBk" + c, c)); y += 0.07; } }
  if (k === "rail") { b.add(B(-2.2, 0.9, -0.06, 2.2, 0.99, 0.06), wood); b.add(B(-2.2, 0, -0.05, 2.2, 0.09, 0.05), dark); for (let x = -2.1; x <= 2.1; x += 0.24) b.add(new THREE.CylinderGeometry(0.028, 0.035, 0.84, 8).translate(x, 0.5, 0), dark); }
  if (k === "mound") { b.add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.45, 0.2, 0.9).translate(0, 0, 0), M("sfSoil", "#6a5238")); }
  if (k === "deck") { for (let i = -8; i < 8; i++) b.add(B(i * 0.3, 0.002, -2.4, i * 0.3 + 0.28, 0.05, 1.4), M("sfDeck" + (i & 1), i & 1 ? "#8a6844" : "#7a5a3a")); for (let x = -2.3; x <= 2.3; x += 0.38) b.add(B(x - 0.03, 0.05, 0.6, x + 0.03, 0.82, 0.66), dark); b.add(B(-2.4, 0.82, 0.57, 2.4, 0.9, 0.69), wood); }
  if (k === "folded") { // the whole 30 x 42 ft flag folded up: a metre of thick wool layers, stars on the blue fold, one loose end hanging
    const red = M("sfFlagR", "#c0262f"), white = M("sfFlagW", "#f2ead8"), blue = M("sfFlagB", "#26386e"), line = M("sfFlagL", "#3a1c22");
    const roll = (x: number, y: number, m: THREE.Material, d: number) => b.add(new THREE.CylinderGeometry(0.05, 0.05, d, 14).rotateX(Math.PI / 2).translate(x, y, 0), m);
    for (let i = 0; i < 5; i++) { const y = i * 0.1, m = i % 2 ? white : red, e = [0.47, 0.5, 0.46, 0.49, 0.45][i], d = 0.34 - (i % 2) * 0.015;
      b.add(B(-e, y, -d / 2, e, y + 0.096, d / 2), m); b.add(B(-e, y + 0.096, -d / 2 + 0.01, e, y + 0.1, d / 2 - 0.01), line);
      for (const x of [-e, e]) roll(x, y + 0.048, m, d); }
    b.add(B(0.02, 0.2, -0.19, 0.49, 0.515, 0.18), blue); for (const y of [0.258, 0.357, 0.457]) roll(0.49, y, blue, 0.37);
    const five = () => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.022 : 0.052; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } return new THREE.ShapeGeometry(sh).rotateY(Math.PI); };
    for (const [x, y] of [[0.11, 0.44], [0.25, 0.44], [0.39, 0.44], [0.18, 0.355], [0.32, 0.355], [0.11, 0.27], [0.25, 0.27], [0.39, 0.27]]) b.add(five().translate(x, y, -0.192), white);
    for (let i = 0; i < 4; i++) { const x = -0.48 + i * 0.07, y0 = -[0.34, 0.4, 0.37, 0.42][i]; b.add(B(x, y0, -0.2, x + 0.07, 0.12, -0.175), i % 2 ? white : red); } }
  if (k === "bigtable") { // a wide deep table that the given-away pieces are laid out on
    b.add(B(-1.2, 0.7, -0.6, 1.2, 0.76, 0.6), M("sfTableTop", "#8a5a34")); for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) b.add(B(x - 0.05, 0, z - 0.05, x + 0.05, 0.7, z + 0.05), dark);
    for (const z of [-0.56, 0.53]) b.add(B(-1.1, 0.58, z, 1.1, 0.7, z + 0.03), dark); }
  b.build(g, true); g.traverse((o) => o.layers.set(NOINK)); return g;
};
export { lam };
