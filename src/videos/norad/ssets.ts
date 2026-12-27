// The Santa Claus sets (place.ts says where): the 1850s woods with log cabins and a log church, the village street with the
// little frame post office, and one room with four dressings. Built to the background rules: sets carry no ink line (NOINK),
// the ground is shaded per pixel in world space (soft value noise, no tiled bitmap), skies are closed, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { roofHD, planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { mergeFacets, pineGeo } from "../bridge/scenery";
import { SET, ROOM, DESK, COUNTER, CHURCH, CABIN_A, CABIN_B, PO, woodsY, V3 } from "./place";
import { rep, skyTex, SkyKind, signTex } from "./cpaint";
import { clapTex, roomInTex } from "./hpaint";
import { logTex, garlandTex, nightSkyTex } from "./spaint";
import { boardTex, screenTex } from "./npaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const NOISE = `float hbH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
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
const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
const shadowAll = <O extends THREE.Object3D>(o: O) => { o.traverse((m) => { m.castShadow = true; m.receiveShadow = true; }); return o; };
//----
const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
//----
const sheet = (ox: number, x0: number, x1: number, z0: number, z1: number, cell: number, y: (x: number, z: number) => number, mat: THREE.Material) => {
  const nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x + ox, y(x, z), z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.layers.set(NOINK); return m; };
//----
const pines = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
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

/** snow on the ground: soft blue-white mottling (value noise in world space), trodden paths drawn per pixel where `paths`
 *  says (grey-brown packed snow, wheel or foot tracks along them) */
const snowMat = (key: string, paths: string) => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.08), n2 = hbF(p * 0.6 + 4.0);
    vec3 c = mix(${lin("#f2f5f8")}, ${lin("#d4dee8")}, smoothstep(0.3, 0.8, n) * 0.8);
    float path = 0.0; ${paths}
    c = mix(c, ${lin("#c4bcb2")} * (0.92 + 0.12 * n2), path * 0.85);
    diffuseColor.rgb *= c * (0.94 + 0.08 * n2);
  }`); };
  return m; };

/** a log building (origin on the ground under its middle, front toward -z): round-log walls with chinking, a plank door, small
 *  windows (warm when lit), a snowy shingle roof, a stone chimney (cabins) or a little bell tower with a cross (the church) */
export const logBuilding = (key: string, w: number, d: number, h: number, o: { church?: boolean; lit?: boolean; doorX?: number } = {}) => {
  const g = new THREE.Group(), rb = new Batch(), rise = d * 0.34, oh = 0.45, base = 0.25;
  const logM = M("stLogCore", "#6a4a30"), stone = M("stStone", "#8a8680");
  rb.add(B(-w / 2 - 0.05, 0, -d / 2 - 0.05, w / 2 + 0.05, base, d / 2 + 0.05), stone);
  rb.add(B(-w / 2, base, -d / 2, w / 2, base + h, d / 2), logM);
  const face = (k: string, ww: number, x: number, z: number, ry: number, opt: Parameters<typeof logTex>[3]) => { const pg = new THREE.PlaneGeometry(ww, h); pg.rotateY(ry); pg.translate(x, base + h / 2, z);
    rb.add(pg, lam(`stLogF${key}${k}${o.lit ? "L" : ""}`, () => ({ map: logTex(`${key}${k}${o.lit ? "L" : ""}`, ww, h, opt), ...(o.lit ? { emissive: new THREE.Color("#1a1006") } : {}) }))); };
  face("F", w, 0, -d / 2 - 0.012, Math.PI, { door: o.doorX ?? 0.5, wins: o.church ? [0.18, 0.82] : [0.22], lit: o.lit });
  face("B", w, 0, d / 2 + 0.012, 0, { wins: [], lit: o.lit });
  face("S", d, -w / 2 - 0.012, 0, -Math.PI / 2, { wins: o.church ? [0.25, 0.75] : [0.5], lit: o.lit });
  face("S", d, w / 2 + 0.012, 0, Math.PI / 2, { wins: o.church ? [0.25, 0.75] : [0.5], lit: o.lit });
  // gable ends: log-coloured triangles
  { const shp = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]);
    for (const sx of [-1, 1]) { const tg = new THREE.ShapeGeometry(shp); tg.rotateY(sx * Math.PI / 2); tg.translate(sx * (w / 2 + 0.01), base + h, 0); rb.add(tg, M("stGable", "#7a5a3c")); } }
  // the roof: ridge along x (gables at the sides), snow on top: pale shingles; a dark edge board under the snow
  { const L = Math.hypot(d / 2, rise) + oh, a = Math.atan2(rise, d / 2), roofM = lam("stSnowRoof", () => ({ map: rep(roofHD("#e6ecf0"), 2, 2), color: "#ffffff" }));
    for (const sz of [-1, 1]) { const bg = new THREE.BoxGeometry(w + 2 * oh, 0.22, L); bg.translate(0, 0.11, sz * (L / 2 - 0.02)); bg.rotateX(sz * a); bg.translate(0, base + h + rise + 0.02, 0); rb.add(bg, roofM);
      const eg = new THREE.BoxGeometry(w + 2 * oh + 0.02, 0.1, L); eg.translate(0, -0.02, sz * (L / 2 - 0.02)); eg.rotateX(sz * a); eg.translate(0, base + h + rise + 0.02, 0); rb.add(eg, M("stEave", "#4a3424")); }
  }
  if (o.church) { // a little square bell tower astride the ridge near the front, a pyramid roof, a wooden cross
    const tz = -d / 2 + 1.2, ty = base + h + rise * 0.7;
    rb.add(B(-0.75, ty - 0.5, tz - 0.75, 0.75, ty + 1.5, tz + 0.75), lam("stTower", () => ({ map: rep(planksHD(), 1, 1), color: "#9a7650" })));
    rb.add(B(-0.4, ty + 0.5, tz - 0.77, 0.4, ty + 1.2, tz - 0.74), M("stBellOpen", "#2a1e14"));
    const pr = new THREE.ConeGeometry(1.15, 1.3, 4); pr.rotateY(Math.PI / 4); pr.translate(0, ty + 1.5 + 0.65, tz); rb.add(pr, lam("stSnowRoof", () => ({ map: rep(roofHD("#e6ecf0"), 2, 2), color: "#ffffff" })));
    rb.add(B(-0.05, ty + 2.2, tz - 0.05, 0.05, ty + 3.0, tz + 0.05), M("stCross", "#3a2818")); rb.add(B(-0.25, ty + 2.65, tz - 0.05, 0.25, ty + 2.75, tz + 0.05), M("stCross", "#3a2818"));
    // two plank steps up to the door
    rb.add(B(-0.9, 0, -d / 2 - 0.9, 0.9, 0.12, -d / 2), M("stStep", "#7a5a3c")); rb.add(B(-0.9, 0.12, -d / 2 - 0.45, 0.9, 0.24, -d / 2), M("stStep", "#7a5a3c"));
  } else { // a fieldstone chimney up the side wall (+x)
    rb.add(B(w / 2, 0, -0.45, w / 2 + 0.7, base + h + rise + 0.6, 0.45), lam("stChim", () => ({ color: "#9a9088" })));
    rb.add(B(-0.7, 0, -d / 2 - 0.6, 0.7, 0.14, -d / 2), M("stStep", "#7a5a3c"));
  }
  rb.build(g, true); return noInk(g); };

/** a split-rail fence from a to b (zigzag rails on the ground) */
const railFence = (rb: Batch, a: [number, number], b: [number, number], y: (x: number, z: number) => number) => {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)), m = M("stRail", "#6a5440");
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x0 = a[0] + (b[0] - a[0]) * t0, z0 = a[1] + (b[1] - a[1]) * t0, x1 = a[0] + (b[0] - a[0]) * t1, z1 = a[1] + (b[1] - a[1]) * t1, side = i % 2 ? 0.35 : -0.35;
    for (const hy of [0.35, 0.75, 1.1]) { const L = Math.hypot(x1 - x0, z1 - z0) + 0.4, cg = new THREE.CylinderGeometry(0.06, 0.06, L, 6); cg.rotateZ(Math.PI / 2); cg.rotateY(-Math.atan2(z1 - z0, x1 - x0) + side * 0.25); cg.translate((x0 + x1) / 2, y(x0, z0) + hy, (z0 + z1) / 2); rb.add(cg, m); } } };

export type WoodsSet = { group: THREE.Group; skyDay: THREE.Object3D; skyNight: THREE.Object3D; churchDay: THREE.Group; churchLit: THREE.Group; cabinsDay: THREE.Group[]; cabinsLit: THREE.Group[] };
/** the 1850s clearing: the log church at the far side, cabins either side, a trodden path, pines all round (a gap behind the
 *  church so no pine top sits on its cross), a woodpile, a split-rail fence */
export function buildWoods(): WoodsSet {
  const G = new THREE.Group(), ox = SET.woods[0], oz = SET.woods[2], rb = new Batch();
  const skyDay = skyCyl(G, "old", "#7a96b8", ox, oz, 1200, 600, -100);
  const skyNight = new THREE.Mesh(new THREE.CylinderGeometry(1190, 1190, 600, 64, 1, true), new THREE.MeshBasicMaterial({ map: (() => { const t = nightSkyTex().clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); t.needsUpdate = true; return t; })(), side: THREE.BackSide, fog: false, depthWrite: false }));
  skyNight.position.set(ox, 200, oz); skyNight.renderOrder = -6; { const lid = new THREE.Mesh(new THREE.CircleGeometry(1190, 64), new THREE.MeshBasicMaterial({ color: "#0e1634", fog: false, depthWrite: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.y = 299; lid.renderOrder = -5; skyNight.add(lid); }
  skyNight.visible = false; G.add(skyNight);
  G.add(sheet(ox, -400, 400, -400, 400, 4, (x, z) => woodsY(x, z), snowMat("stWoodsG", `{ vec2 q = p - vec2(${ox.toFixed(1)}, ${oz.toFixed(1)});
      // the path: from the clearing's front (z -20) to the church door, and branches to both cabin doors
      float a = abs(q.x + 0.8 * sin(q.y * 0.08)) - 1.2;
      float b1 = length(q - vec2(-9.0, 5.0)) - 3.0, b2 = length(q - vec2(10.0, 9.0)) - 3.0;
      float d = min(a, 99.0); if (q.y < -24.0 || q.y > 21.0) d = 99.0; d = min(d, min(b1, b2));
      path = 1.0 - smoothstep(0.0, 1.2, d + 0.8 * (hbN(q * 0.5) - 0.5)); }`)));
  const put = (o: THREE.Object3D, x: number, z: number, yaw: number) => { o.position.set(ox + x, woodsY(x, z), oz + z); o.rotation.y = yaw; G.add(o); return o; };
  const churchDay = put(logBuilding("ch", CHURCH.w, CHURCH.d, CHURCH.h, { church: true }), CHURCH.x, CHURCH.z, CHURCH.yaw) as THREE.Group;
  const churchLit = put(logBuilding("ch", CHURCH.w, CHURCH.d, CHURCH.h, { church: true, lit: true }), CHURCH.x, CHURCH.z, CHURCH.yaw) as THREE.Group; churchLit.visible = false;
  const cabinsDay: THREE.Group[] = [], cabinsLit: THREE.Group[] = [];
  for (const [i, c] of [CABIN_A, CABIN_B].entries()) { cabinsDay.push(put(logBuilding("cb" + i, c.w, c.d, c.h, { doorX: 0.35 }), c.x, c.z, c.yaw) as THREE.Group);
    const l = put(logBuilding("cb" + i, c.w, c.d, c.h, { doorX: 0.35, lit: true }), c.x, c.z, c.yaw) as THREE.Group; l.visible = false; cabinsLit.push(l); }
  // a woodpile against cabin A's side, a chopping block; a split-rail fence along the clearing's sides
  { const wood = lam("stWoodEnd", () => ({ color: "#b08a5a" })), bark = M("stBark", "#5a4430");
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7 - r; k++) { const cg = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 8); cg.rotateX(Math.PI / 2); cg.translate(ox - 18.2 + k * 0.25 + r * 0.12, 0.12 + r * 0.22, oz + 6.2); rb.add(cg, k % 3 ? bark : wood); }
    rb.add(new THREE.CylinderGeometry(0.3, 0.32, 0.5, 12).translate(ox - 17.0, 0.25, oz + 4.4), M("stBlock", "#8a6a48")); }
  railFence(rb, [-24, -18], [-24, 30], woodsY); railFence(rb, [24, -18], [24, 32], woodsY);
  rb.build(G, true);
  // pines: a ring round the clearing, none closer than 30 m to the church's middle line behind it (a gap behind the cross)
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 520; i++) { const a = rr(i) * Math.PI * 2, r = 34 + rr(i + 7) * 260, x = Math.sin(a) * r, z = 12 + Math.cos(a) * r;
      if (Math.abs(x) < 14 && z > 30 && z < 80) continue; if (Math.abs(x) < 12 && z < -20) continue;
      spots.push([ox + x, woodsY(x, z), oz + z, 0.7 + rr(i + 3) * 0.7]); }
    pines(G, spots, "W"); }
  noInk(G); return { group: G, skyDay, skyNight, churchDay, churchLit, cabinsDay, cabinsLit };
}

export type VillageSet = { group: THREE.Group; sign: THREE.Mesh; box: THREE.Group };
/** the village: a snowy street along x, the little frame post office (one storey, a porch, a U.S. MAIL board over the porch),
 *  frame houses either side, pines behind; a blue collection box at the kerb (today only) */
export function buildVillage(): VillageSet {
  const G = new THREE.Group(), ox = SET.village[0], rb = new Batch();
  skyCyl(G, "old", "#7a96b8", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, snowMat("stVillG", `{ float z = p.y; path = (1.0 - smoothstep(4.0, 5.2, abs(z) + 0.6 * (hbN(p * 0.4) - 0.5)));
      // the walk from the street to the post office's porch
      float w = (1.0 - smoothstep(1.0, 1.6, abs(p.x - ${(ox + PO.x).toFixed(1)}))) * step(4.0, z) * step(z, ${(PO.z - PO.d / 2 - 2.0).toFixed(1)});
      path = max(path * 0.8, w); }`)));
  const po: HouseSpec = { w: PO.w, d: PO.d, h: PO.h, wall: "#d6c9a8", trim: "#2e4a6a", roof: "#e6ecf0", porch: true, seed: 31, storeys: 1, doorX: 0.5, base: 0.4 };
  addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + PO.x, 0, PO.z), po);
  const sideHouses: [number, number, number][] = [[-17, 0, 12], [17, 3, 12], [-34, 5, 13], [34, 2, 13]];
  for (const [x, k, z] of sideHouses) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), { ...HOUSES[k], roof: "#e6ecf0" });
  rb.build(G, true);
  // the U.S. MAIL board standing on the porch roof's front edge (the roof's eave is 2.96 m up, 2.64 m out from the wall)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2 * 320 / 1536), lam("stMailSign", () => ({ map: signTex("U.S. MAIL", "", "#f2ead2", "#1e2e4a", 1536, 320), emissive: new THREE.Color("#2a2a24") })));
  sign.rotation.y = Math.PI; sign.position.set(ox + PO.x, 2.98 + 3.2 * 160 / 1536, PO.z - PO.d / 2 - 2.66); sign.layers.set(NOINK); G.add(sign);
  // a blue collection box (today)
  const box = new THREE.Group(); { const b = new Batch(), blue = M("stBoxBlue", "#2a4a8a");
    b.add(B(-0.3, 0.25, -0.25, 0.3, 1.15, 0.25), blue); const top = new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16, 1, false, 0, Math.PI); top.rotateZ(Math.PI / 2); top.rotateY(Math.PI / 2); top.translate(0, 1.15, 0); b.add(top, blue);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.26 - 0.03, 0, sz * 0.21 - 0.03, sx * 0.26 + 0.03, 0.26, sz * 0.21 + 0.03), M("stBoxLeg", "#1a2a4a"));
    b.add(B(-0.2, 0.95, -0.26, 0.2, 1.0, -0.25), M("stBoxSlot", "#121a2a")); b.build(box, true); }
  box.position.set(ox + PO.x + 2.6, 0, PO.z - PO.d / 2 - 4.4); box.visible = false; G.add(noInk(box));
  pines(G, Array.from({ length: 220 }, (_, i) => { const x = (rr(i) - 0.5) * 700, z = 40 + rr(i + 3) * 260; return [ox + x, 0, z, 0.8 + rr(i + 1) * 0.6] as [number, number, number, number]; }).filter(([x, , z]) => !(Math.abs(x - ox) < 12 && z < 70)), "V");
  noInk(G); return { group: G, sign, box };
}

export type RoomKind = "home" | "office" | "ops" | "calls";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; plain: THREE.Group; flag: THREE.Object3D; homePic: THREE.Object3D; homeSofa: THREE.Object3D; officePic: THREE.Object3D; tray: THREE.Object3D; board: THREE.Object3D; boardS: THREE.Object3D; boardP: THREE.Object3D; boardB: THREE.Object3D; desks: THREE.Object3D; lamp: THREE.PointLight; win: THREE.PointLight };
/** one room: plaster walls over a wood wainscot, a plank floor, a ceiling, tall windows on the +x wall (screen left), a
 *  panelled door on the -x wall (screen right); the church dressing covers the walls with logs */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], rb = new Batch(), W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = M("hbPlaster", "#d8ccb0"), wain = lam("hbWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a5434" })), floorM = lam("hbFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a7a58" }));
  rb.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM); rb.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#c2b8a2" }));
  rb.build(G, true);
  // the plaster shell (left out in the church, whose log walls stand in for it)
  const plain = new THREE.Group(); G.add(plain);
  { const b = new Batch();
    b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
    b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
    b.add(B(ox - W / 2, h - 0.18, z1 - 0.08, ox + W / 2, h, z1), M("hbCrown", "#f0e8d8"));
    for (const wz of [-2.4, 0.6]) { b.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.75, ox + W / 2 - 0.02, 2.9, wz + 0.75), M("hbWinF", "#4a3424"));
      const gl = new THREE.PlaneGeometry(1.3, 1.7); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.95, wz); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.2, 1.25) }));
      b.add(B(ox + W / 2 - 0.1, 1.92, wz - 0.65, ox + W / 2 - 0.07, 1.98, wz + 0.65), M("hbSashW", "#f2eee4")); b.add(B(ox + W / 2 - 0.1, 1.1, wz - 0.03, ox + W / 2 - 0.07, 2.8, wz + 0.03), M("hbSashW", "#f2eee4")); }
    { const dz = -1.4; b.add(B(ox - W / 2 + 0.02, 0, dz - 0.62, ox - W / 2 + 0.1, 2.35, dz + 0.62), M("hbDoorF", "#4a3424")); b.add(B(ox - W / 2 + 0.06, 0, dz - 0.5, ox - W / 2 + 0.12, 2.2, dz + 0.5), M("hbDoorL", "#6a4428"));
      for (const [y0, y1] of [[0.25, 1.0], [1.2, 2.0]]) b.add(B(ox - W / 2 + 0.12, y0, dz - 0.38, ox - W / 2 + 0.14, y1, dz + 0.38), M("hbDoorP", "#5a3820"));
      b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(ox - W / 2 + 0.17, 1.05, dz + 0.38), M("hbKnob", "#d8b04a")); }
    b.build(plain, true); }
  const dress = { home: new THREE.Group(), office: new THREE.Group(), ops: new THREE.Group(), calls: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const desk = (R: THREE.Object3D, x: number, z: number, w: number, d: number, col: string, y = DESK.y) => { const b = new Batch(), m = M("hbDesk" + col, col);
    b.add(B(ox + x - w / 2, y - 0.05, z - d / 2, ox + x + w / 2, y, z + d / 2), m);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(ox + x + sx * (w / 2 - 0.08) - 0.05, 0, z + sz * (d / 2 - 0.1) - 0.05, ox + x + sx * (w / 2 - 0.08) + 0.05, y - 0.05, z + sz * (d / 2 - 0.1) + 0.05), m);
    b.add(B(ox + x - w / 2 + 0.05, 0.3, z + d / 2 - 0.08, ox + x + w / 2 - 0.05, y - 0.05, z + d / 2 - 0.04), m); b.build(R, true); };
  // ---- the Washington office: a big desk, a 48-star flag on its pole, a framed picture ----
  let flag: THREE.Object3D, officePic: THREE.Group;
  { const R = dress.office; desk(R, DESK.x, DESK.z, DESK.w, DESK.d, "#4a2e1c");
    const fb = new Batch(); fb.add(new THREE.CylinderGeometry(0.03, 0.03, 2.9, 8).translate(ox - 2.4, 1.45, 3.3), M("hbFlagP", "#c8a040")); fb.add(new THREE.CylinderGeometry(0.25, 0.3, 0.1, 12).translate(ox - 2.4, 0.05, 3.3), M("hbFlagB", "#3a2a1e"));
    fb.build(R, true); flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), lam("hbFlag", () => ({ map: usFlag(), side: THREE.DoubleSide }))); flag.position.set(ox - 1.83, 2.5, 3.3); flag.rotation.y = Math.PI; flag.scale.x = -1; R.add(flag); // flying toward screen left, the canton at the pole
    // the picture on the back wall sits in its own group so a shot can leave it out (St3.noPic)
    officePic = new THREE.Group(); const pf = new Batch(); pf.add(B(ox + 0.4, 1.55, ROOM.z1 - 0.05, ox + 1.6, 2.45, ROOM.z1 - 0.01), M("stPicF", "#3a2416")); pf.build(officePic, true);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), lam("stPic", () => ({ map: roomInTex() }))); pic.rotation.y = Math.PI; pic.position.set(ox + 1.0, 2.0, ROOM.z1 - 0.06); officePic.add(pic); R.add(officePic); }
  let homePic: THREE.Group; const homeSofa = new THREE.Group(); const tray = new THREE.Group();
  // ---- a 1955 living room in Colorado Springs: a hall table with the telephone, a sofa against the back wall with a framed
  //      picture over it, a floor lamp, a rug, curtains at the windows ----
  { const R = dress.home, b = new Batch();
    desk(R, -1.5, 3.3, 0.7, 0.45, "#6a4428", 0.72);
    const sofa = M("ndSofa", "#4e7a74"), sofaD = M("ndSofaD", "#3e625e");
    // the sofa sits in its own group so a shot can leave it out (St3.noSofa: round 3 group 6, the end picture)
    const sb = new Batch();
    sb.add(B(ox + 0.1, 0.12, 3.15, ox + 2.5, 0.5, 3.95), sofa); sb.add(B(ox + 0.1, 0.5, 3.6, ox + 2.5, 1.05, 3.95), sofaD);
    for (const x of [0.1, 2.3]) sb.add(B(ox + x, 0.12, 3.1, ox + x + 0.2, 0.72, 3.95), sofaD);
    for (const x of [0.2, 2.4]) sb.add(B(ox + x - 0.04, 0, 3.2, ox + x + 0.04, 0.12, 3.9), M("ndSofaLeg", "#2a1e16"));
    sb.build(homeSofa, true); R.add(homeSofa);
    // floor lamp at the sofa's end (screen left): a pole on a round foot, a drum shade
    b.add(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 16).translate(ox + 2.75, 0.02, 3.6), M("ndLampF", "#2a2420")); b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8).translate(ox + 2.75, 0.77, 3.6), M("ndLampF", "#2a2420"));
    b.add(new THREE.CylinderGeometry(0.2, 0.26, 0.32, 18, 1, true).translate(ox + 2.75, 1.62, 3.6), M("ndShade", "#efe0b8"));
    // curtains either side of both windows (+x wall)
    for (const wz of [-2.4, 0.6]) for (const sz of [-1, 1]) b.add(B(ox + ROOM.w / 2 - 0.16, 0.9, wz + sz * 0.95 - 0.16, ox + ROOM.w / 2 - 0.08, 3.05, wz + sz * 0.95 + 0.16), M("ndCurtain", "#c89a4a"));
    b.add(B(ox + ROOM.w / 2 - 0.18, 3.05, -3.5, ox + ROOM.w / 2 - 0.06, 3.12, 1.7), M("ndRod", "#5a3a22"));
    b.build(R, true);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), lam("stPic", () => ({ map: roomInTex() }))); pic.rotation.y = Math.PI; pic.position.set(ox + 1.3, 2.0, ROOM.z1 - 0.06);
    // the picture over the sofa sits in its own group so a shot can leave it out (St3.noPic)
    homePic = new THREE.Group(); const pf2 = new Batch(); pf2.add(B(ox + 0.65, 1.55, ROOM.z1 - 0.05, ox + 1.95, 2.45, ROOM.z1 - 0.01), M("stPicF", "#3a2416")); pf2.build(homePic, true); homePic.add(pic); R.add(homePic); }
  // ---- CONAD's operations room, 1955: the big plexiglass plotting board of North America on the back wall (lit from its
  //      edges), the colonel's steel desk, two airmen's desks along the side walls ----
  let board: THREE.Mesh, boardS: THREE.Mesh, boardP: THREE.Mesh, boardB: THREE.Mesh; const desks = new THREE.Group();
  { const R = dress.ops, b = new Batch(), steel = M("ndSteel", "#7a8478");
    const bw = 5.8, bh = 2.9, by = 0.75, bz = ROOM.z1 - 0.18;
    b.add(B(ox - bw / 2 - 0.1, by - 0.1, bz - 0.04, ox + bw / 2 + 0.1, by + bh + 0.1, bz + 0.12), M("ndBoardF", "#3a3e42"));
    for (const x of [-bw / 2 + 0.3, bw / 2 - 0.3]) b.add(B(ox + x - 0.05, 0, bz - 0.02, ox + x + 0.05, by - 0.1, bz + 0.1), M("ndBoardF", "#3a3e42"));
    b.build(R, true);
    const mk = (sl: boolean) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: boardTex(sl), toneMapped: false })); m.rotation.y = Math.PI; m.position.set(ox, by + bh / 2, bz - 0.05); R.add(m); return m; };
    board = mk(false); boardS = mk(true);
    { const pm = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: boardTex(false, true), toneMapped: false })); pm.rotation.y = Math.PI; pm.position.set(ox, by + bh / 2, bz - 0.05); R.add(pm); boardP = pm; }
    { const bm = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: boardTex(false, false, true), toneMapped: false })); bm.rotation.y = Math.PI; bm.position.set(ox, by + bh / 2, bz - 0.05); R.add(bm); boardB = bm; }
    desk(desks, DESK.x, DESK.z, DESK.w, DESK.d, "#5e6a5e");
    desk(desks, 1.15, 2.95, 0.9, 0.6, "#5e6a5e"); desk(desks, -1.15, 2.95, 0.9, 0.6, "#5e6a5e"); R.add(desks);
    const tb = new Batch(); tb.add(B(ox + 0.55, DESK.y, 1.4, ox + 0.85, DESK.y + 0.06, 1.75), steel); tb.add(B(ox + 0.58, DESK.y + 0.06, 1.43, ox + 0.82, DESK.y + 0.08, 1.72), M("ndPaper", "#efe8d8")); tb.build(tray, true); R.add(tray); }
  // ---- today's NORAD Tracks Santa call room: a long table of laptops and phones, a big tracking screen on the back wall, a
  //      small decorated tree, a garland ----
  { const R = dress.calls; desk(R, 0, 1.6, 3.6, 0.9, "#d8d4cc");
    const b = new Batch();
    // a long red tablecloth hangs from the table top to just above the floor, with cream and gold bands (the table stands on it, nothing floats)
    { const x0 = ox - 1.8, x1 = ox + 1.8, zf = 1.15, hy = DESK.y - 0.05, cl = M("ndCloth", "#8e2a30");
      b.add(B(x0 + 0.02, 0.1, zf - 0.03, x1 - 0.02, hy, zf + 0.02), cl);
      b.add(B(x0 + 0.02, 0.22, zf - 0.04, x1 - 0.02, 0.3, zf + 0.02), M("ndClothC", "#f0e6cc")); b.add(B(x0 + 0.02, hy - 0.12, zf - 0.04, x1 - 0.02, hy - 0.07, zf + 0.02), M("ndClothG", "#e0b030"));
      for (const sx of [x0 + 0.02, x1 - 0.1]) b.add(B(sx, 0.1, zf, sx + 0.08, hy, 2.05), cl); }
    b.add(B(ox - 1.7, 1.15, ROOM.z1 - 0.1, ox + 1.7, 3.05, ROOM.z1 - 0.02), M("ndScrF", "#1a1a1e"));
    const tg = M("stTree", "#2e6a3a"); for (const [y, r, hh] of [[0.55, 0.55, 0.8], [0.95, 0.42, 0.7], [1.3, 0.28, 0.55]] as [number, number, number][]) b.add(new THREE.ConeGeometry(r, hh, 12).translate(ox - 2.5, y + hh / 2 - 0.1, 3.2), tg);
    b.add(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 12).translate(ox - 2.5, 0.15, 3.2), M("stPot", "#b8322a"));
    for (let k = 0; k < 10; k++) { const a = k * 2.1, y = 0.6 + (k % 5) * 0.2, r = 0.5 - (k % 5) * 0.08; b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(ox - 2.5 + Math.sin(a) * r * 0.9, y, 3.2 - Math.abs(Math.cos(a)) * r * 0.9), M("stBall" + (k % 3), ["#d8322a", "#e0b030", "#e8e8f0"][k % 3])); }
    b.build(R, true);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.8), new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false })); sc.rotation.y = Math.PI; sc.position.set(ox, 2.1, ROOM.z1 - 0.11); R.add(sc);
    const gar = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, (W - 0.4) * 160 / 1024), lam("stGarland", () => ({ map: garlandTex(), transparent: false, alphaTest: 0.4 }))); gar.rotation.y = Math.PI; gar.position.set(ox, h - 0.38, z1 - 0.02); R.add(gar); }
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.2, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, dress, plain, flag: flag!, homePic: homePic!, homeSofa, officePic: officePic!, tray, board: board!, boardS: boardS!, boardP: boardP!, boardB: boardB!, desks, lamp, win };
}
/** a 48-star flag (1912-1959) */
const usFlag = () => { const c = document.createElement("canvas"); c.width = 380; c.height = 200; const g = c.getContext("2d")!;
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f0e6"; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(10 + k * 19, 9 + r * 18, 3.2, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export { shadowAll };
export type { V3 };
