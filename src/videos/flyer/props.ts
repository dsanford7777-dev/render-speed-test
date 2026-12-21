// Foreground props (fdny review 5: no dead ground; the bottom fifth of every shot holds the subject or something in front of
// it). Each is built once per use, local origin on the ground under its middle, its front toward local -z (the cameras' side);
// `w` stretches the long ones (bench, rail, bar, kerb). Sets' rules: no ink line, nothing floats, every leg reaches the floor.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { lam } from "../bridge/build";
import { NOINK } from "../bridge/ink";
import { ctex, rep } from "../bridge/paint";
import { barkTex } from "./hpaint";
import { envTex } from "./spaint";

/** the iron ore's rock (the held lump's colours): dark brown-red, darker mottling, grey patches, a few silver flecks */
const oreRockTex = () => ctex("hbOreRock", 256, 256, (g) => { g.fillStyle = "#4a322e"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 60; k++) { const x = (k * 97) % 256, y = (k * 61 + 17) % 256, r = 6 + ((k * 13) % 14); g.fillStyle = k % 3 ? "rgba(46,26,22,0.35)" : "rgba(104,60,52,0.35)"; g.beginPath(); g.ellipse(x, y, r, r * 0.7, k, 0, 7); g.fill(); }
  g.fillStyle = "#6a6464"; for (let k = 0; k < 26; k++) { const x = (k * 71 + 30) % 256, y = (k * 113 + 50) % 256, r = 4 + ((k * 7) % 6); g.beginPath(); g.ellipse(x, y, r, r * 0.7, k * 0.6, 0, 7); g.fill(); }
  g.fillStyle = "#dfe6ec"; for (let k = 0; k < 18; k++) { const x = (k * 53 + 11) % 256, y = (k * 89 + 23) % 256; g.fillRect(x, y, 3, 3); } });
/** an office rug, muted: a dark red field with a small repeat of navy-and-gold diamonds, a navy border between cream lines */
const rugTex = () => ctex("hbRug2", 512, 580, (g) => { g.fillStyle = "#33404e"; g.fillRect(0, 0, 512, 580); g.fillStyle = "#cdbf9c"; g.fillRect(16, 16, 480, 548); g.fillStyle = "#33404e"; g.fillRect(22, 22, 468, 536);
  g.fillStyle = "#cdbf9c"; g.fillRect(52, 52, 408, 476); g.fillStyle = "#6c302a"; g.fillRect(58, 58, 396, 464);
  const dia = (x: number, y: number, r: number) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fill(); };
  g.fillStyle = "#a88a58"; for (let x = 40; x < 480; x += 26) { dia(x, 37, 6); dia(x, 543, 6); } for (let y = 64; y < 520; y += 26) { dia(37, y, 6); dia(475, y, 6); }
  for (let y = 100; y < 500; y += 66) for (let x = 108 + ((y / 66) % 2) * 33; x < 420; x += 66) { g.fillStyle = "#3a3a48"; dia(x, y, 20); g.fillStyle = "#a88a58"; dia(x, y, 8); }
  g.fillStyle = "rgba(30,14,12,0.22)"; for (let k = 0; k < 500; k++) g.fillRect((k * 97) % 512, (k * 61) % 580, 3, 3); });
/** a carpet bag's tapestry (round 8: muted, no dots or bands): a worn brown field with soft olive and ochre leaf sprays in an
 * irregular repeat, a darker warp grain over it */
const carpetTex = () => ctex("hbCarpetT2", 256, 256, (g) => { g.fillStyle = "#6a4c34"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 22; k++) { const x = (k * 89 + 20) % 256, y = (k * 57 + 40) % 256, a = k * 0.9;
    g.fillStyle = k % 2 ? "rgba(96,104,62,0.55)" : "rgba(146,112,64,0.5)";
    for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + Math.cos(a + j * 1.6) * 9, y + Math.sin(a + j * 1.6) * 9, 9, 4, a + j * 1.6, 0, 7); g.fill(); } }
  g.fillStyle = "rgba(40,26,18,0.28)"; for (let x = 0; x < 256; x += 4) g.fillRect(x, 0, 1, 256);
  g.fillStyle = "rgba(40,26,18,0.18)"; for (let k = 0; k < 400; k++) g.fillRect((k * 97) % 256, (k * 61) % 256, 2, 2); });
/** a travelling trunk's boards: dark stained wood in horizontal slats, darker seams and a little grain */
const trunkWoodTex = () => ctex("hbTrunkWood", 256, 256, (g) => { g.fillStyle = "#4a3022"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(26,16,10,0.25)"; for (let k = 0; k < 90; k++) g.fillRect((k * 53) % 256, (k * 37) % 256, 40 + ((k * 17) % 50), 1);
  g.fillStyle = "rgba(120,84,56,0.18)"; for (let k = 0; k < 60; k++) g.fillRect((k * 71 + 9) % 256, (k * 29 + 5) % 256, 30 + ((k * 13) % 40), 1);
  g.fillStyle = "#22140c"; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 3); });
/** a soft round contact shadow (dark in the middle, fading out) */
const softShadowTex = () => ctex("hbSoftShadow", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(52,32,18,0.5)"); gr.addColorStop(0.6, "rgba(52,32,18,0.28)"); gr.addColorStop(1, "rgba(52,32,18,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });


/** Orville's portrait: a cartoon bust in the Shorts' own drawing style (round outlined head, grey hair, grey moustache, a quiet mouth),
 *  charcoal suit, high white collar, dark tie, on a warm sepia ground */
const orvilleBust = () => ctex("fwOrvilleBust", 360, 460, (g) => { const gr = g.createLinearGradient(0, 0, 0, 460); gr.addColorStop(0, "#d8c49a"); gr.addColorStop(1, "#b89c70"); g.fillStyle = gr; g.fillRect(0, 0, 360, 460);
  g.lineWidth = 9; g.strokeStyle = "#120c16"; g.lineJoin = "round";
  g.fillStyle = "#3a3a40"; g.beginPath(); g.moveTo(30, 470); g.quadraticCurveTo(40, 340, 130, 318); g.lineTo(230, 318); g.quadraticCurveTo(320, 340, 330, 470); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f4f0e6"; g.beginPath(); g.moveTo(140, 318); g.lineTo(180, 392); g.lineTo(220, 318); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a2a2a"; g.beginPath(); g.moveTo(172, 372); g.lineTo(188, 372); g.lineTo(194, 450); g.lineTo(180, 462); g.lineTo(166, 450); g.closePath(); g.fill();
  g.fillStyle = "#f0caa4"; g.fillRect(152, 270, 56, 62); g.strokeRect(152, 270, 56, 62);
  g.fillStyle = "#f0caa4"; g.beginPath(); g.ellipse(180, 190, 92, 108, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#8e8a86"; g.beginPath(); g.ellipse(180, 118, 94, 52, 0, Math.PI, 0); g.lineTo(272, 150); g.quadraticCurveTo(230, 112, 180, 112); g.quadraticCurveTo(130, 112, 88, 150); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f0caa4"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(180 + sx * 94, 196, 14, 26, 0, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = "#6a6662"; g.lineWidth = 11; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(180 + sx * 24, 153); g.quadraticCurveTo(180 + sx * 46, 148, 180 + sx * 62, 160); g.stroke(); }
  g.fillStyle = "#120c16"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(180 + sx * 40, 184, 9, 12, 0, 0, 7); g.fill(); }
  g.fillStyle = "#8e8a86"; g.strokeStyle = "#120c16"; g.lineWidth = 7; g.beginPath(); g.moveTo(180, 222); g.quadraticCurveTo(120, 214, 110, 250); g.quadraticCurveTo(150, 246, 180, 238); g.quadraticCurveTo(210, 246, 250, 250); g.quadraticCurveTo(240, 214, 180, 222); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#120c16"; g.lineWidth = 7; g.beginPath(); g.moveTo(158, 266); g.quadraticCurveTo(180, 270, 202, 266); g.stroke(); });

export type FgKind = "bench" | "rail" | "barrel" | "crate" | "hydrant" | "hydrantOld" | "post" | "buckets" | "chair" | "bar" | "kerb" | "reel" | "ladder" | "desk" | "ore" | "logs" | "lamp" | "boulders" | "viewer" | "rug" | "trunk" | "bag" | "sack" | "pile" | "tub" | "stack" | "picket" | "split" | "skiff" | "skiffRow" | "mallet" | "pointer" | "standEmpty" | "lantern" | "portrait" | "fedora" | "sheet" | "drape" | "propeller" | "pen";
/** width (along local x) and height of each, for the framing measurements */
export const FG_SIZE: Record<FgKind, [number, number]> = { bench: [1.6, 0.9], rail: [2.4, 1.0], barrel: [0.62, 0.9], crate: [0.62, 0.62], hydrant: [0.42, 0.78], hydrantOld: [0.4, 0.95],
  post: [0.2, 1.05], buckets: [0.7, 0.38], chair: [0.48, 0.95], bar: [2.4, 1.1], kerb: [3.0, 0.16], reel: [1.5, 1.35], ladder: [0.5, 3.2], desk: [2.0, 0.84], ore: [1.3, 0.55], logs: [3.2, 0.8], lamp: [0.4, 4.4], boulders: [4.5, 1.6], viewer: [0.5, 1.45], rug: [3.0, 0.02], trunk: [0.7, 0.32], bag: [0.44, 0.38], sack: [0.6, 0.85], pile: [1.4, 0.5], tub: [0.62, 0.3], stack: [0.3, 0.12], picket: [2.4, 1.0], split: [3.0, 1.2], mallet: [0.5, 0.14], pointer: [0.4, 0.8], skiff: [1.5, 0.6], skiffRow: [1.5, 0.6], standEmpty: [1.5, 1.6], lantern: [0.25, 0.45], portrait: [0.62, 0.8], fedora: [0.36, 0.18], sheet: [2.2, 0.5], drape: [3.5, 1.9], propeller: [1.0, 1.75], pen: [0.2, 0.1] };
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);

/** a cloth: a grid over (u, v) in the given ranges, each point placed by f; `lift` pushes it out along its normal (a hem laid on the cloth) */
const clothGeo = (f: (u: number, v: number) => [number, number, number], u0: number, u1: number, v0: number, v1: number, nx: number, ny: number, lift = 0): THREE.BufferGeometry => {
  const pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos.push(...f(u0 + ((u1 - u0) * i) / nx, v0 + ((v1 - v0) * j) / ny));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + 1, d = a + nx + 1, e = d + 1; idx.push(a, d, c, c, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (lift) { const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute; for (let q = 0; q < p.count; q++) p.setXYZ(q, p.getX(q) + n.getX(q) * lift, p.getY(q) + n.getY(q) * lift, p.getZ(q) + n.getZ(q) * lift); }
  return g; };

export const buildProp = (kind: FgKind, w0 = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const oak = lam("fdPrOak", () => ({ map: planksHD(), color: "#7a5236" })), dark = lam("fdPrDark", () => ({ map: planksHD(), color: "#4e3424" })), iron = M("fdPrIron", "#2c2a2c"), brass = M("fdPrBrass", "#d8aa48");
  const w = w0 || FG_SIZE[kind][0];
  if (kind === "bench") { // a plain wooden bench with a back (the chamber's members' benches, the clubroom's)
    b.add(B(-w / 2, 0.42, -0.2, w / 2, 0.47, 0.2), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * (w / 2 - 0.08) - 0.03, 0, sz * 0.15 - 0.03, sx * (w / 2 - 0.08) + 0.03, 0.42, sz * 0.15 + 0.03), dark);
    for (const sx of [-1, 1]) b.add(B(sx * (w / 2 - 0.08) - 0.03, 0.47, 0.15, sx * (w / 2 - 0.08) + 0.03, 0.92, 0.2), dark);
    b.add(B(-w / 2, 0.7, 0.16, w / 2, 0.9, 0.2), oak); }
  if (kind === "rail") { // the chamber's bar: a low balustrade, a top rail on turned balusters
    b.add(B(-w / 2, 0, -0.07, w / 2, 0.1, 0.07), dark); b.add(B(-w / 2 - 0.02, 0.92, -0.08, w / 2 + 0.02, 1.0, 0.08), oak);
    const n = Math.max(2, Math.round(w / 0.16)); for (let k = 0; k <= n; k++) { const x = -w / 2 + 0.04 + (k * (w - 0.08)) / n; b.add(cyl(0.025, 0.035, 0.82, x, 0.51, 0), dark); b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(x, 0.32, 0), dark); }
    for (const sx of [-1, 1]) b.add(B(sx * w / 2 - 0.06, 0, -0.06, sx * w / 2 + 0.06, 1.04, 0.06), oak); }
  if (kind === "barrel") { // a wooden barrel: a bulged stave body, three iron hoops
    const pts = [0, 0.1, 0.25, 0.45, 0.65, 0.8, 0.9].map((y) => new THREE.Vector2(0.25 + 0.06 * Math.sin((y / 0.9) * Math.PI), y));
    b.add(new THREE.LatheGeometry(pts, 20), oak); b.add(new THREE.CircleGeometry(0.25, 20).rotateX(-Math.PI / 2).translate(0, 0.9, 0), dark);
    for (const y of [0.12, 0.45, 0.78]) b.add(new THREE.TorusGeometry(0.25 + 0.06 * Math.sin((y / 0.9) * Math.PI) + 0.006, 0.012, 6, 24).rotateX(Math.PI / 2).translate(0, y, 0), iron); }
  if (kind === "crate") { b.add(B(-0.31, 0, -0.31, 0.31, 0.62, 0.31), oak); for (const y of [0.04, 0.58]) b.add(B(-0.33, y - 0.04, -0.33, 0.33, y + 0.04, -0.29), dark); for (const sx of [-1, 1]) b.add(B(sx * 0.29 - 0.04, 0, -0.33, sx * 0.29 + 0.04, 0.62, -0.29), dark); }
  if (kind === "hydrant" || kind === "hydrantOld") { // today's red hydrant / an 1850s cast-iron one (dark green, taller, a domed cap)
    const red = kind === "hydrant", body = red ? M("fdPrHydR", "#c22a22") : M("fdPrHydG", "#2e4a3a"), cap = red ? M("fdPrHydC", "#d8d4c8") : body, h = red ? 0.62 : 0.8;
    b.add(cyl(0.17, 0.19, 0.06, 0, 0.03, 0), body); b.add(cyl(0.12, 0.13, h, 0, 0.06 + h / 2, 0), body); b.add(new THREE.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.06 + h, 0), cap);
    for (const sx of [-1, 1]) b.add(cyl(0.055, 0.055, 0.12, 0, 0, 0).rotateZ(Math.PI / 2).translate(sx * 0.15, 0.06 + h * 0.62, 0), body);
    b.add(cyl(0.07, 0.07, 0.1, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.06 + h * 0.55, -0.14), body); }
  if (kind === "post") { // an iron hitching post with a ring
    b.add(cyl(0.06, 0.08, 1.0, 0, 0.5, 0), iron); b.add(new THREE.SphereGeometry(0.075, 12, 8).translate(0, 1.0, 0), iron); b.add(new THREE.TorusGeometry(0.06, 0.012, 6, 16).translate(0, 0.86, -0.08), brass); }
  if (kind === "buckets") { // two leather fire buckets standing on the ground (a painted band each)
    const lea = new THREE.MeshLambertMaterial({ color: "#4a2a18", side: THREE.DoubleSide }), band = M("fdPrBand", "#d8b04a");
    for (const sx of [-1, 1]) { b.add(cyl(0.13, 0.105, 0.32, sx * 0.18, 0.16, 0, 16), lea); b.add(cyl(0.124, 0.12, 0.05, sx * 0.18, 0.22, 0, 16), band); b.add(new THREE.TorusGeometry(0.12, 0.012, 6, 16, Math.PI).scale(1, 1.4, 1).translate(sx * 0.18, 0.32, 0), lea); } }
  if (kind === "chair") { b.add(B(-0.22, 0.44, -0.22, 0.22, 0.48, 0.22), oak); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.19 - 0.025, 0, sz * 0.19 - 0.025, sx * 0.19 + 0.025, 0.44, sz * 0.19 + 0.025), dark);
    for (const sx of [-1, 1]) b.add(B(sx * 0.19 - 0.025, 0.48, 0.17, sx * 0.19 + 0.025, 0.95, 0.22), dark); b.add(B(-0.22, 0.75, 0.18, 0.22, 0.92, 0.21), oak); }
  if (kind === "bar") { // the clubroom's bar: a panelled counter, a brass foot rail, pewter mugs along its top
    const pew = M("fdPewter", "#a8aab0"); b.add(B(-w / 2, 0, -0.3, w / 2, 1.02, 0.3), dark); b.add(B(-w / 2 - 0.05, 1.02, -0.36, w / 2 + 0.05, 1.08, 0.32), oak);
    for (let x = -w / 2 + 0.25; x < w / 2 - 0.1; x += 0.5) b.add(B(x - 0.18, 0.15, -0.31, x + 0.18, 0.88, -0.3), oak);
    b.add(cyl(0.025, 0.025, w, 0, 0, 0).rotateZ(Math.PI / 2).translate(0, 0.18, -0.42), brass);
    for (let x = -w / 2 + 0.3; x < w / 2 - 0.1; x += 0.42) { b.add(cyl(0.05, 0.055, 0.14, x, 1.15, -0.08, 14), pew); b.add(new THREE.TorusGeometry(0.035, 0.01, 6, 12).translate(x + 0.06, 1.15, -0.08), pew); } }
  if (kind === "kerb") { b.add(B(-w / 2, 0, -0.15, w / 2, 0.16, 0.15), M("fdPrKerb", "#9a948a")); for (let x = -w / 2 + 0.6; x < w / 2; x += 0.6) b.add(B(x - 0.006, 0.0, -0.152, x + 0.006, 0.161, 0.152), M("fdPrJoint", "#6e6a64")); }
  if (kind === "reel") { // a hose reel cart: two big spoked wheels, a drum wound with leather hose, a pull handle
    const red = M("fdPrRed", "#b8262a"), hose = M("fdPrHose", "#5a3422");
    for (const sz of [-1, 1]) { const z = sz * 0.55; b.add(new THREE.TorusGeometry(0.62, 0.035, 6, 32).rotateY(Math.PI / 2).translate(0, 0.66, z), iron); b.add(new THREE.TorusGeometry(0.58, 0.03, 6, 32).rotateY(Math.PI / 2).translate(0, 0.66, z), red);
      for (let k = 0; k < 12; k++) b.add(new THREE.BoxGeometry(0.03, 0.56, 0.03).translate(0, 0.3, 0).rotateX((k / 12) * Math.PI * 2).translate(0, 0.66, z), red); }
    b.add(cyl(0.3, 0.3, 0.9, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(0, 0.66, 0), hose); for (const sz of [-1, 1]) b.add(cyl(0.4, 0.4, 0.04, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(0, 0.66, sz * 0.46), red);
    b.add(B(-0.03, 0.62, -0.03, 0.75, 0.68, 0.03).rotateZ(-0.6).translate(0.1, 0.0, 0), red); }
  if (kind === "ladder") { for (const sx of [-1, 1]) b.add(B(sx * 0.22 - 0.03, 0, -0.03, sx * 0.22 + 0.03, 3.2, 0.03), oak); for (let y = 0.3; y < 3.1; y += 0.32) b.add(cyl(0.018, 0.018, 0.44, 0, 0, 0, 6).rotateZ(Math.PI / 2).translate(0, y, 0), dark); }
  if (kind === "desk") { // a members' desk in the chamber: a panelled front to the floor, a top with a lip, two sheets lying flat on it
    const pap = M("fdPapers", "#ece4cc"); b.add(B(-w / 2, 0, -0.28, w / 2, 0.8, 0.28), dark); b.add(B(-w / 2 - 0.03, 0.8, -0.31, w / 2 + 0.03, 0.84, 0.31), oak);
    for (let x = -w / 2 + 0.3; x < w / 2 - 0.15; x += 0.6) b.add(B(x - 0.22, 0.12, -0.29, x + 0.22, 0.7, -0.28), oak);
    for (const x of [-w / 4, w / 4]) b.add(new THREE.BoxGeometry(0.22, 0.004, 0.28).rotateY(0.15 * Math.sign(x)).translate(x, 0.845, 0.02), pap); }
  if (kind === "ore") { // a heap of iron ore dumped by the street, in metres: several rounded lumps of the held lump's own rock
    // (dark brown-red with grey patches and silver flecks, smooth-shaded, no flat facets), a soft contact shadow under it
    // (round 7: was one bright orange-red faceted blob with a purple underside, read as plastic or raw meat)
    const rock = lam("hbOreHeap3", () => ({ map: oreRockTex() }));
    const heap: [number, number, number][] = [[0, 0, 0.26], [-0.34, 0.06, 0.2], [0.33, -0.04, 0.21], [-0.12, -0.26, 0.17], [0.16, 0.27, 0.18], [0.5, 0.2, 0.13], [-0.52, -0.16, 0.13], [0.2, -0.3, 0.12], [-0.2, 0.08, 0.15]];
    heap.forEach(([x, z, r], i) => { let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 3); geo.deleteAttribute("normal"); geo = mergeVertices(geo);
      const p = geo.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k), f = 1 + 0.16 * Math.sin(X * 4.3 + i * 2.1) * Math.sin(Y * 3.7 + i) + 0.09 * Math.sin(Z * 6.1 + i * 0.7) + 0.05 * Math.sin((X + Z) * 9 + i); p.setXYZ(k, X * f, Y * f, Z * f); }
      geo.computeVertexNormals(); geo.rotateY(i * 1.3); geo.scale(r * 1.2, r * 0.85, r); geo.translate(x, r * 0.3 + (i === 8 ? 0.14 : 0), z);
      b.add(geo, rock); });
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2).scale(0.85, 1, 0.6).translate(0, 0.012, 0), new THREE.MeshBasicMaterial({ map: softShadowTex(), transparent: true, depthWrite: false }));
    sh.renderOrder = 1; g.add(sh); }
  if (kind === "logs") { // spare rollers: barked logs (the rollers' bark) stacked in a low pyramid across the ground (round ends toward the cameras' sides)
    const log = lam("hbLogBk", () => ({ map: barkTex(), color: "#ffffff" })), end = M("hbLogEnd", "#c8a878");
    const lay = [[-0.36, 0.17], [0, 0.17], [0.36, 0.17], [-0.18, 0.47], [0.18, 0.47]];
    for (const [z, y] of lay) { b.add(cyl(0.17, 0.17, w, 0, 0, 0, 12).rotateZ(Math.PI / 2).translate(0, y, z), log);
      for (const sx of [-1, 1]) { b.add(new THREE.CircleGeometry(0.163, 16).rotateY(sx * Math.PI / 2).translate(sx * (w / 2 + 0.002), y, z), end);
        // a dark bark rim and two growth rings, so each end reads as a sawn log
        b.add(new THREE.RingGeometry(0.143, 0.172, 16).rotateY(sx * Math.PI / 2).translate(sx * (w / 2 + 0.006), y, z), M("hbLogBark", "#4a3424"));
        for (const k of [0.09, 0.04]) b.add(new THREE.RingGeometry(k, k + 0.012, 16).rotateY(sx * Math.PI / 2).translate(sx * (w / 2 + 0.006), y, z), M("hbLogRing", "#8a6844")); } } }
  if (kind === "viewer") { // a coin-operated viewer at a lookout: a green pedestal on a round foot, a head with two big lenses
    // toward the view (+z) and a hood over the eyepieces on the back
    const grn = M("fdPrViewG", "#2e5a44"), dk = M("fdPrViewD", "#1e2a26"), gl = M("fdPrViewL", "#9ab8c8");
    b.add(cyl(0.2, 0.24, 0.08, 0, 0.04, 0), grn); b.add(cyl(0.06, 0.08, 1.12, 0, 0.62, 0), grn);
    b.add(B(-0.24, 1.12, -0.16, 0.24, 1.4, 0.14), grn); b.add(B(-0.2, 1.36, -0.24, 0.2, 1.44, -0.12), dk);
    for (const sx of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 14).rotateX(Math.PI / 2).translate(sx * 0.11, 1.26, 0.2), grn); b.add(new THREE.CircleGeometry(0.07, 14).translate(sx * 0.11, 1.26, 0.285), gl);
      b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 10).rotateX(Math.PI / 2).translate(sx * 0.08, 1.27, -0.2), dk); }
    b.add(B(-0.06, 0.9, 0.06, 0.06, 1.0, 0.1), M("fdPrBrassV", "#c8a040")); }
  if (kind === "trunk") { // a family's packed travelling trunk (round 8: the green canvas box with brass squares read as a wrapped
    // present): long, low and dark: stained wooden boards with a flat lid, two dark iron bands over it, small dark-grey iron
    // corners and lock, a leather handle on each end; w long, 0.42 deep, 0.3 high
    const wood = lam("hbTrunkW", () => ({ map: rep(trunkWoodTex(), Math.max(1, Math.round(w / 0.4)), 1), color: "#ffffff" })), band = M("hbTrunkI", "#3a3a3e"), lth = M("hbTrunkL", "#3a2014"), seam = M("hbTrunkS2", "#24160e"), d = 0.42, h = 0.3;
    b.add(B(-w / 2, 0.02, -d / 2, w / 2, h - 0.06, d / 2), wood);
    // the lid, a little proud of the body all round, a dark seam under it
    b.add(B(-w / 2 - 0.012, h - 0.06, -d / 2 - 0.012, w / 2 + 0.012, h, d / 2 + 0.012), wood);
    b.add(B(-w / 2 + 0.002, h - 0.075, -d / 2 - 0.004, w / 2 - 0.002, h - 0.06, d / 2 + 0.004), seam);
    // a plinth batten round the foot
    b.add(B(-w / 2 - 0.008, 0, -d / 2 - 0.008, w / 2 + 0.008, 0.045, d / 2 + 0.008), seam);
    // two iron bands up the front, over the lid and down the back
    for (const sx of [-0.3, 0.3]) { b.add(B(sx * w - 0.022, 0.02, -d / 2 - 0.018, sx * w + 0.022, h + 0.006, -d / 2 - 0.002), band);
      b.add(B(sx * w - 0.022, h, -d / 2 - 0.018, sx * w + 0.022, h + 0.014, d / 2 + 0.018), band); }
    // small iron corners on the four front corners, and an iron lock plate under the lid's middle
    for (const sx of [-1, 1]) for (const y of [0.0, h - 0.07]) b.add(B(sx * w / 2 - 0.045 * sx, y, -d / 2 - 0.02, sx * w / 2 + 0.014 * sx, y + 0.07, -d / 2 + 0.04), band);
    b.add(B(-0.04, h - 0.13, -d / 2 - 0.022, 0.04, h - 0.04, -d / 2 - 0.006), band);
    for (const sx of [-1, 1]) b.add(B(sx * (w / 2 + 0.012), h * 0.55, -0.09, sx * (w / 2 + 0.032), h * 0.63, 0.09), lth); }
  if (kind === "bag") { // a carpet bag (round 8: the round red body with gold dots read as a Christmas bauble): flat-sided and wider
    // than tall, a soft body of muted brown tapestry that narrows to a squared mouth frame along the top, a dark leather base, two
    // leather handles; w wide, 0.3 high, 0.2 deep at the foot
    const cp = lam("hbCarpet2", () => ({ map: rep(carpetTex(), 2, 1), color: "#ffffff" })), base = M("hbBagBase", "#3a2418"), hd = M("hbBagH2", "#4a2a18"), fr = M("hbBagF", "#3a3a3e");
    const h = 0.3, d = 0.2, body = new THREE.BoxGeometry(w, h, d, 10, 8, 4), pp = body.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k), v = (y + h / 2) / h, u = x / (w / 2);
      // the sides lean in to the mouth, and the faces bulge softly where it is packed
      const zz = z * (1 - 0.55 * v) + Math.sign(z) * 0.025 * (1 - u * u) * Math.sin(Math.PI * Math.min(1, v * 1.2));
      pp.setXYZ(k, x * (1 - 0.06 * v), y + h / 2, zz); }
    body.computeVertexNormals(); b.add(body, cp);
    b.add(B(-w / 2 - 0.005, 0, -d / 2 - 0.006, w / 2 + 0.005, 0.035, d / 2 + 0.006), base);
    // the mouth frame: a dark iron bar along the top, its ends turned down the sides a little
    b.add(B(-w * 0.46, h - 0.006, -0.028, w * 0.46, h + 0.016, 0.028), fr);
    for (const sx of [-1, 1]) b.add(B(sx * w * 0.46 - 0.01, h - 0.05, -0.026, sx * w * 0.46 + 0.01, h + 0.012, 0.026), fr);
    for (const sz of [-0.035, 0.035]) b.add(new THREE.TorusGeometry(0.085, 0.013, 8, 16, Math.PI).translate(0, h + 0.02, sz), hd); }
  if (kind === "rug") { // a rug on the office floor, w wide and 1.13 w deep, a hair above the planks
    const d = w * 1.13; b.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(0, 0.012, 0), lam("hbRugM2", () => ({ map: rugTex() }))); }
  if (kind === "lamp") { // a street lamp: an iron post on a base, a glass globe
    b.add(cyl(0.16, 0.2, 0.3, 0, 0.15, 0), iron); b.add(cyl(0.06, 0.08, 4.0, 0, 2.3, 0), iron); b.add(new THREE.SphereGeometry(0.24, 14, 10).translate(0, 4.5, 0), M("hbLampG", "#f2ecd8")); }
  if (kind === "boulders") { // a heap of rounded rock at the rim: big jittered spheres, smooth-shaded, half sunk in the ground
    const cols = ["#8a6a58", "#7a706a", "#94644a", "#6e5e56"];
    const heap: [number, number, number, number][] = [[-1.4, 0, 0, 1.0], [0.2, 0.3, 0.1, 1.2], [1.6, -0.3, 0, 0.8], [-0.5, 0.9, 0.4, 0.7], [0.9, 1.2, 0.8, 0.6], [-2.2, -0.6, 0.6, 0.55], [2.4, 0.5, 0.4, 0.5]];
    heap.forEach(([x, z, yk, r], i) => { let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 3); geo.deleteAttribute("normal"); geo.deleteAttribute("uv"); geo = mergeVertices(geo);
      const p = geo.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k), f = 1 + 0.14 * Math.sin(X * 3.3 + i) * Math.sin(Y * 2.9 + i * 1.7) + 0.08 * Math.sin(Z * 5.1 + i); p.setXYZ(k, X * f, Y * f, Z * f); }
      geo.computeVertexNormals(); geo.scale(r * 1.15, r * 0.8, r); geo.translate(x, r * 0.45 + yk * 0.3, z);
      b.add(geo, lam("hbFgRock" + (i % 4), () => ({ color: cols[i % 4] }))); }); }
  if (kind === "sack") { // a canvas mail sack standing on the floor: a soft grey-tan body, gathered at a tied neck, a dark stencil band
    const cv = M("stSack", "#b8ac90"), band = M("stSackBand", "#3a4a6a"), h = 0.85, body = new THREE.CylinderGeometry(1, 1, 1, 18, 8), pp = body.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), y = pp.getY(k) + 0.5, z = pp.getZ(k), r = (w / 2) * (y < 0.75 ? 0.82 + 0.18 * Math.sin(Math.PI * Math.min(1, y / 0.75) * 0.9) : 0.95 - (y - 0.75) * 3.2);
      pp.setXYZ(k, x * r * (1 + 0.06 * Math.sin(k)), y * h * 0.9, z * r * 0.85); }
    body.computeVertexNormals(); b.add(body, cv);
    b.add(cyl(w * 0.47, w * 0.47, 0.1, 0, h * 0.38, 0, 18).scale(1, 1, 0.85), band);
    b.add(cyl(0.05, 0.09, 0.14, 0, h * 0.94, 0, 10), cv); b.add(cyl(0.065, 0.065, 0.03, 0, h * 0.9, 0, 10), M("stSackTie", "#5a4030")); }
  if (kind === "pile" || kind === "stack") { // envelopes heaped up (pile: a mound w wide on the floor or a table; stack: a neat short stack)
    const n = kind === "pile" ? Math.round(60 * w) : 9;
    for (let k = 0; k < n; k++) { const s1 = Math.sin(k * 12.9898) * 43758.5453, r1 = s1 - Math.floor(s1), s2 = Math.sin(k * 78.233) * 43758.5453, r2 = s2 - Math.floor(s2);
      const x = kind === "pile" ? (r1 - 0.5) * w : (r1 - 0.5) * 0.03, z = kind === "pile" ? (r2 - 0.5) * w * 0.55 : (r2 - 0.5) * 0.03;
      const top = kind === "pile" ? 0.5 * Math.max(0, 1 - (x * x) / (w * w / 4) - (z * z) / (w * w * 0.55 * 0.55 / 4)) : k * 0.013;
      const y = kind === "pile" ? top * ((k % 7) / 7) + 0.01 : top + 0.006;
      b.add(new THREE.BoxGeometry(0.24, 0.012, 0.15).rotateZ(kind === "pile" ? (r2 - 0.5) * 0.5 : 0).rotateY((r1 - 0.5) * (kind === "pile" ? 3 : 0.3)).translate(x, y, z), lam("stEnvM" + (k % 4), () => ({ map: envTex(k % 4) }))); } }
  if (kind === "tub") { // a mail tub: a pale grey open plastic tray, a blue band, letters standing up in it
    const pl = M("stTub", "#d8dce0"), bl = M("stTubBand", "#2a4a8a"), d = 0.32, h = 0.28;
    b.add(B(-w / 2, 0, -d / 2, w / 2, 0.02, d / 2), pl);
    for (const sz of [-1, 1]) b.add(B(-w / 2, 0, sz * d / 2 - 0.012, w / 2, h, sz * d / 2 + 0.012), pl);
    for (const sx of [-1, 1]) b.add(B(sx * w / 2 - 0.012, 0, -d / 2, sx * w / 2 + 0.012, h, d / 2), pl);
    b.add(B(-w / 2 - 0.002, h - 0.07, -d / 2 - 0.014, w / 2 + 0.002, h - 0.03, -d / 2 - 0.012), bl);
    for (let k = 0; k < 14; k++) b.add(new THREE.BoxGeometry(0.008, 0.2, 0.24).rotateZ(((k % 3) - 1) * 0.08).translate(-w / 2 + 0.05 + k * (w - 0.1) / 13, 0.12, 0), lam("stEnvM" + (k % 4), () => ({ map: envTex(k % 4) }))); }
  if (kind === "picket") { // a white picket fence section along the street, snow along its rails and a cap of snow on each picket
    const wh = M("stPicket", "#ece8de"), sn = M("stSnowCap", "#f6f8fa"), n = Math.max(3, Math.round(w / 0.16));
    for (const y of [0.25, 0.7]) { b.add(B(-w / 2, y, 0.02, w / 2, y + 0.08, 0.06), wh); b.add(B(-w / 2, y + 0.08, 0.0, w / 2, y + 0.12, 0.07), sn); }
    for (let k = 0; k < n; k++) { const x = -w / 2 + 0.06 + (k * (w - 0.12)) / (n - 1); b.add(B(x - 0.04, 0, -0.02, x + 0.04, 0.92, 0.02), wh);
      const tip = new THREE.ConeGeometry(0.057, 0.1, 4); tip.rotateY(Math.PI / 4); tip.translate(x, 0.97, 0); b.add(tip, sn); }
    b.add(B(-w / 2 - 0.05, -0.02, -0.25, w / 2 + 0.05, 0.12, 0.25), sn); }
  if (kind === "split") { // a split-rail fence section in the snow: two crossed posts at each end, three rails, snow on the top rail
    const wd = M("stRail", "#6a5440"), sn = M("stSnowCap", "#f6f8fa");
    for (const sx of [-1, 1]) for (const r of [-0.25, 0.25]) { const pg = new THREE.CylinderGeometry(0.06, 0.07, 1.3, 6); pg.rotateZ(r); pg.translate(sx * (w / 2 - 0.1), 0.6, 0); b.add(pg, wd); }
    for (const y of [0.35, 0.7, 1.02]) { const cg = new THREE.CylinderGeometry(0.065, 0.065, w, 7); cg.rotateZ(Math.PI / 2); cg.translate(0, y, 0); b.add(cg, wd); }
    { const cg = new THREE.CylinderGeometry(0.06, 0.06, w - 0.2, 7, 1, false, 0, Math.PI); cg.rotateZ(Math.PI / 2); cg.translate(0, 1.07, 0); b.add(cg, sn); }
    b.add(B(-w / 2 - 0.1, -0.02, -0.3, w / 2 + 0.1, 0.1, 0.3), sn); }
  if (kind === "skiff" || kind === "skiffRow") { // a plain rowing skiff afloat (w = its length, default 3.8 m): a painted hull, an inner floor, two thwarts, two oars shipped
    const L = w0 || 3.8, hw = 0.62, ph = M("fwSkiffHull", "#5a4a3c"), rim = M("fwSkiffRim", "#c9b890"), inn = M("fwSkiffIn", "#2e241c"), th = M("fwSkiffThwart", "#b49a6c"), oar = M("fwSkiffOar", "#9a7a50");
    const outline = (k: number) => { const s0 = new THREE.Shape(), a = L / 2 * k, c = hw * k; s0.moveTo(0, -a * 0.98); s0.bezierCurveTo(c * 0.9, -a * 0.8, c * 1.05, -a * 0.2, c, a * 0.45); s0.lineTo(c * 0.8, a); s0.lineTo(-c * 0.8, a); s0.lineTo(-c, a * 0.45); s0.bezierCurveTo(-c * 1.05, -a * 0.2, -c * 0.9, -a * 0.8, 0, -a * 0.98); return s0; };
    const hull = new THREE.ExtrudeGeometry(outline(1), { depth: 0.62, bevelEnabled: false, curveSegments: 14 }); hull.rotateX(-Math.PI / 2); hull.translate(0, -0.2, 0); b.add(hull, ph);
    const lip = new THREE.ExtrudeGeometry(outline(1), { depth: 0.05, bevelEnabled: false, curveSegments: 14 }); lip.rotateX(-Math.PI / 2); lip.translate(0, 0.42, 0); b.add(lip, rim);
    const floor = new THREE.ExtrudeGeometry(outline(0.86), { depth: 0.02, bevelEnabled: false, curveSegments: 14 }); floor.rotateX(-Math.PI / 2); floor.translate(0, 0.46, 0); b.add(floor, inn);
    for (const z of [-0.55, 0.45]) b.add(B(-hw * 0.9, 0.44, z - 0.14, hw * 0.9, 0.5, z + 0.14), th);
    if (kind === "skiffRow") { // being rowed (round 3 g02): the oars pivot in oarlocks on the gunwales, the handles cross in front of a rower seated on the aft thwart (hands at (+-0.13, 0.86, 0.05)), the blades dip out in the water
      const bl = M("fwSkiffBlade", "#d8c49a"), lk = M("fwSkiffLock", "#2c2a2c");
      for (const sx of [-1, 1]) { const A = new THREE.Vector3(sx * 0.13, 0.86, 0.05), P = new THREE.Vector3(sx * 0.62, 0.62, 0.42), D = P.clone().sub(A).normalize(), E = P.clone().addScaledVector(D, 1.5);
        const seg = (a: THREE.Vector3, c: THREE.Vector3, r: number, m: THREE.Material) => { const len = a.distanceTo(c), g = new THREE.CylinderGeometry(r, r, len, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.clone().sub(a).normalize())); const mid = a.clone().add(c).multiplyScalar(0.5); g.translate(mid.x, mid.y, mid.z); b.add(g, m); };
        seg(A, E, 0.028, oar); const E2 = E.clone().addScaledVector(D, 0.6); E2.y = Math.min(E2.y, -0.02); seg(E, E2, 0.1, bl);
        b.add(cyl(0.04, 0.04, 0.12, sx * 0.62, 0.58, 0.42), lk); }
    } else for (const sx of [-1, 1]) { const og = new THREE.BoxGeometry(0.05, 0.04, 2.6); og.rotateY(sx * 0.35); og.translate(sx * 0.95, 0.62, -0.05); b.add(og, oar); } }
  if (kind === "sheet") { // the unveiling's dust sheet dropped on the floor (round 3 g06): one cloth with pleats and ridges, a navy hem all round, a corner trailing out
    const k = w / 2.2, W = 2.5 * k, D = 1.7 * k;
    const f = (u: number, v: number): [number, number, number] => { const a0 = (u - 0.5) * 2, c0 = (v - 0.5) * 2, a = a0 * (1 - 0.1 * Math.sin(4 * c0 + 1)), c = c0 * (1 - 0.14 * Math.sin(3 * a0 + 0.5)), r = Math.pow(Math.pow(Math.abs(a0), 2.4) + Math.pow(Math.abs(c0), 2.4), 1 / 2.4), env = Math.pow(Math.max(0, 1 - r * r), 0.5);
      const h = env * k * (0.24 + 0.13 * Math.sin(5.2 * a0 + 1.1) + 0.1 * Math.sin(8.5 * c0 + 3 * a0) + 0.06 * Math.sin(13 * a0 - 2 * c0 + 0.7));
      return [a * W / 2, 0.03 + h, c * D / 2]; };
    for (const [u0, u1, v0, v1] of [[0, 1, 0, 1], [0, 0.045, 0, 1], [0.955, 1, 0, 1], [0.045, 0.955, 0, 0.06], [0.045, 0.955, 0.94, 1]]) {
      const hem = !(u0 === 0 && u1 === 1), alongV = u1 - u0 < 0.1;
      b.add(clothGeo(f, u0, u1, v0, v1, hem ? (alongV ? 2 : 44) : 44, hem ? (alongV ? 44 : 2) : 30, hem ? 0.016 : 0), hem ? M("fwSheetHem", "#2e3d5e") : M("fwSheetW", "#d6dee9")); } }
  if (kind === "drape") { // the unveiling's dust sheet hanging off the Flyer's upper wing, seen from the leading edge (origin: the wing's middle on the ground; local x along the span, z toward the nose): the cloth over the wing top and down the front in pleats, a navy hem
    const x0 = -5.7, x1 = -2.2, topY = 2.64, front = 1.04, wt = (z: number) => 2.625 + 0.06 * (1 - (z / 0.99) * (z / 0.99)) + 0.03;
    const top = (u: number, v: number): [number, number, number] => { const x = x0 + u * (x1 - x0), z = -1.0 + v * (front + 1.0); return [x, wt(Math.min(z, 0.99)) + 0.02 * Math.sin(4 * x + 2 * z), z]; };
    const hang = (u: number, v: number): [number, number, number] => { const x = x0 + u * (x1 - x0), len = 1.25 + 0.6 * Math.pow(1 - u, 1.4) + 0.07 * Math.sin(5.3 * x), y = topY - v * len;
      const fold = 0.2 * Math.sin(3.4 * x + 0.5) * (0.3 + 0.7 * v) + 0.08 * Math.sin(8.2 * x + 2) * v; return [x, y, front + 0.02 + fold + 0.1 * v]; };
    const sheetM = M("fwSheetW", "#d6dee9"), hemM = M("fwSheetHem", "#2e3d5e");
    b.add(clothGeo(top, 0, 1, 0, 1, 30, 8, 0), sheetM); b.add(clothGeo(hang, 0, 1, 0, 0.9, 44, 14, 0), sheetM); b.add(clothGeo(hang, 0, 1, 0.9, 0.955, 44, 3, 0), sheetM);
    b.add(clothGeo(hang, 0, 1, 0.955, 1, 44, 3, 0.012), hemM); b.add(clothGeo(hang, 0, 0.012, 0, 1, 2, 14, 0.01), hemM); }
  if (kind === "mallet") { // a wooden mallet held at the handle's end (origin), head out along +x: a flat handle, an iron-banded head
    b.add(B(-0.04, -0.015, -0.015, 0.4, 0.015, 0.015), M("fwMalH", "#9a6a3a")); b.add(B(0.36, -0.075, -0.055, 0.52, 0.075, 0.055), M("fwMalHead", "#6a4a2e")); for (const x of [0.375, 0.505]) b.add(B(x - 0.01, -0.08, -0.06, x + 0.01, 0.08, 0.06), iron); }
  if (kind === "pointer") { // a museum pointer: a slim pale wooden rod held at its lower end (origin), rising 65 degrees toward +x, a white tip
    const L = 0.85, cp = Math.cos(1.13), sp = Math.sin(1.13), rg = new THREE.CylinderGeometry(0.014, 0.014, L, 8); rg.translate(0, L / 2, 0); rg.rotateZ(-(Math.PI / 2 - 1.13)); b.add(rg, M("fwPtr", "#d8c08a"));
    const tp = new THREE.CylinderGeometry(0.02, 0.014, 0.08, 8); tp.translate(0, L + 0.04, 0); tp.rotateZ(-(Math.PI / 2 - 1.13)); b.add(tp, M("fwPtrTip", "#f4f0e6")); void cp; void sp; }
  if (kind === "standEmpty") { // the museum's label stand with no board on it: two brass posts on feet, a cradle bracket on each where the board sat
    const br = M("fwStandBrass", "#d0a840"), dk2 = M("fwStandFoot", "#4a3a22");
    for (const sx of [-1, 1]) { b.add(B(sx * 0.55 - 0.04, 0, -0.04, sx * 0.55 + 0.04, 1.6, 0.04), br); b.add(B(sx * 0.55 - 0.3, 0, -0.26, sx * 0.55 + 0.3, 0.05, 0.26), dk2); b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(sx * 0.55, 1.64, 0), br);
      b.add(B(sx * 0.55 - 0.03 - 0.1, 0.78, -0.07, sx * 0.55 + 0.03 + 0.1, 0.83, 0.07), br); b.add(B(sx * 0.55 - 0.03 - 0.1, 0.83, -0.07, sx * 0.55 + 0.03 + 0.1, 0.87, -0.04), br); } }
  if (kind === "lantern") { // a hand lamp held at its handle (origin), hanging below it: a ring, a brass cap, a glowing glass chimney in a wire cage, a base
    const gl = new THREE.MeshBasicMaterial({ color: "#ffe4a0" }), br = M("fwLanBrass", "#c8a040"), wire = M("fwLanWire", "#3a3228");
    b.add(new THREE.TorusGeometry(0.07, 0.012, 6, 16, Math.PI).translate(0, 0.0, 0), wire); b.add(cyl(0.05, 0.09, 0.07, 0, -0.1, 0, 12), br);
    b.add(cyl(0.075, 0.075, 0.22, 0, -0.245, 0, 14), gl); for (const k of [0, 1, 2, 3]) { const a = (k * Math.PI) / 2 + 0.4; b.add(cyl(0.007, 0.007, 0.23, Math.cos(a) * 0.082, -0.245, Math.sin(a) * 0.082, 5), wire); }
    b.add(cyl(0.09, 0.09, 0.04, 0, -0.38, 0, 14), br); }
  if (kind === "fedora") { // a man's grey felt hat lying on its crown: a low crown with a dark band and a pinched dent, a broad brim
    const felt = M("fwFelt2", "#6a6a6e"), band = M("fwHatBand", "#22201e");
    b.add(cyl(0.18, 0.18, 0.012, 0, 0.006, 0, 20).scale(1, 1, 0.86), felt); b.add(cyl(0.1, 0.12, 0.11, 0, 0.065, 0, 16).scale(1, 1, 0.9), felt); b.add(cyl(0.121, 0.121, 0.03, 0, 0.03, 0, 16).scale(1, 1, 0.9), band);
    b.add(B(-0.09, 0.118, -0.02, 0.09, 0.126, 0.02), felt); }
  if (kind === "portrait") { // Orville's framed portrait standing on a desk (origin: the foot's middle; faces -z): a gilt frame, a strut behind, a black mourning ribbon across the top right corner with a bow
    const gilt = M("fwGilt", "#d4a838"), dark = M("fwGiltD", "#8a6a20"), blk = M("fwMourn", "#0e0c10"), w2 = 0.5, h2 = 0.66;
    b.add(B(-w2 / 2 - 0.05, 0.02, -0.03, w2 / 2 + 0.05, 0.12 + h2 + 0.05, 0.0), gilt); b.add(B(-w2 / 2 - 0.02, 0.05, -0.02, w2 / 2 + 0.02, 0.08 + h2 + 0.02, 0.003), dark);
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), lam("fwBustM", () => ({ map: orvilleBust(), emissive: new THREE.Color("#241c12"), emissiveMap: orvilleBust() }))); pm.rotation.y = Math.PI; pm.position.set(0, 0.07 + h2 / 2 + 0.01, -0.032); g.add(pm);
    b.add(B(-0.3, 0, -0.1, 0.3, 0.025, 0.15), dark); b.add(B(-0.03, 0.12, 0.0, 0.03, 0.62, 0.22), dark);
    const rb = new THREE.BoxGeometry(0.34, 0.05, 0.012); rb.rotateZ(-0.78); rb.translate(w2 / 2 - 0.04, 0.12 + h2 - 0.06, -0.04); b.add(rb, blk);
    for (const sx of [-1, 1]) { const lp = new THREE.BoxGeometry(0.09, 0.05, 0.012); lp.rotateZ(sx * 0.7); lp.translate(w2 / 2 - 0.09 + sx * 0.05, 0.12 + h2 - 0.03 - sx * 0.02, -0.046); b.add(lp, blk); } b.add(new THREE.SphereGeometry(0.025, 8, 6).translate(w2 / 2 - 0.09, 0.12 + h2 - 0.03, -0.05), blk);
    for (const sx of [-1, 1]) { const tl = new THREE.BoxGeometry(0.035, 0.13, 0.01); tl.rotateZ(sx * 0.2); tl.translate(w2 / 2 - 0.09 + sx * 0.03, 0.12 + h2 - 0.12, -0.05); b.add(tl, blk); } }
  if (kind === "propeller") { // a two-blade wooden aeroplane propeller standing on a post and a foot (round 3 g03; Dec 21 quick fix: smooth varnished blades, laminations running along their length, a metal hub with a brass flange and bolts)
    const wd = M("fwPropV", "#b87c3e"), lamin = M("fwPropL", "#8a5426"), tip = M("fwPropTip", "#d8aa48"), hubM = M("fwPropHub", "#3a3836"), Hy = 1.05;
    const sh = new THREE.Shape(); sh.moveTo(-0.045, 0.06); sh.lineTo(-0.085, 0.3); sh.lineTo(-0.115, 0.55); sh.lineTo(-0.075, 0.74); sh.lineTo(0.075, 0.74); sh.lineTo(0.115, 0.55); sh.lineTo(0.085, 0.3); sh.lineTo(0.045, 0.06); sh.closePath();
    const blade = () => new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }).translate(0, 0, -0.02);
    for (const k of [0, 1]) { const fin = (g: THREE.BufferGeometry) => { if (k) g.rotateZ(Math.PI); return g.rotateY(0.35).translate(0, Hy, 0); };
      b.add(fin(blade()), wd);
      for (const sx of [-0.05, -0.017, 0.017, 0.05]) b.add(fin(new THREE.BoxGeometry(0.007, 0.56, 0.044).translate(sx * (1 + 0.0), 0.4, 0)), lamin);
      b.add(fin(new THREE.BoxGeometry(0.11, 0.035, 0.05).translate(0, 0.72, 0)), tip); }
    b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 18).rotateX(Math.PI / 2).translate(0, Hy, 0), hubM);
    for (const z of [-0.07, 0.07]) b.add(new THREE.CylinderGeometry(0.125, 0.125, 0.025, 20).rotateX(Math.PI / 2).translate(0, Hy, z), M("fwPropFl", "#8e9096"));
    for (let i = 0; i < 6; i++) { const an = (i / 6) * Math.PI * 2; b.add(new THREE.SphereGeometry(0.014, 6, 5).translate(Math.cos(an) * 0.095, Hy + Math.sin(an) * 0.095, -0.088), hubM); }
    b.add(B(-0.05, 0, 0.04, 0.05, Hy - 0.08, 0.14), dark); b.add(B(-0.34, 0, -0.22, 0.34, 0.07, 0.22), oak); for (const sx of [-1, 1]) b.add(B(sx * 0.3 - 0.03, 0.07, -0.18, sx * 0.3 + 0.03, 0.12, 0.18), dark); }
  if (kind === "pen") { // a pen held at the nib (origin): a slim dark barrel rising toward +x and up at 55 degrees, a gold band, a pointed nib
    const rg = new THREE.CylinderGeometry(0.011, 0.014, 0.2, 8); rg.translate(0, 0.145, 0); rg.rotateZ(-(Math.PI / 2 - 0.96)); b.add(rg, M("fwPenB", "#c8302a"));
    const nb = new THREE.ConeGeometry(0.011, 0.045, 8); nb.rotateZ(Math.PI); nb.translate(0, 0.0225, 0); nb.rotateZ(-(Math.PI / 2 - 0.96)); b.add(nb, brass); }
  b.build(g, true); g.traverse((o) => o.layers.set(NOINK));
  // the ore heap casts and takes no sun shadow (shadowed faces came out a pale lavender); its own soft shadow sits under it
  if (kind === "ore" || kind === "tub") g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return g;
};
