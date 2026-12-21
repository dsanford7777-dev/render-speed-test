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
import { dialTex } from "./npaint";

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

/** a 48-star U.S. flag (1912-1959) */
const usFlagTex = () => ctex("ndFlagUS", 380, 200, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f0e6"; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(10 + k * 19, 9 + r * 18, 3.2, 0, 6.3); g.fill(); } });
/** Canada's flag in 1958, the Red Ensign: a red field, the Union Jack in the canton, the shield with a red maple leaf on the fly */
const caFlagTex = () => ctex("ndFlagCA", 380, 200, (g) => {
  g.fillStyle = "#c8202c"; g.fillRect(0, 0, 380, 200);
  // the Union Jack canton (190 x 100): blue field, white diagonals, red diagonals, white cross, red cross
  g.save(); g.beginPath(); g.rect(0, 0, 190, 100); g.clip(); g.fillStyle = "#1c2f6e"; g.fillRect(0, 0, 190, 100);
  g.strokeStyle = "#f4f0e6"; g.lineWidth = 20; g.beginPath(); g.moveTo(0, 0); g.lineTo(190, 100); g.moveTo(190, 0); g.lineTo(0, 100); g.stroke();
  g.strokeStyle = "#c8202c"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(190, 100); g.moveTo(190, 0); g.lineTo(0, 100); g.stroke();
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 36, 190, 28); g.fillRect(81, 0, 28, 100); g.fillStyle = "#c8202c"; g.fillRect(0, 43, 190, 14); g.fillRect(88, 0, 14, 100); g.restore();
  // the shield on the fly: a cream shield with a big red maple leaf
  g.fillStyle = "#f4f0e6"; g.beginPath(); g.moveTo(250, 52); g.lineTo(350, 52); g.lineTo(350, 128); g.quadraticCurveTo(350, 170, 300, 186); g.quadraticCurveTo(250, 170, 250, 128); g.closePath(); g.fill();
  const leaf: [number, number][] = [[0, -1], [0.18, -0.6], [0.4, -0.72], [0.34, -0.3], [0.8, -0.45], [0.62, -0.05], [0.9, 0.02], [0.45, 0.45], [0.5, 0.7], [0.1, 0.58], [0.06, 1], [-0.06, 1], [-0.1, 0.58], [-0.5, 0.7], [-0.45, 0.45], [-0.9, 0.02], [-0.62, -0.05], [-0.8, -0.45], [-0.34, -0.3], [-0.4, -0.72], [-0.18, -0.6]];
  g.fillStyle = "#c8202c"; g.beginPath(); leaf.forEach(([x, y], i) => (i ? g.lineTo(300 + x * 34, 108 + y * 40) : g.moveTo(300 + x * 34, 108 + y * 40))); g.closePath(); g.fill(); });

export type FgKind = "bench" | "rail" | "barrel" | "crate" | "hydrant" | "hydrantOld" | "post" | "buckets" | "chair" | "bar" | "kerb" | "reel" | "ladder" | "desk" | "ore" | "logs" | "lamp" | "boulders" | "viewer" | "rug" | "trunk" | "bag" | "sack" | "pile" | "tub" | "stack" | "picket" | "split" | "phone" | "phoneOff" | "handset" | "phoneR" | "phoneROff" | "handsetR" | "notepad" | "ring" | "tear" | "blotter" | "deskx" | "calA" | "calB" | "marker" | "flagUS" | "flagCA";
/** width (along local x) and height of each, for the framing measurements */
export const FG_SIZE: Record<FgKind, [number, number]> = { bench: [1.6, 0.9], rail: [2.4, 1.0], barrel: [0.62, 0.9], crate: [0.62, 0.62], hydrant: [0.42, 0.78], hydrantOld: [0.4, 0.95],
  post: [0.2, 1.05], buckets: [0.7, 0.38], chair: [0.48, 0.95], bar: [2.4, 1.1], kerb: [3.0, 0.16], reel: [1.5, 1.35], ladder: [0.5, 3.2], desk: [2.0, 0.84], ore: [1.3, 0.55], logs: [3.2, 0.8], lamp: [0.4, 4.4], boulders: [4.5, 1.6], viewer: [0.5, 1.45], rug: [3.0, 0.02], trunk: [0.7, 0.32], bag: [0.44, 0.38], sack: [0.6, 0.85], pile: [1.4, 0.5], tub: [0.62, 0.3], stack: [0.3, 0.12], picket: [2.4, 1.0], split: [3.0, 1.2], phone: [0.26, 0.18], phoneOff: [0.26, 0.12], phoneR: [0.26, 0.18], phoneROff: [0.26, 0.12], handsetR: [0.08, 0.22], handset: [0.08, 0.22], notepad: [0.12, 0.17], calA: [0.3, 0.36], calB: [0.3, 0.36], ring: [0.6, 0.3], tear: [0.03, 0.06], blotter: [0.5, 0.1], deskx: [2.0, 0.78], marker: [0.04, 0.04], flagUS: [1.0, 2.3], flagCA: [1.0, 2.3] };
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);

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
  if (kind === "phone" || kind === "phoneOff" || kind === "handset" || kind === "phoneR" || kind === "phoneROff" || kind === "handsetR") {
    const red = kind.endsWith("R") || kind === "phoneROff", base = kind.replace("R", "").replace("Off", "") + (kind.endsWith("Off") ? "Off" : ""); // a 1950s rotary desk telephone (origin on the desk top under
    // its middle, the dial facing local -z): a tapered body with a sloped front carrying the dial, the arched handset on its cradle
    // across the top; "handset" alone stands along local y (earpiece up)
    const blk = red ? M("ndPhoneRed", "#c8222a") : M("ndPhone", "#2e2e36"), hsm = red ? M("ndHsRed", "#e43c40") : M("ndHsBlk", "#4c4c58"), pale = M("ndPhoneP", "#9a9a9e");
    const hsOld = (gg: Batch, m: THREE.Matrix4) => {
      const bar = new THREE.CylinderGeometry(0.019, 0.019, 0.16, 10); bar.applyMatrix4(m); gg.add(bar, hsm);
      for (const sy of [-1, 1]) { const cup = new THREE.CylinderGeometry(0.03, 0.026, 0.05, 14); cup.rotateX(Math.PI / 2); cup.translate(0, sy * 0.085, -0.022); cup.applyMatrix4(m); gg.add(cup, hsm); } };
    if (base === "handset") hsOld(b, new THREE.Matrix4());
    else {
      // round 3: body = a side profile (u = toward the front, y up) extruded across the width, softly bevelled; the front slope is
      // steep (about 45 degrees) and long enough for the whole dial, so the dial reads as a round dial from above and from the side
      const sh = new THREE.Shape(); [[0.125, 0], [-0.125, 0], [-0.12, 0.055], [-0.08, 0.092], [-0.01, 0.1], [0.03, 0.098], [0.125, 0.012]].forEach(([u, y], i) => (i ? sh.lineTo(u, y) : sh.moveTo(u, y)));
      const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, steps: 1 });
      bg.translate(0, 0, -0.13); bg.rotateY(Math.PI / 2); b.add(bg, blk);
      // the dial whole on the front slope: a pale rim, a dark plate, a ring of pale finger holes (no slot line, no card holder)
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), new THREE.MeshLambertMaterial({ map: dialTex(), emissiveMap: dialTex(), emissive: new THREE.Color(0.3, 0.3, 0.3) }));
      dial.position.set(0, 0.063, -0.085); dial.lookAt(0, 0.063 + 0.741, -0.085 - 0.671); g.add(dial);
      if (base === "phone") { // the handset lying across the top like a dumbbell: a straight bar, a flared cup at each end (the ear and mouth cups)
        for (const sx of [-1, 1]) b.add(cyl(0.034, 0.043, 0.06, sx * 0.088, 0.14, 0.0, 20), hsm);
        b.add(cyl(0.019, 0.019, 0.176, 0, 0, 0, 12).rotateZ(Math.PI / 2).translate(0, 0.152, 0.0), hsm); }
      else for (const sx of [-1, 1]) b.add(B(sx * 0.07 - 0.012, 0.094, -0.02, sx * 0.07 + 0.012, 0.128, 0.02), pale); } // the empty cradle: two pale prongs
  }
  if (kind === "ring") { // ring lines: three yellow arcs either side, a cartoon ring (the phone's centre at the origin, facing local -z)
    const y = M("ndRing", "#ffd23a");
    for (const [r, k] of [[0.17, 0], [0.23, 1], [0.29, 2]]) for (const sx of [0, 1]) { const arc = 1.0 - k * 0.1, t = new THREE.TorusGeometry(r, 0.0075 + k * 0.0005, 6, 22, arc); t.rotateZ(-arc / 2 + sx * Math.PI); b.add(t, y); } }
  if (kind === "tear") { // a tear: a blue drop with a short wet streak above it (origin at the drop's middle, facing the camera at local -z)
    const t = M("ndTear", "#7cc4ff"); b.add(new THREE.SphereGeometry(0.014, 12, 10).scale(1, 1.35, 0.6), t); b.add(B(-0.004, 0.012, -0.004, 0.004, 0.05, 0.004), t); }
  if (kind === "blotter") { // a desk blotter (dark green pad on leather corners), two sheets of paper, a pencil, a pencil cup (origin on the desk top)
    b.add(B(-0.25, 0.0, -0.16, 0.25, 0.012, 0.16), M("ndBlot", "#2e4a3a")); b.add(B(-0.2, 0.012, -0.12, 0.1, 0.016, 0.08), M("ndPaper", "#efe8d8")); b.add(B(-0.17, 0.016, -0.09, 0.13, 0.019, 0.1), M("ndPaper2", "#e2dac4"));
    b.add(B(0.12, 0.012, -0.05, 0.3, 0.02, -0.035), M("ndPencil", "#d8a030")); b.add(cyl(0.035, 0.032, 0.09, 0.2, 0.05, 0.1, 14), M("ndCup", "#8a8e92")); for (const dx of [-0.01, 0.012]) b.add(cyl(0.004, 0.004, 0.09, 0.2 + dx, 0.12, 0.1, 5), M("ndPencil", "#d8a030"));
    b.add(cyl(0.04, 0.036, 0.09, -0.27, 0.045, 0.1, 16), M("ndMug", "#ece6d8")); b.add(cyl(0.034, 0.034, 0.006, -0.27, 0.088, 0.1, 16), M("ndCoffee", "#4a2c1a")); b.add(new THREE.TorusGeometry(0.026, 0.007, 6, 12, Math.PI).rotateZ(-Math.PI / 2).translate(-0.31, 0.05, 0.1), M("ndMug", "#ece6d8"));
    b.add(B(-0.6, 0.0, -0.1, -0.45, 0.008, 0.08), M("ndPaper", "#efe8d8")); b.add(B(0.32, 0.0, -0.12, 0.5, 0.008, 0.06), M("ndPaper2", "#e2dac4")); }
  if (kind === "deskx") { // the steel desk's near end: a grey-green top a pace deep with its two front legs (origin on the floor under the middle of its far edge)
    const m = M("hbDesk#5e6a5e", "#5e6a5e"); b.add(B(-w / 2, 0.73, -0.3, w / 2, 0.78, 0.0), m);
    for (const sx of [-1, 1]) b.add(B(sx * (w / 2 - 0.08) - 0.05, 0, -0.28, sx * (w / 2 - 0.08) + 0.05, 0.73, -0.18), m); }
  if (kind === "marker") { // a red grease pencil, 0.2 m long, pointing along local +z (the hand end at the origin, a dark point at the tip)
    b.add(B(-0.011, -0.011, 0.0, 0.011, 0.011, 0.17), M("ndMarkR", "#d8322a")); b.add(B(-0.007, -0.007, 0.17, 0.007, 0.007, 0.2), M("ndMarkT", "#2a1a1a")); b.add(B(-0.0115, -0.0115, 0.02, 0.0115, 0.0115, 0.04), M("ndMarkW", "#f2eee0")); }
  if (kind === "notepad") { // a reporter's notepad: a card back and a white page, held upright (origin at its middle)
    b.add(B(-0.06, -0.085, 0.004, 0.06, 0.085, 0.012), M("ndPadB", "#7a5a3a")); b.add(B(-0.056, -0.08, -0.002, 0.056, 0.08, 0.004), M("ndPadW", "#f6f2e6"));
    for (let k = 0; k < 6; k++) b.add(B(-0.045, 0.05 - k * 0.022, -0.004, 0.03 - (k % 2) * 0.02, 0.054 - k * 0.022, -0.002), M("ndInk", "#2a2a4a")); }
  if (kind === "calA" || kind === "calB") { // a tear-off calendar page, held up (origin at its middle, facing local -z): a coloured header with a leaf (A, Nov 30)
    // or a little fir tree (B, Dec 24), a grid of day cells, the last-but-few cell ringed in red; no digits, no words
    const A = kind === "calA", pg = M("ndCalPg", "#f6f1e2"), hd = M(A ? "ndCalHa" : "ndCalHb", A ? "#d9822b" : "#c8262a"), gy = M("ndCalCell", "#b9b2a0"), rd = M("ndCalRing", "#d82a2a");
    b.add(B(-0.15, -0.18, 0.0, 0.15, 0.18, 0.012), pg); b.add(B(-0.15, 0.09, -0.004, 0.15, 0.18, 0.0), hd);
    if (A) { // a maple leaf (the flag's outline) in dark red-brown on the header, with a stem, flat on the page face
      const lp: [number, number][] = [[0, -1], [0.18, -0.6], [0.4, -0.72], [0.34, -0.3], [0.8, -0.45], [0.62, -0.05], [0.9, 0.02], [0.45, 0.45], [0.5, 0.7], [0.1, 0.58], [0.06, 1], [-0.06, 1], [-0.1, 0.58], [-0.5, 0.7], [-0.45, 0.45], [-0.9, 0.02], [-0.62, -0.05], [-0.8, -0.45], [-0.34, -0.3], [-0.4, -0.72], [-0.18, -0.6]];
      const sh = new THREE.Shape(); lp.forEach(([x, y], i) => (i ? sh.lineTo(x * 0.04, -y * 0.036) : sh.moveTo(x * 0.04, -y * 0.036))); sh.closePath();
      b.add(new THREE.ShapeGeometry(sh).rotateY(Math.PI).translate(0, 0.137, -0.006), M("ndCalLeaf", "#7a2410")); }
    else { b.add(new THREE.ConeGeometry(0.045, 0.08, 10).rotateX(-Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0.14, -0.015), M("ndCalTree", "#2e7a3a")); b.add(B(-0.006, 0.09, -0.012, 0.006, 0.1, -0.004), M("ndCalTrunk", "#5a3a22")); }
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { if (r === 4 && c > 4) continue; b.add(B(-0.125 + c * 0.0375, 0.05 - r * 0.045, -0.004, -0.098 + c * 0.0375, 0.075 - r * 0.045, 0.0), gy); }
    const rc = A ? [0, 4] : [0, 2]; b.add(new THREE.TorusGeometry(0.024, 0.0045, 6, 18).translate(-0.1115 + rc[1] * 0.0375, 0.0625 - rc[0] * 0.045 - 0.002, -0.006), rd); }
  if (kind === "flagUS" || kind === "flagCA") { // a flag on a gold pole (origin on the floor under the pole): the cloth hangs from the pole's top, flying
    // toward -x (the U.S. flag: screen right when the prop's yaw is 0) or +x (Canada's Red Ensign), its face toward the cameras (-z)
    const us = kind === "flagUS", gold = M("ndFlagP", "#c8a040");
    b.add(cyl(0.022, 0.022, 2.45, 0, 1.225, 0, 8), gold); b.add(cyl(0.2, 0.24, 0.06, 0, 0.03, 0, 14), M("ndFlagB", "#8a6a34")); b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(0, 2.48, 0), gold);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.474).rotateY(Math.PI), lam(us ? "ndFlagUSm" : "ndFlagCAm", () => ({ map: us ? usFlagTex() : caFlagTex(), side: THREE.DoubleSide })));
    cloth.position.set(us ? -0.45 : 0.45, 2.1, 0); if (!us) cloth.scale.x = -1; g.add(cloth); }
  b.build(g, true); g.traverse((o) => o.layers.set(NOINK));
  // the ore heap casts and takes no sun shadow (shadowed faces came out a pale lavender); its own soft shadow sits under it
  if (kind === "ore" || kind === "tub") g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return g;
};
