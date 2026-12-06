// The vehicles of the school bus Short, built in code. Local frame for all of them: +x forward (the nose), +y up, the
// origin on the ground under the middle; +z is the vehicle's right side (the bus door is there).
//   Bus    a 1930s conventional school bus (a long body behind a truck hood), repainted per shot: yellow with black
//          "SCHOOL BUS" boards, or a district's own colour (purple, green, red, white), or red, white and blue; `modern`
//          builds today's bus (a longer, squarer body, big black-framed windows, roof lamps, a stop arm).
//   Truck  a 1930s farm stake truck, kids riding in the open bed.
//   Wagon  a horse-drawn box wagon (the wheat wagon), its tongue reaching forward between the team.
import * as THREE from "three";
import { lam } from "../bridge/build";
import { busSignTex } from "./dpaint";

export type Paint = "yellow" | "purple" | "green" | "red" | "white" | "rwb";
/** National School Bus Chrome, near enough: an orange-yellow */
export const BUS_YELLOW = "#f2a61c";
const COL: Record<Exclude<Paint, "rwb">, string> = { yellow: BUS_YELLOW, purple: "#6a3e8a", green: "#3f6e4a", red: "#a83a2e", white: "#e8e4d8" };

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
const mesh = (G: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const ms = new THREE.Mesh(g, m); ms.castShadow = cast; ms.receiveShadow = true; G.add(ms); return ms; };
/** a wheel turned to face ±z at (x, r, z): a tyre, a pressed-steel disc and a hub (a disc wheel: no spokes to count) */
const discWheel = (G: THREE.Object3D, x: number, z: number, r: number, tyre: THREE.Material, rim: THREE.Material, w = 0.26) => {
  mesh(G, new THREE.CylinderGeometry(r, r, w, 22).rotateX(Math.PI / 2).translate(x, r, z), tyre);
  const s = Math.sign(z) || 1; mesh(G, new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.04, 20).rotateX(Math.PI / 2).translate(x, r, z + s * (w / 2 + 0.005)), rim, false);
  mesh(G, new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.06, 12).rotateX(Math.PI / 2).translate(x, r, z + s * (w / 2 + 0.03)), tyre, false);
};
/** a wooden wheel with all its spokes, facing ±z at (x, r, z) */
const spokeWheel = (G: THREE.Object3D, x: number, z: number, r: number, wood: THREE.Material, iron: THREE.Material, n = 12) => {
  mesh(G, new THREE.TorusGeometry(r - 0.035, 0.04, 6, 28).translate(x, r, z), iron);
  mesh(G, new THREE.CylinderGeometry(0.1, 0.1, 0.22, 12).rotateX(Math.PI / 2).translate(x, r, z), wood);
  for (let k = 0; k < n; k++) mesh(G, new THREE.BoxGeometry(0.035, r - 0.08, 0.04).translate(0, (r - 0.08) / 2 + 0.06, 0).rotateZ((k / n) * Math.PI * 2).translate(x, r, z), wood);
};

export class Bus {
  g = new THREE.Group();
  private lower: THREE.MeshLambertMaterial; private upper: THREE.MeshLambertMaterial; private roof: THREE.MeshLambertMaterial; private hood: THREE.MeshLambertMaterial;
  private signs: THREE.Mesh[] = [];
  /** the front sign board's middle and the side board's middle (local), for cameras and the framing check */
  frontSign = new THREE.Vector3(); sideSign = new THREE.Vector3();
  length: number;
  constructor(key: string, public modern = false) {
    const G = this.g;
    this.lower = new THREE.MeshLambertMaterial({ color: BUS_YELLOW }); this.upper = new THREE.MeshLambertMaterial({ color: BUS_YELLOW });
    this.roof = new THREE.MeshLambertMaterial({ color: BUS_YELLOW }); this.hood = new THREE.MeshLambertMaterial({ color: BUS_YELLOW });
    for (const m of [this.lower, this.upper, this.roof, this.hood]) m.name = "bus_" + key;
    const black = lam("bsBlack", () => ({ color: "#1c1a20" })), glass = lam("bsGlass", () => ({ color: "#2c3846" })), chrome = lam("bsChrome", () => ({ color: "#b8bcc4" })), tyre = lam("bsTyre", () => ({ color: "#1a1a1e" })), lamp = lam("bsLamp", () => ({ color: "#f6ecc0", emissive: "#3a3420" }));
    const sign = new THREE.MeshLambertMaterial({ map: busSignTex() });
    const xb = modern ? -5.6 : -5.0, xf = modern ? 2.3 : 2.4, xh = modern ? 3.5 : 3.95, top = modern ? 3.0 : 2.9, hw = 1.2;
    this.length = xh - xb;
    // the chassis, the body in two bands (lower, upper), the roof
    mesh(G, box(xb + 0.2, 0.5, -0.9, xh - 0.1, 0.86, 0.9), black);
    mesh(G, box(xb, 0.85, -hw, xf, 1.62, hw), this.lower); mesh(G, box(xb, 1.62, -hw, xf, top, hw), this.upper);
    if (modern) mesh(G, box(xb - 0.02, top, -hw + 0.04, xf + 0.02, top + 0.16, hw - 0.04), this.roof);
    else { const rg = new THREE.CylinderGeometry(hw, hw, xf - xb, 28, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2); rg.scale(1, 0.24, 1); rg.translate((xb + xf) / 2, top, 0); mesh(G, rg, this.roof); }
    // black rub rails along both sides
    for (const y of modern ? [1.15, 1.55] : [1.18, 1.6]) for (const s of [-1, 1]) mesh(G, box(xb, y - 0.03, s * hw - 0.02, xf, y + 0.03, s * hw + 0.02), black, false);
    // the windows down both sides, the windshield, the rear door's glass
    const wy0 = modern ? 1.85 : 1.95, wy1 = modern ? 2.75 : 2.6, ww = modern ? 0.9 : 0.72, step = modern ? 1.05 : 0.92;
    for (const s of [-1, 1]) for (let x = xb + 0.55; x + ww < xf - (s > 0 ? 1.05 : 0.35); x += step) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(ww, wy1 - wy0), glass); p.position.set(x + ww / 2, (wy0 + wy1) / 2, s * (hw + 0.006)); p.rotation.y = s > 0 ? 0 : Math.PI; G.add(p);
      if (modern) for (const dy of [wy0 - 0.03, wy1 + 0.03]) mesh(G, box(x - 0.04, dy - 0.03, s * hw - 0.01, x + ww + 0.04, dy + 0.03, s * hw + 0.015), black, false); }
    // the door (right side, at the front): two tall glass leaves
    for (const dx of [0, 0.42]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 1.6), glass); p.position.set(xf - 0.95 + dx, 1.75, hw + 0.007); G.add(p); }
    { const gh = modern ? 0.72 : wy1 - wy0 + 0.1, gy = modern ? 2.2 : (wy0 + wy1) / 2; const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, gh), glass); p.position.set(xf + 0.006, gy, 0); p.rotation.y = Math.PI / 2; G.add(p); }
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), glass); p.position.set(xb - 0.006, 2.2, 0); p.rotation.y = -Math.PI / 2; G.add(p); }
    // the hood, the grille, the fenders, the lamps, the bumper
    if (modern) { mesh(G, box(xf, 0.9, -1.0, xh, 1.75, 1.0), this.hood); mesh(G, box(xh, 0.95, -0.8, xh + 0.04, 1.6, 0.8), black, false); }
    else { mesh(G, box(xf, 0.95, -0.62, xh, 1.85, 0.62), this.hood); mesh(G, box(xh, 1.0, -0.5, xh + 0.05, 1.82, 0.5), black, false); for (let k = 0; k < 7; k++) mesh(G, box(xh + 0.05, 1.08, -0.44 + k * 0.14, xh + 0.07, 1.74, -0.41 + k * 0.14), chrome, false);
      for (const s of [-1, 1]) { mesh(G, box(xf + 0.15, 0.95, s * 0.62, xh - 0.05, 1.25, s * 1.12), black); mesh(G, new THREE.SphereGeometry(0.17, 14, 10).translate(xh - 0.15, 1.5, s * 0.82), chrome); mesh(G, new THREE.CircleGeometry(0.13, 14).rotateY(Math.PI / 2).translate(xh + 0.02, 1.5, s * 0.82), lamp, false); } }
    mesh(G, box(xh + 0.05, 0.55, -1.15, xh + 0.2, 0.78, 1.15), black);
    // the wheels: one front pair, dual rear wheels
    const fx = modern ? 2.0 : 3.1, rx = modern ? -3.4 : -2.9;
    for (const s of [-1, 1]) { discWheel(G, fx, s * 1.0, 0.5, tyre, chrome); discWheel(G, rx, s * 1.0, 0.5, tyre, chrome, 0.42); }
    // roof lamps and the stop arm (today's bus)
    if (modern) { const red = lam("bsRed", () => ({ color: "#d8342a", emissive: "#3a0a08" })), amber = lam("bsAmber", () => ({ color: "#f2a030", emissive: "#3a2408" }));
      for (const s of [-1, 1]) for (const [x, m] of [[xf - 0.12, red], [xf - 0.34, amber], [xb + 0.12, red]] as [number, THREE.Material][]) mesh(G, new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14).rotateZ(Math.PI / 2).translate(x + 0.04, top - 0.18, s * 0.75), m, false);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 8).rotateX(Math.PI / 2), red); arm.position.set(xf - 1.6, 1.7, -hw - 0.04); G.add(arm); }
    // "SCHOOL BUS": a board on the roof at the front, and one along the left side under the windows
    // the front board: on a 1930s bus a board on the roof; on today's, painted into the front above the windshield
    { const fy = modern ? top - 0.2 : top + 0.26, fb = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.37), sign); fb.position.set(xf + 0.012, fy, 0); fb.rotation.y = Math.PI / 2; G.add(fb); this.signs.push(fb);
      if (!modern) mesh(G, box(xf - 0.06, top - 0.05, -0.98, xf, top + 0.46, 0.98), this.upper, false); this.frontSign.set(xf + 0.02, fy, 0);
      const sb = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.4), sign); const sx = (xb + xf) / 2 - 0.3; sb.position.set(sx, 1.39, -hw - 0.008); sb.rotation.y = Math.PI; G.add(sb); this.signs.push(sb); this.sideSign.set(sx, 1.39, -hw - 0.01); }
  }
  /** repaint: one colour all over, or red (lower band and hood), white (upper band) and blue (roof) */
  paint(p: Paint) {
    if (p === "rwb") { this.lower.color.set("#b02a2e"); this.hood.color.set("#b02a2e"); this.upper.color.set("#f2efe6"); this.roof.color.set("#26407a"); }
    else for (const m of [this.lower, this.upper, this.roof, this.hood]) m.color.set(COL[p]);
    for (const s of this.signs) s.visible = p === "yellow";
  }
}

export class Truck {
  g = new THREE.Group();
  /** the bed's floor height and its inside (local x0, x1, half-width): where riders sit */
  bed = { y: 1.08, x0: -2.7, x1: 0.2, hw: 0.95 };
  constructor() {
    const G = this.g, body = lam("bsTruck", () => ({ color: "#3a4f3a" })), black = lam("bsBlack", () => ({ color: "#1c1a20" })), glass = lam("bsGlass", () => ({ color: "#2c3846" })), wood = lam("bsStake", () => ({ color: "#9a7a52" })), tyre = lam("bsTyre", () => ({ color: "#1a1a1e" })), rim = lam("bsRim", () => ({ color: "#8a3028" })), chrome = lam("bsChrome", () => ({ color: "#b8bcc4" }));
    mesh(G, box(-2.9, 0.5, -0.7, 3.1, 0.85, 0.7), black);
    // the cab, its windows; the hood, grille, fenders, lamps, bumper
    mesh(G, box(0.4, 0.85, -0.92, 1.85, 2.35, 0.92), body); mesh(G, box(0.35, 2.35, -0.98, 1.9, 2.45, 0.98), black);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.6), glass); p.position.set(1.3, 1.9, s * 0.925); p.rotation.y = s > 0 ? 0 : Math.PI; G.add(p); }
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.55), glass); p.position.set(1.855, 1.95, 0); p.rotation.y = Math.PI / 2; G.add(p); }
    mesh(G, box(1.85, 0.9, -0.52, 3.15, 1.7, 0.52), body); mesh(G, box(3.15, 0.95, -0.45, 3.2, 1.68, 0.45), chrome, false);
    for (const s of [-1, 1]) { mesh(G, box(2.0, 0.85, s * 0.52, 3.1, 1.12, s * 0.98), black); mesh(G, new THREE.SphereGeometry(0.15, 12, 8).translate(3.0, 1.35, s * 0.72), chrome); }
    mesh(G, box(3.2, 0.5, -1.0, 3.32, 0.7, 1.0), black);
    // the bed: a plank floor, stake sides of three rails (low enough that a seated child's head clears them)
    mesh(G, box(-2.85, 0.95, -1.0, 0.3, this.bed.y, 1.0), wood);
    for (const s of [-1, 1]) { for (const x of [-2.8, -1.85, -0.9, 0.2]) mesh(G, box(x - 0.05, this.bed.y, s * 1.0 - 0.05, x + 0.05, 1.62, s * 1.0 + 0.05), wood);
      for (const y of [1.25, 1.42, 1.58]) mesh(G, box(-2.85, y - 0.045, s * 1.0 - 0.04, 0.3, y + 0.045, s * 1.0 + 0.04), wood); }
    for (const x of [-2.85]) { for (const y of [1.25, 1.42, 1.58]) mesh(G, box(x - 0.04, y - 0.045, -1.0, x + 0.04, y + 0.045, 1.0), wood); }
    for (const s of [-1, 1]) { discWheel(G, 2.55, s * 0.92, 0.42, tyre, rim); discWheel(G, -1.9, s * 0.92, 0.42, tyre, rim, 0.34); }
  }
}

export class Wagon {
  g = new THREE.Group();
  /** the box's floor height and its inside: where riders sit; the tongue's front end (the team stands round it) */
  bed = { y: 0.95, x0: -1.7, x1: 1.7, hw: 0.65 };
  tongue = new THREE.Vector3(4.6, 0.95, 0);
  constructor() {
    const G = this.g, wood = lam("bsWagon", () => ({ color: "#8a5a3a" })), dark = lam("bsWagonDk", () => ({ color: "#5a3a26" })), red = lam("bsWagonRed", () => ({ color: "#9a3a2a" })), iron = lam("bsIron", () => ({ color: "#2a2a30" }));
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
  }
}
