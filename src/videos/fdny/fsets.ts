// The FDNY sets (place.ts says where) and the apparatus: today's engine, the volunteers' hand-pumper, the 1865 steam engine.
// Built to the background rules: sets carry no ink line (NOINK), the ground is shaded per pixel in world space (soft value
// noise and worn setts, no tiled bitmap), skies are closed, every post reaches the ground, nothing floats; wheels have all
// their spokes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, roofHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, BLK, FH, TRUCK, AM, OLD, ROOM, DESK, TABLE, PANEL, OLDSIGN, RACE, V3 } from "./place";
import { rep, skyTex, SkyKind, signTex, windowTex, truckSideTex, truckFrontTex, panelTex, PanelState, dutchFrontTex, rowFrontTex, bayTex, tigerTex, sixTex, smokeTex, flameTex, glowTex, burnWinTex } from "./cpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const NOISE = `float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`;

/** street ground: a base colour mottled by soft value noise; with setts, rows of small worn stones drawn per pixel (each stone
 *  its own shade, soft dark joints that fade out with distance so they never alias into stripes) */
const groundMat = (key: string, base: string, setts: boolean) => { const m = lam(key, () => ({ color: base }));
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vSgP.xz; float n = sgF(p * 0.18), n2 = sgF(p * 1.3 + 4.0);
    diffuseColor.rgb *= 0.86 + 0.22 * n + 0.08 * n2;
    ${setts ? `vec2 q = vec2(p.x / 0.22, p.y / 0.14); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 c = floor(q), f = fract(q);
    float w = fwidth(q.x) + fwidth(q.y), fade = 1.0 - smoothstep(0.25, 0.7, w);
    float edge = smoothstep(0.0, 0.12 + w, f.x) * smoothstep(0.0, 0.12 + w, 1.0 - f.x) * smoothstep(0.0, 0.16 + w, f.y) * smoothstep(0.0, 0.16 + w, 1.0 - f.y);
    float sh = 0.9 + 0.2 * sgH(c);
    diffuseColor.rgb *= mix(1.0, (0.72 + 0.28 * edge) * sh, fade);` : ""}
  }`); };
  return m; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a flat textured face (a building front, a sign) facing -z (toward the cameras) */
const face = (G: THREE.Object3D, tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number, key: string, basic = false) => {
  const mat = basic ? new THREE.MeshBasicMaterial({ map: tex }) : lam(key, () => ({ map: tex }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };
const cyl = (rt: number, rb: number, h: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; };

/** a wooden wheel with all its spokes, its axis along z, at (x, r, z) */
const spokeWheel = (rb: Batch, x: number, z: number, r: number, wood: THREE.Material, iron: THREE.Material, n = 12, hubM?: THREE.Material) => {
  rb.add(new THREE.TorusGeometry(r - 0.035, 0.04, 6, 36).translate(x, r, z), iron);
  rb.add(new THREE.TorusGeometry(r - 0.09, 0.03, 6, 36).translate(x, r, z), wood);
  rb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12).rotateX(Math.PI / 2).translate(x, r, z), hubM ?? wood);
  for (let k = 0; k < n; k++) rb.add(new THREE.BoxGeometry(0.03, r - 0.1, 0.035).translate(0, (r - 0.1) / 2 + 0.06, 0).rotateZ((k / n) * Math.PI * 2).translate(x, r, z), wood);
};

// =====================================================================================================================
// today's FDNY engine. Local frame: +x forward (the cab), origin on the ground under the middle. The -z side's picture has
// the cab at its left, the +z side's at its right, so FDNY reads the right way round from both sides.
export const buildTruck = () => {
  const G = new THREE.Group(), rb = new Batch(), { hl, hw, h } = TRUCK, red = M("fdTrRed", "#c01e22"), dk = M("fdTrDk", "#1e1e22"), chrome = M("fdTrCh", "#cfd2d8"), tire = M("fdTire", "#1a1a1c");
  const cabL = 2.3, y0 = 0.55, cabTop = h + 0.32;
  rb.add(B(-hl, y0, -hw, hl - cabL - 0.05, h - 0.1, hw), red);
  rb.add(B(hl - cabL, y0, -hw, hl, h, hw), red);
  // the cab stands taller than the body: its raised roof, a dark windscreen wrapping the front, side windows, the light bar
  const glass = M("fdTrGlass", "#4a5a6a");
  rb.add(B(hl - cabL, h - 0.02, -hw, hl - 0.15, cabTop, hw), red);
  rb.add(B(hl - 0.15, h - 0.02, -hw + 0.08, hl + 0.01, cabTop - 0.05, hw - 0.08), glass);
  for (const s of [-1, 1]) rb.add(B(hl - cabL + 0.25, h + 0.02, s * (hw + 0.005), hl - 0.3, cabTop - 0.06, s * (hw + 0.012)), glass);
  rb.add(B(hl - 1.6, cabTop, -0.85, hl - 0.3, cabTop + 0.16, 0.85), M("fdLightBar", "#e8282c"));
  // the bumper, the step under the cab door
  rb.add(B(hl, 0.45, -hw - 0.05, hl + 0.25, 0.75, hw + 0.05), chrome);
  for (const s of [-1, 1]) rb.add(B(hl - cabL + 0.25, 0.35, s * hw, hl - 0.3, 0.45, s * (hw + 0.18)), chrome);
  // the aerial ladder bedded on the body: a turntable at the rear, two trussed sides (top and bottom rails with uprights, so it
  // reads as a ladder from the side), rungs across; it rises a little toward the cab and rests on a cradle behind it
  const lad = M("fdLadder", "#d8dade"), ty0 = h - 0.1;
  rb.add(at(cyl(0.75, 0.8, 0.28, 24), -hl + 1.1, ty0 + 0.14, 0), chrome);
  rb.add(B(hl - cabL - 0.4, ty0, -0.5, hl - cabL - 0.22, cabTop + 0.1, 0.5), dk);
  { const x0 = -hl - 0.7, x1 = hl - 0.25, yA = ty0 + 0.42, yB = cabTop + 0.22, L = x1 - x0, ang = Math.atan2(yB - yA, L), len = Math.hypot(L, yB - yA);
    const lg = new THREE.Group(); lg.position.set(x0, yA, 0); lg.rotation.z = ang;
    const lb = new Batch();
    for (const s of [-1, 1]) { for (const yy of [0, 0.34]) lb.add(B(0, yy - 0.04, s * 0.5 - 0.035, len, yy + 0.04, s * 0.5 + 0.035), lad);
      for (let xx = 0.15; xx < len; xx += 0.42) lb.add(B(xx - 0.025, 0, s * 0.5 - 0.02, xx + 0.025, 0.34, s * 0.5 + 0.02), lad); }
    for (let xx = 0.15; xx < len; xx += 0.3) lb.add(at(cyl(0.022, 0.022, 1.0, 8), xx, 0.02, 0, Math.PI / 2), lad);
    lb.build(lg, true); G.add(lg);
    rb.add(B(-hl + 0.75, ty0, -0.55, -hl + 1.45, yA - 0.02, 0.55), dk); }
  // wheels: a round tyre (a torus over a dark disc), a chrome rim with lug nuts and a hub; the front under the cab, two rear axles
  for (const x of [hl - 1.2, -hl + 2.2, -hl + 1.0]) for (const s of [-1, 1]) { const z = s * (hw - 0.12);
    rb.add(new THREE.TorusGeometry(0.4, 0.13, 12, 36).translate(x, 0.53, z + s * 0.06), tire);
    rb.add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 28).rotateX(Math.PI / 2).translate(x, 0.53, z), tire);
    rb.add(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 24).rotateX(Math.PI / 2).translate(x, 0.53, z + s * 0.17), chrome);
    rb.add(new THREE.TorusGeometry(0.27, 0.025, 6, 24).translate(x, 0.53, z + s * 0.19), M("fdRimRim", "#9a9ca2"));
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rb.add(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 6).rotateX(Math.PI / 2).translate(x + 0.15 * Math.cos(a), 0.53 + 0.15 * Math.sin(a), z + s * 0.2), dk); }
    rb.add(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12).rotateX(Math.PI / 2).translate(x, 0.53, z + s * 0.2), dk); }
  rb.build(G, true);
  // the painted sides and the front
  const sideH = h - 0.1 - y0 + 0.0;
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * hl, sideH), lam("fdTrSide" + s, () => ({ map: truckSideTex(s < 0) })));
    m.position.set(0, y0 + sideH / 2, s * (hw + 0.012)); if (s < 0) m.rotation.y = Math.PI; m.layers.set(NOINK); G.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw, h - y0 - 0.02), lam("fdTrFront", () => ({ map: truckFrontTex() }))); m.position.set(hl + 0.012, y0 + (h - y0) / 2, 0); m.rotation.y = Math.PI / 2; m.layers.set(NOINK); G.add(m); }
  G.traverse((o) => o.layers.set(NOINK));
  return G;
};

// =====================================================================================================================
// the volunteers' hand-pumper (1850s). Local frame: +x forward (the tongue), origin on the ground under the middle. A painted
// box (the cistern) on four spoked wheels, a brass air chamber standing up from its middle, the long pump brakes along both
// sides on their posts, the tongue forward. `drag` (its front end, local) is where the drag rope is tied on.
export const PUMPER = { brakeY: 1.62, brakeZ: 0.78, drag: new THREE.Vector3(2.25, 0.62, 0) };
export const buildPumper = (body: string, trim: string, six = false) => {
  const G = new THREE.Group(), rb = new Batch(), bodyM = M("fdPmp" + body, body), trimM = M("fdPmpT" + trim, trim), brass = M("fdBrass", "#d4a83e"), iron = M("fdIron", "#2a2a30"), wood = M("fdPmpW" + body, "#4a3020");
  rb.add(B(-1.15, 0.62, -0.45, 1.15, 1.35, 0.45), bodyM);
  rb.add(B(-1.18, 1.3, -0.48, 1.18, 1.38, 0.48), trimM);
  rb.add(B(-1.18, 0.62, -0.48, 1.18, 0.7, 0.48), trimM);
  // a low brass air chamber (a short rounded dome: a tall one read as a gas cylinder, fdny contact review 12)
  rb.add(at(cyl(0.17, 0.19, 0.22, 18), 0, 1.35 + 0.11, 0), brass); rb.add(new THREE.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.57, 0), brass);
  // the pump's rocking beam across the top, pivoted on the posts (the brakes hang from its ends along both sides)
  rb.add(B(-0.06, PUMPER.brakeY - 0.02, -PUMPER.brakeZ, 0.06, PUMPER.brakeY + 0.06, PUMPER.brakeZ), M("fdPmpBeam", "#8a5a32"));
  for (const s of [-1, 1]) { rb.add(B(-0.06, 1.35, s * 0.44, 0.06, PUMPER.brakeY, s * 0.5), iron);
    rb.add(B(-0.06, PUMPER.brakeY - 0.06, s * 0.5, 0.06, PUMPER.brakeY + 0.04, s * PUMPER.brakeZ), iron);
    const br = new THREE.CylinderGeometry(0.05, 0.05, 4.2, 10); br.rotateZ(Math.PI / 2); br.translate(0, PUMPER.brakeY, s * PUMPER.brakeZ); rb.add(br, M("fdPmpBrake", "#b07a44"));
    for (const ex of [-2.1, 2.1]) rb.add(at(cyl(0.06, 0.06, 0.1, 10), ex, PUMPER.brakeY, s * PUMPER.brakeZ, 0, Math.PI / 2), brass); }
  { const wb = new Batch(); for (const x of [-0.8, 0.8]) for (const s of [-1, 1]) spokeWheel(wb, x, s * 0.62, 0.5, wood, iron, 12, brass); wb.build(G, false); }
  for (const x of [-0.8, 0.8]) rb.add(B(x - 0.05, 0.45, -0.64, x + 0.05, 0.55, 0.64), iron);
  { const t = new THREE.CylinderGeometry(0.035, 0.04, 1.15, 8); t.rotateZ(Math.PI / 2); t.translate(1.7, 0.6, 0); rb.add(t, wood); }
  rb.add(new THREE.TorusGeometry(0.05, 0.015, 6, 12).rotateY(Math.PI / 2).translate(2.27, 0.6, 0), iron);
  rb.build(G, true);
  // Engine Company 6's own: a round white plate with a black 6 on the front and on both sides of the cistern
  if (six) { const pm = new THREE.MeshLambertMaterial({ map: sixTex() });
    for (const [x, z, ry] of [[1.19, 0, Math.PI / 2], [0, 0.49, 0], [0, -0.49, Math.PI]] as [number, number, number][]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), pm); m.rotation.y = ry; m.position.set(x, 0.98, z); G.add(m); } }
  G.traverse((o) => o.layers.set(NOINK));
  return G;
};

// =====================================================================================================================
// the 1865 steam fire engine. Local frame: +x forward, origin on the ground under the middle. The tall nickel boiler at the back
// with its stack, the pump and the brass air chamber in the middle, the driver's box seat high at the front over a lettered
// panel, big spoked rear wheels, smaller front ones, the pole forward between the two horses (it swings down to the ground when
// they are unhitched: `hitch`).
export const STEAM = { seat: new THREE.Vector3(1.15, 2.0, 0), poleY: 0.95, poleL: 3.2, rearR: 0.78, frontR: 0.56 };
export class Steamer {
  g = new THREE.Group(); pole = new THREE.Group(); panels: THREE.Mesh[] = [];
  hitch(on: boolean) { this.pole.rotation.z = on ? 0 : -Math.atan2(STEAM.poleY - 0.06, STEAM.poleL - 0.1); }
  setPanel(st: PanelState, k = 1) { const t = panelTex(st, k); for (const p of this.panels) { const m = p.material as THREE.MeshLambertMaterial; if (m.map !== t) { m.map = t; m.needsUpdate = true; } } }
  constructor() {
    const G = this.g, rb = new Batch(), red = M("fdStRed", "#b82a22"), nickel = M("fdNickel", "#cfccc4"), brass = M("fdBrass", "#d4a83e"), iron = M("fdIron", "#2a2a30"), wood = M("fdStW", "#6a2a1e"), seatM = M("fdSeat", "#2a1e18");
    // the frame: two side rails from the rear axle to the front, painted red
    for (const s of [-1, 1]) rb.add(B(-1.9, 0.82, s * 0.38 - 0.05, 1.6, 0.96, s * 0.38 + 0.05), red);
    // the boiler (nickel, brass bands), its stack with a flared crown
    rb.add(at(cyl(0.42, 0.44, 1.55, 24), -1.55, 0.9 + 0.775, 0), nickel);
    for (const y of [1.1, 1.65, 2.2]) rb.add(at(cyl(0.445, 0.445, 0.07, 24), -1.55, y, 0), brass);
    rb.add(at(cyl(0.16, 0.2, 0.75, 16), -1.55, 2.45 + 0.375, 0), iron); rb.add(at(cyl(0.3, 0.16, 0.22, 16), -1.55, 3.3, 0), iron);
    // the pump (a red block) and the brass air chamber (a tall rounded flask) between the boiler and the seat
    rb.add(B(-0.95, 0.96, -0.32, 0.2, 1.4, 0.32), red);
    rb.add(at(cyl(0.17, 0.2, 0.7, 18), -0.35, 1.4 + 0.35, 0), brass); rb.add(new THREE.SphereGeometry(0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(-0.35, 2.1, 0), brass);
    // the hose box under the seat (the lettering panels are on its sides), the box seat, its footboard and back
    rb.add(B(0.35, 0.96, -0.6, 1.55, 1.5, 0.6), red);
    rb.add(B(0.85, 1.5, -0.55, 1.45, 1.9, 0.55), red); rb.add(B(0.8, 1.9, -0.58, 1.5, 1.98, 0.58), seatM);
    rb.add(B(0.72, 1.98, -0.58, 0.8, 2.35, 0.58), seatM);
    { const fb = B(-0.02, 0, -0.55, 0.02, 0.45, 0.55); fb.rotateZ(-0.5); fb.translate(1.6, 1.5, 0); rb.add(fb, seatM); }
    // the wheels: big at the rear (under the boiler), small at the front (under the seat), the axles
    // (the wheels cast no shadow: their spoke shadows on the street read as ghost wheels, fdny contact review 17)
    const wb = new Batch();
    for (const s of [-1, 1]) { spokeWheel(wb, -1.3, s * 0.7, STEAM.rearR, wood, iron, 14, brass); spokeWheel(wb, 1.3, s * 0.62, STEAM.frontR, wood, iron, 12, brass); }
    wb.build(G, false);
    // the firebox under the boiler: a dark iron drum down to just above the street, so the far rear wheel does not show
    // through under the boiler
    rb.add(at(cyl(0.46, 0.46, 0.62, 24), -1.55, 0.3 + 0.31, 0), iron);
    rb.add(B(-1.36, STEAM.rearR - 0.05, -0.72, -1.24, STEAM.rearR + 0.05, 0.72), iron); rb.add(B(1.24, STEAM.frontR - 0.05, -0.64, 1.36, STEAM.frontR + 0.05, 0.64), iron);
    rb.add(B(-1.34, STEAM.rearR, -0.1, -1.26, 0.85, 0.1), iron); rb.add(B(1.26, STEAM.frontR, -0.1, 1.34, 0.85, 0.1), iron);
    rb.build(G, true);
    // the pole: hinged at the front axle; a crossbar (the whiffletree) a little ahead of it
    this.pole.position.set(1.45, STEAM.poleY, 0); G.add(this.pole);
    { const pb = new Batch(); const p = new THREE.CylinderGeometry(0.04, 0.05, STEAM.poleL, 8); p.rotateZ(Math.PI / 2); p.translate(STEAM.poleL / 2, 0, 0); pb.add(p, wood);
      pb.add(B(0.4, -0.04, -0.7, 0.48, 0.04, 0.7), wood); pb.build(this.pole, true); }
    // the lettering panels on the hose box's two sides (their text kept the right way round from either side)
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(PANEL.w, PANEL.h), new THREE.MeshLambertMaterial({ map: panelTex("mfd") }));
      m.position.set(PANEL.x, PANEL.y, s * 0.612); if (s < 0) m.rotation.y = Math.PI; G.add(m); this.panels.push(m); }
    G.traverse((o) => o.layers.set(NOINK));
  }
}

// =====================================================================================================================
export type BlockKey = "today" | "amst" | "old";
export type StreetSet = { group: THREE.Group; blocks: Record<BlockKey, THREE.Group>; amSign: THREE.Group; amOld: THREE.Group; amNew: THREE.Group; oldSign: THREE.Mesh; fire: THREE.Group };
export function buildStreet(): StreetSet {
  const G = new THREE.Group();
  const blocks = { today: new THREE.Group(), amst: new THREE.Group(), old: new THREE.Group() } as Record<BlockKey, THREE.Group>;
  for (const g of Object.values(blocks)) G.add(g);
  const iron = M("fdIronS", "#3a4048");
  const plane = (R: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, mat: THREE.Material, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; R.add(m); return m; };

  // ---- TODAY: the firehouse's brick front with its open bay; brick neighbours; a paved apron and the asphalt street ----
  { const R = blocks.today, ox = BLK.TODAY, rb = new Batch(), z = FH.z;
    skyCyl(R, "today", "#4a86c8", ox, 0, 300, 240, -20);
    plane(R, ox - 280, ox + 280, -280, 2, groundMat("fdAsph", "#5e5e62", false));
    plane(R, ox - 280, ox + 280, 2, 280, groundMat("fdApron", "#a8a49c", false), 0.005);
    rb.add(B(ox - 280, 0, 1.9, ox + 280, 0.12, 2.1), M("fdKerbT", "#b8b2a6"));
    // the firehouse: brick front with the bay (a dark interior), a stone band, a cornice
    const brickT = lam("fdFhBrick", () => ({ map: rowFrontTex("fhT", FH.w, FH.h, "#8a3a2a", false) }));
    rb.add(B(ox - FH.w / 2, 0, z, ox + FH.w / 2, FH.h, z + 12), M("fdFhB", "#7a3426"));
    face(R, rowFrontTex("fhT", FH.w, FH.h, "#8a3a2a", false), ox, FH.h / 2, z - 0.02, FH.w, FH.h, "fdFhFace"); void brickT;
    // two engine bays side by side (fdny review 1: the hook's set must say firehouse): the one on screen left open on the lit
    // bay, the other shut behind a red panelled door with a row of windows, each in a stone surround
    const stoneT = M("fdStoneT", "#d8ccb4"), doorR = M("fdBayDoor", "#b81e22"), doorL = M("fdBayDoorL", "#8e1418"), doorW = M("fdBayWin", "#cfe0ea");
    for (const bx0 of [2.75, -2.75]) {
      if (bx0 > 0) { const bay = new THREE.Mesh(new THREE.PlaneGeometry(FH.doorW, FH.doorH), new THREE.MeshBasicMaterial({ map: bayTex() })); bay.rotation.y = Math.PI; bay.position.set(ox + bx0, FH.doorH / 2, z - 0.04); R.add(bay); }
      else { rb.add(B(ox + bx0 - FH.doorW / 2, 0, z - 0.1, ox + bx0 + FH.doorW / 2, FH.doorH, z - 0.02), doorR);
        for (let k = 1; k < 6; k++) rb.add(B(ox + bx0 - FH.doorW / 2, k * FH.doorH / 6 - 0.03, z - 0.13, ox + bx0 + FH.doorW / 2, k * FH.doorH / 6 + 0.03, z - 0.1), doorL);
        for (let k = 0; k < 4; k++) { const wx = ox + bx0 - FH.doorW / 2 + 0.35 + k * (FH.doorW - 0.7) / 4; rb.add(B(wx + 0.08, FH.doorH * 0.58, z - 0.14, wx + (FH.doorW - 0.7) / 4 - 0.08, FH.doorH * 0.58 + 0.5, z - 0.11), doorW); } }
      rb.add(B(ox + bx0 - FH.doorW / 2 - 0.35, FH.doorH, z - 0.25, ox + bx0 + FH.doorW / 2 + 0.35, FH.doorH + 0.5, z), stoneT);
      for (const s of [-1, 1]) rb.add(B(ox + bx0 + s * (FH.doorW / 2), 0, z - 0.25, ox + bx0 + s * (FH.doorW / 2 + 0.35), FH.doorH, z), stoneT); }
    // a red lamp over each bay
    for (const bx0 of [2.75, -2.75]) rb.add(new THREE.SphereGeometry(0.22, 14, 10).translate(ox + bx0, FH.doorH + 0.85, z - 0.3), M("fdBayLamp", "#e02a2a"));
    rb.add(B(ox - FH.w / 2 - 0.3, FH.h, z - 0.5, ox + FH.w / 2 + 0.3, FH.h + 0.6, z + 12), stoneT);
    // the neighbours: taller brick rows, set back a little, with shopfronts
    for (const [x0, x1, hh, col] of [[-60, -FH.w / 2, 18, "#9a5a3e"], [FH.w / 2, 60, 22, "#7e4a3a"]] as [number, number, number, string][]) {
      rb.add(B(ox + x0, 0, z + 0.5, ox + x1, hh, z + 14), M("fdNb" + col, col));
      face(R, rowFrontTex("nb" + col, x1 - x0, hh, col, true), ox + (x0 + x1) / 2, hh / 2, z + 0.48, x1 - x0, hh, "fdNbF" + col); }
    // street lamps and a hydrant by the kerb
    for (const lx of [-14, 14]) { rb.add(at(cyl(0.08, 0.12, 7.5, 10), ox + lx, 3.75, 1.4), iron); rb.add(B(ox + lx - 0.1, 7.4, 1.4, ox + lx + 0.1, 7.5, -0.6), iron); rb.add(B(ox + lx - 0.25, 7.25, -0.8, ox + lx + 0.25, 7.4, -0.4), M("fdLampG", "#e8e4d8")); }
    rb.add(at(cyl(0.16, 0.18, 0.7, 12), ox - 8, 0.35, 3.0), M("fdHydrant", "#c8a020")); rb.add(new THREE.SphereGeometry(0.17, 12, 8).translate(ox - 8, 0.72, 3.0), M("fdHydrant", "#c8a020"));
    rb.build(R, true); R.traverse((o) => o.layers.set(NOINK)); }

  // ---- AMST: New Amsterdam, 1648: a dirt lane, gabled houses with thatched roofs and wooden chimneys, the name board ----
  const amSign = new THREE.Group(), amOld = new THREE.Group(), amNew = new THREE.Group();
  { const R = blocks.amst, ox = BLK.AMST, rb = new Batch(), z = AM.z;
    skyCyl(R, "dutch", "#5a8ec4", ox, 0, 300, 240, -20);
    plane(R, ox - 280, ox + 280, -280, 280, groundMat("fdGrass", "#7a8a52", false));
    plane(R, ox - 280, ox + 280, -3.2, 3.2, groundMat("fdLane", "#9a8264", false), 0.01);
    const thatch = lam("fdThatch", () => ({ map: rep(roofHD("#a8864e"), 2, 2), color: "#c8a868" })), plank = lam("fdPlank", () => ({ map: rep(planksHD(), 1, 2), color: "#7a5a3c" }));
    const house = (x: number, w: number, d: number, eave: number, seed: number, col: string) => {
      const gh = w * 0.75, zf = z;
      rb.add(B(ox + x - w / 2, 0, zf, ox + x + w / 2, eave, zf + d), M("fdDw" + col, col));
      // the gable front: one textured shape (wall + triangle), stepped edges drawn as small blocks up both slopes
      const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, eave); sh.lineTo(0, eave + gh); sh.lineTo(-w / 2, eave); sh.closePath();
      const geo = new THREE.ShapeGeometry(sh); const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, 1 - (pos.getX(i) + w / 2) / w, pos.getY(i) / (eave + gh));
      const fm = new THREE.Mesh(geo, lam("fdDf" + seed + col, () => ({ map: dutchFrontTex(seed, col) }))); fm.rotation.y = Math.PI; fm.position.set(ox + x, 0, zf - 0.02); R.add(fm);
      for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, yy = eave + gh * u, xx = (w / 2) * (1 - u);
        for (const s of [-1, 1]) rb.add(B(ox + x + s * xx - 0.18, yy - 0.2, zf - 0.1, ox + x + s * xx + 0.18, yy + 0.25, zf + 0.1), M("fdDw" + col, col)); }
      // the thatched roof: two slopes from the gable's ridge back over the house
      for (const s of [-1, 1]) { const L = Math.hypot(w / 2, gh) + 0.3, rf = new THREE.BoxGeometry(L, 0.3, d + 0.2); rf.translate(0, 0.15, 0); rf.rotateZ(s * Math.atan2(gh, w / 2)); rf.translate(ox + x - s * w / 4, eave + gh / 2, zf + d / 2 + 0.1); rb.add(rf, thatch); }
      // the wooden chimney: a plank box with a wider hood, standing on the ridge
      rb.add(B(ox + x - 0.35, eave + gh - 0.6, zf + d * 0.55 - 0.35, ox + x + 0.35, eave + gh + 1.4, zf + d * 0.55 + 0.35), plank);
      rb.add(B(ox + x - 0.45, eave + gh + 1.4, zf + d * 0.55 - 0.45, ox + x + 0.45, eave + gh + 1.6, zf + d * 0.55 + 0.45), plank); };
    const cols = ["#8a3e2a", "#7a4a34", "#9a5638", "#6e3a2a", "#8e4a30", "#7c4030", "#9a5a3c"];
    [-27, -18.5, -10, -1.5, 7, 15.5, 24].forEach((x, i) => house(x, 6.2 + (i % 2) * 0.8, 9, 4.6 + (i % 3) * 0.5, 11 + i, cols[i]));
    // a windmill far off across the fields (Dutch at a glance): a tapering tower, a cap, four sails
    { const wx = ox + 40, wz = 95; rb.add(at(cyl(2.2, 3.4, 12, 8), wx, 6, wz), M("fdMill", "#7a6a58")); rb.add(new THREE.ConeGeometry(2.6, 2.4, 8).translate(wx, 13.2, wz), thatch);
      for (let k = 0; k < 4; k++) { const sl = new THREE.BoxGeometry(0.8, 9, 0.1); sl.translate(0, 4.8, 0); sl.rotateZ(0.4 + (k * Math.PI) / 2); sl.translate(wx, 12.4, wz - 2.6); rb.add(sl, M("fdSail", "#e8e0cc")); } }
    // fences of split rails along the lane's near side, far from the cameras' close spots
    rb.build(R, true); R.traverse((o) => o.layers.set(NOINK));
    // the name board on its post (switchable: the old NEW AMSTERDAM board up; or lying on the ground, the NEW YORK board held up)
    { const sb = new Batch(), post = lam("fdPost", () => ({ map: rep(planksHD(), 0.3, 1), color: "#6a4a30" }));
      sb.add(B(-0.08, 0, -0.08, 0.08, AM.boardY + AM.boardH / 2 + 0.12, 0.08), post); sb.build(amSign, true);
      amSign.position.set(ox + AM.postX, 0, AM.postZ); R.add(amSign);
      const mk = (t: string) => { const m = new THREE.Mesh(new THREE.BoxGeometry(AM.boardW, AM.boardH, 0.04), [M("fdBdE", "#5a3a22"), M("fdBdE", "#5a3a22"), M("fdBdE", "#5a3a22"), M("fdBdE", "#5a3a22"), new THREE.MeshLambertMaterial({ map: signTex(t, "", "#efe2c2", "#2a1f16", 1536, 430) }), new THREE.MeshLambertMaterial({ map: signTex(t, "", "#efe2c2", "#2a1f16", 1536, 430) })]); m.rotation.y = Math.PI; return m; };
      const o = mk("NEW AMSTERDAM"); amOld.add(o); const n2 = mk("NEW YORK"); amNew.add(n2);
      amOld.position.set(ox + AM.postX, AM.boardY, AM.postZ - 0.1); amNew.position.set(ox + AM.postX, AM.boardY, AM.postZ - 0.1); R.add(amOld, amNew);
      for (const g of [amSign, amOld, amNew]) g.traverse((c) => c.layers.set(NOINK)); } }

  // ---- OLD: a New York street of the 1850s-1870: brick row fronts with shops, the firehouse with its arched door, cobbles ----
  let oldSign: THREE.Mesh; const fire = new THREE.Group();
  { const R = blocks.old, ox = BLK.OLD, rb = new Batch(), z = OLD.z;
    skyCyl(R, "old", "#6a8eb8", ox, 0, 300, 240, -20);
    plane(R, ox - 280, ox + 280, -280, z - 3.2, groundMat("fdSetts", "#8e8478", true));
    plane(R, ox - 280, ox + 280, z - 3.2, 280, groundMat("fdWalk", "#b0a898", false), 0.006);
    rb.add(B(ox - 280, 0, z - 3.3, ox + 280, 0.05, z - 3.1), M("fdKerbO", "#a8a294"));
    const hw = OLD.houseW, hh = OLD.houseH;
    // the firehouse: brick, a stone arch round the tall door, the company's board above the arch, windows on the floor above.
    // The door opens into a lit engine bay (fdny review 1: the black opening read as a black hole behind every head): a
    // whitewashed back wall and sides, a plank floor, and Engine Company 6's own hand-pumper standing in it, nose out, its 6 on the
    // front
    { const dw = OLD.doorW, dh = OLD.doorH, ar = dw / 2, D = OLD.bayD, stoneO = M("fdStoneO", "#d4c6aa"), brickO = M("fdOfB", "#8a4030");
      // the brick body round the bay: left, right, over the arch, and behind the bay
      rb.add(B(ox - hw / 2, 0, z, ox - ar, hh, z + 14), brickO); rb.add(B(ox + ar, 0, z, ox + hw / 2, hh, z + 14), brickO);
      rb.add(B(ox - ar, dh + ar, z, ox + ar, hh, z + 14), brickO); rb.add(B(ox - ar, 0, z + D, ox + ar, dh + ar, z + 14), brickO);
      // the painted front with the arched door cut out of it
      const sh = new THREE.Shape(); sh.moveTo(-hw / 2, 0); sh.lineTo(hw / 2, 0); sh.lineTo(hw / 2, hh); sh.lineTo(-hw / 2, hh); sh.closePath();
      const hole = new THREE.Path(); hole.moveTo(-ar, 0); hole.lineTo(ar, 0); hole.lineTo(ar, dh); hole.absarc(0, dh, ar, 0, Math.PI, false); hole.lineTo(-ar, 0); sh.holes.push(hole);
      const fg = new THREE.ShapeGeometry(sh, 24), pos = fg.attributes.position, uv = fg.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + hw / 2) / hw, pos.getY(i) / hh);
      const fm = new THREE.Mesh(fg, lam("fdOfF", () => ({ map: rowFrontTex("ofh", hw, hh, "#8a4030", false) }))); fm.rotation.y = Math.PI; fm.position.set(ox, 0, z - 0.02); R.add(fm);
      // the bay's lining: lamp-lit whitewash (unlit materials, so the building's shadow does not black it out), darker up high
      const bayM = new THREE.MeshBasicMaterial({ map: bayTex() }), sideM = new THREE.MeshBasicMaterial({ color: "#b8a68a" }), ceilM = new THREE.MeshBasicMaterial({ color: "#5a4a3a" }), floorM = new THREE.MeshBasicMaterial({ map: rep(planksHD(), 2, 2), color: "#8a7458" });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh + ar), bayM); back.rotation.y = Math.PI; back.position.set(ox, (dh + ar) / 2, z + D - 0.01); R.add(back);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(D, dh + ar), sideM); w.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; w.position.set(ox + s * (ar - 0.01), (dh + ar) / 2, z + D / 2); R.add(w); }
      { const c = new THREE.Mesh(new THREE.PlaneGeometry(dw, D), ceilM); c.rotation.x = Math.PI / 2; c.position.set(ox, dh + ar - 0.01, z + D / 2); R.add(c); }
      { const fl = new THREE.Mesh(new THREE.PlaneGeometry(dw, D), floorM); fl.rotation.x = -Math.PI / 2; fl.position.set(ox, 0.012, z + D / 2); R.add(fl); }
      // the company's engine, nose out
      { const pm = buildPumper("#c02a2a", "#e8c040", true); pm.position.set(ox, 0, z + D / 2 + 0.35); pm.rotation.y = Math.PI / 2; pm.traverse((o) => { o.receiveShadow = false; o.castShadow = false; }); R.add(pm); }
      // a stone ring round the arch's head and stone jambs
      const ring = new THREE.TorusGeometry(ar + 0.2, 0.22, 8, 24, Math.PI); ring.scale(1, 1, 1.2); ring.translate(ox, dh, z - 0.18); rb.add(ring, stoneO);
      for (const s of [-1, 1]) rb.add(B(ox + s * ar, 0, z - 0.3, ox + s * (ar + 0.42), dh, z), stoneO); }
    oldSign = new THREE.Mesh(new THREE.PlaneGeometry(OLDSIGN.w, OLDSIGN.h), new THREE.MeshLambertMaterial({ map: signTex("ENGINE COMPANY 6", "", "#1e2a22", "#e8c860", 1536, 430) }));
    oldSign.rotation.y = Math.PI; oldSign.position.set(ox + OLDSIGN.x, OLDSIGN.y, z - 0.03); R.add(oldSign);
    // its frame: a dark wooden rim round the board (a child, so it comes and goes with the board)
    { const rim = new THREE.Mesh(new THREE.PlaneGeometry(OLDSIGN.w + 0.12, OLDSIGN.h + 0.12), M("fdSignRim", "#2a1e14")); rim.position.z = -0.008; oldSign.add(rim); }
    // the row: brick fronts with shops on both sides, different heights and colours
    const row: [number, number, number, string][] = [[-70, -38, 14, "#9a5a42"], [-38, -18, 16, "#7a4636"], [-18, -hw / 2, 13, "#a0644a"], [hw / 2, 20, 15, "#8a5040"], [20, 42, 13, "#9c6248"], [42, 70, 16, "#7e4838"]];
    for (const [x0, x1, h2, col] of row) { rb.add(B(ox + x0, 0, z + 0.4, ox + x1, h2, z + 14), M("fdRw" + col, col));
      face(R, rowFrontTex("rw" + col + x0, x1 - x0, h2, col, true), ox + (x0 + x1) / 2, h2 / 2, z + 0.38, x1 - x0, h2, "fdRwF" + col + x0); }
    // a fire in the row down the street the companies race along: flames out of its upper windows and over its cornice, a
    // column of grey smoke rising up its front (soft cards facing the street, no ink); low enough to be seen over the runners
    // (fdny review 4: flat triangle cards stuck to the wall read as paper): flames out of the burning upper windows, their soft
    // bases on the sills, licking up the brick, and along the roof's edge, a warm glow behind them, the glass lit orange, and
    // a column of grey smoke billowing up off the roof (soft sprites, posed and flickered per frame by fire.userData.tick)
    { const F = fire; R.add(F); const fz = z + 0.38, ft = flameTex(), gt = glowTex(), st = smokeTex(), bw = new THREE.MeshBasicMaterial({ map: burnWinTex(), fog: false });
      const flames: { s: THREE.Sprite; b: V3; h: number; k: number }[] = [], smokes: { s: THREE.Sprite; x: number; k: number }[] = [];
      const flame = (x: number, y: number, h: number, zf = fz - 0.12) => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, fog: false })); s2.center.set(0.5, 0); F.add(s2); flames.push({ s: s2, b: [x, y, zf], h, k: flames.length }); };
      const glow = (x: number, y: number, r: number) => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s2.position.set(x, y, fz - 0.05); s2.scale.setScalar(r); F.add(s2); };
      // the row's windows: 8 across the 20 m front (2.5 m apart), sills at 10.1 m and 13.3 m; the middle four burn on both floors
      for (const wx of [-36.75, -34.25, -31.75, -29.25, -26.75, -24.25, -21.75, -19.25]) for (const sy of [6.9, 10.1, 13.3]) { const x = ox + wx;
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.78), bw); pane.rotation.y = Math.PI; pane.position.set(x, sy + 0.9, fz - 0.03); F.add(pane);
        glow(x, sy + 1.4, 4.2); flame(x - 0.12, sy - 0.05, 2.6); flame(x + 0.2, sy - 0.05, 1.9); }
      // along the roof's edge (the cornice at 16 m), the roof burning behind it
      for (let k = 0; k < 14; k++) flame(ox - 37 + k * 1.4, 15.9, 2.6 + (k % 3) * 0.9, fz + 0.4);
      glow(ox - 28, 17, 12);
      for (let k = 0; k < 14; k++) { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, fog: false })); F.add(s2); smokes.push({ s: s2, x: ox - 28 + Math.sin(k * 2.3) * 6, k }); }
      F.userData.tick = (f: number) => {
        for (const q of flames) { const ph = f * 0.45 + q.k * 1.7, k = 0.8 + 0.2 * Math.sin(ph) * Math.sin(ph * 0.63 + 1); q.s.position.set(...q.b); q.s.scale.set(q.h * 0.62 * (0.9 + 0.1 * Math.sin(ph * 1.3)), q.h * k, 1); (q.s.material as THREE.SpriteMaterial).rotation = 0.06 * Math.sin(ph * 0.7); }
        for (const q of smokes) { const u = ((f * 0.004 + q.k / 14) % 1), sz = 4 + u * 12; q.s.position.set(q.x + u * 6, 9 + u * 30, fz - 0.6 - q.k * 0.05); q.s.scale.setScalar(sz); (q.s.material as THREE.SpriteMaterial).opacity = 0.85 * Math.min(1, u * 6) * (1 - u * 0.6); (q.s.material as THREE.SpriteMaterial).rotation = q.k * 1.3 + f * 0.003; }
      }; F.userData.tick(0); }
    // gas lamps along the kerb
    for (const lx of [-16, 16, -40, 40]) { rb.add(at(cyl(0.06, 0.09, 3.6, 10), ox + lx, 1.8, z - 3.6), iron); rb.add(B(ox + lx - 0.22, 3.6, z - 3.82, ox + lx + 0.22, 4.1, z - 3.38), M("fdGasG", "#f2e6c0")); rb.add(new THREE.ConeGeometry(0.3, 0.25, 4).rotateY(Math.PI / 4).translate(ox + lx, 4.22, z - 3.6), iron); }
    rb.build(R, true); R.traverse((o) => o.layers.set(NOINK)); }
  return { group: G, blocks, amSign, amOld, amNew, oldSign, fire };
}

// =====================================================================================================================
export type RoomKind = "leg" | "club";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; table: THREE.Group; win: THREE.PointLight; lamp: THREE.PointLight };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { leg: new THREE.Group(), club: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("fdRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("fdRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("fdRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, wains: THREE.Material | null = darkOak) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM);
    if (wains) { bb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.0, z1), wains); for (const sx of [-1, 1]) bb.add(B(ox + sx * (w - 0.04), 0, z0, ox + sx * w, 1.0, z1), wains); } };
  const windowAt = (R: THREE.Group, rb: Batch, wx: number, wy = 2.1, wd = 1.1, ht = 1.9) => { const trim = M("fdTrim", "#efe8d8");
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.12, 1.12, 1.12) })); wn.rotation.y = Math.PI; wn.position.set(ox + wx, wy, z1 - 0.04); R.add(wn);
    rb.add(B(ox + wx - wd / 2 - 0.08, wy - ht / 2 - 0.08, z1 - 0.1, ox + wx + wd / 2 + 0.08, wy - ht / 2, z1 - 0.02), trim); };
  // ---- the state legislature's chamber: cream walls over dark panelling, the clerk's long desk across the back, two tall
  //      windows, a flag ----
  { const R = dress.leg, rb = new Batch(); walls(rb, M("fdLgWall", "#d8ccae"), M("fdLgCeil", "#ece6d4"));
    rb.add(B(ox + DESK.x - DESK.w / 2, 0, DESK.z - DESK.d / 2, ox + DESK.x + DESK.w / 2, DESK.y, DESK.z + DESK.d / 2), oak);
    rb.add(B(ox + DESK.x - DESK.w / 2 - 0.04, DESK.y, DESK.z - DESK.d / 2 - 0.04, ox + DESK.x + DESK.w / 2 + 0.04, DESK.y + 0.05, DESK.z + DESK.d / 2 + 0.04), darkOak);
    // an inkwell and a few papers on the desk
    // (no inkwell or loose sheet on it: the inkwell read as a black blob, the sheet as a white bar from a lawmaker's side, fdny review 1)
    for (const wx of [-2.9, 2.9]) windowAt(R, rb, wx);
    rb.build(R, true); }
  // ---- Tammany Hall's clubroom: deep green walls, a table, the tiger over the mantel ----
  const table = new THREE.Group(); dress.club.add(table);
  { const R = dress.club, rb = new Batch(); walls(rb, M("fdClWall", "#3e5a44"), M("fdClCeil", "#e4dcc8"));
    // the table and what lies on it are their own group, so a shot can leave them out (fdny review 1: cut at the frame's edge)
    const tb = new Batch();
    tb.add(B(ox + TABLE.x - TABLE.w / 2, TABLE.y - 0.05, TABLE.z - TABLE.d / 2, ox + TABLE.x + TABLE.w / 2, TABLE.y, TABLE.z + TABLE.d / 2), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.add(B(ox + TABLE.x + sx * (TABLE.w / 2 - 0.08) - 0.04, 0, TABLE.z + sz * (TABLE.d / 2 - 0.08) - 0.04, ox + TABLE.x + sx * (TABLE.w / 2 - 0.08) + 0.04, TABLE.y - 0.05, TABLE.z + sz * (TABLE.d / 2 - 0.08) + 0.04), darkOak);
    // on the table: pewter mugs with handles, a spread of playing cards, a stack of papers (all lying on its top)
    { const pew = M("fdPewter", "#a8aab0"), card = M("fdCard", "#f4f0e6"), cardB = M("fdCardB", "#b82a2a"), pap = M("fdPapers", "#ece4cc"), ty = TABLE.y;
      for (const [mx, mz] of [[-0.62, -0.18], [0.55, 0.22], [-0.1, 0.3]] as [number, number][]) { tb.add(at(cyl(0.05, 0.055, 0.13, 14), ox + TABLE.x + mx, ty + 0.065, TABLE.z + mz), pew);
        tb.add(new THREE.TorusGeometry(0.035, 0.01, 6, 12).translate(ox + TABLE.x + mx + 0.06, ty + 0.07, TABLE.z + mz), pew); }
      for (let k = 0; k < 6; k++) { const g = new THREE.BoxGeometry(0.063, 0.004, 0.088); g.rotateY(0.5 * k - 1.2); g.translate(ox + TABLE.x - 0.3 + 0.09 * k, ty + 0.003 + 0.001 * k, TABLE.z - 0.05 + 0.03 * Math.sin(k)); tb.add(g, k % 3 ? card : cardB); }
      for (let k = 0; k < 5; k++) { const g = new THREE.BoxGeometry(0.22, 0.006, 0.28); g.rotateY(0.06 * k - 0.1); g.translate(ox + TABLE.x + 0.32, ty + 0.004 + 0.007 * k, TABLE.z - 0.15); tb.add(g, pap); } }
    tb.build(table, true);
    // the fireplace and the tiger in its frame above it
    rb.add(B(ox + 2.2, 0, z1 - 0.3, ox + 3.6, 1.25, z1), M("fdMantel", "#e4dcc8")); rb.add(B(ox + 2.5, 0, z1 - 0.32, ox + 3.3, 0.9, z1 - 0.28), M("fdHearth", "#2a2220"));
    { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.86), lam("fdTigerM", () => ({ map: tigerTex() }))); t.rotation.y = Math.PI; t.position.set(ox + 2.9, 1.95, z1 - 0.03); R.add(t); }
    windowAt(R, rb, -3.0);
    // (fdny review 5: the club must read as a clubhouse) a bar along the back wall, its shelf of bottles and pewter mugs behind it,
    // and red, white and blue bunting fans hung along the top of the walls
    { const bar = new THREE.Group(); const bb = new Batch(), bx0 = -2.45, bx1 = -0.1, bz = z1 - 0.75;
      bb.add(B(ox + bx0, 0, bz - 0.3, ox + bx1, 1.02, bz + 0.3), darkOak); bb.add(B(ox + bx0 - 0.05, 1.02, bz - 0.36, ox + bx1 + 0.05, 1.08, bz + 0.32), oak);
      for (let x = bx0 + 0.3; x < bx1 - 0.1; x += 0.52) bb.add(B(ox + x - 0.18, 0.15, bz - 0.31, ox + x + 0.18, 0.88, bz - 0.3), oak);
      bb.add(B(ox + bx0, 1.55, z1 - 0.22, ox + bx1, 1.6, z1), oak); bb.add(B(ox + bx0, 2.05, z1 - 0.22, ox + bx1, 2.1, z1), oak);
      const glassG = M("fdBottleG", "#3a6a3a"), glassB = M("fdBottleB", "#6a3a1e"), pew = M("fdPewter", "#a8aab0");
      for (let k = 0; k < 10; k++) { const x = ox + bx0 + 0.15 + k * 0.22, sh = k % 2 ? 1.6 : 2.1; bb.add(at(cyl(0.045, 0.05, 0.26, 10), x, sh + 0.13, z1 - 0.1), k % 3 ? glassG : glassB); bb.add(at(cyl(0.015, 0.02, 0.1, 6), x, sh + 0.31, z1 - 0.1), k % 3 ? glassG : glassB); }
      for (let x = bx0 + 0.3; x < bx1 - 0.1; x += 0.5) { bb.add(at(cyl(0.05, 0.055, 0.14, 14), ox + x, 1.15, bz - 0.05), pew); bb.add(new THREE.TorusGeometry(0.035, 0.01, 6, 12).translate(ox + x + 0.06, 1.15, bz - 0.05), pew); }
      bb.build(bar, true); R.add(bar); }
    { const cols = ["#c8262a", "#f2eee4", "#2a3a7a"];
      for (let x = -4.0; x <= 4.0; x += 1.6) for (let k = 0; k < 3; k++) { const r = 0.62 - k * 0.2, m = new THREE.Mesh(new THREE.CircleGeometry(r, 24, Math.PI, Math.PI), M("fdBunt" + k, cols[k])); m.rotation.y = Math.PI; m.position.set(ox + x, ROOM.h - 0.12, z1 - 0.02 - k * 0.005); R.add(m); } }
    rb.build(R, true); }
  G.traverse((o) => o.layers.set(NOINK));
  const win = new THREE.PointLight("#fff2dc", 7, 12, 1.6); win.position.set(ox - 1.5, 2.6, z1 - 1.0); G.add(win);
  const lamp = new THREE.PointLight("#ffe0b0", 4, 9, 1.6); lamp.position.set(ox + 1.2, 2.9, z0 + 2.0); G.add(lamp);
  return { group: G, dress, table, win, lamp };
}
