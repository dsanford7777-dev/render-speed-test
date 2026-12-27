// The two machines, built at their real sizes, each as its own group (local origin on the ground or base under the middle,
// nose toward local +z, span along x). They keep the ink outline (an aircraft must read as itself at phone size).
//   flyer()      the 1903 Wright Flyer: two muslin wings 12.3 m across, 1.8 m apart, spruce struts, the twin elevator out in
//                front, the twin rudders behind, two long pusher propellers, the engine beside the pilot's cradle, skids
//   aerodrome()  Langley's Great Aerodrome (Aerodrome A): two pairs of wings one behind the other (14.6 m across), a long
//                tube frame, the little pilot's car, two propellers between the wings, the cross-shaped tail; floats: Curtiss's
//                1914 rebuild on two big floats under the front wings and one under the tail
import * as THREE from "three";
import { Batch, lam } from "../bridge/build";
import { M } from "../frozen/fsets";
import { ctex } from "../bridge/paint";

/** muslin over ribs: an off-white cloth with darker rib lines across the chord (along v) and a pale edge band */
const clothTex = (key: string, ribs: number, col: string, rib: string) => ctex("fwCloth" + key, 1024, 128, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 1024, 128);
  g.fillStyle = "rgba(90,70,40,0.07)"; for (let k = 0; k < 300; k++) g.fillRect((k * 97) % 1024, (k * 61) % 128, 30, 1);
  g.fillStyle = rib; for (let i = 0; i <= ribs; i++) { const x = Math.round((i / ribs) * 1018) + 3; g.fillRect(x - 2, 0, 4, 128); }
  g.fillStyle = "rgba(60,44,26,0.35)"; g.fillRect(0, 0, 1024, 6); g.fillRect(0, 122, 1024, 6); });
const cloth = (key: string, ribs: number, col = "#efe6cc", rib = "rgba(120,92,58,0.55)") => lam("fwClothM" + key, () => ({ map: clothTex(key, ribs, col, rib), side: THREE.DoubleSide }));

const box = (b: Batch, mat: THREE.Material, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => {
  const g = new THREE.BoxGeometry(sx, sy, sz); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(cx, cy, cz); b.add(g, mat); };
/** a strut or tube from a to b, square section t */
const rod = (b: Batch, mat: THREE.Material, a: [number, number, number], c: [number, number, number], t = 0.04, round = false) => {
  const va = new THREE.Vector3(...a), vc = new THREE.Vector3(...c), L = va.distanceTo(vc);
  const g = round ? new THREE.CylinderGeometry(t / 2, t / 2, L, 8) : new THREE.BoxGeometry(t, L, t);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vc.clone().sub(va).normalize()));
  g.translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2); b.add(g, mat); };
/** a flat cloth surface (span along x, chord along z) with a light camber: thin box, cloth on top and bottom */
const wing = (b: Batch, mat: THREE.Material, edge: THREE.Material, cx: number, cy: number, cz: number, span: number, chord: number, dihedral = 0, half: -1 | 0 | 1 = 0) => {
  const g = new THREE.BoxGeometry(span, 0.05, chord, 8, 1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / chord; p.setY(i, p.getY(i) + 0.06 * (1 - 4 * z * z)); }
  g.computeVertexNormals();
  if (half) { g.translate(half * span / 2, 0, 0); g.rotateZ(half * dihedral); } else g.rotateZ(0);
  g.translate(cx, cy, cz); b.add(g, mat);
  // the leading edge: a darker spar along the front
  const e = new THREE.BoxGeometry(span, 0.07, 0.07); if (half) { e.translate(half * span / 2, 0, 0); e.rotateZ(half * dihedral); } e.translate(cx, cy + 0.02, cz + chord / 2); b.add(e, edge); };
/** a two-bladed propeller in the xy plane (shaft along z), diameter d, blades twisted a little */
const prop = (b: Batch, mat: THREE.Material, cx: number, cy: number, cz: number, d: number, ang: number) => {
  for (const s of [0, Math.PI]) { const g = new THREE.BoxGeometry(0.2, d / 2 - 0.08, 0.035); g.translate(0, d / 4 + 0.04, 0); g.rotateY(0.35); g.rotateZ(ang + s); g.translate(cx, cy, cz); b.add(g, mat);
    const tip = new THREE.BoxGeometry(0.16, 0.12, 0.03); tip.translate(0, d / 2 - 0.06, 0); tip.rotateZ(ang + s); tip.translate(cx, cy, cz); b.add(tip, mat); }
  const hub = new THREE.CylinderGeometry(0.07, 0.07, 0.16, 10); hub.rotateX(Math.PI / 2); hub.translate(cx, cy, cz); b.add(hub, M("fwHub", "#3a3430")); };

/** the 1903 Wright Flyer, sitting on its skids (origin on the floor under the middle of the wings, nose toward +z) */
export const flyer = () => {
  const G = new THREE.Group(), b = new Batch();
  const wingM = cloth("W", 38), small = cloth("S", 14), spruce = M("fwSpruce", "#8a6440"), edge = M("fwEdge", "#6a4a2e"), metal = M("fwMetal", "#5a5550"), wood = M("fwProp", "#9a6a3a");
  const yL = 0.78, yU = 2.6, span = 12.3, chord = 1.98;
  wing(b, wingM, edge, 0, yL, 0, span, chord); wing(b, wingM, edge, 0, yU, 0, span, chord);
  // struts: front and rear uprights at every bay (9 bays)
  for (let i = 0; i <= 8; i++) { const x = -span / 2 + 0.25 + (i * (span - 0.5)) / 8; for (const z of [chord / 2 - 0.12, -chord / 2 + 0.12]) rod(b, spruce, [x, yL + 0.04, z], [x, yU - 0.02, z], 0.045); }
  // skids under the lower wing, curving up at the front to carry the elevator outriggers
  for (const x of [-0.55, 0.55]) { rod(b, spruce, [x, 0.04, -1.6], [x, 0.04, 2.0], 0.07); rod(b, spruce, [x, 0.04, 2.0], [x, 0.6, 3.1], 0.07);
    rod(b, spruce, [x, 0.04, -0.9], [x, yL, -0.9], 0.05); rod(b, spruce, [x, 0.04, 0.9], [x, yL, 0.9], 0.05); }
  // the twin elevator out in front on outriggers from both wings
  const ez = 3.15; wing(b, small, edge, 0, 1.35, ez, 4.6, 0.72); wing(b, small, edge, 0, 1.95, ez, 4.6, 0.72);
  for (const x of [-0.55, 0.55]) { rod(b, spruce, [x, yL + 0.02, chord / 2], [x, 1.35, ez - 0.3], 0.045); rod(b, spruce, [x, yU - 0.02, chord / 2], [x, 1.95, ez - 0.3], 0.045); rod(b, spruce, [x, 1.35, ez], [x, 1.95, ez], 0.045); }
  // the twin rudders behind on booms
  const rz = -3.0; for (const x of [-0.32, 0.32]) { box(b, small, x, 1.7, rz, 0.04, 1.75, 0.62); rod(b, spruce, [x, 0.85, rz + 0.3], [x, 2.55, rz + 0.3], 0.04); }
  for (const x of [-0.9, 0.9]) { rod(b, spruce, [x, yL + 0.02, -chord / 2], [Math.sign(x) * 0.32, 0.9, rz + 0.25], 0.04); rod(b, spruce, [x, yU - 0.02, -chord / 2], [Math.sign(x) * 0.32, 2.5, rz + 0.25], 0.04); }
  // the engine on the lower wing right of the middle, the pilot's hip cradle left; the chain tubes back to the propellers
  box(b, metal, -0.75, yL + 0.3, 0.1, 0.55, 0.5, 0.75); box(b, M("fwRad", "#6a6460"), -0.75, yL + 0.75, 0.15, 0.1, 0.5, 0.35);
  box(b, edge, 0.55, yL + 0.1, 0.1, 0.4, 0.12, 0.9);
  for (const x of [-2.4, 2.4]) { rod(b, metal, [-0.75, yL + 0.35, -0.2], [x, 1.6, -1.15], 0.04, true); prop(b, wood, x, 1.6, -1.25, 2.6, x > 0 ? 0.5 : -0.5); rod(b, spruce, [x, yL, -0.9], [x, 1.6, -1.2], 0.05); rod(b, spruce, [x, yU, -0.9], [x, 1.6, -1.2], 0.05); }
  b.build(G, false); return G;
};

/** a crated section of the Flyer's wings (London, 1928): one bay, upper and lower wing 1.8 m apart with spruce struts and a propeller
 *  leaning on it; origin under the middle of the lower wing, span along x */
export const wingBay = () => {
  const G = new THREE.Group(), b = new Batch(); const wingM = cloth("W", 38), edge = M("fwEdge", "#6a4a2e"), spruce = M("fwSpruce", "#8a6440"), wood = M("fwProp", "#9a6a3a");
  const span = 3.0, chord = 1.98, yL = 0.1, yU = 1.9;
  wing(b, wingM, edge, 0, yL, 0, span, chord); wing(b, wingM, edge, 0, yU, 0, span, chord);
  for (let i = 0; i <= 3; i++) { const x = -span / 2 + 0.15 + (i * (span - 0.3)) / 3; for (const z of [chord / 2 - 0.12, -chord / 2 + 0.12]) rod(b, spruce, [x, yL + 0.04, z], [x, yU - 0.02, z], 0.05); }
  b.build(G, false); return G; };
/** a propeller standing on end (Flyer's, 2.6 m): origin at its foot */
export const propStanding = () => { const G = new THREE.Group(), b = new Batch(), wood = M("fwProp", "#9a6a3a");
  const g = new THREE.BoxGeometry(0.22, 2.6, 0.05); g.rotateY(0.3); g.translate(0, 1.3, 0); b.add(g, wood); b.build(G, false); return G; };

/** Langley's Aerodrome A (origin under the middle of the frame at the launch-car level, nose toward +z); floats: the 1914 rebuild */
export const aerodrome = (floats: boolean) => {
  const G = new THREE.Group(), b = new Batch();
  const wingM = cloth("A", 22, "#f2ecdc"), tailM = cloth("T", 8, "#f2ecdc"), tube = M("fwTube", "#8a8e94"), edge = M("fwAEdge", "#6a6460"), car = M("fwCar", "#8a5a34"), wood = M("fwProp", "#9a6a3a");
  const y = floats ? 2.3 : 1.5, span = 7.3, chord = 3.3, dih = 0.1;
  // the frame: a long tube along z with a second one under it, ribs of struts between
  rod(b, tube, [0, y, -6.8], [0, y, 6.2], 0.16, true); rod(b, tube, [0, y - 0.7, -3.5], [0, y - 0.7, 4.0], 0.1, true);
  for (const z of [-3.5, -1.5, 0.5, 2.5, 4.0]) rod(b, tube, [0, y - 0.7, z], [0, y, z], 0.06, true);
  rod(b, tube, [0, y, 6.2], [0, y - 0.7, 4.0], 0.08, true); rod(b, tube, [0, y, -6.8], [0, y - 0.7, -3.5], 0.08, true);
  // two pairs of wings (front at z +3, rear at z -3.2), each half rising out from the frame (dihedral)
  for (const wz of [3.0, -3.2]) for (const h of [-1, 1] as const) wing(b, wingM, edge, 0, y + 0.05, wz, span, chord, dih, h);
  // king posts above and below each wing pair (no wires: the posts carry the look)
  for (const wz of [3.0, -3.2]) { rod(b, tube, [0, y, wz], [0, y + 1.4, wz], 0.06, true); }
  // the pilot's car: a small open boat hull (varnished wood, a dark open cockpit, a seat, a steering wheel on a column) under the frame
  { const h = new THREE.CapsuleGeometry(0.4, 1.5, 4, 12); h.rotateX(Math.PI / 2); h.scale(1, 0.7, 1); h.translate(0, y - 1.0, 0.6); b.add(h, car);
    box(b, M("fwCarIn", "#2a1c12"), 0, y - 0.73, 0.5, 0.46, 0.04, 1.3); box(b, M("fwSeat", "#5a3a22"), 0, y - 0.66, 0.15, 0.4, 0.1, 0.4);
    rod(b, tube, [0, y - 0.74, 1.3], [0, y - 0.36, 1.1], 0.05, true);
    { const w = new THREE.TorusGeometry(0.22, 0.03, 8, 18); w.translate(0, y - 0.3, 1.08); b.add(w, M("fwWheel", "#3a2a1e")); }
    for (const z of [-0.2, 1.4]) rod(b, tube, [0, y - 0.72, z], [0, y - 0.7, z], 0.05, true); }
  // the engine between the wing pairs: a dark crankcase with a cylinder out to each side (finned rings), a flywheel, an exhaust pipe;
  // shafts from it run out to the two propellers
  { const dk = M("fwEng", "#3e3a3a"), fin = M("fwEngFin", "#8a8480");
    box(b, dk, 0, y - 0.42, -0.6, 0.55, 0.34, 0.7);
    for (const sx of [-1, 1]) { rod(b, fin, [sx * 0.28, y - 0.42, -0.6], [sx * 0.72, y - 0.42, -0.6], 0.3, true); for (const dx of [0.4, 0.52, 0.64]) rod(b, dk, [sx * dx, y - 0.42, -0.6], [sx * (dx + 0.03), y - 0.42, -0.6], 0.36, true); }
    rod(b, dk, [0, y - 0.42, -0.95], [0, y - 0.42, -1.02], 0.62, true);
    rod(b, M("fwPipe", "#6a6460"), [0.2, y - 0.24, -0.3], [0.2, y - 0.16, -1.25], 0.07, true); }
  // the two propellers on outriggers between the wing pairs
  for (const x of [-1.7, 1.7]) { rod(b, tube, [0, y - 0.42, -0.6], [x, y - 0.15, -0.6], 0.06, true); prop(b, wood, x, y - 0.15, -0.3, 3.0, x > 0 ? 0.7 : -0.7); }
  // the cross-shaped tail at the back
  box(b, tailM, 0, y, -8.0, 3.2, 0.04, 2.2); box(b, tailM, 0, y, -8.0, 0.04, 2.6, 2.2); rod(b, tube, [0, y, -6.8], [0, y, -8.9], 0.08, true);
  if (floats) { // two long floats under the front wings and one under the tail, on struts
    const fl = M("fwFloat", "#d8d0bc");
    for (const x of [-2.4, 2.4]) { const g = new THREE.CapsuleGeometry(0.42, 4.2, 4, 12); g.rotateX(Math.PI / 2); g.scale(1, 0.75, 1); g.translate(x, 0.3, 2.2); b.add(g, fl);
      rod(b, tube, [x, 0.55, 1.0], [x * 0.3, y - 0.7, 1.0], 0.07, true); rod(b, tube, [x, 0.55, 3.4], [x * 0.3, y - 0.7, 3.4], 0.07, true); rod(b, tube, [x, 0.55, 2.2], [x, y + 0.2, 2.2], 0.06, true); }
    const g = new THREE.CapsuleGeometry(0.3, 1.6, 4, 10); g.rotateX(Math.PI / 2); g.scale(1, 0.75, 1); g.translate(0, 0.25, -6.5); b.add(g, fl);
    rod(b, tube, [0, 0.45, -6.5], [0, y, -6.5], 0.07, true);
  } else { // the launch car it rode on the catapult track: a low black frame under the middle
    box(b, M("fwLaunch", "#2a2624"), 0, y - 1.38, 0.3, 1.0, 0.16, 3.2);
    rod(b, tube, [0, y - 1.3, -0.8], [0, y - 0.7, -0.8], 0.08, true); rod(b, tube, [0, y - 1.3, 1.6], [0, y - 0.7, 1.6], 0.08, true);
  }
  b.build(G, false); return G;
};

/** a plank crate (origin on the floor under its middle): boards, corner battens */
export const crateBox = (w: number, h: number, d: number, key = "") => {
  const G = new THREE.Group(), b = new Batch();
  const planks = lam("fwCrate" + key, () => ({ map: ctex("fwCrateT", 256, 256, (g) => { g.fillStyle = "#b08a5a"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(80,56,30,0.22)"; for (let k = 0; k < 120; k++) g.fillRect((k * 53) % 256, (k * 37) % 256, 40 + ((k * 17) % 50), 1);
    g.fillStyle = "#6a4a2a"; for (let y = 0; y < 256; y += 51) g.fillRect(0, y, 256, 3); }), color: "#ffffff" }));
  box(b, planks, 0, h / 2, 0, w, h, d);
  const bat = M("fwBatten", "#7a5a36"), t = 0.09;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, bat, sx * (w / 2 - t / 2 + 0.02), h / 2, sz * (d / 2 - t / 2 + 0.02), t, h + 0.02, t);
  for (const sz of [-1, 1]) for (const yy of [0.05, h - 0.05]) box(b, bat, 0, yy, sz * (d / 2 + 0.01), w, t, 0.03);
  b.build(G, true); return G;
};
