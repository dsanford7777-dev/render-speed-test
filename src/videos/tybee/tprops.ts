// Tybee foreground props and moving things, built once per use (local origin on the ground or water under its middle, front
// toward local -z), plus the lincoln props it reuses (desk, chair, rug, table). Aircraft and boats come from jets.ts.
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { buildProp as lnProp, FgKind as LnKind } from "../lincoln/props";
import { buildB47, buildF86, buildMk15, buildChute, buildWingOut, buildMask, buildLaunch, buildSkiff } from "./jets";
import { dialTex, jarTex, boardTex } from "./tpaint";

export type TyKind = "b47" | "b47bay" | "b47dmg" | "b47gear" | "b47x" | "elights" | "b47dx" | "wingout" | "omask" | "debris" | "oats" | "f86" | "mk15" | "chute" | "launch" | "skiff" | "sonar" | "detector" | "jar" | "medal" | "board" | "splash" | "ring" | "sparks" | "smoke" | "pen" | "boatwake";
export type FgKind = TyKind | LnKind;
const TY = new Set<string>(["b47", "b47bay", "b47dmg", "b47gear", "b47x", "elights", "b47dx", "wingout", "omask", "debris", "oats", "f86", "mk15", "chute", "launch", "skiff", "sonar", "detector", "jar", "medal", "board", "splash", "ring", "sparks", "smoke", "pen", "boatwake"]);

const soft = (key: string, inner: string, outer: string) => ctex(key, 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** a foam ring: a soft broken white band (noise breaks, never dashes round the angle) */
const ringTex = () => ctex("tyFoamRing", 256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const dx = (x - 128) / 128, dy = (y - 128) / 128, d = Math.hypot(dx, dy), band = Math.exp(-Math.pow((d - 0.72) / 0.1, 2)), n = 0.6 + 0.4 * Math.sin(x * 0.21 + Math.sin(y * 0.13) * 3) * Math.sin(y * 0.17 + x * 0.05);
    const a = Math.max(0, Math.min(1, band * n * 1.3 + (d < 0.7 ? 0.15 * Math.exp(-d * 2) : 0))); const i = (y * 256 + x) * 4; img.data[i] = 245; img.data[i + 1] = 248; img.data[i + 2] = 250; img.data[i + 3] = a * 255; }
  void r; g.putImageData(img, 0, 0); });

export const buildProp = (kind: FgKind, w0 = 0): THREE.Group => {
  if (!TY.has(kind)) return lnProp(kind as LnKind, w0);
  const g = new THREE.Group(), b = new Batch(), dk = M("tyPrDk", "#2e3034"), mid = M("tyPrMid", "#6a6e74");
  if (kind === "b47" || kind === "b47bay" || kind === "b47dmg" || kind === "b47gear") { const p = buildB47(); p.pose({ bay: kind === "b47bay" ? 1 : 0, damaged: kind === "b47dmg" || kind === "b47bay", gear: kind === "b47gear", bomb: kind === "b47bay" && w0 >= 0, drop: kind === "b47bay" ? Math.max(0, w0) : 0 }); g.add(p.group); (g as unknown as { b47: typeof p }).b47 = p; return g; }
  if (kind === "b47x") { const p = buildB47(true); p.pose({ bay: 0, bomb: true, show: true }); g.add(p.group); (g as unknown as { b47: typeof p }).b47 = p; return g; }
  if (kind === "b47dx") { const p = buildB47(true, true); p.pose({ bay: 0, bomb: true, show: true, damaged: true }); p.bomb.scale.setScalar(1.35); g.add(p.group); (g as unknown as { b47: typeof p }).b47 = p; return g; }
  if (kind === "wingout") { g.add(buildWingOut()); return g; }
  if (kind === "omask") { g.add(buildMask()); return g; }
  if (kind === "debris") { // torn metal flying off a wing: ragged grey panels (thin triangles and slivers, never boxes), the largest 1.2 m
    const mm = M("tyDebris", "#c4c8ce", { side: THREE.DoubleSide }), dm = M("tyDebrisD", "#6a6e76", { side: THREE.DoubleSide });
    const pts: [number, number, number, number, number, number, number, number, number][] = [[0.3, 0.2, 0, 1.2, 0.3, 0.4], [-0.7, -0.5, 0.3, 0.8, 0.9, 0.2], [0.9, -0.7, -0.4, 0.6, 0.5, 0.8], [-1.2, 0.5, -0.2, 0.7, 0.2, 0.9], [1.6, 0.4, 0.5, 0.45, 0.7, 0.3], [-0.2, -1.1, 0.2, 0.55, 0.3, 0.6], [2.0, -0.2, -0.3, 0.4, 0.6, 0.9], [-1.9, -0.3, 0.4, 0.5, 0.5, 0.4]]
      .map((a) => [...a, 0, 0, 0] as [number, number, number, number, number, number, number, number, number]);
    pts.forEach(([x, y, z, sz, r1, r2], i) => { const t = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(sz, sz * 0.15), new THREE.Vector2(sz * 0.35, sz * 0.8)]); const m = new THREE.Mesh(new THREE.ShapeGeometry(t), i % 3 ? mm : dm);
      m.position.set(x, y, z); m.rotation.set(r1 * 3, r2 * 3, i); g.add(m); });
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
    b.add(new THREE.BoxGeometry(0.14, 0.2, 0.1).translate(0, -0.25, 0.04), mid); }
  if (kind === "detector") { // a radiation detector: a yellow box with a dial on its face and a handle (origin at the handle)
    b.add(new THREE.BoxGeometry(0.34, 0.2, 0.16).translate(0, -0.14, 0), M("tyDet", "#e8c02a")); b.add(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI).translate(0, -0.04, 0), dk);
    b.add(new THREE.PlaneGeometry(0.15, 0.15).translate(0, -0.14, -0.081).rotateY(0), lam("tyDial", () => ({ map: dialTex(), emissive: new THREE.Color("#2a2a26") }))); }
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
  if (kind === "pen") { b.add(new THREE.CylinderGeometry(0.008, 0.006, 0.14, 8).rotateZ(Math.PI / 2 - 0.5), dk); }
  b.build(g, true); return g;
};
