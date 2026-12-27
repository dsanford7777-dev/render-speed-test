// The Hibbing sets (place.ts says where) and the movable things: frame houses (whole, or sawn in two), the timbers and logs
// they roll on, the steam crawler, the farm tractor, the steam shovel and ore cars in the pit, the Mine View's railing.
// Built to the background rules: sets carry no ink line (NOINK), the ground is shaded per pixel in world space (soft value
// noise, no tiled bitmap), skies are closed, every post reaches the ground, nothing floats, wheels have all their spokes.
import * as THREE from "three";
import { mergeVertices, mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { roofHD, planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { mergeFacets, pineGeo } from "../bridge/scenery";
import { SET, TOWN_P, TODAY_P, pitY, DT, VIEW, ROOM, DESK, BOARD, Plateau, V3, BENCH, PIT_DEEP } from "./place";
import { rep, skyTex, SkyKind, rowFrontTex } from "./cpaint";
import { clapTex, hotelTex, cutTex, treadTex, mapTex, boardTex, roomInTex, barkTex } from "./hpaint";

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

/** ground: grass and worn dirt on the flat (dirt streets drawn per pixel where `road` says), the pit's benches in rust and
 *  ochre ore below y -0.6, each band blended over metres; soft value-noise mottling everywhere (no tiles, no ruled lines) */
const groundMat = (key: string, o: { grass: string; dirt: string; roads: string; pit?: boolean; bosses?: boolean; bossFar?: number }) => { const m = lam(key, () => ({ color: "#ffffff" }));
  // every ground has its own shader text: key the program cache by it (three.js otherwise reuses the first one compiled)
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP; varying vec3 vHbN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz; vHbN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP; varying vec3 vHbN;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.09), n2 = hbF(p * 0.7 + 4.0), y = vHbP.y;
    vec3 grass = ${lin(o.grass)}, dirt = ${lin(o.dirt)};
    vec3 c = mix(grass, dirt, smoothstep(0.35, 0.75, hbF(p * 0.03 + 2.0)) * 0.55);
    float road = 0.0, hbRut = 0.0; ${o.roads}
    c = mix(c, dirt * (0.92 + 0.1 * n2), road);
    c *= 1.0 - hbRut;
    ${o.pit ? `// the pit: rust and ochre bands by depth (blended over metres), the walls a little darker and redder
    float d = clamp(-y / ${PIT_DEEP.toFixed(1)}, 0.0, 1.0), band = hbF(vec2(y * 0.08, p.x * 0.004 + p.y * 0.003) + 3.0);
    // a bench's flat top sits at a whole number of bench heights; anything between is the cut wall (steep, rocky, darker)
    // steep ground (by its normal) is the cut wall: rough dark rock; the flat tops are broken ore and gravel. Colours wander
    // with big soft noise across the pit (never one colour per level: that read as ruled planks)
    float wall = 1.0 - smoothstep(0.5, 0.85, vHbN.y);
    float big = hbF(p * 0.012 + 11.0), mid = hbF(p * 0.06 + 5.0);
    vec3 top = mix(${lin("#b0704a")}, ${lin("#94563a")}, big);
    top = mix(top, ${lin("#9a9086")}, smoothstep(0.45, 0.75, hbF(p * 0.025 + y * 0.01 + 2.0)) * 0.7);
    top *= 0.82 + 0.3 * mid;
    // gravel speckle on the tops
    top *= 0.9 + 0.2 * hbN(p * 2.1);
    // rock faces: broken red-brown and grey stone, lit (never a dark band): big patches of colour, vertical streaks and
    // gullies running down the face, crisp blocky fractures and fine grit
    float al = p.x * 0.7071 + p.y * 0.7071, al2 = p.x * 0.7071 - p.y * 0.7071;
    vec3 rock = mix(${lin("#9a5a3e")}, ${lin("#7e7268")}, smoothstep(0.35, 0.65, hbF(vec2(al * 0.03 + al2 * 0.03, y * 0.05) + 1.0)));
    // (round 5 g04: each fine term fades out once a pixel spans too much of its period: seen from far off or high above, the
    // streaks aliased into a cross-hatched herringbone that read as brickwork or a mesh; far off the face keeps only its big
    // patches of colour)
    float hbFw = length(fwidth(vHbP)), kS = 1.0 - smoothstep(0.06, 0.16, hbFw), kG = 1.0 - smoothstep(0.03, 0.08, hbFw);
    rock *= 1.0 + kS * (0.42 * hbN(vec2(al * 0.9 + al2 * 0.9, y * 0.07)) - 0.22);
    rock *= 1.0 + kS * (0.3 * smoothstep(0.4, 0.6, hbN(vec2((al + al2) * 0.55, y * 0.45) + 7.0)) - 0.18);
    rock = mix(rock, rock * 1.25, kS * smoothstep(0.62, 0.7, hbN(vec2((al - al2) * 0.7, y * 0.6) + 3.0)) * 0.6);
    rock *= 1.0 + kG * (0.24 * hbN(vec2(al + al2, y) * 4.5) - 0.12);
    rock *= 1.0 + (1.0 - kS) * (0.3 * hbF(vec2(al * 0.05 + al2 * 0.05, y * 0.08) + 5.0) - 0.15);
    // close up: the face is broken into blocks (staggered courses of fractured stone, each its own shade) with crisp dark
    // joints between them, so a wall a few metres away reads as rock and not as a smooth smear
    ${o.bosses ? `// (round 5 g03: no block courses here, they read as brickwork) the face is heaped with irregular rounded bosses of
    // rock at two sizes: a warped cellular pattern, each boss its own size and shade, lit on its upper side and shaded under,
    // the hollows between them soft and wide (never a thin joint line), no rows
    { vec2 q = vec2(al * 0.36, y * 0.42); q += 1.3 * vec2(hbF(q * 0.3 + 2.0), hbF(q * 0.3 + 9.0)) - 0.65;
      ${o.bossFar ? `// (round 5 g04: drawn only near the camera; further off the bosses smear into chevrons on the wobbly walls)
      float kb = 1.0 - smoothstep(${(o.bossFar * 0.5).toFixed(1)}, ${o.bossFar.toFixed(1)}, length(vHbP - cameraPosition));` : "float kb = 1.0;"}
      rock *= hbBoss(q, kb);
      rock *= mix(1.0, hbBoss(q * 2.3 + 17.0, 0.6 * kb), 0.55); }` : `{ vec2 cb = vec2(al * 0.75, y * 0.5); cb.x += 0.5 * floor(cb.y); vec2 ci = floor(cb), cf = fract(cb);
      rock *= 0.8 + 0.36 * hbN(ci * 1.37 + 0.5);
      float jn = min(min(cf.x, 1.0 - cf.x) * 1.4, min(cf.y, 1.0 - cf.y));
      rock *= 0.62 + 0.38 * smoothstep(0.0, 0.07, jn); }`}
    vec3 ore = mix(top, rock, wall);
    ore = mix(ore, ore * 0.78, d * 0.5);
    c = mix(c, ore, 1.0 - smoothstep(-1.4, -0.2, y));` : ""}
    diffuseColor.rgb *= c * (0.86 + 0.2 * n + 0.08 * n2);
  }`); };
  return m; };

/** a rounded boulder: a jittered icosphere, smooth-shaded (no flat facets), its own seed */
const boulderGeo = (seed: number) => { let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x * 3.1 + seed) * Math.sin(y * 2.7 + seed * 1.3) + 0.1 * Math.sin(z * 4.3 + seed * 0.7); p.setXYZ(i, x * k, Math.max(y * k, -0.35), z * k); }
  g.computeVertexNormals(); return g; };
/** loose rock on the pit's bench tops: boulders heaped at the foot of each wall (talus) and scattered across the tops, so a
 *  bench reads as broken rock, never a painted stripe. Nothing on the steep walls (their shadows would run down as wedges). */
const talus = (G: THREE.Object3D, P: Plateau, ox: number, n: number, x0: number, x1: number, z0: number, z1: number, keep: (x: number, z: number) => boolean = () => true) => {
  const rbT = new Batch(), rbL = new Batch(), geos = [0, 1, 2, 3, 4, 5].map((k) => boulderGeo(k * 1.7 + 0.3));
  const mats = ["#7e5a48", "#766c64", "#86604c", "#6a564c"].map((c, i) => lam("hbBoulder2" + i, () => ({ color: c })));
  let placed = 0;
  for (let i = 0; i < n * 6 && placed < n; i++) { const x = x0 + rr(i * 3 + 1) * (x1 - x0), z = z0 + rr(i * 3 + 2) * (z1 - z0); if (!keep(x, z)) continue;
    const y = pitY(P, x, z); if (y > -1.5) continue;
    const sl = Math.max(Math.abs(pitY(P, x + 1, z) - pitY(P, x - 1, z)), Math.abs(pitY(P, x, z + 1) - pitY(P, x, z - 1))) / 2; if (sl > 0.35) continue;
    let up = -1e9; for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) up = Math.max(up, pitY(P, x + dx, z + dz));
    const toe = up > y + 4; if (!toe && rr(i * 7 + 5) > 0.08) continue;
    const r = (toe ? 0.9 : 0.6) + rr(i * 5 + 3) * (toe ? 2.4 : 1.4), m = new THREE.Matrix4().compose(new THREE.Vector3(ox + x, y + r * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rr(i) * 6.28, 0)), new THREE.Vector3(r * (0.9 + rr(i + 9) * 0.5), r * (0.55 + rr(i + 11) * 0.3), r * (0.8 + rr(i + 13) * 0.5)));
    (toe ? rbT : rbL).add(geos[i % 6], mats[Math.floor(rr(i * 11 + 7) * 4)], m); placed++; }
  // two groups: the big ones heaped at the walls' feet, and the loose ones out on the bench tops (a shot looking down the walls
  // from high up hides the first: seen from above they sit against the walls and read as blobs stuck on the faces)
  const out = [rbT, rbL].map((rb) => { const g = new THREE.Group(); rb.build(g, false); g.traverse((o) => { o.layers.set(NOINK); (o as THREE.Mesh).castShadow = false; }); G.add(g); return g; });
  return { toe: out[0], loose: out[1] }; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

/** a terrain sheet over [x0,x1] x [z0,z1] (set-local), cell metres, heights from y(x, z); placed at the set's origin ox */
const sheet = (ox: number, x0: number, x1: number, z0: number, z1: number, cell: number, y: (x: number, z: number) => number, mat: THREE.Material) => {
  const nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x + ox, y(x, z), z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.layers.set(NOINK); return m; };

/** pines at spots [x, y, z, scale] (world) */
const pines = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
  const fol: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [], bark: typeof fol = [];
  spots.forEach(([x, y, z, s], i) => { const h = 13 * s, [f, t] = pineGeo(h, 2.4 * s, i + 3), m = new THREE.Matrix4().makeRotationY(i * 1.7).setPosition(x, y - 0.2, z);
    fol.push({ g: f, m, tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m }); });
  const mk = (l: typeof fol, k: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(k, () => ({ color: col, vertexColors: true, flatShading: true }))); a.castShadow = false; a.receiveShadow = true; a.layers.set(NOINK); G.add(a); };
  mk(fol, "hbPine" + key, "#34523a"); mk(bark, "hbBark" + key, "#4a3c30");
};

// =====================================================================================================================
// a frame house. Local frame: origin on the ground under the middle, the front (door, porch) toward -z, the ridge along x.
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

/** one half (or third) of a big building sawn through across its width, the cut face toward +x (k = which piece) */
export const cutPiece = (w: number, d: number, h: number, wall: string, trim: string, roof: string, side: 1 | -1) => {
  const g = new THREE.Group(), rb = new Batch(), wallM = M("hbWallC" + wall, wall);
  rb.add(B(-w / 2, 0, -d / 2, w / 2, h, d / 2), wallM);
  const fr = new THREE.PlaneGeometry(w, h); fr.rotateY(Math.PI); fr.translate(0, h / 2, -d / 2 - 0.012); rb.add(fr, lam("hbCutFront" + side, () => ({ map: clapTex("cutF" + side, w, h, wall, trim, { door: side > 0, doorX: 0.35, storeys: 3 }) })));
  const bk = new THREE.PlaneGeometry(w, h); bk.translate(0, h / 2, d / 2 + 0.012); rb.add(bk, lam("hbCutBack" + side, () => ({ map: clapTex("cutB" + side, w, h, wall, trim, { storeys: 3 }) })));
  // the sawn face: floors and rooms, toward the cut side (+x for side 1, -x for side -1); the far end a clapboard side
  const cf = new THREE.PlaneGeometry(d, h); cf.rotateY(side * Math.PI / 2); cf.translate(side * (w / 2 + 0.012), h / 2, 0); rb.add(cf, lam("hbCutFace", () => ({ map: cutTex(d, h) })));
  const sf = new THREE.PlaneGeometry(d, h); sf.rotateY(-side * Math.PI / 2); sf.translate(-side * (w / 2 + 0.012), h / 2, 0); rb.add(sf, lam("hbCutSide" + side, () => ({ map: clapTex("cutS" + side, d, h, wall, trim, { storeys: 3 }) })));
  // a flat roof with a cornice
  rb.add(B(-w / 2 - 0.2, h, -d / 2 - 0.2, w / 2 + 0.2, h + 0.5, d / 2 + 0.2), M("hbCorn" + trim, trim)); rb.add(B(-w / 2, h + 0.5, -d / 2, w / 2, h + 0.55, d / 2), M("hbFlat", roof));
  rb.build(g, true); return noInk(g); };

/** a lot the company cleared: the old stone foundation (a low wall round a dirt-filled cellar), a broken brick chimney stump,
 *  and the house's boards stacked beside it (local origin on the ground at the lot's middle) */
export const ruinGroup = (i: number) => { const g = new THREE.Group(), rb = new Batch(), stone = lam("hbRuinS", () => ({ color: "#8a8680" })), dirt = M("hbRuinD", "#7a6450"), brick = M("hbChim", "#8a4030"), board = lam("hbRuinB", () => ({ color: "#9a7a58" })), board2 = M("hbRuinB2", "#7a5e42");
  const w = 7.6 + (i % 3) * 0.5, d = 7.8, t = 0.35, h = 0.5;
  rb.add(B(-w / 2, 0, -d / 2, w / 2, h, -d / 2 + t), stone); rb.add(B(-w / 2, 0, d / 2 - t, w / 2, h * 0.7, d / 2), stone);
  rb.add(B(-w / 2, 0, -d / 2, -w / 2 + t, h * 0.85, d / 2), stone); rb.add(B(w / 2 - t, 0, -d / 2, w / 2, h, d / 2), stone);
  rb.add(B(-w / 2 + t, 0, -d / 2 + t, w / 2 - t, 0.18, d / 2 - t), dirt);
  // the chimney stump
  // (no chimney stump: alone on the lot it read as an unexplained red block)
  // a stack of boards beside the lot: crossed layers, each board its own shade
  const sx = (i % 2 ? -1 : 1) * (w / 2 + 1.6);
  for (let k = 0; k < 6; k++) { const along = k % 2 === 0; const y = 0.06 + k * 0.12;
    for (let j = -1; j <= 1; j++) rb.add(along ? B(sx - 0.5 + j * 0.36 - 0.15, y, -1.8, sx - 0.5 + j * 0.36 + 0.15, y + 0.1, 1.8) : B(sx - 1.4, y, j * 0.9 - 0.15, sx + 0.4, y + 0.1, j * 0.9 + 0.15), (k + j) % 2 ? board : board2); }
  rb.build(g, true); return noInk(g); };

/** a window seen from outside with someone inside it: the room behind (wallpaper, a lamp's warm light, a picture), the frame,
 *  the sill, and the wall below the sill (clapboard, hides the legs of whoever stands inside). Local origin on the wall's face
 *  at the middle of the sill; the room toward +z, the street toward -z. People stand at z -0.07 (between room and frame). */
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

/** the timbers a moved building rides on: two long beams along z under it, crossbeams, and logs across (rollers) under the
 *  beams; local origin on the ground, length L along z, width W */
/** a sawn log end facing ±x at (x, y, z): pale wood with a dark bark rim and two growth rings, so it reads as a log's end */
const logEnd = (rb: Batch, sx: number, x: number, y: number, z: number, r: number, end: THREE.Material) => {
  const ring = M("hbLogRing", "#8a6844"), bark = M("hbLogBark", "#4a3424");
  const put = (g: THREE.BufferGeometry, dx: number) => { g.rotateY(sx * Math.PI / 2); g.translate(x + sx * dx, y, z); rb.add(g, g.userData.m); };
  const e = new THREE.CircleGeometry(r * 0.96, 16); e.userData.m = end; put(e, 0);
  const b = new THREE.RingGeometry(r * 0.84, r * 1.0, 16); b.userData.m = bark; put(b, 0.004);
  for (const k of [0.52, 0.22]) { const g = new THREE.RingGeometry(r * k, r * (k + 0.07), 16); g.userData.m = ring; put(g, 0.004); } };
export const cribbing = (W: number, L: number, nLogs = 6) => { const g = new THREE.Group(), rb = new Batch(), wood = lam("hbBeam", () => ({ color: "#7a5a3a" })), log = lam("hbLogBk", () => ({ map: barkTex(), color: "#ffffff" })), end = M("hbLogEnd", "#c8a878");
  const r = 0.2;
  // the rollers reach just past the house's walls (W * 0.86 long), their pale sawn ends showing
  const LL = W * 0.86;
  for (let k = 0; k < nLogs; k++) { const z = -L / 2 + 0.6 + (k * (L - 1.2)) / Math.max(1, nLogs - 1), c = new THREE.CylinderGeometry(r, r, LL, 14); c.rotateZ(Math.PI / 2); c.translate(0, r, z); rb.add(c, log);
    for (const sx of [-1, 1]) logEnd(rb, sx, sx * (LL / 2 + 0.01), r, z, r, end); }
  // the next roller already laid on the road in front, ready for the house to roll onto (the crews carried each roller
  // from the back round to the front)
  { const z = -L / 2 - 0.62, c = new THREE.CylinderGeometry(r, r, LL, 14); c.rotateZ(Math.PI / 2); c.translate(0, r, z); rb.add(c, log);
    for (const sx of [-1, 1]) logEnd(rb, sx, sx * (LL / 2 + 0.01), r, z, r, end); }
  for (const sx of [-1, 1]) rb.add(B(sx * W * 0.36 - 0.18, 2 * r, -L / 2, sx * W * 0.36 + 0.18, 2 * r + 0.36, L / 2), wood);
  for (let k = 0; k < 5; k++) { const z = -L / 2 + 0.3 + (k * (L - 0.6)) / 4; rb.add(B(-W * 0.42, 2 * r + 0.36, z - 0.15, W * 0.42, 2 * r + 0.6, z + 0.15), wood); }
  // the tow beam across the front with an iron ring in its middle (where the chain is tied)
  // a short drawbar block in the middle of the front (the rollers show either side of it)
  rb.add(B(-0.9, 2 * r + 0.05, -L / 2 - 0.4, 0.9, 2 * r + 0.4, -L / 2), wood); rb.add(B(-0.25, 2 * r + 0.05, -L / 2 - 0.9, 0.25, 2 * r + 0.3, -L / 2 - 0.4), wood);
  // (no hanging iron ring: under a porch it read as a dark hook; the chain ties to the beam's middle)
  rb.build(g, true); g.userData.top = 2 * r + 0.6; g.userData.ring = V(0, 2 * r + 0.2, -L / 2 - 0.88); return noInk(g); };

// ---- the steam crawler: two crawler tracks, a black boiler along its length, the stack at the front, a canopy over the
// driver's stand at the back; local +z back, -z front (it travels toward -z); the drawbar ring at the back ----
export const crawler = () => { const g = new THREE.Group(), rb = new Batch(), blk = M("hbBoiler", "#26262a"), iron = M("hbIronC", "#4a4a50"), red = M("hbRedC", "#8e2a22"), wood = M("hbCanopy", "#5a4a3a");
  const tread = lam("hbTreadM", () => ({ map: rep(treadTex(), 1, 3), color: "#ffffff" }));
  for (const sx of [-1, 1]) { const x = sx * 1.25; rb.add(B(x - 0.4, 0.06, -2.3, x + 0.4, 0.9, 2.3, 0), tread);
    for (const z of [-2.3, 2.3]) { const c = new THREE.CylinderGeometry(0.42, 0.42, 0.8, 16); c.rotateZ(Math.PI / 2); c.translate(x, 0.48, z); rb.add(c, tread); }
    for (const z of [-1.4, -0.45, 0.45, 1.4]) { const c = new THREE.CylinderGeometry(0.24, 0.24, 0.84, 12); c.rotateZ(Math.PI / 2); c.translate(x, 0.48, z); rb.add(c, red); } }
  rb.add(B(-1.6, 0.95, -2.4, 1.6, 1.25, 2.6), red);
  { const c = new THREE.CylinderGeometry(0.75, 0.75, 3.6, 20); c.rotateX(Math.PI / 2); c.translate(0, 2.0, -0.3); rb.add(c, blk);
    const fr = new THREE.CircleGeometry(0.75, 20); fr.rotateY(Math.PI); fr.translate(0, 2.0, -2.11); rb.add(fr, iron);
    // the smokebox front: a riveted brass ring, a grey door with two hinge straps and a handle, a number plate
    rb.add(new THREE.TorusGeometry(0.72, 0.06, 8, 28).translate(0, 2.0, -2.13), M("hbBrass", "#c8a040"));
    { const d = new THREE.CircleGeometry(0.56, 24); d.rotateY(Math.PI); d.translate(0, 2.0, -2.15); rb.add(d, M("hbSmokeD", "#6a6a72")); }
    for (const y of [1.78, 2.22]) rb.add(B(-0.5, y - 0.04, -2.19, 0.3, y + 0.04, -2.15), M("hbHinge", "#2a2a2e"));
    rb.add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10).rotateX(Math.PI / 2).translate(0, 2.0, -2.2), M("hbBrass", "#c8a040"));
    rb.add(B(-0.22, 2.55, -2.17, 0.22, 2.68, -2.14), M("hbBrass", "#c8a040"));
    // a headlamp on top of the smokebox
    rb.add(B(-0.16, 2.75, -2.05, 0.16, 3.0, -1.8), M("hbIronC", "#4a4a50")); { const l = new THREE.CircleGeometry(0.1, 14); l.rotateY(Math.PI); l.translate(0, 2.875, -2.06); rb.add(l, new THREE.MeshBasicMaterial({ color: "#fff2c0" })); }
    for (const z of [-1.6, -0.3, 1.0]) { const b = new THREE.TorusGeometry(0.76, 0.04, 6, 24); b.translate(0, 2.0, z); rb.add(b, M("hbBrass", "#c8a040")); } }
  { const s = new THREE.CylinderGeometry(0.22, 0.26, 2.3, 14); s.translate(0, 3.6, -1.7); rb.add(s, blk); rb.add(new THREE.CylinderGeometry(0.32, 0.22, 0.3, 14).translate(0, 4.8, -1.7), blk); }
  // the driver's stand at the back: a floor, a firebox, four posts and a canopy roof
  rb.add(B(-1.4, 1.25, 1.5, 1.4, 1.35, 2.6), M("hbStand", "#6a5a48"));
  rb.add(B(-0.7, 1.3, 1.3, 0.7, 2.6, 1.7), blk);
  for (const [x, z] of [[-1.35, 1.55], [1.35, 1.55], [-1.35, 2.55], [1.35, 2.55]]) rb.add(B(x - 0.06, 1.3, z - 0.06, x + 0.06, 3.7, z + 0.06), iron);
  rb.add(B(-1.6, 3.7, 1.2, 1.6, 3.85, 2.85), wood);
  // the steering wheel on its column
  rb.add(new THREE.TorusGeometry(0.28, 0.035, 6, 20).rotateX(-1.1).translate(0.7, 2.55, 1.85), iron); rb.add(B(0.68, 1.35, 1.95, 0.72, 2.5, 1.99), iron);
  // the drawbar and its ring at the back
  rb.add(B(-0.12, 0.75, 2.6, 0.12, 0.9, 3.2), iron); rb.add(new THREE.TorusGeometry(0.12, 0.03, 6, 14).rotateX(Math.PI / 2).translate(0, 0.82, 3.3), iron);
  rb.build(g, true); g.userData.ring = V(0, 0.82, 3.35); g.userData.driver = V(-0.2, 1.35, 2.1);
  // the cab's back wall (switched on per shot, St3.cab): a red boarded panel between the rear posts under the canopy, with a
  // brass rail along its top, so a driver seen from the front stands against his own machine and not the house behind it
  { const cb = new THREE.Group(); cb.name = "cabBack"; const cr = new Batch();
    cr.add(B(-1.38, 1.35, 2.47, 1.38, 3.7, 2.55), red);
    for (const y of [1.95, 2.55, 3.15]) cr.add(B(-1.38, y - 0.02, 2.44, 1.38, y + 0.02, 2.47), M("hbRedC2", "#6e1e18"));
    cr.add(B(-1.38, 3.55, 2.42, 1.38, 3.62, 2.47), M("hbBrass", "#c8a040"));
    cr.build(cb, true); cb.visible = false; g.add(cb); }
  return noInk(g); };

/** a wheel with all its spokes, its axis along x, at (x, r, z) */
const ironWheel = (rb: Batch, x: number, z: number, r: number, w: number, iron: THREE.Material, n = 12) => {
  const rim = new THREE.CylinderGeometry(r, r, w, 28, 1, true); rim.rotateZ(Math.PI / 2); rim.translate(x, r, z); rb.add(rim, iron);
  const hub = new THREE.CylinderGeometry(0.1, 0.1, w * 0.9, 10); hub.rotateZ(Math.PI / 2); hub.translate(x, r, z); rb.add(hub, iron);
  for (let k = 0; k < n; k++) { const s = new THREE.BoxGeometry(0.04, r - 0.06, 0.05); s.translate(0, (r - 0.06) / 2, 0); s.rotateX((k / n) * Math.PI * 2); s.translate(x, r, z); rb.add(s, iron); }
  // cleats on the rim
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, c = new THREE.BoxGeometry(w, 0.06, 0.08); c.rotateX(a); c.translate(x, r + Math.cos(a) * (r + 0.02), z + Math.sin(a) * (r + 0.02)); rb.add(c, iron); }
};
// ---- the farm tractor (a small 1910s machine): grey engine hood, radiator in front, iron wheels with spokes and cleats, a
// pan seat and steering wheel at the back; forward -z; drawbar ring at the back ----
export const tractor = () => { const g = new THREE.Group(), rb = new Batch(), grey = M("hbTracG", "#6a6e74"), iron = M("hbTracI", "#3a3a3e"), dark = M("hbTracD", "#2a2a2e");
  rb.add(B(-0.42, 0.55, -1.5, 0.42, 1.25, 0.3), grey); rb.add(B(-0.48, 0.5, -1.7, 0.48, 1.4, -1.5), dark);
  { const gr = new THREE.PlaneGeometry(0.7, 0.7); gr.rotateY(Math.PI); gr.translate(0, 0.95, -1.71); rb.add(gr, M("hbGrille", "#8a8e94")); }
  rb.add(B(-0.3, 0.5, 0.3, 0.3, 0.95, 0.9), grey);
  ironWheel(rb, -0.95, 0.6, 0.65, 0.32, iron); ironWheel(rb, 0.95, 0.6, 0.65, 0.32, iron);
  ironWheel(rb, -0.6, -1.25, 0.38, 0.14, iron, 8); ironWheel(rb, 0.6, -1.25, 0.38, 0.14, iron, 8);
  { const ax = new THREE.CylinderGeometry(0.05, 0.05, 1.9, 8); ax.rotateZ(Math.PI / 2); ax.translate(0, 0.65, 0.6); rb.add(ax, iron); const af = ax.clone(); af.translate(0, -0.27, -1.85); rb.add(af, iron); }
  rb.add(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 8).translate(0, 1.6, -1.2), dark);
  rb.add(B(-0.22, 1.2, 0.85, 0.22, 1.27, 1.25), iron); rb.add(B(-0.03, 0.8, 0.95, 0.03, 1.2, 1.05), iron);
  rb.add(new THREE.TorusGeometry(0.2, 0.025, 6, 18).rotateX(-1.0).translate(0, 1.45, 0.45), iron); rb.add(B(-0.02, 1.2, 0.1, 0.02, 1.45, 0.48), iron);
  rb.add(B(-0.06, 0.45, 0.9, 0.06, 0.55, 1.5), iron); rb.add(new THREE.TorusGeometry(0.1, 0.025, 6, 14).rotateX(Math.PI / 2).translate(0, 0.5, 1.6), iron);
  rb.build(g, true); g.userData.ring = V(0, 0.5, 1.65); g.userData.driver = V(0, 1.27, 1.05); return noInk(g); };

// ---- the steam shovel on its tracks in the pit: a house with a stack, the boom forward (-z), the dipper on its stick ----
export const shovel = () => { const g = new THREE.Group(), rb = new Batch(), body = M("hbShovB", "#2e3a3a"), roofM = M("hbShovR", "#4a3a30"), iron = M("hbShovI", "#3a3a3e");
  for (const sx of [-1, 1]) rb.add(B(sx * 1.8 - 0.55, 0, -3, sx * 1.8 + 0.55, 1.0, 3), M("hbShovT", "#2a2826"));
  rb.add(B(-2.0, 1.0, -2.5, 2.0, 1.5, 3.0), iron);
  rb.add(B(-1.9, 1.5, -1.8, 1.9, 4.6, 3.6), body); rb.add(B(-2.1, 4.6, -2.0, 2.1, 4.9, 3.8), roofM);
  for (const sx of [-1, 1]) { const wg = new THREE.PlaneGeometry(0.9, 0.8); wg.rotateY(sx * Math.PI / 2); wg.translate(sx * 1.91, 3.6, -0.6); rb.add(wg, M("hbShovW", "#8aa0b0")); }
  rb.add(new THREE.CylinderGeometry(0.22, 0.25, 2.0, 12).translate(0.6, 5.8, 2.6), M("hbShovS", "#1e1e22"));
  // the boom: a long tapered beam up and forward, the dipper stick down to the bucket
  const boomA = V(0, 2.4, -1.9), boomB = V(0, 9.5, -8.5), d = boomB.clone().sub(boomA), bm = new THREE.BoxGeometry(0.55, d.length(), 0.5);
  bm.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); bm.translate((boomA.x + boomB.x) / 2, (boomA.y + boomB.y) / 2, (boomA.z + boomB.z) / 2); rb.add(bm, iron);
  const st0 = V(0, 4.8, -4.6), st1 = V(0, 1.8, -8.8), ds = st1.clone().sub(st0), sb = new THREE.BoxGeometry(0.32, ds.length(), 0.32);
  sb.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), ds.clone().normalize())); sb.translate((st0.x + st1.x) / 2, (st0.y + st1.y) / 2, (st0.z + st1.z) / 2); rb.add(sb, iron);
  rb.add(B(-0.9, 0.4, -9.8, 0.9, 2.0, -8.3), M("hbDipper", "#4a4440"));
  // the hoist cable from the boom's tip to the dipper
  { const a = boomB, b = V(0, 2.0, -9.05), dc = b.clone().sub(a), c = new THREE.CylinderGeometry(0.04, 0.04, dc.length(), 6); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dc.clone().normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); rb.add(c, iron); }
  rb.build(g, true); return noInk(g); };
/** an ore car on its rails: a rust-red steel hopper heaped with ore, four wheels */
const oreCar = (rb: Batch, x: number, y: number, z: number) => {
  rb.add(B(x - 1.2, y + 0.75, z - 3.2, x + 1.2, y + 2.4, z + 3.2), M("hbOreCar", "#6a2e22"));
  rb.add(new THREE.SphereGeometry(1, 12, 8).scale(1.1, 0.4, 2.9).translate(x, y + 2.4, z), M("hbOre", "#8a3e28"));
  for (const sx of [-1, 1]) for (const sz of [-2.2, 2.2]) { const w = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 14); w.rotateZ(Math.PI / 2); w.translate(x + sx * 0.75, y + 0.4, z + sz); rb.add(w, M("hbWheelI", "#2a2a2e")); }
};
const rails = (rb: Batch, x: number, y: number, z0: number, z1: number) => {
  for (const sx of [-0.72, 0.72]) rb.add(B(x + sx - 0.05, y + 0.12, z0, x + sx + 0.05, y + 0.22, z1), M("hbRail", "#5a5a60"));
  for (let z = z0; z < z1; z += 0.8) rb.add(B(x - 1.1, y, z, x + 1.1, y + 0.12, z + 0.25), M("hbTie", "#4a3a2a"));
};

// =====================================================================================================================
const townRoads = `{ float ax = abs(p.x - ${SET.town[0].toFixed(1)});
      road = max(road, 1.0 - smoothstep(5.5, 7.5, ax + 1.2 * (hbN(p * 0.3) - 0.5)));
      float zz = mod(p.y + 20.0, 40.0) - 20.0;
      road = max(road, (1.0 - smoothstep(5.0, 7.0, abs(zz) + 1.2 * (hbN(p * 0.3 + 9.0) - 0.5))) * step(p.y, 68.0)); }`;

export type TownSet = { group: THREE.Group; north: THREE.Group; south: THREE.Group; pitStuff: THREE.Group };
/** old North Hibbing: houses on lots along the main street (x 0) and the cross streets (z = 0, 40, -40 ...); the pit round it */
export function buildTown(): TownSet {
  const G = new THREE.Group(), ox = SET.town[0], north = new THREE.Group(), south = new THREE.Group(), pitStuff = new THREE.Group(); G.add(north, south, pitStuff);
  skyCyl(G, "old", "#6a8eb8", ox, 0, 1400, 700, -200);
  G.add(sheet(ox, -560, 560, -520, 520, 1.25, (x, z) => pitY(TOWN_P, x, z), groundMat("hbTownG", { grass: "#7e8a50", dirt: "#9a7e5c", roads: townRoads, pit: true, bosses: true })));
  talus(G, TOWN_P, ox, 3500, -330, 330, -120, 330, (x, z) => !(x > -34 && x < 26 && z > 72 && z < 104)); // (none at the foot of the wall the save shot looks at: a boulder there was cut by the bottom edge)
  // houses: rows along the main street both sides, and along the cross streets; north of z 10 is the "north end"
  const rb = new Batch(), rs = new Batch();
  let k = 0;
  for (let z = -100; z <= 56; z += 13) for (const sx of [-1, 1]) {
    if (Math.abs(((z + 20) % 40 + 40) % 40 - 20) < 9) continue; // the cross streets
    for (const col of [1, 2, 3]) { const x = sx * (12.5 + (col - 1) * 15 + (rr(k) - 0.5) * 1.5); if (Math.abs(x) > TOWN_P.hx - 8) continue;
      const s = col === 1 ? HOUSES[[0, 1, 3, 4][Math.floor(rr(k + 101) * 4)]] : HOUSES[Math.floor(rr(k + 57) * 6)], m = new THREE.Matrix4().makeRotationY(sx > 0 ? Math.PI / 2 : -Math.PI / 2).setPosition(ox + x, 0, z);
      // houses face the main street (or turn to it) at the first column; further out they face south
      if (col > 1) m.makeRotationY(0).setPosition(ox + x, 0, z);
      addHouse(z > 8 ? rb : rs, G, m, s); k++; } }
  rb.build(north, true); rs.build(south, true); noInk(north); noInk(south);
  // fences of pickets between some lots, posts in the ground
  // in the pit: a steam shovel on a bench, a train of ore cars on rails along the next bench
  { const pb = new Batch(); const y1 = -BENCHY(2), y2 = -BENCHY(3);
    rails(pb, ox - TOWN_P.hx - 39.5, y2, -40, 60); for (const z of [-28, -20, -12, -4]) oreCar(pb, ox - TOWN_P.hx - 39.5, y2, z);
    pb.build(pitStuff, true);
    const sv = shovel(); sv.position.set(ox - TOWN_P.hx - 28, y1, 20); sv.rotation.y = -Math.PI / 2; pitStuff.add(sv); noInk(pitStuff); }
  // pines far off beyond the pit's far rim and south of town
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 260; i++) { const a = rr(i + 3) * Math.PI * 2, d = 430 + rr(i + 7) * 200, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -150 && Math.abs(x) < 40) continue; spots.push([ox + x, pitY(TOWN_P, x, z), z, 0.9 + rr(i) * 0.6]); }
    for (let i = 0; i < 80; i++) { const x = (rr(i + 40) - 0.5) * 260, z = -170 - rr(i + 50) * 200; if (Math.abs(x) < 14) continue; spots.push([ox + x, 0, z, 0.8 + rr(i + 2) * 0.5]); }
    pines(G, spots, "T"); }
  noInk(G); return { group: G, north, south, pitStuff };
}
const BENCHY = (k: number) => k * BENCH.h;

export type RoadSet = { group: THREE.Group };
/** the road south: a dirt road along z (x 0) through fields, a rail fence along one side, a pine belt, telegraph poles */
export function buildRoad(): RoadSet {
  const G = new THREE.Group(), ox = SET.road[0], rb = new Batch();
  skyCyl(G, "old", "#6a8eb8", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -500, 500, -500, 500, 4, (x, z) => 0.6 * Math.sin(x * 0.012) * Math.sin(z * 0.01) * Math.min(1, Math.abs(x) / 40), groundMat("hbRoadG", { grass: "#86904e", dirt: "#9e8462",
    roads: `{ float ax = abs(p.x - ${ox.toFixed(1)}); road = 1.0 - smoothstep(3.8, 5.6, ax + 0.9 * (hbN(p * 0.4) - 0.5));
      // wheel ruts and hoof-trodden middle: darker worn strips along the road (they run toward the distance)
      float rut = (1.0 - smoothstep(0.15, 0.45, abs(ax - 1.7 + 0.15 * sin(p.y * 0.05)))) * 0.22 + (1.0 - smoothstep(0.2, 0.9, ax)) * 0.08;
      hbRut = rut * road * (0.7 + 0.6 * hbN(p * vec2(0.6, 0.08))); }` })));
  // telegraph poles along the road's west side, every 35 m, their crossarms
  for (let z = -480; z < 480; z += 35) { rb.add(B(ox + 9 - 0.12, 0, z - 0.12, ox + 9 + 0.12, 8.5, z + 0.12), M("hbPole", "#5a4632")); rb.add(B(ox + 9 - 1.1, 7.8, z - 0.08, ox + 9 + 1.1, 7.98, z + 0.08), M("hbPole", "#5a4632")); }
  // a split-rail fence along the east side
  for (let z = -480; z < 480; z += 3) { rb.add(B(ox - 8.6, 0, z - 0.07, ox - 8.45, 1.3, z + 0.07), M("hbFence", "#7a6a52")); for (const y of [0.55, 1.05]) rb.add(B(ox - 8.6, y, z, ox - 8.5, y + 0.09, z + 3), M("hbFence", "#7a6a52")); }
  rb.build(G, true);
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 360; i++) { const sx = rr(i) < 0.5 ? -1 : 1, x = sx * (60 + rr(i + 5) * 260), z = -480 + rr(i + 9) * 960; spots.push([ox + x, 0, z, 0.8 + rr(i + 3) * 0.6]); }
    pines(G, spots, "R"); }
  noInk(G); return { group: G };
}

export type SouthSet = { group: THREE.Group; sign: THREE.Mesh };
/** the new downtown: a paved street along x, sidewalks, brick blocks of two and three storeys either side of the hotel */
export function buildSouth(): SouthSet {
  const G = new THREE.Group(), ox = SET.south[0], rb = new Batch(), z = DT.z;
  skyCyl(G, "old", "#6a8eb8", ox, 0, 900, 500, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, groundMat("hbSouthG", { grass: "#86904e", dirt: "#7a7672",
    roads: `{ road = (1.0 - smoothstep(${(z - 4.2).toFixed(1)}, ${(z - 3.9).toFixed(1)}, p.y)) * smoothstep(-14.2, -13.9, p.y); }` })));
  // sidewalk and kerb
  rb.add(B(ox - 300, 0, z - 4, ox + 300, 0.15, z), M("hbWalkS", "#b8b2a6"));
  const hw = DT.hotelW, hh = DT.hotelH;
  rb.add(B(ox - hw / 2, 0, z, ox + hw / 2, hh, z + DT.hotelD), M("hbHotelB", "#8e4430"));
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), lam("hbHotelF", () => ({ map: hotelTex(hw, hh) }))); f.rotation.y = Math.PI; f.position.set(ox, hh / 2, z - 0.02); G.add(f); }
  rb.add(B(ox - hw / 2 - 0.4, hh, z - 0.6, ox + hw / 2 + 0.4, hh + 0.9, z + DT.hotelD), M("hbCornH", "#dccfb4"));
  // the entrance canopy (round 5): a marquee hung off the wall with NO posts (seen end-on down the street a lone post read as a
  // gallows, and from the front a post stood on a man's head): a dark roof, a deep cream fascia with a gold trim line on its
  // front and both ends; its back edge sits on the wall (round 6: the iron knee-brackets under its ends were dropped: square-on
  // they read as thin rods dangling over the windows, end-on as two black wires under the box)
  rb.add(B(ox - 3.2, 4.0, z - 2.7, ox + 3.2, 4.2, z), M("hbCanopyH", "#3a2a22"));
  { const fas = M("hbCanFas", "#e8dcbc"), gold = M("hbCanGold", "#b08a3a");
    rb.add(B(ox - 3.2, 3.5, z - 2.72, ox + 3.2, 4.0, z - 2.6), fas); rb.add(B(ox - 3.22, 3.56, z - 2.75, ox + 3.22, 3.64, z - 2.7), gold);
    for (const sx of [-1, 1]) { rb.add(B(ox + sx * 3.2 - 0.06, 3.5, z - 2.72, ox + sx * 3.2 + 0.06, 4.0, z - 0.02), fas);
      rb.add(B(ox + sx * 3.2 - 0.07, 3.56, z - 2.72, ox + sx * 3.2 + 0.07, 3.64, z - 0.02), gold); }
  }
  // HOTEL on a board over the canopy
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 9 * 320 / 1536), lam("hbHotelSign", () => ({ map: boardTex("HOTEL", "#f2e6c4", "#5a1e18"), emissive: new THREE.Color("#3a3020") })));
  sign.rotation.y = Math.PI; sign.position.set(ox, 5.6, z - 0.06); G.add(sign);
  // the blocks either side
  const blocks: [number, number, number, string][] = [[-110, -70, 11, "#9a5a42"], [-70, -40, 13, "#7a4636"], [-40, -hw / 2 - 2, 10, "#a0644a"], [hw / 2 + 2, 42, 12, "#8a5040"], [42, 74, 10, "#9c6248"], [74, 110, 13, "#7e4838"]];
  for (const [x0, x1, h, col] of blocks) { rb.add(B(ox + x0, 0, z + 0.4, ox + x1, h, z + 16), M("hbBk" + col, col));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h), lam("hbBkF" + col + x0, () => ({ map: rowFrontTex("hb" + col + x0, x1 - x0, h, col, true) }))); f.rotation.y = Math.PI; f.position.set(ox + (x0 + x1) / 2, h / 2, z + 0.38); G.add(f);
    rb.add(B(ox + x0 - 0.2, h, z + 0.1, ox + x1 + 0.2, h + 0.5, z + 16), M("hbCornB", "#d8ccb4")); }
  // the near side of the street: a low row of shops far to the sides only (the cameras look across the street at the hotel)
  // and across the square, far off: a row of brick blocks facing the hotel (the far side of the street, seen down its length)
  { const zf = -14; const far: [number, number, number, string][] = [[-150, -112, 10, "#8a5040"], [-112, -80, 12, "#9c6248"], [-80, -52, 9, "#7e4838"], [-52, -18, 11, "#a0644a"], [-18, 20, 13, "#8e4430"], [20, 52, 10, "#9a6a50"], [52, 84, 11, "#9a5a42"], [84, 120, 10, "#7a4636"]];
    for (const [x0, x1, h, col] of far) { rb.add(B(ox + x0, 0, zf - 16, ox + x1, h, zf - 0.4), M("hbBk" + col, col));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h), lam("hbBkG" + col + x0, () => ({ map: rowFrontTex("hbg" + col + x0, x1 - x0, h, col, true) }))); f.position.set(ox + (x0 + x1) / 2, h / 2, zf - 0.38); G.add(f);
      rb.add(B(ox + x0 - 0.2, h, zf - 16, ox + x1 + 0.2, h + 0.5, zf - 0.1), M("hbCornB", "#d8ccb4")); }
    rb.add(B(ox - 300, 0, zf - 4, ox + 300, 0.15, zf), M("hbWalkS", "#b8b2a6")); }
  for (const lx of [-60, 60, -95, 95]) { rb.add(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10).translate(ox + lx, 2.1, z - 3.6), M("hbLampP", "#2a2a2e")); rb.add(new THREE.SphereGeometry(0.26, 12, 8).translate(ox + lx, 4.35, z - 3.6), M("hbLampG", "#f2ecd8")); }
  rb.build(G, true);
  pines(G, Array.from({ length: 120 }, (_, i) => [ox + (rr(i) - 0.5) * 700, 0, 120 + rr(i + 3) * 250, 0.9 + rr(i + 1) * 0.5] as [number, number, number, number]), "S");
  noInk(G); return { group: G, sign };
}

/** a giant haul truck: a long chassis, a dump body sloping up to a canopy over the cab, the cab on the deck at the front left,
 *  a dark radiator grille, two front and four rear tyres with grey hubs; front toward -z, origin on the ground */
export const haulTruck = () => { const g = new THREE.Group(), rb = new Batch(), yel = M("hbHaul", "#e0b02a"), yel2 = M("hbHaulBox", "#c8961e"), dark = M("hbHaulD", "#2a2a2e"), tyre = M("hbTyre", "#262628"), hub = M("hbHub", "#9a9a9a"), glass = M("hbHaulG", "#3a4a5a");
  rb.add(B(-1.6, 1.4, -4.6, 1.6, 2.2, 4.2), dark);
  // the dump body: floor rising from the back, high sides, the canopy reaching forward over the cab
  rb.add(B(-2.5, 2.4, -1.4, 2.5, 2.7, 4.6), yel2);
  for (const sx of [-1, 1]) rb.add(B(sx * 2.5 - 0.15, 2.4, -1.4, sx * 2.5 + 0.15, 4.6, 4.6), yel);
  rb.add(B(-2.5, 2.4, -1.6, 2.5, 4.9, -1.3), yel); rb.add(B(-2.6, 4.7, -5.2, 2.6, 4.95, -1.3), yel);
  for (const z of [0.4, 2.0, 3.6]) for (const sx of [-1, 1]) rb.add(B(sx * 2.66 - 0.1, 2.5, z - 0.12, sx * 2.66 + 0.1, 4.5, z + 0.12), yel2);
  // the heap of ore in the body
  rb.add(new THREE.SphereGeometry(1, 14, 8).scale(2.2, 0.9, 2.8).translate(0, 4.4, 1.6), M("hbHaulOre", "#8a4a32"));
  // the cab (front left) and the engine housing with the grille (front middle)
  rb.add(B(0.4, 2.2, -4.4, 2.3, 4.3, -2.4), yel); rb.add(B(0.45, 3.3, -4.45, 2.25, 4.1, -4.4), glass); rb.add(B(2.3, 3.3, -4.2, 2.35, 4.1, -2.7), glass);
  rb.add(B(-1.3, 1.6, -5.1, 0.3, 3.6, -3.2), yel); rb.add(B(-1.15, 1.8, -5.15, 0.15, 3.4, -5.1), dark);
  for (let k = 0; k < 6; k++) rb.add(B(-1.1, 1.95 + k * 0.24, -5.17, 0.1, 2.02 + k * 0.24, -5.14), M("hbGrilleB", "#6a6a6e"));
  rb.add(B(-2.4, 2.2, -5.0, 2.4, 2.4, -4.4), yel2);
  // the tyres: round, treaded edge, a grey hub (no flat discs)
  const T = (x: number, z: number) => { const c = new THREE.CylinderGeometry(1.5, 1.5, 1.1, 28); c.rotateZ(Math.PI / 2); c.translate(x, 1.5, z); rb.add(c, tyre);
    const h = new THREE.CylinderGeometry(0.7, 0.7, 1.14, 20); h.rotateZ(Math.PI / 2); h.translate(x, 1.5, z); rb.add(h, hub);
    const h2 = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 12); h2.rotateZ(Math.PI / 2); h2.translate(x, 1.5, z); rb.add(h2, dark); };
  for (const sx of [-1, 1]) { T(sx * 2.0, -3.6); T(sx * 1.9, 2.4); T(sx * 3.05, 2.4); }
  // a ladder up to the cab
  for (const y of [0.6, 1.1, 1.6, 2.1]) rb.add(B(1.4, y, -4.7, 2.2, y + 0.06, -4.6), dark);
  rb.build(g, true); return noInk(g); };
/** old North Hibbing's lots today: the stone foundation of a house (walls of rough stone blocks in courses, broken to
 *  different heights, a cellar of dirt, rubble and weeds inside, stone steps up from the walk, a lilac bush), built in world
 *  space and cut off where the pit has taken the ground (`solid` says where the ground is still the old level) */
const oldLot = (rb: Batch, i: number, cx: number, cz: number, face: 1 | -1, solid: (x: number, z: number) => boolean, ox: number) => {
  const stones = ["#80766a", "#6e665c", "#8c8070", "#766a5c"].map((c, k) => lam("hbOldSt" + k, () => ({ color: c })));
  const dirt = M("hbCellar", "#6a5644"), weed = lam("hbWeed", () => ({ color: "#4e6a32" })), lilac = lam("hbLilac", () => ({ color: "#3e5e2e" })), bloom = M("hbBloom", "#9a7ab8");
  const w = 7.2 + (i % 3) * 0.6, d = 8.0, t = 0.5, bl = 0.7;
  // the walls run round the rectangle; each is laid block by block (one course high, each block its own height: broken tops)
  const wall = (x0: number, z0: number, x1: number, z1: number, k0: number) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / bl));
    for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n, xa = x0 + (x1 - x0) * u0, za = z0 + (z1 - z0) * u0, xb = x0 + (x1 - x0) * u1, zb = z0 + (z1 - z0) * u1;
      if (!solid((xa + xb) / 2, (za + zb) / 2) || !solid(xa, za) || !solid(xb, zb)) continue;
      // the top wanders (a slow rise and fall, a little jitter), slumped low in a few places where stones have fallen out
      const r = rr(i * 97 + k0 * 13 + k), hgt = (r < 0.1 ? 0.45 : 0.8 + 0.28 * Math.sin(k * 0.55 + i * 1.7 + k0 * 2.3)) + rr(i * 31 + k0 * 7 + k * 3) * 0.12;
      const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      rb.add(along ? B(ox + xa, 0, za - t / 2, ox + xb - 0.04, hgt, za + t / 2) : B(ox + xa - t / 2, 0, za, ox + xa + t / 2, hgt, zb - 0.04), stones[Math.floor(rr(i * 5 + k0 * 3 + k * 11) * 4)]);
      // a second, offset course on the taller blocks (the joints between courses show)
      if (hgt > 0.98) rb.add(along ? B(ox + xa + 0.2, hgt, za - t / 2 + 0.04, ox + xb - 0.25, hgt + 0.22, za + t / 2 - 0.04) : B(ox + xa - t / 2 + 0.04, hgt, za + 0.2, ox + xa + t / 2 - 0.04, hgt + 0.22, zb - 0.25), stones[Math.floor(rr(i * 9 + k0 * 5 + k * 7) * 4)]); } };
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  wall(x0, z0, x1, z0, 1); wall(x0, z1, x1, z1, 2); wall(x0, z0 + t / 2, x0, z1 - t / 2, 3); wall(x1, z0 + t / 2, x1, z1 - t / 2, 4);
  // the cellar: dirt, a few fallen stones and weeds (never a flat lawn)
  for (let gx = x0 + t; gx < x1 - t - 0.01; gx += 1) for (let gz = z0 + t; gz < z1 - t - 0.01; gz += 1) { const ex = Math.min(gx + 1, x1 - t), ez = Math.min(gz + 1, z1 - t);
    if (solid(gx, gz) && solid(ex, ez) && solid(gx, ez) && solid(ex, gz)) rb.add(B(ox + gx, 0, gz, ox + ex, 0.1, ez), dirt); }
  for (let k = 0; k < 7; k++) { const x = x0 + 1 + rr(i * 3 + k) * (w - 2), z = z0 + 1 + rr(i * 7 + k * 2) * (d - 2); if (!solid(x, z)) continue;
    const r = 0.25 + rr(i + k * 5) * 0.35; rb.add(new THREE.SphereGeometry(1, 7, 5).scale(r * 1.3, r * 0.7, r).translate(ox + x, 0.1 + r * 0.3, z), k % 3 ? stones[k % 4] : weed); }
  // stone steps up from the walk to where the front door stood (the street side: -x for face 1, +x for face -1)
  const fx = face > 0 ? x0 : x1;
  if (solid(fx, cz)) for (let k = 0; k < 3; k++) { const o = (3 - k) * 0.4; rb.add(B(ox + fx - face * o, 0, cz - 0.8, ox + fx - face * (o - 0.42), 0.22 + k * 0.22, cz + 0.8), stones[(k + i) % 4]); }
  // a lilac grown up at the back corner of the lot
  const lx = face > 0 ? x1 + 1.2 : x0 - 1.2, lz = z0 + (i % 2 ? 1.5 : d - 1.5);
  if (solid(lx, lz)) for (let k = 0; k < 4; k++) { const r = 0.9 + rr(i * 11 + k) * 0.5, a = k * 1.6 + i;
    rb.add(new THREE.SphereGeometry(r, 10, 8).translate(ox + lx + Math.cos(a) * 0.7, r * 0.85, lz + Math.sin(a) * 0.7), lilac);
    if (k % 2 === 0) rb.add(new THREE.SphereGeometry(0.3, 8, 6).translate(ox + lx + Math.cos(a) * 0.9, r * 1.5, lz + Math.sin(a) * 0.9), bloom); } };
/** mineView: the pad, its railing and the rubble along the lip below it; talus: the loose boulders on the benches */
export type TodaySet = { group: THREE.Group; mineView: THREE.Group; talus: THREE.Group[] };
/** today: the Hull-Rust pit where north Hibbing stood (the plateau shrunk to a tongue), the Mine View's railing at its tip */
export function buildToday(): TodaySet {
  const G = new THREE.Group(), ox = SET.today[0], rb = new Batch();
  skyCyl(G, "today", "#4a86c8", ox, 0, 1400, 700, -200);
  const P: Plateau = TODAY_P;
  const todayG = groundMat("hbTodayG", { grass: "#7a8a4e", dirt: "#a08870", roads: `{ road = (1.0 - smoothstep(3.0, 4.5, abs(p.x - ${ox.toFixed(1)}))) * step(p.y, ${(VIEW.z - 6).toFixed(1)}); }`, pit: true, bosses: true, bossFar: 50 }); // (round 5 g04: rounded rock bosses near by, plain streaky rock further off, never block courses: those read as brickwork or a mesh in hullrust and end)
  // under the Mine View the rim and the benches it looks down on are drawn from a fine patch (0.5 m cells): the big sheet's 2 m
  // cells made the bench edges seen just past the railing rows of flat triangular facets. The big sheet sinks 3 m inside the patch (from 2 m in) so
  // only the patch shows there; at the patch's edges the two meet at the same height
  const NP = { x0: -40, x1: 70, z0: -152, z1: -50 }, sink = (x: number, z: number) => 3 * Math.max(0, Math.min(1, Math.min(x - NP.x0, NP.x1 - x, z - NP.z0, NP.z1 - z) / 2));
  G.add(sheet(ox, -600, 600, -560, 560, 2, (x, z) => pitY(P, x, z) - sink(x, z), todayG));
  G.add(sheet(ox, NP.x0, NP.x1, NP.z0, NP.z1, 0.5, (x, z) => pitY(P, x, z), todayG));
  const tal = talus(G, P, ox, 4000, -330, 330, -230, 330);
  // the Mine View: a paved pad (its own group: hullrust hides it, a pad cut by the frame edge read as a floor tile patch)
  const mv = new Batch(), mineView = new THREE.Group(); G.add(mineView);
  // the Mine View: a paved pad, a steel railing along the rim (posts, two rails), a bench
  mv.add(B(ox - 14, 0, VIEW.z - 8, ox + 14, 0.08, VIEW.z + 1.6), M("hbPad", "#8a857c"));
  // the pad's paving joints, every 1.6 m both ways
  for (let x = -12.8; x < 14; x += 1.6) mv.add(B(ox + x - 0.02, 0.08, VIEW.z - 8, ox + x + 0.02, 0.085, VIEW.z + 1.6), M("hbPadJ", "#6e6a62"));
  for (let z = VIEW.z - 6.4; z < VIEW.z + 1.6; z += 1.6) mv.add(B(ox - 14, 0.08, z - 0.02, ox + 14, 0.085, z + 0.02), M("hbPadJ", "#6e6a62"));
  const rail = M("hbRailG", "#2e4a3a");
  for (let x = -13.5; x <= 13.6; x += 1.5) mv.add(B(ox + x - 0.04, 0, VIEW.z + 1.3, ox + x + 0.04, VIEW.railY, VIEW.z + 1.38), rail);
  for (const y of [VIEW.railY - 0.04, 0.55]) mv.add(B(ox - 13.6, y, VIEW.z + 1.28, ox + 13.6, y + 0.06, VIEW.z + 1.4), rail);
  mv.build(mineView, true);
  // haul trucks on the benches and the floor (a dump body with its canopy over the cab, the cab on the deck, a dark grille,
  // huge tyres with grey hubs): the size cue
  // (round 7 g03: the one hullrust sees was on a wall face at (-56, -130) and read as stuck to the slope; now it stands lengthwise
  // in the middle of the first bench's 15 m wide floor west of the street ends, like on a haul road, its footprint near level)
  for (const [x, z, yaw, sc] of [[-60, 40, 0.4, 1], [70, 90, -1.0, 1], [205, -80, 0.3, 1], [200, -30, 2.2, 1], [62, -86, -0.6, 1.1], [-56, -146.5, 0.1, 1]] as [number, number, number, number][]) {
    const g = haulTruck(); g.scale.setScalar(sc); g.position.set(ox + x, pitY(P, x, z) - 0.2, z); g.rotation.y = yaw; G.add(g); }
  // old North Hibbing's streets where they run into the pit: two avenues and a cross street of old paving between kerbs, the
  // walks beside them, the stone foundations of the houses on their lots; the paving, the walks and the foundations run on
  // to the rim and stop, broken off, where the pit has eaten the ground (the rest of the town was there, now the benches)
  { const st = new Batch(), pave = lam("hbOldPave", () => ({ color: "#78746c" })), walk = M("hbOldWalk", "#a29c90"), kerb = M("hbOldKerb", "#bab4a8");
    // the ground sheet is 2 m cells: a piece stands only where its whole cell is still at the old level (nothing hangs in air)
    const c2 = (v: number) => { const a = Math.floor(v / 2) * 2; return [a, a + 2]; };
    const solid = (x: number, z: number) => { for (const a of c2(x)) for (const b of c2(z)) if (pitY(P, a, b) < -0.04) return false; return true; };
    // strips 0.5 m wide along z, each running north until its own ground gives out (a ragged broken end)
    const strip = (xa: number, xb: number, z0: number, y1: number, m: THREE.Material, seed: number) => { for (let x = xa; x < xb - 0.01; x += 0.5) { const xe = Math.min(x + 0.5, xb);
      let z = z0; while (z < -100 && solid(x, z + 0.5) && solid(xe, z + 0.5)) z += 0.5; z -= 0.3 + rr(seed + x * 3.1) * 1.6; if (z > z0) st.add(B(ox + x, 0, z0, ox + xe, y1, z), m); } };
    for (const sx of [-24, 24]) { const z0 = -262;
      strip(sx - 4, sx + 4, z0, 0.06, pave, 11);
      for (const e of [-1, 1]) { strip(sx + e * 4 - 0.15, sx + e * 4 + 0.15, z0, 0.2, kerb, 21 + e); strip(sx + e * 5.6 - 1.4, sx + e * 5.6 + 1.4, z0, 0.1, walk, 31 + e); } }
    st.add(B(ox - 42, 0, -214, ox + 42, 0.06, -206), pave);
    for (const e of [-1, 1]) st.add(B(ox - 42, 0, -210 + e * 4 - 0.15, ox + 42, 0.2, -210 + e * 4 + 0.15), kerb);
    // the lots: on both sides of both avenues, right up to the rim (the last ones cut off by it)
    let i = 0;
    for (const sx of [-24, 24]) for (const e of [-1, 1]) for (let z = -151.5; z > -260; z -= 13) { if (Math.abs(z + 210) < 9) continue; const x = sx + e * 13;
      // (the Mine View's pad is on the lots by the tip; the hullrust shot looks along the east side from over the pit, so the
      // lots it would cut at its left and right edges are left open: grass)
      if (Math.abs(x) > 40 || (Math.abs(x) < 17 && z > -176) || (x === -37 && z < -205) || (x === 37 && z > -200)) continue; if (!solid(x, z - 3.5)) continue;
      oldLot(st, i++, x, z, e > 0 ? 1 : -1, solid, ox); }
    // what went over the edge: below each avenue's broken end, a heap of its paving slabs and foundation stones on the first
    // bench's floor (round 7 g03: the slabs were strewn over 22 m of bench and wall and read as pale chips falling down the
    // face): a low mound of broken rock with the pieces lying on its surface, each tipped to the mound's slope, none in air
    { const stoneM = lam("hbOldSt0", () => ({ color: "#80766a" })), moundM = lam("hbHeapM", () => ({ color: "#5e5048" })), darkSt = lam("hbOldSt1", () => ({ color: "#5a544e" })), mg = boulderGeo(4.1);
      for (const [hx, hz, R, H, n0] of [[-24, -138.5, 4.6, 1.6, 7], [23, -140, 3.6, 1.2, 41]] as [number, number, number, number, number][]) { const gy = pitY(P, hx, hz);
        st.add(mg, moundM, new THREE.Matrix4().compose(new THREE.Vector3(ox + hx, gy - 0.1, hz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, n0, 0)), new THREE.Vector3(R, H, R * 0.85)));
        for (let k = 0; k < 26; k++) { const n = n0 * 13 + k, a = rr(n) * 6.283, rho = Math.sqrt(rr(n + 1)) * R * 0.78, x = hx + Math.cos(a) * rho, z = hz + Math.sin(a) * rho * 0.85;
          const top = H * Math.sqrt(Math.max(0, 1 - (rho / R) ** 2)), slope = Math.atan2(H * (rho / R), R * Math.max(0.2, Math.sqrt(Math.max(0.04, 1 - (rho / R) ** 2))));
          const slab = k % 3 !== 2, w2 = slab ? 1.6 + rr(n + 2) * 1.2 : 0.9 + rr(n + 2) * 0.5, d2 = slab ? 1.1 + rr(n + 3) * 0.9 : 0.7, h2 = slab ? 0.25 : 0.6;
          const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), -slope * 0.8 + (rr(n + 5) - 0.5) * 0.5).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rr(n + 4) * 6.28, 0)));
          st.add(new THREE.BoxGeometry(1, 1, 1), slab ? (k % 4 === 1 ? darkSt : pave) : stoneM, new THREE.Matrix4().compose(new THREE.Vector3(ox + x, gy - 0.1 + top * 0.92 + h2 * 0.2, z), q, new THREE.Vector3(w2, h2, d2))); } } }
    st.build(G, true); }
  // the lip just past the railing: a row of rounded, half-buried boulders along the broken edge (the ground sheet's 2 m
  // cells there read as flat triangular facets), a few smaller ones tumbled a step further out
  { const lb = new Batch(), geos = [0, 1, 2, 3].map((k) => boulderGeo(k * 2.3 + 0.9)), mats = ["#6e5a4e", "#625a56", "#76604e", "#585048"].map((c, i) => lam("hbLip" + i, () => ({ color: c })));
    for (let i = 0, x = -17; x < 17; i++) { const r = 0.22 + rr(i * 5 + 601) * 0.3; x += r * 1.7;
      let z = VIEW.z + 1.5; while (z < VIEW.z + 6 && pitY(P, x, z) > -0.25) z += 0.1;
      for (const [dz, k] of [[-0.15, 1], [0.7, 0.6]] as [number, number][]) { if (k < 1 && rr(i * 3 + 603) > 0.5) continue; const rk = r * k, y = Math.min(0, pitY(P, x, z + dz));
        const m = new THREE.Matrix4().compose(new THREE.Vector3(ox + x, y + rk * 0.2, z + dz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rr(i + 607) * 6.28, 0)), new THREE.Vector3(rk * 1.2, rk * 0.75, rk));
        lb.add(geos[i % 4], mats[Math.floor(rr(i * 7 + 605) * 4)], m); } }
    // and rubble down the top of the cut face below the lip (bedded into the face, so none hangs in air)
    for (let i = 0; i < 900; i++) { const x = -22 + rr(i * 3 + 701) * 44, z = VIEW.z + 0.5 + rr(i * 3 + 702) * 7, y = pitY(P, x, z); if (y > -0.4 || y < -6) continue;
      const r = 0.4 + rr(i * 5 + 703) * 0.6, m = new THREE.Matrix4().compose(new THREE.Vector3(ox + x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(i + 704) * 0.6, rr(i + 705) * 6.28, 0)), new THREE.Vector3(r * 1.3, r, r * 1.1));
      lb.add(geos[i % 4], mats[Math.floor(rr(i * 7 + 706) * 4)], m); }
    lb.build(mineView, true); } // (round 7 g03: part of the Mine View's group, so hullrust, which hides the pad, hides this rubble on the face too)
  // the pit's far (north) wall, the one the Mine View looks across at: haul ramps cut down across the benches in a zigzag (a
  // dusty road on top, a rock face in front, each ramp dropping one bench), and stands of pines grown up on the old bench
  // tops, so the wall reads as a worked, overgrown pit and never as ruled stripes running edge to edge
  const onRamp: [number, number, number, number][] = [];
  { const rp = new Batch(), road = lam("hbRampRd", () => ({ color: "#b89a78" })), face = lam("hbRampF", () => ({ color: "#8e5e44" }));
    // (round 5 g04: each ramp is one smooth sloped road, built as segments whose ends meet: the old flat 2 m steps showed
    // pale risers and read as a staircase or a ladder laid on the slope. The foot line it follows is smoothed too, so its
    // edge runs straight and even, never a sawtooth)
    const hexa = (c: (ix: number, iy: number, iz: number) => THREE.Vector3) => mergeGeometries([
      quad(c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)), quad(c(1, 0, 0), c(0, 0, 0), c(0, 1, 0), c(1, 1, 0)),
      quad(c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), c(0, 1, 0)), quad(c(1, 0, 1), c(1, 0, 0), c(1, 1, 0), c(1, 1, 1)),
      quad(c(0, 1, 1), c(1, 1, 1), c(1, 1, 0), c(0, 1, 0))], false);
    for (const [k, xa, xb] of [[1, 75, -15], [2, -15, 70], [3, 70, -10]] as [number, number, number][]) { const yTop = -(k - 1) * BENCH.h, yBot = -k * BENCH.h, dir = Math.sign(xb - xa), n = Math.round(Math.abs(xb - xa) / 2);
      // the foot of this bench's wall at each sample x (where the ground starts to climb from bench k's top), then smoothed
      const raw: number[] = []; for (let i = 0; i <= n; i++) { const x = xa + dir * i * 2; let zf = 30; while (zf < 135 && pitY(P, x, zf) < yBot + 1.5) zf += 0.5; raw.push(zf >= 135 ? NaN : zf); }
      const zs = raw.map((z, i) => { if (isNaN(z)) return NaN; let a = 0, w = 0; for (let j = Math.max(0, i - 4); j <= Math.min(n, i + 4); j++) if (!isNaN(raw[j])) { a += raw[j]; w++; } return a / w; });
      for (let i = 0; i < n; i++) { if (isNaN(zs[i]) || isNaN(zs[i + 1])) continue;
        const xs = [xa + dir * i * 2, xa + dir * (i + 1) * 2], ys = [i / n, (i + 1) / n].map((u) => yTop + (yBot - yTop) * u + 0.4), zz = [zs[i], zs[i + 1]];
        // corners: ix picks the end, iy bottom/top, iz the near (-7) / far (+9) side of the foot line
        const at = (lo: (e: number) => number, hi: (e: number) => number) => (ix: number, iy: number, iz: number) => { const e = dir > 0 ? ix : 1 - ix; return new THREE.Vector3(ox + xs[e] + (ix ? 0.05 : 0), iy ? hi(e) : lo(e), zz[e] + (iz ? 9 : -7)); };
        rp.add(hexa(at(() => yBot - 1.5, (e) => ys[e] - 0.3)), face); rp.add(hexa(at((e) => ys[e] - 0.3, (e) => ys[e])), road);
        onRamp.push([Math.min(...xs) - 2, Math.max(...xs) + 2, Math.min(...zz) - 9, Math.max(...zz) + 9]); } }
    rp.build(G, true); }
  { const spots: [number, number, number, number][] = [];
    for (let c = 0; c < 120; c++) { const up = c >= 80, cx = up ? -5 + rr(c * 7 + 401) * 80 : -85 + rr(c * 7 + 401) * 170, cz = up ? 85 + rr(c * 7 + 403) * 40 : 40 + rr(c * 7 + 403) * 85;
      for (let t = 0; t < 3 + Math.floor(rr(c + 405) * 6); t++) { const x = cx + (rr(c * 13 + t * 3 + 407) - 0.5) * 16, z = cz + (rr(c * 13 + t * 5 + 409) - 0.5) * 10, y = pitY(P, x, z);
        if (y > -6 || y < -62) continue; if (y > -30 && x > -75 && x < 8) continue;
        const sl = Math.max(Math.abs(pitY(P, x + 1.5, z) - pitY(P, x - 1.5, z)), Math.abs(pitY(P, x, z + 1.5) - pitY(P, x, z - 1.5))); if (sl > 0.6) continue;
        if (onRamp.some(([a, b, c0, c1]) => x > a && x < b && z > c0 && z < c1)) continue;
        spots.push([ox + x, y, z, 0.7 + rr(c * 3 + t + 411) * 0.5]); } }
    pines(G, spots, "V"); }
  rb.build(G, true);
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 260; i++) { const a = rr(i + 13) * Math.PI * 2, d = 420 + rr(i + 17) * 160, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -150) continue; spots.push([ox + x, pitY(P, x, z), z, 0.9 + rr(i) * 0.6]); }
    pines(G, spots, "D"); }
  noInk(G); return { group: G, mineView, talus: [tal.toe, tal.loose] };
}

export type RoomKind = "office" | "hall" | "archive";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; map: THREE.Mesh; mapMarked: THREE.Mesh; board: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight; officeDesk: THREE.Group };
/** one room: plaster walls over a wood wainscot, a plank floor, a ceiling, tall windows on the left wall (glass), a panelled door
 *  in a frame with a knob on the right wall; three dressings */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], rb = new Batch(), W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = M("hbPlaster", "#d8ccb0"), wain = lam("hbWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a5434" })), floorM = lam("hbFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a7a58" }));
  rb.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM); rb.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#c2b8a2" })); // (its underside drawn: a box has no bottom face by default, so the ceiling was the dark background)
  rb.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); rb.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); rb.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
  rb.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); rb.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); rb.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
  rb.add(B(ox - W / 2, h - 0.18, z1 - 0.08, ox + W / 2, h, z1), M("hbCrown", "#f0e8d8"));
  // windows on the +x wall (screen left): glass with white sashes in dark frames
  for (const wz of [-2.4, 0.6]) { rb.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.75, ox + W / 2 - 0.02, 2.9, wz + 0.75), M("hbWinF", "#4a3424"));
    const gl = new THREE.PlaneGeometry(1.3, 1.7); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.95, wz); rb.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.2, 1.25) }));
    rb.add(B(ox + W / 2 - 0.1, 1.92, wz - 0.65, ox + W / 2 - 0.07, 1.98, wz + 0.65), M("hbSashW", "#f2eee4")); rb.add(B(ox + W / 2 - 0.1, 1.1, wz - 0.03, ox + W / 2 - 0.07, 2.8, wz + 0.03), M("hbSashW", "#f2eee4")); }
  // the door on the -x wall (screen right): a frame, a panelled leaf, a brass knob
  { const dz = -1.4; rb.add(B(ox - W / 2 + 0.02, 0, dz - 0.62, ox - W / 2 + 0.1, 2.35, dz + 0.62), M("hbDoorF", "#4a3424")); rb.add(B(ox - W / 2 + 0.06, 0, dz - 0.5, ox - W / 2 + 0.12, 2.2, dz + 0.5), M("hbDoorL", "#6a4428"));
    for (const [y0, y1] of [[0.25, 1.0], [1.2, 2.0]]) rb.add(B(ox - W / 2 + 0.12, y0, dz - 0.38, ox - W / 2 + 0.14, y1, dz + 0.38), M("hbDoorP", "#5a3820"));
    rb.add(new THREE.SphereGeometry(0.045, 10, 8).translate(ox - W / 2 + 0.17, 1.05, dz + 0.38), M("hbKnob", "#d8b04a")); }
  rb.build(G, true);
  const dress = { office: new THREE.Group(), hall: new THREE.Group(), archive: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const desk = (R: THREE.Object3D, x: number, z: number, w: number, d: number, col: string) => { const b = new Batch(), m = M("hbDesk" + col, col);
    b.add(B(ox + x - w / 2, DESK.y - 0.05, z - d / 2, ox + x + w / 2, DESK.y, z + d / 2), m);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(ox + x + sx * (w / 2 - 0.08) - 0.05, 0, z + sz * (d / 2 - 0.1) - 0.05, ox + x + sx * (w / 2 - 0.08) + 0.05, DESK.y - 0.05, z + sz * (d / 2 - 0.1) + 0.05), m);
    b.add(B(ox + x - w / 2 + 0.05, 0.3, z + d / 2 - 0.08, ox + x + w / 2 - 0.05, DESK.y - 0.05, z + d / 2 - 0.04), m); b.build(R, true); };
  // office: the company's map board on the back wall, a desk, the company's name over the board
  let map: THREE.Mesh, mapMarked: THREE.Mesh;
  const officeDesk = new THREE.Group(); dress.office.add(officeDesk); const board = new THREE.Group();
  { const R = dress.office; desk(officeDesk, DESK.x, DESK.z, DESK.w, DESK.d, "#5a3a24");
    // (the board, its frame and both maps in one group, so a shot can leave the whole board out: y1912's view cut it at the edge)
    R.add(board);
    const fb = new Batch(); fb.add(B(ox + BOARD.x - BOARD.w / 2 - 0.08, BOARD.y - BOARD.h / 2 - 0.08, BOARD.z - 0.02, ox + BOARD.x + BOARD.w / 2 + 0.08, BOARD.y + BOARD.h / 2 + 0.08, BOARD.z + 0.04), M("hbMapF", "#3a2416")); fb.build(board, true);
    map = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), lam("hbMapA", () => ({ map: mapTex(false) }))); map.rotation.y = Math.PI; map.position.set(ox + BOARD.x, BOARD.y, BOARD.z - 0.03); board.add(map);
    mapMarked = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), lam("hbMapB", () => ({ map: mapTex(true) }))); mapMarked.rotation.y = Math.PI; mapMarked.position.set(ox + BOARD.x, BOARD.y, BOARD.z - 0.031); board.add(mapMarked);
    // (no filing cabinet: half hidden behind the desk it read as a grey slab)
  }
  // the village hall: a long council table across the room, chairs, a flag on a pole standing on the floor
  { const R = dress.hall; desk(R, 0, 1.4, 3.6, 1.0, "#6a4428");
    const fb = new Batch(); fb.add(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8).translate(ox - 2.0, 1.3, 3.3), M("hbFlagP", "#c8a040")); fb.add(new THREE.CylinderGeometry(0.25, 0.3, 0.1, 12).translate(ox - 2.0, 0.05, 3.3), M("hbFlagB", "#3a2a1e")); fb.build(R, true);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), lam("hbFlag", () => ({ map: usFlag(), side: THREE.DoubleSide }))); fl.position.set(ox - 2.57, 2.25, 3.3); fl.rotation.y = Math.PI; R.add(fl); }
  // the historical society's reading room: shelves of books along the back wall, a reading table
  { const R = dress.archive, b = new Batch(); desk(R, 0.4, 1.2, 1.8, 0.9, "#5a3a24");
    const cols = ["#7a2a22", "#2a4a3a", "#3a3a5a", "#8a6a2a", "#5a3a2a", "#2a3a4a"];
    for (let s = 0; s < 5; s++) { const y = 0.25 + s * 0.62; b.add(B(ox - 3.0, y - 0.04, 3.55, ox + 3.0, y, 3.98), M("hbShelf", "#5a3a22"));
      let x = -2.95; let i = s * 5; while (x < 2.9) { const w = 0.05 + rr(i) * 0.05, hh = 0.36 + rr(i + 1) * 0.16; b.add(B(ox + x, y, 3.62, ox + x + w, y + hh, 3.95), M("hbBk" + cols[i % 6], cols[i % 6])); x += w + 0.008; i++; } }
    for (const sx of [-3.0, 3.0]) b.add(B(ox + sx - 0.05, 0, 3.55, ox + sx + 0.05, 3.3, 3.98), M("hbShelf", "#5a3a22"));
    // the reading table's front: a panelled drawer front with brass pulls; on its top, stacks of old books and a green lamp
    b.add(B(ox + 0.4 - 0.85, 0.3, 1.2 - 0.45, ox + 0.4 + 0.85, DESK.y - 0.05, 1.2 - 0.41), M("hbDesk#5a3a24", "#5a3a24"));
    for (const dx of [-0.42, 0.42]) { b.add(B(ox + 0.4 + dx - 0.32, 0.42, 1.2 - 0.462, ox + 0.4 + dx + 0.32, 0.66, 1.2 - 0.45), M("hbDeskP", "#6e4a30")); b.add(new THREE.SphereGeometry(0.014, 8, 6).translate(ox + 0.4 + dx, 0.54, 1.2 - 0.468), M("hbKnob", "#d8b04a")); }
    for (const [bx, bz, n] of [[1.05, 1.0, 4], [-0.2, 1.05, 3], [0.95, 1.4, 2]] as [number, number, number][]) { let y = DESK.y;
      for (let k = 0; k < n; k++) { const t = 0.05 + rr(k + bx * 7) * 0.03, w2 = 0.2 + rr(k + 3 + bx) * 0.06, d2 = 0.15 + rr(k + 5) * 0.04, c = cols[(k + n) % 6];
        b.add(new THREE.BoxGeometry(w2 * 2, t, d2 * 2).rotateY((rr(k * 3 + bz) - 0.5) * 0.5).translate(ox + bx, y + t / 2, bz), M("hbBk" + c, c)); y += t; } }
    b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.03, 14).translate(ox - 0.05, DESK.y + 0.015, 1.45), M("hbBrass", "#c8a040")); b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8).translate(ox - 0.05, DESK.y + 0.2, 1.45), M("hbBrass", "#c8a040"));
    b.add(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 16, 1, true).translate(ox - 0.05, DESK.y + 0.42, 1.45), new THREE.MeshLambertMaterial({ color: "#2a6a3a", side: THREE.DoubleSide }));
    b.build(R, true); }
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.2, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, dress, map: map!, mapMarked: mapMarked!, board, lamp, win, officeDesk };
}
/** a 48-star flag (1912-1959) */
const usFlag = () => { const c = document.createElement("canvas"); c.width = 380; c.height = 200; const g = c.getContext("2d")!;
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f0e6"; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(10 + k * 19, 9 + r * 18, 3.2, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export { shadowAll };
export type { V3 };
