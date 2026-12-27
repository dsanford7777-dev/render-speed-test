// Tybee foreground props and moving things, built once per use (local origin on the ground or water under its middle, front
// toward local -z), plus the lincoln props it reuses (desk, chair, rug, table). Aircraft and boats come from jets.ts.
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { buildProp as lnProp, FgKind as LnKind } from "../lincoln/props";
import { buildB47, buildF86, buildMk15, buildChute, buildWingOut, buildMask, buildLaunch, buildSkiff, buildSkyraider, buildCarrier, buildRaft, buildAirliner } from "./jets";
import { buildBreaker, buildMist } from "./sea";
import { dialTex, jarTex, boardTex, plaqueTex } from "./tpaint";

export type TyKind = "b47" | "b47bay" | "b47dmg" | "b47gear" | "b47x" | "elights" | "b47dx" | "wingout" | "omask" | "debris" | "scrap" | "oats" | "f86" | "mk15" | "chute" | "launch" | "skiff" | "sonar" | "detector" | "geiger" | "shovel" | "jar" | "medal" | "board" | "splash" | "ring" | "sparks" | "smoke" | "pen" | "inkwell" | "boatwake" | "odesk" | "flag" | "typer" | "depth" | "plaque" | "adfly" | "adstop" | "adpark" | "adrun" | "carrier" | "raft" | "elevator" | "farm" | "courts" | "mcam" | "dchair" | "wreath" | "blanket" | "paddle" | "wands" | "adbent" | "airliner" | "station" | "radio" | "pool" | "o2mask" | "lifeboat" | "rocks" | "breaker" | "spray" | "drop" | "slate" | "beach" | "spill" | "puddle" | "rpanel";
export type FgKind = TyKind | LnKind;
const TY = new Set<string>(["b47", "b47bay", "b47dmg", "b47gear", "b47x", "elights", "b47dx", "wingout", "omask", "debris", "scrap", "oats", "f86", "mk15", "chute", "launch", "skiff", "sonar", "detector", "geiger", "shovel", "jar", "medal", "board", "splash", "ring", "sparks", "smoke", "pen", "inkwell", "boatwake", "odesk", "flag", "typer", "depth", "plaque", "adfly", "adstop", "adpark", "adrun", "carrier", "raft", "elevator", "farm", "courts", "mcam", "dchair", "wreath", "blanket", "paddle", "wands", "adbent", "airliner", "station", "radio", "pool", "o2mask", "lifeboat", "rocks", "breaker", "spray", "drop", "slate", "beach", "spill", "puddle", "rpanel"]);

const soft = (key: string, inner: string, outer: string) => ctex(key, 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** a foam ring: a soft broken white band (noise breaks, never dashes round the angle) */
const ringTex = () => ctex("tyFoamRing", 256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const dx = (x - 128) / 128, dy = (y - 128) / 128, d = Math.hypot(dx, dy), band = Math.exp(-Math.pow((d - 0.72) / 0.1, 2)), n = 0.6 + 0.4 * Math.sin(x * 0.21 + Math.sin(y * 0.13) * 3) * Math.sin(y * 0.17 + x * 0.05);
    const a = Math.max(0, Math.min(1, band * n * 1.3 + (d < 0.7 ? 0.15 * Math.exp(-d * 2) : 0))); const i = (y * 256 + x) * 4; img.data[i] = 245; img.data[i + 1] = 248; img.data[i + 2] = 250; img.data[i + 3] = a * 255; }
  void r; g.putImageData(img, 0, 0); });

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
  if (kind === "adfly" || kind === "adstop" || kind === "adpark" || kind === "adrun" || kind === "adbent") { const a = buildSkyraider(kind === "adfly" || kind === "adrun" ? "spin" : kind === "adbent" ? "bent" : "stop", kind === "adpark" || kind === "adrun"); g.add(a.group); (g as unknown as { ad: typeof a }).ad = a; return g; }
  if (kind === "carrier") { g.add(buildCarrier()); return g; }
  if (kind === "raft") { g.add(buildRaft()); return g; }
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
  if (kind === "wreath") { // a floating memorial wreath: a ring of dark green leaves with red and white flowers round it
    const leaf = M("adWreathG", "#2e5a32"), red = M("adWreathR", "#c8283a"), wh = M("adWreathW", "#f4f2ea");
    b.add(new THREE.TorusGeometry(0.55, 0.13, 8, 28).rotateX(Math.PI / 2).translate(0, 0.08, 0), leaf);
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; b.add(new THREE.SphereGeometry(0.075, 8, 6).translate(Math.cos(a) * 0.55, 0.2, Math.sin(a) * 0.55), k % 2 ? red : wh); } }
  if (kind === "blanket") { // a grey wool blanket round a seated man's shoulders: a draped cone (origin at his seat; w = 1 for a smaller one)
    const sc = w0 === 1 ? 0.9 : 1; b.add(new THREE.CylinderGeometry(0.2 * sc, 0.38 * sc, 0.6 * sc, 14, 1, true).translate(0, 0.62 * sc, 0), M("adBlanket", "#7a7470", { side: THREE.DoubleSide })); }
  if (kind === "paddle") { // a short raft paddle along local x: a pale shaft and a yellow blade
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6).rotateZ(Math.PI / 2), M("adPaddleS", "#c8b48a")); b.add(new THREE.BoxGeometry(0.26, 0.02, 0.15).translate(0.62, 0, 0), M("adPaddleB", "#e8b228")); }
  if (kind === "wands") { // a deck crewman's two signal flags (the launch signal): small green flags on short sticks, held up
    for (const x of [-0.25, 0.25]) { b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6).translate(x, 0.25, 0), dk); b.add(new THREE.PlaneGeometry(0.3, 0.22).translate(x + 0.15 * Math.sign(x), 0.4, 0), M("adFlagG", "#2ea84a", { side: THREE.DoubleSide })); } }

  // ---- the eastwood Short ----
  if (kind === "airliner") { g.add(buildAirliner()); return g; }
  if (kind === "lifeboat") { g.add(buildLaunch()); return g; }
  if (kind === "station") { // the RCA radio station at Point Reyes by night: a long low pale building with a flat roof, a lit door in a frame
    // with a step and a lamp over it, two lit windows with sashes, and two tall lattice-less antenna masts with cross arms behind
    const wall = M("ewStation", "#d8d2c4"), roof = M("ewStationR", "#5a5650"), lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.6, 0.9) }), trim = M("ewTrim", "#f4f2ea"), mast = M("ewMast", "#6a6e74");
    b.add(new THREE.BoxGeometry(12, 3.4, 6).translate(0, 1.7, 0), wall); b.add(new THREE.BoxGeometry(12.6, 0.35, 6.6).translate(0, 3.55, 0), roof);
    b.add(new THREE.BoxGeometry(1.1, 2.2, 0.08).translate(0, 1.1, -3.03), lit);
    b.add(new THREE.BoxGeometry(1.4, 0.14, 0.16).translate(0, 2.27, -3.06), trim); for (const x of [-0.62, 0.62]) b.add(new THREE.BoxGeometry(0.14, 2.3, 0.16).translate(x, 1.15, -3.06), trim);
    b.add(new THREE.BoxGeometry(1.8, 0.2, 0.9).translate(0, 0.1, -3.45), M("ewStep", "#9a948a"));
    b.add(new THREE.SphereGeometry(0.14, 10, 8).translate(0, 2.65, -3.15), lit); b.add(new THREE.BoxGeometry(0.06, 0.06, 0.2).translate(0, 2.65, -3.05), mast);
    for (const x of [-3.8, 3.8]) { b.add(new THREE.BoxGeometry(1.4, 1.1, 0.08).translate(x, 1.9, -3.03), lit); b.add(new THREE.BoxGeometry(1.55, 0.1, 0.12).translate(x, 1.9, -3.07), trim); b.add(new THREE.BoxGeometry(0.1, 1.2, 0.12).translate(x, 1.9, -3.07), trim); }
    for (const x of [-9, 9]) { b.add(new THREE.CylinderGeometry(0.12, 0.2, 26, 8).translate(x, 13, 10), mast); b.add(new THREE.BoxGeometry(4, 0.15, 0.15).translate(x, 24, 10), mast); b.add(new THREE.BoxGeometry(2.6, 0.15, 0.15).translate(x, 19, 10), mast);
      b.add(new THREE.SphereGeometry(0.3, 10, 8).translate(x, 26.2, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.3, 0.25) })); }
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 18.2, 4).rotateZ(Math.PI / 2).translate(0, 24, 10), mast); }
  if (kind === "radio") { // a 1950s radio operator's set on a desk (origin on the desk top): a grey steel cabinet with dials, knobs, a
    // telegraph key and a microphone on a stand in front, headphones lying beside
    const st = M("ewRadio", "#6a7078"), dk2 = M("ewRadioD", "#2a2e34"), dial = M("ewDial", "#f0ead8");
    b.add(new THREE.BoxGeometry(0.9, 0.55, 0.4).translate(0, 0.275, 0.1), st);
    for (const [x, y] of [[-0.25, 0.38], [0.05, 0.38], [0.3, 0.38]]) { b.add(new THREE.CircleGeometry(0.075, 16).rotateY(Math.PI).translate(x, y, -0.101), dial); b.add(new THREE.BoxGeometry(0.012, 0.06, 0.01).translate(x, y + 0.02, -0.105), dk2); }
    for (const x of [-0.3, -0.12, 0.06, 0.24]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10).rotateX(Math.PI / 2).translate(x, 0.15, -0.12), dk2);
    b.add(new THREE.BoxGeometry(0.16, 0.03, 0.22).translate(0.25, 0.015, -0.32), dk2); b.add(new THREE.BoxGeometry(0.02, 0.03, 0.14).translate(0.25, 0.045, -0.34), st);
    b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 6).translate(-0.3, 0.14, -0.3), dk2); b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.02, 12).translate(-0.3, 0.01, -0.3), dk2); b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(-0.3, 0.3, -0.3), dk2);
    b.add(new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI).rotateX(-Math.PI / 2).translate(0.6, 0.012, -0.15), dk2); }
  if (kind === "pool") { // the Fort Ord pool (origin on the ground at its middle; w = length along z): a raised white concrete deck round
    // a pale blue pool with lane lines (rows of floats), a darker blue floor seen through it and a ladder at the near end
    const L = w0 || 25, W = 12, deck = M("ewDeck", "#e8e4da"), water = lam("ewPoolW", () => ({ color: "#5aa8d0", emissive: new THREE.Color("#0a2a3a") }));
    b.add(new THREE.BoxGeometry(W + 3, 0.3, 1.5).translate(0, 0.15, -L / 2 - 0.75), deck); b.add(new THREE.BoxGeometry(W + 3, 0.3, 1.5).translate(0, 0.15, L / 2 + 0.75), deck);
    b.add(new THREE.BoxGeometry(1.5, 0.3, L).translate(-W / 2 - 0.75, 0.15, 0), deck); b.add(new THREE.BoxGeometry(1.5, 0.3, L).translate(W / 2 + 0.75, 0.15, 0), deck);
    b.add(new THREE.PlaneGeometry(W, L).rotateX(-Math.PI / 2).translate(0, 0.2, 0), water);
    for (let k = 1; k < 4; k++) { const x = -W / 2 + (k * W) / 4; for (let z = -L / 2 + 0.4; z < L / 2; z += 0.5) b.add(new THREE.SphereGeometry(0.07, 8, 6).scale(1, 0.6, 1.4).translate(x, 0.22, z), M(k % 2 ? "ewFloatR" : "ewFloatW", k % 2 ? "#d83a3a" : "#f4f2ea")); }
    for (const x of [-0.35, 0.35]) b.add(new THREE.TorusGeometry(0.35, 0.03, 6, 12, Math.PI).rotateY(Math.PI / 2).translate(x + 3, 0.3, -L / 2 + 0.05), M("ewLadder", "#c8ccd2")); }
  if (kind === "o2mask") { // a rubber oxygen mask (origin at the mask, facing local -z): a rounded-triangle face piece, narrow over the
    // nose and wide at the chin, a paler seal round it, strap buckles at its sides, a metal valve, and a ribbed hose looping down
    // from the valve and up to its socket at local (0.13, 0.17, 0)
    const tri = (k: number, depth: number, z: number) => { const sh = new THREE.Shape(); sh.moveTo(0, 0.095 * k); sh.bezierCurveTo(0.04 * k, 0.095 * k, 0.045 * k, 0.02 * k, 0.072 * k, -0.035 * k); sh.bezierCurveTo(0.09 * k, -0.085 * k, 0.04 * k, -0.092 * k, 0, -0.092 * k);
      sh.bezierCurveTo(-0.04 * k, -0.092 * k, -0.09 * k, -0.085 * k, -0.072 * k, -0.035 * k); sh.bezierCurveTo(-0.045 * k, 0.02 * k, -0.04 * k, 0.095 * k, 0, 0.095 * k);
      const ge = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 }); ge.translate(0, 0, z); return ge; };
    b.add(tri(1.18, 0.012, 0.012), M("ewSeal", "#b8b49a")); b.add(tri(1.0, 0.04, -0.035), M("ewMask", "#4a5440")); b.add(tri(0.55, 0.012, -0.055), M("ewMaskN", "#38402f"));
    for (const x of [-0.092, 0.092]) b.add(new THREE.BoxGeometry(0.03, 0.022, 0.015).translate(x, -0.015, 0), M("ewFit", "#9aa0a8"));
    b.add(new THREE.CylinderGeometry(0.027, 0.027, 0.03, 14).rotateX(Math.PI / 2).translate(0, -0.052, -0.07), M("ewFit", "#9aa0a8"));
    const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.07, -0.05), new THREE.Vector3(0.015, -0.17, -0.03), new THREE.Vector3(0.09, -0.17, 0), new THREE.Vector3(0.13, -0.04, 0), new THREE.Vector3(0.13, 0.17, 0)]);
    b.add(new THREE.TubeGeometry(cv, 32, 0.018, 8, false), M("ewHose", "#2e3430"));
    for (let k = 1; k < 22; k++) { const u = k / 22, p = cv.getPointAt(u), tg = cv.getTangentAt(u); const ring = new THREE.TorusGeometry(0.02, 0.006, 6, 12); ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg)); ring.translate(p.x, p.y, p.z); b.add(ring, M("ewHoseR", "#596058")); }
    b.add(new THREE.BoxGeometry(0.06, 0.06, 0.04).translate(0.13, 0.18, 0), M("ewFit", "#9aa0a8")); }
  if (kind === "rpanel") { // the radio set (origin at the foot of the panel, facing local +x): two sets in a rack with round dials,
    // a tuning window, lamps and knobs, a headset on its coiled cord; w = 1 lit, w = 2 dead (dials dark, needles down, lamps out)
    const on = w0 === 1;
    const face = ctex(on ? "ewRadioOn" : "ewRadioOff", 600, 960, (c) => {
      c.fillStyle = "#3b434c"; c.fillRect(0, 0, 600, 960); c.strokeStyle = "#171b20"; c.lineWidth = 14; c.strokeRect(7, 7, 586, 946); c.fillStyle = "#171b20"; c.fillRect(0, 468, 600, 18);
      for (const [x, y] of [[30, 30], [570, 30], [30, 440], [570, 440], [30, 516], [570, 516], [30, 930], [570, 930]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fillStyle = "#b8bec6"; c.fill(); }
      const dial = (x: number, y: number, r: number, a: number) => { c.beginPath(); c.arc(x, y, r + 14, 0, 7); c.fillStyle = "#15181c"; c.fill();
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = on ? "#ffd76a" : "#2a2a28"; c.fill(); c.strokeStyle = on ? "#3a2a08" : "#55534c"; c.lineWidth = 6;
        for (let k = 0; k <= 8; k++) { const q = Math.PI * (0.85 + (1.3 * k) / 8); c.beginPath(); c.moveTo(x + Math.cos(q) * r * 0.72, y + Math.sin(q) * r * 0.72); c.lineTo(x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.9); c.stroke(); }
        const q = on ? a : Math.PI * 0.85; c.strokeStyle = on ? "#b8241c" : "#8a857a"; c.lineWidth = 11; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * r * 0.78, y + Math.sin(q) * r * 0.78); c.stroke(); c.beginPath(); c.arc(x, y, 14, 0, 7); c.fillStyle = "#15181c"; c.fill(); };
      dial(165, 180, 105, Math.PI * 1.55); dial(435, 180, 105, Math.PI * 1.35);
      c.fillStyle = "#15181c"; c.fillRect(70, 530, 460, 140); c.fillStyle = on ? "#ffe9a8" : "#2a2a28"; c.fillRect(86, 546, 428, 108);
      c.fillStyle = on ? "#3a2a08" : "#55534c"; for (let k = 0; k <= 24; k++) c.fillRect(104 + k * 16.3, 560, 5, k % 4 ? 30 : 52); c.fillStyle = on ? "#c8241c" : "#6a665e"; c.fillRect(on ? 350 : 100, 552, 10, 96);
      for (const [x, col] of [[190, "#5cff7a"], [300, "#ff5040"], [410, "#5cff7a"]] as [number, string][]) { if (on) { const g = c.createRadialGradient(x, 380, 6, x, 380, 52); g.addColorStop(0, col); g.addColorStop(1, "rgba(59,67,76,0)"); c.fillStyle = g; c.fillRect(x - 52, 328, 104, 104); }
        c.beginPath(); c.arc(x, 380, 27, 0, 7); c.fillStyle = on ? col : "#1c2024"; c.fill(); c.strokeStyle = "#b8bec6"; c.lineWidth = 6; c.stroke(); }
      c.strokeStyle = "#15181c"; c.lineWidth = 12; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(330, 730 + k * 32); c.lineTo(540, 730 + k * 32); c.stroke(); }
    });
    b.add(new THREE.BoxGeometry(0.16, 1.0, 0.66).translate(-0.085, 0.5, 0), M("ewRadioBox", "#2c323a"));
    { const pl = new THREE.PlaneGeometry(0.6, 0.96); pl.rotateY(Math.PI / 2); pl.translate(0.002, 0.5, 0); g.add(new THREE.Mesh(pl, new THREE.MeshBasicMaterial({ map: face }))); }
    // knobs on the lower set (screen left is local +z), each with a white pointer
    for (const [z, y] of [[0.19, 0.24], [0.06, 0.24], [0.19, 0.11], [0.06, 0.11]]) { b.add(new THREE.CylinderGeometry(0.042, 0.048, 0.05, 18).rotateZ(Math.PI / 2).translate(0.027, y, z), M("ewRadioKnob", "#14161a")); b.add(new THREE.BoxGeometry(0.008, 0.038, 0.01).translate(0.056, y + 0.018, z), M("ewRadioPtr", "#f0ede0")); } }
  if (kind === "rocks") { // a heap of wet shore boulders (origin at the waterline under the biggest): smooth rounded lumps, lit
    // from above and dark where wet; no ink line (its strokes hung below the waterline like legs)
    let r = 41 + 13 * (w0 || 1); const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const spots: [number, number, number][] = [[0, 0, 0.75], [-0.95, 0.25, 0.5], [0.85, -0.2, 0.55], [0.3, 0.75, 0.38], [-0.45, -0.6, 0.34], [1.5, 0.35, 0.3]];
    const top = new THREE.Color("#8a8074"), wet = new THREE.Color("#2c2a28"), c = new THREE.Color();
    spots.forEach(([x, z, sz]) => { const geo = new THREE.SphereGeometry(sz, 40, 28), pos = geo.attributes.position, col = new Float32Array(pos.count * 3), a = rnd() * 6, k = rnd() * 6;
      for (let j = 0; j < pos.count; j++) { const vx = pos.getX(j) / sz, vy = pos.getY(j) / sz, vz = pos.getZ(j) / sz;
        const m = 1 + 0.17 * Math.sin(2.7 * vx + a) * Math.sin(2.3 * vz + k) + 0.13 * Math.sin(3.4 * vy + 1.9 * vx + k) + 0.05 * Math.sin(7.3 * vz + 5.9 * vx + a);
        pos.setXYZ(j, vx * sz * m * 1.1, vy * sz * m * 0.8, vz * sz * m); }
      geo.computeVertexNormals(); const nm = geo.attributes.normal;
      for (let j = 0; j < pos.count; j++) { const lit = Math.max(0, nm.getY(j) * 0.75 - nm.getZ(j) * 0.3 - nm.getX(j) * 0.2 + 0.25), dry = Math.max(0, Math.min(1, (pos.getY(j) + sz * 0.3) / sz));
        c.copy(wet).lerp(top, Math.min(1, lit * (0.35 + 0.65 * dry))); col.set([c.r, c.g, c.b], j * 3); }
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true })); mesh.position.set(x, sz * 0.3, z); g.add(mesh); });
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "breaker") return buildBreaker(w0 || 3);
  if (kind === "spray") { // blown spray (w = its width): two torn sheets of see-through mist rising from the origin
    const W = w0 || 1.4; const a = buildMist(W * 1.5, W * 0.75, 2.3 + W, 0.85), b2 = buildMist(W, W * 0.55, 8.1 + W, 0.7); b2.position.set(W * 0.2, 0, 0.1); g.add(a, b2);
    return g; }
  if (kind === "drop") { // one falling water drop (origin at its middle): a pale blue teardrop streak
    const m = new THREE.MeshBasicMaterial({ color: "#a8d8ff" }); const s = new THREE.SphereGeometry(0.022, 8, 8).scale(1, 2.3, 1), t = new THREE.ConeGeometry(0.016, 0.07, 8).translate(0, 0.07, 0);
    b.add(s, m); b.add(t, m); b.build(g, false); g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "beach") { // the pale sand beach over the coast's own ground (origin on the waterline, z = 0), a white surf line along its edge
    const edge = (x: number) => 0.45 * Math.sin(x * 0.7) + 0.25 * Math.sin(x * 1.9);
    const strip = (z0: (x: number) => number, z1: (x: number) => number, lift: number, mat: THREE.Material) => { const N = 200, Mz = 14, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) { const x = -50 + i * 0.5; for (let j = 0; j <= Mz; j++) { const z = z0(x) + ((z1(x) - z0(x)) * j) / Mz; pos.push(x, Math.max(0.01, -z * 0.035) + lift, z); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < Mz; j++) { const a = i * (Mz + 1) + j, d = a + Mz + 1; idx.push(a, a + 1, d, a + 1, d + 1, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, mat); m.layers.set(NOINK); g.add(m); };
    const flat = (col: string) => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    strip((x) => edge(x), () => -28, 0.02, flat("#b7a883")); strip((x) => edge(x), (x) => edge(x) - 1.1, 0.04, flat("#8d7d5e")); strip((x) => edge(x) + 0.45, (x) => edge(x) - 0.12, 0.06, flat("#f4f8f8"));
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "spill") { // warm lamplight spilling from an open door onto the ground (origin at the door's foot; w = its reach toward +z)
    const L = w0 || 3, tex = soft("ewSpill", "rgba(255,214,140,0.75)", "rgba(255,214,140,0)");
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.9, L * 1.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2 + 0.035; m.position.set(0, 1.02, L * 0.55); g.add(m);
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  if (kind === "slate") { // a film clapper slate (origin at its middle, facing -z): a black board with chalk rules (no lettering), a
    // white frame and the striped clapper stick hinged open along the top
    const board = ctex("ewSlate", 256, 176, (c) => { c.fillStyle = "#2c323c"; c.fillRect(0, 0, 256, 176); c.strokeStyle = "#f4f2ea"; c.lineWidth = 7; c.strokeRect(6, 6, 244, 164); c.lineWidth = 4;
      for (const y of [62, 116]) { c.beginPath(); c.moveTo(6, y); c.lineTo(250, y); c.stroke(); } c.beginPath(); c.moveTo(128, 116); c.lineTo(128, 170); c.stroke(); });
    const stripes = ctex("ewClap", 256, 40, (c) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, 256, 40); c.fillStyle = "#1e2026"; for (let x = -40; x < 256; x += 52) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 26, 40); c.lineTo(x + 52, 0); c.lineTo(x + 26, 0); c.fill(); } });
    const face = (t: THREE.Texture, w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: t }));
    const bd = face(board, 0.46, 0.3); g.add(bd);
    const low = face(stripes, 0.46, 0.06); low.position.set(0, 0.182, 0); g.add(low);
    const top = new THREE.Group(); const tm = face(stripes, 0.46, 0.06); tm.position.set(-0.23, 0.03, 0); top.add(tm); top.position.set(0.23, 0.215, 0); top.rotation.z = -0.3; g.add(top);
    return g; }
  if (kind === "puddle") { // a small pool of water on a floor (origin at its middle; w = its width): a ragged see-through blue-grey
    // sheet with a pale rim and a few glints, so it reads as water and never as a hole
    const W = w0 || 0.8, sheet = (k: number, col: string, op: number, lift: number) => { const sh = new THREE.Shape();
      for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, rr = (W / 2) * k * (1 + 0.16 * Math.sin(3 * a + 1) + 0.09 * Math.sin(5 * a)), x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.72; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.position.y = lift; g.add(m); };
    sheet(1, "#d4ecf6", 0.75, 0.006); sheet(0.86, "#6f93a8", 0.7, 0.009);
    for (const [x, z, l] of [[-0.2, 0.08, 0.2], [0.14, -0.1, 0.14], [0.22, 0.12, 0.08]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l * W, 0.025 * W).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#f2fbff" })); m.position.set(x * W, 0.012, z * W); g.add(m); }
    g.traverse((o) => o.layers.set(NOINK)); return g; }
  b.build(g, true); return g;
};
