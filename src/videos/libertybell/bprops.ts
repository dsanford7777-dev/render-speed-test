// The Liberty Bell props: the bell (bronze on its elm yoke, iron straps, the clapper inside; `w` picks its stage, bpaint.ts),
// the ringing wheel, today's dark stand, the belfry's timber frame (also the 1753 test frame), the ringer's rope, a carpenter's
// brace, an open shipping crate, the foundry's furnace, a bell mould, a two-man ladle of molten bronze and its pour, a velvet
// rope barrier, the steeple clock's hands.
// Origins: the bell's is its axle; the rest stand on the ground under their middle unless noted; fronts toward local -z.
// Rules: no ink line, nothing floats, wheels have all their spokes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, rep } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { BELL } from "./place";
import { bellTex } from "./bpaint";
import { PROFILE } from "./bshape";

export const BKINDS = ["bell", "bellW", "stand", "frame", "rope", "brace", "crate", "furnace", "mould", "ladle", "pour", "barrier", "hands", "straw", "rmallet"] as const;
export type BKind = typeof BKINDS[number];
export const isBKind = (k: string): k is BKind => (BKINDS as readonly string[]).includes(k);

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
/** a beam from a to b, square section s */
const beam = (a: THREE.Vector3, b: THREE.Vector3, s: number) => { const d = b.clone().sub(a), l = d.length(), g = new THREE.BoxGeometry(s, l, s);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g; };
const GLOW = (key: string, c: [number, number, number]) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) }); m.name = key; return m; };

/** the bronze (outside painted, inside dark), the lip, the clapper; hung under an elm yoke whose axle pins run along x */
const addBell = (b: Batch, g: THREE.Group, w: number) => {
  const A = BELL.axle, outer = new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  outer.translate(0, -A, 0);
  const skin = lam("lbBellSkin" + w, () => ({ map: bellTex(w) }));
  const m = new THREE.Mesh(outer, skin); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const inner = new THREE.LatheGeometry(PROFILE.filter(([, y]) => y < 0.86).map(([r, y]) => new THREE.Vector2(Math.max(0.01, r - 0.05), y + 0.01)), 64); inner.translate(0, -A, 0);
  g.add(new THREE.Mesh(inner, new THREE.MeshLambertMaterial({ color: "#1e1612", side: THREE.BackSide })));
  { const lip = new THREE.RingGeometry(PROFILE[0][0] - 0.05, PROFILE[0][0], 96); lip.rotateX(Math.PI / 2); lip.translate(0, -A + 0.002, 0); b.add(lip, M("lbLip", "#4a3628", { side: THREE.DoubleSide })); }
  // the clapper: an iron rod from the crown with a ball near the lip
  b.add(cyl(0.022, 0.022, 0.7, 0, -A + 0.52, 0, 8), M("lbIron", "#2a2826")); b.add(new THREE.SphereGeometry(0.075, 14, 10).translate(0, -A + 0.2, 0), M("lbIron", "#2a2826"));
  // the yoke: a squared elm beam over the crown, iron straps down onto the crown's loops, axle pins at both ends
  const elm = lam("lbElm", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#5a3e28" }));
  b.add(B(-0.86, -0.17, -0.15, 0.86, 0.15, 0.15), elm);
  for (const sx of [-0.62, -0.25, 0.25, 0.62]) b.add(B(sx - 0.03, -A + 0.88, -0.16, sx + 0.03, 0.17, 0.16), M("lbStrap", "#2a2826"));
  b.add(cyl(0.045, 0.045, 0.24, 0, 0, 0, 10).rotateZ(Math.PI / 2).translate(0.98, 0, 0), M("lbIron", "#2a2826"));
  b.add(cyl(0.045, 0.045, 0.24, 0, 0, 0, 10).rotateZ(Math.PI / 2).translate(-0.98, 0, 0), M("lbIron", "#2a2826"));
};

export const buildBProp = (kind: BKind, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), oak = lam("lbOak", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#6a4a30" })), iron = M("lbIron", "#2a2826");
  if (kind === "bell" || kind === "bellW") { addBell(b, g, w);
    if (kind === "bellW") { // the ringing wheel at the +x end, outside the frame: rim, eight spokes, hub on the axle pin
      const x = 1.14, rim = new THREE.TorusGeometry(0.5, 0.035, 8, 40); rim.rotateY(Math.PI / 2); rim.translate(x, 0, 0); b.add(rim, oak);
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; b.add(beam(V(x, 0, 0), V(x, Math.sin(a) * 0.5, Math.cos(a) * 0.5), 0.03), oak); }
      b.add(cyl(0.07, 0.07, 0.1, 0, 0, 0, 12).rotateZ(Math.PI / 2).translate(x, 0, 0), iron); } }
  if (kind === "stand") { // today's stand: two dark wooden posts on wide feet, the axle pins resting in iron cups on their tops; w 1 = the lower 1944 stand
    const y = w === 1 ? 1.45 : 1.68, dk = lam("lbStand", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#3a2a20" }));
    for (const sx of [-1, 1]) { const x = sx * 0.98; b.add(B(x - 0.09, 0, -0.09, x + 0.09, y - 0.05, 0.09), dk); b.add(B(x - 0.1, 0, -0.5, x + 0.1, 0.12, 0.5), dk);
      b.add(beam(V(x, 0.12, -0.42), V(x, y * 0.55, -0.07), 0.07), dk); b.add(beam(V(x, 0.12, 0.42), V(x, y * 0.55, 0.07), 0.07), dk);
      b.add(B(x - 0.07, y - 0.1, -0.07, x + 0.07, y - 0.04, 0.07), iron); } }
  if (kind === "frame") { // the belfry's timber frame: sills on the floor, a raked trestle each side with a bearing block for the axle pin, a
    // tie beam between their feet; w 1 = the taller 1753 test frame outdoors (axle 2.45 m) with long braces into the ground
    const y = w === 1 ? 2.45 : 2.15, s = 0.16, dk = lam("lbFrame", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#5a4030" }));
    for (const sx of [-1, 1]) { const x = sx * 1.02; b.add(B(x - 0.1, 0, -1.0, x + 0.1, 0.18, 1.0), dk);
      b.add(beam(V(x, 0.18, -0.85), V(x, y - 0.12, -0.08), s), dk); b.add(beam(V(x, 0.18, 0.85), V(x, y - 0.12, 0.08), s), dk);
      b.add(B(x - 0.11, y - 0.2, -0.16, x + 0.11, y - 0.04, 0.16), dk); b.add(B(x - 0.08, y - 0.06, -0.08, x + 0.08, y - 0.03, 0.08), iron);
      b.add(beam(V(x, 0.7, -0.62), V(x, 0.7, 0.62), 0.1), dk);
      if (w === 1) { b.add(beam(V(x + sx * 0.9, 0.02, 0), V(x, y * 0.7, 0), 0.12), dk); } }
    for (const sz of [-0.95, 0.95]) b.add(B(-1.0, 0, sz - 0.08, 1.0, 0.16, sz + 0.08), dk); }
  if (kind === "rope") { // the bell rope: from the origin (top) straight down w/10 m, a knotted tail at its foot
    const L = (w || 20) / 10; b.add(cyl(0.017, 0.017, L, 0, -L / 2, 0, 8), M("lbRope", "#c8b088")); b.add(new THREE.SphereGeometry(0.035, 10, 8).translate(0, -L, 0), M("lbRope", "#c8b088")); }
  if (kind === "brace") { // a carpenter's brace: origin at the bit's tip, the bit along local -z to the chuck, the crank bowed out to +x, the round head at -z
    const bit = cyl(0.008, 0.008, 0.14, 0, 0, 0, 6); bit.rotateX(Math.PI / 2); bit.translate(0, 0, -0.07); b.add(bit, M("lbSteel", "#9aa0a8"));
    b.add(cyl(0.02, 0.016, 0.06, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(0, 0, -0.17), iron);
    const P = [V(0, 0, -0.2), V(0, 0, -0.24), V(0.13, 0, -0.27), V(0.13, 0, -0.39), V(0, 0, -0.42), V(0, 0, -0.46)];
    for (let i = 0; i < P.length - 1; i++) b.add(beam(P[i], P[i + 1], 0.018), iron);
    b.add(cyl(0.025, 0.025, 0.1, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(0.13, 0, -0.33), M("lbGrip", "#8a5a34"));
    const hd = cyl(0.05, 0.04, 0.05, 0, 0, 0, 14); hd.rotateX(Math.PI / 2); hd.translate(0, 0, -0.49); b.add(hd, M("lbGrip", "#8a5a34")); }
  if (kind === "crate") { // an open shipping crate: a plank floor and four low slatted sides (0.55 m) with corner posts, straw inside
    const pl = lam("lbCrate", () => ({ map: rep(planksHD(), 1, 1), color: "#b0905e" })), hw = 0.8, h = 0.55;
    b.add(B(-hw, 0, -hw, hw, 0.08, hw), pl);
    for (const [x0, z0, x1, z1] of [[-hw, -hw, hw, -hw + 0.05], [-hw, hw - 0.05, hw, hw], [-hw, -hw, -hw + 0.05, hw], [hw - 0.05, -hw, hw, hw]] as number[][])
      for (const y of [0.12, 0.3]) b.add(B(x0, y, z0, x1, y + 0.13, z1), pl);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * hw - 0.06 * (sx > 0 ? 1 : 0), 0, sz * hw - 0.06 * (sz > 0 ? 1 : 0), sx * hw + 0.06 * (sx < 0 ? 1 : 0), h, sz * hw + 0.06 * (sz < 0 ? 1 : 0)), M("lbCrateP", "#8a6a40"));
    for (let k = 0; k < 18; k++) { const a = k * 2.4, r = 0.45 + (k % 3) * 0.1, s = new THREE.ConeGeometry(0.12, 0.22, 5); s.rotateZ(0.6 * Math.sin(k)); s.translate(Math.cos(a) * r, 0.18, Math.sin(a) * r); b.add(s, M("lbStraw", "#d8c070")); } }
  if (kind === "straw") { for (let k = 0; k < 14; k++) { const a = k * 2.7, r = 0.2 + (k % 4) * 0.2, s = new THREE.ConeGeometry(0.1, 0.16, 5); s.translate(Math.cos(a) * r, 0.06, Math.sin(a) * r); b.add(s, M("lbStraw", "#d8c070")); } }
  if (kind === "furnace") { // the founder's furnace: a brick block with a round-arched firing mouth glowing orange, a tall brick chimney behind
    const br = lam("lbBrick", () => ({ color: "#9a4a34" })), hw = 0.9;
    b.add(B(-hw, 0, -0.7, hw, 1.3, 0.7), br); b.add(B(-hw - 0.05, 1.3, -0.75, hw + 0.05, 1.4, 0.75), M("lbBrickC", "#7a3a2a"));
    b.add(B(-0.35, 2.8, 0.05, 0.35, 4.2, 0.6), br); b.add(B(-0.45, 1.4, 0.0, 0.45, 2.8, 0.65), br);
    { const sh = new THREE.Shape(); sh.moveTo(-0.32, 0.25); sh.lineTo(0.32, 0.25); sh.lineTo(0.32, 0.65); sh.absarc(0, 0.65, 0.32, 0, Math.PI, false); sh.lineTo(-0.32, 0.25);
      const m = new THREE.ShapeGeometry(sh, 16); m.translate(0, 0, -0.705); b.add(m, GLOW("lbFire", [2.2, 0.9, 0.25])); }
    for (let k = 0; k < 6; k++) b.add(B(-hw, 0.2 + k * 0.2, -0.71, hw, 0.21 + k * 0.2, -0.7), M("lbMortar", "#c8b8a0")); }
  if (kind === "mould") { // a bell mould: a clay dome (about the bell's size) on a low brick ring, a pouring cup on top
    const clay = M("lbClay", "#8a6a4a"), shape = PROFILE.map(([r, y]) => new THREE.Vector2(r + 0.08, y + 0.08)); const d = new THREE.LatheGeometry(shape, 40); b.add(d, clay);
    b.add(cyl(0.72, 0.74, 0.1, 0, 0.05, 0, 32), M("lbBrick", "#9a4a34")); b.add(cyl(0.12, 0.07, 0.16, 0, 1.06, 0, 16), clay);
    b.add(cyl(0.08, 0.08, 0.01, 0, 1.141, 0, 16), GLOW("lbMolten", [2.4, 1.2, 0.35])); }
  if (kind === "ladle") { // a two-man shank ladle: origin at the bowl's middle; the bowl (glowing metal at its top), a bar along x with a
    // T handle at the -x end (two hands) and a plain grip at the +x end
    b.add(cyl(0.2, 0.14, 0.24, 0, 0, 0, 20), iron); b.add(cyl(0.18, 0.18, 0.01, 0, 0.115, 0, 20), GLOW("lbMolten", [2.4, 1.2, 0.35]));
    b.add(cyl(0.025, 0.025, 2.4, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0, 0.05, 0), iron); b.add(cyl(0.025, 0.025, 0.5, 0, 0, 0, 8).rotateX(Math.PI / 2).translate(-1.2, 0.05, 0), iron); }
  if (kind === "pour") { // a stream of molten bronze falling w/10 m from the origin, thick, glowing
    const L = (w || 6) / 10; b.add(cyl(0.035, 0.03, L, 0, -L / 2, 0, 10), GLOW("lbPour", [2.6, 1.3, 0.4])); }
  if (kind === "barrier") { // a velvet rope barrier: two brass posts on round feet, w/10 m apart along x, a red rope sagging between them at 0.85 m
    const L = (w || 20) / 10, brass = M("lbBrass", "#c8a050");
    for (const x of [-L / 2, L / 2]) { b.add(cyl(0.03, 0.03, 0.9, x, 0.45, 0, 10), brass); b.add(cyl(0.16, 0.17, 0.04, x, 0.02, 0, 20), brass); b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(x, 0.93, 0), brass); }
    const pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return V(-L / 2 + L * t, 0.86 - 0.18 * Math.sin(Math.PI * t), 0); });
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 8), M("lbVelvet", "#8a1e24")); }
  if (kind === "hands") { // the steeple clock's hands (origin at the dial's middle, facing -z): w = minutes before noon (0 = noon)
    const mA = (-w / 60) * Math.PI * 2, hA = (-w / 720) * Math.PI * 2, blk = M("lbHand", "#16120e");
    const mh = new THREE.BoxGeometry(0.06, 0.95, 0.03); mh.translate(0, 0.4, 0); mh.rotateZ(-mA); mh.translate(0, 0, -0.04); b.add(mh, blk);
    const hh = new THREE.BoxGeometry(0.09, 0.6, 0.03); hh.translate(0, 0.25, 0); hh.rotateZ(-hA); hh.translate(0, 0, -0.07); b.add(hh, blk);
    b.add(cyl(0.07, 0.07, 0.05, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(0, 0, -0.09), blk); }
  if (kind === "rmallet") { // a rubber mallet (origin at the grip, handle along local x, a dark rubber barrel head across its +x end)
    b.add(cyl(0.016, 0.016, 0.3, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0.13, 0, 0), oak); b.add(cyl(0.045, 0.045, 0.13, 0.3, 0, 0, 14), M("lbRubber", "#2a2624")); }
  b.build(g, true);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
