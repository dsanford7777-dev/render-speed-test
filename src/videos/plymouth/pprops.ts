// The Plymouth props: the Rock (whole, its two halves, the halves together with the carved "1620"), an ox pair under a yoke, a
// heavy timber carriage on spoked wheels, Faunce's carrying chair, the tools (hammer, mallet and chisel, screw jack, lever), a
// stack of squared timbers and surveyor's stakes, the desk things (open book, inkwell, quill, candle), the doorstep slab.
// Local origin on the ground under the middle, front toward local -z. Rules: no ink line, nothing floats, wheels have all spokes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { rep } from "../bridge/paint";
import { ROCK } from "./place";
import { bookTex, carveTex } from "./ppaint";

export const PKINDS = ["rock", "rockTop", "rockBot", "rock1620", "oxen", "cart", "sedan", "hammer", "mallet", "chisel", "jack", "lever", "timbers", "stakes", "desktop", "slab", "cap"] as const;
export type PKind = typeof PKINDS[number];
export const isPKind = (k: string): k is PKind => (PKINDS as readonly string[]).includes(k);

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
const hsh = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number, z: number) => { // smooth value noise in 3D
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, s = (t: number) => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const c = (a: number, b: number, d: number) => hsh(xi + a, yi + b, zi + d), l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w); };

/** the Rock's shape: a squat boulder (l x h x d), lumpy (soft noise, no facets), flat-footed and sunk a little into the sand;
 *  `part` keeps only what lies below or above the split (a ragged split face, flattened onto the break); the top part's origin
 *  is on its split face, so it stands on its break when set on the ground */
const rockGeo = (part: "whole" | "top" | "bot") => {
  const R = ROCK, g = new THREE.SphereGeometry(1, 64, 40), p = g.attributes.position as THREE.BufferAttribute, col: number[] = [];
  const jag = (x: number, z: number) => 0.06 * Math.sin(x * 3.1 + 0.7) + 0.04 * Math.sin(z * 5.3 + x * 1.7) + 0.035 * (vn(x * 4, 0, z * 4) - 0.5);
  for (let i = 0; i < p.count; i++) { const ux = p.getX(i), uy = p.getY(i), uz = p.getZ(i);
    let x = ux * R.l / 2, y = (uy * 0.5 + 0.5) * R.h * 1.05 - 0.08, z = uz * R.d / 2;
    // the front's middle (where "1620" is cut) stays smooth; elsewhere soft lumps
    const front = uz < 0 ? (1 - Math.min(1, Math.abs(ux) / 0.42)) * (1 - Math.min(1, Math.abs(uy - 0.0) / 0.55)) : 0;
    const k = (0.16 * (vn(ux * 2.2 + 3, uy * 2.2, uz * 2.2) - 0.5) + 0.07 * (vn(ux * 5 + 9, uy * 5, uz * 5) - 0.5)) * (1 - front);
    x += ux * k * R.l / 2; z += uz * k * R.d / 2; y += Math.max(0, uy) * k * R.h * 0.6;
    if (uy > 0.55) y -= (uy - 0.55) * 0.35 * R.h; // a broad, slightly flattened top
    y = Math.max(y, -0.08);
    const cut = R.cut + jag(x, z);
    if (part === "bot") y = Math.min(y, cut); else if (part === "top") y = Math.max(y, cut) - R.cut;
    p.setXYZ(i, x, y, z);
    const n = vn(x * 3 + 5, y * 3, z * 3), wet = part === "top" ? 0 : Math.max(0, 1 - (y + 0.08) / 0.3);
    const split = part !== "whole" && Math.abs((part === "top" ? y + R.cut : y) - cut) < 0.012 ? 1 : 0;
    const c = new THREE.Color().setRGB(0.5 + 0.12 * n, 0.47 + 0.11 * n, 0.42 + 0.1 * n);
    if (split) c.setRGB(0.66 + 0.06 * n, 0.62 + 0.06 * n, 0.56 + 0.05 * n); // the fresh break: paler, warmer
    c.multiplyScalar(1 - 0.28 * wet); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
const rockMat = () => lam("plyRockM", () => ({ color: "#77746e" }));

/** the ox: a broad brown body (a stretched sphere), a deep chest, four legs to the ground with dark hooves, a heavy head low in
 *  front with short curved horns, a tail; heading +x */
const oxGroup = (b: Batch, ox: number, oz: number, hide: string, seed: number) => {
  const hm = M("plyOx" + hide, hide), dk = M("plyOxD", "#3a2618"), horn = M("plyHorn", "#e8dcc0"), muz = M("plyMuz", "#c8a890");
  const body = new THREE.SphereGeometry(1, 24, 16); body.scale(1.15, 0.5, 0.42); body.translate(ox, 1.18, oz); b.add(body, hm);
  const chest = new THREE.SphereGeometry(1, 18, 12); chest.scale(0.45, 0.48, 0.4); chest.translate(ox + 0.78, 1.08, oz); b.add(chest, hm);
  const hump = new THREE.SphereGeometry(1, 16, 10); hump.scale(0.4, 0.3, 0.34); hump.translate(ox + 0.7, 1.45, oz); b.add(hump, hm);
  for (const [lx, lz] of [[0.75, -0.2], [0.75, 0.2], [-0.8, -0.2], [-0.8, 0.2]]) { b.add(cyl(0.085, 0.07, 0.9, ox + lx, 0.5, oz + lz, 10), hm); b.add(cyl(0.075, 0.085, 0.1, ox + lx, 0.05, oz + lz, 10), dk); }
  const head = new THREE.SphereGeometry(1, 18, 12); head.scale(0.36, 0.26, 0.22); head.rotateZ(-0.5); head.translate(ox + 1.42, 1.18, oz); b.add(head, hm);
  const m = new THREE.SphereGeometry(1, 14, 10); m.scale(0.15, 0.13, 0.15); m.translate(ox + 1.66, 0.98, oz); b.add(m, muz);
  for (const sz of [-1, 1]) { const h = new THREE.TorusGeometry(0.16, 0.03, 6, 12, Math.PI * 0.6); h.rotateX(Math.PI / 2); h.rotateY(sz > 0 ? -0.3 : Math.PI + 0.3); h.translate(ox + 1.36, 1.42, oz + sz * 0.16); b.add(h, horn);
    const ear = new THREE.SphereGeometry(1, 8, 6); ear.scale(0.1, 0.05, 0.08); ear.translate(ox + 1.3, 1.34, oz + sz * 0.22); b.add(ear, hm); }
  const t = cyl(0.025, 0.02, 0.8, 0, -0.4, 0, 6); t.rotateZ(-0.15); t.translate(ox - 1.15, 1.32, oz); b.add(t, hm);
  void seed; };

/** a spoked wheel (radius r, in the local x-y plane), hub at (x, y, z) */
const wheel = (b: Batch, x: number, y: number, z: number, r: number) => { const w = M("plyWheel", "#5a3e26"), ir = M("plyIron", "#2c2a2c");
  const rim = new THREE.TorusGeometry(r, 0.045, 8, 32); rim.translate(x, y, z); b.add(rim, ir);
  const rim2 = new THREE.TorusGeometry(r - 0.06, 0.04, 8, 32); rim2.translate(x, y, z); b.add(rim2, w);
  b.add(cyl(0.09, 0.09, 0.2, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(x, y, z), w);
  for (let k = 0; k < 12; k++) { const s = cyl(0.022, 0.022, r - 0.08, 0, (r - 0.08) / 2, 0, 6); s.rotateZ((k / 12) * Math.PI * 2); s.translate(x, y, z); b.add(s, w); } };

export const buildPProp = (kind: PKind, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const oak = lam("plyPrOak", () => ({ map: planksHD(), color: "#7a5236" })), dark = lam("plyPrDark", () => ({ map: planksHD(), color: "#4e3424" })), iron = M("plyPrIron", "#2c2a2c");
  // the rock keeps its own mesh: Batch drops vertex colours
  const rk = (geo: THREE.BufferGeometry) => { const m = new THREE.Mesh(geo, rockMat()); m.castShadow = true; m.receiveShadow = true; g.add(m); };
  if (kind === "rock") rk(rockGeo("whole"));
  if (kind === "rockBot") rk(rockGeo("bot"));
  if (kind === "rockTop") rk(rockGeo("top"));
  if (kind === "rock1620") { rk(rockGeo("bot")); const t = rockGeo("top"); t.translate(0, ROCK.cut + 0.005, 0); rk(t);
    // the carved date on the front's smooth middle (w = digits cut so far, 0..4)
    const n = Math.round(w || 4); if (n > 0) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.31), new THREE.MeshLambertMaterial({ map: carveTex(n), transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }));
      const bg = rockGeo("bot"), bp = bg.attributes.position as THREE.BufferAttribute; let zf = 0; for (let i = 0; i < bp.count; i++) if (Math.abs(bp.getX(i)) < 0.25 && Math.abs(bp.getY(i) - 0.5) < 0.1) zf = Math.min(zf, bp.getZ(i));
      d.position.set(0, 0.5, zf - 0.025); d.rotation.y = Math.PI; g.add(d); } }
  if (kind === "slab") { // the doorstep: a rough grey granite slab, its top worn flat, ragged ends
    const s = new THREE.BoxGeometry(1.25, 0.3, 0.62, 10, 3, 6), p = s.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = y > 0.14 ? 0.01 : 0.05; p.setXYZ(i, x + (vn(x * 6, y * 6, z * 6) - 0.5) * k * 2, y + 0.15, z + (vn(x * 5 + 3, y * 5, z * 5) - 0.5) * k * 2); }
    s.computeVertexNormals(); b.add(s, M("plySlab", "#8a847a")); }
  if (kind === "oxen") { // a pair under one yoke (along z), heading +x; the yoke beam across their necks, bows under it, a chain back
    oxGroup(b, 0, -0.55, "#7a4a2a", 1); oxGroup(b, 0, 0.55, "#8a5a34", 2);
    b.add(B(1.02, 1.5, -0.95, 1.18, 1.64, 0.95), oak); for (const sz of [-1, 1]) { const bw = new THREE.TorusGeometry(0.26, 0.025, 6, 14, Math.PI); bw.rotateZ(Math.PI); bw.rotateY(Math.PI / 2); bw.translate(1.1, 1.52, sz * 0.55); b.add(bw, dark); } }
  if (kind === "cart") { // a heavy low carriage: a plank bed on two axles, four spoked wheels, a tongue out to the front (+x); w tips it (rad)
    b.add(B(-1.25, 0.62, -0.72, 1.25, 0.76, 0.72), oak); for (const sz of [-1, 1]) b.add(B(-1.25, 0.76, sz * 0.72 - 0.05, 1.25, 0.92, sz * 0.72 + 0.05), dark);
    for (const x of [-0.85, 0.85]) b.add(cyl(0.05, 0.05, 1.8, 0, 0, 0, 8).rotateX(Math.PI / 2).translate(x, 0.52, 0), iron);
    for (const x of [-0.85, 0.85]) for (const sz of [-1, 1]) wheel(b, x, 0.52, sz * 0.88, 0.5);
    b.add(B(1.25, 0.6, -0.05, 2.9, 0.7, 0.05), dark); }
  if (kind === "sedan") { // Faunce's carrying chair: a high-backed wooden armchair with a long carrying pole along each side (local x)
    b.add(B(-0.28, 0.5, -0.26, 0.28, 0.56, 0.26), oak); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.24 - 0.03, 0, sz * 0.22 - 0.03, sx * 0.24 + 0.03, 0.5, sz * 0.22 + 0.03), dark);
    b.add(B(-0.28, 0.56, 0.2, 0.28, 1.25, 0.26), oak); for (const sx of [-1, 1]) b.add(B(sx * 0.27 - 0.03, 0.56, -0.24, sx * 0.27 + 0.03, 0.8, 0.26), dark);
    for (const sx of [-1, 1]) b.add(cyl(0.035, 0.035, 3.4, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0, 0.72, sx * 0.33), dark);
    for (const sx of [-1, 1]) b.add(B(-0.26, 0.68, sx * 0.33 - 0.02, 0.26, 0.76, sx * 0.31 + 0.02), dark); }
  if (kind === "hammer") { // a hand hammer (origin at the grip, handle along local x, head up at the +x end)
    b.add(cyl(0.018, 0.018, 0.34, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0.12, 0, 0), oak); b.add(B(0.27, -0.03, -0.03, 0.33, 0.11, 0.03), iron); }
  if (kind === "mallet") { b.add(cyl(0.018, 0.018, 0.3, 0, 0, 0, 8).rotateZ(Math.PI / 2).translate(0.1, 0, 0), oak); b.add(cyl(0.06, 0.06, 0.14, 0, 0, 0, 12).translate(0.27, 0.02, 0), dark); }
  if (kind === "chisel") { b.add(cyl(0.012, 0.012, 0.2, 0, 0, 0, 6).rotateZ(Math.PI / 2).translate(0.1, 0, 0), iron); b.add(B(0.19, -0.012, -0.02, 0.24, 0.012, 0.02), iron); }
  if (kind === "jack") { // a screw jack: a squat iron barrel, the screw, a top plate, a T bar through the screw
    b.add(cyl(0.12, 0.16, 0.36, 0, 0.18, 0, 14), iron); b.add(cyl(0.04, 0.04, 0.2, 0, 0.46, 0, 10), M("plyScrew", "#5a5a60")); b.add(cyl(0.11, 0.11, 0.04, 0, 0.58, 0, 14), iron);
    b.add(cyl(0.015, 0.015, 0.6, 0, 0, 0, 6).rotateZ(Math.PI / 2).translate(0, 0.5, 0), iron); }
  if (kind === "lever") b.add(cyl(0.035, 0.045, 2.4, 0, 0, 0, 8).rotateZ(Math.PI / 2), oak); // a long wooden lever along local x (origin at its middle)
  if (kind === "timbers") { // squared timbers stacked in three layers on the sand, their ends toward the cameras' sides (along x)
    const L = w || 3.2; for (const [z, y] of [[-0.42, 0], [-0.14, 0], [0.14, 0], [0.42, 0], [-0.28, 0.26], [0, 0.26], [0.28, 0.26], [-0.14, 0.52], [0.14, 0.52]] as [number, number][]) b.add(B(-L / 2 + (y > 0.3 ? 0.2 : 0), y, z - 0.12, L / 2 - (y > 0.3 ? 0.1 : 0), y + 0.25, z + 0.12, 1), lam("plyTimber", () => ({ map: rep(planksHD(), 1, 0.3), color: "#a07850" }))); }
  if (kind === "stakes") { // three surveyor's stakes driven into the sand in a line along x, a white rag tied to each top
    for (const x of [-1.2, 0, 1.2]) { b.add(B(x - 0.03, 0, -0.03, x + 0.03, 0.9, 0.03), oak); b.add(B(x - 0.06, 0.78, -0.045, x + 0.06, 0.86, 0.045), M("plyRag", "#efe8d8")); } }
  if (kind === "desktop") { // on the table top (origin there): the open book lying flat, an inkwell with a quill in it, a lit candle
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), lam("plyBookM", () => ({ map: bookTex(), emissive: new THREE.Color(0.2, 0.18, 0.15), emissiveMap: bookTex() }))); bk.rotation.x = -Math.PI / 2; bk.position.set(-0.1, 0.012, -0.02); g.add(bk);
    b.add(B(-0.36, 0, -0.2, 0.16, 0.012, 0.16), M("plyBookC", "#3a2216"));
    b.add(cyl(0.035, 0.04, 0.06, 0.32, 0.03, 0.05, 12), M("plyInk", "#2a2a30")); { const q = new THREE.ConeGeometry(0.018, 0.28, 6); q.rotateZ(-0.5); q.translate(0.38, 0.17, 0.05); b.add(q, M("plyQuill", "#f0ece2")); }
    b.add(cyl(0.05, 0.06, 0.02, -0.55, 0.01, 0.15, 12), M("plyPew", "#8a8a90")); b.add(cyl(0.022, 0.022, 0.2, -0.55, 0.12, 0.15, 10), M("plyWax", "#efe4c8"));
    const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8).scale(0.016, 0.04, 0.016), new THREE.MeshBasicMaterial({ color: "#ffd890" })); fl.position.set(-0.55, 0.26, 0.15); g.add(fl); }
  if (kind === "cap") { // a liberty cap: a soft red cap hung at the pole's top (origin at its base)
    const c = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); c.scale(0.22, 0.3, 0.2); b.add(c, M("plyCap", "#b02a26")); }
  b.build(g, true);
  if (kind === "cart" && w) { const inner = new THREE.Group(); while (g.children.length) inner.add(g.children[0]); inner.rotation.x = w; g.add(inner); }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
