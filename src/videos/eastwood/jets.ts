// The Tybee aircraft and the bomb: the B-47 Stratojet (six engines in pods under thin swept wings, a tandem bubble canopy,
// a tall swept fin), the F-86 Sabre (nose intake, bubble canopy, swept wings), the Mark 15 bomb, the fighter pilot's
// parachute, a Navy launch and a small skiff. Local origin: the aircraft's middle, nose toward local +z, wings along x,
// up +y (a boat: on the waterline under its middle, bow toward +z). Aircraft keep the ink outline (Lake Mead: an aircraft
// reads as itself at phone size: long fuselage, glazed nose, long wings, engines, tall fin; an opaque double-sided skin).
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";

const DS = { side: THREE.DoubleSide } as const;
/** a body of revolution along z: [z, r] stations, nose first (z decreasing allowed either way) */
const lathe = (st: [number, number][], seg = 24, sy = 1) => {
  const pts = st.map(([z, r]) => new THREE.Vector2(Math.max(0.001, r), z));
  const g = new THREE.LatheGeometry(pts, seg); g.rotateX(Math.PI / 2); g.scale(1, sy, 1);
  // LatheGeometry's axis is y; after rotateX(+90) the old +y points to +z
  return g; };
/** a flat swept panel (wing, tailplane, fin) from an outline in its own plane (u along span, v along chord), thickness t */
const panel = (pts: [number, number][], t: number) => { const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: true, bevelThickness: t * 0.35, bevelSize: t * 0.35, bevelSegments: 1 }); g.translate(0, 0, -t / 2); return g; };
/** a wing in the xz plane: root chord at x = x0 from z = zl0 (leading) to zt0 (trailing); tip at x = x1 */
const wing = (x0: number, x1: number, zl0: number, zt0: number, zl1: number, zt1: number, t: number) => {
  const g = panel([[x0, zl0], [x1, zl1], [x1, zt1], [x0, zt0]], t); g.rotateX(Math.PI / 2); return g; };

const metal = () => M("tyMetal", "#b4b8be", DS);
const metalD = () => M("tyMetalD", "#8a9098", DS);
const glassTex = () => ctex("tyCanopy", 256, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#c8dcea"); gr.addColorStop(0.5, "#6e8aa2"); gr.addColorStop(1, "#3e5268"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(80, 34, 60, 9, -0.12, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.3)"; g.beginPath(); g.ellipse(170, 40, 30, 5, -0.1, 0, 7); g.fill(); });
const glass = () => lam("tyGlass", () => ({ map: glassTex(), emissive: new THREE.Color("#1a2632"), side: THREE.DoubleSide }));

/** an engine pod (a nacelle with a dark intake ring and a dark exhaust), along z, centred at its middle */
const pod = (b: Batch, x: number, y: number, z: number, L: number, r: number, wide = 1) => {
  const g = lathe([[L / 2, r * 0.82], [L / 2 - 0.25, r], [L * 0.1, r * 1.02], [-L / 2 + 0.5, r * 0.86], [-L / 2, r * 0.66]], 20); g.scale(wide, 1, 1); g.translate(x, y, z); b.add(g, metal());
  const lip = new THREE.TorusGeometry(r * 0.8, r * 0.1, 8, 20); lip.scale(wide, 1, 1); lip.translate(x, y, z + L / 2); b.add(lip, M("tyLip", "#5a6068", DS));
  const ins = new THREE.CircleGeometry(r * 0.72, 20); ins.scale(wide, 1, 1); ins.translate(x, y, z + L / 2 - 0.05); b.add(ins, M("tyIntake", "#3a4048", DS));
  const ex = new THREE.CircleGeometry(r * 0.6, 20); ex.rotateY(Math.PI); ex.scale(wide, 1, 1); ex.translate(x, y, z - L / 2 + 0.02); b.add(ex, M("tyExhaust", "#2e2a2a", DS)); };

export type B47 = { group: THREE.Group; bayL: THREE.Object3D; bayR: THREE.Object3D; bomb: THREE.Object3D; droop: THREE.Object3D; torn: THREE.Object3D; gear: THREE.Object3D;
  /** open the bomb bay doors (0..1), drop the bomb (metres below its rack; < 0 hides it), damage the right wing, gear down */
  pose: (o: { bay?: number; drop?: number; bomb?: boolean; damaged?: boolean; gear?: boolean; show?: boolean }) => void; keyPoints: () => THREE.Vector3[] };
/** the B-47 (about 33 m long, 35 m span): a slim fuselage, the tandem canopy well forward, shoulder wings swept 35 degrees, a
 *  twin pod on a pylon under each inner wing and a single pod near each tip, a high swept tailplane on the fin */
export const buildB47 = (ghost = false, bright = false): B47 => {
  const G = new THREE.Group(), b = new Batch();
  // fuselage: nose at +16.5, tail cone at -16.5
  const fuse = lathe([[16.6, 0.02], [16.3, 0.6], [15.4, 1.05], [13.8, 1.3], [10, 1.42], [-6, 1.42], [-12, 1.1], [-15.5, 0.62], [-16.6, 0.3]], 28, 1.08);
  // ghost (a cut-away): the fuselage is a pale see-through shell so the bomb on its rack shows inside
  // (the plain ghost, used by the practice-mission picture: a clear blue tint, and below it the bay drawn as a lit outline box with a darker inside, the bomb in it)
  if (ghost) { const gm = bright ? new THREE.MeshBasicMaterial({ color: "#a8c4e4", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: "#86b0ea", transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }), gs = new THREE.Mesh(fuse, gm); gs.renderOrder = 4; G.add(gs);
    if (!bright) { // the bay: a box 1.4 wide, 0.95 tall, 5.4 long round the bomb on its rack; twelve amber edge bars and a darker, translucent inside
      const hx = 0.7, y0 = -1.3, y1 = -0.35, z0 = -3.7, z1 = 1.7, bar = new THREE.MeshBasicMaterial({ color: "#ffd25a" }), ob = new THREE.Group(), r = 0.075;
      const rod = (a: THREE.Vector3, z: THREE.Vector3) => { const d = z.clone().sub(a), l = d.length(), cy = new THREE.CylinderGeometry(r, r, l, 6); cy.translate(0, l / 2, 0); cy.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); cy.translate(a.x, a.y, a.z); const m = new THREE.Mesh(cy, bar); m.layers.set(NOINK); ob.add(m); };
      const C = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
      for (const x of [-hx, hx]) for (const y of [y0, y1]) rod(C(x, y, z0), C(x, y, z1));
      for (const z of [z0, z1]) { rod(C(-hx, y0, z), C(hx, y0, z)); rod(C(-hx, y1, z), C(hx, y1, z)); rod(C(-hx, y0, z), C(-hx, y1, z)); rod(C(hx, y0, z), C(hx, y1, z)); }
      const vol = new THREE.Mesh(new THREE.BoxGeometry(2 * hx, y1 - y0, z1 - z0).translate(0, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.MeshBasicMaterial({ color: "#2e4272", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); vol.renderOrder = 3; vol.layers.set(NOINK); ob.add(vol);
      // the fuselage as a lit cage: a hoop every 1.6 m and eight long rails along the shell, so the whole body reads at night
      { const ST: [number, number][] = [[16.6, 0.02], [16.3, 0.6], [15.4, 1.05], [13.8, 1.3], [10, 1.42], [-6, 1.42], [-12, 1.1], [-15.5, 0.62], [-16.6, 0.3]];
        const rAt = (z: number) => { for (let i = 0; i < ST.length - 1; i++) { const [za, ra] = ST[i], [zb, rb] = ST[i + 1]; if (z <= za && z >= zb) return ra + (rb - ra) * ((za - z) / (za - zb)); } return 0.3; };
        const cage = new THREE.MeshBasicMaterial({ color: "#d4e6ff" }), cr = 0.05;
        for (let z = 15.0; z >= -15.2; z -= 1.6) { const h = new THREE.TorusGeometry(rAt(z), cr, 5, 28); h.scale(1, 1.08, 1); h.translate(0, 0, z); const m = new THREE.Mesh(h, cage); m.layers.set(NOINK); ob.add(m); }
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, pts: THREE.Vector3[] = []; for (let z = 16.2; z >= -16.2; z -= 1.35) { const rr = rAt(z); pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr * 1.08, z)); }
          const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, cr, 5), cage); m.layers.set(NOINK); ob.add(m); } }
      G.add(ob); } } else b.add(fuse, metal());
  // the tandem bubble canopy (two seats in line, the third crewman in the nose) on top of the fore fuselage
  { const c = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); c.scale(0.78, 0.82, 3.4); c.translate(0, 1.25, 11.6); b.add(c, glass());
    for (const z of [10.0, 11.6, 13.2]) { const fr = new THREE.TorusGeometry(0.8, 0.05, 6, 20, Math.PI); fr.scale(0.98, 1.02, 1); fr.translate(0, 1.25, z); b.add(fr, metalD()); } }
  // the glazed nose (bombardier's window): a small dark-glass cap
  { const n = new THREE.SphereGeometry(0.62, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2); n.rotateX(Math.PI / 2); n.translate(0, 0.05, 15.75); b.add(n, glass()); }
  // wings (shoulder mounted): root at x = 1.2, chord 6.4 m, tip at x = 17.5, swept back
  const sweep = Math.tan((35 * Math.PI) / 180);
  const x0 = 1.2, x1 = 17.5, zl0 = 4.0, zt0 = -2.4, zl1 = zl0 - (x1 - x0) * sweep, zt1 = zl1 - 2.3, XB = 12.0;
  const zlAt = (x: number) => zl0 - (x - x0) * sweep, ztAt = (x: number) => zt0 + (zt1 - zt0) * ((x - x0) / (x1 - x0));
  for (const s of [-1, 1]) {
    // the right wing (s = -1) is built in two parts: inboard of XB (always) and the outer tip with its pod (a whole tip, or the
    // damaged tip that droops and is hinged at the break)
    const xe = s < 0 ? XB : x1, w = wing(x0 * s, xe * s, zl0, zt0, zlAt(xe), ztAt(xe), 0.32); w.translate(0, 0.95, 0); b.add(w, metal());
    const xi = 6.6 * s, zi = zl0 - 6.6 * sweep + 0.5, xo = 13.6 * s, zo = zl0 - 13.6 * sweep + 0.9;
    b.add(new THREE.BoxGeometry(0.18, 1.0, 2.6).translate(xi, 0.4, zi - 0.4), metal()); pod(b, xi, -0.45, zi + 0.6, 5.2, 0.68, 1.55);
    if (s > 0) { b.add(new THREE.BoxGeometry(0.16, 0.9, 2.0).translate(xo * 1, 0.45, zo - 0.3), metal()); pod(b, xo, -0.3, zo + 0.5, 4.2, 0.6, 1); } }
  // a high tailplane on the fin and the tall swept fin
  { const t = sweep * 0.95; for (const s of [-1, 1]) { const w = wing(0.2 * s, 5.8 * s, -10.2, -13.4, -10.2 - 5.6 * t, -12.0 - 5.6 * t - 0.4, 0.2); w.translate(0, 1.25, 0); b.add(w, metal()); }
    const f2 = panel([[-10.0, 0], [-14.6, 5.6], [-16.6, 5.6], [-16.2, 0]], 0.26); f2.rotateY(-Math.PI / 2); f2.translate(0, 1.1, 0); b.add(f2, metal()); }
  // a dark anti-glare panel ahead of the canopy, a blue-grey fuselage stripe, the star-and-bar is left off (no insignia at all)
  { const ag = new THREE.SphereGeometry(1, 16, 8, -0.6, 1.2, 0.2, 0.7); ag.rotateY(Math.PI / 2 * 0); ag.scale(1.3, 1.36, 2.2); ag.translate(0, 0.02, 14.0); b.add(ag, M("tyAG", "#3a4048", DS)); }
  b.build(G, true);
  // the bomb bay under the middle (doors hinge at the sides) and the bomb on its rack
  const bay = new THREE.Group(); G.add(bay);
  { const bb = new Batch(); bb.add(new THREE.BoxGeometry(1.5, 1.0, 5.4).translate(0, -0.85, -1.0), M("tyBayIn", "#6a7078", { side: THREE.BackSide })); bb.build(bay, true); }
  const door = (s: number) => { const d = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 5.3), metal()); m.position.set(-s * 0.375, 0, 0); d.add(m); d.position.set(s * 0.75, -1.38, -1.0); bay.add(d); return d; };
  const bayL = door(1), bayR = door(-1);
  const bomb = buildMk15(); bomb.position.set(0, -0.85, -1.0); G.add(bomb);
  // the right (x < 0) wing's outer part (from XB out, with its pod): whole, or the damaged tip: snapped at the break, drooping and
  // twisted down, its ragged edge dark, the pod hanging from it; a torn flap stands up out of the skin at the break
  const sw = sweep, xo = -13.6, zo = zl0 - 13.6 * sw + 0.9;
  const tipParts = (bent: boolean) => { const g = new THREE.Group(), tb = new Batch(), zA = zlAt(XB), zB = ztAt(XB), pz = (zA + zB) / 2;
    const w = wing(-XB, -x1, zA, zB, zl1, zt1, 0.32); w.translate(0, 0.95, 0); tb.add(w, metal());
    tb.add(new THREE.BoxGeometry(0.16, 0.9, 2.0).translate(xo, 0.45, zo - 0.3), metal()); { const pb = new Batch(); pod(pb, xo, -0.3, zo + 0.5, 4.2, 0.6, 1); pb.build(g, true); }
    if (bent) { // a ragged break edge: a dark jagged strip along the snapped end of the wing
      const jag = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.5, 0.35), new THREE.Vector2(0.9, 0), new THREE.Vector2(1.5, 0.45), new THREE.Vector2(2.0, 0.05), new THREE.Vector2(2.6, 0.4), new THREE.Vector2(3.0, 0)]);
      const jg = new THREE.ShapeGeometry(jag); jg.rotateY(Math.PI / 2); jg.translate(-XB, 0.95, zA - 0.2); tb.add(jg, M("tyGash", "#4a4e56", DS)); }
    tb.build(g, true);
    if (!bent) return g;
    // hinge at the break (a point on the wing's mid-chord at XB); droop the tip down and twist it nose-down
    const H = new THREE.Group(); H.position.set(-XB, 0.95, pz); g.position.set(XB, -0.95, -pz); H.add(g); H.rotation.set(-0.28, 0.12, 0.62); return H; };
  const tipOk = tipParts(false), tipBad = tipParts(true); tipBad.visible = false; G.add(tipOk, tipBad);
  const droop = new THREE.Group(); droop.visible = false;
  const torn = new THREE.Group(); { const tb = new Batch(), sh = new THREE.Shape([new THREE.Vector2(-1.4, 0), new THREE.Vector2(-0.6, 1.5), new THREE.Vector2(0.1, 0.9), new THREE.Vector2(0.7, 1.7), new THREE.Vector2(1.5, 0)]);
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-0.9); tb.add(g, M("tyTorn", "#d0d4da", DS)); tb.add(new THREE.PlaneGeometry(2.4, 1.6).rotateX(-Math.PI / 2).translate(0, -0.01, -0.6), M("tyGash", "#4a4e56", DS)); tb.build(torn, true); }
  torn.position.set(-XB + 1.3, 1.13, zlAt(XB - 1.3) - 1.1); torn.visible = false; G.add(torn);
  // the landing gear (tandem main gear under the fuselage, outriggers in the inner pods): wheels only
  const gear = new THREE.Group(); { const gb = new Batch(), tyre = M("tyTyre", "#26262a", DS);
    for (const z of [5.0, -5.5]) { gb.add(new THREE.BoxGeometry(0.2, 1.3, 0.2).translate(0, -1.9, z), metalD()); for (const x of [-0.4, 0.4]) gb.add(new THREE.CylinderGeometry(0.55, 0.55, 0.32, 16).rotateZ(Math.PI / 2).translate(x, -2.6, z), tyre); }
    for (const s of [-1, 1]) { gb.add(new THREE.BoxGeometry(0.12, 1.4, 0.12).translate(s * 6.6, -1.6, 2.2), metalD()); gb.add(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 14).rotateZ(Math.PI / 2).translate(s * 6.6, -2.4, 2.2), tyre); }
    gb.build(gear, true); }
  gear.visible = false; G.add(gear);
  const pose: B47["pose"] = (o) => { const k = o.bay ?? 0; bayL.rotation.z = -k * 1.35; bayR.rotation.z = k * 1.35; bay.visible = k > 0.01;
    bomb.visible = o.show === true || (o.bomb !== false && (o.drop ?? 0) >= 0 && (k > 0.01 || (o.drop ?? 0) > 0)); bomb.position.y = -0.85 - (o.drop ?? 0);
    tipOk.visible = !o.damaged; tipBad.visible = !!o.damaged; torn.visible = !!o.damaged; gear.visible = !!o.gear; };
  pose({});
  const keyPoints = () => [new THREE.Vector3(0, 0, 16.6), new THREE.Vector3(0, 0, -16.6), new THREE.Vector3(17.5, 0.95, 4 - 16.3 * sweep - 2.3), new THREE.Vector3(-17.5, 0.95, 4 - 16.3 * sweep - 2.3), new THREE.Vector3(0, 6.7, -15.5)].map((v) => G.localToWorld(v));
  return { group: G, bayL, bayR, bomb, droop, torn, gear, pose, keyPoints };
};

/** the F-86 Sabre (about 11.4 m long, 11.3 m span): a round nose intake, a bubble canopy, low swept wings, a swept fin and
 *  tailplane; bare metal with yellow bands round the fin (a squadron's, no insignia) */
export const buildF86 = (): { group: THREE.Group; keyPoints: () => THREE.Vector3[] } => {
  const G = new THREE.Group(), b = new Batch(), metal = () => M("tyF86", "#56627a", DS); // a darker slate than the B-47's pale skin, so the fighter reads as its own aircraft
  b.add(lathe([[5.7, 0.62], [5.4, 0.72], [3.5, 0.78], [0, 0.8], [-3.6, 0.62], [-5.7, 0.42]], 24, 1.12), metal());
  { const lip = new THREE.TorusGeometry(0.6, 0.08, 8, 20); lip.translate(0, 0, 5.72); b.add(lip, M("tyLip", "#5a6068", DS)); const ins = new THREE.CircleGeometry(0.56, 20); ins.translate(0, 0, 5.6); b.add(ins, M("tyIntake", "#3a4048", DS)); }
  { const c = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2); c.scale(0.5, 0.55, 1.25); c.translate(0, 0.78, 2.3); b.add(c, glass()); }
  const sw = Math.tan((35 * Math.PI) / 180);
  for (const s of [-1, 1]) { const w = wing(0.6 * s, 5.65 * s, 1.6, -1.6, 1.6 - 5 * sw, 1.6 - 5 * sw - 1.3, 0.16); w.translate(0, -0.35, 0); b.add(w, metal());
    const t = wing(0.3 * s, 2.3 * s, -3.8, -5.3, -3.8 - 2 * sw, -4.6 - 2 * sw, 0.1); t.translate(0, 0.1, 0); b.add(t, metal()); }
  { const f = panel([[-3.4, 0], [-5.2, 2.6], [-6.0, 2.6], [-5.7, 0]], 0.14); f.rotateY(-Math.PI / 2); f.translate(0, 0.5, 0); b.add(f, metal());
    const yb = panel([[-4.2, 1.1], [-4.75, 1.9], [-5.3, 1.9], [-5.05, 1.1]], 0.17); yb.rotateY(-Math.PI / 2); yb.translate(0, 0.5, 0); b.add(yb, M("tyYellow", "#e8c030", DS)); }
  b.build(G, true);
  const keyPoints = () => [new THREE.Vector3(0, 0, 5.8), new THREE.Vector3(0, 0, -5.8), new THREE.Vector3(5.65, -0.35, -2), new THREE.Vector3(-5.65, -0.35, -2), new THREE.Vector3(0, 3.1, -5.6)].map((v) => G.localToWorld(v));
  return { group: G, keyPoints };
};

/** the Mark 15 (about 3.6 m long, 0.88 m across): a blunt round nose, a long drab body, a boxed cruciform tail. Origin at its
 *  middle, nose toward +z. A darker band marks where the nose cap joins the body. */
export const buildMk15 = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), drab = M("tyBomb", "#8a8e78", DS), dk = M("tyBombD", "#5e6254", DS), fin = M("tyBombF", "#7a7e68", DS);
  // body: blunt nose, long barrel, then a tapering tail cone that ends in a small round exhaust-like cap
  b.add(lathe([[1.8, 0.05], [1.72, 0.3], [1.5, 0.42], [1.1, 0.44], [-0.8, 0.44], [-1.2, 0.4], [-1.6, 0.3], [-1.95, 0.2], [-2.05, 0.1]], 24), drab);
  b.add(new THREE.TorusGeometry(0.445, 0.025, 6, 24).translate(0, 0, 1.12), dk);
  b.add(new THREE.TorusGeometry(0.445, 0.02, 6, 24).translate(0, 0, -0.78), dk);
  // four big swept fins (cruciform: up, down, left, right), each a tall trapezoid, 
  for (let k = 0; k < 4; k++) { const g = panel([[0.3, -0.95], [0.86, -1.55], [0.86, -2.12], [0.22, -1.95]], 0.045); g.rotateX(Math.PI / 2); g.rotateZ((k * Math.PI) / 2); b.add(g, fin); }
  b.build(G, true); return G; };

/** a parachute: a round canopy of orange and white gores, its lines gathered into two risers (one over each shoulder, well
 *  outside the head), each riser ending in a link at the top of a harness strap on that shoulder; a chest strap and two
 *  webbing straps run down the chest. Local origin at the top of the pilot's helmet; the canopy 6 m above it. */
export const buildChute = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), R = 1.66, H = 2.76; // a small canopy (a stylised chute), true-size riser and harness
  const tex = ctex("tyGores", 512, 128, (g) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#f4f0e8" : "#e0662e"; g.fillRect(k * 32, 0, 32, 128); } });
  const c = new THREE.SphereGeometry(R, 32, 10, 0, Math.PI * 2, 0, Math.PI * 0.42); c.scale(1, 0.62, 1); c.translate(0, H - R * 0.62 * Math.cos(Math.PI * 0.42), 0);
  b.add(c, lam("tyChute", () => ({ map: tex, side: THREE.DoubleSide, emissive: new THREE.Color("#2a1a14") })));
  const rim = R * Math.sin(Math.PI * 0.42), yr = H - R * 0.62 * Math.cos(Math.PI * 0.42);
  const web = M("tyWeb", "#c9b27a"), link = M("tyLink", "#9aa0a8");
  const TX = 0.62, TY = 0.62, SX = 0.23, SY = -0.42; // a riser: from its link above and outside the head down to the shoulder strap
  const rod = (a: THREE.Vector3, z: THREE.Vector3, r: number, m: THREE.Material) => { const d = z.clone().sub(a), l = d.length(), cy = new THREE.CylinderGeometry(r, r, l, 6); cy.translate(0, l / 2, 0); cy.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); cy.translate(a.x, a.y, a.z); b.add(cy, m); };
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + 0.13, side = Math.cos(a) >= 0 ? 1 : -1;
    rod(new THREE.Vector3(side * TX + Math.sin(a) * 0.03, TY, Math.sin(a) * 0.06), new THREE.Vector3(Math.cos(a) * rim, yr - 0.05, Math.sin(a) * rim), 0.016, M("tyLine", "#e8e4da")); }
  for (const s of [-1, 1]) {
    rod(new THREE.Vector3(s * SX, SY, -0.2), new THREE.Vector3(s * TX, TY, -0.04), 0.03, web); // the riser, down to the shoulder strap
    b.add(new THREE.SphereGeometry(0.06, 8, 6).translate(s * TX, TY, -0.04), link);
    rod(new THREE.Vector3(s * SX, SY, -0.2), new THREE.Vector3(s * 0.15, SY - 0.46, -0.2), 0.026, web); // the harness strap down the chest
    b.add(new THREE.BoxGeometry(0.1, 0.06, 0.03).translate(s * SX, SY, -0.2), link); }
  rod(new THREE.Vector3(-0.2, SY - 0.2, -0.2), new THREE.Vector3(0.2, SY - 0.2, -0.2), 0.022, web); // the chest strap
  b.build(G, true); return G; };

/** the damaged right wing seen from the cockpit's right window: the wing's top, the inner engine pod on its pylon, the outer
 *  part snapped at the break and drooping (a ragged dark edge, a torn flap standing up). Local origin at the wing root's middle
 *  (x < 0 is outboard; the nose is toward +z). */
export const buildWingOut = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), sw = Math.tan((35 * Math.PI) / 180);
  const x0 = -0.9, xb = -8.0, x1 = -13.0, zl0 = 1.6, zt0 = -3.6, zlAt = (x: number) => zl0 + (x - x0) * sw, ztAt = (x: number) => zt0 + (x - x0) * sw * 0.55;
  const w = wing(x0, xb, zl0, zt0, zlAt(xb), ztAt(xb), 0.32); b.add(w, metal());
  const px = -4.2, pz = zlAt(px) + 0.9; // the pod hangs ahead of the leading edge
  b.add(new THREE.BoxGeometry(0.18, 0.9, 2.4).translate(px, -0.45, pz - 0.6), metal()); pod(b, px, -1.0, pz, 5.0, 0.66, 1.3);
  b.build(G, true);
  const tip = new THREE.Group(), tb = new Batch(), zA = zlAt(xb), zB = ztAt(xb), hz = (zA + zB) / 2;
  tb.add(wing(xb, x1, zA, zB, zlAt(x1), ztAt(x1), 0.32), metal());
  { const ox = -10.6, oz = zlAt(ox) + 0.8; tb.add(new THREE.BoxGeometry(0.16, 0.8, 2.0).translate(ox, -0.4, oz - 0.6), metal()); pod(tb, ox, -0.9, oz, 4.0, 0.56, 1); }
  { const jag = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.3, 1.4), new THREE.Vector2(0.6, 0.3), new THREE.Vector2(1.4, 0.7), new THREE.Vector2(1.55, 0.02), new THREE.Vector2(2.6, 1.9), new THREE.Vector2(2.8, 0.45), new THREE.Vector2(3.9, 0.9), new THREE.Vector2(4.25, 0.1), new THREE.Vector2(5.3, 0)]); // one ragged break edge: uneven bites of different widths and heights
    const jg = new THREE.ShapeGeometry(jag); jg.rotateY(Math.PI / 2); jg.translate(xb, 0.18, zB - 0.2); tb.add(jg, M("tyGash", "#4a4e56", DS)); }
  tb.build(tip, true);
  const H = new THREE.Group(); H.position.set(xb, 0, hz); tip.position.set(-xb, 0, -hz); H.add(tip); H.rotation.set(-0.3, 0.12, 0.78); G.add(H);
  const torn = new THREE.Group(), tr = new Batch(), sh = new THREE.Shape([new THREE.Vector2(-1.3, 0), new THREE.Vector2(-1.0, 0.95), new THREE.Vector2(-0.1, 1.25), new THREE.Vector2(0.9, 0.85), new THREE.Vector2(1.25, 0)]); // one bent panel peeled up
  { const g = new THREE.ShapeGeometry(sh); g.rotateX(-0.9); tr.add(g, M("tyTorn", "#d0d4da", DS)); tr.build(torn, true); torn.position.set(xb + 1.5, 0.2, zlAt(xb + 1.5) - 1.1); G.add(torn); }
  return G; };

/** an oxygen mask: a dark olive cup that covers nose and mouth, a strap round the head, a corrugated hose that drops from its
 *  chin to a regulator (a small box at the hose's far end). Origin at the middle of the cup's face; the face looks toward +z,
 *  the hose runs down the chest to a regulator box on the seat at (0.1, -0.66, -0.31). */
export const buildMask = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), olive = M("tyMask", "#53603f", DS), hose = M("tyHose", "#2f3b2c", DS);
  const cup = new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2); cup.rotateX(Math.PI / 2); cup.scale(0.1, 0.095, 0.11); b.add(cup, olive);
  b.add(new THREE.TorusGeometry(0.1, 0.012, 6, 20).scale(1, 0.95, 1), M("tyMaskRim", "#2a3224"));
  b.add(new THREE.CylinderGeometry(0.034, 0.034, 0.05, 10).rotateX(Math.PI / 2).translate(0, -0.03, 0.1), M("tyMaskV", "#9aa0a8"));
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.08, 0.07), new THREE.Vector3(0.05, -0.3, 0.12), new THREE.Vector3(0.09, -0.52, -0.08), new THREE.Vector3(0.1, -0.62, -0.3)]);
  b.add(new THREE.TubeGeometry(path, 24, 0.028, 8), hose);
  for (let k = 1; k < 12; k++) { const t = k / 12, q = path.getPoint(t), d = path.getTangent(t), r = new THREE.TorusGeometry(0.03, 0.007, 5, 10); r.lookAt(d); r.translate(q.x, q.y, q.z); b.add(r, M("tyHoseR", "#5a6a52")); }
  b.add(new THREE.BoxGeometry(0.14, 0.1, 0.12).translate(0.1, -0.66, -0.31), M("tyReg", "#7a8088"));
    b.build(G, true); return G; };

/** a grey Navy launch (about 11 m): a deep hull, a low cabin forward, an open after deck with a rail. Origin on the waterline
 *  under its middle, bow toward +z. The deck is at y 0.7. */
export const buildLaunch = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), grey = M("tyNavy", "#8a9298", DS), dk = M("tyNavyD", "#5a6268", DS), deck = M("tyDeck", "#a89a80", DS);
  const sh = new THREE.Shape([new THREE.Vector2(-1.7, -5.4), new THREE.Vector2(1.7, -5.4), new THREE.Vector2(1.8, 2.5), new THREE.Vector2(0.9, 4.8), new THREE.Vector2(0, 5.6), new THREE.Vector2(-0.9, 4.8), new THREE.Vector2(-1.8, 2.5)]);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 }); hull.rotateX(-Math.PI / 2); hull.scale(1, 1, -1); hull.translate(0, -0.8, 0); b.add(hull, grey);
  b.add(new THREE.BoxGeometry(3.3, 0.04, 9.6).translate(0, 0.84, -0.6), deck);
  b.add(new THREE.BoxGeometry(3.7, 0.12, 0.12).translate(0, -0.25, 0), dk); // a rub rail line
  b.add(new THREE.BoxGeometry(2.6, 1.4, 3.0).translate(0, 1.42, 2.6), M("tyCabin", "#c8ccd0", DS));
  b.add(new THREE.BoxGeometry(2.8, 0.12, 3.2).translate(0, 2.16, 2.6), dk);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.04, 0.5, 2.2).translate(s * 1.31, 1.7, 2.6), M("tyPort", "#4e6070", DS));
  b.add(new THREE.BoxGeometry(2.4, 0.5, 0.04).translate(0, 1.7, 4.11), M("tyPort", "#4e6070", DS));
  // a rail round the after deck on stanchions
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.03, 0.03, 6.2, 6).rotateX(Math.PI / 2).translate(s * 1.62, 1.55, -2.0), dk);
    for (let z = -5.0; z <= 1.0; z += 1.5) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6).translate(s * 1.62, 1.12, z), dk); }
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 3.24, 6).rotateZ(Math.PI / 2).translate(0, 1.55, -5.1), dk);
  b.add(new THREE.BoxGeometry(0.5, 0.4, 0.06).translate(0.0, 2.4, 3.9), M("tyNumW", "#f0f0ea", DS));
  b.build(G, true); return G; };

/** a small white rowing skiff (about 5 m); origin on the waterline under its middle, bow toward +z, floor y 0.2 */
export const buildSkiff = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), wh = M("tySkiff", "#eeeee6", DS), tr = M("tySkiffT", "#3a6a8a", DS);
  const sh = new THREE.Shape([new THREE.Vector2(-0.95, -2.4), new THREE.Vector2(0.95, -2.4), new THREE.Vector2(1.0, 0.8), new THREE.Vector2(0, 2.6), new THREE.Vector2(-1.0, 0.8)]);
  sh.holes.push(new THREE.Path([new THREE.Vector2(-0.87, -2.32), new THREE.Vector2(-0.92, 0.8), new THREE.Vector2(0, 2.42), new THREE.Vector2(0.92, 0.8), new THREE.Vector2(0.87, -2.32)]));
  const outer = new THREE.ExtrudeGeometry(sh, { depth: 0.75, bevelEnabled: false }); outer.rotateX(-Math.PI / 2); outer.scale(1, 1, -1); outer.translate(0, -0.3, 0); b.add(outer, wh);
  const bot = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.95, -2.4), new THREE.Vector2(0.95, -2.4), new THREE.Vector2(1.0, 0.8), new THREE.Vector2(0, 2.6), new THREE.Vector2(-1.0, 0.8)])); bot.rotateX(-Math.PI / 2); bot.scale(1, 1, -1); bot.translate(0, -0.29, 0); b.add(bot, wh);
  { // the floorboards: a flat panel exactly the hull's inner outline (a box here stuck out through the narrowing bow); its shape y is -z so the bow lands at +z and the face looks up
    const fl = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.87, 2.32), new THREE.Vector2(-0.92, -0.8), new THREE.Vector2(0, -2.42), new THREE.Vector2(0.92, -0.8), new THREE.Vector2(0.87, 2.32)])); fl.rotateX(-Math.PI / 2); fl.translate(0, 0.2, 0); b.add(fl, M("tySkiffF", "#c8c4b4", DS)); }
  b.add(new THREE.TorusGeometry(0.2, 0.04, 6, 16).rotateX(Math.PI / 2).translate(0.05, 0.24, 1.1), M("tyRope", "#b89a5a", DS));                     // a coil of rope on the floor, forward
  b.add(new THREE.BoxGeometry(0.34, 0.4, 0.17).translate(-0.5, 0.41, -1.6), M("tyFuel", "#b8302a", DS)); b.add(new THREE.BoxGeometry(0.1, 0.12, 0.1).translate(-0.4, 0.67, -1.6), M("tyFuelC", "#d8c84a", DS)); // a red fuel can aft
  void tr;  // (no thwart: the standing room is clear)
  // (no outboard: seen from inside the boat its leg is hidden by the transom and the hood read as a lantern; a plain rowing skiff)
  b.build(G, true);
  // the hull's open top: hide the extrude's top cap by a darker inside floor already; ink is fine
  return G; };

/** keep a group (and its children) off the ink pass */
export const noInkAll = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

// ---------------- the anderson Short: the AD Skyraider, the carrier, a life raft ----------------
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** the U.S. star roundel: a white five-point star in a dark blue disc (drawn on a circle; no bars) */
const starTex = () => ctex("adStar", 128, 128, (g) => { g.fillStyle = "#1e2c4e"; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = "#f4f2ea"; g.beginPath();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 22 : 56, a = -Math.PI / 2 + (k * Math.PI) / 5; g.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a)); } g.closePath(); g.fill(); });
const starM = () => lam("adStarM", () => ({ map: starTex(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
/** the Douglas AD Skyraider (about 11.8 m long, 15.3 m span): a big round radial cowl with a four-blade prop, a bubble canopy
 *  over the pilot, a deep fuselage with a small side window to the rear compartment, long straight low wings with a little
 *  dihedral, a tall fin, a tail wheel. Navy glossy sea blue (lifted a little so it reads at night), white tip bands on the prop.
 *  Origin at its middle, nose toward +z. prop: "spin" (a pale blurred disc) or "stop" (blades bent back a little); gear down
 *  (main wheels under the wings, the tail wheel) or up. */
export const buildSkyraider = (prop: "spin" | "stop" | "bent" = "spin", gear = false): { group: THREE.Group; keyPoints: () => THREE.Vector3[] } => {
  const G = new THREE.Group(), b = new Batch(), blue = M("adBlue", "#34507e", DS), blueD = M("adBlueD", "#22344f", DS), cowlM = M("adCowl", "#2c4468", DS);
  const wingM = M("adWingTop", "#40609a", DS);
  // the fuselage: a deep body from the cowl (z 4.6) back to the tail (z -6.0), a little taller than wide
  b.add(lathe([[4.75, 0.74], [4.2, 0.8], [2.6, 0.82], [0.4, 0.78], [-2.0, 0.66], [-4.2, 0.44], [-5.9, 0.2]], 28, 1.18), blue);
  // the cowl ring and its dark front (the engine's face) and the spinner
  b.add(new THREE.TorusGeometry(0.72, 0.08, 8, 28).translate(0, 0, 4.78), cowlM);
  b.add(new THREE.CircleGeometry(0.7, 28).translate(0, 0, 4.76), M("adEngine", "#1c2028", DS));
  b.add(lathe([[5.35, 0.02], [5.2, 0.16], [4.95, 0.24], [4.78, 0.26]], 16), M("adSpin", "#c8ccd2", DS));
  // the bubble canopy over the pilot, a frame hoop and a dark anti-glare panel ahead of it
  { const c = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); c.scale(0.5, 0.62, 1.35); c.translate(0, 0.86, 0.9); b.add(c, glass());
    b.add(new THREE.TorusGeometry(0.5, 0.035, 6, 20, Math.PI).scale(1, 1.22, 1).translate(0, 0.86, 0.3), blueD);
    const ag = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, 0.6); ag.scale(0.72, 0.6, 1.6); ag.translate(0, 0.5, 2.8); b.add(ag, M("adAG", "#1e2838", DS)); }
  // the rear compartment's small side windows (both sides) behind the wing
  for (const s of [-1, 1]) { const w = new THREE.CircleGeometry(0.24, 16); w.rotateY(s * Math.PI / 2); w.translate(s * 0.7, 0.3, -1.25); b.add(w, glass());
    const st = new THREE.CircleGeometry(0.42, 28); st.rotateY(s * Math.PI / 2); st.translate(s * 0.6, 0.05, -2.9); b.add(st, starM()); }
  // wings: low, long and straight with a slight taper; the outer panels tip up a little (dihedral)
  for (const s of [-1, 1]) {
    // eastwood: a lighter top than the fuselage and a white star roundel on each wing top, so the planform reads from above
    const inner = wing(0.6 * s, 3.2 * s, 1.6, -1.25, 1.45, -1.05, 0.28); inner.translate(0, -0.5, 0); b.add(inner, wingM);
    const outer = wing(0, 4.45 * s, 1.45, -1.05, 1.1, -0.5, 0.2); outer.rotateZ(s * 0.1); outer.translate(3.2 * s, -0.5, 0); b.add(outer, wingM);
    { const st = new THREE.CircleGeometry(0.62, 28); st.rotateX(-Math.PI / 2); st.translate(5.0 * s, -0.5 + 0.12 + 1.8 * Math.sin(0.1), 0.25); b.add(st, starM()); }
    // a rounded tip
    const tip = new THREE.SphereGeometry(1, 12, 8); tip.scale(0.14, 0.11, 0.82); tip.translate(7.62 * s, -0.5 + 4.45 * Math.sin(0.1), 0.3); b.add(tip, blue);
    // the tailplane
    const t = wing(0.2 * s, 2.75 * s, -4.4, -5.6, -4.85, -5.5, 0.14); t.translate(0, 0.05, 0); b.add(t, blue); }
  // the tall fin and rudder
  { const f = panel([[-4.0, 0], [-5.1, 2.25], [-5.95, 2.3], [-6.05, 0]], 0.16); f.rotateY(-Math.PI / 2); f.translate(0, 0.45, 0); b.add(f, blue); }
  // the prop: four blades with white tips (stopped), or a pale disc (spinning)
  if (prop === "spin") { const d = new THREE.Mesh(new THREE.CircleGeometry(2.05, 40), new THREE.MeshBasicMaterial({ color: "#dfe6ee", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); d.position.set(0, 0, 5.05); d.layers.set(NOINK); G.add(d);
    const r = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.05, 40), new THREE.MeshBasicMaterial({ color: "#f4f0d8", transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })); r.position.set(0, 0, 5.06); r.layers.set(NOINK); G.add(r); }
  // eastwood fix (Anderson contact 1: stopped blades read as black poles): broad paddle blades in mid grey with yellow tips;
  // "bent" (after the ditching) curls each blade's outer half back
  else for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4, bend = prop === "bent" ? 0.9 : 0.18, bm = M("adBlade2", "#5a626e", DS);
    const sh = new THREE.Shape([new THREE.Vector2(-0.12, 0.2), new THREE.Vector2(0.12, 0.2), new THREE.Vector2(0.2, 0.75), new THREE.Vector2(0.17, 0.95), new THREE.Vector2(-0.17, 0.95), new THREE.Vector2(-0.2, 0.75)]);
    const r0 = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }); r0.translate(0, 0, -0.03); r0.rotateX(-0.18); r0.rotateZ(a); r0.translate(0, 0, 5.05); b.add(r0, bm);
    const sh2 = new THREE.Shape([new THREE.Vector2(-0.17, 0), new THREE.Vector2(0.17, 0), new THREE.Vector2(0.15, 0.5), new THREE.Vector2(0.08, 0.62), new THREE.Vector2(-0.08, 0.62), new THREE.Vector2(-0.15, 0.5)]);
    const r1 = new THREE.ExtrudeGeometry(sh2, { depth: 0.06, bevelEnabled: false }); r1.translate(0, 0, -0.03); r1.rotateX(-bend); r1.translate(0, 0.95, 0); r1.rotateX(-0.18); r1.rotateZ(a); r1.translate(0, 0, 5.05); b.add(r1, bm);
    const tp = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.15, 0.42), new THREE.Vector2(0.15, 0.42), new THREE.Vector2(0.08, 0.62), new THREE.Vector2(-0.08, 0.62)]), { depth: 0.07, bevelEnabled: false }); tp.translate(0, 0, -0.035); tp.rotateX(-bend); tp.translate(0, 0.95, 0); tp.rotateX(-0.18); tp.rotateZ(a); tp.translate(0, 0, 5.051); b.add(tp, M("adTip", "#f0e070", DS)); }
  // landing gear: two main legs under the inner wings, the tail wheel
  if (gear) { const tyre = M("adTyre", "#202024", DS);
    for (const s of [-1, 1]) { b.add(new THREE.BoxGeometry(0.14, 1.55, 0.18).translate(s * 2.3, -1.3, 0.7), blueD); b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16).rotateZ(Math.PI / 2).translate(s * 2.3, -2.05, 0.7), tyre); }
    b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 12).rotateZ(Math.PI / 2).translate(0, -0.62, -5.3), tyre); }
  b.build(G, true);
  const keyPoints = () => [new THREE.Vector3(0, 0, 5.4), new THREE.Vector3(0, 0, -6.0), new THREE.Vector3(7.7, -0.05, 0.3), new THREE.Vector3(-7.7, -0.05, 0.3), new THREE.Vector3(0, 2.75, -5.9)].map((v) => G.localToWorld(v));
  return { group: G, keyPoints };
};

/** an Essex-class carrier (simplified, about 260 m long): a long grey hull with a flared, pointed bow, the flight deck on top
 *  (dark planking, a white centre line, two catapult tracks at the bow, a deck-edge band), the island on the starboard side
 *  (local -x) with a funnel and a mast. Origin on the waterline under its middle, bow toward +z; the deck at y DECK_Y. */
export const DECK_Y = 16;
export const CARRIER = { L: 250, W: 30, islandX: -12.5, islandZ: 10 };
const deckTex = () => ctex("adDeck", 256, 2048, (g) => { g.fillStyle = "#4e4c48"; g.fillRect(0, 0, 256, 2048);
  for (let y = 0; y < 2048; y += 6) { g.fillStyle = `rgba(${(y * 37) % 2 ? 255 : 0},${(y * 37) % 2 ? 255 : 0},${(y * 37) % 2 ? 255 : 0},0.035)`; g.fillRect(0, y, 256, 3); }
  for (let x = 0; x < 256; x += 8) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(x, 0, 1, 2048); }
  g.fillStyle = "#e8e6dc"; for (let y = 60; y < 2000; y += 70) g.fillRect(126, y, 4, 40);            // the centre line, dashed
  g.fillStyle = "#e8e6dc"; g.fillRect(2, 0, 3, 2048); g.fillRect(251, 0, 3, 2048);                    // the deck edges
  g.fillStyle = "#2c2c2a"; g.fillRect(84, 0, 4, 330); g.fillRect(168, 0, 4, 330);                     // the two catapult tracks at the bow (top of the canvas)
  g.fillStyle = "#e8d060"; g.fillRect(80, 330, 12, 4); g.fillRect(164, 330, 12, 4); });
export const buildCarrier = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), hullM = M("adHull", "#7c848c", DS), hullD = M("adHullD", "#5c646c", DS), { L, W } = CARRIER, hl = L / 2;
  // the hull: a plan outline with a long pointed bow, extruded down from just under the deck to below the water
  const sh = new THREE.Shape([new THREE.Vector2(-W * 0.42, -hl), new THREE.Vector2(W * 0.42, -hl), new THREE.Vector2(W * 0.45, hl * 0.55), new THREE.Vector2(W * 0.2, hl * 0.92), new THREE.Vector2(0, hl), new THREE.Vector2(-W * 0.2, hl * 0.92), new THREE.Vector2(-W * 0.45, hl * 0.55)]);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: DECK_Y + 4, bevelEnabled: false }); hull.rotateX(-Math.PI / 2); hull.scale(1, 1, -1); hull.translate(0, -4, 0); b.add(hull, hullM);
  // a dark band along the hull just under the deck (the gallery deck's shadow) so the deck edge reads
  { const band = new THREE.ExtrudeGeometry(new THREE.Shape(sh.getPoints().map((p) => new THREE.Vector2(p.x * 1.02, p.y * 1.005))), { depth: 1.6, bevelEnabled: false }); band.rotateX(-Math.PI / 2); band.scale(1, 1, -1); band.translate(0, DECK_Y - 2.6, 0); b.add(band, hullD); }
  // the flight deck: a slab a little wider than the hull, overhanging it; the bow end follows the hull's taper
  { const ds = new THREE.Shape([new THREE.Vector2(-W / 2, -hl - 2), new THREE.Vector2(W / 2, -hl - 2), new THREE.Vector2(W / 2, hl * 0.6), new THREE.Vector2(W * 0.28, hl * 0.95), new THREE.Vector2(-W * 0.28, hl * 0.95), new THREE.Vector2(-W / 2, hl * 0.6)]);
    const dg = new THREE.ExtrudeGeometry(ds, { depth: 0.8, bevelEnabled: false }); dg.rotateX(-Math.PI / 2); dg.scale(1, 1, -1); dg.translate(0, DECK_Y - 0.8, 0);
    // UVs: the top face maps x across the canvas and z along it (bow at the canvas top)
    const pos = dg.attributes.position, uv = dg.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getZ(i) + hl + 2) / (L + 2) ); uv.needsUpdate = true;
    b.add(dg, lam("adDeckM", () => ({ map: deckTex() }))); }
  // the island on the starboard side: a long block, a bridge level with dark windows, the funnel and a lattice-less pole mast
  { const x = CARRIER.islandX, z = CARRIER.islandZ, isl = M("adIsland", "#8a929a", DS);
    b.add(B(x - 3.5, DECK_Y, z - 18, x + 1.5, DECK_Y + 9, z + 14), isl);
    b.add(B(x - 3.0, DECK_Y + 9, z - 6, x + 1.2, DECK_Y + 14, z + 10), isl);
    b.add(B(x - 3.1, DECK_Y + 11.2, z - 6.1, x + 1.3, DECK_Y + 12.4, z + 10.1), M("adBridgeW", "#26303a", DS));
    b.add(B(x - 3.2, DECK_Y + 9, z - 16, x + 0.8, DECK_Y + 19, z - 8), M("adFunnel", "#6e767e", DS));
    b.add(B(x - 3.25, DECK_Y + 18.2, z - 16.05, x + 0.85, DECK_Y + 19, z - 7.95), M("adFunnelT", "#2a2c30", DS));
    b.add(new THREE.CylinderGeometry(0.35, 0.45, 14, 8).translate(x - 1, DECK_Y + 21, z + 2), M("adMast", "#5a6068", DS));
    b.add(new THREE.BoxGeometry(6, 0.3, 0.3).translate(x - 1, DECK_Y + 25, z + 2), M("adMast", "#5a6068", DS)); }
  b.build(G, true); return G; };

/** an inflatable life raft: a fat yellow tube round a floor that rides clear of the water (Lake Mead's raft); a grab line round it.
 *  Origin on the water under its middle; its long axis along local z. */
export const buildRaft = (): THREE.Group => {
  const G = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.2, 12, 32), lam("adRaftM", () => ({ color: "#e8b228" }))); tube.rotation.x = Math.PI / 2; tube.scale.set(1, 1.35, 1); tube.position.y = 0.16; G.add(tube);
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.1, 28), lam("adRaftFl", () => ({ color: "#a08438" }))); fl.scale.set(1, 1, 1.35); fl.position.y = 0.05; G.add(fl);
  const ln = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.016, 4, 40), lam("adRaftLn", () => ({ color: "#3a3426" }))); ln.rotation.x = Math.PI / 2; ln.scale.set(1, 1.3, 1); ln.position.y = 0.24; G.add(ln);
  return G; };

// ---------------- the eastwood Short: the airliner on the river (Sully, 2016) ----------------
/** a twin-jet airliner (about 37 m long, 34 m span) afloat: a white round fuselage with a row of small dark windows and a dark
 *  cockpit glazing band, low swept wings with an engine pod under each, a tall fin with a blue tail band. Origin at its middle
 *  on the waterline (the belly sits just under it), nose toward +z. */
export const buildAirliner = (): THREE.Group => {
  const G = new THREE.Group(), b = new Batch(), wh = M("slWhite", "#eef0f2", DS), gr = M("slGrey", "#b8bec6", DS), tail = M("slTail", "#2a4a8a", DS), win = M("slWin", "#2a3440", DS);
  const y0 = 1.4;
  // the windows: a row of small dark squares each side, and the cockpit's dark band
  for (const s of [-1, 1]) { for (let z = -12; z <= 13; z += 1.2) b.add(new THREE.BoxGeometry(0.06, 0.32, 0.38).translate(s * 1.98, y0 + 0.35, z), win);
    b.add(new THREE.BoxGeometry(0.06, 0.08, 30).translate(s * 1.99, y0 - 0.25, 0), M("slStripe", "#2a4a8a", DS)); }
  b.add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, 0.9).scale(1.5, 0.5, 1.2).translate(0, y0 + 0.9, 16.6), win);
  // the wings: low, swept back, a little dihedral; an engine pod under each
  for (const s of [-1, 1]) { const w = wing(1.6 * s, 17 * s, 4, -2.5, -5.5, -7.2, 0.5); w.rotateZ(s * 0.06); w.translate(0, y0 - 1.1, 0); b.add(w, gr);
    const pod = lathe([[2.2, 0.85], [1.6, 0.95], [-1.4, 0.8], [-2.0, 0.5]], 18); pod.translate(s * 5.8, y0 - 2.0, 3.0); b.add(pod, wh);
    b.add(new THREE.CircleGeometry(0.78, 18).translate(s * 5.8, y0 - 2.0, 5.21), M("slFan", "#30343a", DS));
    const t = wing(0.6 * s, 6.2 * s, -14.5, -17.0, -17.2, -18.4, 0.25); t.translate(0, y0 + 0.4, 0); b.add(t, gr); }
  { const f = panel([[-13.5, 0], [-17.2, 7.0], [-19.0, 7.0], [-18.6, 0]], 0.3); f.rotateY(-Math.PI / 2); f.translate(0, y0 + 1.6, 0); b.add(f, tail); }
  b.add(lathe([[18.5, 0.05], [18.2, 0.9], [17.2, 1.7], [15, 2.0], [-12, 2.0], [-16, 1.4], [-18.5, 0.4]], 28).translate(0, y0, 0), wh);
  b.build(G, true); return G; };
