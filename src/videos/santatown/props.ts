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
import { envTex, plankSignTex, sackTex } from "./spaint";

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

export type FgKind = "bench" | "rail" | "barrel" | "crate" | "hydrant" | "hydrantOld" | "post" | "buckets" | "chair" | "bar" | "kerb" | "reel" | "ladder" | "desk" | "ore" | "logs" | "lamp" | "boulders" | "viewer" | "rug" | "trunk" | "bag" | "sack" | "pile" | "tub" | "stack" | "picket" | "split" | "horse" | "signboard" | "wdesk" | "quill" | "sackSpill" | "sackSling" | "pen";
/** width (along local x) and height of each, for the framing measurements */
export const FG_SIZE: Record<FgKind, [number, number]> = { bench: [1.6, 0.9], rail: [2.4, 1.0], barrel: [0.62, 0.9], crate: [0.62, 0.62], hydrant: [0.42, 0.78], hydrantOld: [0.4, 0.95],
  post: [0.2, 1.05], buckets: [0.7, 0.38], chair: [0.48, 0.95], bar: [2.4, 1.1], kerb: [3.0, 0.16], reel: [1.5, 1.35], ladder: [0.5, 3.2], desk: [2.0, 0.84], ore: [1.3, 0.55], logs: [3.2, 0.8], lamp: [0.4, 4.4], boulders: [4.5, 1.6], viewer: [0.5, 1.45], rug: [3.0, 0.02], trunk: [0.7, 0.32], bag: [0.44, 0.38], sack: [0.6, 0.85], pile: [1.4, 0.5], tub: [0.56, 0.3], stack: [0.3, 0.12], picket: [2.4, 1.0], split: [3.0, 1.2], horse: [2.2, 1.6], signboard: [1.3, 0.42], wdesk: [0.7, 0.76], quill: [0.4, 0.5], sackSpill: [1.3, 0.4], sackSling: [0.6, 0.85], pen: [0.2, 0.17] };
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
  if (kind === "sack" || kind === "sackSling") { // (sackSling: the same sack hung from a shoulder in the air, casting no shadow) a slumped canvas mail sack standing on the floor: a soft sagging belly, a gathered neck tied with cord, a floppy rounded top folded to one side, a U.S. MAIL patch curved round the belly
    const cv = M("stSack", "#b8ac90"), H = 0.62, R = (t: number) => { // body radius (as a fraction of w / 2) at height t (0 base .. 1 neck)
      if (t < 0.08) return 0.74 + 0.26 * Math.sin((t / 0.08) * Math.PI / 2); if (t < 0.4) return 1.0 + 0.04 * Math.sin(((t - 0.08) / 0.32) * Math.PI); if (t < 0.78) { const u = (t - 0.4) / 0.38; return 1.04 - 0.84 * (u * u * (3 - 2 * u)); } return 0.2; };
    const lean = (t: number) => 0.09 * w * t * t; // the sack slumps toward +x
    const body = new THREE.CylinderGeometry(1, 1, 1, 22, 14), pp = body.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pp.count; k++) { const x = pp.getX(k), t = pp.getY(k) + 0.5, z = pp.getZ(k), r = (w / 2) * R(Math.min(t, 0.82)) * (1 + 0.03 * Math.sin(k * 1.7));
      pp.setXYZ(k, x * r + lean(t) * 2, t * H * 0.82, z * r * 0.92); }
    body.computeVertexNormals(); b.add(body, cv);
    const nx = lean(0.8) * 2;
    b.add(cyl(w * 0.115, w * 0.115, 0.05, nx, H * 0.7, 0, 12), M("stSackTie", "#4a3626")); // the cord round the gathered neck
    { const f1 = new THREE.SphereGeometry(1, 12, 8); f1.scale(w * 0.2, 0.075, w * 0.16); f1.rotateZ(-0.75); f1.translate(nx + w * 0.17, H * 0.82 + 0.02, 0); b.add(f1, cv); }
    { const f2 = new THREE.SphereGeometry(1, 12, 8); f2.scale(w * 0.17, 0.065, w * 0.14); f2.rotateZ(0.35); f2.translate(nx - w * 0.03, H * 0.82 + 0.05, 0); b.add(f2, cv); }
    const rr = (w / 2) * 1.04 * 0.92 + 0.006, dec = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.3, 14, 1, true, Math.PI - 0.5, 1.0), new THREE.MeshLambertMaterial({ map: sackTex(), emissiveMap: sackTex(), emissive: new THREE.Color(0.3, 0.3, 0.3) }));
    dec.position.set(lean(0.22) * 2, H * 0.28, 0); g.add(dec); }
  if (kind === "sackSpill") { // a mail sack lying slumped and flat on whatever it rests on, its mouth toward the cameras (-z) open, letters pouring out of it in a fan (w = the fan's reach, 0.6 to 2)
    const cv = M("stSack", "#b8ac90"), inn = M("stSackIn", "#8c8064");
    const bag = new THREE.SphereGeometry(1, 20, 12), qq = bag.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < qq.count; k++) { const x = qq.getX(k), y = qq.getY(k), z = qq.getZ(k), wr = 1 + 0.08 * Math.sin(x * 5 + z * 4) * (y > 0 ? 1 : 0); qq.setXYZ(k, x * 0.3, Math.max(y, -0.2) * 0.085 * wr, z * 0.34); }
    bag.computeVertexNormals(); bag.translate(0, 0.085, 0.3); b.add(bag, cv);
    b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 16).scale(1, 1, 0.9).translate(0, 0.045, 0.0), inn); // the inside of the open mouth: a low rim of darker canvas
    b.add(new THREE.TorusGeometry(0.19, 0.03, 6, 16).rotateX(Math.PI / 2).scale(1, 1, 0.9).translate(0, 0.07, 0.0), cv);
    const n = Math.round(46 * w);
    for (let k = 0; k < n; k++) { const s1 = Math.sin(k * 12.9898) * 43758.5453, r1 = s1 - Math.floor(s1), s2 = Math.sin(k * 78.233) * 43758.5453, r2 = s2 - Math.floor(s2), t = k / n;
      const zz = -0.02 - t * w * 0.9, xx = (r1 - 0.5) * (0.35 + t * w * 0.9), yy = 0.04 + (1 - t) * 0.2 * r2 + (k % 3) * 0.012;
      b.add(new THREE.BoxGeometry(0.24, 0.012, 0.15).rotateZ((r2 - 0.5) * 0.3).rotateY((r1 - 0.5) * 3).translate(xx, yy, zz), lam("stEnvM" + (k % 4), () => ({ map: envTex(k % 4) }))); }
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshLambertMaterial({ map: sackTex(), emissiveMap: sackTex(), emissive: new THREE.Color(0.3, 0.3, 0.3) }));
    patch.rotation.x = -Math.PI / 2; patch.rotation.z = Math.PI; patch.position.set(0, 0.178, 0.4); g.add(patch); }
  if (kind === "pile" || kind === "stack") { // envelopes heaped up (pile: a mound w wide on the floor or a table; stack: a neat short stack)
    const n = kind === "pile" ? Math.round(60 * w) : 9;
    for (let k = 0; k < n; k++) { const s1 = Math.sin(k * 12.9898) * 43758.5453, r1 = s1 - Math.floor(s1), s2 = Math.sin(k * 78.233) * 43758.5453, r2 = s2 - Math.floor(s2);
      const x = kind === "pile" ? (r1 - 0.5) * w : (r1 - 0.5) * 0.03, z = kind === "pile" ? (r2 - 0.5) * w * 0.55 : (r2 - 0.5) * 0.03;
      const top = kind === "pile" ? 0.5 * Math.max(1, w / 1.2) * Math.max(0, 1 - (x * x) / (w * w / 4) - (z * z) / (w * w * 0.55 * 0.55 / 4)) : k * 0.013;
      const y = kind === "pile" ? top * ((k % 7) / 7) + 0.01 : top + 0.006;
      b.add(new THREE.BoxGeometry(0.24, 0.012, 0.15).rotateZ(kind === "pile" ? (r2 - 0.5) * 0.5 : 0).rotateY((r1 - 0.5) * (kind === "pile" ? 3 : 0.3)).translate(x, y, z), lam("stEnvM" + (k % 4), () => ({ map: envTex(k % 4) }))); } }
  if (kind === "tub") { // a mail tray (round 3): a shallow tan plastic tray with three thick bundles of envelopes lying FLAT and stacked, each tied with a coloured paper band, so it reads as mail (never sticks); origin: the tray's base middle, long side along x
    const pl = M("stTub", "#c9bd9c"), pl2 = M("stTubRim", "#ece4cc"), d = 0.34, h = 0.07, bw = w * 0.27;
    b.add(B(-w / 2, 0, -d / 2, w / 2, 0.02, d / 2), pl);
    for (const sz of [-1, 1]) b.add(B(-w / 2, 0, sz * d / 2 - 0.014, w / 2, h, sz * d / 2 + 0.014), pl);
    for (const sx of [-1, 1]) b.add(B(sx * w / 2 - 0.014, 0, -d / 2, sx * w / 2 + 0.014, h, d / 2), pl);
    for (const sz of [-1, 1]) b.add(B(-w / 2, h, sz * d / 2 - 0.02, w / 2, h + 0.012, sz * d / 2 + 0.02), pl2);
    [0, 1, 2].forEach((i) => { const cx = (i - 1) * (w / 3), n = 7 + (i === 1 ? 1 : 0), th = 0.022;
      for (let k = 0; k < n; k++) { const s1 = Math.sin((k + i * 9) * 12.9898) * 43758.5453, r1 = s1 - Math.floor(s1);
        b.add(new THREE.BoxGeometry(bw, th, d - 0.05).rotateY((r1 - 0.5) * 0.07).translate(cx + (r1 - 0.5) * 0.012, 0.02 + k * th + th / 2, 0), lam("stEnvM" + ((k + i) % 4), () => ({ map: envTex((k + i) % 4) }))); }
      b.add(B(cx - bw / 2 - 0.004, 0.02, -0.03, cx + bw / 2 + 0.004, 0.02 + n * th + 0.004, 0.03), M("stTubBand" + i, ["#b8322a", "#2a4a8a", "#2e7a4a"][i])); }); }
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
  if (kind === "horse") { // a brown mail horse standing side-on (head toward +x), a saddle blanket and a leather mail pouch hanging on its near (-z) side
    const hc = M("stHorse", "#7a4a2c"), hd = M("stHorseD", "#3a2416"), pouch = M("stPouch", "#5a3a22"), blank = M("stBlanket", "#3a4a6a"), sn = M("stSnowCap", "#f6f8fa");
    const bodyG = new THREE.SphereGeometry(1, 16, 12).scale(0.8, 0.36, 0.3).translate(0, 1.02, 0); b.add(bodyG, hc);
    for (const [x, z] of [[-0.5, -0.17], [-0.5, 0.17], [0.52, -0.16], [0.52, 0.16]]) { b.add(cyl(0.055, 0.045, 0.82, x, 0.5, z, 8), hc); b.add(cyl(0.06, 0.06, 0.1, x, 0.05, z, 8), hd); }
    const neck = new THREE.CylinderGeometry(0.11, 0.17, 0.62, 10); neck.rotateZ(-0.7); neck.translate(0.82, 1.35, 0); b.add(neck, hc);
    const hg = new THREE.BoxGeometry(0.42, 0.2, 0.17); hg.rotateZ(-0.35); hg.translate(1.2, 1.55, 0); b.add(hg, hc);
    b.add(new THREE.SphereGeometry(0.075, 8, 6).translate(1.4, 1.46, 0), hd);
    for (const z of [-0.05, 0.05]) { const ear = new THREE.ConeGeometry(0.035, 0.12, 6); ear.translate(1.03, 1.74, z); b.add(ear, hc); }
    b.add(B(0.62, 1.4, -0.03, 1.0, 1.78, 0.03), hd);
    const tail = new THREE.CylinderGeometry(0.03, 0.07, 0.55, 8); tail.rotateZ(0.35); tail.translate(-0.88, 0.95, 0); b.add(tail, hd);
    b.add(B(-0.2, 1.3, -0.3, 0.3, 1.36, 0.3), blank);
    b.add(B(-0.2, 0.9, -0.36, 0.22, 1.3, -0.28), pouch); b.add(B(-0.22, 1.18, -0.375, 0.24, 1.32, -0.27), hd);
    b.add(B(-0.2, 0.9, 0.28, 0.22, 1.3, 0.36), pouch); b.add(B(-0.22, 1.18, 0.27, 0.24, 1.32, 0.375), hd); // the same pouch on the far side, so it shows from either side
    b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 5).translate(0.02, 1.34, -0.3), hd);
    b.add(B(-0.3, 1.36, -0.15, 0.3, 1.4, 0.15), sn); }
  if (kind === "signboard") { // a painted plank sign nailed to a wall: dark edge board, the board's face toward -z
    b.add(B(-w / 2 - 0.03, -0.03, -0.01, w / 2 + 0.03, 0.45, 0.05), M("stSignEdge", "#3a2416"));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.42), new THREE.MeshLambertMaterial({ map: plankSignTex("SANTA CLAUS"), emissiveMap: plankSignTex("SANTA CLAUS"), emissive: new THREE.Color(0.35, 0.35, 0.35) })); face.rotation.y = Math.PI; face.position.set(0, 0.21, -0.016); g.add(face); }
  if (kind === "wdesk") { // a small writing table seen end-on (its depth along local x, 0.7 m; 0.9 m across): open legs, a plank top, a sheet being written on, an inkwell
    const top = lam("stWdeskTop", () => ({ map: planksHD(), color: "#8a5e3a" }));
    b.add(B(-w / 2, 0.7, -0.45, w / 2, 0.75, 0.45), top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * (w / 2 - 0.06) - 0.03, 0, sz * 0.39 - 0.03, sx * (w / 2 - 0.06) + 0.03, 0.7, sz * 0.39 + 0.03), dark);
    b.add(B(-w / 2 + 0.04, 0.62, -0.42, w / 2 - 0.04, 0.7, -0.38), dark); // an apron under the top
    b.add(cyl(0.05, 0.06, 0.08, w / 2 - 0.1, 0.79, 0.3, 14), M("stWdeskInk", "#1e1a22")); }
  if (kind === "pen") { // a ballpoint pen in a writing hand (round 3): the dark nib at the origin (on the paper), a red barrel leaning up and back toward +z (toward the writer), a white cap end and a clip
    const th = 1.0, L = 0.26, dx = Math.sin(th), dz = Math.cos(th); // th = how far the barrel leans from the paper (radians: 1.0 = 57 deg above the paper), leaning toward +z
    const along = (t: number): [number, number] => [t * dx, t * dz]; // [y, z] of the point t along the barrel
    const barrel = (r0: number, r1: number, t0: number, t1: number, col: string) => { const gg = new THREE.CylinderGeometry(r1, r0, t1 - t0, 10); gg.rotateX(Math.PI / 2 - th); const [y, z] = along((t0 + t1) / 2); gg.translate(0, y, z); b.add(gg, M("stPen" + col, col)); };
    barrel(0.002, 0.009, 0, 0.04, "#2a2a30"); barrel(0.0115, 0.0115, 0.04, L - 0.035, "#c0353a"); barrel(0.0105, 0.0105, L - 0.035, L, "#f4f0e6"); }
  if (kind === "quill") { // a quill pen in a writing hand (round 3): the dark nib at the origin (on the paper), a thin shaft leaning up and AWAY (toward +x, the paper side),
    // a cream feather vane with a pointed tip well above the hand, so it reads as a pen with a feather and never points at the writer's face (in the x-y plane)
    const th = -0.5, ux = -Math.sin(th), uy = Math.cos(th); // unit direction of the quill (th < 0 leans toward +x)
    const at = (s: number, n = 0) => [ux * s + uy * n, uy * s - ux * n] as [number, number];
    b.add(cyl(0.006, 0.005, 0.34, 0, 0, 0, 6).rotateZ(th).translate(ux * 0.17, uy * 0.17, 0), M("stQuillShaft", "#8a7450"));
    b.add(cyl(0.008, 0.004, 0.035, 0, 0, 0, 6).rotateZ(th).translate(ux * 0.0175, uy * 0.0175, 0), M("stQuillNib", "#2a2018"));
    const L0 = 0.12, L1 = 0.42, pts: [number, number][] = [];
    for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(at(L0 + (L1 - L0) * t, 0.034 * Math.sin(Math.PI * Math.pow(t, 0.75)))); }
    for (let k = 10; k >= 0; k--) { const t = k / 10; pts.push(at(L0 + (L1 - L0) * t, -0.034 * Math.sin(Math.PI * Math.pow(t, 0.75)))); }
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }).translate(0, 0, -0.006), M("stQuillFeather", "#f6efdc")); }
  b.build(g, true); g.traverse((o) => o.layers.set(NOINK));
  // the ore heap casts and takes no sun shadow (shadowed faces came out a pale lavender); its own soft shadow sits under it
  if (kind === "ore" || kind === "tub" || kind === "sackSling") g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return g;
};
