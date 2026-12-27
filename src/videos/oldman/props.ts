// Foreground props (fdny review 5: no dead ground; the bottom fifth of every shot holds the subject or something in front of
// it). Each is built once per use, local origin on the ground under its middle, its front toward local -z (the cameras' side);
// `w` stretches the long ones (bench, rail, bar, kerb). Sets' rules: no ink line, nothing floats, every leg reaches the floor.
import * as THREE from "three";
import { Batch, boxGeo, V } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { lam } from "../bridge/build";
import { NOINK } from "../bridge/ink";
import { mergeFacets, pineGeo } from "../bridge/scenery";
import { smoothShade, roundRock, mergeSmooth } from "./msets";

export type FgKind = "bench" | "rail" | "barrel" | "crate" | "hydrant" | "hydrantOld" | "post" | "buckets" | "chair" | "bar" | "kerb" | "reel" | "ladder" | "desk" | "rock" | "shrub" | "trailsign" | "toolbox" | "rope" | "bucket";
/** width (along local x) and height of each, for the framing measurements */
export const FG_SIZE: Record<FgKind, [number, number]> = { bench: [1.6, 0.9], rail: [2.4, 1.0], barrel: [0.62, 0.9], crate: [0.62, 0.62], hydrant: [0.42, 0.78], hydrantOld: [0.4, 0.95],
  post: [0.2, 1.05], buckets: [0.7, 0.38], chair: [0.48, 0.95], bar: [2.4, 1.1], kerb: [3.0, 0.16], reel: [1.5, 1.35], ladder: [0.5, 3.2], desk: [2.0, 0.84], rock: [1.2, 0.7], shrub: [1.0, 0.8], trailsign: [0.9, 1.6], toolbox: [0.6, 0.32], rope: [0.5, 0.36], bucket: [0.3, 0.3] };
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);

/** twisted rope strands: dark diagonal lines on hemp (repeated along a tube's length) */
let ropeT: THREE.CanvasTexture | null = null;
const ropeTex = () => { if (ropeT) return ropeT; const c = document.createElement("canvas"); c.width = 64; c.height = 32; const g = c.getContext("2d")!;
  g.fillStyle = "#c8aa74"; g.fillRect(0, 0, 64, 32); g.strokeStyle = "rgba(90,66,36,0.55)"; g.lineWidth = 4;
  for (let x = -32; x < 96; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 16, 32); g.stroke(); }
  ropeT = new THREE.CanvasTexture(c); ropeT.wrapS = ropeT.wrapT = THREE.RepeatWrapping; ropeT.repeat.set(10, 1); ropeT.colorSpace = THREE.SRGBColorSpace; return ropeT; };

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
  if (kind === "rock") { // a granite boulder (w its width), sunk a little into the ground, lichen-grey, softly shaded
    // (contact review 4: flat-faceted low-poly rocks read as crumpled paper): rounded, weathered stones with smooth shading,
    // a fine granite grain close up and a soft mottle
    const s = w / 1.2, l = [{ g: roundRock(0.6 * s, 11 + Math.round(w * 7), 0.6), m: new THREE.Matrix4().makeTranslation(0, 0.16 * s, 0), tint: 1 },
      { g: roundRock(0.3 * s, 23 + Math.round(w * 5), 0.68), m: new THREE.Matrix4().makeTranslation(0.55 * s, 0.07 * s, -0.25 * s), tint: 0.93 }];
    const m = new THREE.Mesh(mergeSmooth(l), smoothShade(lam("omRockFg2", () => ({ color: "#a39d95", vertexColors: true })), 3.0, 0.12, "omRockFgSm2", 1)); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  if (kind === "shrub") { // a low clump of young spruce and blueberry scrub
    const s = w / 1.0, l: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [];
    [[0, 0, 1], [0.32, 0.12, 0.7], [-0.3, -0.1, 0.8], [0.1, -0.28, 0.6]].forEach(([x, z, k], i) => { const [f2] = pineGeo(0.9 * k * s, 0.38 * k * s, 31 + i); l.push({ g: f2, m: new THREE.Matrix4().makeTranslation(x * s, -0.15 * 0.9 * k * s, z * s), tint: 0.9 + 0.08 * i }); });
    // (contact review 4, new 10: the low-poly spruce laid black jagged shards on the pale rock round them: trees cast no shadows)
    const m = new THREE.Mesh(mergeFacets(l), lam("omShrub", () => ({ color: "#3e5a34", vertexColors: true }))); m.castShadow = false; g.add(m); }
  if (kind === "trailsign") { // a park trail sign: a square cedar post, an arrow-shaped brown board with a routed yellow border (no words)
    const brown = M("omTsBrown", "#5a3a22"), yel = M("omTsYel", "#e0b840");
    b.add(B(-0.06, 0, -0.06, 0.06, 1.6, 0.06), M("omTsPost", "#7a5a3a"));
    const arrow = (sc: number, d: number, m: THREE.Material) => { const sh = new THREE.Shape(); sh.moveTo(-0.38 * sc, -0.11 * sc); sh.lineTo(0.3 * sc, -0.11 * sc); sh.lineTo(0.46 * sc, 0); sh.lineTo(0.3 * sc, 0.11 * sc); sh.lineTo(-0.38 * sc, 0.11 * sc); sh.closePath();
      return new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }).translate(0.12, 1.38, -0.1 - d); };
    b.add(arrow(1, 0.035, brown), brown); b.add(arrow(0.82, 0.04, yel).translate(0.02, 0, 0), yel); b.add(arrow(0.7, 0.045, brown).translate(0.035, 0, 0), brown); }
  if (kind === "toolbox") { // a red steel toolbox with a handle on top
    const red = M("omTbRed", "#b83a2a"); b.add(B(-0.3, 0, -0.14, 0.3, 0.26, 0.14), red); b.add(B(-0.31, 0.24, -0.15, 0.31, 0.27, 0.15), M("omTbLid", "#9a2e22"));
    for (const sx of [-1, 1]) b.add(B(sx * 0.12 - 0.015, 0.27, -0.015, sx * 0.12 + 0.015, 0.34, 0.015), iron); b.add(B(-0.13, 0.33, -0.018, 0.13, 0.35, 0.018), iron); }
  if (kind === "rope") { // a coil of hemp rope lying on the ground: six loose stacked loops (twisted strands drawn on them), a
    // loose end running off it
    // (contact review 4, new 7: the same red toolbox filled five shots' foregrounds; each shot now has its own small dressing)
    const hemp = lam("omRope5", () => ({ color: "#ddd2c0", map: ropeTex() }));
    // a flaked coil: loops stacked into a short drum, each a little off the last, so it reads as rope and not as one ring
    for (let i = 0; i < 7; i++) { const r = 0.2 + 0.018 * Math.sin(i * 2.3) - 0.008 * i, y = 0.032 + i * 0.05;
      b.add(new THREE.TorusGeometry(r, 0.032, 8, 40).rotateX(Math.PI / 2 + 0.06 * Math.sin(i * 2.1)).rotateZ(0.05 * Math.cos(i * 1.7)).translate(0.012 * Math.sin(i * 1.3), y, 0.012 * Math.cos(i * 1.9)), hemp); }
    const tail = new THREE.CatmullRomCurve3([V(0.18, 0.33, -0.08), V(0.27, 0.2, -0.2), V(0.36, 0.035, -0.26), V(0.56, 0.032, -0.36)]);
    b.add(new THREE.TubeGeometry(tail, 20, 0.03, 8), hemp); }
  if (kind === "bucket") { // a galvanized pail on the ground, a wire bail handle laid over to one side, grey epoxy inside
    const zinc = lam("omPail2", () => ({ color: "#8c9094" })), rim = M("omPailRim", "#8a8e92"), fill = M("omPailIn", "#6e6c68");
    b.add(new THREE.CylinderGeometry(0.15, 0.12, 0.28, 18, 1, true).translate(0, 0.14, 0), zinc); b.add(new THREE.CircleGeometry(0.12, 18).rotateX(Math.PI / 2).translate(0, 0.005, 0), zinc);
    b.add(new THREE.TorusGeometry(0.15, 0.012, 6, 24).rotateX(Math.PI / 2).translate(0, 0.28, 0), rim); b.add(new THREE.TorusGeometry(0.135, 0.008, 6, 24).rotateX(Math.PI / 2).translate(0, 0.1, 0), rim);
    b.add(new THREE.CircleGeometry(0.145, 18).rotateX(-Math.PI / 2).translate(0, 0.255, 0), fill);
    b.add(new THREE.TorusGeometry(0.15, 0.006, 6, 20, Math.PI).rotateX(-1.2).translate(0, 0.28, 0), iron); }
  b.build(g, true); g.traverse((o) => o.layers.set(NOINK)); return g;
};
