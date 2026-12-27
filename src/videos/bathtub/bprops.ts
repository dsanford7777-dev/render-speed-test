// Bathtub props: the made-up mahogany tub (its 1917 description: about 7 ft long, 4 ft wide, polished mahogany, lined with
// sheet lead), the kitchen chimney with the hot-water coil inside it, floor beams, an oil lamp, a 1952 podium and easel.
// Local origin on the floor under the middle, front toward local -z.
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { rep } from "../bridge/paint";
import { mahoganyTex, leadTex, brickTex, tubBoardTex } from "./bpaint";

export type BtKind = "bathtub" | "chimney" | "beam" | "beams" | "oillamp" | "podium" | "tubboard" | "tape" | "papers" | "books" | "hammer" | "nails";
export const BT = new Set<string>(["bathtub", "chimney", "beam", "beams", "oillamp", "podium", "tubboard", "tape", "papers", "books", "hammer", "nails"]);

/** a rounded-rectangle outline (w along x, d along y of the shape), corner radius r */
const rrect = (w: number, d: number, r: number, hole = false) => { const s = hole ? new THREE.Path() : new THREE.Shape(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
/** a flat ring between two rounded rectangles, extruded `h` up (the shape's y becomes the world's z) */
const ring = (w: number, d: number, r: number, t: number, h: number, bevel = 0) => { const s = rrect(w, d, r) as THREE.Shape; s.holes.push(rrect(w - 2 * t, d - 2 * t, Math.max(0.02, r - t), true) as THREE.Path);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g; };

import { TUB } from "./place";
export { TUB };
const mahog = () => lam("btMahogM", () => ({ map: rep(mahoganyTex(), 1, 1), color: "#ffffff" }));
export const buildBt = (kind: BtKind, w0 = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  if (kind === "bathtub") { // the tub as the 1917 story told it: polished mahogany, about 7 ft long and 4 ft wide, lined inside with grey sheet lead, a rolled rim, four carved feet, a brass spout at the +x end
    const { L, W, H } = TUB, wood = mahog(), dark = M("btMahogD", "#4a2014"), lead = lam("btLeadM", () => ({ map: rep(leadTex(), 2, 1), color: "#ffffff" }));
    const body = ring(L, W, 0.42, 0.09, H - 0.16); body.translate(0, 0.14, 0); b.add(body, wood);
    const rim = ring(L + 0.06, W + 0.06, 0.45, 0.14, 0.05, 0.02); rim.translate(0, H - 0.03, 0); b.add(rim, dark);
    const base = ring(L - 0.04, W - 0.04, 0.4, 0.12, 0.06, 0.015); base.translate(0, 0.12, 0); b.add(base, dark);
    const lining = ring(L - 0.18, W - 0.18, 0.34, 0.025, H - 0.26); lining.translate(0, 0.2, 0); b.add(lining, lead);
    { const fl = new THREE.ShapeGeometry(rrect(L - 0.18, W - 0.18, 0.34) as THREE.Shape, 10); fl.rotateX(-Math.PI / 2); fl.translate(0, 0.21, 0); b.add(fl, lead); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = new THREE.CylinderGeometry(0.07, 0.1, 0.14, 10); f.translate(sx * (L / 2 - 0.3), 0.07, sz * (W / 2 - 0.22)); b.add(f, dark); }
    const brass = M("btBrass", "#d8b04a", { emissive: new THREE.Color("#2a1e06") });
    { const sp = new THREE.CylinderGeometry(0.035, 0.035, 0.32, 10); sp.rotateZ(Math.PI / 2); sp.translate(L / 2 - 0.1, H + 0.12, 0); b.add(sp, brass);
      b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 10).translate(L / 2 + 0.05, H + 0.03, 0), brass); b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(L / 2 - 0.26, H + 0.12, 0), brass); }
    b.build(g, true); return g; }
  if (kind === "chimney") { // the kitchen chimney breast (1.5 m wide, 0.75 deep, to the ceiling, front toward -z) with a wide hearth: a fire glowing low in it and a copper pipe coiled like a spring up inside the flue opening, its end running out of the hearth's side at 0.55 m to the tub (w = the pipe's run to local -x, default 1.2 m)
    const H = 3.4, Wd = 1.5, D = 0.75, br = lam("btBrickM", () => ({ map: rep(brickTex(), 3, 6), color: "#ffffff" })), soot = M("btSoot", "#3a2a24"), cop = M("btCopper", "#c06a3a", { emissive: new THREE.Color("#3a1a08") });
    b.add(new THREE.BoxGeometry(0.4, H, D).translate(-Wd / 2 + 0.2, H / 2, 0), br); b.add(new THREE.BoxGeometry(0.4, H, D).translate(Wd / 2 - 0.2, H / 2, 0), br);
    b.add(new THREE.BoxGeometry(Wd, H - 1.35, D).translate(0, 1.35 + (H - 1.35) / 2, 0), br);
    b.add(new THREE.BoxGeometry(Wd + 0.16, 0.1, D + 0.12).translate(0, 1.38, -0.04), M("btMantel", "#6a4428"));
    b.add(new THREE.BoxGeometry(Wd - 0.8, 1.35, 0.05).translate(0, 0.675, D / 2 - 0.03), soot);                     // the back of the hearth
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.03, 1.35, D - 0.05).translate(s * (Wd / 2 - 0.41), 0.675, 0), M("btHearthSide", "#6a3426"));
    b.add(new THREE.BoxGeometry(Wd + 0.3, 0.06, D + 0.4).translate(0, 0.03, -0.1), M("btHearthStone", "#8a8278"));
    // the fire: glowing logs and a warm glow on the hearth's back
    const glow = new THREE.MeshBasicMaterial({ color: "#ffb04a" }), ember = new THREE.MeshBasicMaterial({ color: "#ff6a1e" });
    for (const [x, rz] of [[-0.12, 0.25], [0.12, -0.25]]) { const lg = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8); lg.rotateZ(Math.PI / 2 + rz); lg.translate(x * 0.5, 0.12, 0.05); b.add(lg, M("btLog", "#4a2a18")); }
    b.add(new THREE.SphereGeometry(0.16, 12, 8).scale(1.3, 0.5, 0.8).translate(0, 0.14, 0.05), ember);
    for (let k = 0; k < 4; k++) { const fl = new THREE.ConeGeometry(0.07 - k * 0.008, 0.3 + 0.06 * (k % 2), 8); fl.translate(-0.15 + k * 0.1, 0.32, 0.05); b.add(fl, glow); }
    // the coil: a copper helix inside the opening, from the fire up into the flue
    { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 160; k++) { const t = k / 160, a = t * Math.PI * 2 * 5; pts.push(new THREE.Vector3(Math.cos(a) * 0.2, 0.45 + t * 0.85, 0.05 + Math.sin(a) * 0.14)); }
      const run = w0 || 1.2; pts.push(new THREE.Vector3(-0.3, 1.25, -0.1), new THREE.Vector3(-0.3, 0.55, -0.25));
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.028, 8), cop);
      const out = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3, 0.55, -0.25), new THREE.Vector3(-0.55, 0.55, -0.42), new THREE.Vector3(-0.8, 0.55, -0.45), new THREE.Vector3(-0.8 - run, 0.55, -0.45)]), 60, 0.03, 8); b.add(out, cop); }
    b.build(g, true);
    { const l = new THREE.PointLight("#ffa04a", 2.2, 2.5, 1.5); l.position.set(0, 0.5, -0.3); g.add(l); }
    return g; }
  if (kind === "beam" || kind === "beams") { // a squared oak floor beam lying along local x (w long, default 2.6 m), or three side by side 0.5 m apart
    const L = w0 || 2.6, oak = M("btBeam", "#b08050"), end = M("btBeamE", "#d0a878");
    for (const z of kind === "beams" ? [-0.5, 0, 0.5] : [0]) { b.add(new THREE.BoxGeometry(L, 0.2, 0.2).translate(0, 0.1, z), oak); for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.005, 0.19, 0.19).translate(s * (L / 2 + 0.002), 0.1, z), end); } }
  if (kind === "oillamp") { // a tall oil lamp on a round stand (1.5 m): a turned post, a brass font, a glowing glass chimney
    const wd = M("btLampWd", "#5a3420"), brass = M("btBrass", "#d8b04a", { emissive: new THREE.Color("#2a1e06") });
    b.add(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 16).translate(0, 0.025, 0), wd); b.add(new THREE.CylinderGeometry(0.03, 0.04, 1.05, 10).translate(0, 0.55, 0), wd);
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16).translate(0, 1.08, 0), wd);
    b.add(new THREE.SphereGeometry(0.08, 14, 10).scale(1, 0.8, 1).translate(0, 1.17, 0), brass);
    b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.24, 12).translate(0, 1.36, 0), new THREE.MeshBasicMaterial({ color: "#fff0c0" }));
    b.build(g, true); { const l = new THREE.PointLight("#ffd08a", 1.6, 4, 1.4); l.position.set(0, 1.4, 0); g.add(l); } return g; }
  if (kind === "podium") { // a 1952 speaker's lectern: a slanted top on a panelled wooden column, a round microphone on a stalk
    const wd = M("btPodium", "#6a4428"), wd2 = M("btPodium2", "#5a3820"), met = M("btMic", "#2a2a2e");
    b.add(new THREE.BoxGeometry(0.62, 1.05, 0.46).translate(0, 0.525, 0), wd); b.add(new THREE.BoxGeometry(0.5, 0.8, 0.02).translate(0, 0.52, -0.235), wd2);
    const top = new THREE.BoxGeometry(0.7, 0.05, 0.54); top.rotateX(0.25); top.translate(0, 1.1, 0); b.add(top, wd);
    b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 8).rotateX(-0.5).translate(0, 1.24, -0.16), met); b.add(new THREE.SphereGeometry(0.05, 12, 10).scale(1, 1.3, 1).translate(0, 1.37, -0.24), met); }
  if (kind === "tubboard") { // an easel with the framed drawing of the tub (1.6 x 1.0 m picture, its middle 1.55 m up)
    b.add(new THREE.PlaneGeometry(1.6, 1.0).translate(0, 1.55, 0).rotateY(Math.PI), lam("btTubBoardM", () => ({ map: tubBoardTex(), emissive: new THREE.Color("#2a2a28") })));
    b.add(new THREE.BoxGeometry(1.7, 1.1, 0.03).translate(0, 1.55, 0.02), M("btFrame", "#c8a040"));
    for (const s of [-1, 1]) { const l = new THREE.BoxGeometry(0.05, 2.1, 0.05); l.rotateZ(s * 0.08); l.translate(s * 0.6, 1.05, 0.05); b.add(l, M("btEasel", "#6a4a2e")); }
    { const l = new THREE.BoxGeometry(0.05, 2.0, 0.05); l.rotateX(-0.3); l.translate(0, 1.0, 0.36); b.add(l, M("btEasel", "#6a4a2e")); }
    b.add(new THREE.BoxGeometry(1.4, 0.05, 0.1).translate(0, 1.0, -0.03), M("btEasel", "#6a4a2e")); }
  if (kind === "tape") { // a cloth measuring tape laid straight along local x (w long) with black inch marks, a brass end tab
    const L = w0 || 2.1; b.add(new THREE.BoxGeometry(L, 0.004, 0.035).translate(0, 0.002, 0), M("btTape", "#e8d070"));
    for (let x = -L / 2 + 0.1; x < L / 2; x += 0.1) b.add(new THREE.BoxGeometry(0.008, 0.005, 0.02).translate(x, 0.003, -0.006), M("btTapeK", "#2a2a2e"));
    b.add(new THREE.BoxGeometry(0.03, 0.03, 0.04).translate(L / 2, 0.015, 0), M("btBrass", "#d8b04a")); }
  if (kind === "papers") { // a stack of folded newspapers on a desk or the floor (w = how many, default 8)
    const n = w0 || 8; for (let k = 0; k < n; k++) b.add(new THREE.BoxGeometry(0.4, 0.012, 0.3).rotateY(((k * 37) % 7 - 3) * 0.03).translate(0, 0.006 + k * 0.013, 0), M("btPaperS" + (k % 2), k % 2 ? "#e8e0cc" : "#dcd4c0")); }
  if (kind === "books") { // a row of thick bound volumes standing on a desk (w = how many, default 6)
    const n = w0 || 6; for (let k = 0; k < n; k++) { const h = 0.26 + ((k * 13) % 5) * 0.02; b.add(new THREE.BoxGeometry(0.07, h, 0.22).translate(-n * 0.04 + k * 0.08, h / 2, 0), M("btBook" + (k % 3), ["#6a2a22", "#2a3a5a", "#3a4a2a"][k % 3])); } }
  if (kind === "hammer") { // a claw hammer (origin at the grip; the head at local +y 0.3)
    b.add(new THREE.BoxGeometry(0.03, 0.32, 0.02).translate(0, 0.14, 0), M("btHamH", "#a87a4a")); b.add(new THREE.BoxGeometry(0.14, 0.04, 0.04).translate(0.02, 0.31, 0), M("btHamS", "#4a4e54")); }
  if (kind === "nails") { // nail heads at a paper's four corners on a door (w = the paper's width; facing -z)
    const W = w0 || 0.43, H = W * 1.3; for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8).rotateX(Math.PI / 2).translate(sx * (W / 2 - 0.03), sy * (H / 2 - 0.03), -0.006), M("btNail", "#3a3a3e")); }
  b.build(g, true); return g;
};
