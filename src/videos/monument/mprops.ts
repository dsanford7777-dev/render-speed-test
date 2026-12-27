// The monument world's props. Origins stand on the ground under their middle unless noted; fronts toward local -z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, rep } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { Cow } from "../bomber/cow";
import { MON, monW } from "./place";
import { courseTex, streakTex, veinTex } from "./mpaint";

export const MKINDS = ["mon", "cow", "fence", "derrick", "scaffold", "tip", "stripeBlock", "popeBlock", "popeBarrow", "crib", "block", "cart", "box", "coins", "coin", "mtable", "counter", "velvet", "chimney", "can", "splash", "boat", "pit", "mchair", "lantern2", "mould", "beefcuts", "beaker", "balls", "smoke", "capitol", "door", "rubble"] as const;
export type MKind = typeof MKINDS[number];
export const isMKind = (k: string): k is MKind => (MKINDS as readonly string[]).includes(k);

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
const beam = (a: THREE.Vector3, b: THREE.Vector3, t: number) => { const d = b.clone().sub(a), g = new THREE.BoxGeometry(t, t, d.length()); g.lookAt(d.normalize()); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };

/** a square tapered length of the shaft between heights y0 and y1 (its four faces square to the axes) */
const shaftPart = (y0: number, y1: number) => { const k = Math.SQRT1_2, g = new THREE.CylinderGeometry(monW(y1) * k, monW(y0) * k, y1 - y0, 4, 1, false); g.rotateY(Math.PI / 4); g.translate(0, (y0 + y1) / 2, 0);
  const n = g.toNonIndexed(); n.computeVertexNormals(); const p = n.attributes.position, uv = n.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nz = n.attributes.normal.getZ(i); uv.setXY(i, (Math.abs(nz) > 0.5 ? x : z) / 14, y / 14); } return n; };

/** the monument. w = how far it has been built, in metres of shaft (475 = the stump of 1854, 550 = the brown band laid,
 *  1000 = 100 m); w = 0 = finished, with its pyramidion and the small aluminum tip; w = 1 = shaft finished, no pyramidion yet.
 *  Below the stump's top the marble is pale, the band is brownish, above it a warmer grey (the three marbles). */
const addMon = (b: Batch, w: number) => {
  const top = w === 0 || w === 1 ? MON.shaft : w / 10;
  const low = lam("mnLow", () => ({ map: rep(courseTex(), 1, 1), color: "#f6f1e2", flatShading: true })), band = lam("mnBand", () => ({ map: rep(courseTex(), 1, 1), color: "#b4a08a", flatShading: true })),
    up = lam("mnUp", () => ({ map: rep(courseTex(), 1, 1), color: "#d2c7ae", flatShading: true }));
  b.add(shaftPart(0, Math.min(top, MON.stop)), low);
  if (top > MON.stop) b.add(shaftPart(MON.stop, Math.min(top, MON.band)), band);
  if (top > MON.band) b.add(shaftPart(MON.band, top), up);
  if (w !== 0 && w !== 1) { const hw = monW(top) / 2; b.add(B(-hw + 0.6, top - 0.1, -hw + 0.6, hw - 0.6, top + 0.15, hw - 0.6), M("mnCore", "#9a9484")); }
  if (w === 0) { const g = new THREE.ConeGeometry(monW(MON.shaft) * Math.SQRT1_2, MON.tip, 4).toNonIndexed(); g.rotateY(Math.PI / 4); g.translate(0, MON.shaft + MON.tip / 2, 0); g.computeVertexNormals(); b.add(g, up);
    const t = new THREE.ConeGeometry(0.62, 1.1, 4); t.rotateY(Math.PI / 4); t.translate(0, MON.shaft + MON.tip - 0.3, 0); b.add(t, M("mnAlum", "#e8eef6")); }
  b.add(B(-monW(0) / 2 - 1.2, 0, -monW(0) / 2 - 1.2, monW(0) / 2 + 1.2, 0.5, monW(0) / 2 + 1.2), M("mnPlinth", "#b8b0a0"));
};

export const buildMProp = (kind: MKind, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const oak = lam("mnOak", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#7a5436" })), dark = lam("mnDark", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#4e3424" })), iron = M("mnIron", "#2a2826"),
    alum = M("mnAlum", "#e8eef6"), marble = lam("mnLowB", () => ({ map: rep(courseTex(), 0.3, 0.3), color: "#f4efe0" }));
  if (kind === "mon") addMon(b, w);
  if (kind === "cow") { const c = new Cow("hereford"); c.pose(false, 0, w >= 2 ? 0.9 : 0.1); g.add(c.g); g.traverse((o) => { o.layers.set(0); }); b.build(g, true); return g; }
  if (kind === "fence") { // a split-rail fence w/10 m long along x: posts every 2 m, three rails
    const L = (w || 100) / 10, n = Math.max(1, Math.round(L / 2));
    for (let i = 0; i <= n; i++) { const x = -L / 2 + (L * i) / n; b.add(B(x - 0.07, 0, -0.07, x + 0.07, 1.35, 0.07), dark); }
    for (const y of [0.4, 0.78, 1.16]) b.add(B(-L / 2, y - 0.06, -0.03, L / 2, y + 0.06, 0.03), oak); }
  if (kind === "derrick") { // the lifting derrick left standing on the unfinished top (origin at the top of the masonry), w = 0
    for (const sx of [-1, 1]) b.add(beam(V(sx * 4.5, 0, 0), V(0, 9, 0), 0.45), dark);
    b.add(beam(V(0, 9, 0), V(5.5, 11.5, 0), 0.35), oak); b.add(beam(V(0, 0, 3), V(0, 9, 0), 0.35), dark); b.add(beam(V(5.5, 11.5, 0), V(5.5, 4, 0), 0.08), iron); b.add(B(4.6, 2.4, -0.9, 6.4, 4, 0.9), marble); }
  if (kind === "scaffold") { // a timber platform round the top of the shaft (origin at its deck), w/10 = the shaft's width there
    const h = (w || 110) / 20 + 1.6;
    for (const s of [-1, 1]) { b.add(B(-h, -0.3, s * h - 1.0, h, 0, s * h + 1.0), oak); b.add(B(s * h - 1.0, -0.3, -h, s * h + 1.0, 0, h), oak);
      for (const t of [-1, 0, 1]) { b.add(B(t * h - 0.15, -0.3, s * (h + 0.9) - 0.15, t * h + 0.15, 1.4, s * (h + 0.9) + 0.15), dark); b.add(beam(V(t * h, -4, s * (h - 1.5)), V(t * h, -0.2, s * (h + 0.8)), 0.3), dark); }
      b.add(B(-h, 1.25, s * (h + 0.9) - 0.1, h, 1.45, s * (h + 0.9) + 0.1), oak); } }
  if (kind === "tip") { // the aluminum pyramid (origin at its base's middle), w/10 m tall (life size 0.23)
    const H = (w || 2) / 10, c = new THREE.ConeGeometry(H * 0.62 * Math.SQRT1_2 * 1.2, H, 4).toNonIndexed(); c.rotateY(Math.PI / 4); c.translate(0, H / 2, 0); c.computeVertexNormals(); b.add(c, lam("mnAlumS", () => ({ color: "#c3ccd8", emissive: new THREE.Color("#1c2028"), flatShading: true }))); }
  if (kind === "stripeBlock") { b.add(B(-0.7, 0, -0.45, 0.7, 0.7, 0.45), lam("mnStreakB", () => ({ map: rep(streakTex(), 1, 1), color: "#c4b098" }))); }
  if (kind === "popeBlock") { // the Pope's stone: a thick marble block with worn edges (0.62 x 0.5 x 0.48 m); top, front and
    // sides each in their own shade so it reads as a solid block, never a flat panel
    const src = new RoundedBoxGeometry(0.62, 0.5, 0.48, 2, 0.04).translate(0, 0.25, 0), pos = src.attributes.position, nor = src.attributes.normal, uv = src.attributes.uv;
    const parts = [0, 1, 2].map(() => ({ p: [] as number[], n: [] as number[], u: [] as number[] }));
    for (let i = 0; i < pos.count; i += 3) { const ny = nor.getY(i) + nor.getY(i + 1) + nor.getY(i + 2), nx = Math.abs(nor.getX(i) + nor.getX(i + 1) + nor.getX(i + 2)), nz = Math.abs(nor.getZ(i) + nor.getZ(i + 1) + nor.getZ(i + 2)), q = parts[ny > nx && ny > nz ? 0 : nz >= nx ? 1 : 2];
      for (let j = i; j < i + 3; j++) { q.p.push(pos.getX(j), pos.getY(j), pos.getZ(j)); q.n.push(nor.getX(j), nor.getY(j), nor.getZ(j)); q.u.push(uv.getX(j), uv.getY(j)); } }
    parts.forEach((q, k) => { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(q.p, 3)); gg.setAttribute("normal", new THREE.Float32BufferAttribute(q.n, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(q.u, 2));
      b.add(gg, lam("mnPope" + k, () => ({ map: veinTex(), color: ["#ffffff", "#e2ddd2", "#a9a49c"][k] }))); }); }
  if (kind === "popeBarrow") { // a mason's hand-barrow (origin at the middle of its poles): two carrying poles along x (w/100 m each way), slats between
    const L = (w || 60) / 100; for (const sz of [-1, 1]) b.add(B(-L, -0.025, sz * 0.15 - 0.025, L, 0.025, sz * 0.15 + 0.025), oak);
    for (const x of [-0.26, 0, 0.26]) b.add(B(x - 0.06, -0.01, -0.2, x + 0.06, 0.03, 0.2), dark); }
  if (kind === "crib") { // two stacks of squared timbers the barrow rests on, w/100 m high
    const h = (w || 66) / 100, n = 4; for (const x of [-0.3, 0.3]) for (let i = 0; i < n; i++) { const y = (i * h) / n, t = h / n - 0.012;
      if (i % 2) b.add(B(x - 0.11, y, -0.2, x + 0.11, y + t, 0.2), dark); else for (const sz of [-1, 1]) b.add(B(x - 0.13, y, sz * 0.13 - 0.05, x + 0.13, y + t, sz * 0.13 + 0.05), dark);
      b.add(B(x - 0.05, y + t, -0.05, x + 0.05, y + h / n, 0.05), dark); } }
  if (kind === "block") { b.add(B(-0.55, 0, -0.45, 0.55, 0.7, 0.45), marble); }
  if (kind === "cart") { // a two-wheeled stone cart along x with two blocks: w 1 = brown-streaked stone, else white
    const stone = w === 1 ? lam("mnStreakB", () => ({ map: rep(streakTex(), 1, 1), color: "#c4b098" })) : marble;
    b.add(B(-1.3, 0.75, -0.7, 1.3, 0.9, 0.7), oak); for (const sz of [-1, 1]) b.add(B(-1.3, 0.9, sz * 0.7 - 0.05, 1.3, 1.05, sz * 0.7 + 0.05), dark);
    b.add(B(-1.05, 0.9, -0.5, -0.05, 1.55, 0.5), stone); b.add(B(0.1, 0.9, -0.5, 1.1, 1.45, 0.5), stone);
    for (const sz of [-0.85, 0.85]) { const t = new THREE.TorusGeometry(0.62, 0.07, 8, 32); t.translate(0, 0.69, sz); b.add(t, dark); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; b.add(beam(V(0, 0.69, sz), V(Math.cos(a) * 0.6, 0.69 + Math.sin(a) * 0.6, sz), 0.07), oak); } b.add(cyl(0.11, 0.11, 0.16, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(0, 0.69, sz), iron); }
    b.add(beam(V(1.3, 0.8, 0), V(2.6, 0.02, 0), 0.12), dark); }
  if (kind === "box") { // a donation box (origin at its bottom): w 0 upright with a slot, w 1 tipped over, empty, its open mouth toward -z
    const wood = M("mnBoxW", "#8a3a2a"), trim = M("mnBoxT", "#d8aa48");
    if (w === 0) { b.add(B(-0.17, 0, -0.12, 0.17, 0.26, 0.12), wood); b.add(B(-0.18, 0.24, -0.13, 0.18, 0.28, 0.13), trim); b.add(B(-0.07, 0.28, -0.012, 0.07, 0.284, 0.012), iron); b.add(B(-0.05, 0.08, -0.124, 0.05, 0.16, -0.12), trim); }
    else { b.add(B(-0.17, 0, 0.1, 0.17, 0.26, 0.12), wood); for (const sx of [-1, 1]) b.add(B(sx * 0.15 - 0.02, 0, -0.14, sx * 0.15 + 0.02, 0.26, 0.1), wood); b.add(B(-0.17, 0, -0.14, 0.17, 0.03, 0.1), wood); b.add(B(-0.17, 0.23, -0.14, 0.17, 0.26, 0.1), wood); b.add(B(-0.13, 0.03, 0.08, 0.13, 0.23, 0.1), M("mnBoxIn", "#4a2018")); } }
  if (kind === "coins") { for (let k = 0; k < 14; k++) b.add(cyl(0.028, 0.028, 0.012, ((k * 37) % 11 - 5) * 0.03, 0.007 + (k % 3) * 0.012, ((k * 17) % 7 - 3) * 0.028, 14), M("mnGold", "#e8bc44")); }
  if (kind === "coin") { const c = cyl(0.034, 0.034, 0.012, 0, 0, 0, 18); c.rotateX(Math.PI / 2); b.add(c, M("mnGold", "#e8bc44")); }
  if (kind === "mtable") { // a table w/10 m wide, top at 0.78 m
    const L = (w || 14) / 10; b.add(B(-L / 2, 0.73, -0.35, L / 2, 0.78, 0.35), oak); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * (L / 2 - 0.08) - 0.035, 0, sz * 0.27 - 0.035, sx * (L / 2 - 0.08) + 0.035, 0.73, sz * 0.27 + 0.035), dark); b.add(B(-L / 2 + 0.05, 0.62, -0.32, L / 2 - 0.05, 0.73, -0.3), dark); }
  if (kind === "counter") { // a shop counter w/10 m wide: a panelled front to the floor, top at 0.95 m
    const L = (w || 24) / 10; b.add(B(-L / 2, 0, -0.3, L / 2, 0.9, 0.3), dark); b.add(B(-L / 2 - 0.04, 0.9, -0.34, L / 2 + 0.04, 0.95, 0.34), oak); for (let x = -L / 2 + 0.1; x < L / 2 - 0.3; x += 0.55) b.add(B(x, 0.14, -0.32, x + 0.4, 0.76, -0.3), oak); }
  if (kind === "velvet") { b.add(B(-0.22, 0, -0.18, 0.22, 0.09, 0.18), M("mnVelvet", "#2e3a8a")); b.add(B(-0.24, 0, -0.2, 0.24, 0.03, 0.2), M("mnGold", "#e8bc44")); }
  if (kind === "chimney") { // a brick factory chimney with its top broken off, 20 m, on a brick footing
    const br = lam("mnBrick", () => ({ color: "#a4503a", flatShading: true })), k = Math.SQRT1_2;
    const c = new THREE.CylinderGeometry(2.3 * k, 3.4 * k, 20, 4); c.rotateY(Math.PI / 4); c.translate(0, 10, 0); b.add(c.toNonIndexed(), br);
    for (let i = 0; i < 24; i++) { const y = 1 + i * 0.78, hw = (3.4 - (1.1 * y) / 20) / 2 + 0.01; b.add(B(-hw, y, -hw, hw, y + 0.07, hw), M("mnMortar", "#c8b4a0")); }
    for (const [x, z, h] of [[-0.8, -0.8, 1.9], [-0.2, -0.85, 0.8], [0.55, -0.8, 2.6], [0.8, 0.1, 1.2], [-0.8, 0.5, 0.5], [0.1, 0.8, 1.6]] as [number, number, number][]) b.add(B(x - 0.34, 20, z - 0.3, x + 0.34, 20 + h, z + 0.3), br);
    b.add(B(-2.6, 0, -2.6, 2.6, 1.2, 2.6), M("mnFoot", "#7a3a2a")); }
  if (kind === "can") { // a soda can with no brand (origin at its middle), life size x w/10 (w 0 = 1)
    b.add(cyl(0.033, 0.033, 0.11, 0, 0, 0, 24), M("mnCanRed", "#d8362c")); b.add(cyl(0.0332, 0.0332, 0.022, 0, 0.012, 0, 24), M("mnCanW", "#f2f0ea"));
    for (const s of [-1, 1]) { b.add(cyl(s > 0 ? 0.028 : 0.033, s > 0 ? 0.033 : 0.028, 0.012, 0, s * 0.061, 0, 24), alum); b.add(cyl(0.029, 0.029, 0.003, 0, s * 0.067, 0, 24), M("mnCanTop", "#c4ccd6")); } }
  if (kind === "splash") { // water thrown up where the block lands: w = how far along (0..10)
    const u = w / 10, white = M("mnFoam", "#dceafa");
    for (let k = 0; k < 40; k++) { const a = k * 2.4, r = (0.25 + (k % 5) * 0.12) * (0.4 + u), h = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1))) * (0.25 + (k % 7) * 0.13); b.add(new THREE.SphereGeometry(0.035 + (k % 3) * 0.02, 8, 6).translate(Math.cos(a) * r, h, Math.sin(a) * r * 0.6), white); }
    for (const R of [0.35, 0.75, 1.15]) { const t = new THREE.TorusGeometry(R * (0.6 + u), 0.025, 6, 48); t.rotateX(Math.PI / 2); t.translate(0, 0.02, 0); b.add(t, white); } }
  if (kind === "boat") { const hull = M("mnBoat", "#5a3a26"); b.add(B(-1.4, -0.15, -0.55, 1.4, 0.05, 0.55), hull); for (const s of [-1, 1]) b.add(B(-1.4, 0.05, s * 0.55 - 0.05, 1.4, 0.35, s * 0.55 + 0.05), hull); for (const x of [-1.4, 1.4]) b.add(B(x - 0.06, 0.05, -0.55, x + 0.06, 0.35, 0.55), hull); b.add(B(-0.3, 0.2, -0.55, -0.1, 0.26, 0.55), oak); }
  if (kind === "pit") { // the dig beside the foundation: a heap of earth and a new concrete footing course, w/10 m long
    const L = (w || 60) / 10; b.add(B(-L / 2, 0, -0.5, L / 2, 0.55, 0.5), M("mnConc", "#a8a49a")); for (let x = -L / 2 + 0.1; x < L / 2; x += 0.9) b.add(B(x, 0.05, -0.515, x + 0.04, 0.55, -0.5), M("mnConcJ", "#7a766e"));
    for (const [x, r] of [[-L / 2 - 0.9, 0.8], [L / 2 + 0.8, 0.65]] as [number, number][]) { const c = new THREE.ConeGeometry(r, r * 0.8, 9); c.translate(x, r * 0.4, 0.3); b.add(c, lam("mnEarth", () => ({ color: "#8a6440", flatShading: true }))); } }
  if (kind === "mchair") { b.add(B(-0.24, 0.44, -0.24, 0.24, 0.49, 0.24), M("mnSeat", "#7a2a24")); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.21 - 0.03, 0, sz * 0.21 - 0.03, sx * 0.21 + 0.03, 0.44, sz * 0.21 + 0.03), dark);
    b.add(B(-0.24, 0.49, 0.19, 0.24, 1.25, 0.24), dark); b.add(B(-0.18, 0.66, 0.175, 0.18, 1.12, 0.19), M("mnSeat", "#7a2a24")); }
  if (kind === "lantern2") { // a lantern standing on its base
    b.add(cyl(0.09, 0.1, 0.04, 0, 0.02, 0, 16), iron); b.add(cyl(0.07, 0.07, 0.18, 0, 0.13, 0, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.5) })); b.add(cyl(0.03, 0.1, 0.08, 0, 0.26, 0, 16), iron);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; b.add(B(Math.cos(a) * 0.08 - 0.006, 0.04, Math.sin(a) * 0.08 - 0.006, Math.cos(a) * 0.08 + 0.006, 0.23, Math.sin(a) * 0.08 + 0.006), iron); } }
  if (kind === "mould") { // the founder's sand mould: an open wooden flask of dark sand on the bench, with its pyramid hollow and a glow
    b.add(B(-0.3, 0, -0.22, 0.3, 0.2, 0.22), oak); b.add(B(-0.26, 0.2, -0.18, 0.26, 0.215, 0.18), M("mnSand", "#5a4a38")); const c = new THREE.ConeGeometry(0.1, 0.02, 4); c.rotateY(Math.PI / 4); c.translate(0, 0.225, 0); b.add(c, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.2, 0.4) }));
    for (const y of [0.04, 0.16]) b.add(B(-0.31, y - 0.012, -0.23, 0.31, y + 0.012, 0.23), iron); }
  if (kind === "beefcuts") { // a butcher's block with cuts of meat on top
    b.add(B(-0.5, 0, -0.3, 0.5, 0.78, 0.3), oak); for (const [x, s] of [[-0.25, 1], [0.05, 0.8], [0.3, 0.9]] as [number, number][]) { const m = new THREE.SphereGeometry(0.15 * s, 12, 8); m.scale(1.1, 0.6, 0.9); m.translate(x, 0.86, 0); b.add(m, M("mnMeat", "#b23a34")); b.add(cyl(0.03 * s, 0.03 * s, 0.1, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(x + 0.17 * s, 0.86, -0.02), M("mnBone", "#f0e8d4")); } }
  if (kind === "beaker") { b.add(cyl(0.07, 0.08, 0.17, 0, 0.085, 0, 16), lam("mnGlass", () => ({ color: "#a8d8d0", transparent: true, opacity: 0.6 }))); b.add(cyl(0.065, 0.072, 0.07, 0, 0.04, 0, 16), M("mnLiq", "#4aa892")); b.add(cyl(0.022, 0.07, 0.07, 0, 0.2, 0, 16), lam("mnGlass", () => ({ color: "#a8d8d0", transparent: true, opacity: 0.6 }))); }
  if (kind === "balls") { // little aluminum beads heaped in a shallow dish
    b.add(cyl(0.16, 0.11, 0.04, 0, 0.02, 0, 24), M("mnDish", "#6a2e22")); for (let k = 0; k < 22; k++) { const a = k * 2.4, r = 0.022 * Math.sqrt(k); b.add(new THREE.SphereGeometry(0.028, 10, 8).translate(Math.cos(a) * r, 0.052 + (k < 6 ? 0.02 : 0), Math.sin(a) * r), alum); } }
  if (kind === "smoke") { for (let k = 0; k < 7; k++) b.add(new THREE.IcosahedronGeometry(0.9 + k * 0.28, 1).translate(k * 0.9, k * 1.5, 0), lam("mnSmoke", () => ({ color: "#c8c4c0", transparent: true, opacity: 0.55 }))); }
  if (kind === "capitol") { // the U.S. Capitol far off: two long white wings, a portico, a colonnaded drum, the dome and its statue
    const st = M("mnCap", "#eeeae0"), sh = M("mnCapS", "#8a867e");
    b.add(B(-34, 0, 0, 34, 12, 12), st); b.add(B(-35, 12, -0.5, 35, 13, 12.5), st);
    for (let x = -32; x <= 32; x += 3.2) b.add(B(x - 0.6, 2, -0.12, x + 0.6, 9, 0), sh);
    b.add(B(-9, 0, -4, 9, 3, 0), st); for (let x = -8; x <= 8; x += 2.3) b.add(cyl(0.45, 0.5, 9, x, 7.5, -3, 10), st);
    const pd = new THREE.Shape([new THREE.Vector2(-9.5, 12), new THREE.Vector2(9.5, 12), new THREE.Vector2(0, 16)]); b.add(new THREE.ExtrudeGeometry(pd, { depth: 1, bevelEnabled: false }).translate(0, 0, -4), st);
    b.add(cyl(8, 8.4, 3, 0, 14.5, 6, 32), st); b.add(cyl(6, 6, 7, 0, 19.5, 6, 32), sh); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; b.add(cyl(0.35, 0.35, 7, Math.cos(a) * 7, 19.5, 6 + Math.sin(a) * 7, 8), st); }
    b.add(cyl(7.6, 7.6, 1, 0, 23.5, 6, 32), st); b.add(new THREE.SphereGeometry(6.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.3, 1).translate(0, 24, 6), st);
    b.add(cyl(1.6, 1.8, 4, 0, 34, 6, 16), st); b.add(cyl(0.5, 0.9, 3.4, 0, 37.6, 6, 10), M("mnBronze", "#4a5a4a")); }
  if (kind === "door") { // an open-framed panelled door with a brass knob (origin at the foot of its middle)
    b.add(B(-0.62, 0, -0.04, 0.62, 2.35, 0), M("mnTrim", "#efe8d8")); b.add(B(-0.5, 0, -0.07, 0.5, 2.22, -0.03), oak); for (const y of [0.25, 1.25]) b.add(B(-0.36, y, -0.09, 0.36, y + 0.75, -0.06), dark); b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(0.38, 1.08, -0.12), M("mnGold", "#e8bc44")); }
  if (kind === "rubble") { for (let k = 0; k < 26; k++) { const r = 0.14 + ((k * 7) % 5) * 0.07, s = new THREE.IcosahedronGeometry(r, 0); s.scale(1.3, 0.7, 1); s.rotateY(k); s.translate(((k * 37) % 23 - 11) * 0.28, r * 0.4, ((k * 17) % 9 - 4) * 0.28); b.add(s, lam("mnRub" + (k % 3), () => ({ color: ["#d8d2c4", "#c0b8a8", "#e8e2d6"][k % 3], flatShading: true }))); } }
  b.build(g, true);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
