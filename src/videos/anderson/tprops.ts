// Tybee foreground props and moving things, built once per use (local origin on the ground or water under its middle, front
// toward local -z), plus the lincoln props it reuses (desk, chair, rug, table). Aircraft and boats come from jets.ts.
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { buildProp as lnProp, FgKind as LnKind } from "../lincoln/props";
import { buildB47, buildF86, buildMk15, buildChute, buildWingOut, buildMask, buildLaunch, buildSkiff, buildSkyraider, buildCarrier, buildRaft } from "./jets";
import { dialTex, jarTex, boardTex, plaqueTex } from "./tpaint";

export type TyKind = "b47" | "b47bay" | "b47dmg" | "b47gear" | "b47x" | "elights" | "b47dx" | "wingout" | "omask" | "debris" | "scrap" | "oats" | "f86" | "mk15" | "chute" | "launch" | "skiff" | "sonar" | "detector" | "geiger" | "shovel" | "jar" | "medal" | "board" | "splash" | "ring" | "sparks" | "smoke" | "pen" | "inkwell" | "boatwake" | "odesk" | "flag" | "typer" | "depth" | "plaque" | "adfly" | "adstop" | "adpark" | "adrun" | "adbent" | "carrier" | "raft" | "elevator" | "farm" | "courts" | "mcam" | "dchair" | "wreath" | "blanket" | "paddle" | "wands" | "duffel" | "towline" | "boatside" | "breaker" | "shipside" | "binocs" | "flecks" | "destroyer" | "shells";
export type FgKind = TyKind | LnKind;
const TY = new Set<string>(["b47", "b47bay", "b47dmg", "b47gear", "b47x", "elights", "b47dx", "wingout", "omask", "debris", "scrap", "oats", "f86", "mk15", "chute", "launch", "skiff", "sonar", "detector", "geiger", "shovel", "jar", "medal", "board", "splash", "ring", "sparks", "smoke", "pen", "inkwell", "boatwake", "odesk", "flag", "typer", "depth", "plaque", "adfly", "adstop", "adpark", "adrun", "adbent", "carrier", "raft", "elevator", "farm", "courts", "mcam", "dchair", "wreath", "blanket", "paddle", "wands", "duffel", "towline", "boatside", "breaker", "shipside", "binocs", "flecks", "destroyer", "shells"]);

const soft = (key: string, inner: string, outer: string) => ctex(key, 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** a foam ring: a soft broken white band (noise breaks, never dashes round the angle) */
const ringTex = () => ctex("tyFoamRing", 256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const dx = (x - 128) / 128, dy = (y - 128) / 128, d = Math.hypot(dx, dy), band = Math.exp(-Math.pow((d - 0.72) / 0.1, 2)), n = 0.6 + 0.4 * Math.sin(x * 0.21 + Math.sin(y * 0.13) * 3) * Math.sin(y * 0.17 + x * 0.05);
    const a = Math.max(0, Math.min(1, band * n * 1.3 + (d < 0.7 ? 0.15 * Math.exp(-d * 2) : 0))); const i = (y * 256 + x) * 4; img.data[i] = 245; img.data[i + 1] = 248; img.data[i + 2] = 250; img.data[i + 3] = a * 255; }
  void r; g.putImageData(img, 0, 0); });

/** loose foam: many small soft flecks, never a solid disc or a drawn line. ring = a broken band round a wreath; else a short drifting streak */
const fleckTex = (ring: boolean) => ctex(ring ? "tyFleckRing" : "tyFleckStreak", 512, 512, (g) => { g.clearRect(0, 0, 512, 512); let r = ring ? 41 : 97; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let i = 0; i < (ring ? 900 : 260); i++) { const a = rnd() * Math.PI * 2, u = rnd() - 0.5;
    const x = ring ? 256 + Math.cos(a) * (190 + u * u * u * 440 + 10 * Math.sin(a * 5)) : 256 + Math.cos(a) * rnd() * 230, y = ring ? 256 + Math.sin(a) * (190 + u * u * u * 440 + 10 * Math.sin(a * 5)) : 256 + Math.sin(a) * rnd() * 60 + 24 * Math.sin(x * 0.03);
    const rad = 3 + rnd() * (ring ? 9 : 11); g.fillStyle = `rgba(246,250,252,${0.35 + 0.5 * rnd()})`; g.beginPath(); g.ellipse(x, y, rad * 1.5, rad, rnd() * 3, 0, 7); g.fill(); } });

/** a 48-star-ish U.S. flag: 13 stripes, a blue canton with rows of white stars (drawn small; no lettering) */
const flagTex = () => ctex("tyFlag", 260, 160, (g) => { for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f2ea" : "#b8283a"; g.fillRect(0, (k * 160) / 13, 260, 160 / 13 + 1); }
  g.fillStyle = "#26356a"; g.fillRect(0, 0, 108, 86); g.fillStyle = "#f4f2ea"; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(10 + c * 17 + (r % 2) * 8, 10 + r * 16, 3.2, 0, 7); g.fill(); } });

export const buildProp = (kind: FgKind, w0 = 0): THREE.Group => {
  if (!TY.has(kind)) return lnProp(kind as LnKind, w0);
  const g = new THREE.Group(), b = new Batch(), dk = M("tyPrDk", "#2e3034"), mid = M("tyPrMid", "#6a6e74");
  if (kind === "b47" || kind === "b47bay" || kind === "b47dmg" || kind === "b47gear") { const p = buildB47(); p.pose({ bay: kind === "b47bay" ? 1 : 0, damaged: kind === "b47dmg" || kind === "b47bay", gear: kind === "b47gear", bomb: kind === "b47bay" && w0 >= 0, drop: kind === "b47bay" ? Math.max(0, w0) : 0 }); g.add(p.group); (g as unknown as { b47: typeof p }).b47 = p; return g; }
  if (kind === "b47x") { const p = buildB47(true); p.pose({ bay: 0, bomb: true, show: true }); g.add(p.group); (g as unknown as { b47: typeof p }).b47 = p; return g; }
  if (kind === "b47dx") { const p = buildB47(true, true); p.pose({ bay: 0, bomb: true, show: true, damaged: true }); p.bomb.scale.setScalar(2.0); g.add(p.group); (g as unknown as { b47: typeof p }).b47 = p; return g; }
  if (kind === "wingout") { g.add(buildWingOut()); return g; }
  if (kind === "omask") { g.add(buildMask()); return g; }
  if (kind === "debris") { // torn metal flying off a wing: ragged grey panels (thin triangles and slivers, never boxes), the largest 1.2 m
    const mm = M("tyDebris", "#c4c8ce", { side: THREE.DoubleSide }), dm = M("tyDebrisD", "#6a6e76", { side: THREE.DoubleSide });
    const pts: [number, number, number, number, number, number, number, number, number][] = [[0.3, 0.2, 0, 1.2, 0.3, 0.4], [-0.7, -0.5, 0.3, 0.8, 0.9, 0.2], [0.9, -0.7, -0.4, 0.6, 0.5, 0.8], [-1.2, 0.5, -0.2, 0.7, 0.2, 0.9], [1.6, 0.4, 0.5, 0.45, 0.7, 0.3], [-0.2, -1.1, 0.2, 0.55, 0.3, 0.6], [2.0, -0.2, -0.3, 0.4, 0.6, 0.9], [-1.9, -0.3, 0.4, 0.5, 0.5, 0.4]]
      .map((a) => [...a, 0, 0, 0] as [number, number, number, number, number, number, number, number, number]);
    pts.forEach(([x, y, z, sz, r1, r2], i) => { const t = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(sz, sz * 0.15), new THREE.Vector2(sz * 0.35, sz * 0.8)]); const m = new THREE.Mesh(new THREE.ShapeGeometry(t), i % 3 ? mm : dm);
      m.position.set(x, y, z); m.rotation.set(r1 * 3, r2 * 3, i); g.add(m); });
    return g; }
  if (kind === "scrap") { // one torn piece of skin or spar (w = its shape, 1-9): an irregular, bent, many-cornered sliver about 1 m long, never a clean triangle
    let r = 31 + 17 * (w0 || 1); const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const n = 6 + Math.floor(rnd() * 3), len = 0.7 + rnd() * 0.5, wid = 0.16 + rnd() * 0.22, ptsA: THREE.Vector2[] = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.5, rad = 0.55 + rnd() * 0.6; ptsA.push(new THREE.Vector2(Math.cos(a) * rad * len * 0.5, Math.sin(a) * rad * wid)); }
    const sh = new THREE.Shape(ptsA), geo = new THREE.ShapeGeometry(sh), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, (pos.getX(i) * 0.32) * (rnd() > 0.5 ? 1 : 0.6) + (rnd() - 0.5) * 0.05); // bent along its length, a little crumpled
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, M(w0 % 3 === 0 ? "tyScrapD" : "tyScrap", w0 % 3 === 0 ? "#7c808a" : "#c8ccd2", { side: THREE.DoubleSide })));
    return g; }
  if (kind === "oats") { // a patch of sea oats on the dune (w = width, default 9 m): clumps of tall blades, taller than wide, sunk in the sand
    const W = w0 || 9, gm = M("tyOatsP", "#8e9a58", { side: THREE.DoubleSide }), gm2 = M("tyOatsP2", "#b4ae68", { side: THREE.DoubleSide }); let r = 7;
    const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    for (let k = 0; k < 16; k++) { const cx = (rnd() - 0.5) * W, cz = (rnd() - 0.5) * W * 0.4;
      for (let j = 0; j < 7; j++) { const h = 0.7 + rnd() * 0.7, a = rnd() * 6.28, lean = (rnd() - 0.5) * 0.5, c = new THREE.ConeGeometry(0.035 + rnd() * 0.03, h, 4); c.translate(0, h / 2, 0); c.rotateZ(lean); c.rotateY(a); c.translate(cx + (rnd() - 0.5) * 0.4, 0, cz + (rnd() - 0.5) * 0.4); b.add(c, j % 2 ? gm : gm2); } }
    b.build(g, true); return g; }
  if (kind === "elights") { // a row of runway edge lights along +z from the origin (w = the row's length, 9 m apart): low posts with glowing heads
    const hd = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.7, 1.5) }), L = w0 || 90;
    for (let z = 0; z <= L; z += 9) { b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 6).translate(0, 0.35, z), dk); b.add(new THREE.SphereGeometry(0.3, 12, 8).translate(0, 0.85, z), hd); }
    b.build(g, true); g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "f86") { g.add(buildF86().group); return g; }
  if (kind === "mk15") { g.add(buildMk15()); return g; }
  if (kind === "chute") { g.add(buildChute()); return g; }
  if (kind === "launch") { g.add(buildLaunch()); return g; }
  if (kind === "skiff") { g.add(buildSkiff()); return g; }
  if (kind === "sonar") { // a hand-held sonar: a long pole (origin at its top end, held), a drum-shaped head at its foot (local -y), 3 m
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 8).translate(0, -1.5, 0), M("tyPole", "#c8b88a"));
    b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 14).translate(0, -3.05, 0), M("tySonar", "#e0c040"));
    b.add(new THREE.BoxGeometry(0.3, 0.05, 0.05).translate(0, 0.0, 0), M("tyPoleT", "#8a7a52"));  // a T grip across the top
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8).translate(0, -0.15, 0), M("tyPoleG", "#2e2e32")); }  // a rubber hand grip below it
  if (kind === "detector") { // a radiation detector: a yellow box with a dial on its face and a handle (origin at the handle)
    b.add(new THREE.BoxGeometry(0.34, 0.2, 0.16).translate(0, -0.14, 0), M("tyDet", "#e8c02a")); b.add(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI).translate(0, -0.04, 0), dk);
    b.add(new THREE.PlaneGeometry(0.15, 0.15).translate(0, -0.14, -0.081).rotateY(0), lam("tyDial", () => ({ map: dialTex(), emissive: new THREE.Color("#2a2a26") }))); }
  if (kind === "geiger") { // a Geiger counter shown the way a viewer knows it (facing +z, +x to its right; origin at the top of the carry handle): a yellow meter box with a big dial and two knobs, and a probe on a cord. The probe's grip is held w0 m to the LEFT of the box (default 0.7), 0.1 m above the origin; the cord sags from the box's left port up to the top of the grip, the probe head hangs under the grip
    const W = w0 || 0.7, px = -W, py = 0.1, yel = M("tyDet", "#e8c02a"), blk = M("tyGeigerK", "#26282c"), sil = M("tyGeigerS", "#b8bcc2");
    b.add(new THREE.BoxGeometry(0.34, 0.22, 0.14).translate(0, -0.15, 0), yel); b.add(new THREE.TorusGeometry(0.085, 0.018, 6, 12, Math.PI).translate(0, -0.04, 0), dk);
    b.add(new THREE.BoxGeometry(0.34, 0.028, 0.15).translate(0, -0.246, 0), blk);                                   // a dark base strip
    for (const kx of [0.095, 0.145]) b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10).rotateX(Math.PI / 2).translate(kx, -0.2, 0.085), blk); // two knobs on the front
    b.add(new THREE.PlaneGeometry(0.19, 0.19).translate(-0.04, -0.125, 0.0715), lam("tyDial", () => ({ map: dialTex(), emissive: new THREE.Color("#2a2a26") })));
    b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 10).rotateZ(Math.PI / 2).translate(-0.19, -0.14, 0), blk);   // the cable port on its left side
    const cord = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, -0.14, 0.02), new THREE.Vector3(-0.27, -0.34, 0.06), new THREE.Vector3(px * 0.55, -0.4, 0.08), new THREE.Vector3(px * 0.9, -0.12, 0.05), new THREE.Vector3(px, py + 0.12, 0.01)]);
    b.add(new THREE.TubeGeometry(cord, 30, 0.011, 6), blk);
    b.add(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 10).translate(px, py, 0), blk);                           // the probe's grip, in the hand
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10).translate(px, py - 0.13, 0), sil);                      // its collar
    b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 14).translate(px, py - 0.2, 0), yel);                         // the probe head hanging below
    b.add(new THREE.TorusGeometry(0.07, 0.012, 6, 14).rotateX(Math.PI / 2).translate(px, py - 0.245, 0), sil); }
  if (kind === "shovel") { // a long-handled digging shovel standing blade-down in the sand (origin where the blade enters the sand; handle 1.15 m up to a D grip, facing +z), with a small heap of dug sand beside it
    const wd = M("tyShovW", "#a0764a"), st = M("tyShovS", "#8c9298", { side: THREE.DoubleSide });
    b.add(new THREE.CylinderGeometry(0.022, 0.022, 1.1, 8).translate(0, 0.62, 0), wd);
    b.add(new THREE.BoxGeometry(0.17, 0.03, 0.03).translate(0, 1.2, 0), wd); for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.03, 0.12, 0.03).translate(s * 0.075, 1.15, 0), wd);
    const bl = new THREE.Shape([new THREE.Vector2(-0.1, 0.0), new THREE.Vector2(0.1, 0.0), new THREE.Vector2(0.11, 0.26), new THREE.Vector2(0.0, 0.32), new THREE.Vector2(-0.11, 0.26)]);
    b.add(new THREE.ShapeGeometry(bl).translate(0, 0.05, 0.0), st); b.add(new THREE.BoxGeometry(0.05, 0.1, 0.045).translate(0, 0.37, 0), st);
    const mound = new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2); mound.scale(1, 0.62, 0.8); mound.translate(0.62, 0, -0.1); b.add(mound, M("tyShovMound", "#6a5632")); }
  if (kind === "jar") { // a sample jar of grey sand from the bottom (origin at its foot)
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 16).translate(0, 0.08, 0), lam("tyJarM", () => ({ map: jarTex() }))); b.add(new THREE.CylinderGeometry(0.064, 0.064, 0.03, 16).translate(0, 0.175, 0), M("tyLid", "#d8d4c8")); }
  if (kind === "medal") { // the Distinguished Flying Cross: a bronze cross on a blue-white-red striped ribbon (origin at the ribbon's top)
    const rib = ctex("tyRibbon", 64, 64, (c) => { c.fillStyle = "#1e3a8a"; c.fillRect(0, 0, 64, 64); c.fillStyle = "#f4f2ea"; c.fillRect(22, 0, 20, 64); c.fillStyle = "#c8282a"; c.fillRect(28, 0, 8, 64); });
    b.add(new THREE.PlaneGeometry(0.05, 0.06).translate(0, -0.03, 0), lam("tyRib", () => ({ map: rib })));
    const cr = new THREE.Shape(); const s = 0.032, t = 0.011; cr.moveTo(-t, s); cr.lineTo(t, s); cr.lineTo(t, t); cr.lineTo(s, t); cr.lineTo(s, -t); cr.lineTo(t, -t); cr.lineTo(t, -s); cr.lineTo(-t, -s); cr.lineTo(-t, -t); cr.lineTo(-s, -t); cr.lineTo(-s, t); cr.lineTo(-t, t);
    b.add(new THREE.ShapeGeometry(cr).translate(0, -0.095, -0.002), M("tyBronze", "#c89a40", { emissive: new THREE.Color("#3a2a0a") })); }
  if (kind === "board") { // a board on a wooden easel: 1.6 x 1.0 m picture, its middle 1.55 m up (origin on the floor)
    b.add(new THREE.PlaneGeometry(1.6, 1.0).translate(0, 1.55, 0).rotateY(Math.PI), lam("tyBoardM", () => ({ map: boardTex(), emissive: new THREE.Color("#2a2a28") })));
    b.add(new THREE.BoxGeometry(1.66, 1.06, 0.03).translate(0, 1.55, 0.02), M("tyEaselB", "#4a3424"));
    for (const s of [-1, 1]) { const l = new THREE.BoxGeometry(0.05, 2.1, 0.05); l.rotateZ(s * 0.08); l.translate(s * 0.6, 1.05, 0.05); b.add(l, M("tyEasel", "#6a4a2e")); }
    { const l = new THREE.BoxGeometry(0.05, 2.0, 0.05); l.rotateX(-0.3); l.translate(0, 1.0, 0.36); b.add(l, M("tyEasel", "#6a4a2e")); }
    b.add(new THREE.BoxGeometry(1.4, 0.05, 0.1).translate(0, 1.03, -0.03), M("tyEasel", "#6a4a2e")); }
  if (kind === "odesk") { // an office kneehole desk (w wide, 0.72 deep, front toward -z): a top with a lip, a drawer pedestal at each end, an open kneehole with a back panel, a blotter, two papers and a telephone on top
    const W = w0 || 1.6, top = M("tyDeskT", "#8a5a34"), ped = M("tyDeskP", "#6a4428"), drw = M("tyDeskD", "#7a4e2e"), hd = M("tyDeskH", "#d8b04a"), back = M("tyDeskB", "#4a3018"), pap = M("tyDeskPap", "#ece4cc");
    b.add(new THREE.BoxGeometry(W + 0.08, 0.05, 0.78).translate(0, 0.745, 0), top);
    for (const s of [-1, 1]) { const cx = s * (W / 2 - 0.22);
      b.add(new THREE.BoxGeometry(0.44, 0.72, 0.66).translate(cx, 0.36, 0.02), ped);
      for (let k = 0; k < 3; k++) { b.add(new THREE.BoxGeometry(0.38, 0.2, 0.03).translate(cx, 0.12 + k * 0.23, -0.325), drw); b.add(new THREE.BoxGeometry(0.12, 0.025, 0.03).translate(cx, 0.15 + k * 0.23, -0.355), hd); } }
    b.add(new THREE.BoxGeometry(W - 0.88, 0.5, 0.03).translate(0, 0.46, 0.3), back);
    b.add(new THREE.BoxGeometry(W - 0.88, 0.04, 0.5).translate(0, 0.2, 0.06), ped);  // a footrest board in the kneehole
    b.add(new THREE.BoxGeometry(0.5, 0.008, 0.36).translate(0, 0.774, -0.06), M("tyBlot", "#2e3a2a"));
    b.add(new THREE.BoxGeometry(0.22, 0.004, 0.28).rotateY(0.15).translate(-W / 4, 0.78, -0.12), pap); b.add(new THREE.BoxGeometry(0.22, 0.004, 0.28).rotateY(-0.2).translate(W / 4, 0.78, -0.1), pap);
    { const px = W / 2 - 0.3, pc = M("tyPhone", "#4a5058"), pd = M("tyPhoneD", "#e8e4d4");   // a desk telephone: a squat base, a dial, a handset across the top
      b.add(new THREE.BoxGeometry(0.22, 0.06, 0.18).translate(px, 0.805, 0.14), pc);
      b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 14).translate(px, 0.838, 0.14), pd);
      b.add(new THREE.BoxGeometry(0.2, 0.03, 0.045).translate(px, 0.865, 0.14), pc);
      for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.035, 10, 8).translate(px + s * 0.1, 0.855, 0.14), pc); } }
  if (kind === "flag") { // an indoor flag on a staff (origin on the floor): a gold finial, a weighted base, the flag hanging from the staff toward local +x, facing -z
    const pole = M("tyStaff", "#6a4428"), gold = M("tyStaffG", "#d8b04a");
    b.add(new THREE.CylinderGeometry(0.022, 0.022, 2.5, 8).translate(0, 1.25, 0), pole); b.add(new THREE.CylinderGeometry(0.16, 0.19, 0.06, 14).translate(0, 0.03, 0), M("tyStaffB", "#2e2e32"));
    b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(0, 2.54, 0), gold);
    const dir = w0 < 0 ? -1 : 1;
    b.add(new THREE.BoxGeometry(0.64, 0.022, 0.022).translate(0.32 * dir, 2.36, 0), pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4, 8, 3), lam("tyFlagM", () => ({ map: flagTex(), side: THREE.DoubleSide })));
    const pa = fl.geometry.attributes.position as THREE.BufferAttribute; for (let k = 0; k < pa.count; k++) pa.setZ(k, 0.025 * Math.sin((pa.getX(k) + 0.31) * 8));
    fl.geometry.scale(dir, 1, 1); fl.position.set(0.32 * dir, 2.16, 0); g.add(fl); b.build(g, true); return g; }
  if (kind === "depth") { // a depth bracket hung from the sea-floor line (origin on that line, w = feet shown, default 15): a post going down with a tick every foot, longer at 5 / 10 / 15, the 5-15 ft stretch in orange beside it, cream end bars at 5 and 15 ft, facing -z
    const FT = 0.3048, N = Math.round(w0 || 15), post = M("tyDpPost", "#2a2622"), cream = M("tyDpCream", "#f2ecd8"), org = M("tyDpOrg", "#e8742a");
    b.add(new THREE.BoxGeometry(0.1, N * FT, 0.06).translate(0, -N * FT / 2, 0), post);
    b.add(new THREE.BoxGeometry(0.22, (N - 5) * FT, 0.07).translate(0.16, -(5 + N) * FT / 2, -0.01), org);
    b.add(new THREE.BoxGeometry(0.5, 0.07, 0.07).translate(0, 0, -0.01), cream);                        // the sea-floor mark: a bar level with the floor line
    for (let k = 1; k <= N; k++) { const long = k % 5 === 0; b.add(new THREE.BoxGeometry(long ? 0.78 : 0.3, long ? 0.075 : 0.045, 0.07).translate(long ? 0 : -0.1, -k * FT, -0.02), long ? cream : cream); } }
  if (kind === "plaque") { // a brass wall plaque with the word PENTAGON (w wide, 4:1, middle at the origin) in a dark wood frame, facing -z
    const W = w0 || 2, hh = W / 4; b.add(new THREE.BoxGeometry(W + 0.1, hh + 0.1, 0.03).translate(0, 0, 0.02), M("tyPlaqF", "#4a3424"));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, hh), lam("tyPlaqueM", () => ({ map: plaqueTex("PENTAGON"), emissive: new THREE.Color("#201808") }))); pl.rotation.y = Math.PI; pl.position.z = 0.002; g.add(pl); b.build(g, true); return g; }
  if (kind === "typer") { // a typing table (1.0 x 0.64) with a manual typewriter: keyboard toward local -z, carriage and platen toward +z; the table top is 0.74 high
    const tb = M("tyTypT", "#7a5030"), lg = M("tyTypL", "#3a2616"), body = M("tyTyper", "#3e4a48"), key = M("tyTyperK", "#d8d4c0"), met = M("tyTyperM", "#a8acb0");
    b.add(new THREE.BoxGeometry(1.0, 0.04, 0.64).translate(0, 0.72, 0), tb);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(new THREE.BoxGeometry(0.05, 0.7, 0.05).translate(sx * 0.45, 0.35, sz * 0.27), lg);
    b.add(new THREE.BoxGeometry(0.46, 0.1, 0.38).translate(0, 0.79, 0.02), body);                                   // the machine's base
    const slope = new THREE.BoxGeometry(0.44, 0.04, 0.2); slope.rotateX(-0.45); slope.translate(0, 0.87, -0.1); b.add(slope, body);   // the sloped key bank
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const kg = new THREE.CylinderGeometry(0.016, 0.016, 0.014, 8); kg.translate(-0.17 + k * 0.042, 0.895 - r * 0.02, -0.04 - r * 0.045 + (r * 0.0)); b.add(kg, key); }
    b.add(new THREE.BoxGeometry(0.46, 0.16, 0.16).translate(0, 0.9, 0.14), body);                                   // the back housing
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 10).rotateZ(Math.PI / 2).translate(0, 1.0, 0.1), M("tyPlat", "#1e1e22")); // the platen
    for (const sx of [-1, 1]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 10).rotateZ(Math.PI / 2).translate(sx * 0.29, 1.0, 0.1), met);
    b.add(new THREE.BoxGeometry(0.5, 0.02, 0.05).translate(0, 1.06, 0.05), met);                                    // the paper bail
    for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(0.01, 0.1, 0.02).translate(-0.15 + k * 0.15, 0.97, 0.15), met); }
  if (kind === "splash" || kind === "ring" || kind === "boatwake") { // foam on the water: a broken ring (w = radius), laid flat
    const r = w0 || (kind === "splash" ? 3 : 2.2); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, opacity: kind === "boatwake" ? 0.7 : 0.9 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.06; if (kind === "boatwake") m.scale.set(0.55, 1.6, 1); g.add(m);
    if (kind === "splash") { // a thrown-up collar of water: a soft white column, wider at its foot
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.55, r * 1.2, 20, 1, true), new THREE.MeshBasicMaterial({ map: soft("tySplashC", "rgba(240,246,250,0.75)", "rgba(240,246,250,0.1)"), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      c.position.y = r * 0.6; g.add(c); }
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "sparks") { // a short burst of yellow-white sparks where two metal skins touch (no flame, no fire ball)
    const tex = soft("tySpark", "rgba(255,250,210,1)", "rgba(255,190,80,0)");
    for (let k = 0; k < 9; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.08), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(2.4, 2.0, 1.2) })); const a = k * 0.7; s.position.set(Math.cos(a) * 0.4, Math.sin(a * 1.3) * 0.3, Math.sin(a) * 0.4); s.rotation.set(0, a, a * 0.6); g.add(s); }
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "smoke") { // a smoke trail behind a damaged engine (w = length): a run of overlapping dark grey puffs, thin at the engine and
    // widening and breaking up back along local -z, so it reads as one plume of smoke (never a row of separate dots)
    const tex = soft("tySmoke", "rgba(150,154,166,0.95)", "rgba(150,154,166,0)"), L = w0 || 20, N = Math.round(1.5 * (w0 || 20)); let r = 11; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647 - 0.5; };
    for (let k = 0; k < N; k++) { const u = k / (N - 1), s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.95 - 0.6 * u })); s.position.set(rnd() * u * 1.6, u * 0.6 + rnd() * u * 1.4, -u * L); s.scale.setScalar(1.5 + u * 4.2 + rnd() * 0.9); (s as unknown as { bill: boolean }).bill = true; g.add(s); }
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "pen") { // a pen lying flat along local x (origin on the desk; w scales its 0.14 m): a dark barrel and a brass cap
    const L = 0.14 * (w0 || 1); b.add(new THREE.CylinderGeometry(0.009, 0.007, L, 8).rotateZ(Math.PI / 2).translate(0, 0.009, 0), dk); b.add(new THREE.CylinderGeometry(0.0105, 0.0105, L * 0.3, 8).rotateZ(Math.PI / 2).translate(L * 0.36, 0.009, 0), M("tyPenG", "#d8b04a")); }
  if (kind === "inkwell") { // a desk inkwell (origin on the desk): a squat blue glass pot with a short neck, a brass lid and a pen standing in it
    b.add(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 14).translate(0, 0.025, 0), M("tyInkG", "#243a78")); b.add(new THREE.CylinderGeometry(0.022, 0.03, 0.02, 12).translate(0, 0.06, 0), M("tyInkN", "#1a2a5a"));
    b.add(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 12).translate(0, 0.075, 0), M("tyPenG", "#d8b04a")); b.add(new THREE.CylinderGeometry(0.006, 0.004, 0.2, 8).rotateZ(0.25).translate(0.02, 0.15, 0), dk); }

  // ---- the anderson Short ----
  if (kind === "adfly" || kind === "adstop" || kind === "adpark" || kind === "adrun") { const a = buildSkyraider(kind === "adfly" || kind === "adrun" ? "spin" : "stop", kind === "adpark" || kind === "adrun"); g.add(a.group); (g as unknown as { ad: typeof a }).ad = a; return g; }
  if (kind === "adbent") { const a = buildSkyraider("bent"); g.add(a.group); return g; }
  if (kind === "carrier") { g.add(buildCarrier()); return g; }
  if (kind === "raft") { g.add(buildRaft()); return g; }
  if (kind === "duffel") { // a soldier's canvas duffel lying on the ground: a soft tan barrel with rounded dark-capped ends, two webbing bands, a flat carry strap on top
    const can = M("adDuffel", "#b89c6a"), dark = M("adDuffelD", "#5e4a30"), R = 0.15, L = 0.4;
    b.add(new THREE.CylinderGeometry(R, R, L, 24).rotateZ(Math.PI / 2).translate(0, R, 0), can);
    for (const sx of [-1, 1]) { b.add(new THREE.SphereGeometry(R, 24, 12).scale(0.45, 1, 1).translate(sx * L / 2, R, 0), can);
      b.add(new THREE.TorusGeometry(R + 0.004, 0.016, 8, 24).rotateY(Math.PI / 2).translate(sx * 0.11, R, 0), dark);
      b.add(new THREE.CircleGeometry(0.05, 16).rotateY(sx * Math.PI / 2).translate(sx * (L / 2 + R * 0.45 + 0.002), R, 0), dark); }
    b.add(new THREE.TorusGeometry(0.11, 0.016, 8, 24, Math.PI).scale(1, 0.75, 1).translate(0, 2 * R - 0.008, 0), dark); }
  if (kind === "elevator") { // a prairie grain elevator: a tall pale timber house with a gabled head house on top, a lean-to at its foot
    const wall = M("adElev", "#c8c0ae"), roof = M("adElevR", "#6a6a6e"), trim = M("adElevT", "#8a3a2e");
    b.add(new THREE.BoxGeometry(7, 20, 7).translate(0, 10, 0), wall); b.add(new THREE.BoxGeometry(4, 5, 4).translate(0, 22.5, 0), wall);
    const gab = (w: number, d: number, y: number) => { const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, w * 0.45)]); const ge = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); ge.translate(0, y, -d / 2 - 0.3); return ge; };
    b.add(gab(4, 4, 25), roof); b.add(new THREE.BoxGeometry(7.2, 0.5, 7.2).translate(0, 20.1, 0), trim);
    b.add(new THREE.BoxGeometry(5, 5, 6).translate(-6, 2.5, 0), wall); b.add(gab(5, 6, 5).rotateY(0).translate(-6, 0, 0), roof);
    b.add(new THREE.BoxGeometry(2.4, 3.2, 0.1).translate(0, 1.6, -3.55), M("adElevD", "#6e5a44")); }
  if (kind === "farm") { // a small white prairie farmhouse: walls, a pitched dark roof, a porch, windows with sashes (w = 1 lights the windows at dusk)
    const wall = M("adFarm", "#ece6d8"), roof = M("adFarmR", "#4a4440"), win = w0 === 1 ? new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.9) }) : M("adFarmW", "#6e8aa2");
    b.add(new THREE.BoxGeometry(8, 4.6, 6).translate(0, 2.3, 0), wall);
    { const sh = new THREE.Shape([new THREE.Vector2(-4.4, 0), new THREE.Vector2(4.4, 0), new THREE.Vector2(0, 3.0)]); const ge = new THREE.ExtrudeGeometry(sh, { depth: 6.8, bevelEnabled: false }); ge.translate(0, 4.6, -3.4); b.add(ge, roof); }
    for (const x of [-2.4, 2.4]) { b.add(new THREE.BoxGeometry(1.1, 1.5, 0.08).translate(x, 2.6, -3.03), win); b.add(new THREE.BoxGeometry(1.25, 0.1, 0.1).translate(x, 2.6, -3.06), M("adSash", "#f8f6f0")); b.add(new THREE.BoxGeometry(0.1, 1.6, 0.1).translate(x, 2.6, -3.06), M("adSash", "#f8f6f0")); }
    b.add(new THREE.BoxGeometry(1.0, 2.2, 0.08).translate(0, 1.1, -3.03), M("adDoor", "#7a4a2e")); b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(0.35, 1.05, -3.1), M("adKnob", "#d8b04a"));
    b.add(new THREE.BoxGeometry(8.4, 0.2, 2.2).translate(0, 0.3, -4.1), M("adPorch", "#a89a80")); b.add(new THREE.BoxGeometry(8.6, 0.15, 2.4).translate(0, 2.9, -4.2), roof);
    for (const x of [-4.0, -1.2, 1.2, 4.0]) b.add(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8).translate(x, 1.6, -5.1), wall); }
  if (kind === "courts") { // the Courts of the Missing: a long pale marble wall (w = its length) of panels carved with rows of names (fine grey lines,
    // too small to read), a darker granite base and coping, a lawn strip in front
    const L = w0 || 14, tex = ctex("adCourts", 1024, 256, (c) => { c.fillStyle = "#ece8e0"; c.fillRect(0, 0, 1024, 256); for (let k = 0; k <= 8; k++) { c.fillStyle = "#c8c2b8"; c.fillRect(k * 128, 0, 3, 256); }
      let r = 5; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
      for (let k = 0; k < 8; k++) for (let y = 20; y < 240; y += 9) { const x0 = k * 128 + 12, w = 60 + rnd() * 44; c.fillStyle = "rgba(90,86,80,0.55)"; c.fillRect(x0, y, w, 3); } });
    b.add(new THREE.BoxGeometry(L, 3.2, 0.5).translate(0, 1.6 + 0.4, 0), lam("adCourtsM", () => ({ map: tex, emissive: new THREE.Color("#3a3834") })));
    b.add(new THREE.BoxGeometry(L + 0.4, 0.4, 0.8).translate(0, 0.2, 0), M("adGranite", "#6e6a66")); b.add(new THREE.BoxGeometry(L + 0.4, 0.3, 0.8).translate(0, 3.75, 0), M("adGranite", "#6e6a66")); }
  if (kind === "mcam") { // a 1950s studio movie camera on a wooden tripod: a dark box body, two round film magazines on top, a lens toward local -z
    const blk = M("adCamB", "#26262a"), wood = M("adTripod", "#8a6a44");
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5, leg = new THREE.CylinderGeometry(0.03, 0.03, 1.45, 6); leg.translate(0, -0.72, 0); leg.rotateX(0.32); leg.rotateY(a); leg.translate(0, 1.38, 0); b.add(leg, wood); }
    b.add(new THREE.BoxGeometry(0.34, 0.32, 0.5).translate(0, 1.56, 0), blk);
    for (const z of [0.12, -0.18]) b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 18).rotateZ(Math.PI / 2).translate(0, 1.86, z), blk);
    b.add(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 14).rotateX(Math.PI / 2).translate(0, 1.56, -0.34), M("adLens", "#3a3a40")); b.add(new THREE.CircleGeometry(0.06, 14).rotateY(Math.PI).translate(0, 1.56, -0.445), M("adGlassL", "#6a8aa8")); }
  if (kind === "dchair") { // a director's chair: a dark wooden X frame, canvas seat and back (plain, no lettering)
    const wood = M("adDCw", "#4a3424"), cv = M("adDCc", "#2e3a5a", { side: THREE.DoubleSide });
    for (const x of [-0.26, 0.26]) { b.add(new THREE.BoxGeometry(0.04, 0.95, 0.04).translate(x, 0.47, 0.22).rotateX(0), wood); b.add(new THREE.BoxGeometry(0.04, 1.05, 0.04).translate(x, 0.52, -0.2), wood); b.add(new THREE.BoxGeometry(0.04, 0.04, 0.46).translate(x, 0.66, 0), wood); }
    b.add(new THREE.PlaneGeometry(0.52, 0.4).rotateX(-Math.PI / 2).translate(0, 0.46, 0), cv); b.add(new THREE.PlaneGeometry(0.52, 0.24).translate(0, 0.9, 0.21), cv); }
  if (kind === "wreath") { // a floating laurel wreath: a ring of many pointed leaves in three greens, a small dark ribbon bow at the near side, a thin broken ring of foam round it on the water
    const greens = [M("adLeafA", "#3f7a3a", { side: THREE.DoubleSide }), M("adLeafB", "#5a9446", { side: THREE.DoubleSide }), M("adLeafC", "#2c5c30", { side: THREE.DoubleSide })];
    { const core = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 8, 40).rotateX(Math.PI / 2).translate(0, 0.09, 0), greens[2]); core.layers.set(NOINK); g.add(core); }
    let r = 13; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    for (let k = 0; k < 132; k++) { const a = (k / 132) * Math.PI * 2, row = k % 3, rad = 0.58 + (row - 1) * 0.105 + (rnd() - 0.5) * 0.04;
      const leaf = new THREE.SphereGeometry(1, 8, 6); leaf.scale(0.042, 0.022, 0.115); leaf.rotateX(-0.25 - rnd() * 0.25); leaf.rotateY((row - 1) * 0.6 + (rnd() - 0.5) * 0.3);
      leaf.rotateY(Math.PI / 2 - a + Math.PI / 2); leaf.translate(Math.cos(a) * rad, 0.14 + (row === 1 ? 0.07 : 0) + rnd() * 0.03, Math.sin(a) * rad); b.add(leaf, greens[(k + row) % 3]); }
    const rib = M("adRibbon", "#2a3a6a", { side: THREE.DoubleSide });   // the bow sits at local -z (the near side)
    for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(1, 10, 8).scale(0.13, 0.04, 0.065).rotateY(s * 0.35).translate(s * 0.12, 0.27, -0.66), rib);
      b.add(new THREE.BoxGeometry(0.07, 0.02, 0.34).rotateY(s * -0.45).rotateX(-0.2).translate(s * 0.11, 0.19, -0.83), rib); }
    b.add(new THREE.SphereGeometry(0.055, 10, 8).translate(0, 0.28, -0.66), rib);
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: fleckTex(true), transparent: true, depthWrite: false }));
    foam.rotation.x = -Math.PI / 2; foam.position.y = 0.14; foam.layers.set(NOINK); g.add(foam); }
  if (kind === "flecks") { // a drifting streak of foam on open water (w = its length), laid flat along local x
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w0 || 1, w0 || 1), new THREE.MeshBasicMaterial({ map: fleckTex(false), transparent: true, depthWrite: false, opacity: 0.8 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.05; m.layers.set(NOINK); g.add(m); return g; }
  if (kind === "destroyer") { // a grey Navy destroyer about 30 m long (seen far off), bow toward local +x, origin on the waterline: a sheer hull with a raked pointed bow, two gun turrets, a bridge, two raked funnels, a mast with a yard
    const hull = M("adDdHull", "#6e7880", { side: THREE.DoubleSide }), up = M("adDdUp", "#8e979f"), dk = M("adDdDk", "#3c434a");
    const sh = new THREE.Shape([new THREE.Vector2(-15, 0), new THREE.Vector2(13, 0), new THREE.Vector2(17.5, 2.9), new THREE.Vector2(6, 2.3), new THREE.Vector2(5.5, 1.7), new THREE.Vector2(-15, 1.7)]);
    b.add(new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }).translate(0, -0.1, -1.8), hull);
    b.add(new THREE.BoxGeometry(32, 0.3, 3.7).translate(-0.5, 0.05, 0), dk);
    for (const [x, y, s] of [[9.6, 2.5, 1], [-11.5, 1.7, -1]]) { b.add(new THREE.BoxGeometry(2.2, 1.0, 2.0).translate(x, y + 0.45, 0), up); b.add(new THREE.CylinderGeometry(0.14, 0.14, 2.6, 6).rotateZ(Math.PI / 2 - s * 0.12).translate(x + s * 2.0, y + 0.75, 0), dk); }
    b.add(new THREE.BoxGeometry(3.4, 2.4, 2.8).translate(3.8, 2.8, 0), up); b.add(new THREE.BoxGeometry(2.4, 1.2, 2.4).translate(3.9, 4.6, 0), up); b.add(new THREE.BoxGeometry(2.45, 0.35, 2.45).translate(3.9, 4.75, 0), dk);
    for (const x of [-0.8, -5.4]) { b.add(new THREE.CylinderGeometry(0.75, 0.9, 3.2, 14).rotateZ(0.14).translate(x, 3.2, 0), up); b.add(new THREE.CylinderGeometry(0.78, 0.78, 0.55, 14).rotateZ(0.14).translate(x - 0.22, 4.75, 0), dk); }
    b.add(new THREE.BoxGeometry(3, 1.0, 2.6).translate(-3.1, 2.1, 0), up);
    b.add(new THREE.CylinderGeometry(0.12, 0.16, 6, 6).translate(3.2, 8, 0), dk); b.add(new THREE.BoxGeometry(0.12, 0.12, 3.2).translate(3.2, 9.4, 0), dk); b.add(new THREE.BoxGeometry(1.6, 0.1, 0.1).translate(3.2, 10.1, 0), dk); }
  if (kind === "shipside") { // the near side of a grey Navy ship seen from the water (origin on the water, front toward -z): a tall hull with a dark boot line and rivet strake, the deck (y 0.62) and a pipe rail with stanchions along the edge, one red life ring on it
    const hull = M("adBsHull", "#8a9298"), dk = M("adBsDk", "#4e565e"), pipe = M("adRail", "#e4e6e8");
    b.add(new THREE.BoxGeometry(9, 1.3, 1.6).translate(0, -0.03, 0.45), hull); b.add(new THREE.BoxGeometry(9.05, 0.14, 0.1).translate(0, 0.57, -0.36), dk);
    b.add(new THREE.BoxGeometry(9.05, 0.2, 0.06).translate(0, 0.02, -0.37), dk); b.add(new THREE.BoxGeometry(9, 0.02, 1.55).translate(0, 0.63, 0.46), M("adBsDeck", "#a89a80"));
    for (let x = -4.2; x <= 4.2; x += 0.3) b.add(new THREE.SphereGeometry(0.018, 6, 4).translate(x, 0.44, -0.355), dk);
    for (let x = -4.35; x <= 4.4; x += 0.87) b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 8).translate(x, 1.08, -0.29), pipe);
    for (const y of [1.1, 1.54]) b.add(new THREE.CylinderGeometry(0.028, 0.028, 9, 8).rotateZ(Math.PI / 2).translate(0, y, -0.29), pipe);
    b.add(new THREE.TorusGeometry(0.23, 0.065, 10, 28).translate(0.78, 1.14, -0.35), M("adRingR", "#d8422c"));
    for (let k = 0; k < 4; k++) b.add(new THREE.TorusGeometry(0.23, 0.069, 10, 6, 0.32).rotateZ(k * Math.PI / 2 + 0.62).translate(0.78, 1.14, -0.35), M("adRingW", "#f4f2ea")); }
  if (kind === "binocs") { // binoculars at the eyes, looking along local +z (origin between the two barrels): two black tubes, wider at the front, a bridge
    const blk = M("adBinoc", "#26282e"), rim = M("adBinocR", "#8a9098"), gl = M("adBinocG", "#8ab4d0");
    for (const [x, y] of [[-0.045, 0.012], [0.045, -0.035]]) { b.add(new THREE.CylinderGeometry(0.052, 0.036, 0.2, 14).rotateX(Math.PI / 2).translate(x, y, 0.03), blk);
      b.add(new THREE.CylinderGeometry(0.058, 0.058, 0.025, 14).rotateX(Math.PI / 2).translate(x, y, 0.135), rim); b.add(new THREE.CircleGeometry(0.042, 14).translate(x, y, 0.149), gl); }
    b.add(new THREE.BoxGeometry(0.07, 0.03, 0.06).translate(0, -0.01, 0), blk); }
  if (kind === "blanket") { // a wool blanket round a seated man's shoulders: two flaps from his shoulders down to the deck, closing over his chest, a red stripe near the hem (origin at his seat, facing -z)
    const wool = M("adBlanket", "#9a958a", { side: THREE.DoubleSide }), red = M("adBlanketS", "#a8382c", { side: THREE.DoubleSide });
    const poly = (pts: [number, number][], m: THREE.Material, z: number) => b.add(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, z), m);
    poly([[-0.25, 0.74], [-0.09, 0.76], [0.06, 0.45], [0.08, 0.02], [-0.5, 0.02], [-0.4, 0.45]], wool, 0);
    poly([[0.25, 0.74], [0.09, 0.76], [-0.08, 0.4], [-0.1, 0.02], [0.5, 0.02], [0.4, 0.45]], wool, -0.012);
    for (const [y, h] of [[0.12, 0.07], [0.23, 0.03]]) { poly([[-0.47, y], [0.07, y], [0.07, y + h], [-0.46, y + h]], red, -0.022); poly([[-0.09, y], [0.48, y], [0.47, y + h], [-0.09, y + h]], red, -0.024); } }
  if (kind === "towline") { // a raft's tow rope from the hand (origin) along local +z, w metres long
    b.add(new THREE.CylinderGeometry(0.022, 0.022, w0, 6).rotateX(Math.PI / 2).translate(0, 0, w0 / 2), M("adTow", "#5a4a32")); }
  if (kind === "boatside") { // the side of a grey Navy boat, seen from the water: hull to the deck (y 0.62), a dark rub rail, the deck running back, a low cabin at its far-left end
    const hull = M("adBsHull", "#8a9298"), dk = M("adBsDk", "#4e565e");
    b.add(new THREE.BoxGeometry(7.4, 1.1, 1.9).translate(0, 0.05, 0.6), hull); b.add(new THREE.BoxGeometry(7.5, 0.1, 0.1).translate(0, 0.6, -0.36), dk);
    b.add(new THREE.BoxGeometry(7.5, 0.07, 0.06).translate(0, 0.22, -0.37), dk); b.add(new THREE.BoxGeometry(7.2, 0.02, 1.8).translate(0, 0.61, 0.62), M("adBsDeck", "#a89a80"));
    b.add(new THREE.BoxGeometry(2.6, 1.5, 0.8).translate(1.1, 1.35, 1.35), M("adBsCab", "#c8ccd0")); b.add(new THREE.BoxGeometry(2.8, 0.1, 1.0).translate(1.1, 2.14, 1.35), dk);
    b.add(new THREE.BoxGeometry(0.5, 0.95, 0.04).translate(1.9, 1.1, 0.93), M("adBsDoor", "#6a747c")); b.add(new THREE.BoxGeometry(0.06, 0.06, 0.04).translate(1.73, 1.1, 0.9), dk); }
  if (kind === "shells") { // shells and pebbles strewn on the sand (w = the patch's width, default 4 m): small flattened domes, pale and grey
    const W = w0 || 4; let r = 19; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const mats = [M("tyShellA", "#f2e6d0"), M("tyShellB", "#d8b89a"), M("tyShellC", "#8a8478")];
    for (let i = 0; i < 30; i++) { const sz = 0.055 + rnd() * rnd() * 0.08, m = new THREE.Mesh(new THREE.SphereGeometry(sz, 10, 8), mats[i % 3]);
      m.scale.set(1, 0.45, 0.7 + rnd() * 0.4); m.position.set((rnd() - 0.5) * W, sz * 0.2, (rnd() - 0.5) * W * 0.7); m.rotation.y = rnd() * 3; m.layers.set(NOINK); g.add(m); }
    return g; }
  if (kind === "breaker") { // a breaking wave w metres long (along x), its curling lip toward -z: blue-green body, white foam crest, tapering to the sea at both ends
    const prof: [number, number, number][] = [[0.9, 0, 0], [0.45, 0.3, 0], [0.1, 0.55, 0], [-0.15, 0.66, 1], [-0.38, 0.6, 1], [-0.45, 0.4, 1], [-0.3, 0.36, 0], [-0.3, 0.16, 0], [-0.62, 0.07, 1], [-0.95, 0, 1]];
    const nx = 60, pos: number[] = [], col: number[] = [], idx: number[] = [], cw = new THREE.Color("#4e8288"), cf = new THREE.Color("#f4f8fa"), m = prof.length;
    for (let i = 0; i <= nx; i++) { const u = i / nx, h = Math.pow(Math.sin(u * Math.PI), 0.6) * (0.85 + 0.15 * Math.sin(u * w0 * 3.1));
      for (const [z, y, foam] of prof) { const c = foam ? cf : cw; pos.push((u - 0.5) * w0, y * h, z * (0.4 + 0.6 * h) + 0.07 * Math.sin(u * w0 * 4.3)); col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < m - 1; j++) { const p = i * m + j; idx.push(p, p + m, p + 1, p + 1, p + m, p + m + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const sea = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color("#203438") })); sea.layers.set(NOINK); g.add(sea);
    // churned foam lumps sitting on the crest and at the foot
    const fm = new THREE.MeshLambertMaterial({ color: "#f4f8fa", emissive: new THREE.Color("#5a6a70") });
    for (let i = 1; i < w0 * 7; i++) { const u = i / (w0 * 7), h = Math.pow(Math.sin(u * Math.PI), 0.6); for (const [z, y, rr] of [[-0.3, 0.6, 0.09], [-0.78, 0.04, 0.1]]) { const q = new THREE.Mesh(new THREE.SphereGeometry(rr * (0.6 + 0.6 * Math.abs(Math.sin(i * 2.7 + y))), 8, 6), fm);
      q.position.set((u - 0.5) * w0, y * h * (0.85 + 0.15 * Math.sin(u * w0 * 3.1)), z * (0.4 + 0.6 * h) + 0.06 * Math.sin(i * 1.9)); q.scale.set(1.3, 0.7, 1); q.layers.set(NOINK); g.add(q); } } }
  if (kind === "paddle") { // a short raft paddle along local x: a pale shaft and a yellow blade
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6).rotateZ(Math.PI / 2), M("adPaddleS", "#c8b48a")); b.add(new THREE.BoxGeometry(0.26, 0.02, 0.15).translate(0.62, 0, 0), M("adPaddleB", "#e8b228")); }
  if (kind === "wands") { // a deck crewman's two signal flags (the launch signal): small green flags on short sticks, held up
    for (const x of [-0.25, 0.25]) { b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6).translate(x, 0.25, 0), dk); b.add(new THREE.PlaneGeometry(0.3, 0.22).translate(x + 0.15 * Math.sign(x), 0.4, 0), M("adFlagG", "#2ea84a", { side: THREE.DoubleSide })); } }
  b.build(g, true); return g;
};
