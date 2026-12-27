// Clark's buckboard: a light, open four-wheeled wagon. Local frame: +x forward, +y up, the origin on the ground under the
// middle of the bed. A flat plank bed on the axles with low side rails, a spring seat with a back at the front, a footboard,
// spoked wheels (all spokes), two shafts reaching forward for one horse, a trunk and a rolled blanket on the bed.
import * as THREE from "three";
import { lam } from "../bridge/build";

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
const mesh = (G: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const ms = new THREE.Mesh(g, m); ms.castShadow = cast; ms.receiveShadow = true; G.add(ms); return ms; };
/** a wooden wheel with all its spokes, facing ±z at (x, r, z) */
const spokeWheel = (G: THREE.Object3D, x: number, z: number, r: number, wood: THREE.Material, iron: THREE.Material, n = 12) => {
  mesh(G, new THREE.TorusGeometry(r - 0.03, 0.035, 6, 32).translate(x, r, z), iron);
  mesh(G, new THREE.CylinderGeometry(0.08, 0.08, 0.18, 12).rotateX(Math.PI / 2).translate(x, r, z), wood);
  for (let k = 0; k < n; k++) mesh(G, new THREE.BoxGeometry(0.03, r - 0.07, 0.035).translate(0, (r - 0.07) / 2 + 0.05, 0).rotateZ((k / n) * Math.PI * 2).translate(x, r, z), wood);
};

export class Buckboard {
  g = new THREE.Group();
  /** the seat's middle (where the driver sits), the bed's top, the tailboard's tie ring, the shafts' front ends */
  seat = new THREE.Vector3(0.55, 1.12, 0);
  bedY = 0.74;
  tie = new THREE.Vector3(-1.28, 0.78, 0);
  shaftEnd = 3.25;
  /** the front of the wagon (the rig's horse stands with its middle here when hitched) */
  horseX = 2.55;
  shafts = new THREE.Group();
  /** hitched (shafts up at the horse's shoulders) or unhitched (tips on the ground) */
  hitch(on: boolean) { this.shafts.rotation.z = on ? 0 : -(Math.atan2(0.52, 2.63) + Math.atan2(0.44, 2.65)); }
  constructor() {
    const G = this.g, wood = lam("clBbWood", () => ({ color: "#8a5e3c" })), dark = lam("clBbDark", () => ({ color: "#4e3424" })), iron = lam("clBbIron", () => ({ color: "#2a2a30" })), seatM = lam("clBbSeat", () => ({ color: "#3a2a22" }));
    const y = this.bedY;
    // the bed: long planks on two sills, low rails along the sides, a tailboard
    mesh(G, box(-1.25, y - 0.06, -0.56, 0.95, y, 0.56), wood);
    for (const s of [-1, 1]) { mesh(G, box(-1.25, y - 0.14, s * 0.4 - 0.05, 0.95, y - 0.06, s * 0.4 + 0.05), dark); mesh(G, box(-1.25, y, s * 0.56 - 0.03, 0.95, y + 0.14, s * 0.56 + 0.03), dark); }
    mesh(G, box(-1.28, y, -0.56, -1.22, y + 0.16, 0.56), dark);
    // the footboard (dash) at the front, sloping up
    { const d = box(-0.02, 0, -0.55, 0.02, 0.42, 0.55); d.rotateZ(-0.35); d.translate(0.96, y, 0); mesh(G, d, dark); }
    // the spring seat: two iron risers, a cushion, a back
    for (const s of [-1, 1]) mesh(G, box(0.5, y, s * 0.42 - 0.02, 0.6, 1.06, s * 0.42 + 0.02), iron);
    mesh(G, box(0.38, 1.04, -0.52, 0.74, 1.12, 0.52), seatM);
    { const bk = box(-0.03, 0, -0.52, 0.03, 0.34, 0.52); bk.rotateZ(0.18); bk.translate(0.36, 1.12, 0); mesh(G, bk, seatM); }
    // running gear: two axles under the bed, the wheels (big at the back), a reach pole
    for (const [x, r] of [[-0.8, 0.56], [0.62, 0.44]] as [number, number][]) { mesh(G, box(x - 0.05, r - 0.05, -0.78, x + 0.05, r + 0.05, 0.78), dark); mesh(G, box(x - 0.06, r, -0.3, x + 0.06, y - 0.14, 0.3), dark); for (const s of [-1, 1]) spokeWheel(G, x, s * 0.78, r, wood, iron); }
    mesh(G, box(-0.8, 0.42, -0.04, 0.62, 0.5, 0.04), dark);
    // the shafts: from the front axle up to the horse's shoulders, with a crossbar behind the horse
    // (in their own group, hinged at the front axle: unhitched, they swing down so their tips rest on the ground; Clark review 2:
    // shafts left up in the air with no horse in them read as floating poles)
    const SH = this.shafts; SH.position.set(0.62, 0.5, 0); G.add(SH);
    for (const s of [-1, 1]) { const a = new THREE.Vector3(0, 0, s * 0.5), b = new THREE.Vector3(this.shaftEnd - 0.62, 0.52, s * 0.44), d = b.clone().sub(a), g = new THREE.CylinderGeometry(0.03, 0.035, d.length(), 8);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); mesh(SH, g, dark); }
    mesh(SH, box(0.5, 0.1, -0.5, 0.56, 0.16, 0.5), dark);
    // on the bed: a trunk and a rolled blanket, an iron tie ring on the tailboard
    mesh(G, box(-1.1, y, -0.32, -0.45, y + 0.36, 0.22), lam("clTrunk", () => ({ color: "#6a4a2e" })));
    mesh(G, box(-1.1, y + 0.17, -0.33, -0.45, y + 0.2, 0.23), iron);
    { const bl = new THREE.CylinderGeometry(0.13, 0.13, 0.8, 14); bl.rotateX(Math.PI / 2); bl.translate(-0.15, y + 0.13, 0.05); mesh(G, bl, lam("clRoll", () => ({ color: "#8a3a30" }))); }
    mesh(G, new THREE.TorusGeometry(0.04, 0.012, 6, 14).rotateY(Math.PI / 2).translate(-1.3, 0.8, 0), iron);
    G.visible = false;
  }
  /** the wheels' local centres (for the check that nothing passes through them) */
  get wheels() { return [[-0.8, 0.56], [0.62, 0.44]] as [number, number][]; }
}
