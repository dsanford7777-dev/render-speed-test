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
import { coffinGroup, cageGroup } from "./lsets";
import { billTex } from "./lpaint";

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
/** a burglar's tool bag's cloth (round 3: no pattern at all, the gold crosses read as a designer monogram): plain dark charcoal-brown
 * canvas with only a faint weave and a few scuffs */
const carpetTex = () => ctex("hbCarpetT3", 128, 128, (g) => { g.fillStyle = "#3a3030"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(10,8,8,0.28)"; for (let x = 0; x < 128; x += 4) g.fillRect(x, 0, 1, 128);
  g.fillStyle = "rgba(90,76,70,0.16)"; for (let k = 0; k < 160; k++) g.fillRect((k * 97) % 128, (k * 61) % 128, 3, 1); });
/** a travelling trunk's boards: dark stained wood in horizontal slats, darker seams and a little grain */
const trunkWoodTex = () => ctex("hbTrunkWood", 256, 256, (g) => { g.fillStyle = "#4a3022"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(26,16,10,0.25)"; for (let k = 0; k < 90; k++) g.fillRect((k * 53) % 256, (k * 37) % 256, 40 + ((k * 17) % 50), 1);
  g.fillStyle = "rgba(120,84,56,0.18)"; for (let k = 0; k < 60; k++) g.fillRect((k * 71 + 9) % 256, (k * 29 + 5) % 256, 30 + ((k * 13) % 40), 1);
  g.fillStyle = "#22140c"; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 3); });
/** a soft round contact shadow (dark in the middle, fading out) */
const softShadowTex = () => ctex("hbSoftShadow", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(52,32,18,0.5)"); gr.addColorStop(0.6, "rgba(52,32,18,0.28)"); gr.addColorStop(1, "rgba(52,32,18,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export type FgKind = "bench" | "rail" | "barrel" | "crate" | "hydrant" | "hydrantOld" | "post" | "buckets" | "chair" | "bar" | "kerb" | "reel" | "ladder" | "desk" | "ore" | "logs" | "lamp" | "boulders" | "viewer" | "rug" | "trunk" | "bag" | "sack" | "pile" | "tub" | "stack" | "picket" | "split" | "coffin" | "cage" | "lantern" | "trestle" | "table" | "bills" | "crowbar" | "pistol" | "flash" | "plates" | "stool" | "headstone" | "pour" | "pick";
/** width (along local x) and height of each, for the framing measurements */
export const FG_SIZE: Record<FgKind, [number, number]> = { bench: [1.6, 0.9], rail: [2.4, 1.0], barrel: [0.62, 0.9], crate: [0.62, 0.62], hydrant: [0.42, 0.78], hydrantOld: [0.4, 0.95],
  post: [0.2, 1.05], buckets: [0.7, 0.38], chair: [0.48, 0.95], bar: [2.4, 1.1], kerb: [3.0, 0.16], reel: [1.5, 1.35], ladder: [0.5, 3.2], desk: [2.0, 0.84], ore: [1.3, 0.55], logs: [3.2, 0.8], lamp: [0.4, 4.4], boulders: [4.5, 1.6], viewer: [0.5, 1.45], rug: [3.0, 0.02], trunk: [0.7, 0.32], bag: [0.44, 0.38], sack: [0.6, 0.85], pile: [1.4, 0.5], tub: [0.62, 0.3], stack: [0.3, 0.12], picket: [2.4, 1.0], split: [3.0, 1.2], coffin: [2.0, 0.6], cage: [2.3, 0.8], lantern: [0.2, 0.36], trestle: [0.8, 0.7], table: [1.1, 0.76], bills: [0.3, 0.06], crowbar: [1.0, 0.05], pistol: [0.25, 0.1], flash: [0.5, 0.5], plates: [0.3, 0.03], stool: [0.4, 0.7], headstone: [0.8, 1.1], pour: [0.4, 3.0], pick: [0.3, 0.05] };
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
    const cp = lam("hbCarpet3", () => ({ map: rep(carpetTex(), 2, 1), color: "#ffffff" })), base = M("hbBagBase", "#3a2418"), hd = M("hbBagH2", "#4a2a18"), fr = M("hbBagF", "#3a3a3e");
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
    for (const sz of [-0.035, 0.035]) b.add(new THREE.TorusGeometry(0.085, 0.013, 8, 16, Math.PI).translate(0, h + 0.02, sz), hd);
    // tools stick out of the open mouth: a wooden hammer handle with a steel head, a steel chisel, a coil of rope on the lip
    const wd = M("hbBagWood", "#9a6a3a"), steel = M("hbBagSteel", "#b4b8c0");
    { const hg = cyl(0.016, 0.016, 0.42, 0, 0, 0, 8); hg.rotateZ(0.32); hg.translate(-0.07, h + 0.17, 0); b.add(hg, wd); b.add(B(-0.2, h + 0.33, -0.03, -0.07, h + 0.41, 0.03), steel); }
    { const cg = cyl(0.012, 0.012, 0.36, 0, 0, 0, 8); cg.rotateZ(-0.36); cg.translate(0.06, h + 0.15, 0.01); b.add(cg, steel); }
    }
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
  if (kind === "coffin") { const c = coffinGroup(w0 === 2 || w0 === 3, w0 === 3); g.add(c); }
  if (kind === "cage") { const c = cageGroup(w0 !== 1); g.add(c); }
  if (kind === "lantern") { // a hand lantern (origin at its bail's top, where the hand holds it): a wire bail, a tin cap, a lit glass globe, a tin base
    const tin = M("lnTin", "#4a4a4e"); const bail = new THREE.TorusGeometry(0.06, 0.006, 6, 16, Math.PI); bail.translate(0, -0.06, 0); b.add(bail, tin);
    b.add(cyl(0.05, 0.07, 0.06, 0, -0.1, 0, 12), tin); b.add(cyl(0.075, 0.075, 0.03, 0, -0.33, 0, 12), tin);
    for (const a of [0, 2.1, 4.2]) b.add(cyl(0.006, 0.006, 0.2, Math.sin(a) * 0.072, -0.22, Math.cos(a) * 0.072, 4), tin);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10).scale(1, 1.4, 1).translate(0, -0.22, 0), new THREE.MeshBasicMaterial({ color: "#ffd890" })); g.add(glass); }
  if (kind === "trestle") { // a sawhorse: a thick plank top on four straight square legs with a cross rail (round 4: no splayed/V legs)
    b.add(B(-w / 2, 0.64, -0.1, w / 2, 0.72, 0.1), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * (w / 2 - 0.1) - 0.035, 0, sz * 0.07 - 0.035, sx * (w / 2 - 0.1) + 0.035, 0.64, sz * 0.07 + 0.035), dark);
    for (const sx of [-1, 1]) b.add(B(sx * (w / 2 - 0.1) - 0.02, 0.3, -0.09, sx * (w / 2 - 0.1) + 0.02, 0.36, 0.09), dark); }
  if (kind === "table") { // a round saloon table on a pedestal: a dark top, a turned post, a cross foot
    b.add(cyl(0.55, 0.55, 0.05, 0, 0.74, 0, 24), dark); b.add(cyl(0.06, 0.08, 0.7, 0, 0.37, 0, 10), dark);
    for (const a of [0, Math.PI / 2]) { const f = new THREE.BoxGeometry(0.9, 0.06, 0.08); f.rotateY(a); f.translate(0, 0.03, 0); b.add(f, dark); } }
  if (kind === "bills") { // stacks of counterfeit banknotes and two engraved plates lying on a table (origin on the table top)
    const bill = lam("lnBillM", () => ({ map: billTex() }));
    for (let k = 0; k < 3; k++) { const x = -0.2 + k * 0.17, n = 5 + k * 2; for (let j = 0; j < n; j++) b.add(new THREE.BoxGeometry(0.16, 0.006, 0.07).rotateY((k - 1) * 0.3 + j * 0.02).translate(x, 0.003 + j * 0.006, (k % 2) * 0.06), bill); }
    b.add(B(0.18, 0, -0.12, 0.32, 0.012, -0.03), brass); b.add(B(0.2, 0, 0.0, 0.34, 0.012, 0.09), brass); }
  if (kind === "plates") { b.add(B(-0.08, 0, -0.05, 0.08, 0.012, 0.05), brass); }
  if (kind === "crowbar") { const bar = M("lnBarSteel", "#aab3bd"); // an iron pry bar (origin at its middle, along local x): a thick bar with a bent, flattened chisel end at +x
    b.add(cyl(0.03, 0.03, 1.0, 0, 0, 0, 8).rotateZ(Math.PI / 2), bar); const cl = cyl(0.032, 0.02, 0.2, 0, 0, 0, 8); cl.rotateZ(Math.PI / 2 - 0.7); cl.translate(0.55, -0.07, 0); b.add(cl, bar);
    b.add(B(0.62, -0.165, -0.03, 0.68, -0.14, 0.03), bar); }
  if (kind === "pick") { // a lock pick (origin at its middle, along local x): a thin iron rod, a bent tip, a ring grip
    b.add(cyl(0.006, 0.006, 0.26, 0, 0, 0, 6).rotateZ(Math.PI / 2), iron); const tp = cyl(0.006, 0.005, 0.06, 0, 0, 0, 6); tp.rotateZ(Math.PI / 2 + 0.8); tp.translate(0.15, 0.02, 0); b.add(tp, iron);
    const rg = new THREE.TorusGeometry(0.03, 0.007, 6, 14); rg.translate(-0.15, 0, 0); b.add(rg, iron); }
  if (kind === "pistol") { // a percussion pistol (origin at the grip, barrel along local x): steel barrel, brass lock, a curved walnut grip
    const steel = M("lnSteelB", "#c4c8cc"), wood2 = M("lnPistolGrip", "#8a5a30");
    const cx = (r: number, len: number, x: number, y: number) => new THREE.CylinderGeometry(r, r, len, 10).rotateZ(Math.PI / 2).translate(x, y, 0);
    b.add(cx(0.024, 0.3, 0.17, 0.06), steel); b.add(cx(0.032, 0.03, 0.31, 0.06), steel);
    b.add(B(-0.03, 0.02, -0.022, 0.11, 0.095, 0.022), brass);
    const gr = new THREE.BoxGeometry(0.05, 0.15, 0.04); gr.rotateZ(0.32); gr.translate(-0.04, -0.045, 0); b.add(gr, wood2);
    const hm = new THREE.BoxGeometry(0.025, 0.05, 0.012); hm.rotateZ(-0.5); hm.translate(-0.045, 0.115, 0); b.add(hm, steel);
    const tg = new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI); tg.rotateZ(Math.PI); tg.translate(0.03, 0.02, 0); b.add(tg, brass); }
  if (kind === "flash") { // a muzzle flash: a star of pale yellow (no hit, no smoke), always drawn on top
    const sh = new THREE.Shape(); for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, r = k % 2 ? 0.08 : 0.24 + (k % 4 === 0 ? 0.06 : 0); if (k === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: "#fff2a8", side: THREE.DoubleSide })); m.renderOrder = 4; g.add(m);
    const m2 = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide })); m2.position.z = 0.002; m2.renderOrder = 5; g.add(m2); }
  if (kind === "headstone") { // a rounded-top granite headstone on a low base (the lawn's own)
    const w = 0.75, h = 1.05, sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0);
    const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }); sg.translate(0, 0.12, -0.09); b.add(sg, M("lnStone", "#9c988e"));
    b.add(B(-0.5, -0.02, -0.2, 0.5, 0.13, 0.2), M("lnStone2", "#b4aea0")); }
  if (kind === "pour") { // wet concrete falling from a wooden chute into the vault (origin at the chute's lip; the stream falls w metres)
    // the chute slopes down toward the lip along local -z (its far end higher), the stream is a fat lumpy column of wet grey concrete with a
    // heap where it lands
    const L = w0 || 3.0, wet = M("lnWetConc", "#6f737a"), wet2 = M("lnWetConc2", "#868a92");
    // round 4: a thin stream that arcs out of the chute and breaks into a wide, lumpy, rippled grey puddle (glossy wet tint)
    const wet3 = M("lnWetConc3", "#a4aab2"), zAt = (t: number) => 0.32 * Math.sin(t * Math.PI / 2);
    { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector3(0.035 * Math.sin(t * 9), -t * L, zAt(t))); }
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.1, 12, false), wet3); }
    const zL = zAt(1), pool = new THREE.SphereGeometry(1.0, 24, 8); pool.scale(1.5, 0.08, 1.05); pool.translate(0, -L + 0.05, zL); b.add(pool, wet2);
    for (const [dx, dz, sx, sz, hy] of [[-0.9, 0.6, 0.7, 0.55, 0.07], [0.95, -0.3, 0.8, 0.55, 0.06], [-0.3, -0.7, 0.6, 0.45, 0.06], [1.2, 0.7, 0.5, 0.4, 0.06]]) {
      const lb = new THREE.SphereGeometry(1.0, 16, 8); lb.scale(sx, hy, sz); lb.translate(dx, -L + 0.07, zL + dz); b.add(lb, wet); }
    // the slurry heaps up over the coffin's foot (toward +z) and slumps in lumps
    for (const [dx, dz, sx, sz, hy] of [[0, 1.15, 0.95, 0.7, 0.5], [-0.35, 1.6, 0.6, 0.45, 0.4], [0.4, 1.7, 0.55, 0.4, 0.35], [0, 0.45, 0.5, 0.4, 0.3]]) {
      const lb = new THREE.SphereGeometry(1.0, 18, 10); lb.scale(sx, hy, sz); lb.translate(dx, -L + 0.05, zL + dz); b.add(lb, wet2); }
    const mound = new THREE.SphereGeometry(0.4, 14, 8); mound.scale(1, 0.4, 1); mound.translate(0, -L + 0.1, zL); b.add(mound, wet3);
    const ch = new THREE.BoxGeometry(0.5, 0.07, 1.1); ch.translate(0, -0.04, -0.55); ch.rotateX(0.5); b.add(ch, oak);
    for (const sx of [-1, 1]) { const sd = new THREE.BoxGeometry(0.04, 0.2, 1.1); sd.translate(sx * 0.26, 0.04, -0.55); sd.rotateX(0.5); b.add(sd, dark); }
    const slab = new THREE.BoxGeometry(0.44, 0.05, 0.7); slab.translate(0, 0.03, -0.35); slab.rotateX(0.5); b.add(slab, wet); }
  if (kind === "stool") { b.add(cyl(0.2, 0.2, 0.05, 0, 0.68, 0, 16), dark); for (let k = 0; k < 3; k++) { const a = k * 2.1, lg = new THREE.CylinderGeometry(0.02, 0.025, 0.68, 6); lg.translate(Math.sin(a) * 0.14, 0.34, Math.cos(a) * 0.14); b.add(lg, dark); } }
  b.build(g, true); g.traverse((o) => o.layers.set(NOINK));
  // the ore heap casts and takes no sun shadow (shadowed faces came out a pale lavender); its own soft shadow sits under it
  if (kind === "ore" || kind === "tub") g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return g;
};
