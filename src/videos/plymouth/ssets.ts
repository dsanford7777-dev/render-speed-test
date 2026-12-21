// Shared set helpers kept from the santatown world (sheet, sky cylinder, pines, noise, the village houses); the lincoln sets
// themselves are in lsets.ts. Built to the background rules: sets carry no ink line (NOINK),
// the ground is shaded per pixel in world space (soft value noise, no tiled bitmap), skies are closed, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { roofHD, planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { mergeFacets, pineGeo } from "../bridge/scenery";
import type { V3 } from "./place";
import { rep, skyTex, SkyKind } from "./cpaint";
import { clapTex, roomInTex } from "./hpaint";
void roomInTex;


const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
export const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
export const NOISE = `float hbH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hbN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hbH(i), hbH(i + vec2(1.0, 0.0)), f.x), mix(hbH(i + vec2(0.0, 1.0)), hbH(i + vec2(1.0, 1.0)), f.x), f.y); }
// a rounded rock boss pattern (cellular): returns a shade factor ~0.6..1.15, bosses lit on top, soft hollows between
float hbBoss(vec2 q, float k){ k *= 1.0 - smoothstep(0.025, 0.08, length(fwidth(q))); if (k <= 0.0) return 1.0; vec2 qi = floor(q), qf = fract(q); float d1 = 9.0, d2 = 9.0; vec2 v1 = vec2(0.0), id1 = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o2 = vec2(float(i), float(j)), cid = qi + o2;
    vec2 pt = o2 + 0.1 + 0.8 * vec2(fract(sin(dot(cid + 3.1, vec2(127.1, 311.7))) * 43758.5453), fract(sin(dot(cid + 7.7, vec2(127.1, 311.7))) * 43758.5453)) - qf;
    float dd = length(pt * vec2(1.0, 1.2));
    if (dd < d1) { d2 = d1; d1 = dd; v1 = pt; id1 = cid; } else if (dd < d2) d2 = dd; }
  float r = 0.5 * (d1 + d2), u = clamp(d1 / max(r, 0.05), 0.0, 1.0);
  float dome = sqrt(max(0.0, 1.0 - u * u));
  float top = clamp(-v1.y / max(d1, 0.05), -1.0, 1.0) * u;
  float sh = 0.84 + 0.3 * top + 0.14 * dome;
  sh *= 0.88 + 0.2 * fract(sin(dot(id1 + 0.5, vec2(127.1, 311.7))) * 43758.5453);
  sh *= 0.72 + 0.28 * smoothstep(0.0, 0.5, d2 - d1);
  return mix(1.0, sh, k); }
float hbF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * hbN(p); p = R * p * 2.3 + 7.1; n += 0.3 * hbN(p); p = R * p * 2.3 + 3.7; n += 0.2 * hbN(p); return n; }`;
export const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
const shadowAll = <O extends THREE.Object3D>(o: O) => { o.traverse((m) => { m.castShadow = true; m.receiveShadow = true; }); return o; };
//----
export const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  // the lid is exactly the painted sky's top colour (cpaint.ts palette, first stop), so cylinder and lid are one smooth gradient to the frame top
  const topCol = { today: "#4a86c8", dutch: "#5a8ec4", old: "#6a8eb8" }[kind]; void top;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(topCol), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
//----
export const sheet = (ox: number, x0: number, x1: number, z0: number, z1: number, cell: number, y: (x: number, z: number) => number, mat: THREE.Material) => {
  const nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x + ox, y(x, z), z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.layers.set(NOINK); return m; };
//----
export const pines = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
  const fol: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [], bark: typeof fol = [];
  spots.forEach(([x, y, z, s], i) => { const h = 13 * s, [f, t] = pineGeo(h, 2.4 * s, i + 3), m = new THREE.Matrix4().makeRotationY(i * 1.7).setPosition(x, y - 0.2, z);
    fol.push({ g: f, m, tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m }); });
  const mk = (l: typeof fol, k: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(k, () => ({ color: col, vertexColors: true, flatShading: true }))); a.castShadow = false; a.receiveShadow = true; a.layers.set(NOINK); G.add(a); };
  mk(fol, "hbPine" + key, "#34523a"); mk(bark, "hbBark" + key, "#4a3c30");
};
//----
export type HouseSpec = { w: number; d: number; h: number; wall: string; trim: string; roof: string; porch?: boolean; seed: number; storeys?: number; doorX?: number; base?: number };
export const HOUSES: HouseSpec[] = [
  { w: 8.4, d: 8.0, h: 5.8, wall: "#e8e0cc", trim: "#5a6a52", roof: "#5a4a44", porch: true, seed: 1, doorX: 0.3 },
  { w: 7.6, d: 9.0, h: 5.8, wall: "#9ab4c4", trim: "#f2eee4", roof: "#4a4a52", porch: true, seed: 2, doorX: 0.7 },
  { w: 9.0, d: 8.4, h: 6.0, wall: "#d8b86a", trim: "#f2eee4", roof: "#6a4a3a", porch: false, seed: 3, doorX: 0.5 },
  { w: 7.2, d: 8.0, h: 3.4, wall: "#c8d0b0", trim: "#f2eee4", roof: "#5a4a44", porch: true, seed: 4, storeys: 1, doorX: 0.5 },
  { w: 8.0, d: 8.6, h: 5.8, wall: "#b06a4e", trim: "#f2eee4", roof: "#3e3a3e", porch: true, seed: 5, doorX: 0.3 },
  { w: 8.6, d: 8.0, h: 5.8, wall: "#f0ece0", trim: "#2e4a6a", roof: "#5a4a44", porch: false, seed: 6, doorX: 0.5 },
];
/** add a house's pieces to a batch, placed by the matrix m (its local frame as above) */
export const addHouse = (rb: Batch, G: THREE.Object3D, m: THREE.Matrix4, s: HouseSpec, opts: { noBase?: boolean } = {}) => {
  const base = opts.noBase ? 0 : (s.base ?? 0.55), w = s.w, d = s.d, h = s.h, rise = d * 0.36, oh = 0.4, st = s.storeys ?? 2;
  const wallM = M("hbWall" + s.wall, s.wall), trimM = M("hbTrim" + s.trim, s.trim), roofM = lam("hbRoof" + s.roof, () => ({ map: rep(roofHD(s.roof), 2, 2), color: "#ffffff" }));
  const tex = (key: string, wm: number, door: boolean) => lam(`hbClapM${s.seed}${key}`, () => ({ map: clapTex(`${s.seed}${key}`, wm, h, s.wall, s.trim, { door, doorX: s.doorX, storeys: st, win: door ? undefined : Math.max(1, Math.round(wm / 3.4)) }) }));
  const add = (g: THREE.BufferGeometry, mat: THREE.Material) => rb.add(g, mat, m);
  // foundation: grey stone under the walls
  if (base > 0) add(B(-w / 2 - 0.08, 0, -d / 2 - 0.08, w / 2 + 0.08, base, d / 2 + 0.08), M("hbFound", "#8a8680"));
  add(B(-w / 2, base, -d / 2, w / 2, base + h, d / 2), wallM);
  // the painted faces (front with the door, back and sides with windows), a hair proud of the walls
  const face = (mat: THREE.Material, ww: number, x: number, z: number, ry: number) => { const g = new THREE.PlaneGeometry(ww, h); g.rotateY(ry); g.translate(x, base + h / 2, z); add(g, mat); };
  face(tex("F", w, true), w, 0, -d / 2 - 0.012, Math.PI); face(tex("B", w, false), w, 0, d / 2 + 0.012, 0);
  face(tex("S", d, false), d, -w / 2 - 0.012, 0, -Math.PI / 2); face(tex("S", d, false), d, w / 2 + 0.012, 0, Math.PI / 2);
  // the gable ends: wall-coloured triangles on both sides
  { const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]), tg = new THREE.ShapeGeometry(sh);
    for (const sx of [-1, 1]) { const g = tg.clone(); g.rotateY(sx * Math.PI / 2); g.translate(sx * (w / 2 + 0.01), base + h, 0); add(g, wallM); }
    // a small attic window in each gable
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(0.7, 0.8); g.rotateY(sx * Math.PI / 2); g.translate(sx * (w / 2 + 0.03), base + h + rise * 0.38, 0); add(g, M("hbAttic", "#6a7c8c"));
      const f2 = new THREE.PlaneGeometry(0.9, 1.0); f2.rotateY(sx * Math.PI / 2); f2.translate(sx * (w / 2 + 0.02), base + h + rise * 0.38, 0); add(f2, trimM); } }
  // the roof: two shingled slopes from the ridge, overhanging all round; a ridge board
  { const L = Math.hypot(d / 2, rise) + oh, a = Math.atan2(rise, d / 2);
    for (const sz of [-1, 1]) { const g = new THREE.BoxGeometry(w + 2 * oh, 0.16, L); g.translate(0, 0.08, sz * (L / 2 - 0.02)); g.rotateX(sz * a); g.translate(0, base + h + rise + 0.02, 0); add(g, roofM); }
    add(B(-w / 2 - oh, base + h + rise, -0.09, w / 2 + oh, base + h + rise + 0.2, 0.09), M("hbRidge", "#3a3434")); }
  // the chimney: brick through the back slope
  add(B(w * 0.22 - 0.35, base + h, d * 0.12 - 0.35, w * 0.22 + 0.35, base + h + rise + 1.1, d * 0.12 + 0.35), M("hbChim", "#8a4030"));
  add(B(w * 0.22 - 0.42, base + h + rise + 1.1, d * 0.12 - 0.42, w * 0.22 + 0.42, base + h + rise + 1.25, d * 0.12 + 0.42), M("hbChimC", "#5a2a20"));
  // the porch: a plank floor, steps, turned posts, a low rail and a shed roof
  if (s.porch) { const pd = 2.2, pf = base, z0 = -d / 2, x0 = -w / 2 + 0.3, x1 = w / 2 - 0.3, plank = lam("hbPorch", () => ({ map: rep(planksHD(), 2, 0.5), color: "#b8a080" }));
    add(B(x0, 0, z0 - pd, x1, pf + 0.08, z0), plank);
    const sx = (s.doorX ?? 0.5) * w - w / 2; // (no loose step: on the dirt it read as a floating slab)
    const py = base + 2.6; for (const px of [x0 + 0.12, (x0 + sx) / 2, sx + (sx > 0 ? -1.0 : 1.0), x1 - 0.12]) add(B(px - 0.09, pf, z0 - pd + 0.05, px + 0.09, py, z0 - pd + 0.23), trimM);
    for (const [a, b] of [[x0, sx - 0.8], [sx + 0.8, x1]] as [number, number][]) if (b - a > 0.4) { add(B(a, pf + 0.85, z0 - pd + 0.1, b, pf + 0.95, z0 - pd + 0.2), trimM); for (let x = a + 0.25; x < b; x += 0.3) add(B(x - 0.025, pf + 0.08, z0 - pd + 0.12, x + 0.025, pf + 0.85, z0 - pd + 0.18), trimM); }
    const g = new THREE.BoxGeometry(x1 - x0 + 0.5, 0.12, pd + 0.5); g.translate(0, 0, -(pd + 0.5) / 2); g.rotateX(-0.22); g.translate((x0 + x1) / 2, py + 0.55, z0); add(g, roofM); }
  void G;
};
/** a whole house as its own group (for one that moves) */
export const houseGroup = (s: HouseSpec, noBase = false) => { const g = new THREE.Group(), rb = new Batch(); addHouse(rb, g, new THREE.Matrix4(), s, { noBase }); rb.build(g, true); return noInk(g); };
//----
export const winBox = (w: number, h: number, apron: number, wall: string, trim: string) => { const g = new THREE.Group(), rb = new Batch(), trimM = M("hbTrim" + trim, trim);
  const room = new THREE.PlaneGeometry(w + 0.1, h + 0.1); room.rotateY(Math.PI); room.translate(0, h / 2, -0.02);
  rb.add(room, lam("hbRoomIn", () => ({ map: roomInTex(), emissive: new THREE.Color("#2a1e10") })));
  const ap = new THREE.PlaneGeometry(w + 0.36, apron + 0.3); ap.rotateY(Math.PI); ap.translate(0, -apron / 2 - 0.15, -0.42);
  rb.add(ap, lam("hbApron" + wall, () => ({ map: clapTex("apron" + wall, w + 0.36, apron, wall, wall, { win: 0 }) })));
  rb.add(B(-w / 2 - 0.22, -0.06, -0.56, w / 2 + 0.22, 0.04, -0.1), trimM);
  // the wall's thickness round the opening (the jambs run back to the room)
  for (const sx of [-1, 1]) rb.add(B(sx * (w / 2 + 0.02) - 0.04, -apron - 0.3, -0.5, sx * (w / 2 + 0.02) + 0.04, 0, -0.1), M("hbWall" + wall, wall));
  for (const sx of [-1, 1]) rb.add(B(sx * (w / 2 + 0.06) - 0.08, 0, -0.56, sx * (w / 2 + 0.06) + 0.08, h, -0.1), trimM);
  rb.add(B(-w / 2 - 0.22, h, -0.56, w / 2 + 0.22, h + 0.16, -0.1), trimM);
  rb.build(g, true); return noInk(g); };

export { shadowAll };
export type { V3 };
