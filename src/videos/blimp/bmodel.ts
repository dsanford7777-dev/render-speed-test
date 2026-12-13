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
import { BlimpPose, ENV_L, ENV_R, ENV_X, ENV_Y, CAR_L, CAR_W, CAR_H, DOOR_X0, DOOR_X1, DOOR_H, envR } from "./place";

const NS = 72, NA = 40;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sst = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** the envelope's paint: doped silver with faint panel seams along it, NAVY and L-8 in black on both flanks (u along the
 *  length tail -> nose, v round it from the top: the right flank at v 0.25, the left at 0.75, drawn turned over there) */
const envTex = () => ctex("blEnv3", 4096, 2048, (g) => {
  const W = 4096, H = 2048;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#d6d9dc"); gr.addColorStop(0.5, "#c8ccd0"); gr.addColorStop(1, "#d6d9dc"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(120,126,134,0.22)"; g.lineWidth = 3; for (let i = 1; i < 24; i++) { g.beginPath(); g.moveTo(0, (i * H) / 24); g.lineTo(W, (i * H) / 24); g.stroke(); }
  g.strokeStyle = "rgba(120,126,134,0.12)"; for (let i = 1; i < 30; i++) { g.beginPath(); g.moveTo((i * W) / 30, 0); g.lineTo((i * W) / 30, H); g.stroke(); }
  const word = (txt: string, u: number, v: number, hgt: number, flip: boolean) => { g.save(); g.translate(u * W, v * H); if (flip) g.rotate(Math.PI);
    g.fillStyle = "#16181c"; g.font = `900 ${hgt}px Montserrat, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    // the texture is squeezed along the length (45 m over 4096 px, 36 m round over 2048): widen the letters to stay in proportion
    g.scale(4096 / 45 / (2048 / 36), 1); g.fillText(txt, 0, 0); g.restore(); };
  for (const [v, fl] of [[0.27, false], [0.73, true]] as [number, boolean][]) { word("NAVY", 0.56, v, 190, fl); word("L-8", 0.24, v, 190, fl); }
});
/** the radio's face: two round dials with lit needles, knobs, a grille */
export const radioTex = () => ctex("blRadio", 512, 320, (g) => {
  g.fillStyle = "#3a3e40"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#1a1c1e"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
  for (const cx of [140, 372]) { g.fillStyle = "#f4e2a8"; g.beginPath(); g.arc(cx, 120, 78, 0, 7); g.fill(); g.strokeStyle = "#1a1c1e"; g.lineWidth = 8; g.stroke();
    g.strokeStyle = "#3a2a1a"; g.lineWidth = 3; for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.8 + 1.4 * k / 10); g.beginPath(); g.moveTo(cx + Math.cos(a) * 60, 120 + Math.sin(a) * 60); g.lineTo(cx + Math.cos(a) * 72, 120 + Math.sin(a) * 72); g.stroke(); }
    g.strokeStyle = "#c8281e"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, 120); g.lineTo(cx + 50, 80); g.stroke(); }
  for (const cx of [90, 200, 312, 422]) { g.fillStyle = "#1a1c1e"; g.beginPath(); g.arc(cx, 255, 26, 0, 7); g.fill(); g.fillStyle = "#8a8e90"; g.fillRect(cx - 4, 232, 8, 20); }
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
  inside = new THREE.Group(); door = new THREE.Group(); props: THREE.Object3D[] = []; charges: THREE.Object3D[] = []; lamp: THREE.PointLight;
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
    this.env.castShadow = this.env.receiveShadow = true; this.body.add(this.env);
    // the nose cap and its battens: a darker cone at the very front, where the mast's cup takes hold
    { const nx = ENV_X + ENV_L / 2; const cap = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam("blNoseM", () => ({ color: "#7c8288" })));
      cap.rotation.z = -Math.PI / 2; cap.position.set(nx - 0.55, ENV_Y, 0); cap.scale.set(1, 0.7, 1); this.body.add(cap); this.nose = cap; }
    // ---- four tail fins, a cross, each with its hinged rudder or elevator in a darker shade ----
    { const fm = lam("blFinM", () => ({ color: "#c6cacf", side: THREE.DoubleSide })), rm = lam("blRudM", () => ({ color: "#9aa0a6", side: THREE.DoubleSide }));
      const x0 = ENV_X - ENV_L / 2 + 1.2, x1 = x0 + 8.5;
      for (let k = 0; k < 4; k++) { const fin = new THREE.Group();
        const r0 = envR(x0 + 1.6) * 0.95, r1 = envR(x0 + 0.3) * 0.95, tip = r0 + 3.6;
        fin.add(new THREE.Mesh(slab([x1, x0 + 1.6, r0, 0, 0.22], [x1 - 3.2, x0 + 1.6, tip, 0, 0.12]), fm));
        fin.add(new THREE.Mesh(slab([x0 + 1.6, x0 + 0.2, r1, 0, 0.12], [x0 + 1.6, x0 + 0.5, tip, 0, 0.08]), rm));
        fin.children.forEach((c) => { (c as THREE.Mesh).castShadow = true; });
        fin.position.y = ENV_Y; fin.rotation.x = Math.PI / 4 + (k * Math.PI) / 2 + Math.PI / 4; this.fins.add(fin); }
      this.body.add(this.fins); }
    // ---- the control car ----
    this.buildCar();
    this.body.add(this.car);
    this.lamp = new THREE.PointLight("#fff1d8", 0, 6, 1.6); this.lamp.position.set(0.6, 1.75, 0); this.car.add(this.lamp);
  }
  private nose!: THREE.Mesh;

  private buildCar() {
    const C = this.car, sk = lam("blCarM", () => ({ color: "#c4c8cc", side: THREE.DoubleSide })), dk = lam("blCarDk", () => ({ color: "#5a6068" })), fl = lam("blFloor", () => ({ color: "#6a5642" }));
    const hl = CAR_L / 2, hw = CAR_W / 2, wy0 = 0.95, wy1 = 1.62;
    const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = C) => { const ms = new THREE.Mesh(g, m); ms.castShadow = ms.receiveShadow = true; to.add(ms); return ms; };
    // floor, roof, the lower walls, the band over the windows, window posts; the door's gap on the right
    add(boxGeo(V(-hl, -0.08, -hw), V(hl - 0.6, 0.02, hw)), fl);
    add(boxGeo(V(-hl, CAR_H, -hw), V(hl - 0.6, CAR_H + 0.08, hw)), sk);
    add(boxGeo(V(-hl, -0.22, -hw - 0.02), V(hl - 0.6, -0.08, hw + 0.02)), dk); // the keel strip under it
    for (const s of [-1, 1]) { const z = s * hw;
      const segs: [number, number][] = s > 0 ? [[-hl, DOOR_X0], [DOOR_X1, hl - 0.6]] : [[-hl, hl - 0.6]];
      for (const [a, b] of segs) add(boxGeo(V(a, 0, z - 0.04), V(b, wy0, z + 0.04)), sk);
      add(boxGeo(V(-hl, wy1, z - 0.04), V(hl - 0.6, CAR_H, z + 0.04)), sk);
      if (s > 0) add(boxGeo(V(DOOR_X0, DOOR_H, z - 0.04), V(DOOR_X1, wy1, z + 0.04)), sk);
      for (let x = -hl; x <= hl - 0.6 + 0.01; x += 0.95) { if (s > 0 && x > DOOR_X0 - 0.1 && x < DOOR_X1 + 0.1) continue; add(boxGeo(V(x - 0.05, wy0, z - 0.05), V(x + 0.05, wy1, z + 0.05)), dk); }
      if (s > 0) for (const x of [DOOR_X0, DOOR_X1]) add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, DOOR_H, z + 0.05)), dk);
      add(boxGeo(V(-hl, wy0 - 0.05, z - 0.06), V(hl - 0.6, wy0, z + 0.06)), dk); }
    // the back wall; the nose: a short slanted front with its windscreen
    add(boxGeo(V(-hl - 0.04, 0, -hw), V(-hl + 0.04, CAR_H, hw)), sk);
    { const n0 = hl - 0.6; const nose = new THREE.Shape(); nose.moveTo(n0, 0); nose.lineTo(hl, 0.35); nose.lineTo(hl, wy0); nose.lineTo(n0 + 0.35, CAR_H); nose.lineTo(n0, CAR_H); nose.closePath();
      for (const s of [-1, 1]) { const g = new THREE.ShapeGeometry(nose); g.translate(0, 0, s * hw); add(g, sk); }
      add(boxGeo(V(n0, -0.08, -hw), V(hl, 0.02, hw)), fl); add(boxGeo(V(hl - 0.04, 0.35, -hw), V(hl + 0.02, wy0, hw)), sk);
      const roofN = new THREE.Mesh(new THREE.PlaneGeometry(CAR_W, 0.6), sk); roofN.rotation.x = -Math.PI / 2; roofN.position.set(n0 + 0.18, CAR_H + 0.08, 0); C.add(roofN); }
    // glass: faintly tinted, see-through, never inked (the inside reads through it; Lake Mead rule: a vehicle's inside shows
    // frames, glazing and controls)
    { const gm = new THREE.MeshBasicMaterial({ color: "#9cc0d8", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
      const pane = (w: number, h: number, x: number, y: number, z: number, ry: number, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gm); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.layers.set(NOINK); C.add(m); };
      for (const s of [-1, 1]) { pane(CAR_L - 0.6, wy1 - wy0, -0.3, (wy0 + wy1) / 2, s * hw, 0); }
      const n0 = hl - 0.6; const L = Math.hypot(0.6 - 0.35, CAR_H - wy0); pane(CAR_W, L, n0 + 0.6 - 0.12, (wy0 + CAR_H) / 2, 0, Math.PI / 2, 0); void L; }
    // a single landing wheel under the car
    { const wh = add(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16), lam("blTyre", () => ({ color: "#2a2a2c" }))); wh.rotation.x = Math.PI / 2; wh.position.set(0.4, -0.3, 0); }
    // the door: hinged on its front edge, swinging aft and out against the side
    { const dm = lam("blDoorM", () => ({ color: "#b8bcc2", side: THREE.DoubleSide })); const w = DOOR_X1 - DOOR_X0;
      const leaf = add(boxGeo(V(-w, 0.02, -0.03), V(0, DOOR_H - 0.02, 0.03)), dm, this.door);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, 0.45), lam("blDoorWin", () => ({ color: "#3a4a58" }))); win.position.set(-w / 2, 1.3, 0.035); this.door.add(win);
      const win2 = win.clone(); win2.position.z = -0.035; win2.rotation.y = Math.PI; this.door.add(win2); void leaf;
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
    const seat = (x: number, z: number) => { add(boxGeo(V(x - 0.25, 0.42, z - 0.24), V(x + 0.25, 0.5, z + 0.24)), seatM, I); add(boxGeo(V(x - 0.31, 0.5, z - 0.24), V(x - 0.25, 1.15, z + 0.24)), seatM, I);
      add(boxGeo(V(x - 0.05, 0.02, z - 0.05), V(x + 0.05, 0.42, z + 0.05)), metal, I); };
    // the pilot's seat facing the nose, his elevator wheel at his right hand on the right wall, the rudder wheel ahead of him
    seat(2.0, -0.1); seat(0.75, -0.35);
    { const wm = lam("blWheel", () => ({ color: "#2e2a26" }));
      const ew = add(new THREE.TorusGeometry(0.32, 0.035, 8, 28), wm, I); ew.position.set(2.15, 1.05, 0.72); // the elevator wheel beside him (side wall)
      add(boxGeo(V(2.1, 0.95, 0.74), V(2.2, 1.15, hw - 0.02)), metal, I);
      const rw = add(new THREE.TorusGeometry(0.26, 0.035, 8, 28), wm, I); rw.rotation.y = Math.PI / 2; rw.position.set(2.75, 1.0, -0.1); // the rudder wheel ahead
      add(boxGeo(V(2.72, 0.02, -0.15), V(2.82, 0.95, -0.05)), metal, I);
      // the instrument panel under the windscreen, tipped up toward him
      const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.62), lam("blPanelM", () => ({ map: panelTex() }))); pn.position.set(3.0, 1.12, -0.1); pn.rotation.set(0, -Math.PI / 2, 0); pn.rotateX(-0.45); I.add(pn);
      add(boxGeo(V(2.95, 0.02, -0.75), V(3.2, 0.86, 0.6)), dk, I); }
    // the radio on its shelf on the left wall beside Adams's seat, its dials lit
    { add(boxGeo(V(0.35, 0.72, -hw + 0.04), V(1.25, 0.8, -hw + 0.55)), dk, I);
      add(boxGeo(V(0.42, 0.8, -hw + 0.06), V(1.18, 1.42, -hw + 0.46)), lam("blRadioB", () => ({ color: "#3a3e40" })), I);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.46), new THREE.MeshBasicMaterial({ map: radioTex(), toneMapped: true })); face.position.set(0.8, 1.11, -hw + 0.465); I.add(face); this.radioFace = face;
      // the microphone on its hook and a headset over it
      const mic = add(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 10), wmOr(metal), I); mic.position.set(1.22, 1.3, -hw + 0.5); }
    // three parachute packs stowed on a rack on the left wall aft
    { const cm = lam("blChuteM", () => ({ map: chuteTex() })); add(boxGeo(V(-2.95, 1.0, -hw + 0.02), V(-1.15, 1.04, -hw + 0.45)), dk, I);
      for (let k = 0; k < 3; k++) { const x = -2.75 + k * 0.6; add(boxGeo(V(x - 0.24, 1.04, -hw + 0.06), V(x + 0.24, 1.42, -hw + 0.4)), cm, I); } }
    // the life raft: a bright yellow rolled bundle on the floor aft, strapped
    { const rm = lam("blRaftM", () => ({ color: "#f0b81e" })); const raft = add(new THREE.CylinderGeometry(0.3, 0.3, 1.1, 18), rm, I); raft.rotation.x = Math.PI / 2; raft.position.set(-2.95, 0.32, 0.25);
      for (const dz of [-0.3, 0.3]) { const st = add(new THREE.TorusGeometry(0.31, 0.03, 6, 20), lam("blStrap", () => ({ color: "#5a4a2a" })), I); st.position.set(-2.95, 0.32, 0.25 + dz); } }
    // two empty pegs on the right wall forward of the door, where the two yellow life jackets hung
    for (const x of [-0.25, 0.15]) { const pg = add(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), metal, I); pg.rotation.x = Math.PI / 2; pg.position.set(x, 1.45, hw - 0.1); }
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
        const mid = Math.sin(Math.PI * u), wr = 1 + k * 0.06 * Math.sin(ang * 7 + u * 23) * Math.sin(u * 37 + ang * 2) * mid;
        let y = y0 * (1 - 0.5 * k * mid) * wr, z = z0 * (1 + 0.16 * k * mid) * wr;
        y -= k * 3.4 * (1 - (2 * u - 1) ** 2); // the V: the middle sinks, the nose and tail stay up
        y -= k * 1.8 * Math.max(0, ca) ** 2 * mid * (0.6 + 0.4 * Math.sin(u * 9)); // the top caves in
        let Y = ENV_Y + y; const nearCar = Math.abs(x) < CAR_L / 2 + 0.6 && Math.abs(z) < CAR_W / 2 + 0.5;
        if (nearCar) Y = Math.max(Y, CAR_H + 0.15 + 0.05 * Math.abs(z));
        else Y = Math.max(Y, 0.25 + 0.1 * Math.abs(z) * k); // lying on the street: never through the ground under it
        P.setXYZ(j, x, Y, z); } }
    P.needsUpdate = true; this.env.geometry.computeVertexNormals(); this.env.geometry.computeBoundingSphere();
  }
  pose(q: BlimpPose, t: number) {
    this.g.position.set(...q.p); this.body.rotation.set(q.roll ?? 0, q.yaw, q.pitch ?? 0, "YZX");
    const sag = Math.round((q.sag ?? 0) * 40) / 40; if (sag !== this.lastSag) { this.shape(sag); this.lastSag = sag; }
    const only = !!q.carOnly; this.env.visible = this.fins.visible = this.nose.visible = !only; this.engines.visible = !only;
    this.door.rotation.y = -(q.door ?? 0) * 1.75; // swung aft, against the side
    this.props.forEach((p, i) => { p.rotation.x = (q.prop ?? 0) * t * 31 + i * 0.9; });
    const ch = q.charges ?? [true, true]; this.charges.forEach((c, i) => { c.visible = !only && ch[i]; });
    this.lamp.intensity = q.inside ? 2.2 : 0;
    // the lettering faces sun or shade as the rest of the skin; the fins sag a little with the envelope
    this.fins.position.y = -(sag * 0.4);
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
