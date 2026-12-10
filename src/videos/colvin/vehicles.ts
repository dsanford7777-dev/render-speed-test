// The vehicles of the Claudette Colvin Short, built in code. Local frame: +x forward (the nose), +y up, the origin on the
// street under the middle; +z is the vehicle's right side (the bus door is there).
//   CityBus  a 1950s transit bus (the rounded "old look" city bus): cream over green, a rounded roof, a window for every
//            row, folding front doors on the right. Its inside is built too: a rubber floor with an aisle, ten rows of
//            two-seat benches each side facing forward, a long back seat, the driver's seat with its wheel and the fare
//            box, grab rails, a cream ceiling with lamps. Window openings carry a faint glass.
//   Patrol   a 1950s police sedan, black with white doors.
import * as THREE from "three";
import { lam } from "../bridge/build";
import { busSignTex } from "./dpaint";
import { BUS, rowX } from "./place";

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => { const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
const mesh = (G: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const ms = new THREE.Mesh(g, m); ms.castShadow = cast; ms.receiveShadow = true; G.add(ms); return ms; };
const wheel = (G: THREE.Object3D, x: number, z: number, r: number, tyre: THREE.Material, rim: THREE.Material, w = 0.3) => {
  mesh(G, new THREE.CylinderGeometry(r, r, w, 22).rotateX(Math.PI / 2).translate(x, r, z), tyre);
  const s = Math.sign(z) || 1; mesh(G, new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.04, 20).rotateX(Math.PI / 2).translate(x, r, z + s * (w / 2 + 0.005)), rim, false);
  mesh(G, new THREE.CylinderGeometry(r * 0.18, r * 0.18, 0.06, 12).rotateX(Math.PI / 2).translate(x, r, z + s * (w / 2 + 0.03)), tyre, false);
};
const rod = (G: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); mesh(G, g, m, false); };

export const BUS_GREEN = "#2f6a4c", BUS_CREAM = "#ece2c4";
/** the door opening on the right side (local x range) */
export const DOOR = { x0: 3.72, x1: 4.72 };

export class CityBus {
  g = new THREE.Group();
  /** the destination sign's middle (local) for cameras and the framing check */
  sign = new THREE.Vector3();
  constructor() {
    const G = this.g, { xb, xf, hw, floor, roof } = BUS;
    const green = lam("cbGreen", () => ({ color: BUS_GREEN })), cream = lam("cbCream", () => ({ color: BUS_CREAM })), black = lam("cbBlack", () => ({ color: "#1c1a20" })), chrome = lam("cbChrome", () => ({ color: "#b8bcc4" })), tyre = lam("cbTyre", () => ({ color: "#1a1a1e" }));
    const inside = lam("cbInside", () => ({ color: "#d6c9a2" })), rubber = lam("cbRubber", () => ({ color: "#4a4440" })), seatM = lam("cbSeat", () => ({ color: "#7a5a3e" })), seatBk = lam("cbSeatBack", () => ({ color: "#6a4c34" })), ceil = lam("cbCeil", () => ({ color: "#efe6cc" }));
    const lampM = lam("cbLamp", () => ({ color: "#fff6dc", emissive: "#6a6040" })), glass = new THREE.MeshLambertMaterial({ color: "#9ab0b8", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
    const sill = 1.55, head = 2.42, top = 2.78;
    // the chassis and the floor
    mesh(G, box(xb + 0.3, 0.38, -hw + 0.15, xf - 0.3, floor - 0.12, hw - 0.15), black);
    mesh(G, box(xb, floor - 0.12, -hw, xf, floor, hw), rubber, false);
    mesh(G, box(xb + 0.2, floor, -BUS.aisle + 0.04, 4.2, floor + 0.005, BUS.aisle - 0.04), lam("cbAisle", () => ({ color: "#5a524a" })), false);
    // the sides: a green skirt to the sill, posts between the windows, a cream band over them; lined inside
    const posts: number[] = []; for (let k = 0; k <= BUS.rows; k++) posts.push(rowX(k) + BUS.pitch / 2 - 0.05);
    for (const s of [-1, 1]) {
      const zo = s * hw, zi = s * (hw - 0.05);
      // the skirt (the door side leaves the door opening)
      const runs: [number, number][] = s > 0 ? [[xb, DOOR.x0], [DOOR.x1, xf]] : [[xb, xf]];
      for (const [a, b] of runs) { mesh(G, box(a, 0.45, zo - 0.03, b, sill, zo + 0.03), green); mesh(G, box(a, floor, zi - 0.02, b, sill, zi + 0.02), inside, false); }
      // window posts (cream) and the band above the windows
      for (const px of posts) if (!(s > 0 && px > DOOR.x0 - 0.05 && px < DOOR.x1 + 0.05)) mesh(G, box(px - 0.05, sill, zo - 0.03, px + 0.05, head, zo + 0.03), cream);
      mesh(G, box(xb, head, zo - 0.03, xf, top, zo + 0.03), cream);
      mesh(G, box(xb, sill - 0.06, zo - 0.035, xf, sill, zo + 0.035), chrome, false);
      // the rear corner and front corner pillars
      mesh(G, box(xb, sill, zo - 0.03, posts[posts.length - 1] - 0.05, head, zo + 0.03), cream);
      // faint glass in each opening
      for (let k = 0; k < posts.length - 1; k++) { const a = posts[k + 1] + 0.05, b = posts[k] - 0.05; if (s > 0 && b > DOOR.x0 - 0.1) continue; const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, head - sill - 0.04), glass); p.position.set((a + b) / 2, (sill + head) / 2, zo); p.renderOrder = 2; G.add(p); }
      // the front side window beside the driver / over the door
      if (s < 0) { const a = posts[0] + 0.05, b = xf - 0.25; const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, head - sill - 0.04), glass); p.position.set((a + b) / 2, (sill + head) / 2, zo); G.add(p); mesh(G, box(b, sill, zo - 0.03, xf, head, zo + 0.03), cream); }
      else mesh(G, box(DOOR.x1, sill, zo - 0.03, xf, head, zo + 0.03), cream);
      // the stripe under the windows
      mesh(G, box(xb, 1.25, zo - (s * 0.035), xf, 1.33, zo + s * 0.035), cream, false);
    }
    // the door: two folding leaves standing open, the steps
    for (const dz of [0.22, 0.5]) mesh(G, box(DOOR.x0 + 0.02, 0.5, hw - dz - 0.02, DOOR.x0 + 0.06, head, hw - dz + 0.02), chrome, false);
    for (const dx of [0.98]) { mesh(G, box(DOOR.x1 - 0.06, 0.5, hw - 0.5, DOOR.x1 - 0.02, head, hw - 0.46), chrome, false); void dx; }
    mesh(G, box(DOOR.x0, 0.38, hw - 0.4, DOOR.x1, 0.45, hw + 0.02), rubber, false);
    mesh(G, box(DOOR.x0, floor - 0.02, hw - 0.6, DOOR.x1, floor, hw - 0.3), rubber, false);
    mesh(G, box(DOOR.x0, top - 0.02, hw - 0.05, DOOR.x1, head, hw + 0.03), cream);
    // the roof: a low curved shell, a ceiling under it with lamps
    { const rg = new THREE.CylinderGeometry(hw, hw, xf - xb, 32, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2); rg.scale(1, (roof - top) / hw, 1); rg.translate((xb + xf) / 2, top, 0); const m = mesh(G, rg, cream); (m.material as THREE.Material).side = THREE.DoubleSide; }
    mesh(G, box(xb, top - 0.03, -hw + 0.04, xf, top - 0.01, hw - 0.04), ceil, false);
    for (let k = 0; k < 5; k++) { const x = 3.2 - k * 1.9; mesh(G, box(x - 0.45, top - 0.05, -0.12, x + 0.45, top - 0.03, 0.12), lampM, false); }
    // the front: skirt and dash under a two-pane windshield, the destination sign over it; bumper and lamps
    mesh(G, box(xf - 0.05, 0.45, -hw, xf + 0.03, sill - 0.05, hw), green);
    mesh(G, box(xf - 0.05, sill - 0.05, -hw, xf + 0.03, sill + 0.02, hw), cream);
    mesh(G, box(xf - 0.05, head, -hw, xf + 0.03, top, hw), cream);
    for (const z of [-hw + 0.04, -0.03, hw - 0.04]) mesh(G, box(xf - 0.05, sill, z - 0.04, xf + 0.03, head, z + 0.04), cream);
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw - 0.1, head - sill - 0.02), glass); p.rotation.y = Math.PI / 2; p.position.set(xf, (sill + head) / 2, 0); G.add(p); }
    { const sm = new THREE.MeshLambertMaterial({ map: busSignTex(), emissive: new THREE.Color("#3a3420"), emissiveMap: busSignTex() }), p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.2), sm); p.rotation.y = Math.PI / 2; p.position.set(xf + 0.035, (head + top) / 2, 0); G.add(p); this.sign.set(xf + 0.04, (head + top) / 2, 0); }
    mesh(G, box(xf + 0.03, 0.42, -hw + 0.05, xf + 0.16, 0.6, hw - 0.05), chrome);
    for (const s of [-1, 1]) { mesh(G, new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16).rotateZ(Math.PI / 2).translate(xf + 0.04, 0.95, s * 0.88), lam("cbHead", () => ({ color: "#f6ecc0", emissive: "#3a3420" })), false); }
    // the back: a skirt, a small rear window, the back seat's wall
    mesh(G, box(xb - 0.03, 0.45, -hw, xb + 0.05, sill + 0.15, hw), green); mesh(G, box(xb - 0.03, sill + 0.15, -hw, xb + 0.05, top, hw), cream);
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), lam("cbRearGlass", () => ({ color: "#2c3846" }))); p.rotation.y = -Math.PI / 2; p.position.set(xb - 0.035, 2.0, 0); G.add(p); }
    mesh(G, box(xb + 0.05, floor, -hw + 0.05, xb + 0.1, sill + 0.15, hw - 0.05), inside, false);
    // the wheels in their wells
    for (const s of [-1, 1]) { wheel(G, 3.45, s * (hw - 0.12), 0.5, tyre, chrome); wheel(G, -3.25, s * (hw - 0.12), 0.5, tyre, chrome, 0.42); }
    // ---- inside: the seats, two to a row each side, facing forward; the long back seat; grab rails ----
    for (let k = 0; k < BUS.rows; k++) for (const s of [-1, 1]) {
      const x = rowX(k), z0 = s * BUS.seatIn, z1 = s * BUS.seatOut;
      mesh(G, box(x - 0.22, BUS.seat - 0.1, z0, x + 0.22, BUS.seat, z1), seatM);
      mesh(G, box(x - 0.3, BUS.seat, z0, x - 0.22, BUS.seat + 0.46, z1), seatBk);
      mesh(G, box(x - 0.05, floor, z0 + s * 0.05, x + 0.05, BUS.seat - 0.1, z0 + s * 0.12), chrome, false);
      rod(G, new THREE.Vector3(x - 0.26, BUS.seat + 0.5, z0), new THREE.Vector3(x - 0.26, BUS.seat + 0.5, z1 - s * 0.05), 0.018, chrome);
    }
    { const x = xb + 0.45; mesh(G, box(x - 0.25, BUS.seat - 0.1, -hw + 0.08, x + 0.25, BUS.seat, hw - 0.08), seatM); mesh(G, box(xb + 0.1, BUS.seat, -hw + 0.08, xb + 0.2, BUS.seat + 0.66, hw - 0.08), seatBk); }
    for (const s of [-1, 1]) rod(G, new THREE.Vector3(xb + 0.4, 2.35, s * 0.42), new THREE.Vector3(3.9, 2.35, s * 0.42), 0.018, chrome);
    // the driver: his seat at the front left, the wheel, the fare box by the door
    { const dx = 4.35, dz = -0.72; mesh(G, box(dx - 0.25, BUS.seat - 0.1, dz - 0.25, dx + 0.25, BUS.seat, dz + 0.25), seatM); mesh(G, box(dx - 0.33, BUS.seat, dz - 0.25, dx - 0.25, BUS.seat + 0.6, dz + 0.25), seatBk);
      mesh(G, new THREE.TorusGeometry(0.22, 0.025, 8, 24).rotateY(Math.PI / 2).rotateZ(-0.5).translate(dx + 0.45, 1.55, dz), black, false);
      mesh(G, box(4.85, floor, -hw + 0.06, xf - 0.05, sill - 0.05, hw - 0.06), lam("cbDash", () => ({ color: "#3a3a40" })), false);
      mesh(G, box(4.45, floor, 0.25, 4.65, 1.6, 0.45), chrome); mesh(G, box(4.4, 1.6, 0.2, 4.7, 1.82, 0.5), lam("cbFare", () => ({ color: "#5a5e66" }))); }
    // a stanchion at the door
    rod(G, new THREE.Vector3(DOOR.x0 - 0.05, floor, 0.45), new THREE.Vector3(DOOR.x0 - 0.05, top - 0.04, 0.45), 0.022, chrome);
  }
}

export class Patrol {
  g = new THREE.Group();
  constructor() {
    const G = this.g, black = lam("pcBlack", () => ({ color: "#1e1e24" })), white = lam("pcWhite", () => ({ color: "#eeeae0" })), glass = lam("pcGlass", () => ({ color: "#2c3846" })), chrome = lam("pcChrome", () => ({ color: "#b8bcc4" })), tyre = lam("pcTyre", () => ({ color: "#1a1a1e" }));
    mesh(G, box(-2.55, 0.35, -0.9, 2.55, 0.95, 0.9), black);
    for (const s of [-1, 1]) mesh(G, box(-0.9, 0.4, s * 0.9 - 0.02, 0.9, 0.93, s * 0.9 + 0.02), white, false);
    mesh(G, box(-1.2, 0.95, -0.82, 0.9, 1.45, 0.82), black);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.4), glass); p.position.set(-0.15, 1.2, s * 0.83); p.rotation.y = s > 0 ? 0 : Math.PI; G.add(p); }
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.4), glass); p.rotation.y = Math.PI / 2; p.position.set(0.905, 1.2, 0); G.add(p); }
    mesh(G, box(2.55, 0.35, -0.85, 2.65, 0.55, 0.85), chrome); mesh(G, box(-2.65, 0.35, -0.85, -2.55, 0.55, 0.85), chrome);
    mesh(G, new THREE.CylinderGeometry(0.1, 0.12, 0.14, 12).translate(-0.2, 1.52, 0), lam("pcLamp", () => ({ color: "#d8342a", emissive: "#4a0a08" })), false);
    for (const s of [-1, 1]) { wheel(G, 1.6, s * 0.86, 0.36, tyre, chrome, 0.24); wheel(G, -1.6, s * 0.86, 0.36, tyre, chrome, 0.24); }
  }
}
