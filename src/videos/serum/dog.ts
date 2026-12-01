// Sled dogs for the Serum Run: low-poly 3D huskies, toon-lit and inked like the horses and the cast (they are
// characters). Local frame: +x forward (nose), +y up, origin on the ground under the barrel. Every frame `pose` sets
// the gait (stand / sit / lie / trot / lope), the stride phase and the head carriage, then drops the dog so its lowest
// paw touches the ground: no paw sinks in or floats (checklist, "animals touch the ground").
// A Team is a gangline of dogs (a lead, then pairs) and a basket sled with its load; the musher rides the runners
// (story.ts places his card from `runner()`). The team follows a path on the ground, each dog at its own distance back,
// so it bends round curves like a real team.
import * as THREE from "three";
import { lam } from "../bridge/build";

export type Coat = { dark: string; light: string; mid?: string; scale?: number };
export const COATS: Record<string, Coat> = {
  // Togo: small (about 48 lb), black-grey saddle over a tan and white underside
  togo: { dark: "#3a3836", light: "#ece4d6", mid: "#9a7652", scale: 0.86 },
  // Balto: almost all black, white chest and feet
  balto: { dark: "#1e1c20", light: "#e6e0d6", mid: "#2a2628", scale: 1.0 },
  grey: { dark: "#6a6a6e", light: "#ece8e0", scale: 0.95 },
  sable: { dark: "#6a4a30", light: "#efe6d6", mid: "#9a7a5a", scale: 1.0 },
  red: { dark: "#94542e", light: "#f0e6d4", scale: 0.95 },
  black: { dark: "#26242a", light: "#ece6dc", scale: 1.02 },
  white: { dark: "#d8d4cc", light: "#f4f2ec", scale: 0.98 },
  wolf: { dark: "#5a5650", light: "#d8d0c2", mid: "#8a7e70", scale: 1.05 },
  // the bronze statue and the museum mounts (no white: one metal or one coat)
  bronze: { dark: "#3e3a2c", light: "#6a5a3e", mid: "#4a4432", scale: 1.0 },
};
export type Gait = "stand" | "sit" | "lie" | "trot" | "lope";
export type DogPose = { gait: Gait; phase: number; head?: number; tail?: number; pant?: boolean };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const TAU = Math.PI * 2;
type Leg = { root: THREE.Group; knee: THREE.Group; paw: THREE.Object3D; front: boolean; side: number };

export class Dog {
  g = new THREE.Group(); body = new THREE.Group(); neck = new THREE.Group(); head = new THREE.Group(); tail = new THREE.Group();
  /** where the tug line leaves the harness (body frame, over the hips) */
  tug = new THREE.Object3D();
  private legs: Leg[] = []; private jaw: THREE.Mesh; private tongue: THREE.Mesh; private harness: THREE.Object3D[] = [];
  private m = new THREE.Matrix4(); private v = new THREE.Vector3();
  readonly s: number;
  constructor(coat: Coat, key: string, harness: string | null = "#c0392b") {
    const s = (this.s = coat.scale ?? 1);
    const D = lam("dgDark_" + key, () => ({ color: coat.dark })), Lt = lam("dgLight_" + key, () => ({ color: coat.light })), Md = lam("dgMid_" + key, () => ({ color: coat.mid ?? coat.dark }));
    const ink = lam("dgNose", () => ({ color: "#141016" })), eyeW = lam("dgEyeW", () => ({ color: "#f4f0e6" })), tongueM = lam("dgTongue", () => ({ color: "#d8606a" }));
    const hm = harness ? lam("dgHarness_" + harness, () => ({ color: harness })) : null;
    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, p?: [number, number, number], r?: [number, number, number], sc?: [number, number, number]) => {
      const ms = new THREE.Mesh(geo, mat); if (p) ms.position.set(...p); if (r) ms.rotation.set(...r); if (sc) ms.scale.set(...sc); ms.castShadow = true; ms.receiveShadow = true; return ms; };
    const sph = (r: number) => new THREE.SphereGeometry(r, 12, 9);
    const cyl = (r0: number, r1: number, h: number, n = 8) => { const c = new THREE.CylinderGeometry(r0, r1, h, n); c.translate(0, -h / 2, 0); return c; };
    this.g.add(this.body); this.body.scale.setScalar(s);
    // ---- barrel: a dark back over a pale belly; deep chest, tucked waist ----
    { const cap = new THREE.CapsuleGeometry(0.15, 0.42, 6, 12); cap.rotateZ(Math.PI / 2); this.body.add(mesh(cap, D, [0, 0, 0], undefined, [1, 1, 0.86])); }
    this.body.add(mesh(sph(0.165), Lt, [0.2, -0.045, 0], undefined, [1.05, 1.0, 0.9]));       // chest (white)
    this.body.add(mesh(sph(0.13), Lt, [-0.02, -0.07, 0], undefined, [1.6, 0.55, 0.85]));       // belly
    this.body.add(mesh(sph(0.15), D, [-0.25, 0.01, 0], undefined, [1.0, 1.0, 0.9]));           // hips
    if (coat.mid) this.body.add(mesh(sph(0.12), Md, [0.06, -0.02, 0], undefined, [2.1, 0.75, 0.97]));
    // ---- harness: a padded band round the chest and a strap along the back to the tug point ----
    if (hm) { const band = mesh(new THREE.TorusGeometry(0.16, 0.026, 6, 16), hm, [0.16, 0.0, 0], [0, Math.PI / 2, 0], [1, 1.08, 0.92]); this.body.add(band); this.harness.push(band);
      const strap = mesh(new THREE.BoxGeometry(0.5, 0.03, 0.06), hm, [-0.07, 0.155, 0]); this.body.add(strap); this.harness.push(strap); }
    this.tug.position.set(-0.36, 0.1, 0); this.body.add(this.tug);
    // ---- neck (pivot at the withers' front), head with the husky mask ----
    this.neck.position.set(0.27, 0.07, 0); this.body.add(this.neck);
    { const n = new THREE.CylinderGeometry(0.075, 0.12, 0.26, 10); n.translate(0, 0.13, 0); const nm = mesh(n, D); nm.rotation.z = -0.75; this.neck.add(nm);
      const ruff = mesh(sph(0.11), Lt, [0.09, 0.02, 0], undefined, [0.8, 1.15, 0.9]); this.neck.add(ruff); }
    this.head.position.set(Math.sin(0.75) * 0.25, Math.cos(0.75) * 0.25, 0); this.neck.add(this.head);
    { this.head.add(mesh(sph(0.1), D, [0, 0.0, 0], undefined, [1.05, 0.95, 0.95]));                  // skull
      this.head.add(mesh(sph(0.075), Lt, [0.06, -0.035, 0], undefined, [1.2, 0.8, 1.05]));           // white cheeks
      const muz = new THREE.CylinderGeometry(0.032, 0.058, 0.15, 10); muz.rotateZ(-Math.PI / 2); this.head.add(mesh(muz, Lt, [0.135, -0.035, 0]));
      this.head.add(mesh(sph(0.024), ink, [0.212, -0.028, 0]));                                    // nose
      for (const sd of [-1, 1]) {
        const ear = mesh(new THREE.ConeGeometry(0.038, 0.11, 4), D, [-0.015, 0.105, sd * 0.052], [sd * 0.18, 0, -0.12]); this.head.add(ear);
        this.head.add(mesh(sph(0.026), Lt, [0.068, 0.045, sd * 0.045]));                             // brow spots
        const eye = mesh(sph(0.017), ink, [0.083, 0.018, sd * 0.05]); this.head.add(eye);
        this.head.add(mesh(sph(0.006), eyeW, [0.095, 0.024, sd * 0.055])); }
      this.jaw = mesh(new THREE.BoxGeometry(0.11, 0.02, 0.05), Lt, [0.12, -0.075, 0]); this.head.add(this.jaw);
      this.tongue = mesh(new THREE.BoxGeometry(0.05, 0.012, 0.035), tongueM, [0.16, -0.082, 0], [0, 0, -0.5]); this.head.add(this.tongue); }
    // ---- the tail: a bushy plume, curled up over the back when the dog is working ----
    this.tail.position.set(-0.38, 0.09, 0); this.body.add(this.tail);
    { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.08, 0.12, 0), new THREE.Vector3(-0.02, 0.24, 0), new THREE.Vector3(0.1, 0.27, 0)]);
      this.tail.add(mesh(new THREE.TubeGeometry(curve, 10, 0.045, 7, false), D));
      this.tail.add(mesh(sph(0.04), Lt, [0.1, 0.27, 0])); }
    // ---- legs: shoulder / hip pivots, a forearm or hock below, white socks and paws ----
    for (const front of [true, false]) for (const side of [-1, 1]) {
      const root = new THREE.Group(), knee = new THREE.Group(), paw = new THREE.Object3D();
      root.position.set(front ? 0.21 : -0.26, -0.06, side * 0.085);
      const L1 = front ? 0.17 : 0.19, L2 = front ? 0.18 : 0.17;
      root.add(mesh(cyl(front ? 0.055 : 0.07, 0.035, L1 + 0.05), front ? Lt : D, [0, 0.05, 0]));
      knee.position.set(0, -L1, 0); root.add(knee);
      knee.add(mesh(cyl(0.032, 0.028, L2), Lt));
      knee.add(mesh(sph(0.036), Lt, [0.018, -L2 - 0.005, 0], undefined, [1.4, 0.6, 1.1]));
      paw.position.set(0.02, -L2 - 0.03, 0); knee.add(paw);
      this.body.add(root); this.legs.push({ root, knee, paw, front, side });
    }
  }
  harnessOn(on: boolean) { for (const h of this.harness) h.visible = on; }
  /** set the gait and drop the dog onto the ground (y = 0 in its own frame) */
  pose(q: DogPose) {
    const g = q.gait, p = ((q.phase % 1) + 1) % 1;
    const moving = g === "trot" || g === "lope";
    // footfalls: trot = diagonal pairs; lope = a rocking canter (hind, hind, fore, fore)
    const OFF: Record<string, number[]> = { trot: [0.5, 0.0, 0.0, 0.5], lope: [0.32, 0.5, 0.0, 0.14] };
    const duty = g === "trot" ? 0.5 : 0.42, amp = g === "trot" ? 0.62 : 0.85;
    this.legs.forEach((L) => {
      let up = 0, lo = 0;
      if (moving) {
        const off = OFF[g][L.front ? (L.side < 0 ? 0 : 1) + 2 : L.side < 0 ? 0 : 1] ?? 0, c = (((p - off) % 1) + 1) % 1;
        const reach = L.front ? 0.62 : 0.5, back = L.front ? -0.55 : -0.62;
        if (c < duty) { const s = c / duty; up = (reach + (back - reach) * s) * amp; lo = L.front ? 0.1 * amp : -0.12 - 0.25 * amp * s; }
        else { const s = (c - duty) / (1 - duty), fl = Math.sin(Math.PI * s), e = s * s * (3 - 2 * s); up = (back + (reach - back) * e) * amp; lo = L.front ? -1.3 * fl * amp : -0.1 + 0.9 * fl * amp; }
      } else if (g === "sit") { up = L.front ? 0.12 : 1.25; lo = L.front ? 0 : -2.3; }
      else if (g === "lie") { up = L.front ? 1.45 : 1.3; lo = L.front ? -0.2 : -2.4; }
      else { up = L.front ? 0.04 : -0.08; lo = L.front ? -0.02 : -0.05; }
      L.root.rotation.z = up; L.knee.rotation.z = lo;
    });
    // body pitch on the stride; sitting tips the body up at the front; lying keeps it level and low
    const pitch = moving ? (g === "lope" ? 0.07 : 0.03) * Math.sin(TAU * p) : g === "sit" ? 0.62 : 0;
    this.body.rotation.z = pitch;
    this.neck.rotation.z = (q.head ?? 0) * 0.5 + (moving ? -0.32 + 0.06 * Math.sin(TAU * p + 1.1) : g === "lie" ? -0.25 : 0.05);
    this.head.rotation.z = -(q.head ?? 0) * 0.3 + (moving ? 0.22 : g === "sit" ? -0.55 : 0);
    this.tail.rotation.z = -(q.tail ?? (moving ? 0.15 : g === "lie" ? 1.6 : 0.4)) + (moving ? 0.1 * Math.sin(TAU * p * 2) : 0);
    const pant = q.pant ?? moving; this.tongue.visible = pant; this.jaw.rotation.z = pant ? -0.28 : 0;
    // drop onto the ground: the lowest paw touches y = 0
    this.body.position.set(0, 1.0, 0); this.body.updateMatrix(); this.g.updateMatrix();
    let low = 9;
    for (const L of this.legs) { L.root.updateMatrix(); L.knee.updateMatrix(); L.paw.updateMatrix();
      this.m.copy(this.body.matrix).multiply(L.root.matrix).multiply(L.knee.matrix).multiply(L.paw.matrix);
      low = Math.min(low, this.v.setFromMatrixPosition(this.m).y); }
    // lying or sitting: the belly / rump rests on the ground too
    const rest = g === "lie" ? 1.0 - 0.06 * this.s : g === "sit" ? 1.0 + 0.02 * this.s : 9;
    this.body.position.y = 1.0 - Math.min(low, rest);
  }
}

// =====================================================================================================================
/** a basket sled (local: +x forward, origin on the ground at the runner tails' middle): runners curling up at the bow,
 *  stanchions, a slatted bed, side rails, the brushbow, the handlebar; the load (the serum in its canvas and fur) lashed
 *  in the basket. Length about 2.8 m. */
export class Sled {
  g = new THREE.Group(); load = new THREE.Group();
  constructor(key: string) {
    const wood = lam("dgSledWood", () => ({ color: "#b48a58" })), dark = lam("dgSledDark", () => ({ color: "#6a4a30" })), lash = lam("dgLash", () => ({ color: "#3a2a20" }));
    const canvas = lam("dgCanvas", () => ({ color: "#d8c8a0" })), fur = lam("dgFur", () => ({ color: "#8a6a4a" }));
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], r?: [number, number, number]) => { const ms = new THREE.Mesh(geo, m); ms.position.set(...p); if (r) ms.rotation.set(...r); ms.castShadow = ms.receiveShadow = true; this.g.add(ms); return ms; };
    for (const sd of [-1, 1]) {
      const z = sd * 0.26;
      add(new THREE.BoxGeometry(2.8, 0.04, 0.05), wood, [1.1, 0.03, z]);
      // the curl at the bow
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(2.45, 0.03, z), new THREE.Vector3(2.75, 0.1, z), new THREE.Vector3(2.9, 0.35, z), new THREE.Vector3(2.8, 0.55, z)]);
      const tb = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.025, 6, false), wood); tb.castShadow = true; this.g.add(tb);
      for (const x of [0.55, 1.15, 1.75, 2.3]) add(new THREE.BoxGeometry(0.04, 0.36, 0.04), wood, [x, 0.21, z]);
      add(new THREE.BoxGeometry(1.9, 0.035, 0.04), wood, [1.45, 0.4, z]);
      // the handlebar's uprights at the back
      add(new THREE.BoxGeometry(0.045, 0.9, 0.045), wood, [0.35, 0.5, z], [0, 0, 0.28]);
    }
    add(new THREE.BoxGeometry(0.05, 0.05, 0.6), dark, [0.22, 0.93, 0]);                                 // handlebar
    for (let x = 0.55; x <= 2.35; x += 0.15) add(new THREE.BoxGeometry(0.1, 0.02, 0.56), wood, [x, 0.38, 0]);   // the bed
    { const bb = new THREE.CatmullRomCurve3([new THREE.Vector3(2.8, 0.55, -0.26), new THREE.Vector3(3.0, 0.5, 0), new THREE.Vector3(2.8, 0.55, 0.26)]);
      const bm = new THREE.Mesh(new THREE.TubeGeometry(bb, 10, 0.03, 6, false), dark); bm.castShadow = true; this.g.add(bm); }
    // the load: a long canvas bundle with a fur robe over it, two lashings
    this.g.add(this.load);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.42), canvas); box.position.set(1.55, 0.53, 0); box.castShadow = true; this.load.add(box);
    const robe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.46), fur); robe.position.set(1.4, 0.69, 0); robe.rotation.z = 0.04; robe.castShadow = true; this.load.add(robe);
    for (const x of [1.2, 1.9]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.012, 4, 12), lash); l.scale.set(1, 0.75, 1); l.position.set(x, 0.56, 0); l.rotation.y = Math.PI / 2; this.load.add(l); }
    void key;
  }
}

/** one team: its dogs (lead first, then pairs from the front), the sled, the gangline and tug lines */
export class Team {
  g = new THREE.Group(); dogs: Dog[] = []; sled: Sled; private lines: THREE.Mesh[] = []; private gang: THREE.Mesh[] = [];
  private lineM = lam("dgLine", () => ({ color: "#2a2018" }));
  /** distance back from the lead dog's nose along the gangline, and the side (-1 / +1 or 0 for a single lead) */
  slots: { d: number; side: number }[] = [];
  readonly sledD: number;
  constructor(coats: Coat[], key: string, harness = "#c0392b") {
    coats.forEach((c, i) => { const d = new Dog(c, key + "_" + i + "_" + c.dark, harness); this.dogs.push(d); this.g.add(d.g); });
    // the lead runs alone, then pairs 1.45 m apart
    this.slots = coats.map((_, i) => i === 0 ? { d: 0, side: 0 } : { d: 1.45 * Math.ceil(i / 2) + 0.2, side: i % 2 ? -1 : 1 });
    this.sledD = (this.slots[this.slots.length - 1]?.d ?? 0) + 2.2 + 2.9;
    this.sled = new Sled(key); this.g.add(this.sled.g);
    const rod = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), this.lineM); m.castShadow = false; this.g.add(m); return m; };
    for (let i = 0; i < coats.length; i++) this.lines.push(rod());
    for (let i = 0; i < Math.ceil(coats.length / 2) + 2; i++) this.gang.push(rod());
  }
  private span(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) { const d = b.clone().sub(a), l = d.length(); m.visible = l > 0.01; if (!m.visible) return; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.multiplyScalar(1 / l)); m.scale.set(1, l, 1); }
  /** pose the whole team on a path: p(s) gives [x, z] at distance s, y(x, z) the ground; s0 = the lead dog's distance;
   *  t = seconds (stride clock); gait for the dogs; tip = the sled rolled onto its side (0..1, the blizzard upset) */
  pose(path: (s: number) => [number, number], y: (x: number, z: number) => number, s0: number, t: number, gait: "trot" | "lope" | "stand" | "lie" | "sit", tip = 0, gangOn = true) {
    const at = (s: number, side: number, lat = 0.36): [THREE.Vector3, number] => {
      const [x0, z0] = path(s - 0.25), [x1, z1] = path(s + 0.25), a = Math.atan2(x1 - x0, z1 - z0), [x, z] = path(s);
      const px = x + Math.cos(a) * side * lat, pz = z - Math.sin(a) * side * lat;
      return [new THREE.Vector3(px, y(px, pz), pz), a]; };
    const stride = gait === "trot" ? 1.7 : 2.1;
    const tugs: THREE.Vector3[] = [];
    this.dogs.forEach((d, i) => { const sl = this.slots[i], [p, a] = at(s0 - sl.d, sl.side);
      d.g.position.copy(p); d.g.rotation.set(0, a - Math.PI / 2, 0);
      d.pose({ gait, phase: gait === "trot" || gait === "lope" ? t * stride + i * 0.37 : 0, head: gait === "stand" ? 0.3 : 0, pant: gait !== "lie" });
      d.g.updateMatrixWorld(true); tugs.push(d.tug.getWorldPosition(new THREE.Vector3()).sub(this.g.position)); });
    // the sled behind the wheel dogs, pitched to the ground under it
    const [sp, sa] = at(s0 - this.sledD + 2.9, 0), [sb] = at(s0 - this.sledD, 0);
    this.sled.g.position.copy(sb); this.sled.g.rotation.set(0, sa - Math.PI / 2, 0, "YXZ");
    this.sled.g.rotation.z = Math.atan2(sp.y - sb.y, 2.9); this.sled.g.rotation.x = -tip * (Math.PI / 2) * 0.92;
    if (tip > 0) this.sled.g.position.y += 0.26 * Math.sin(tip * Math.PI / 2);
    // the gangline: from the sled's bow through the middle of each pair to the lead's harness; tug lines from each dog
    const bow = this.sled.g.localToWorld(new THREE.Vector3(3.0, 0.5, 0));
    const mids: THREE.Vector3[] = [bow];
    for (let k = Math.ceil((this.dogs.length - 1) / 2); k >= 1; k--) { const [m] = at(s0 - (1.45 * k + 0.2) - 0.45, 0); m.y += 0.32 * this.dogs[0].s; mids.push(m); }
    { const [m] = at(s0 - 0.45, 0); m.y += 0.32 * this.dogs[0].s; mids.push(m); }
    this.gang.forEach((m, k) => { if (!gangOn || k + 1 >= mids.length) { m.visible = false; return; } this.span(m, mids[k], mids[k + 1]); });
    this.lines.forEach((m, i) => { if (!gangOn) { m.visible = false; return; } const sl = this.slots[i], [g] = at(s0 - sl.d - 0.55, 0); g.y += 0.32 * this.dogs[0].s; this.span(m, tugs[i], g); });
  }
  /** where the musher's feet go: on the runner tails, and where his hands hold the handlebar (world) */
  runner(): THREE.Vector3 { return this.sled.g.localToWorld(new THREE.Vector3(-0.05, 0.06, 0)); }
  handle(): THREE.Vector3 { return this.sled.g.localToWorld(new THREE.Vector3(0.22, 0.93, 0)); }
  load(): THREE.Vector3 { return this.sled.g.localToWorld(new THREE.Vector3(1.5, 0.6, 0)); }
  heading(): number { return this.sled.g.rotation.y + Math.PI / 2; }
}
export { clamp01 };
