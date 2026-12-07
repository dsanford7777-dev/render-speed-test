// The Uncle Sam world's built props. Local frame: +x forward, +y up, the origin on the ground under the middle.
//   Wagon   a horse-drawn box wagon (the army's supply wagon), its tongue reaching forward between the team.
//   Barrel  a meat barrel: bulged staves, six iron hoops, a head on top; plain or stamped "E.A.-U.S." on its local -z
//           side; it can stand or lie on its side (rolling).
import * as THREE from "three";
import { lam } from "../bridge/build";
import { staveTex, headTex, usTex, porkTex } from "./dpaint";

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
const mesh = (G: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const ms = new THREE.Mesh(g, m); ms.castShadow = cast; ms.receiveShadow = true; G.add(ms); return ms; };
/** a wooden wheel with all its spokes, facing ±z at (x, r, z) */
const spokeWheel = (G: THREE.Object3D, x: number, z: number, r: number, wood: THREE.Material, iron: THREE.Material, n = 12) => {
  mesh(G, new THREE.TorusGeometry(r - 0.035, 0.04, 6, 28).translate(x, r, z), iron);
  mesh(G, new THREE.CylinderGeometry(0.1, 0.1, 0.22, 12).rotateX(Math.PI / 2).translate(x, r, z), wood);
  for (let k = 0; k < n; k++) mesh(G, new THREE.BoxGeometry(0.035, r - 0.08, 0.04).translate(0, (r - 0.08) / 2 + 0.06, 0).rotateZ((k / n) * Math.PI * 2).translate(x, r, z), wood);
};


import { BARREL } from "./place";
export { BARREL };
export class Barrel {
  g = new THREE.Group();
  /** the barrel itself, turned about its own middle (so it can lie on its side) */
  body = new THREE.Group();
  /** open: no lid; the top shows the meat packed in brine just under the rim */
  constructor(stamp: boolean, open = false) {
    const { h, r0, r1 } = BARREL, pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 16; k++) { const v = k / 16, y = v * h - h / 2; pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.sin(v * Math.PI), y)); }
    const geo = new THREE.LatheGeometry(pts, 40);
    const side = lam("usStaves" + (stamp ? "S" : ""), () => ({ map: staveTex(stamp) })), iron = lam("usHoop", () => ({ color: "#3a3430" })), top = lam("usBarrelHead", () => ({ map: headTex() })), meat = lam("usBarrelPork", () => ({ map: porkTex() }));
    mesh(this.body, geo, side);
    for (const v of [0.06, 0.16, 0.84, 0.94]) { const rr = r0 + (r1 - r0) * Math.sin(v * Math.PI) + 0.006; mesh(this.body, new THREE.TorusGeometry(rr, 0.014, 5, 40).rotateX(Math.PI / 2).translate(0, v * h - h / 2, 0), iron, false); }
    for (const s of [-1, 1]) { const o = open && s > 0, d = new THREE.Mesh(new THREE.CircleGeometry(r0 - 0.01, 32), o ? meat : top); d.rotation.x = -s * Math.PI / 2; d.position.y = s * (h / 2 - (o ? 0.05 : 0.025)); d.receiveShadow = true; this.body.add(d); }
    // an open barrel shows the inside of its staves above the meat
    if (open) { const ins = new THREE.Mesh(new THREE.CylinderGeometry(r0 - 0.005, r0 - 0.005, 0.05, 32, 1, true), lam("usBarrelIn", () => ({ color: "#7a5030", side: THREE.BackSide }))); ins.position.y = h / 2 - 0.025; this.body.add(ins); }
    this.body.position.y = h / 2; this.g.add(this.body);
  }
  /** stand at p turned yaw (its stamp faces local -z, i.e. toward the camera at yaw 0); lying: on its side, rolled by roll */
  pose(p: [number, number, number], yaw: number, lying = false, roll = 0) {
    this.g.position.set(...p); this.g.rotation.set(0, yaw, 0);
    if (lying) { this.body.position.y = BARREL.r1; this.body.rotation.set(roll, 0, Math.PI / 2); } else { this.body.position.y = BARREL.h / 2; this.body.rotation.set(0, 0, 0); }
  }
}

export class Wagon {
  g = new THREE.Group();
  /** the box's floor height and its inside: where riders sit; the tongue's front end (the team stands round it) */
  bed = { y: 0.95, x0: -1.7, x1: 1.7, hw: 0.65 };
  tongue = new THREE.Vector3(4.6, 0.95, 0);
  /** "U.S." painted on both sides of the box, shown when the story says so */
  us: THREE.Mesh[] = [];
  constructor() {
    const G = this.g, wood = lam("bsWagon", () => ({ color: "#8a5a3a" })), dark = lam("bsWagonDk", () => ({ color: "#5a3a26" })), red = lam("usWagonSide", () => ({ color: "#4f6478" })), iron = lam("bsIron", () => ({ color: "#2a2a30" }));
    // the box: a floor and three-board sides, painted
    mesh(G, box(-1.8, 0.85, -0.72, 1.8, this.bed.y, 0.72), dark);
    for (const s of [-1, 1]) mesh(G, box(-1.8, this.bed.y, s * 0.72 - 0.04, 1.8, 1.5, s * 0.72 + 0.04), red);
    for (const x of [-1.8, 1.8]) mesh(G, box(x - 0.04, this.bed.y, -0.72, x + 0.04, 1.5, 0.72), red);
    for (const s of [-1, 1]) for (const x of [-1.2, 0, 1.2]) mesh(G, box(x - 0.04, this.bed.y, s * 0.76 - 0.02, x + 0.04, 1.5, s * 0.76 + 0.02), dark);
    // running gear: two axles, a reach pole, spoked wheels (big at the back), the tongue
    for (const [x, r] of [[-1.15, 0.62], [1.2, 0.48]] as [number, number][]) { mesh(G, box(x - 0.06, r - 0.06, -0.95, x + 0.06, r + 0.06, 0.95), dark); mesh(G, box(x - 0.08, r, -0.6, x + 0.08, 0.86, 0.6), dark); for (const s of [-1, 1]) spokeWheel(G, x, s * 0.95, r, wood, iron); }
    mesh(G, box(-1.2, 0.5, -0.05, 1.25, 0.6, 0.05), dark);
    { const a = new THREE.Vector3(1.25, 0.5, 0), b = this.tongue.clone(), d = b.clone().sub(a), g = new THREE.CylinderGeometry(0.05, 0.06, d.length(), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, 0); mesh(G, g, dark); }
    // the neck yoke across the tongue's end, between the two horses' collars
    mesh(G, box(this.tongue.x - 0.05, this.tongue.y - 0.04, -0.55, this.tongue.x + 0.05, this.tongue.y + 0.04, 0.55), dark);
    const usm = new THREE.MeshLambertMaterial({ map: usTex(), transparent: true, alphaTest: 0.3 });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.46), usm); m.position.set(0.6, 1.22, s * 0.795); m.rotation.y = s < 0 ? Math.PI : 0; G.add(m); this.us.push(m); }
  }
}
