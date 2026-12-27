// The barcode world's props. Origins on the ground (or table) under their middle unless noted; fronts toward local -z.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, rep } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { GROOVES } from "./place";
import { smearTex, barsTex, gumTex, packTex, patentTex } from "./bpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
/** a round-ended rod from a to b */
const rod = (a: THREE.Vector3, c: THREE.Vector3, r: number) => { const d = c.clone().sub(a), g = new THREE.CapsuleGeometry(r, d.length(), 6, 14); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); return g; };
/** a flat strip on the sand along the points (x, z), `w` wide at height y */
const strip = (pts: [number, number][], w: number, y: number) => { const pos: number[] = [], idx: number[] = [];
  pts.forEach(([x, z], i) => { const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; const nx = -dz / l * w / 2, nz = dx / l * w / 2;
    pos.push(x + nx, y, z + nz, x - nx, y, z - nz); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = new Float32Array((pos.length / 3) * 2); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g; };
const flat = (key: string, color: string) => lam(key, () => ({ color, side: THREE.DoubleSide }));

/** one finger furrow along the points: a straight square-ended trough pressed into the sand, darker sand with its shadowed wall
 *  on the sun's side and a lit lip on the other (no outline round it: brown-and-cream wavy strips read as bacon) */
const furrow = (b: Batch, pts: [number, number][], w: number, y = 0.004) => {
  if (pts.length < 2) return;
  const off = (o: number) => pts.map(([x, z], i) => { const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; return [x - dz / l * o, z + dx / l * o] as [number, number]; });
  b.add(strip(pts, w, y), flat("bcTrough", "#83705a"));
  b.add(strip(off(-w * 0.34), w * 0.32, y + 0.002), flat("bcShade", "#5c4a38"));
  b.add(strip(off(w * 0.5 + 0.005), 0.01, y + 0.001), flat("bcLip", "#f8e4b4"));
  // loose grains pushed up along both edges, so it is sand and not a strip of wood
  for (const s of [-1, 1]) off(s * (w * 0.5 + 0.009)).forEach(([x, z], i, L) => { if (!i) return; const [ax, az] = L[i - 1], n = Math.max(1, Math.round(Math.hypot(x - ax, z - az) / 0.055));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, j = (k * 7 + (s > 0 ? 3 : 0)) % 5; b.add(new THREE.IcosahedronGeometry(0.0035 + j * 0.0009, 0).translate(ax + (x - ax) * t + (j - 2) * 0.004, 0.004, az + (z - az) * t + (j - 2) * 0.007), lam("bcRidge", () => ({ color: "#f6e4b4" }))); } });
};

export const buildBProp = (kind: string, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const oak = lam("bcOak", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6240" })), dark = lam("bcDark", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#4e3424" })), iron = M("bcIron", "#3a3a40"),
    steel = M("bcSteel", "#9aa4ac"), skin = lam("bcSkin", () => ({ color: "#f0c49c" }));
  let ink = false;
  if (kind === "grooves") { // the four lines: origin at the fingertips, running w/100 m toward -z
    const L = w / 100; if (L > 0.02) GROOVES.forEach(([x, wd]) => furrow(b, [[x, 0], [x, -L]], wd)); }
  if (kind === "hand") { // a right hand, four fingers dug into the sand at the origin, the palm and wrist toward +z and up
    ink = true;
    GROOVES.forEach(([x, wd], i) => { const r = Math.min(0.034, Math.max(0.022, wd * 0.55)), tip = V(x, 0.012, 0.012), mid = V(x * 0.95, 0.085, 0.07), base = V(x * 0.72, 0.115, 0.17);
      b.add(rod(tip, mid, r), skin); b.add(rod(mid, base, r * 1.08), skin); void i; });
    const palm = new THREE.SphereGeometry(1, 20, 14); palm.scale(0.125, 0.055, 0.1); palm.translate(0, 0.125, 0.21); b.add(palm, skin);
    b.add(rod(V(-0.09, 0.12, 0.2), V(-0.19, 0.07, 0.13), 0.033), skin); b.add(rod(V(-0.19, 0.07, 0.13), V(-0.2, 0.045, 0.05), 0.028), skin);
    b.add(rod(V(0, 0.13, 0.25), V(0, 0.17, 0.34), 0.05), skin); }
  if (kind === "knees") { // a kneeling man's thighs folded forward onto the sand (origin under his middle, knees toward -z)
    ink = true; const pants = M("bcKnees", "#a8875a"); for (const s of [-1, 1]) b.add(rod(V(s * 0.1, 0.05, -0.02), V(s * 0.23, 0.05, -0.11), 0.058), pants); }
  if (kind === "clumps") { // sand heaped in front of the dragging fingers
    for (let k = 0; k < 30; k++) { const s = new THREE.IcosahedronGeometry(0.01 + ((k * 7) % 4) * 0.005, 0); s.translate(((k * 37) % 31 - 15) * 0.012, 0.008, ((k * 17) % 7) * 0.012); b.add(s, lam("bcRidge", () => ({ color: "#f6e4b4" }))); } }
  if (kind === "sleeve" || kind === "forearm") { // a unit limb along +z (scaled to its length by the world)
    ink = true; const sh = lam("bcShirt", () => ({ color: "#f4efe2" }));
    b.add(new THREE.CylinderGeometry(0.075, 0.062, 1, 16).rotateX(-Math.PI / 2).translate(0, 0, 0.5), sh);
    b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 16).rotateX(-Math.PI / 2).translate(0, 0, 0.04), sh); }
  if (kind === "ball") { ink = true; b.add(new THREE.SphereGeometry(0.066, 16, 12), lam("bcShirt", () => ({ color: "#f4efe2" }))); } // the sleeve's shoulder end
  // the gum holder's arm: unlit, in his shirt's orange as it shows on screen (lit by the shop, its underside went dark red-brown)
  const shirt = new THREE.MeshBasicMaterial({ color: "#c8461f" });
  if (kind === "redarm") { // a unit limb along +z (scaled to its length by the world)
    ink = true; b.add(new THREE.CylinderGeometry(0.026, 0.026, 1, 14).rotateX(-Math.PI / 2).translate(0, 0, 0.5), shirt); }
  if (kind === "redjoint") { ink = true; b.add(new THREE.SphereGeometry(0.027, 14, 10), shirt); }
  if (kind === "shells") { for (const [x, z, s, c] of [[0, 0, 1, "#f4a080"], [0.28, 0.1, 0.6, "#fbf0e0"], [-0.34, -0.05, 0.75, "#e88a6a"]] as [number, number, number, string][]) { const f = new THREE.SphereGeometry(0.07 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2); f.scale(1, 0.45, 0.85); f.translate(x, 0, z); b.add(f, M("bcShell" + c, c));
      for (let k = -2; k <= 2; k++) b.add(rod(V(x, 0.033 * s, z + 0.045 * s), V(x + k * 0.025 * s, 0.02 * s, z - 0.05 * s), 0.004), M("bcShellR", "#c86a54")); } }
  if (kind === "star") { ink = true; const m = M("bcStar", "#e8703c"); for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; b.add(rod(V(0, 0.018, 0), V(Math.cos(a) * 0.12, 0.012, Math.sin(a) * 0.12), 0.022), m); } }
  if (kind === "morse") { // four marks of Morse (dashes wide, dots narrow) that stretch toward -z into the four lines: w = stretch 0..100
    const L = 0.6 * (w / 100);
    if (w < 4) GROOVES.forEach(([x, wd]) => { // dash (wide) and dot (narrow), lying in a row
      const dash = wd > 0.04, r = dash ? 0.014 : 0.017, h = dash ? 0.026 : 0, m = flat("bcCore", "#6a4a26");
      if (dash) b.add(strip([[x - h, 0], [x + h, 0]], r * 2, 0.006), m);
      for (const e of dash ? [-h, h] : [0]) { const c = new THREE.CircleGeometry(r, 20); c.rotateX(-Math.PI / 2); c.translate(x + e, 0.007, 0); b.add(c, m); } });
    else GROOVES.forEach(([x, wd]) => furrow(b, [[x, 0.02], [x, 0.0], [x, -L]], wd)); }
  if (kind === "rings") { // the same four lines swept round into circles: w = how far round, 0..100
    const a1 = Math.PI * 2 * Math.max(0.02, w / 100);
    [[0.11, 0.028], [0.21, 0.056], [0.31, 0.032], [0.42, 0.066]].forEach(([R, wd]) => { const n = Math.max(4, Math.round(48 * w / 100)); furrow(b, Array.from({ length: n + 1 }, (_, k) => { const a = -Math.PI / 2 + a1 * (k / n); return [Math.cos(a) * R, Math.sin(a) * R] as [number, number]; }), wd); }); }
  if (kind === "table") { const L = (w || 14) / 10; b.add(B(-L / 2, 0.73, -0.35, L / 2, 0.78, 0.35), oak); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * (L / 2 - 0.08) - 0.035, 0, sz * 0.27 - 0.035, sx * (L / 2 - 0.08) + 0.035, 0.73, sz * 0.27 + 0.035), dark); b.add(B(-L / 2 + 0.05, 0.56, -0.32, L / 2 - 0.05, 0.73, -0.3), dark); }
  if (kind === "bag") { // a brown paper grocery bag with a loaf, greens and a bottle
    b.add(B(-0.13, 0, -0.08, 0.13, 0.3, 0.08), M("bcBag", "#b88a54")); b.add(rod(V(-0.06, 0.28, 0), V(-0.11, 0.45, 0), 0.035), M("bcLoaf", "#d8a050"));
    for (const [x, y] of [[0.02, 0.34], [0.08, 0.37], [0.05, 0.31]]) b.add(new THREE.IcosahedronGeometry(0.05, 1).translate(x, y, 0), M("bcGreen", "#4a9a3c")); b.add(cyl(0.025, 0.025, 0.16, 0.1, 0.36, 0.03), M("bcBottle", "#3a6a8a")); }
  if (kind === "globe") { b.add(cyl(0.08, 0.1, 0.03, 0, 0.015, 0), dark); b.add(cyl(0.012, 0.012, 0.1, 0, 0.07, 0), iron); b.add(new THREE.SphereGeometry(0.14, 20, 14).translate(0, 0.25, 0), M("bcGlobe", "#3a7ab0"));
    for (const [x, y, z, r] of [[-0.06, 0.3, -0.11, 0.05], [0.07, 0.22, -0.11, 0.045], [0.0, 0.34, -0.1, 0.035]]) b.add(new THREE.SphereGeometry(r, 8, 6).translate(x, y, z), M("bcLand", "#6aa040")); }
  if (kind === "diploma") { b.add(B(-0.3, -0.22, 0, 0.3, 0.22, 0.03), M("bcGold", "#e8bc44")); b.add(B(-0.25, -0.17, -0.005, 0.25, 0.17, 0), M("bcPaper", "#f4ecd4")); for (const y of [0.08, 0.02, -0.04]) b.add(B(-0.18, y, -0.008, 0.18, y + 0.012, -0.005), M("bcInk", "#3a3040")); b.add(cyl(0.035, 0.035, 0.006, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.11, -0.008), M("bcRed", "#c8362c")); }
  if (kind === "suitcase") { ink = true; const c = M("bcCase", "#8a4a2a"); b.add(B(-0.24, 0, -0.08, 0.24, 0.3, 0.08), c); for (const x of [-0.14, 0.14]) b.add(B(x - 0.02, -0.002, -0.085, x + 0.02, 0.302, 0.085), dark); for (const x of [-0.07, 0.07]) b.add(B(x - 0.012, 0.3, -0.012, x + 0.012, 0.36, 0.012), dark); b.add(B(-0.08, 0.35, -0.012, 0.08, 0.375, 0.012), dark); }
  if (kind === "machine") { // the test machine, as big as a desk: a metal cabinet on the floor (desk height and length), dials on its
    // front, a lamp housing with a lens on top beside the print it reads
    const body = M("bcBox", "#4f6b74"), trim = M("bcBoxT", "#2e3a44");
    for (const x of [-0.52, 0.52]) for (const z of [-0.2, 0.2]) b.add(B(x - 0.05, 0, z - 0.05, x + 0.05, 0.08, z + 0.05), iron);
    b.add(B(-0.62, 0.08, -0.28, 0.62, 0.8, 0.28), body); b.add(B(-0.65, 0.8, -0.31, 0.65, 0.85, 0.31), steel); b.add(B(-0.63, 0.08, -0.29, 0.63, 0.13, 0.29), trim);
    b.add(B(-0.54, 0.44, -0.295, 0.54, 0.74, -0.28), trim);
    for (const [x, a] of [[-0.36, 0.8], [0, -0.5], [0.36, 0.2]]) { b.add(cyl(0.11, 0.11, 0.025, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0.59, -0.3), steel); b.add(cyl(0.088, 0.088, 0.02, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0.59, -0.315), M("bcDial", "#f0e8d4"));
      b.add(rod(V(x, 0.59, -0.33), V(x + Math.sin(a) * 0.065, 0.59 + Math.cos(a) * 0.065, -0.33), 0.007), M("bcRed", "#c8362c")); }
    for (const x of [-0.42, -0.3, -0.18]) b.add(cyl(0.033, 0.033, 0.05, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0.33, -0.3), iron);
    b.add(cyl(0.033, 0.033, 0.04, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.33, -0.29), M("bcRed", "#c8362c"));
    for (let k = 0; k < 5; k++) b.add(B(0.14, 0.2 + k * 0.045, -0.29, 0.5, 0.218 + k * 0.045, -0.28), trim);
    b.add(B(0.12, 0.85, -0.14, 0.46, 1.14, 0.18), trim); b.add(B(0.18, 1.14, -0.08, 0.4, 1.2, 0.12), steel);
    b.add(cyl(0.085, 0.085, 0.12, 0, 0, 0).rotateZ(Math.PI / 2).translate(0.06, 0.99, -0.02), steel); b.add(cyl(0.062, 0.062, 0.03, 0, 0, 0).rotateZ(Math.PI / 2).translate(-0.015, 0.99, -0.02), M("bcLens", "#7ac8e8"));
    const sheet = new THREE.PlaneGeometry(0.34, 0.34).rotateX(-Math.PI / 2).translate(-0.24, 0.853, -0.06); b.add(sheet, lam("bcSheet0", () => ({ map: smearTex(0) }))); }
  if (kind === "lamp500") { // the big bulb on its stand, lit: w = glare 0..10 (origin at the stand's foot)
    b.add(cyl(0.12, 0.14, 0.04, 0, 0.02, 0), iron); b.add(cyl(0.022, 0.022, 0.34, 0, 0.2, 0), iron); b.add(cyl(0.07, 0.07, 0.1, 0, 0.4, 0), M("bcGold", "#e8bc44"));
    b.add(new THREE.SphereGeometry(0.17, 24, 18).translate(0, 0.62, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.1) }));
    b.add(cyl(0.075, 0.11, 0.08, 0, 0.47, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.4, 0.8) }));
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, r0 = 0.23, r1 = 0.31 + (k % 2) * 0.06 + 0.004 * w; b.add(rod(V(Math.cos(a) * r0, 0.62 + Math.sin(a) * r0, 0), V(Math.cos(a) * r1, 0.62 + Math.sin(a) * r1, 0), 0.011), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.6, 0.5) })); } }
  if (kind === "moneybag") { const s = new THREE.SphereGeometry(0.13, 16, 12); s.scale(1, 0.9, 0.9); s.translate(0, 0.11, 0); b.add(s, M("bcSack", "#c8a86a")); b.add(cyl(0.07, 0.04, 0.08, 0, 0.24, 0), M("bcSack", "#c8a86a")); b.add(cyl(0.048, 0.048, 0.025, 0, 0.215, 0), M("bcRed", "#c8362c"));
    for (let k = 0; k < 7; k++) b.add(cyl(0.035, 0.035, 0.012, 0.2 + (k % 2) * 0.05, 0.007 + k * 0.011, 0.02), M("bcGold", "#e8bc44")); }
  if (kind === "label") { // a printed round label flat on the table, smeared w = 0..3
    b.add(new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.004, 0), lam("bcSm" + w, () => ({ map: smearTex(w), emissive: new THREE.Color(0.22, 0.22, 0.22) }))); }
  if (kind === "roller") { ink = true; b.add(cyl(0.07, 0.07, 0.66, 0, 0, 0).rotateX(Math.PI / 2), M("bcRoll", "#24202a")); for (const z of [-0.36, 0.36]) b.add(rod(V(0, 0, z), V(0.12, 0.14, z), 0.016), steel); b.add(rod(V(0.12, 0.14, -0.36), V(0.12, 0.14, 0.36), 0.016), steel); b.add(rod(V(0.12, 0.14, 0), V(0.3, 0.3, 0), 0.03), dark); }
  if (kind === "board") { // a drafting board on an easel, w bars drawn (origin at the floor)
    for (const x of [-0.45, 0.45]) b.add(rod(V(x * 1.15, 0, 0.1), V(x, 1.5, 0.06), 0.028), dark); b.add(B(-0.55, 0.72, -0.06, 0.55, 0.78, 0.1), dark); b.add(B(-0.52, 0.78, 0.02, 0.52, 1.56, 0.06), oak);
    b.add(new THREE.PlaneGeometry(0.94, 0.72).rotateY(Math.PI).translate(0, 1.17, 0.012), lam("bcBd" + w, () => ({ map: barsTex(w), emissive: new THREE.Color(0.2, 0.2, 0.2) }))); }
  if (kind === "pencil") { ink = true; b.add(rod(V(0, 0, 0), V(0.05, 0.07, -0.14), 0.014), M("bcPencil", "#e8a82c")); b.add(new THREE.SphereGeometry(0.016, 8, 6), iron); }
  if (kind === "counter") { const L = (w || 24) / 10; b.add(B(-L / 2, 0, -0.3, L / 2, 0.86, 0.3), M("bcCtr", "#b8423a")); b.add(B(-L / 2 - 0.04, 0.86, -0.34, L / 2 + 0.04, 0.92, 0.34), steel); for (let x = -L / 2 + 0.1; x < L / 2 - 0.3; x += 0.55) b.add(B(x, 0.14, -0.32, x + 0.4, 0.72, -0.3), M("bcCtrP", "#d8d4c8")); }
  if (kind === "register") { ink = true; const c = M("bcReg", "#d8cdb0"); b.add(B(-0.2, 0, -0.16, 0.2, 0.14, 0.16), c); b.add(B(-0.16, 0.14, 0.0, 0.16, 0.34, 0.14), c); b.add(B(-0.12, 0.34, 0.04, 0.12, 0.42, 0.1), dark); for (let r = 0; r < 3; r++) for (let k = -3; k <= 3; k++) b.add(cyl(0.016, 0.016, 0.025, k * 0.045, 0.15, -0.12 + r * 0.04), M("bcKey", "#4a2a22")); }
  if (kind === "scanner") { // the checkout's scanner: a steel plate with a window and the red light fanned up from it
    b.add(B(-0.2, 0, -0.16, 0.2, 0.03, 0.16), steel); b.add(B(-0.12, 0.03, -0.09, 0.12, 0.034, 0.09), M("bcWindow", "#3a1418"));
    const red = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.0, 0.0) }); for (const [x, a] of [[0, 0], [-0.05, 0.6], [0.05, -0.6]]) b.add(B(-0.1, 0.035, -0.003, 0.1, 0.039, 0.003).rotateY(a).translate(x, 0, 0), red); }
  if (kind === "beam") { b.add(B(-0.2, -0.004, -0.004, 0.2, 0.004, 0.004), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.0, 0.0) })); }
  if (kind === "gum") { // a plain pack of gum, w/100 m long (origin at its middle), its coded face toward -z
    ink = true; const L = (w || 20) / 100, H = L * 0.39, T = L * 0.14; b.add(B(-L / 2, -H / 2, -T / 2, L / 2, H / 2, T / 2), M("bcGumS", "#2e8a50"));
    b.add(new THREE.PlaneGeometry(L, H).rotateY(Math.PI).translate(0, 0, -T / 2 - 0.001), lam("bcGumF", () => ({ map: gumTex(), emissive: new THREE.Color(0.25, 0.25, 0.25) }))); }
  if (kind === "pack") { // a slim yellow pack of chewing gum, w/100 m long (origin at its middle): torn open at +x (screen left)
    // with the foil sticks showing, its bar code on the face toward -z
    ink = true; const L = (w || 22) / 100, H = L * 0.38, T = L * 0.14;
    b.add(B(-L / 2, -H / 2, -T / 2, L / 2, H / 2, T / 2), M("bcPackY", "#f4c62c"));
    b.add(new THREE.PlaneGeometry(L, H).rotateY(Math.PI).translate(0, 0, -T / 2 - 0.001), lam("bcPackF", () => ({ map: packTex(), emissive: new THREE.Color(0.25, 0.25, 0.25) })));
    b.add(B(L / 2, -H * 0.49, -T * 0.52, L / 2 + L * 0.025, H * 0.49, T * 0.52), steel);
    // two wide flat sticks slid out of the end: silver foil with the yellow sleeve, the front one unwrapped to the scored pink gum
    const foil = M("bcFoil", "#c4ced8"), band = M("bcFoilB", "#f4c62c"), chew = M("bcChew", "#f0a6a0"), score = M("bcScore", "#b86a6a");
    for (const [y, out, z] of [[H * 0.2, 0.2, 0.01], [-H * 0.2, 0.3, -0.012]]) { const x1 = L / 2 + L * out, h = H * 0.21, t = T * 0.14;
      b.add(B(L / 2, y - h, z - t, x1, y + h, z + t), foil); b.add(B(L / 2 + L * 0.06, y - h * 1.03, z - t * 1.15, L / 2 + L * 0.14, y + h * 1.03, z + t * 1.15), band);
      if (y < 0) { b.add(B(x1, y - h * 0.92, z - t * 0.8, x1 + L * 0.14, y + h * 0.92, z + t * 0.8), chew);
        for (const k of [0.035, 0.07, 0.105]) b.add(B(x1 + L * k, y - h * 0.85, z - t * 0.9, x1 + L * (k + 0.008), y + h * 0.85, z - t * 0.8), score); } } }
  if (kind === "pinch" || kind === "pinchArm" || kind === "pinchOwn") { // ("pinchOwn": in the gum holder's own tan)
    const hs = kind === "pinchOwn" ? lam("bcSkinOwn", () => ({ color: "#ac8262", emissive: new THREE.Color("#553828") })) : skin; // a hand holding the pack by its -x end (origin at that end): thumb on the face,
    // fingers behind; "pinchArm" adds the cashier's sleeve running out of the picture
    ink = true;
    b.add(rod(V(-0.045, -0.04, -0.035), V(0.022, -0.012, -0.034), 0.014), hs);
    for (const y of [0.022, -0.008, -0.038]) b.add(rod(V(-0.05, y - 0.012, 0.034), V(0.03, y, 0.03), 0.0135), hs);
    const palm = new THREE.SphereGeometry(1, 18, 12); palm.scale(0.038, 0.05, 0.04); palm.translate(-0.05, -0.022, 0); b.add(palm, hs);
    b.add(rod(V(-0.06, -0.028, 0), V(-0.11, -0.045, 0), 0.026), hs);
    if (kind === "pinchArm") b.add(rod(V(-0.14, -0.05, 0), V(-0.6, -0.07, 0.06), 0.042), M("bcCuff", "#2e8a7a")); }
  if (kind === "patent") { b.add(new THREE.PlaneGeometry(0.42, 0.54).rotateY(Math.PI), lam("bcPatM", () => ({ map: patentTex(), emissive: new THREE.Color(0.35, 0.35, 0.35), side: THREE.DoubleSide }))); }
  if (kind === "disc") { // the bull's-eye on a card standing on the table (origin at its middle), turned by roll
    ink = true; b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 48).rotateX(Math.PI / 2), M("bcCardW", "#f8f4e8")); b.add(new THREE.CircleGeometry(0.24, 48).rotateY(Math.PI).translate(0, 0, -0.012), lam("bcSm0D", () => ({ map: smearTex(0), emissive: new THREE.Color(0.25, 0.25, 0.25) }))); }
  if (kind === "arrow") { // a curved red arrow round the disc: it turns, the rings look the same
    ink = true; const m = new THREE.MeshBasicMaterial({ color: "#e0332e" }); b.add(new THREE.TorusGeometry(0.33, 0.016, 8, 40, Math.PI * 1.4), m); const c = new THREE.ConeGeometry(0.045, 0.09, 12); const a = Math.PI * 1.4; c.rotateZ(a); c.translate(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0); b.add(c, m); }
  b.build(g, true);
  g.traverse((o) => o.layers.set(ink ? 0 : NOINK));
  return g;
};
