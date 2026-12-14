// The Navy blimp L-8 (a Goodyear L-class airship), built in code, toon-lit, with its ink outline (it must read as itself at
// phone size: the long silver envelope, NAVY and L-8 on its flanks, the four tail fins, the control car under it, an engine on
// an outrigger each side). The envelope can sag (it lost helium) and lie folded over a street (sag 1). The car has a real
// inside: the pilot's seat and wheel, the instrument panel, the radio, the stowed parachutes, the life raft, the empty pegs where
// the life jackets hung, and a door on its right side that can stand latched open.
import * as THREE from "three";
import { lam, boxGeo, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { slab } from "../bomber/b17";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BlimpPose, ENV_L, ENV_R, ENV_X, ENV_Y, CAR_L, CAR_W, CAR_H, DOOR_X0, DOOR_X1, DOOR_H, envR } from "./place";

const NS = 72, NA = 40;
/** the tail fins' trailing end (blimp frame x) */
const FIN_X0 = ENV_X - ENV_L / 2 + 1.2;
/** how far the deflated envelope falls over to the car's left (-z) when it lies in the street (Contact review 2: draped
 *  evenly over the car, its skin hid the car behind a grey wall) */
const LIE_Z = 4.6;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sst = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** the envelope's paint: doped silver with faint panel seams along it, NAVY and L-8 in black on both flanks (u along the
 *  length tail -> nose, v round it from the top: the right flank at v 0.25, the left at 0.75, drawn turned over there) */
const envTex = (words = true) => ctex(words ? "blEnv3" : "blEnvPlain", 4096, 2048, (g) => {
  const W = 4096, H = 2048;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#d6d9dc"); gr.addColorStop(0.5, "#c8ccd0"); gr.addColorStop(1, "#d6d9dc"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(120,126,134,0.22)"; g.lineWidth = 3; for (let i = 1; i < 24; i++) { g.beginPath(); g.moveTo(0, (i * H) / 24); g.lineTo(W, (i * H) / 24); g.stroke(); }
  g.strokeStyle = "rgba(120,126,134,0.12)"; for (let i = 1; i < 30; i++) { g.beginPath(); g.moveTo((i * W) / 30, 0); g.lineTo((i * W) / 30, H); g.stroke(); }
  const word = (txt: string, u: number, v: number, hgt: number, flip: boolean) => { g.save(); g.translate(u * W, v * H); if (flip) g.rotate(Math.PI);
    g.fillStyle = "#16181c"; g.font = `900 ${hgt}px Montserrat, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    // the texture is squeezed along the length (45 m over 4096 px, 36 m round over 2048): widen the letters to stay in proportion
    g.scale(4096 / 45 / (2048 / 36), 1); g.fillText(txt, 0, 0); g.restore(); };
  if (words) for (const [v, fl] of [[0.27, false], [0.73, true]] as [number, boolean][]) { word("NAVY", 0.56, v, 190, fl); word("L-8", 0.24, v, 190, fl); }
});
/** the radio's face: two round dials with lit needles, knobs, a grille */
export const radioTex = () => ctex("blRadio2", 512, 320, (g) => {
  // (Contact review 2: two round dials side by side read as a robot's face peering out of the windows) a long lit tuning
  // band across the top with its scale and red needle, a row of knobs and a red jewel lamp, a slotted speaker grille below
  g.fillStyle = "#3a3e40"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#1a1c1e"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
  g.fillStyle = "#101214"; g.fillRect(30, 28, 452, 92); g.fillStyle = "#f2c86a"; g.fillRect(38, 36, 436, 76);
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 3; for (let k = 0; k <= 30; k++) { const x = 50 + k * 13.8; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, k % 5 ? 58 : 72); g.stroke(); }
  g.fillStyle = "#3a2a1a"; g.font = "700 20px Arial"; g.textAlign = "center"; for (let k = 0; k <= 6; k++) g.fillText(String(2 + k * 2), 50 + k * 69, 100);
  g.strokeStyle = "#c8281e"; g.lineWidth = 7; g.beginPath(); g.moveTo(300, 34); g.lineTo(300, 114); g.stroke();
  for (const cx of [70, 160, 250, 340]) { g.fillStyle = "#1a1c1e"; g.beginPath(); g.arc(cx, 170, 24, 0, 7); g.fill(); g.fillStyle = "#8a8e90"; g.fillRect(cx - 4, 148, 8, 18); }
  g.fillStyle = "#101214"; g.beginPath(); g.arc(440, 170, 22, 0, 7); g.fill(); g.fillStyle = "#ff3a20"; g.beginPath(); g.arc(440, 170, 15, 0, 7); g.fill(); g.fillStyle = "#ffd0b0"; g.beginPath(); g.arc(435, 165, 5, 0, 7); g.fill();
  g.fillStyle = "#24282a"; for (let k = 0; k < 6; k++) g.fillRect(40, 214 + k * 15, 432, 7);
});
/** the instrument panel: round gauges on dark grey */
const panelTex = () => ctex("blPanel", 512, 256, (g) => {
  g.fillStyle = "#2e3234"; g.fillRect(0, 0, 512, 256);
  const dial = (x: number, y: number, r: number) => { g.fillStyle = "#101214"; g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.fill(); g.fillStyle = "#e8e4d8"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = "#101214"; g.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); g.lineTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * 0.6, y - r * 0.35); g.stroke(); };
  dial(90, 90, 52); dial(256, 90, 52); dial(422, 90, 52); dial(170, 200, 36); dial(342, 200, 36);
});
/** a parachute pack: olive canvas, a harness strap across it, a metal ring */
const chuteTex = () => ctex("blChute", 256, 256, (g) => {
  g.fillStyle = "#6e6a44"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#4a4830"; g.lineWidth = 6; g.strokeRect(12, 12, 232, 232);
  g.fillStyle = "#c8b888"; g.fillRect(0, 108, 256, 34); g.fillRect(108, 0, 34, 256); g.strokeStyle = "#d8d8d0"; g.lineWidth = 10; g.beginPath(); g.arc(125, 125, 26, 0, 7); g.stroke();
});

export class Blimp {
  g = new THREE.Group(); body = new THREE.Group();
  env: THREE.Mesh; fins = new THREE.Group(); car = new THREE.Group(); engines = new THREE.Group();
  cables = new THREE.Group(); hung = new THREE.Group(); dash: THREE.Object3D[] = []; pilotSeat: THREE.Object3D[] = []; board: THREE.Object3D[] = []; raft: THREE.Object3D[] = []; chutes: THREE.Object3D[] = []; radioSeat: THREE.Object3D[] = []; cushions: THREE.Mesh[] = []; seatL?: THREE.Material; seatLs?: THREE.Material; helm: THREE.Object3D[] = []; inside = new THREE.Group(); door = new THREE.Group(); props: THREE.Object3D[] = []; charges: THREE.Object3D[] = []; lamp: THREE.PointLight;
  private base: Float32Array; private lastSag = -1;
  constructor() {
    this.g.add(this.body);
    // ---- the envelope: rings along its length (NS) round its axis (NA), UVs along/round it ----
    const pos = new Float32Array((NS + 1) * (NA + 1) * 3), uv = new Float32Array((NS + 1) * (NA + 1) * 2), idx: number[] = [];
    this.base = new Float32Array((NS + 1) * (NA + 1) * 3);
    for (let i = 0; i <= NS; i++) { const u = i / NS, x = ENV_X - ENV_L / 2 + u * ENV_L * 0.9999 + 0.00005 * ENV_L, r = Math.max(0.05, envR(x));
      for (let k = 0; k <= NA; k++) { const a = (k / NA) * Math.PI * 2, j = i * (NA + 1) + k;
        this.base.set([x, ENV_Y + Math.cos(a) * r, Math.sin(a) * r], j * 3); uv.set([u, 1 - k / NA], j * 2); } }
    pos.set(this.base);
    for (let i = 0; i < NS; i++) for (let k = 0; k < NA; k++) { const a = i * (NA + 1) + k, b = a + 1, c = a + NA + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); eg.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); eg.setIndex(idx); eg.computeVertexNormals();
    const etx = envTex(); etx.wrapS = etx.wrapT = THREE.ClampToEdgeWrapping; etx.anisotropy = 8;
    this.env = new THREE.Mesh(eg, lam("blEnvM", () => ({ map: etx, side: THREE.DoubleSide })));
    this.envMaps = [etx, envTex(false)]; this.envMaps[1].wrapS = this.envMaps[1].wrapT = THREE.ClampToEdgeWrapping; this.envMaps[1].anisotropy = 8;
    this.env.castShadow = this.env.receiveShadow = true; this.body.add(this.env);
    // the nose cap and its battens: a darker cone at the very front, where the mast's cup takes hold
    { const nx = ENV_X + ENV_L / 2; const cap = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam("blNoseM", () => ({ color: "#c2c6ca" })));
      cap.rotation.z = -Math.PI / 2; cap.position.set(nx - 0.7, ENV_Y, 0); cap.scale.set(1, 0.6, 1); this.body.add(cap); this.nose = cap; }
    // ---- four tail fins, a cross, each with its hinged rudder or elevator in a darker shade ----
    { const fm = lam("blFinM", () => ({ color: "#c6cacf", side: THREE.DoubleSide })), rm = lam("blRudM", () => ({ color: "#9aa0a6", side: THREE.DoubleSide }));
      const x0 = FIN_X0, x1 = x0 + 8.5;
      for (let k = 0; k < 4; k++) { const fin = new THREE.Group();
        const r0 = envR(x0 + 1.6) * 0.95, r1 = envR(x0 + 0.3) * 0.95, tip = r0 + 3.6;
        fin.add(new THREE.Mesh(slab([x1, x0 + 1.6, r0, 0, 0.22], [x1 - 3.2, x0 + 1.6, tip, 0, 0.12]), fm));
        fin.add(new THREE.Mesh(slab([x0 + 1.6, x0 + 0.2, r1, 0, 0.12], [x0 + 1.6, x0 + 0.5, tip, 0, 0.08]), rm));
        fin.children.forEach((c) => { (c as THREE.Mesh).castShadow = true; });
        // (Contact review 4, #1 A) each fin rolls about the envelope's own axis (the group's x axis), not about the car's floor:
        // rolled about the floor, the X turned the whole tail unit 6 m off the envelope and it lay beside it as loose boards
        fin.rotation.x = Math.PI / 2 + (k * Math.PI) / 2; fin.userData.r0 = fin.rotation.x; this.fins.add(fin); }
      this.fins.position.y = ENV_Y; this.body.add(this.fins); }
    // ---- the control car ----
    this.buildCar();
    this.body.add(this.car);
    // the car hangs from the envelope: a faired curtain strip along the envelope's belly and the suspension cables down to
    // the car's roof (Contact review 1: with a gap and nothing joining them the car read as floating under the envelope)
    { const cm = lam("blCable", () => ({ color: "#3a3e44" })), hl = CAR_L / 2, hw = CAR_W / 2;
      const cab = (a: THREE.Vector3, b: THREE.Vector3, r = 0.03) => { const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), cm); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); this.cables.add(c); };
      const bot = (x: number, z: number) => V(x, ENV_Y - Math.sqrt(Math.max(0, envR(x) ** 2 - z * z)) + 0.05, z);
      for (const x of [-hl + 0.4, -1.2, 0.9, hl - 1.0]) for (const s of [-1, 1]) { const top = V(x, CAR_H + 0.08, s * hw * 0.85);
        cab(top, bot(x - 1.6, s * 1.5)); cab(top, bot(x + 1.6, s * 1.5)); }
      const strip = new THREE.Mesh(boxGeo(V(-hl - 2.5, -0.12, -0.18), V(hl + 2.0, 0.12, 0.18)), lam("blCurtain", () => ({ color: "#a8adb2" }))); strip.position.y = ENV_Y - envR(0) + 0.08; this.cables.add(strip);
      this.cables.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); this.body.add(this.cables); }
    this.lamp = new THREE.PointLight("#fff1d8", 0, 6, 1.6); this.lamp.position.set(0.6, 1.75, 0); this.car.add(this.lamp);
  }
  private nose!: THREE.Mesh;
  private envMaps: THREE.Texture[] = [];

  private buildCar() {
    const C = this.car, sk = lam("blCarM", () => ({ color: "#c4c8cc", side: THREE.DoubleSide })), dk = lam("blCarDk", () => ({ color: "#5a6068" })), fl = lam("blFloor", () => ({ color: "#55534e" }));
    const hl = CAR_L / 2, hw = CAR_W / 2, wy0 = 0.95, wy1 = 1.62;
    const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = C) => { const ms = new THREE.Mesh(g, m); ms.castShadow = ms.receiveShadow = true; to.add(ms); return ms; };
    // floor, roof, the lower walls, the band over the windows, window posts; the door's gap on the right
    // (Contact review 3, round 4: the sun through the windows threw pale dashed patches and triangles on the floor that read as
    // painted road markings) the floor takes no sun shadows, so it is one even tone with no window-shaped light patches on it
    add(boxGeo(V(-hl, -0.08, -hw), V(hl - 0.6, 0.02, hw)), fl).receiveShadow = false;
    add(boxGeo(V(-hl, CAR_H, -hw), V(hl - 0.6, CAR_H + 0.08, hw)), sk);
    for (const s of [-1, 1]) { const z = s * hw;
      const segs: [number, number][] = s > 0 ? [[-hl, DOOR_X0], [DOOR_X1, hl - 0.6]] : [[-hl, hl - 0.6]];
      for (const [a, b] of segs) add(boxGeo(V(a, 0, z - 0.04), V(b, wy0, z + 0.04)), sk);
      add(boxGeo(V(-hl, wy1, z - 0.04), V(hl - 0.6, CAR_H, z + 0.04)), sk);
      if (s > 0) add(boxGeo(V(DOOR_X0, DOOR_H, z - 0.04), V(DOOR_X1, wy1, z + 0.04)), sk);
      for (let x = -hl; x <= hl - 0.6 + 0.01; x += 0.95) { if (s > 0 && x > DOOR_X0 - 0.1 && x < DOOR_X1 + 0.1) continue; add(boxGeo(V(x - 0.05, wy0, z - 0.05), V(x + 0.05, wy1, z + 0.05)), dk); }
      if (s > 0) for (const x of [DOOR_X0, DOOR_X1]) add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, DOOR_H, z + 0.05)), dk);
      for (const [a, b] of segs) add(boxGeo(V(a, wy0 - 0.05, z - 0.06), V(b, wy0, z + 0.06)), dk); }
    // the back wall, and behind it a tapered tail fairing (Contact review 2: a square back end read as a bus or a rail car)
    add(boxGeo(V(-hl - 0.04, 0, -hw), V(-hl + 0.04, CAR_H, hw)), sk);
    { const T = 1.4, tail = new THREE.Shape(); tail.moveTo(-hl, -0.06); tail.quadraticCurveTo(-hl - T * 0.7, 0.3, -hl - T, 0.95); tail.quadraticCurveTo(-hl - T * 0.75, CAR_H - 0.05, -hl, CAR_H + 0.08); tail.closePath();
      const tg = new THREE.ExtrudeGeometry(tail, { depth: CAR_W, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 3, curveSegments: 10 }); tg.translate(0, 0, -hw);
      const tm = add(tg, sk); tm.scale.set(1, 1, 1); }
    // (Contact review 3: a flat slanted nose plate, a floor plank sticking out under it and square edges read as a bus or an RV)
    // the L-8's own car: a rounded boat-shaped hull. A lofted bow, round in plan and in profile, skinned below and glazed above
    // with curved dark frames; a rounded keel under the floor along the whole car; the roof's edges rounded over.
    const loft = (n: number, m: number, ring: (t: number, a: number) => [number, number, number], mat: THREE.Material, layer = -1) => {
      const pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) pos.push(...ring(i / n, k / m));
      for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + 1, c = a + m + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const ms = new THREE.Mesh(g, mat); if (layer >= 0) ms.layers.set(layer); else { ms.castShadow = ms.receiveShadow = true; } C.add(ms); return ms; };
    const se = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
    const n0 = hl - 0.6, BL = 1.15, yB = -0.24, yT = CAR_H + 0.08; // the bow runs from n0 to n0 + BL
    // a bow ring at t (0 at the body, 1 at the tip), angle a (0 top, 0.5 the right side, 1 the bottom, 1.5 the left side, in turns)
    const bowRing = (t: number, a: number): [number, number, number] => { const tt = Math.min(t, 0.999);
      const w = hw * Math.pow(1 - tt * tt, 0.5), yb = yB + 0.55 * tt * tt, yt = yT - 0.75 * tt * tt, yc = (yb + yt) / 2, h = (yt - yb) / 2, ex = 0.25 + 0.55 * tt;
      const an = a * Math.PI * 2; return [n0 + BL * tt, yc + h * se(Math.cos(an), ex), w * se(Math.sin(an), ex)]; };
    const GL0 = 0.06, GL1 = 0.25; // the glazed band round the bow: from near the top down to the side's middle (in turns)
    loft(16, 12, (t, k) => bowRing(t, 0.25 + 0.5 * k + 0.0001), sk); // the lower half: skin
    for (const [a0, a1] of [[GL1, 0.25], [0.75, 1 - GL1]]) loft(16, 3, (t, k) => bowRing(t, a0 + (a1 - a0) * k), sk);
    loft(16, 4, (t, k) => bowRing(t, -GL0 + 2 * GL0 * k), sk); // the roof's strip, forward over the glass
    const bowGlass = new THREE.MeshBasicMaterial({ color: "#9cc0d8", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    for (const [a0, a1] of [[GL0, GL1], [1 - GL1, 1 - GL0]]) loft(16, 6, (t, k) => bowRing(t, a0 + (a1 - a0) * k), bowGlass, NOINK);
    { const fm = lam("blFrame", () => ({ color: "#3e444c" }));
      const tube = (pts: THREE.Vector3[], r = 0.028) => { const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 6, false); const ms = new THREE.Mesh(tg, fm); ms.castShadow = true; C.add(ms); };
      for (const a of [GL0, (GL0 + GL1) / 2, GL1, 1 - GL1, 1 - (GL0 + GL1) / 2, 1 - GL0]) tube(Array.from({ length: 13 }, (_, i) => V(...bowRing(Math.min(0.97, i / 12), a))));
      for (const t of [0.02, 0.4, 0.72]) for (const [a0, a1] of [[GL0, GL1], [1 - GL1, 1 - GL0]]) tube(Array.from({ length: 7 }, (_, i) => V(...bowRing(t, a0 + ((a1 - a0) * i) / 6))));
    }
    // the floor inside the bow, kept inside its skin (no plank under the nose)
    add(boxGeo(V(n0, -0.08, -hw + 0.1), V(n0 + 0.45, 0.02, hw - 0.1)), fl).receiveShadow = false;
    // (Contact review 3, round 4: a straight skirt along the whole car under a straight window row still read as a bus) the
    // hull under the floor is a boat's: a deep rounded belly whose keel line curves up toward the tail and into the bow (the
    // L-class car was built to float), round in section in the middle, squaring off only where it meets the bow
    loft(36, 18, (t, k) => { const x = -hl + (n0 + 0.01 + hl) * t, d = 0.56 * Math.max(0.12, 1 - ((t - 0.55) / 0.6) ** 2), e = 0.75 - 0.5 * sst(0.82, 1, t), an = Math.PI * k;
      return [x, 0.0 - d * se(Math.sin(an), e), (hw + 0.045) * se(Math.cos(an), e)]; }, sk);
    // the roof's edges rounded over: a low curved top along the body
    loft(30, 12, (t, k) => { const x = -hl + (n0 + 0.01 + hl) * t, an = Math.PI * k, tp = Math.min(1, t / 0.12, (1 - t) / 0.12);
      return [x, yT - 0.02 + 0.3 * tp * Math.pow(Math.sin(an), 0.6), hw * 1.02 * Math.cos(an)]; }, sk);
    // glass: faintly tinted, see-through, never inked (the inside reads through it; Lake Mead rule: a vehicle's inside shows
    // frames, glazing and controls)
    { const gm = new THREE.MeshBasicMaterial({ color: "#9cc0d8", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
      const pane = (w: number, h: number, x: number, y: number, z: number, ry: number, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gm); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.layers.set(NOINK); C.add(m); };
      pane(CAR_L - 0.6, wy1 - wy0, -0.3, (wy0 + wy1) / 2, -hw, 0);
      for (const [a, b] of [[-hl, DOOR_X0], [DOOR_X1, hl - 0.6]]) pane(b - a, wy1 - wy0, (a + b) / 2, (wy0 + wy1) / 2, hw, 0);
    }
    // (Contact review 3, round 4: one long even row of square windows read as a bus) aft of the door the window band is closed
    // skin with a row of three round portholes a side, as on a boat; the square windows stay forward, where the crew sat
    { const xa = DOOR_X0 - 0.12, pm = lam("blPort", () => ({ color: "#8fa8b8" })), rim = lam("blPortRim", () => ({ color: "#4a5058" }));
      for (const s of [-1, 1]) { const z = s * hw;
        add(boxGeo(V(-hl, wy0 - 0.02, z - 0.065), V(xa, wy1 + 0.02, z + 0.065)), sk);
        // (outside only: from inside, cut-off rings at the frame edges read as odd shapes in the close interior shots)
        for (const x of [-2.76, -2.38, -2.0]) for (const zs of [s]) { const zz = z + zs * 0.07;
          const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 8, 24), rim); r.position.set(x, (wy0 + wy1) / 2, zz); r.castShadow = true; C.add(r);
          const g = new THREE.Mesh(new THREE.CircleGeometry(0.118, 24), pm); g.position.set(x, (wy0 + wy1) / 2, zz - zs * 0.004); if (zs < 0) g.rotation.y = Math.PI; C.add(g); } } }
    // a single landing wheel under the car
    { const wh = add(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16), lam("blTyre", () => ({ color: "#2a2a2c" }))); wh.rotation.x = Math.PI / 2; wh.position.set(0.4, -0.3, 0); }
    // the door: hinged on its front edge, swinging aft and out against the side
    { const dm = lam("blDoorM", () => ({ color: "#b8bcc2", side: THREE.DoubleSide })); const w = DOOR_X1 - DOOR_X0;
      const leaf = add(boxGeo(V(-w, 0.02, -0.03), V(0, DOOR_H - 0.02, 0.03)), dm, this.door);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, 0.45), lam("blDoorWin", () => ({ color: "#3a4a58" }))); win.position.set(-w / 2, 1.3, 0.035); this.door.add(win);
      const win2 = win.clone(); win2.position.z = -0.035; win2.rotation.y = Math.PI; this.door.add(win2); void leaf;
      // it reads as a door: a darker inset panel round its window, a brass handle on both faces near its free edge, two hinges
      const trim = lam("blDoorTrim", () => ({ color: "#4a5058" })), brass = lam("blBrass", () => ({ color: "#c8a040" }));
      for (const zz of [0.036, -0.036]) { const fr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.72, 0.58), trim); fr.position.set(-w / 2, 1.3, zz * 0.98); if (zz < 0) fr.rotation.y = Math.PI; this.door.add(fr);
        const w3 = win.clone(); w3.position.set(-w / 2, 1.3, zz * 1.02); if (zz < 0) w3.rotation.y = Math.PI; this.door.add(w3);
        const lo = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.72, 0.62), trim); lo.position.set(-w / 2, 0.5, zz * 0.98); if (zz < 0) lo.rotation.y = Math.PI; this.door.add(lo);
        const lo2 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, 0.5), dm); lo2.position.set(-w / 2, 0.5, zz * 1.02); if (zz < 0) lo2.rotation.y = Math.PI; this.door.add(lo2);
        const hd = new THREE.Mesh(boxGeo(V(-0.09, -0.015, -0.015), V(0.02, 0.015, 0.015)), trim); hd.position.set(-w + 0.12, 0.98, zz * 2.4); this.door.add(hd);
        const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8), trim); kn.rotation.x = Math.PI / 2; kn.position.set(-w + 0.12, 0.98, zz * 1.6); this.door.add(kn); }
      for (const y of [0.35, 1.45]) { const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 8), trim); hg.position.set(0.01, y, 0); this.door.add(hg); }
      // the opening's frame: a raised dark surround, a sill and a fold-down step under it
      add(boxGeo(V(DOOR_X0 - 0.12, 0, hw - 0.02), V(DOOR_X0, DOOR_H + 0.1, hw + 0.09)), trim); add(boxGeo(V(DOOR_X1, 0, hw - 0.02), V(DOOR_X1 + 0.12, DOOR_H + 0.1, hw + 0.09)), trim);
      add(boxGeo(V(DOOR_X0 - 0.12, DOOR_H, hw - 0.02), V(DOOR_X1 + 0.12, DOOR_H + 0.1, hw + 0.09)), trim);
      add(boxGeo(V(DOOR_X0 - 0.05, -0.02, hw - 0.02), V(DOOR_X1 + 0.05, 0.03, hw + 0.12)), trim);
      add(boxGeo(V(DOOR_X0 + 0.08, -0.36, hw + 0.08), V(DOOR_X1 - 0.08, -0.32, hw + 0.36)), trim);
      for (const x of [DOOR_X0 + 0.1, DOOR_X1 - 0.1]) add(boxGeo(V(x - 0.02, -0.34, hw + 0.06), V(x + 0.02, 0.0, hw + 0.1)), trim);
      this.door.position.set(DOOR_X1, 0, hw + 0.03); C.add(this.door); }
    // ---- outriggers: an engine either side, a two-blade prop at its front ----
    { const nm = lam("blNac", () => ({ color: "#8e949a" })), pm = lam("blProp", () => ({ color: "#2a2a2c" }));
      for (const s of [-1, 1]) { const e = new THREE.Group();
        add(boxGeo(V(0.45, 1.0, s > 0 ? hw : -hw - 1.5), V(0.75, 1.12, s > 0 ? hw + 1.5 : -hw)), dk, e);
        add(boxGeo(V(0.55, 0.3, s > 0 ? hw : -hw - 1.4), V(0.65, 0.4, s > 0 ? hw + 1.4 : -hw)), dk, e);
        const nac = add(new THREE.CylinderGeometry(0.36, 0.3, 1.5, 16), nm, e); nac.rotation.z = Math.PI / 2; nac.position.set(0.6, 0.95, s * (hw + 1.75));
        const spin = new THREE.Group(); spin.position.set(1.42, 0.95, s * (hw + 1.75));
        const hub = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), nm); spin.add(hub);
        const bl = new THREE.Mesh(boxGeo(V(-0.03, -1.05, -0.08), V(0.03, 1.05, 0.08)), pm); bl.castShadow = true; spin.add(bl);
        e.add(spin); this.props.push(spin); this.engines.add(e);
        // a depth charge on its rack against the car's side, aft of the engine
        const ch = new THREE.Group(); const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 18), lam("blCharge", () => ({ color: "#3e4a3a" }))); cy.rotation.z = Math.PI / 2; cy.castShadow = true; ch.add(cy);
        for (const dx of [-0.43, 0.43]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 20), dk); rim.rotation.y = Math.PI / 2; rim.position.x = dx; ch.add(rim); }
        ch.position.set(-2.4, 0.42, s * (hw + 0.34)); this.engines.add(ch); this.charges.push(ch); }
      C.add(this.engines); }
    // ---- the inside ----
    const I = this.inside, seatM = lam("blSeat", () => ({ color: "#5a3e2c" })), metal = lam("blMetal", () => ({ color: "#6e747a" }));
    // a seat: a rounded tan leather cushion and back with a darker welt, on a metal pedestal with a foot ring
    const seatL = lam("blSeatL", () => ({ color: "#9a6a44" })), seatW = lam("blSeatW", () => ({ color: "#5a3a24" }));
    const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);
    // seatLs: the cushion's even shaded brown for shots that take the sun off the cushions (seatShade)
    this.seatL = seatL; this.seatLs = lam("blSeatLs", () => ({ color: "#4e3626" }));
    const seat = (x: number, z: number, keep?: THREE.Object3D[]) => { const c = add(rb(0.5, 0.12, 0.5, 0.05), seatL, I); c.position.set(x, 0.48, z); this.cushions.push(c);
      const bk = add(rb(0.1, 0.62, 0.48, 0.045), seatL, I); bk.position.set(x - 0.27, 0.86, z); bk.rotation.z = -0.12;
      const wl = add(rb(0.12, 0.08, 0.5, 0.03), seatW, I); wl.position.set(x - 0.29, 1.17, z); wl.rotation.z = -0.12;
      const pd = add(boxGeo(V(x - 0.05, 0.02, z - 0.05), V(x + 0.05, 0.42, z + 0.05)), metal, I);
      const ring = add(new THREE.TorusGeometry(0.16, 0.02, 6, 18), metal, I); ring.rotation.x = Math.PI / 2; ring.position.set(x, 0.18, z);
      const ft = add(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16), metal, I); ft.position.set(x, 0.02, z); void seatM; keep?.push(c, bk, wl, pd, ring, ft); };
    // the pilot's seat facing the nose, the rudder wheel ahead of him (the elevator wheel left out: it hid his face from the windows)
    seat(2.0, -0.1, this.pilotSeat); seat(0.75, -0.35, this.radioSeat);
    { const wm = lam("blWheel", () => ({ color: "#8a5a32" }));
      const n0h = I.children.length, rw = add(new THREE.TorusGeometry(0.2, 0.028, 8, 28), wm, I); rw.rotation.y = Math.PI / 2; rw.position.set(2.75, 1.0, -0.1); // the rudder wheel ahead
      add(boxGeo(V(2.72, 0.02, -0.15), V(2.82, 0.95, -0.05)), metal, I);
      // (Contact review 3: a plain ring facing him read as a car's steering wheel) a ship's helm: eight spokes through the rim,
      // each ending in a turned wooden handle, and a brass hub
      { const wood = lam("blHelmW", () => ({ color: "#8a5a32" })), hubM = lam("blBrass", () => ({ color: "#c8a040" }));
        for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, sp = add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), wood, I); sp.position.set(2.75, 1.0, -0.1); sp.rotation.x = a;
          const hd = add(new THREE.CylinderGeometry(0.024, 0.018, 0.09, 8), wood, I); hd.position.set(2.75, 1.0 + Math.cos(a) * 0.29, -0.1 + Math.sin(a) * 0.29); hd.rotation.x = a; }
        const hub = add(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 12), hubM, I); hub.rotation.z = Math.PI / 2; hub.position.set(2.75, 1.0, -0.1); }
      this.helm.push(...I.children.slice(n0h));
      // the instrument panel under the windscreen, tipped up toward him
      const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.62), lam("blPanelM", () => ({ map: panelTex() }))); pn.position.set(3.0, 1.12, -0.1); pn.rotation.set(0, -Math.PI / 2, 0); pn.rotateX(-0.45); I.add(pn);
      this.dash.push(pn, add(boxGeo(V(2.95, 0.02, -0.75), V(3.2, 0.86, 0.6)), dk, I)); }
    // the radio on its shelf on the left wall beside Adams's seat, its dials lit
    { add(boxGeo(V(0.35, 0.72, -hw + 0.04), V(1.25, 0.8, -hw + 0.55)), dk, I);
      add(boxGeo(V(0.42, 0.8, -hw + 0.06), V(1.18, 1.42, -hw + 0.46)), lam("blRadioB", () => ({ color: "#3a3e40" })), I);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.46), new THREE.MeshBasicMaterial({ map: radioTex(), toneMapped: true })); face.position.set(0.8, 1.11, -hw + 0.465); I.add(face); this.radioFace = face;
      // the power lamp: lit red (the radio worked), and a soft glow on the dials
      // (Contact review 2: a bare glowing ball read as a lamp with no fixture, sitting on heads) the jewel lamp is on the face
      // a headset hung on a hook at the radio's side and the hand microphone on its clip (shown when nobody is using them)
      { const H = this.hung, bk = lam("blHead", () => ({ color: "#26262a" }));
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 16, Math.PI), bk); band.position.set(1.32, 1.18, -hw + 0.3); band.rotation.y = Math.PI / 2; H.add(band);
        for (const dz of [-0.11, 0.11]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), bk); cup.rotation.z = Math.PI / 2; cup.position.set(1.32, 1.17, -hw + 0.3 + dz); H.add(cup); }
        const hook = new THREE.Mesh(boxGeo(V(1.18, 1.27, -hw + 0.28), V(1.34, 1.3, -hw + 0.32)), bk); H.add(hook);
        const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.15, 12), bk); mic.position.set(0.3, 1.1, -hw + 0.4); H.add(mic);
        const mh = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), lam("blChrome", () => ({ color: "#e4e6ea" }))); mh.position.set(0.3, 1.2, -hw + 0.4); H.add(mh);
        const clip = new THREE.Mesh(boxGeo(V(0.27, 1.02, -hw + 0.44), V(0.42, 1.06, -hw + 0.47)), bk); H.add(clip);
        H.traverse((o) => { (o as THREE.Mesh).castShadow = true; }); I.add(H); }
      const glow = new THREE.PointLight("#ffcc88", 0.6, 1.2, 2); glow.position.set(0.8, 1.15, -hw + 0.75); I.add(glow); }
    // three parachute packs on a rack on the left wall aft: soft rounded olive packs, the harness straps hanging below each with
    // its steel buckles, a chrome ripcord handle on the front (Contact review 1: square packs read as crates)
    { const n0c = I.children.length, cm = lam("blChuteM", () => ({ color: "#7d7a48" })), strap = lam("blStrapW", () => ({ color: "#4a4428" })), chrome = lam("blChrome", () => ({ color: "#e4e6ea" }));
      add(boxGeo(V(-3.0, 0.98, -hw + 0.02), V(-1.1, 1.03, -hw + 0.5)), dk, I);
      for (const x of [-2.9, -1.2]) add(boxGeo(V(x - 0.03, 0.82, -hw + 0.02), V(x + 0.03, 1.0, -hw + 0.45)), dk, I);
      for (let k = 0; k < 3; k++) { const x = -2.7 + k * 0.62;
        const pk = add(rb(0.5, 0.4, 0.36, 0.11), cm, I); pk.position.set(x, 1.24, -hw + 0.25);
        const st = add(boxGeo(V(-0.025, -0.2, -0.004), V(0.025, 0.2, 0.004)), strap, I); st.position.set(x - 0.12, 1.24, -hw + 0.435);
        const st2 = st.clone(); st2.position.x = x + 0.12; I.add(st2);
        const rc = add(new THREE.TorusGeometry(0.045, 0.012, 6, 14), chrome, I); rc.position.set(x + 0.12, 1.16, -hw + 0.445);
        for (const dx of [-0.14, 0.14]) { const leg = add(boxGeo(V(-0.035, -0.32, -0.006), V(0.035, 0, 0.006)), strap, I); leg.position.set(x + dx, 1.05, -hw + 0.43); leg.rotation.z = dx * 0.6;
          const bk = add(boxGeo(V(-0.04, -0.03, -0.01), V(0.04, 0.03, 0.01)), chrome, I); bk.position.set(x + dx * 1.15, 0.77, -hw + 0.44); } }
      this.chutes.push(...I.children.slice(n0c)); }
    // the life raft: a yellow rubber raft folded into a fat rounded bundle on the floor aft, two wooden paddles and a CO2 bottle
    // strapped on top of it
    { const rm = lam("blRaftM", () => ({ color: "#f0b81e" })), wood = lam("blPaddle", () => ({ color: "#b07a44" })), st = lam("blStrap", () => ({ color: "#5a4a2a" }));
      const n0r = I.children.length, raft = add(rb(0.75, 0.42, 1.15, 0.16), rm, I); raft.position.set(-2.95, 0.23, 0.25);
      for (const dz of [-0.3, 0.3]) { const b2 = add(boxGeo(V(-0.4, -0.23, -0.035), V(0.4, 0.23, 0.035)), st, I); b2.position.set(-2.95, 0.23, 0.25 + dz); b2.scale.set(1.0, 1.0, 1); }
      for (const dx of [-0.16, 0.12]) { const sh = add(boxGeo(V(-0.025, -0.012, -0.55), V(0.025, 0.012, 0.3)), wood, I); sh.position.set(-2.95 + dx, 0.47, 0.25); sh.rotation.y = dx * 0.4;
        const bl = add(rb(0.17, 0.03, 0.34, 0.012), wood, I); bl.position.set(-2.95 + dx, 0.47, 0.25 + 0.47); bl.rotation.y = dx * 0.4; }
      const co2 = add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12), lam("blCO2", () => ({ color: "#3a4a6a" })), I); co2.rotation.x = Math.PI / 2; co2.position.set(-2.62, 0.3, 0.25); this.raft.push(...I.children.slice(n0r)); }
    // the life-jacket board on the right wall aft of the door: two stencilled jacket outlines, each under its hook; the hooks
    // are empty (the two men went with their jackets). (Contact review 3, round 4: a wide low board was cut by both frame edges,
    // had blank wall under it, and its painted "LIFE JACKETS" title repeated the caption and was no verified label) a tall
    // board from near the floor to the window band, the two outlines one above the other, and no writing on it, so the close
    // shot holds the whole board in the 9:16 frame and its lower part fills the bottom of the picture
    { const BW = 0.8, BH = 1.2, BX = -2.07, BY0 = 0.08, BZ = hw - 0.09, PX = 384, PY = 576, ppy = PY / BH;
      // (Contact review 4, #18 B: two narrow lobes split down the middle read as shoe soles or footprints) each outline is now a
      // whole vest's silhouette: two shoulder straps either side of a deep V neck, scooped armholes, a broad body with rounded
      // hem corners, a closed front with a dashed centre seam, two buckled straps across and a collar band round the V
      const VS = 0.86, vest = (g: CanvasRenderingContext2D, cx: number, oy: number) => { const Y = (y: number) => oy + y * VS, X = (x: number) => cx + x * VS;
        const path = () => { g.beginPath(); g.moveTo(X(-30), Y(0)); g.lineTo(X(0), Y(118)); g.lineTo(X(30), Y(0)); g.lineTo(X(66), Y(0)); g.lineTo(X(70), Y(34));
          g.quadraticCurveTo(X(74), Y(112), X(128), Y(118)); g.lineTo(X(128), Y(262)); g.quadraticCurveTo(X(128), Y(290), X(100), Y(290)); g.lineTo(X(-100), Y(290));
          g.quadraticCurveTo(X(-128), Y(290), X(-128), Y(262)); g.lineTo(X(-128), Y(118)); g.quadraticCurveTo(X(-74), Y(112), X(-70), Y(34)); g.lineTo(X(-66), Y(0)); g.closePath(); };
        path(); g.fillStyle = "rgba(232,182,42,0.34)"; g.fill();
        g.strokeStyle = "#f0c030"; g.lineWidth = 10; g.lineJoin = "round"; g.setLineDash([26, 10]); path(); g.stroke();
        // the collar band round the V and the shoulder seams
        g.lineWidth = 6; g.setLineDash([14, 8]); g.beginPath(); g.moveTo(X(-48), Y(0)); g.lineTo(X(0), Y(150)); g.lineTo(X(48), Y(0)); g.stroke();
        // the closed front's centre seam, from the V to the hem
        g.beginPath(); g.moveTo(X(0), Y(150)); g.lineTo(X(0), Y(290)); g.stroke(); g.setLineDash([]);
        // two buckled straps across the body
        g.strokeStyle = "rgba(240,192,48,0.9)"; g.lineWidth = 8; for (const y of [190, 245]) { g.beginPath(); g.moveTo(X(-124), Y(y)); g.lineTo(X(124), Y(y)); g.stroke(); g.strokeRect(X(-13), Y(y - 11), 26 * VS, 22 * VS); } };
      const tops = [24, 300];
      const bt = ctex("blJacketBoard2", PX, PY, (g) => { g.fillStyle = "#8a8f86"; g.fillRect(0, 0, PX, PY); g.strokeStyle = "#4a4e48"; g.lineWidth = 10; g.strokeRect(5, 5, PX - 10, PY - 10);
        for (const ty of tops) vest(g, PX / 2, ty); });
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), lam("blJBoardM", () => ({ map: bt }))); bd.position.set(BX, BY0 + BH / 2, BZ); bd.rotation.y = Math.PI; I.add(bd); this.board.push(bd);
      const hm = lam("blBrass", () => ({ color: "#c8a040" }));
      for (const ty of tops) { const y = BY0 + BH - (ty - 4) / ppy, st = add(boxGeo(V(BX - 0.015, y - 0.03, BZ - 0.07), V(BX + 0.015, y, BZ)), hm, I);
        const tip = add(boxGeo(V(BX - 0.015, y, BZ - 0.08), V(BX + 0.015, y + 0.05, BZ - 0.05)), hm, I); this.board.push(st, tip); } }
    C.add(I);
  }
  radioFace!: THREE.Mesh;

  /** the envelope's shape for a sag: squashed, folded down in the middle into a V, creased and wrinkled; the bottom never
   *  drops through the car's roof */
  private shape(k: number) {
    const P = this.env.geometry.attributes.position as THREE.BufferAttribute, b = this.base;
    for (let i = 0; i <= NS; i++) { const u = i / NS;
      for (let a = 0; a <= NA; a++) { const j = i * (NA + 1) + a, x = b[j * 3], y0 = b[j * 3 + 1] - ENV_Y, z0 = b[j * 3 + 2], ang = (a / NA) * Math.PI * 2, ca = Math.cos(ang);
        if (k <= 0) { P.setXYZ(j, x, b[j * 3 + 1], z0); continue; }
        const mid = Math.sin(Math.PI * u), wr = 1 + k * 0.035 * Math.sin(ang * 7 + u * 23) * Math.sin(u * 37 + ang * 2) * mid;
        let y = y0 * (1 - 0.32 * k * mid) * wr, z = z0 * (1 + 0.1 * k * mid) * wr;
        const e2 = (2 * u - 1) ** 2; y -= k * (3.4 * (1 - e2) + 4.6 * e2 * e2); // the middle sinks, and lying in the street the nose and tail droop down too
        { const ax = Math.abs(x), r0 = CAR_L / 2 + 1, r1 = CAR_L / 2 + 7, sm = Math.min(1, Math.max(0, (ax - r0) / (r1 - r0))); y -= k * 2.2 * sm * sm * (3 - 2 * sm); } // away from the car the whole skin slumps onto the street
        y -= k * 0.9 * Math.max(0, ca) ** 2 * mid * (0.6 + 0.4 * Math.sin(u * 9)); // the top caves in
        z -= k * k * LIE_Z; // lying in the street the skin falls over to the car's left, so the car's right side and its door stay clear
        let Y = ENV_Y + y; const nearCar = Math.abs(x) < CAR_L / 2 + 0.6 && Math.abs(z) < CAR_W / 2 + 0.5;
        if (nearCar) Y = Math.max(Y, CAR_H + 0.15 + 0.05 * Math.abs(z));
        else Y = Math.max(Y, 0.25 + 0.1 * Math.abs(z) * k); // lying on the street: never through the ground under it
        P.setXYZ(j, x, Y, z); } }
    P.needsUpdate = true; this.env.geometry.computeVertexNormals(); this.env.geometry.computeBoundingSphere();
    // where the sagged skin's axis runs through the tail unit (the middle of two rings, at the fins' roots and near their
    // leading edges), so the fins stay set into the skin whatever the sag
    const ring = (x: number) => { const i = Math.round(((x - (ENV_X - ENV_L / 2)) / ENV_L) * NS); let y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let a = 0; a < NA; a++) { const j = i * (NA + 1) + a; y0 = Math.min(y0, P.getY(j)); y1 = Math.max(y1, P.getY(j)); z0 = Math.min(z0, P.getZ(j)); z1 = Math.max(z1, P.getZ(j)); }
      return [b[i * (NA + 1) * 3], (y0 + y1) / 2, (z0 + z1) / 2]; };
    this.tailAxis = [ring(FIN_X0 + 1.6), ring(FIN_X0 + 7.5)];
  }
  /** two points on the envelope's axis through the tail unit (blimp frame), for the fins */
  private tailAxis: number[][] = [[FIN_X0 + 1.6, ENV_Y, 0], [FIN_X0 + 7.5, ENV_Y, 0]];
  pose(q: BlimpPose, t: number) {
    this.g.position.set(...q.p); this.body.rotation.set(q.roll ?? 0, q.yaw, q.pitch ?? 0, "YZX");
    const sag = Math.round((q.sag ?? 0) * 40) / 40; if (sag !== this.lastSag) { this.shape(sag); this.lastSag = sag; }
    { const em = this.env.material as THREE.MeshLambertMaterial, want = this.envMaps[q.plain ? 1 : 0]; if (want && em.map !== want) { em.map = want; em.needsUpdate = true; } }
    const only = !!q.carOnly; this.env.visible = this.fins.visible = this.nose.visible = !only; this.cables.visible = !only && sag < 0.7; this.engines.visible = !only || !!q.withEngines;
    this.door.rotation.y = (q.door ?? 0) * 1.6; // swung out from the side (the leaf lies aft of the hinge when shut)
    this.props.forEach((p, i) => { p.rotation.x = q.prop ? q.prop * t * 31 + i * 0.9 : Math.PI / 2 + 0.9; }); // stopped: blades at a slant, so they read as a propeller
    const ch = q.charges ?? [true, true]; this.charges.forEach((c, i) => { c.visible = !only && ch[i]; });
    this.lamp.intensity = q.inside ? 2.2 : 0; this.hung.visible = !!q.hung; for (const d of this.dash) d.visible = !q.noDash; for (const d of this.pilotSeat) d.visible = !q.noPilotSeat; for (const d of this.board) d.visible = !q.noBoard; for (const d of this.raft) d.visible = !q.noRaft; for (const d of this.helm) d.visible = !q.noHelm; for (const d of this.chutes) d.visible = !q.noChutes; for (const d of this.radioSeat) d.visible = !q.noRadioSeat;
    for (const c of this.cushions) { c.receiveShadow = !q.seatShade; c.material = (q.seatShade ? this.seatLs : this.seatL)!; }
    this.env.castShadow = !q.softShadow; this.fins.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = !q.softShadow; });
    // (Contact review 4, #1 A: the fins lay as loose white boards beside the tail) the tail unit sits on the sagged skin's own
    // axis, tilted with it; lying in the street the cross turns to an X (two fins up in a V), and the two lower fins splay out
    // only as far as lets their tips rest on the road, so the tail stands on them and nothing goes through the street
    { const [a, c] = this.tailAxis, sl = (c[1] - a[1]) / (c[0] - a[0]), an = Math.atan(sl);
      this.fins.rotation.set(0, 0, an); this.fins.position.set(a[0] - a[0] * Math.cos(an), a[1] - a[0] * Math.sin(an), a[2]);
      const tipR = envR(FIN_X0 + 1.6) * 0.95 + 3.6, h = a[1] - sl * 1.1 - (-0.62 + 0.15); // the aft tip's height over the road (blimp frame)
      const phi = Math.max(Math.PI / 4, Math.acos(Math.min(1, Math.max(0, h / tipR)))); // the lower fins' angle out from straight down
      this.fins.children.forEach((fn, i) => { const b = fn.userData.r0 as number;
        fn.rotation.x = i === 0 ? b + sag * phi : i === 3 ? b + sag * (Math.PI / 2 - phi) : b + sag * (i === 2 ? 0.35 : Math.PI / 4); }); }
    // (the upper right fin stands nearer upright, 20 degrees off: at 45 degrees it faced the high street camera edge-on and read
    // as a black slit along the tail)
    this.nose.position.y = Math.max(ENV_Y - sag * 6.8, 0.9); // the nose cap stays on the drooping nose
    this.nose.position.z = -sag * sag * LIE_Z;
  }
  /** key points of the whole blimp in its own frame, for the "whole in frame" check */
  static keyPoints(): [string, [number, number, number]][] {
    const t = ENV_X - ENV_L / 2, n = ENV_X + ENV_L / 2;
    return [["nose", [n, ENV_Y, 0]], ["tail", [t + 0.6, ENV_Y, 0]], ["top fin", [t + 2.5, ENV_Y + 4.9, 0]], ["bottom fin", [t + 2.5, ENV_Y - 4.9, 0]],
      ["envelope top", [ENV_X, ENV_Y + ENV_R, 0]], ["car", [0, 0, 0]], ["left engine", [0.6, 0.95, -(CAR_W / 2 + 1.75)]], ["right engine", [0.6, 0.95, CAR_W / 2 + 1.75]]];
  }
}
const wmOr = (m: THREE.Material) => m;
export { ENV_R };
