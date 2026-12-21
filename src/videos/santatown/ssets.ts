// The Santa Claus sets (place.ts says where): the 1850s woods with log cabins and a log church, the village street with the
// little frame post office, and one room with four dressings. Built to the background rules: sets carry no ink line (NOINK),
// the ground is shaded per pixel in world space (soft value noise, no tiled bitmap), skies are closed, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { mergeFacets, pineGeo } from "../bridge/scenery";
import { SET, ROOM, DESK, COUNTER, CHURCH, CABIN_A, CABIN_B, PO, woodsY, V3 } from "./place";
import { rep, skyTex, SkyKind, signTex } from "./cpaint";
import { clapTex, roomInTex } from "./hpaint";
import { logTex, pigeonTex, garlandTex, envTex, nightSkyTex, snowRoofTex, portraitTex } from "./spaint";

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
  const wallM = M("hbWall" + s.wall, s.wall), trimM = M("hbTrim" + s.trim, s.trim), roofM = lam("stSnowRoofM", () => ({ map: rep(snowRoofTex(), 2, 2), color: "#ffffff" }));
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
  face("F", w, 0, -d / 2 - 0.012, Math.PI, { door: o.doorX ?? 0.5, wins: o.church ? [0.17, 0.83] : [0.22], lit: o.lit, big: !!o.church, folk: !!o.church && !!o.lit });
  face("B", w, 0, d / 2 + 0.012, 0, { wins: [], lit: o.lit });
  face("S", d, -w / 2 - 0.012, 0, -Math.PI / 2, { wins: o.church ? [0.25, 0.75] : [0.5], lit: o.lit });
  face("S", d, w / 2 + 0.012, 0, Math.PI / 2, { wins: o.church ? [0.25, 0.75] : [0.5], lit: o.lit });
  // gable ends: log-coloured triangles
  { const shp = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]);
    for (const sx of [-1, 1]) { const tg = new THREE.ShapeGeometry(shp); tg.rotateY(sx * Math.PI / 2); tg.translate(sx * (w / 2 + 0.01), base + h, 0); rb.add(tg, M("stGable", "#7a5a3c")); } }
  // the roof: ridge along x (gables at the sides), snow on top: pale shingles; a dark edge board under the snow
  { const L = Math.hypot(d / 2, rise) + oh, a = Math.atan2(rise, d / 2), roofM = lam("stSnowRoofM", () => ({ map: rep(snowRoofTex(), 2, 2), color: "#ffffff" }));
    for (const sz of [-1, 1]) { const bg = new THREE.BoxGeometry(w + 2 * oh, 0.22, L); bg.translate(0, 0.11, sz * (L / 2 - 0.02)); bg.rotateX(sz * a); bg.translate(0, base + h + rise + 0.02, 0); rb.add(bg, roofM);
      const eg = new THREE.BoxGeometry(w + 2 * oh + 0.02, 0.1, L); eg.translate(0, -0.02, sz * (L / 2 - 0.02)); eg.rotateX(sz * a); eg.translate(0, base + h + rise + 0.02, 0); rb.add(eg, M("stEave", "#4a3424")); }
  }
  if (o.church) { // a belfry tower over the front wall: a boarded base, four posts, louvred sides, a golden bell hung in the open front, a snowy pyramid roof and a pale cross
    const hw2 = 1.2, tz = -d / 2 + hw2 - 0.03, y0 = base + h - 0.1, y1 = y0 + 1.85, y2 = y1 + 1.9, wood = M("stBelfryW", "#e6dcc4"), post = M("stBelfryP", "#f4eee0"), inner = o.lit ? new THREE.MeshBasicMaterial({ color: "#d8923a" }) : M("stBelfryIn", "#5a4430");
    rb.add(B(-hw2, y0, tz - hw2, hw2, y1, tz + hw2), wood);
    { const pg = new THREE.PlaneGeometry(2 * hw2, y1 - y0); pg.rotateY(Math.PI); pg.translate(0, (y0 + y1) / 2, tz - hw2 - 0.012); rb.add(pg, lam("stTowerF" + (o.lit ? "L" : ""), () => ({ map: clapTex("tower" + (o.lit ? "L" : ""), 2 * hw2, y1 - y0, "#e6dcc4", "#f4eee0", { win: 0 }) }))); }
    rb.add(B(-hw2 - 0.06, y1 - 0.08, tz - hw2 - 0.06, hw2 + 0.06, y1 + 0.04, tz + hw2 + 0.06), post);
    rb.add(B(-hw2 + 0.05, y1, tz + hw2 - 0.12, hw2 - 0.05, y2, tz + hw2 - 0.04), inner); // the lit back wall seen through the open front
    for (const sx of [-1, 1]) rb.add(B(sx * (hw2 - 0.08) - 0.03, y1, tz - hw2 + 0.1, sx * (hw2 - 0.08) + 0.03, y2, tz + hw2 - 0.1), inner); // the lit side walls
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(sx * hw2 - 0.1, y1, tz + sz * hw2 - 0.1, sx * hw2 + 0.1, y2, tz + sz * hw2 + 0.1), post);
    rb.add(B(-hw2 - 0.1, y2 - 0.12, tz - hw2 - 0.1, hw2 + 0.1, y2 + 0.06, tz + hw2 + 0.1), post);
    for (let y = y1 + 0.08; y < y1 + 0.4; y += 0.17) rb.add(B(-hw2 + 0.08, y, tz - hw2 - 0.02, hw2 - 0.08, y + 0.1, tz - hw2 + 0.05), post); // louvre slats across the lower front
    for (const sx of [-1, 1]) for (let y = y1 + 0.08; y < y2 - 0.2; y += 0.17) rb.add(B(sx * hw2 - 0.04 + sx * 0.03, y, tz - hw2 + 0.12, sx * hw2 + 0.06 + sx * 0.03, y + 0.1, tz + hw2 - 0.12), post); // louvres on both sides
    rb.add(B(-hw2 + 0.1, y2 - 0.3, tz - 0.05, hw2 - 0.1, y2 - 0.2, tz + 0.05), post); // the beam the bell hangs from
    { const bellM = o.lit ? new THREE.MeshBasicMaterial({ color: "#f4c648" }) : M("stBellBrass", "#d9a62c"), pts: THREE.Vector2[] = [];
      for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector2(0.14 + 0.3 * Math.pow(t, 2.2) + (t > 0.93 ? 0.04 : 0), 0.62 - t * 0.62)); }
      const bg = new THREE.LatheGeometry(pts, 20); bg.scale(1.45, 1.45, 1.45); bg.translate(0, y2 - 0.34 - 0.9, tz - 0.12); rb.add(bg, bellM);
      rb.add(new THREE.SphereGeometry(0.1, 8, 6).translate(0, y2 - 0.34 - 0.9 - 0.02, tz - 0.12), M("stBellClap", "#4a3a1c")); }
    const pr = new THREE.ConeGeometry(1.8, 1.3, 4); pr.rotateY(Math.PI / 4); pr.translate(0, y2 + 0.06 + 0.65, tz); rb.add(pr, lam("stSnowRoofM", () => ({ map: rep(snowRoofTex(), 2, 2), color: "#ffffff" })));
    const crm = M("stCross", "#f2e8d0"); rb.add(B(-0.07, y2 + 1.18, tz - 0.07, 0.07, y2 + 2.1, tz + 0.07), crm); rb.add(B(-0.34, y2 + 1.62, tz - 0.07, 0.34, y2 + 1.76, tz + 0.07), crm);
    // two plank steps up to the door
    rb.add(B(-0.9, 0, -d / 2 - 0.9, 0.9, 0.12, -d / 2), M("stStep", "#7a5a3c")); rb.add(B(-0.9, 0.12, -d / 2 - 0.45, 0.9, 0.24, -d / 2), M("stStep", "#7a5a3c"));
  } else { // a fieldstone chimney up the side wall (+x)
    rb.add(B(w / 2, 0, -0.45, w / 2 + 0.7, base + h + rise + 0.6, 0.45), lam("stChim", () => ({ color: "#9a9088" })));
    // (no loose step at the cabin door: cut by a frame edge or off the door it read as a floating plank)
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
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7 - r; k++) { const cg = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 8); cg.rotateX(Math.PI / 2); cg.translate(ox - 20.4 + k * 0.25 + r * 0.12, 0.12 + r * 0.22, oz + 6.2); rb.add(cg, k % 3 ? bark : wood); }
    rb.add(new THREE.CylinderGeometry(0.3, 0.32, 0.5, 12).translate(ox - 19.2, 0.25, oz + 4.4), M("stBlock", "#8a6a48")); }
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

export type RoomKind = "po" | "office" | "church" | "elves";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; plain: THREE.Group; flag: THREE.Object3D; deskG: THREE.Group; picG: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight };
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
  const dress = { po: new THREE.Group(), office: new THREE.Group(), church: new THREE.Group(), elves: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const desk = (R: THREE.Object3D, x: number, z: number, w: number, d: number, col: string, y = DESK.y, front = false) => { const b = new Batch(), m = M("hbDesk" + col, col);
    if (front) b.add(B(ox + x - w / 2 + 0.03, 0, z - d / 2 - 0.02, ox + x + w / 2 - 0.03, y - 0.05, z - d / 2 + 0.04), M("hbDeskFront", "#9a6a42")); // a panelled front down to the floor
    if (front) for (const sx of [-1, 0, 1]) b.add(B(ox + x + sx * (w / 3) - w / 7, 0.14, z - d / 2 - 0.04, ox + x + sx * (w / 3) + w / 7, y - 0.2, z - d / 2 - 0.02), M("hbDeskInset", "#6a4426"));
    b.add(B(ox + x - w / 2, y - 0.05, z - d / 2, ox + x + w / 2, y, z + d / 2), m);
    if (front) for (const sx of [-1, 1]) b.add(B(ox + x + sx * (w / 2 - 0.06), 0, z - d / 2 + 0.02, ox + x + sx * (w / 2 - 0.08), y - 0.05, z + d / 2 - 0.04), M("hbDeskFront", "#9a6a42")); // closed ends, so no knee space shows a foot from the side
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(ox + x + sx * (w / 2 - 0.08) - 0.05, 0, z + sz * (d / 2 - 0.1) - 0.05, ox + x + sx * (w / 2 - 0.08) + 0.05, y - 0.05, z + sz * (d / 2 - 0.1) + 0.05), m);
    b.add(B(ox + x - w / 2 + 0.05, 0.3, z + d / 2 - 0.08, ox + x + w / 2 - 0.05, y - 0.05, z + d / 2 - 0.04), m); b.build(R, true); };
  // ---- the post office: a panelled counter across the room, the pigeonhole case on the back wall, a stove-black safe ----
  { const R = dress.po, b = new Batch(), wood = lam("stCounter", () => ({ map: rep(planksHD(), 2, 0.5), color: "#8a5e3a" })), dark = M("stCounterD", "#5a3a22");
    const c = COUNTER; b.add(B(ox - c.w / 2, 0, c.z, ox + c.w / 2, c.y - 0.06, c.z + c.d), wood); b.add(B(ox - c.w / 2 - 0.05, c.y - 0.06, c.z - 0.05, ox + c.w / 2 + 0.05, c.y, c.z + c.d + 0.03), dark);
    // the counter's front: raised-panel wainscot (light frame of rails and stiles round flush dark panels), a kick board at the floor
    { const lt = M("stCounterL", "#a87a4c"), n = 6, x0 = ox - c.w / 2 + 0.1, seg = (c.w - 0.2) / n;
      b.add(B(ox - c.w / 2, 0, c.z - 0.03, ox + c.w / 2, 0.16, c.z), lt); b.add(B(ox - c.w / 2, c.y - 0.22, c.z - 0.03, ox + c.w / 2, c.y - 0.06, c.z), lt);
      for (let k = 0; k <= n; k++) b.add(B(x0 + k * seg - 0.05, 0.16, c.z - 0.03, x0 + k * seg + 0.05, c.y - 0.22, c.z), lt);
      for (let k = 0; k < n; k++) b.add(B(x0 + k * seg + 0.05, 0.16, c.z - 0.012, x0 + (k + 1) * seg - 0.05, c.y - 0.22, c.z), dark); }
    b.add(B(ox - 1.5, 1.0, ROOM.z1 - 0.32, ox + 1.5, 2.85, ROOM.z1 - 0.02), M("stCase", "#4a3020"));
    const pg = new THREE.PlaneGeometry(2.86, 1.71); pg.rotateY(Math.PI); pg.translate(ox, 1.925, ROOM.z1 - 0.33); b.add(pg, lam("stPigeon", () => ({ map: pigeonTex(), emissive: new THREE.Color("#141008") })));
    b.add(B(ox - 1.6, 0, ROOM.z1 - 0.5, ox + 1.6, 1.0, ROOM.z1 - 0.02), M("stCaseLow", "#5a3a22"));
    b.build(R, true); }
  // ---- the Washington office: a big desk, a 48-star flag on its pole, a framed picture ----
  let flag: THREE.Object3D; const deskG = new THREE.Group(), picG = new THREE.Group(); dress.office.add(deskG, picG);
  { const R = dress.office; desk(deskG, DESK.x, DESK.z, DESK.w, DESK.d, "#8a5a38", DESK.y, true);
    { const wb = new Batch(); // light painted panelling over the dark wainscot, so a dark-edged figure stands out against it
      wb.add(B(ox - W / 2 + 0.04, 0, z1 - 0.075, ox + W / 2 - 0.04, 1.0, z1 - 0.04), M("hbWainLt", "#efe4c6"));
      for (let k = 0; k <= 8; k++) wb.add(B(ox - W / 2 + 0.04 + k * (W - 0.08) / 8 - 0.04, 0.0, z1 - 0.09, ox - W / 2 + 0.04 + k * (W - 0.08) / 8 + 0.04, 1.0, z1 - 0.04), M("hbWainStile", "#b89a68"));
      wb.add(B(ox - W / 2 + 0.04, 0.0, z1 - 0.09, ox + W / 2 - 0.04, 0.1, z1 - 0.04), M("hbWainStile", "#b89a68"));
      wb.add(B(ox - W / 2 + 0.04, 1.0, z1 - 0.1, ox + W / 2 - 0.04, 1.08, z1 - 0.04), M("hbWainCap", "#8a6a44")); wb.build(R, true); }
    { const db = new Batch(), y = DESK.y; // on the desk: a green blotter, a stack of letters, an inkwell with a quill
      db.add(B(ox - 0.55, y, 1.28, ox + 0.55, y + 0.012, 1.86), M("hbBlotter", "#2e5a44"));
      for (let k = 0; k < 6; k++) db.add(B(ox + 0.62 + k * 0.004, y + 0.012 + k * 0.014, 1.3 - k * 0.003, ox + 0.9 + k * 0.004, y + 0.026 + k * 0.014, 1.64 - k * 0.003), M("hbStackP" + (k % 2), k % 2 ? "#ece4cc" : "#f6f2e6"));
      db.add(new THREE.CylinderGeometry(0.06, 0.07, 0.09, 14).translate(ox + 0.0 + 0.78, y + 0.045, 1.45), M("hbInk", "#1e1a22"));
      db.add(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6).rotateZ(0.5).translate(ox + 0.78, y + 0.2, 1.45), M("hbQuill", "#f2ead8"));
      db.build(deskG, true); }
    const fb = new Batch(); fb.add(new THREE.CylinderGeometry(0.03, 0.03, 2.9, 8).translate(ox - 2.4, 1.45, 3.3), M("hbFlagP", "#c8a040")); fb.add(new THREE.CylinderGeometry(0.25, 0.3, 0.1, 12).translate(ox - 2.4, 0.05, 3.3), M("hbFlagB", "#a8884e"));
    fb.build(R, true); flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), lam("hbFlag", () => ({ map: usFlag(), side: THREE.DoubleSide }))); flag.position.set(ox - 1.83, 2.5, 3.3); flag.rotation.y = Math.PI; flag.scale.x = -1; R.add(flag); // flying toward screen left, the canton at the pole
    // a framed portrait (a man in a dark coat) in a gilt frame: it reads as a picture of a person, not a blank panel
    const pf = new Batch(); pf.add(B(ox + 0.55, 1.7, ROOM.z1 - 0.05, ox + 0.95, 2.22, ROOM.z1 - 0.01), M("stPicF", "#a8842e")); pf.add(B(ox + 0.59, 1.74, ROOM.z1 - 0.055, ox + 0.91, 2.18, ROOM.z1 - 0.045), M("stPicF2", "#3a2416")); pf.build(picG, true);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.416), lam("stPic", () => { const t = portraitTex(); return { map: t, emissiveMap: t, emissive: new THREE.Color(0.4, 0.4, 0.4) }; })); pic.rotation.y = Math.PI; pic.position.set(ox + 0.75, 1.96, ROOM.z1 - 0.062); picG.add(pic); }
  // ---- the log church at night: log walls with two night windows, a wooden cross over a plank altar with candles, small fir trees, a
  // pine garland, a slanted lectern, a runner down the aisle (the shot stands the people in the aisle; no pews in frame) ----
  { const R = dress.church, b = new Batch();
    const logIn = (k: string, wm: number) => lam("stLogIn" + k, () => ({ map: logTex("in" + k, wm, h, { wins: k === "S" ? [0.3, 0.7] : [0.33, 0.67], lit: true, night: true, big: k === "B" }), emissive: new THREE.Color("#0c0804") }));
    { const pb = new THREE.PlaneGeometry(W, h); pb.rotateY(Math.PI); pb.translate(ox, h / 2, z1 - 0.01); b.add(pb, logIn("B", W)); }
    for (const sx of [-1, 1]) { const ps = new THREE.PlaneGeometry(z1 - z0, h); ps.rotateY(sx * Math.PI / 2); ps.translate(ox + sx * (W / 2 - 0.01), h / 2, (z0 + z1) / 2); b.add(ps, logIn("S", z1 - z0)); }
    // the cross on the back wall: a pale wooden cross on a dark backing board
    b.add(B(ox - 0.5, 1.45, z1 - 0.07, ox + 0.5, 3.35, z1 - 0.03), M("stCrossBack", "#2e1c0e"));
    b.add(B(ox - 0.09, 1.55, z1 - 0.11, ox + 0.09, 3.3, z1 - 0.07), M("stCrossW", "#e4c88a")); b.add(B(ox - 0.4, 2.55, z1 - 0.11, ox + 0.4, 2.73, z1 - 0.07), M("stCrossW", "#e4c88a"));
    // the lectern: a slanted top on a tapered stand with a pale open book
    // (quick-fix: the lectern stands at the elder's screen-right side, just behind his plane, so his whole arm shows reaching to its book)
    const LX = -0.5, LZ = 0.26; b.add(B(ox + LX - 0.24, 0, 2.86 + LZ, ox + LX + 0.24, 0.9, 3.14 + LZ), M("stLectern", "#8a5c38")); b.add(new THREE.BoxGeometry(0.62, 0.05, 0.46).rotateX(-0.35).translate(ox + LX, 0.95, 2.96 + LZ), M("stLecternT", "#6a4428"));
    b.add(new THREE.BoxGeometry(0.4, 0.03, 0.28).rotateX(-0.35).translate(ox + LX, 0.99, 2.94 + LZ), M("stBook", "#f2ead6"));
    // the altar: a plank table below the cross with three candles
    desk(R, 0, 3.62, 1.5, 0.5, "#6a4428", 0.9);
    for (const cx of [-0.5, 0, 0.5]) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 10).translate(ox + cx, 1.05, 3.62), M("stCandle", "#f6eedc"));
    // two wall sconces either side of the cross: a bracket, a candle (flames and glows added below)
    for (const sx of [-1, 1]) { b.add(B(ox + sx * 0.3 - 0.1, 1.78, z1 - 0.12, ox + sx * 0.3 + 0.1, 1.82, z1 - 0.03), M("stSconce", "#3a2a18")); b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10).translate(ox + sx * 0.3, 1.93, z1 - 0.1), M("stCandle", "#f6eedc")); }
    b.build(R, true);
    const gar = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, (W - 0.3) * 160 / 1024), lam("stGarland", () => ({ map: garlandTex(), transparent: false, alphaTest: 0.4 }))); gar.rotation.y = Math.PI; gar.position.set(ox, h - 0.35, z1 - 0.03); R.add(gar);
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 5.4), lam("stRunner", () => ({ color: "#7a2a26" }))); rg.rotation.x = -Math.PI / 2; rg.position.set(ox, 0.012, 0.9); R.add(rg);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffd070" })); for (const cx of [-0.5, 0, 0.5]) { const m = fl.clone(); m.scale.set(1, 1.7, 1); m.position.set(ox + cx, 1.25, 3.62); R.add(m); }
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffe090" })); m.scale.set(1, 1.7, 1); m.position.set(ox + sx * 0.3, 2.1, z1 - 0.1); R.add(m);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: "#ffb860", transparent: true, opacity: 0.3, depthWrite: false })); gl.rotation.y = Math.PI; gl.position.set(ox + sx * 0.3, 2.1, z1 - 0.06); R.add(gl); } }
  // ---- today's elves' room: one long table with letters lying flat along it, a small decorated tree ----
  { const R = dress.elves; desk(R, 0, 1.15, 5.6, 1.65, "#c8b090", DESK.y, true); // a deep table (front edge z 0.32, back edge z 1.98) so a high camera sees tabletop, not its front, in the bottom third
    const b = new Batch();
    for (const [x, z, n, yw] of [[-1.05, 0.55, 4, 0.2], [-0.55, 0.78, 6, -0.3], [0.0, 0.55, 5, 0.15], [0.55, 0.8, 4, -0.2], [1.05, 0.6, 5, 0.35], [0.0, 1.02, 3, -0.4], [-1.0, 1.05, 3, 0.3], [1.0, 1.08, 3, -0.1], [-0.3, 1.2, 2, 0.5], [0.3, 1.16, 2, -0.3], [-1.9, 1.3, 5, 0.1], [1.9, 1.2, 4, -0.2], [-2.2, 0.6, 3, 0.3], [2.2, 0.7, 3, -0.3]] as [number, number, number, number][]) for (let k = 0; k < n; k++) b.add(new THREE.BoxGeometry(0.24, 0.012, 0.15).rotateY(yw + (rr(k + x * 3) - 0.5) * 0.5).translate(ox + x, DESK.y + 0.006 + k * 0.013, z), lam("stEnvM" + (k % 4), () => ({ map: envTex(k % 4) })));
    // the back wall: a cork board of pinned children's letters under a pine garland with red bows (so the wall above the table is never bare)
    { const zb = ROOM.z1 - 0.06, bx = ox + 0.15, by = 2.0;
      b.add(B(bx - 1.45, by - 0.5, zb, bx + 1.45, by + 0.5, zb + 0.03), M("stCorkFrame", "#5a3a22")); b.add(B(bx - 1.4, by - 0.45, zb - 0.012, bx + 1.4, by + 0.45, zb + 0.032), M("stCork", "#c49a62"));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const k = r * 7 + c, jx = (rr(k * 1.7) - 0.5) * 0.06, jy = (rr(k * 2.9) - 0.5) * 0.05;
        b.add(new THREE.BoxGeometry(0.3, 0.19, 0.012).rotateZ((rr(k + 5) - 0.5) * 0.22).translate(bx - 1.2 + c * 0.4 + jx, by - 0.28 + r * 0.28 + jy, zb - 0.02), lam("stEnvM" + (k % 4), () => ({ map: envTex(k % 4) })));
        b.add(new THREE.SphereGeometry(0.018, 6, 5).translate(bx - 1.2 + c * 0.4 + jx, by - 0.28 + r * 0.28 + jy + 0.07, zb - 0.032), M("stPin" + (k % 3), ["#d8322a", "#2a4a8a", "#e0b030"][k % 3])); }
      const gr = M("stTree", "#2e6a3a"); for (let k = 0; k < 15; k++) { const x = bx - 1.45 + k * 0.207; b.add(new THREE.SphereGeometry(0.1, 8, 6).scale(1.2, 0.8, 0.7).translate(x, by + 0.62 - Math.sin((k / 14) * Math.PI) * -0.0 + 0.04 * Math.sin(k * 1.9), zb - 0.02), gr); }
      for (const k of [0, 7, 14]) { const x = bx - 1.45 + k * 0.207; b.add(new THREE.SphereGeometry(0.075, 8, 6).translate(x, by + 0.6, zb - 0.07), M("stBall0", "#d8322a")); } }
    // the tree: three stacked cones on a trunk in a red pot, baubles
    const tg = M("stTree", "#2e6a3a"); for (const [y, r, hh] of [[0.55, 0.55, 0.8], [0.95, 0.42, 0.7], [1.3, 0.28, 0.55]] as [number, number, number][]) b.add(new THREE.ConeGeometry(r, hh, 12).translate(ox - 2.4, y + hh / 2 - 0.1, 3.2), tg);
    b.add(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 12).translate(ox - 2.4, 0.15, 3.2), M("stPot", "#b8322a"));
    for (let k = 0; k < 10; k++) { const a = k * 2.1, y = 0.6 + (k % 5) * 0.2, r = 0.5 - (k % 5) * 0.08; b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(ox - 2.4 + Math.sin(a) * r * 0.9, y, 3.2 - Math.abs(Math.cos(a)) * r * 0.9), M("stBall" + (k % 3), ["#d8322a", "#e0b030", "#e8e8f0"][k % 3])); }
    b.build(R, true);
    }
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.2, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, dress, plain, flag: flag!, deskG, picG, lamp, win };
}
/** a 48-star flag (1912-1959) */
const usFlag = () => { const c = document.createElement("canvas"); c.width = 380; c.height = 200; const g = c.getContext("2d")!;
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f0e6"; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(10 + k * 19, 9 + r * 18, 3.2, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export { shadowAll };
export type { V3 };
