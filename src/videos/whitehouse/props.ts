// The White House world's props. Origins on the floor (or table) under their middle unless noted; fronts toward local -z.
import * as THREE from "three";
import { Batch, V, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { B, cyl, rod } from "./sets";
import { rr } from "../monument/ssets";

const chunk = (r: number, x: number, y: number, z: number) => new THREE.IcosahedronGeometry(r, 0).translate(x, y, z);

export const buildWProp = (kind: string, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const black = M("whPBlack", "#22202a"), shine = M("whPShine", "#5a5668"), ivory = M("whIvory", "#f8f4e8"), oak = M("whOak", "#9a6a40"), dk = M("whDkWood", "#5a3a24"), gold = M("whGold", "#e0b446"), iron = M("whIron", "#33333a"),
    white = M("whCloth", "#f8f6f0"), plaster = lam("whPlasterC", () => ({ color: "#f6f0e2" })), steel = M("whSteelR", "#b8503a"), grey = M("whSteelG", "#8a949c"), yellow = M("whDozer", "#e8a824");
  let ink = true;
  if (kind === "piano") { // a baby grand: origin at the foot of its right-hand (+x) leg; the body runs toward -x, keys to -z, lid up
    const L = 1.75, y0 = 0.62, y1 = 0.94;
    const s = new THREE.Shape(); s.moveTo(0.14, -0.3); s.lineTo(0.14, 0.62); s.quadraticCurveTo(-0.35, 0.72, -0.75, 0.45); s.quadraticCurveTo(-1.15, 0.2, -L + 0.3, 0.22); s.quadraticCurveTo(-L - 0.02, 0.2, -L, -0.3); s.closePath();
    const body = (h: number) => { const e = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(Math.PI / 2); return e; };
    b.add(body(y1 - y0).translate(0, y1, 0), black); b.add(body(0.035).translate(0, y1 + 0.036, 0), shine);
    // the lid, propped open (hinged along the back)
    const lid = body(0.04); lid.translate(0, 0, -0.62); lid.rotateX(0.62); lid.translate(0, y1 + 0.06, 0.62); b.add(lid, black); b.add(rod(V(-0.5, y1, 0.0), V(-0.5, y1 + 0.42, 0.14), 0.018), gold);
    // the keyboard in front
    b.add(B(-L + 0.06, 0.66, -0.5, 0.08, 0.78, -0.3), black); b.add(B(-L + 0.14, 0.78, -0.49, 0.0, 0.81, -0.31), ivory);
    for (let k = 0; k < 17; k++) { if (k % 7 === 2 || k % 7 === 6) continue; const x = -L + 0.2 + k * 0.094; b.add(B(x, 0.81, -0.41, x + 0.045, 0.835, -0.31), black); }
    for (const [x, z] of [[0, -0.18], [0, 0.48], [-L + 0.14, -0.18]]) { b.add(cyl(0.055, 0.04, y0 - 0.06, x, (y0 + 0.06) / 2, z, 10), black); b.add(cyl(0.06, 0.06, 0.06, x, 0.03, z, 10), gold); }
    b.add(B(-L / 2 - 0.12, 0.06, 0.05, -L / 2 + 0.02, 0.62, 0.11), black); }
  if (kind === "dining") { // a set dining table: white cloth, plates, glasses, two candlesticks, a bowl of fruit; a chair at each end
    const L = (w || 24) / 10; b.add(B(-L / 2, 0.7, -0.45, L / 2, 0.76, 0.45), white); b.add(B(-L / 2, 0.42, -0.47, L / 2, 0.7, -0.45), white); for (const s of [-1, 1]) { b.add(B(s * L / 2, 0.42, -0.45, s * (L / 2 + 0.02), 0.76, 0.45), white); b.add(B(s * (L / 2 - 0.12) - 0.04, 0, -0.34, s * (L / 2 - 0.12) + 0.04, 0.45, -0.26), dk); }
    for (let k = -1.5; k <= 1.5; k++) { const x = k * L / 4.2; b.add(cyl(0.13, 0.11, 0.025, x, 0.775, -0.22, 20), M("whPlate", "#8ab0d8")); b.add(cyl(0.085, 0.085, 0.006, x, 0.792, -0.22, 20), ivory); b.add(cyl(0.035, 0.022, 0.12, x + 0.17, 0.82, -0.1, 10), M("whGlassW", "#bfe4f0")); }
    for (const s of [-1, 1]) { const x = s * L * 0.16; b.add(cyl(0.05, 0.08, 0.05, x, 0.785, 0.1), gold); b.add(cyl(0.018, 0.018, 0.22, x, 0.9, 0.1), gold); b.add(cyl(0.022, 0.022, 0.15, x, 1.08, 0.1), ivory); b.add(new THREE.SphereGeometry(0.028, 8, 6).translate(x, 1.18, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.4) })); }
    b.add(cyl(0.17, 0.09, 0.1, 0, 0.81, 0.12), gold); for (const [x, y, c] of [[-0.07, 0.9, "#d8362c"], [0.07, 0.9, "#e8a020"], [0, 0.95, "#c8302a"]] as [number, number, string][]) b.add(new THREE.SphereGeometry(0.075, 12, 8).translate(x, y, 0.12), M("whFruit" + c, c));
    for (const s of [-1, 1]) { const x = s * (L / 2 + 0.24); b.add(B(x - 0.2, 0.44, -0.2, x + 0.2, 0.5, 0.2), M("whSeat", "#8a2a2a")); for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) b.add(B(x + dx - 0.025, 0, dz - 0.025, x + dx + 0.025, 0.45, dz + 0.025), dk); b.add(B(x + s * 0.15, 0.5, -0.2, x + s * 0.2, 1.1, 0.2), dk); } }
  if (kind === "plaster") { for (let k = 0; k < 2; k++) { const q = B(-0.07, -0.022, -0.04, 0.05 + 0.04 * rr(k + w), 0.022, 0.04); q.rotateZ(rr(k + w * 3) * 3); q.rotateY(rr(k + 5) * 2); q.translate((rr(k * 3 + w) - 0.5) * 0.3, (rr(k * 5 + w) - 0.5) * 0.3, 0); b.add(q, plaster); } }
  if (kind === "rubble") { ink = false; for (let k = 0; k < 22; k++) { const x = (rr(k + w * 3) - 0.5) * 1.3, z = (rr(k * 7 + w) - 0.5) * 0.7, s = 0.05 + 0.09 * rr(k + 2); b.add(chunk(s, x, s * 0.6 + 0.12 * (1 - Math.abs(x) * 1.4) * rr(k + 4), z), k % 3 ? plaster : M("whBrick", "#a85a3c")); } for (let k = 0; k < 4; k++) b.add(rod(V(-0.6 + k * 0.3, 0.05, -0.2), V(-0.3 + k * 0.3, 0.2 + 0.1 * (k % 2), 0.2), 0.022), oak); }
  if (kind === "chandelier") { // origin at its hook; it hangs down about 1.7 m: chain, two rings of candles, crystal drops
    ink = false; const cr = lam("whCrystal", () => ({ color: "#e8f8ff", emissive: new THREE.Color(0.35, 0.42, 0.5) }));
    for (let k = 0; k < 7; k++) b.add(new THREE.TorusGeometry(0.045, 0.014, 6, 12).rotateY(k % 2 ? Math.PI / 2 : 0).translate(0, -0.05 - k * 0.075, 0), gold);
    b.add(cyl(0.05, 0.05, 0.9, 0, -1.0, 0), gold); b.add(new THREE.SphereGeometry(0.16, 16, 12).translate(0, -1.3, 0), gold);
    for (const [R, y, n] of [[0.82, -1.25, 12], [0.46, -0.82, 8]] as [number, number, number][]) { b.add(new THREE.TorusGeometry(R, 0.028, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0), gold);
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; b.add(rod(V(0, y - 0.1, 0), V(x, y, z), 0.014), gold); b.add(cyl(0.022, 0.022, 0.15, x, y + 0.08, z), ivory); b.add(new THREE.SphereGeometry(0.034, 8, 6).translate(x, y + 0.19, z), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 0.6) }));
        for (const [d, r] of [[0.1, 0.028], [0.19, 0.04], [0.3, 0.024]]) b.add(new THREE.OctahedronGeometry(r).scale(1, 1.6, 1).translate(x, y - d, z), cr); } }
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; b.add(new THREE.OctahedronGeometry(0.035).scale(1, 2, 1).translate(Math.cos(a) * 0.24, -1.5, Math.sin(a) * 0.24), cr); }
    b.add(new THREE.OctahedronGeometry(0.11).scale(1, 1.5, 1).translate(0, -1.66, 0), cr); }
  if (kind === "tub") { // a claw-foot bathtub heaped with suds
    const t = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); t.scale(1.0, 0.55, 0.42); t.translate(0, 0.72, 0); b.add(t, lam("whTub", () => ({ color: "#f8f8f4", side: THREE.DoubleSide })));
    b.add(new THREE.TorusGeometry(1, 0.05, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.42).translate(0, 0.72, 0), white);
    for (let k = 0; k < 34; k++) { const a = rr(k) * Math.PI * 2, r = Math.sqrt(rr(k + 50)); b.add(new THREE.SphereGeometry(0.06 + 0.08 * rr(k + 3), 10, 8).translate(Math.cos(a) * r * 0.85, 0.74 + 0.05 * rr(k + 8), Math.sin(a) * r * 0.3), lam("whSuds", () => ({ color: "#ffffff", emissive: new THREE.Color(0.12, 0.14, 0.18) }))); }
    for (const x of [-0.62, 0.62]) for (const z of [-0.22, 0.22]) { b.add(rod(V(x, 0.24, z), V(x * 1.14, 0.05, z * 1.2), 0.055), gold); b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(x * 1.15, 0.06, z * 1.2), gold); }
    b.add(rod(V(1.04, 0.0, 0.1), V(1.04, 1.12, 0.1), 0.03), gold); b.add(rod(V(1.04, 1.12, 0.1), V(0.82, 1.1, 0.06), 0.03), gold); }
  if (kind === "suds") { // a mountain of suds in the tub, up to the bather's chin: only his head shows
    ink = false; const m = lam("whSuds", () => ({ color: "#ffffff", emissive: new THREE.Color(0.12, 0.14, 0.18) }));
    for (let row = 0; row < 3; row++) { const y = 0.74 + row * 0.085, half = 0.82 - row * 0.055; for (let x = -half; x <= half + 0.01; x += 0.12) b.add(new THREE.SphereGeometry(0.095 + 0.03 * rr(row * 17 + x * 31), 12, 9).translate(x + 0.03 * rr(row + x * 7), y + 0.025 * rr(x * 13 + row), 0.05 * rr(x * 5 + row) - 0.02), m); } }
  if (kind === "ceil") { // the room's ceiling over the chandelier (origin where the chain is fixed), cracked
    ink = false; b.add(B(-4, 0, -2.7, 4, 0.4, 2.6), M("whCeil", "#ece6d6")); b.add(B(-4, -0.03, -2.72, 4, 0.08, -2.68), gold);
    const k = M("whCrack", "#3a2a22"); b.add(cyl(0.34, 0.34, 0.05, 0, -0.025, 0, 32), gold); b.add(cyl(0.22, 0.22, 0.07, 0, -0.035, 0, 32), M("whCeil", "#ece6d6")); b.add(cyl(0.09, 0.09, 0.1, 0, -0.05, 0, 16), gold); for (const [a, c] of [[[0, -0.02], [-0.3, -0.02]], [[-0.3, -0.02], [-0.45, 0.14]], [[-0.45, 0.14], [-0.8, 0.2]], [[0, -0.02], [0.35, 0.1]], [[0.35, 0.1], [0.55, 0.05]], [[0.55, 0.05], [0.85, 0.22]]]) b.add(rod(V(a[0] * 1.1, -0.012, a[1] * 3 - 0.3), V(c[0] * 1.1, -0.012, c[1] * 3 - 0.3), 0.012), k); }
  if (kind === "fence") { ink = false; const im = M("whIron", "#26262c"); for (let x = -5; x <= 5; x += 0.22) { b.add(cyl(0.022, 0.022, 0.8, x, 0.4, 0, 6), im); b.add(new THREE.ConeGeometry(0.045, 0.11, 4).translate(x, 0.85, 0), im); } for (const y of [0.16, 0.68]) b.add(B(-5, y, -0.02, 5, y + 0.045, 0.02), im); for (const x of [-3.3, 3.3]) b.add(B(x - 0.09, 0, -0.09, x + 0.09, 0.98, 0.09), M("whStone", "#b6a78c")); }
  if (kind === "screen") { // a three-panel folding screen (origin on the floor)
    for (const [x, z, a] of [[-0.56, -0.06, 0.25], [0, 0.04, 0], [0.56, -0.06, -0.25]]) { const p = new Batch(); void p; const pn = B(-0.28, 0.08, -0.025, 0.28, 1.22, 0.025); pn.rotateY(a); pn.translate(x, 0, z); b.add(pn, M("whScreen", "#c8705a")); const fr = (x0: number, y0: number, x1: number, y1: number) => { const q = B(x0, y0, -0.035, x1, y1, 0.035); q.rotateY(a); q.translate(x, 0, z); b.add(q, dk); }; fr(-0.3, 0, -0.26, 1.26); fr(0.26, 0, 0.3, 1.26); fr(-0.3, 1.19, 0.3, 1.26); fr(-0.3, 0.08, 0.3, 0.13); } }
  if (kind === "post") { // a timber shore: from the floor to height w/10, braced
    const h = (w || 30) / 10; b.add(B(-0.09, 0.08, -0.09, 0.09, h - 0.14, 0.09), oak); b.add(B(-0.24, 0, -0.14, 0.24, 0.08, 0.14), dk); b.add(B(-0.34, h - 0.14, -0.14, 0.34, h, 0.14), dk); for (const s of [-1, 1]) b.add(rod(V(0, h - 0.6, 0), V(s * 0.28, h - 0.16, 0), 0.035), oak); }
  if (kind === "ceilbeam") { const L = (w || 50) / 10; b.add(B(-L / 2, 0, -0.14, L / 2, 0.24, 0.14), dk); }
  if (kind === "joist") { // a big old floor beam running wall to wall (origin at its middle): a saw notch in its top, a hole cut
    // through it for an upright pipe, small holes bored for two wires
    const wd = M("whBeam", "#a87444"), grain = M("whGrain", "#8a5a32"), end = M("whBeamE", "#e6c088"), pipe = M("whPipe", "#5f8aa6"), cut = M("whHole", "#3a2418");
    const n0 = 0.17, n1 = 0.47; // the notch
    const px = 0.72, h = 0.12; // the pipe's hole, right through the beam
    b.add(B(-2.6, -0.2, -0.14, px - h, 0.04, 0.14), wd); b.add(B(-2.6, 0.04, -0.14, n0, 0.2, 0.14), wd); b.add(B(n1, 0.04, -0.14, px - h, 0.2, 0.14), wd);
    b.add(B(px + h, -0.2, -0.14, 2.6, 0.2, 0.14), wd); b.add(B(px - h, -0.2, -0.14, px + h, -0.12, 0.14), wd); b.add(B(px - h, 0.14, -0.14, px + h, 0.2, 0.14), wd);
    b.add(B(n0, 0.04, -0.142, n1, 0.065, 0.14), end); for (const x of [n0, n1]) b.add(B(x - 0.02, 0.04, -0.146, x + 0.02, 0.2, 0.14), end);
    for (const [y, x0, x1] of [[-0.12, -2.6, 0.56], [-0.12, 0.88, 2.6], [0.1, -2.6, n0 - 0.05], [0.12, 0.9, 2.6]]) b.add(B(x0, y, -0.143, x1, y + 0.012, -0.14), grain);
    // the pipe, floor to ceiling, up through the hole: dark inside, pale sawn edges round it
    b.add(B(px - h, -0.12, 0.12, px + h, 0.14, 0.135), cut); for (const x of [px - h - 0.03, px + h]) b.add(B(x, -0.15, -0.146, x + 0.03, 0.17, -0.14), end); for (const y of [-0.15, 0.14]) b.add(B(px - h, y, -0.146, px + h, y + 0.03, -0.14), end);
    b.add(cyl(0.065, 0.065, 5.6, px, 2.05, 0, 16), pipe); for (const y of [-0.42, 0.42, 1.7]) b.add(cyl(0.085, 0.085, 0.08, px, y, 0, 16), iron); b.add(cyl(0.13, 0.15, 0.05, px, -0.725, 0, 20), iron);
    // a timber prop under the joist while he works on it
    b.add(B(0.3, -0.69, -0.08, 0.44, -0.24, 0.08), grain); b.add(B(0.22, -0.75, -0.14, 0.52, -0.69, 0.14), grain); b.add(B(0.22, -0.26, -0.14, 0.52, -0.2, 0.14), grain);
    // wires: out of two bored holes and along the face of the beam
    for (const [x, y, c] of [[-0.12, -0.06, "#c8362c"], [0.14, -0.1, "#26262c"]] as [number, number, string][]) { b.add(new THREE.CircleGeometry(0.05, 16).rotateY(Math.PI).translate(x, y, -0.147), cut); const wm = M("whW" + c, c);
      b.add(rod(V(x, y, -0.15), V(x - 0.14, y - 0.09, -0.17), 0.016), wm); b.add(rod(V(x - 0.14, y - 0.09, -0.17), V(-2.6, y - 0.09, -0.17), 0.016), wm); } }
  if (kind === "offcut") { // the piece sawn out, lying on the floor
    b.add(B(-0.19, 0, -0.1, 0.19, 0.16, 0.1), M("whBeam", "#a87444")); for (const x of [-0.19, 0.19]) b.add(B(x - 0.012, 0.01, -0.09, x + 0.012, 0.15, 0.09), M("whBeamE", "#e6c088")); }
  if (kind === "saw") { b.add(B(-0.28, -0.05, -0.006, 0.2, 0.05, 0.006), grey); for (let x = -0.28; x < 0.2; x += 0.05) b.add(new THREE.ConeGeometry(0.022, 0.035, 3).rotateX(Math.PI).translate(x + 0.025, -0.065, 0), grey); b.add(B(0.2, -0.07, -0.02, 0.32, 0.08, 0.02), dk); }
  if (kind === "suitcase") { const c = M("whCase", "#8a4a2a"); b.add(B(-0.22, 0, -0.07, 0.22, 0.28, 0.07), c); for (const x of [-0.13, 0.13]) b.add(B(x - 0.02, -0.002, -0.075, x + 0.02, 0.282, 0.075), dk); for (const x of [-0.06, 0.06]) b.add(B(x - 0.012, 0.28, -0.012, x + 0.012, 0.33, 0.012), dk); b.add(B(-0.07, 0.32, -0.012, 0.07, 0.345, 0.012), dk); }
  if (kind === "trowel") { b.add(B(-0.1, -0.02, -0.01, 0.1, 0.1, 0.01), grey); b.add(rod(V(0, -0.03, 0), V(0, -0.12, 0), 0.022), dk); }
  if (kind === "bucket") { b.add(cyl(0.15, 0.12, 0.26, 0, 0.13, 0), grey); b.add(cyl(0.135, 0.135, 0.02, 0, 0.265, 0), plaster); }
  if (kind === "crowbar") { b.add(rod(V(0, -0.45, 0), V(0, 0.4, 0), 0.028), iron); b.add(rod(V(0, 0.4, 0), V(0.14, 0.5, 0), 0.028), iron); }
  if (kind === "plank") { b.add(B(-0.7, -0.07, -0.04, 0.7, 0.07, 0.04), oak); for (let k = 0; k < 5; k++) b.add(B(-0.6 + k * 0.3, -0.09, -0.05, -0.5 + k * 0.3, 0.09, -0.045), plaster); }
  if (kind === "barrow") { const s = new THREE.CylinderGeometry(0.34, 0.24, 0.26, 4); s.rotateY(Math.PI / 4); s.translate(0, 0.42, 0); b.add(s, grey); b.add(cyl(0.16, 0.16, 0.09, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(-0.34, 0.16, 0), iron); b.add(cyl(0.07, 0.07, 0.11, 0, 0, 0, 16).rotateX(Math.PI / 2).translate(-0.34, 0.16, 0), grey); b.add(rod(V(-0.34, 0.16, 0), V(0.55, 0.52, 0), 0.025), dk); b.add(rod(V(0.2, 0.34, 0), V(0.24, 0.02, 0), 0.025), iron); for (let k = 0; k < 9; k++) b.add(chunk(0.08, (rr(k) - 0.5) * 0.4, 0.56 + 0.05 * rr(k + 1), (rr(k + 2) - 0.5) * 0.25), plaster); }
  if (kind === "dozer" || kind === "dozerpart") { // a small bulldozer, side on, its blade toward -x (screen right); "dozerpart": no blade, no cab (still being put together)
    const tr = M("whTrack", "#2a282e");
    for (const z of [-0.6, 0.6]) { b.add(B(-0.85, 0.02, z - 0.16, 0.85, 0.5, z + 0.16), tr); for (const x of [-0.85, 0.85]) b.add(cyl(0.24, 0.24, 0.32, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(x, 0.26, z), tr);
      for (const x of [-0.8, -0.27, 0.27, 0.8]) b.add(cyl(0.16, 0.16, 0.02, 0, 0, 0, 16).rotateX(Math.PI / 2).translate(x, 0.26, z + Math.sign(z) * 0.17), grey);
      for (let x = -0.9; x < 0.95; x += 0.17) b.add(B(x, 0.49, z - 0.17, x + 0.08, 0.55, z + 0.17), iron); }
    b.add(B(-0.82, 0.45, -0.42, 0.3, 1.02, 0.42), yellow); b.add(B(-0.86, 0.55, -0.34, -0.82, 0.96, 0.34), iron); b.add(B(0.3, 0.45, -0.46, 0.95, 0.72, 0.46), yellow); b.add(cyl(0.06, 0.06, 0.55, -0.45, 1.28, -0.2), iron);
    if (kind === "dozer") { b.add(B(0.6, 0.72, -0.35, 0.82, 1.22, 0.35), tr); b.add(B(0.34, 0.72, -0.3, 0.6, 0.86, 0.3), tr); b.add(rod(V(0.32, 0.9, -0.2), V(0.36, 1.3, -0.2), 0.022), iron); b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(0.36, 1.33, -0.2), iron);
      const bl = B(-1.34, 0.06, -0.95, -1.2, 0.78, 0.95); b.add(bl, yellow); b.add(B(-1.38, 0.06, -0.95, -1.34, 0.16, 0.95), grey); for (const z of [-0.78, 0.78]) b.add(rod(V(-1.2, 0.34, z), V(-0.5, 0.34, z), 0.05), iron); } }
  if (kind === "blade") { b.add(B(-0.6, -0.26, -0.07, 0.6, 0.26, 0.07), yellow); b.add(B(-0.6, -0.3, -0.08, 0.6, -0.22, 0.08), grey); for (const x of [-0.35, 0.35]) b.add(B(x - 0.05, -0.05, 0.07, x + 0.05, 0.05, 0.22), iron); }
  if (kind === "wrench") { b.add(rod(V(0, 0, 0), V(0, -0.3, 0), 0.028), grey); b.add(new THREE.TorusGeometry(0.06, 0.028, 8, 16, Math.PI * 1.5).rotateZ(Math.PI * 0.75).translate(0, 0.05, 0), grey); }
  if (kind === "doorwall") { // a stone wall with a normal-size doorway cut in it (origin at the door's foot)
    const st = M("whStone", "#b6a78c"), mo = M("whMortar", "#857863"); ink = false;
    for (const [x0, x1, y0, y1] of [[-4, -0.62, 0, 5.4], [0.62, 4, 0, 5.4], [-0.62, 0.62, 2.1, 5.4]]) { b.add(B(x0, y0, 0, x1, y1, 0.4), st);
      for (let r = 0; r < 15; r++) { const y = r * 0.36, a = Math.max(y, y0), z = Math.min(y + 0.36, y1); if (z <= a) continue; if (y >= y0) b.add(B(x0, y, -0.012, x1, y + 0.025, 0), mo);
        for (let x = -4 + (r % 2) * 0.4; x < 4; x += 0.8) if (x > x0 + 0.1 && x < x1 - 0.1) b.add(B(x, a, -0.012, x + 0.025, z, 0), mo); } }
    for (const x of [-0.7, 0.62]) b.add(B(x, 0, -0.06, x + 0.08, 2.18, 0.4), dk); b.add(B(-0.7, 2.1, -0.06, 0.7, 2.2, 0.4), dk); b.add(B(-0.62, 0, 0.6, 0.62, 2.1, 0.62), M("whOutside", "#bfe0f4")); b.add(B(-0.62, -0.01, 0, 0.62, 0.02, 0.6), M("whLawn", "#5f9a46")); }
  if (kind === "dzbody") { // the bulldozer's yellow body, unbolted and set down on two timber blocks: hood, grille, seat, exhaust
    const tr = M("whTrack", "#2a282e");
    for (const x of [-0.6, 0.6]) b.add(B(x - 0.14, 0, -0.45, x + 0.14, 0.2, 0.45), oak);
    b.add(B(-0.82, 0.2, -0.42, 0.3, 0.86, 0.42), yellow); b.add(B(-0.88, 0.28, -0.36, -0.82, 0.8, 0.36), iron); for (let k = 0; k < 5; k++) b.add(B(-0.895, 0.33 + k * 0.095, -0.32, -0.88, 0.36 + k * 0.095, 0.32), grey);
    b.add(B(0.3, 0.2, -0.46, 0.95, 0.5, 0.46), yellow); b.add(B(0.74, 0.5, -0.35, 0.94, 1.06, 0.35), tr); b.add(B(0.4, 0.5, -0.3, 0.74, 0.66, 0.3), tr); for (let k = 0; k < 4; k++) b.add(B(-0.62 + k * 0.17, 0.4, -0.432, -0.54 + k * 0.17, 0.68, -0.42), iron);
    b.add(cyl(0.065, 0.065, 0.62, -0.45, 1.15, -0.1), iron); b.add(cyl(0.085, 0.085, 0.07, -0.45, 1.45, -0.1), iron); b.add(rod(V(0.3, 0.7, -0.2), V(0.34, 1.12, -0.2), 0.022), iron); b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(0.34, 1.15, -0.2), iron); }
  if (kind === "dztrack") { // one crawler track taken off, standing side on
    const tr = M("whTrack", "#2a282e");
    b.add(B(-0.85, 0.06, -0.16, 0.85, 0.54, 0.16), tr); for (const x of [-0.85, 0.85]) b.add(cyl(0.24, 0.24, 0.32, 0, 0, 0, 24).rotateX(Math.PI / 2).translate(x, 0.3, 0), tr);
    for (const x of [-0.83, -0.28, 0.28, 0.83]) { b.add(cyl(0.18, 0.18, 0.02, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(x, 0.3, -0.17), grey); b.add(cyl(0.05, 0.05, 0.04, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(x, 0.3, -0.185), yellow); }
    for (let x = -0.9; x < 0.95; x += 0.17) { b.add(B(x, 0.53, -0.18, x + 0.09, 0.61, 0.18), iron); b.add(B(x, 0, -0.18, x + 0.09, 0.07, 0.18), iron); } }
  if (kind === "dzblade") { // the dozer's blade: a tall curved moldboard with end plates and a steel cutting edge; grips at its ends
    for (const [y0, y1, z] of [[-0.3, -0.12, -0.05], [-0.12, 0.12, 0.02], [0.12, 0.3, -0.05]]) b.add(B(-0.56, y0, z - 0.04, 0.56, y1, z + 0.05), yellow);
    for (const x of [-0.6, 0.56]) b.add(B(x, -0.34, -0.14, x + 0.04, 0.34, 0.08), yellow);
    b.add(B(-0.6, -0.39, -0.14, 0.6, -0.3, 0.02), grey); for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(0.022, 8, 6).translate(-0.45 + k * 0.15, -0.345, -0.145), iron);
    // the carrier's fingers curled over the top edge
    const skin = M("whHandSkin", "#e8bc96"); for (const x of [-0.42, 0.42]) { b.add(B(x - 0.1, 0.29, -0.1, x + 0.1, 0.39, -0.02), skin); for (let k = 0; k < 4; k++) { const fx = x - 0.075 + k * 0.05; b.add(rod(V(fx, 0.34, -0.11), V(fx, 0.23, -0.11), 0.022), skin); } } }
  if (kind === "heap") { // a heap of dug earth
    ink = false; const e = M("whEarth", "#7a5636"), e2 = M("whEarthL", "#a07c52");
    b.add(new THREE.ConeGeometry(0.75, 0.55, 9).translate(0, 0.27, 0), e); for (let k = 0; k < 16; k++) { const a = rr(k + w) * 6.3, r = 0.2 + 0.6 * rr(k + 9); b.add(chunk(0.07 + 0.08 * rr(k + 3), Math.cos(a) * r, 0.08 + 0.4 * (1 - r), Math.sin(a) * r), k % 2 ? e2 : e); } }
  if (kind === "pit") { // (with a low front lip)
    b.add(B(-1.55, 0, -0.7, 1.55, 0.42, -0.55), M("whEarthL", "#a07c52")); for (let k = 0; k < 14; k++) b.add(chunk(0.08 + 0.06 * rr(k + 40), -1.45 + k * 0.22, 0.42, -0.62), M("whEarth", "#7a5636")); }
  if (kind === "pit") { // a dug basement: earth banks either side of a low floor seen as a cut bank (raised set piece), a ladder
    ink = false; const e = M("whEarth", "#7a5636"), e2 = M("whEarthL", "#a07c52");
    for (const s of [-1, 1]) { b.add(B(s * 1.55, 0, -0.6, s * 3.6, 1.15, 1.6), e2); b.add(B(s * 1.55, 0.25, -0.62, s * 3.6, 0.55, -0.6), e); for (let k = 0; k < 9; k++) b.add(chunk(0.1 + 0.08 * rr(k), s * (1.7 + 1.6 * rr(k + 3)), 1.17, -0.4 + 1.2 * rr(k + 8)), e); }
    b.add(B(-1.55, 0, 1.4, 1.55, 1.15, 1.6), e); b.add(B(-1.55, -0.02, -0.6, 1.55, 0.03, 1.4), e);
    for (const x of [1.0, 1.4]) b.add(rod(V(x, 0, 0.55), V(x, 1.6, 1.15), 0.03), oak); for (let k = 1; k < 7; k++) b.add(rod(V(1.0, k * 0.23, 0.55 + k * 0.086), V(1.4, k * 0.23, 0.55 + k * 0.086), 0.02), oak); }
  if (kind === "shovel") { b.add(rod(V(0, -0.35, 0), V(0, 0.4, 0), 0.025), oak); b.add(B(-0.11, -0.62, -0.015, 0.11, -0.36, 0.015), grey); b.add(rod(V(-0.07, 0.4, 0), V(0.07, 0.4, 0), 0.025), oak); }
  if (kind === "frame") { // red-oxide steel skeleton of I-beams, w = how much is up (0..100): three storeys, columns then girders
    ink = false; const h = 5.6 * Math.max(0.05, w / 100), ox = M("whSteelOx", "#9a3426"), web = M("whSteelWeb", "#6e241c");
    for (const x of [-2.6, -0.9, 0.9, 2.6]) for (const z of [0, 2.2]) { for (const s of [-1, 1]) b.add(B(x + s * 0.07, 0, z - 0.11, x + s * 0.12, h, z + 0.11), ox); b.add(B(x - 0.07, 0, z - 0.02, x + 0.07, h, z + 0.02), web); b.add(B(x - 0.18, 0, z - 0.18, x + 0.18, 0.08, z + 0.18), iron); }
    for (const y of [1.8, 3.6, 5.45]) { if (y > h) continue; for (const z of [0, 2.2]) { for (const s of [-1, 1]) b.add(B(-2.75, y + s * 0.09, z - 0.13, 2.75, y + s * 0.15, z + 0.13), ox); b.add(B(-2.75, y - 0.09, z - 0.03, 2.75, y + 0.09, z + 0.03), web);
        for (const x of [-2.6, -0.9, 0.9, 2.6]) for (const d of [-0.05, 0.05]) b.add(new THREE.SphereGeometry(0.028, 6, 4).translate(x + d, y, z - 0.12), iron); }
      for (const x of [-2.6, -0.9, 0.9, 2.6]) b.add(B(x - 0.07, y - 0.12, 0, x + 0.07, y + 0.12, 2.2), ox); } }
  if (kind === "sling") { b.add(B(-0.9, -0.1, -0.08, 0.9, 0.1, 0.08), steel); for (const s of [-0.7, 0.7]) b.add(rod(V(s, 0.1, 0), V(0, 1.0, 0), 0.015), iron); b.add(rod(V(0, 1.0, 0), V(0, 6, 0), 0.022), iron); b.add(new THREE.TorusGeometry(0.1, 0.035, 8, 16, Math.PI * 1.4).translate(0, 1.0, 0), gold); }
  if (kind === "table") { const L = (w || 20) / 10; b.add(B(-L / 2, 0.78, -0.35, L / 2, 0.84, 0.35), oak); b.add(B(-L / 2 + 0.05, 0.0, -0.3, L / 2 - 0.05, 0.78, -0.26), M("whDrape", "#2a4a7a")); }
  if (kind === "brick") { b.add(B(-0.17, -0.07, -0.08, 0.17, 0.07, 0.08), M("whBrick", "#a85a3c")); b.add(B(-0.05, -0.035, -0.083, 0.05, 0.035, -0.08), ivory); }
  if (kind === "crate") { b.add(B(-0.24, 0, -0.18, 0.24, 0.05, 0.18), dk); for (const s of [-1, 1]) { b.add(B(s * 0.22, 0.05, -0.18, s * 0.24, 0.2, 0.18), oak); b.add(B(-0.24, 0.05, s * 0.16, 0.24, 0.2, s * 0.18), oak); } for (let k = 0; k < 6; k++) b.add(B(-0.19 + k * 0.066, 0.06, -0.12, -0.135 + k * 0.066, 0.22 + 0.05 * (k % 2), 0.1), k % 2 ? M("whBrick", "#a85a3c") : M("whScrap2", "#7a5434")); }
  if (kind === "charred") { // a blackened, checked length of old timber with a pale sawn end
    const c = M("whChar", "#2e2624"), c2 = M("whChar2", "#54463c"); b.add(B(-0.55, -0.1, -0.08, 0.55, 0.1, 0.08), c); for (let k = 0; k < 16; k++) { const x = -0.5 + 0.066 * k; b.add(B(x, -0.092 + 0.05 * (k % 3), -0.092, x + 0.045, -0.052 + 0.05 * (k % 3), -0.08), c2); } b.add(B(0.55, -0.1, -0.08, 0.575, 0.1, 0.08), M("whSawn", "#c89a68"));
    for (const [x, y] of [[-0.55, 0.05], [-0.56, -0.04]]) b.add(new THREE.ConeGeometry(0.05, 0.16, 4).rotateZ(Math.PI / 2).translate(x - 0.06, y, 0), c); }
  if (kind === "torch") { b.add(rod(V(0, -0.35, 0), V(0, 0.18, 0), 0.028), dk); b.add(new THREE.ConeGeometry(0.11, 0.36, 8).translate(0, 0.38 + 0.02 * w, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 0.9, 0.1) })); b.add(new THREE.ConeGeometry(0.06, 0.2, 8).translate(0, 0.32, -0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.4) })); }
  if (kind === "smoke") { ink = false; const m = lam("whSmoke", () => ({ color: "#4a4248" })); for (const [x, y, r] of [[0, 0, 0.7], [0.5, 0.45, 0.55], [-0.45, 0.6, 0.6], [0.1, 1.2, 0.75]]) b.add(new THREE.IcosahedronGeometry(r, 2).translate(x, y, 0), m); }
  if (kind === "heavy") { // the new third floor: a heavy block of rooms with its own roof (origin at its foot, middle)
    ink = false; const wh = M("whWhite", "#f6f3ea"), tr = M("whTrim", "#d9d3c2");
    b.add(B(-3.3, 0, -0.3, 3.3, 1.5, 0.6), wh); b.add(B(-3.45, 1.5, -0.45, 3.45, 1.72, 0.7), M("whRoofM", "#6a7480")); b.add(B(-3.4, 0, -0.36, 3.4, 0.14, -0.3), tr);
    for (let x = -2.6; x <= 2.7; x += 1.04) { b.add(B(x - 0.3, 0.4, -0.34, x + 0.3, 1.18, -0.3), tr); b.add(B(x - 0.24, 0.46, -0.36, x + 0.24, 1.12, -0.34), M("whGlass", "#4c6c8c")); } }
  if (kind === "arrow") { const m = M("whArrow", "#e0332e"); b.add(B(-0.12, 0.1, -0.06, 0.12, 0.8, 0.06), m); b.add(new THREE.ConeGeometry(0.34, 0.46, 4).rotateY(Math.PI / 4).rotateZ(Math.PI).translate(0, -0.12, 0), m); }
  b.build(g, true);
  g.traverse((o) => o.layers.set(ink ? 0 : NOINK));
  return g;
};
