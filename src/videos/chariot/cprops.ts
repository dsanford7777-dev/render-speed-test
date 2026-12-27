// The Chariot props: a Roman racing chariot (two spoked wheels, a curved breastwork, a pole forward to the team), the 1902
// football (a fat leather ball), an ostrich, an elephant and a camel (each with legs that run: `poseProp`), a flower-covered
// carriage of the Tournament of Roses, a bunch of roses, a snow shovel, stones and grass tufts for the foreground.
// Local frame: origin on the ground under the middle; animals, the chariot and the carriage face +x (like the horse).
// Rules: no ink line on the set dressing, nothing floats, wheels have all their spokes, no team marks (plain colours).
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";

export const CKINDS = ["chariot", "ball", "ostrich", "elephant", "camel", "float", "roses", "shovel", "stones", "tufts", "wheel", "flag", "rail", "megaphone", "drift"] as const;
export type CKind = typeof CKINDS[number];
export const isCKind = (k: string): k is CKind => (CKINDS as readonly string[]).includes(k);

const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
const hsh = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sph = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(x, y, z);

/** a limb: a pivot group at the joint with a cylinder hanging down from it (length L, radius r0 at the top, r1 at the bottom) */
const limb = (parent: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, L: number, r0: number, r1: number) => {
  const pv = new THREE.Group(); pv.position.set(x, y, z); parent.add(pv);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, L, 12).translate(0, -L / 2, 0), mat); m.castShadow = true; m.receiveShadow = true; pv.add(m);
  const end = new THREE.Group(); end.position.set(0, -L, 0); pv.add(end); return { pv, end }; };
const mesh = (g: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; };

/** a spoked wheel in the xy plane (axle along z): rim, hub, all its spokes */
const wheelGeo = (b: Batch, r: number, z: number, x: number, y: number, rim: THREE.Material, spoke: THREE.Material, n = 10) => {
  b.add(new THREE.TorusGeometry(r, 0.035, 8, 36).translate(x, y, z), rim);
  b.add(cyl(0.07, 0.07, 0.16, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(x, y, z), spoke);
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, g = new THREE.CylinderGeometry(0.016, 0.016, r, 6); g.translate(0, r / 2, 0); g.rotateZ(a); g.translate(x, y, z); b.add(g, spoke); }
};

type Leg = { pv: THREE.Group; knee?: THREE.Group; off: number; amp: number; front: boolean };
type Rig = { legs: Leg[]; wheels: THREE.Group[]; neck?: THREE.Group; trunk?: THREE.Group[]; tail?: THREE.Group; body?: THREE.Group; bob: number; stride: number };

export const buildCProp = (kind: CKind, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const rig: Rig = { legs: [], wheels: [], bob: 0, stride: 1 };
  g.userData.rig = rig;
  if (kind === "chariot") { // a light racing chariot: axle at x 0, wheels 0.62 m, a floor, a curved breastwork open at the back, a pole forward
    const red = M("chChRed", "#b8342a"), gold = M("chChGold", "#d8a83a"), wood = lam("chChWood", () => ({ map: planksHD(), color: "#7a5236" })), iron = M("chChIron", "#2c2a2c");
    const R = 0.62;
    for (const sz of [-0.78, 0.78]) { const wg = new THREE.Group(); wg.position.set(0, R, sz); g.add(wg); const wb = new Batch(); wheelGeo(wb, R, 0, 0, 0, iron, wood, 10); wb.build(wg, true); rig.wheels.push(wg); }
    b.add(cyl(0.04, 0.04, 1.7, 0, R, 0, 8).rotateX(Math.PI / 2).translate(0, 0, 0), iron);
    // the floor and the breastwork: a U of panels, tall in front (1.15 m), sloping down along the sides to the open back
    b.add(new THREE.BoxGeometry(0.95, 0.06, 1.2).translate(0.05, R + 0.04, 0), wood);
    { const sh = new THREE.Shape(); sh.moveTo(-0.45, 0); sh.lineTo(0.52, 0); sh.quadraticCurveTo(0.62, 0.55, 0.52, 0.62); sh.lineTo(-0.45, 0.3); sh.closePath();
      for (const sz of [-0.6, 0.6]) { const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); sg.translate(0, R + 0.07, sz - 0.025); b.add(sg, red); }
      const fr = new THREE.CylinderGeometry(0.62, 0.62, 0.62, 20, 1, true, -Math.PI / 2 - 0.9, 1.8); fr.scale(0.28, 1, 1); fr.translate(0.38, R + 0.38, 0); b.add(fr, red);
      b.add(new THREE.TorusGeometry(0.62, 0.03, 6, 20, 1.8).rotateX(Math.PI / 2).rotateY(-0.9).scale(0.28, 1, 1).translate(0.38, R + 0.69, 0), gold);
      for (const sz of [-0.6, 0.6]) b.add(new THREE.BoxGeometry(1.0, 0.04, 0.07).rotateZ(-0.33).translate(0.05, R + 0.5, sz), gold); }
    // the pole from under the floor forward to the middle horses' chests, a yoke bar across their withers
    b.add(cyl(0.045, 0.04, 2.9, 0, 0, 0, 8).rotateZ(-Math.PI / 2 + 0.08).translate(1.95, R + 0.12, 0), wood);
    b.add(cyl(0.04, 0.04, 2.0, 0, 0, 0, 8).rotateX(Math.PI / 2).translate(3.3, R + 0.68, 0), wood);
    // traces from the floor to the outer horses' breast collars
    for (const sz of [-1, 1]) { const a = new THREE.Vector3(0.5, R + 0.2, sz * 0.5), c = new THREE.Vector3(3.55, 1.25, sz * 1.35), d = c.clone().sub(a);
      const tg = new THREE.CylinderGeometry(0.018, 0.018, d.length(), 5); tg.translate(0, d.length() / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); tg.applyQuaternion(q); tg.translate(a.x, a.y, a.z); b.add(tg, M("chTrace", "#3a2618")); }
  }
  if (kind === "wheel") { // a chariot wheel lying on the track after coming off (flat on its side)
    const wb = new Batch(); wheelGeo(wb, 0.62, 0, 0, 0, M("chChIron", "#2c2a2c"), lam("chChWood", () => ({ map: planksHD(), color: "#7a5236" })), 10); const wg = new THREE.Group(); wb.build(wg, true); wg.rotation.x = Math.PI / 2; wg.rotation.z = 0.0; wg.position.y = 0.05; g.add(wg); }
  if (kind === "ball") { // the 1902 football: a fat brown leather ball with a lace seam (origin at its middle)
    b.add(sph(0.1, 0, 0, 0, 1.45, 1, 1), M("chBall", "#7a4a2a")); b.add(new THREE.BoxGeometry(0.13, 0.012, 0.02).translate(0, 0.1, 0), M("chLace", "#f0e8d8"));
    for (let k = -2; k <= 2; k++) b.add(new THREE.BoxGeometry(0.008, 0.016, 0.05).translate(k * 0.025, 0.1, 0), M("chLace", "#f0e8d8")); }
  if (kind === "ostrich") { // an ostrich: a round black body with white wing and tail plumes on two long bare legs, a long pink-grey neck
    const blk = M("chOsB", "#2a2426"), wht = M("chOsW", "#f2eee6"), skin = M("chOsS", "#d8a898"), beak = M("chOsK", "#e8c898");
    const body = new THREE.Group(); body.position.set(0, 1.41, 0); g.add(body); rig.body = body;
    body.add(mesh(sph(0.5, 0, 0, 0, 1.25, 0.8, 0.78), blk));
    body.add(mesh(sph(0.3, -0.55, 0.12, 0, 1.1, 0.7, 1.0), wht));
    for (const sz of [-1, 1]) body.add(mesh(sph(0.28, -0.1, 0.02, sz * 0.32, 1.3, 0.55, 0.35), wht));
    const neck = new THREE.Group(); neck.position.set(0.5, 0.2, 0); body.add(neck); rig.neck = neck;
    neck.add(mesh(cyl(0.05, 0.08, 1.0, 0, 0.5, 0, 10).rotateZ(-0.18), skin));
    neck.add(mesh(sph(0.1, 0.2, 1.02, 0, 1.25, 0.9, 0.9), skin)); neck.add(mesh(new THREE.ConeGeometry(0.045, 0.14, 8).rotateZ(-Math.PI / 2).translate(0.38, 1.0, 0), beak));
    { const eye = M("chEye", "#120c16"); for (const sz of [-1, 1]) neck.add(mesh(sph(0.022, 0.25, 1.06, sz * 0.075), eye)); }
    for (const sz of [-1, 1]) { const th = limb(body, skin, 0.05, -0.2, sz * 0.18, 0.55, 0.1, 0.05), kn = new THREE.Group(); th.end.add(kn);
      kn.add(mesh(cyl(0.04, 0.035, 0.65, 0, -0.325, 0, 8), skin)); kn.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.1).translate(0.06, -0.66, 0), skin));
      rig.legs.push({ pv: th.pv, knee: kn, off: sz < 0 ? 0 : 0.5, amp: 0.75, front: false }); }
    rig.bob = 0.08; rig.stride = 1;
  }
  if (kind === "elephant") { // an elephant: a big grey body, a domed head with fan ears, a hanging trunk, white tusks, four pillar legs
    const gr = M("chElG", "#8a8a90"), grd = M("chElD", "#6e6e76"), tusk = M("chElT", "#f2ecdc"), eye = M("chEye", "#120c16");
    const body = new THREE.Group(); body.position.set(0, 0, 0); g.add(body); rig.body = body;
    body.add(mesh(sph(1.0, 0, 2.0, 0, 1.6, 1.0, 0.95), gr));
    body.add(mesh(sph(0.75, 1.55, 2.45, 0, 1.0, 1.05, 0.95), gr));
    for (const sz of [-1, 1]) body.add(mesh(new THREE.CircleGeometry(0.75, 20).scale(0.75, 1.0, 1).rotateY(sz > 0 ? 0.3 : Math.PI - 0.3).translate(1.25, 2.4, sz * 0.72), grd));
    for (const sz of [-1, 1]) { body.add(mesh(sph(0.06, 2.1, 2.62, sz * 0.42), eye)); body.add(mesh(new THREE.ConeGeometry(0.07, 0.6, 8).rotateZ(-Math.PI / 2 - 0.6).translate(2.25, 1.85, sz * 0.25), tusk)); }
    const trunk: THREE.Group[] = []; let par: THREE.Object3D = body; const t0 = new THREE.Group(); t0.position.set(2.2, 2.2, 0); body.add(t0); par = t0;
    for (let k = 0; k < 5; k++) { const seg = new THREE.Group(); if (k) seg.position.set(0, -0.32, 0); par.add(seg); seg.add(mesh(cyl(0.2 - k * 0.03, 0.17 - k * 0.03, 0.34, 0, -0.16, 0, 10), gr)); trunk.push(seg); par = seg; }
    rig.trunk = trunk;
    for (const fx of [1, -1]) for (const sz of [-1, 1]) { const L = limb(body, gr, fx * 0.95, 1.55, sz * 0.5, 1.55, 0.34, 0.3); L.end.add(mesh(cyl(0.32, 0.32, 0.06, 0, 0.03, 0, 14), M("chElF", "#b8b4a8")));
      rig.legs.push({ pv: L.pv, off: (fx > 0 ? 0 : 0.5) + (sz > 0 ? 0.25 : 0), amp: 0.35, front: fx > 0 }); }
    { const tl = new THREE.Group(); tl.position.set(-1.55, 2.3, 0); body.add(tl); tl.add(mesh(cyl(0.03, 0.03, 0.8, 0, -0.4, 0, 6), grd)); rig.tail = tl; }
    rig.bob = 0.05; rig.stride = 0.6;
  }
  if (kind === "camel") { // a camel: a tan body with one big hump, a long neck curving up and forward, a long head, four long thin legs
    const tan = M("chCaT", "#c8a06a"), dk = M("chCaD", "#a8804a"), eye = M("chEye", "#120c16");
    const body = new THREE.Group(); g.add(body); rig.body = body;
    body.add(mesh(sph(0.55, 0, 1.75, 0, 1.6, 0.85, 0.75), tan)); body.add(mesh(sph(0.45, -0.05, 2.25, 0, 1.0, 0.85, 0.8), dk));
    const neck = new THREE.Group(); neck.position.set(0.75, 1.85, 0); body.add(neck); rig.neck = neck;
    neck.add(mesh(cyl(0.13, 0.2, 0.9, 0, 0, 0, 10).rotateZ(-1.0).translate(0.38, 0.12, 0), tan));
    neck.add(mesh(cyl(0.12, 0.13, 0.7, 0, 0, 0, 10).rotateZ(0.15).translate(0.78, 0.6, 0), tan));
    neck.add(mesh(sph(0.16, 0.95, 0.98, 0, 1.6, 0.85, 0.85), tan));
    for (const sz of [-1, 1]) { neck.add(mesh(sph(0.03, 0.95, 1.05, sz * 0.12), eye)); neck.add(mesh(new THREE.ConeGeometry(0.04, 0.12, 6).translate(0.82, 1.18, sz * 0.08), dk)); }
    for (const fx of [1, -1]) for (const sz of [-1, 1]) { const L = limb(body, tan, fx * 0.65, 1.45, sz * 0.25, 0.75, 0.12, 0.07), kn = new THREE.Group(); L.end.add(kn);
      kn.add(mesh(cyl(0.065, 0.06, 0.7, 0, -0.35, 0, 8), tan)); kn.add(mesh(sph(0.1, 0.03, -0.72, 0, 1.4, 0.5, 1), dk));
      rig.legs.push({ pv: L.pv, knee: kn, off: (sz > 0 ? 0.5 : 0) + (fx > 0 ? 0 : 0.0), amp: 0.55, front: fx > 0 }); }
    { const tl = new THREE.Group(); tl.position.set(-0.85, 1.85, 0); body.add(tl); tl.add(mesh(cyl(0.03, 0.03, 0.6, 0, -0.3, 0, 6), dk)); rig.tail = tl; }
    rig.bob = 0.06; rig.stride = 0.9;
  }
  if (kind === "float") { // a Tournament of Roses carriage: a low open carriage on four spoked wheels, every surface covered in roses
    const iron = M("chChIron", "#2c2a2c"), wood = lam("chChWood", () => ({ map: planksHD(), color: "#7a5236" })), leaf = M("chLeaf", "#3e6a32");
    for (const [x, r] of [[1.05, 0.45], [-1.0, 0.62]] as [number, number][]) for (const sz of [-0.85, 0.85]) wheelGeo(b, r, sz, x, r, iron, wood, 12);
    b.add(new THREE.BoxGeometry(2.6, 0.5, 1.4).translate(0, 1.0, 0), leaf); b.add(new THREE.BoxGeometry(0.8, 0.7, 1.4).translate(-0.85, 1.55, 0), leaf);
    b.add(cyl(0.035, 0.035, 2.2, 0, 0, 0, 8).rotateZ(-Math.PI / 2).translate(2.3, 0.9, 0), wood);
    const cols = ["#e0334a", "#f2f0ea", "#f28aa8", "#d82a3a", "#f6d2dc", "#c81e3a"];
    for (let i = 0; i < 150; i++) { const r1 = hsh(i, w + 1, 1), r2 = hsh(i, w + 1, 2), r3 = hsh(i, w + 1, 3), back = r1 < 0.3;
      const x = back ? -0.85 + (r2 - 0.5) * 0.8 : (r2 - 0.5) * 2.6, y = back ? 1.2 + r3 * 0.75 : 1.25 + r3 * 0.02, z = (hsh(i, w + 1, 4) - 0.5) * 1.42, side = hsh(i, w + 1, 5);
      const pz = side < 0.25 ? -0.72 : side < 0.5 ? 0.72 : z, py = side < 0.5 ? 0.8 + r3 * 0.45 : y;
      b.add(new THREE.IcosahedronGeometry(0.09 + r3 * 0.03, 0).translate(x, py, pz), M("chRose" + (i % 6), cols[i % 6])); }
    // an arch of roses over the seat
    for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI; b.add(new THREE.IcosahedronGeometry(0.11, 0).translate(-0.6 + Math.cos(a) * 0.05, 1.9 + Math.sin(a) * 0.7, Math.cos(a) * 0.65), M("chRose" + (k % 6), cols[k % 6])); }
  }
  if (kind === "roses") { // a bunch of roses held in a hand (origin at the hand): stems down, blooms up and out
    const cols = ["#e0334a", "#d82a3a", "#f28aa8"]; for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.03 + 0.03 * (k % 3), x = Math.cos(a) * r, z = Math.sin(a) * r;
      b.add(cyl(0.006, 0.006, 0.34, x * 0.3, 0.05, z * 0.3, 5), M("chStem", "#3e6a32")); b.add(new THREE.IcosahedronGeometry(0.045, 1).translate(x * 1.6, 0.24 + 0.02 * (k % 2), z * 1.6), M("chRoseH" + (k % 3), cols[k % 3])); }
    b.add(new THREE.ConeGeometry(0.07, 0.2, 8, 1, true).rotateX(Math.PI).translate(0, 0.02, 0), M("chWrap", "#f2eee4")); }
  if (kind === "shovel") { // a snow shovel (origin at the top of the handle, the blade 1.25 m below, toward local +x)
    b.add(cyl(0.02, 0.02, 1.15, 0, -0.58, 0, 8), lam("chChWood", () => ({ map: planksHD(), color: "#7a5236" }))); b.add(new THREE.BoxGeometry(0.42, 0.03, 0.38).rotateZ(0.3).translate(0.05, -1.2, 0), M("chShov", "#4a5a6a"));
    b.add(new THREE.BoxGeometry(0.42, 0.18, 0.08).translate(0.05, -1.2, 0.2), M("chSnowLoad", "#f2f4f6")); }
  if (kind === "stones") { // track-side stones and dirt clods over about 4 x 2 m, half buried; w = a seed
    const sd = (w || 1) * 7.3;
    for (let i = 0; i < 18; i++) { const x = (hsh(i, sd, 1) - 0.5) * 4, z = (hsh(i, sd, 2) - 0.5) * 2, r = 0.05 + hsh(i, sd, 3) * 0.12;
      const g2 = new THREE.IcosahedronGeometry(1, 1); g2.scale(r * 1.3, r * 0.7, r); g2.rotateY(hsh(i, sd, 4) * 6); g2.translate(x, r * 0.25, z);
      b.add(g2, M(i % 3 ? "chPebA" : "chPebB", i % 3 ? "#9a8064" : "#7e6a54")); } }
  if (kind === "tufts") { // clumps of grass over about 4 x 2 m (a lawn's edge in front of a low lens); w = a seed
    const sd = (w || 1) * 3.1;
    for (let i = 0; i < 26; i++) { const x = (hsh(i, sd, 1) - 0.5) * 4, z = (hsh(i, sd, 2) - 0.5) * 2, h = 0.1 + hsh(i, sd, 3) * 0.16;
      for (let k = 0; k < 5; k++) { const bl = new THREE.ConeGeometry(0.025, h, 3); bl.translate(0, h / 2, 0); bl.rotateZ((k - 2) * 0.22); bl.rotateY(k * 1.3 + i); bl.translate(x, 0, z); b.add(bl, M(k % 2 ? "chTuftA" : "chTuftB", k % 2 ? "#5e7e3a" : "#6e8e44")); } } }
  if (kind === "flag") { // a pennant on a short pole (the finish line): a white pole, a plain red flag
    b.add(cyl(0.04, 0.05, 3.2, 0, 1.6, 0, 8), M("chPost", "#f2eee4")); b.add(new THREE.PlaneGeometry(1.0, 0.6).translate(-0.5, 2.85, 0), lam("chFlagR", () => ({ color: "#c83a2e", side: THREE.DoubleSide }))); }
  if (kind === "rail") { // a stretch of white rail fence (w metres long along x)
    const L = w || 6, m = M("chFence#ece8de", "#ece8de"); for (let x = -L / 2; x <= L / 2 + 0.01; x += 3) b.add(new THREE.BoxGeometry(0.14, 1.1, 0.14).translate(x, 0.55, 0), m);
    for (const y of [0.6, 1.04]) b.add(new THREE.BoxGeometry(L, 0.1, 0.06).translate(0, y, 0), m); }
  if (kind === "drift") { // a deep snow drift (about 3 m wide, 1.15 m high, 1.6 m deep): soft overlapping mounds (w = a seed)
    const sm = M("chSnowBank", "#f2f4f6"), sd = (w || 1) * 5.1;
    b.add(sph(1, 0, 0, 0, 1.55, 1.12, 0.85), sm);
    for (let i = 0; i < 6; i++) { const x = (hsh(i, sd, 1) - 0.5) * 2.6, z = (hsh(i, sd, 2) - 0.5) * 0.8, r = 0.45 + hsh(i, sd, 3) * 0.35; b.add(sph(r, x, r * 0.35, z, 1.4, 0.8, 1), sm); } }
  if (kind === "megaphone") { b.add(new THREE.CylinderGeometry(0.03, 0.13, 0.5, 14, 1, true).rotateZ(-Math.PI / 2).translate(0.25, 0, 0), lam("chMeg", () => ({ color: "#d8c8a0", side: THREE.DoubleSide }))); }
  b.build(g, true);
  if (kind === "stones" || kind === "tufts") g.traverse((o) => { o.castShadow = false; });
  if (kind === "stones" || kind === "tufts" || kind === "float" || kind === "rail" || kind === "drift") g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** run a prop's legs and wheels at phase ph (0..1 per stride; for wheels, metres travelled / circumference); gait 0 = standing */
export const poseProp = (g: THREE.Group, ph: number, gait = 1) => {
  const rig = g.userData.rig as Rig | undefined; if (!rig) return;
  const T = Math.PI * 2;
  for (const L of rig.legs) { const c = ph + L.off, s = Math.sin(T * c);
    L.pv.rotation.z = gait * L.amp * s;
    if (L.knee) L.knee.rotation.z = gait * (L.front ? -0.6 : 0.9) * Math.max(0, Math.sin(T * c + 1.4)) * (L.front ? 1 : 1); }
  for (const wg of rig.wheels) wg.rotation.z = -ph * T;
  if (rig.body) rig.body.position.y = (rig.body.userData.y0 ??= rig.body.position.y) + gait * rig.bob * Math.abs(Math.sin(T * ph * 2));
  if (rig.neck) rig.neck.rotation.z = gait * 0.08 * Math.sin(T * ph * 2);
  if (rig.trunk) rig.trunk.forEach((sg, k) => { sg.rotation.z = (k ? 0.12 : 0.15) + gait * 0.12 * Math.sin(T * ph + k * 0.6); });
  if (rig.tail) rig.tail.rotation.z = 0.3 + gait * 0.25 * Math.sin(T * ph * 2);
};
