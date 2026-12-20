// The Old Man Short's sets (place.ts says where). Built to the background rules: sets carry no ink line (NOINK), ground and
// rock are shaded per pixel by soft world-space value noise (no tiled bitmap, no ruled strata, no flat facets on the big rock),
// skies are closed, every post reaches the ground, nothing floats; the water is never one flat colour.
// The notch: the valley and Profile Lake, Cannon Mountain and its cliff, the five ledges of the face (on, or gone with only
// the rods and the epoxy left), the 1916 tie rods and turnbuckles, Profile Plaza's seven steel profilers, the highway with
// a parked car and the state route sign, the cloud bank of May 2003.
import * as THREE from "three";
import { mergeVertices, mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, rockGeo } from "../bridge/scenery";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, FACE, PROFILE, LEDGE_Y, RODS, LAKE, PLAZA, PROFILERS, ROAD, BRIDGE, BOLT_Y, SURVEY, KNOB, groundY, sst, lakeQ, lakeWob } from "./place";
import { skyTex, SkyKind, plateTex, routeTex, steelTex, footTex, graniteTex, texRep } from "./mpaint";
import { cloudHD, CLOUD_DAY } from "../bridge/paint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

const NOISE = `float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`;
/** a rounded, weathered granite stone (contact review 4: the low-poly flat-faceted boulders read as crumpled paper or crystals):
 *  a fine sphere pushed in and out by smooth low-frequency lumps, flattened a little, with smooth normals and a soft mottle of
 *  lighter and darker vertex colour (lichen, weathering); radius `rad`, seed `seed`, height `squash` of its width */
export const roundRock = (rad: number, seed: number, squash = 0.7) => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 3); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), s1 = seed * 1.37, s2 = seed * 2.11, s3 = seed * 0.73;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.16 * Math.sin(x * 2.1 + s1) * Math.cos(z * 1.9 + s2) + 0.1 * Math.sin(y * 2.7 + z * 1.3 + s3) + 0.05 * Math.sin(x * 4.3 - y * 3.1 + s2) + 0.12 * Math.sin(x * 1.1 + y * 0.6 + s3);
    const flat = y < -0.35 ? 0.55 : 1; // its foot flattened where it sits
    p.setXYZ(i, x * k * rad, y * k * rad * squash * flat, z * k * rad * 0.92);
    const m = 0.92 + 0.08 * Math.sin(x * 5.3 + z * 4.1 + s1) + 0.06 * Math.sin(y * 6.7 - x * 3.3 + s2) + (y > 0.3 ? 0.06 : y < -0.2 ? -0.08 : 0); c.set([m, m, m], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
/** several smooth-shaded pieces merged into one geometry (each moved by its matrix, its colour scaled by its tint); unlike
 *  mergeFacets this keeps the smooth normals */
export const mergeSmooth = (list: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[]) => mergeGeometries(list.map(({ g, m, tint = 1 }) => {
  const q = g.clone(); q.applyMatrix4(m); const c = q.attributes.color as THREE.BufferAttribute; if (c) for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * tint, c.getY(i) * tint, c.getZ(i) * tint); return q; }));

/** smooth seamless shading (Lake Mead review): soft value noise in world space, sampled over the surface's own two directions
 *  (triplanar), at two scales; `k` the broad scale, `amp` its strength */
export const smoothShade = (m: THREE.MeshLambertMaterial, k: number, amp: number, key: string, grain = 0) => {
  // grain > 0: granite seen close (contact review 3: the brow's top read as a smooth brown plane): fine dark and pale crystals
  // faded out where they would be finer than a pixel (so far views stay as they were)
  const gr = grain <= 0 ? "" : `
  { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z);
    float s1 = sgN(vSgP.zy * 150.0) * b.x + sgN(vSgP.xz * 150.0) * b.y + sgN(vSgP.xy * 150.0) * b.z;
    float s2 = sgN(vSgP.zy * 47.0 + 5.0) * b.x + sgN(vSgP.xz * 47.0 + 5.0) * b.y + sgN(vSgP.xy * 47.0 + 5.0) * b.z;
    float fw = fwidth(vSgP.x) + fwidth(vSgP.y) + fwidth(vSgP.z);
    float near1 = 1.0 - smoothstep(0.003, 0.009, fw), near2 = 1.0 - smoothstep(0.01, 0.03, fw);
    float g = ${grain.toFixed(3)};
    diffuseColor.rgb *= 1.0 - g * near1 * smoothstep(0.6, 0.78, s1) * 0.45 + g * near1 * smoothstep(0.62, 0.8, 1.0 - s1) * 0.3;
    diffuseColor.rgb *= 1.0 - g * near2 * (s2 - 0.5) * 0.35;
  }`;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz; vSgN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN;\n" + NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z); float kk = ${k.toFixed(4)};
    float n = sgF(vSgP.zy * kk) * b.x + sgF(vSgP.xz * kk) * b.y + sgF(vSgP.xy * kk) * b.z;
    float n2 = sgF(vSgP.zy * kk * 7.0 + 3.0) * b.x + sgF(vSgP.xz * kk * 7.0 + 3.0) * b.y + sgF(vSgP.xy * kk * 7.0 + 3.0) * b.z;
    float fine = 1.0 - smoothstep(0.3, 1.2, fwidth(vSgP.x * kk * 7.0) + fwidth(vSgP.y * kk * 7.0));
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * (n - 0.5) * 2.0 + ${(amp * 0.6).toFixed(3)} * (n2 - 0.5) * 2.0 * fine; }${gr}`);
  };
  m.customProgramCacheKey = () => key; return m; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

/** a ground sheet over [x0, x1] x [z0, z1] following groundY (minus `sink`), coloured by what the ground is: granite where it is
 *  steep or bare on the cliff top, dark forest on the mountain's slopes, meadow on the valley floor, mud at the lake's edge */
const groundSheet = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, sink: (x: number, z: number) => number) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundY(x, z) - sink(x, z)); }
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  const granite = new THREE.Color("#8e8f90"), graniteD = new THREE.Color("#5f6164"), forest = new THREE.Color("#3c5334"), forestD = new THREE.Color("#2e4229"), meadow = new THREE.Color("#6e7a46"), mud = new THREE.Color("#6a5e4a"), sedge = new THREE.Color("#5c6a3a"), lichen = new THREE.Color("#8a8a70");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = n.getY(i), cliff = sst(50, 90, y) * sst(-150, -120, x) * sst(690, 720, z) * sst(1150, 1120, z) * sst(400, 345, y), steep = Math.max(sst(0.62, 0.42, ny), cliff * sst(0.86, 0.7, ny));
    const m1 = 0.5 + 0.5 * Math.sin(x * 0.031 + 0.4) * Math.sin(z * 0.027 + 1.1), m2 = 0.5 + 0.5 * Math.sin(x * 0.083 - z * 0.061 + 2.0);
    const q = lakeQ(x, z), sh = 0.5 + 0.5 * Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.17 + 0.6);
    t.copy(y < 40 ? meadow : forest).lerp(forestD, 0.5 * m1).lerp(forest, sst(15, 60, y));
    // woods and clearings on the valley floor in round, ragged patches (contact review 4, new 8: one diagonal sine laid regular
    // green stripes over the far valley, like a ploughed field): products of sines at two scales, never one long wave
    const m3 = 0.5 + 0.5 * (0.6 * Math.sin(x * 0.047 + 0.3) * Math.sin(z * 0.039 + 1.7) + 0.4 * Math.sin(x * 0.13 + z * 0.05 + 0.9) * Math.sin(z * 0.11 - x * 0.06 + 2.4));
    if (y < 40) t.lerp(forest, sst(0.75, 0.4, m3) * 0.85 * sst(2.5, 5, y + (q < 1.3 ? -10 : 0)));
    // the shore (contact review 3: a wide even mud band read as a hard brown ring round a crater): a thin, broken strip of wet
    // mud and stones at the water's edge, then reeds and sedge in patches, the meadow and the woods coming down close
    t.lerp(sedge, sst(1.16, 1.02, q) * sst(0.9, 1.0, q) * (0.35 + 0.65 * sh)).lerp(mud, sst(1.06, 0.99, q) * sst(0.85, 0.99, q) * (0.45 + 0.55 * sh));
    // bare rock on the steep faces, high up, and on the cliff top round the face
    // the surveyors' knob: a stony granite apron round its foot (contact review 4: bare dark meadow there was dead ground)
    { const kd = Math.hypot(x - KNOB.x, z - KNOB.z); if (kd < KNOB.r1 + 8) t.lerp(graniteD.clone().lerp(granite, 0.35 + 0.5 * m2).lerp(lichen, 0.3 * sh), 0.8 * sst(KNOB.r1 + 8, KNOB.r1 + 1, kd)); }
    const top = sst(340, 360, y);
    // (contact review 5, ledgesb: two long smooth grey bands, the steep risers of the wall's terraces, ran down the valley slope like
    // concrete ramps) on the flanks below the face the rock and the forest break into each other in big ragged patches: the risers
    // are part forest, the terraces get rock outcrops
    const rn = 0.5 + 0.5 * (0.5 * Math.sin(x * 0.05 + 0.3 + z * 0.021) * Math.sin(z * 0.043 + 1.1 - x * 0.017) + 0.3 * Math.sin(x * 0.14 + z * 0.11 + 2.0) * Math.sin(z * 0.13 - x * 0.09 + 0.5) + 0.2 * Math.sin(x * 0.37 + z * 0.29) * Math.sin(z * 0.41 - x * 0.33 + 1.2));
    const fz = sst(40, 130, Math.abs(z - FACE.z)), rag = sst(870, 960, z) * sst(12, 40, y) * sst(335 + 19 * fz, 295 + 27 * fz, y) * sst(-150 - 40 * fz, -100 - 20 * fz, x), steepR = Math.max(steep * (1 - rag * 0.92), rag * 0.75 * sst(0.6, 0.76, rn) * sst(0.97, 0.8, ny));
    // (the cliff top's bare granite belongs round the face only: along the rim far to its north and south it ran down the screen as one long grey band)
    const topN = top * sst(170, 60, Math.abs(z - FACE.z));
    t.lerp(graniteD.clone().lerp(granite, m2), Math.max(steepR, topN * 0.85 * sst(30, 12, x - FACE.x), sst(380, 520, y) * 0.5)); if (topN > 0.5) t.lerp(lichen, 0.25 * m1);
    // rock relief (contact review 3: the cliff read as a smooth sheet): on bare rock, gullies and hollows darker, ribs and
    // bosses lighter, from the ground's curvature over 3 m
    { const rk = Math.max(steepR, sst(380, 520, y) * 0.5); if (rk > 0.05) { const e = 3, lap = (groundY(x + e, z) + groundY(x - e, z) + groundY(x, z + e) + groundY(x, z - e) - 4 * groundY(x, z)) / (e * e);
      t.multiplyScalar(1 - rk * Math.max(-0.22, Math.min(0.3, lap * 0.55))); } }
    c.set([t.r, t.g, t.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

/** the valley's fine ground sheet's own height at (x, z) (its 1.5 m cells, split as PlaneGeometry splits them): on the steep
 *  sides of the surveyors' knob it runs above or below groundY, so stones and scrub there are set on it, not floating or buried */
const sheetY = (x: number, z: number) => { const dx = 240 / 160, dz = 640 / 400, fx = (x + 150) / dx, fz = (z + 240) / dz, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const Y = (a: number, b: number) => groundY(-150 + a * dx, -240 + b * dz), ya = Y(i, j), yb = Y(i, j + 1), yc = Y(i + 1, j + 1), yd = Y(i + 1, j);
  return u + v <= 1 ? ya + (yd - ya) * u + (yb - ya) * v : yc + (yb - yc) * (1 - u) + (yd - yc) * (1 - v); };

/** the five ledges: each block the outline between two joints, run back into the cliff, given depth along z and roughened
 *  (hashed vertex jitter, smooth normals), each a slightly different shade and shifted a little, so they read as five
 *  stacked blocks of granite. Face-local: origin at the forehead's top on the cliff's edge, the face toward -x */
/** the near (-z) face of ledge k, face-local (before the bevel) */
const LEDGE_D = (k: number) => FACE.depth * (k === 0 ? 1.1 : k === 4 ? 1.0 : 0.86 + 0.08 * k);
const LEDGE_FRONT = (k: number) => -LEDGE_D(k) / 2 + (k % 2 ? 0.25 : -0.2);
/** the forehead's crack (face-local x, the same line as the crack drawn in buildRods) and the brow's bottom front edge it tips on */
const SLIP_X = -0.95, SLIP_PIVOT: [number, number] = [-3.6, -3.65];
export const buildLedges = (): THREE.Group => {
  const G = new THREE.Group(), cols = ["#a0948a", "#968b82", "#a69a8e", "#93887f", "#9c9086"];
  const yAt = (pts: [number, number][], y: number) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if ((y0 - y) * (y1 - y) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); } return pts[pts.length - 1][0]; };
  /** one block from its x-y outline (closed by the cliff side), extruded along z, jittered by position (so two pieces cut from
   *  one block still meet along their cut), moss-coloured in its joints */
  const block = (sh: THREE.Shape, k: number, ya: number, yb: number) => {
    const d = LEDGE_D(k), geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.14, bevelSegments: 2, curveSegments: 4, steps: 6 });
    geo.translate(0, 0, -d / 2 + (k % 2 ? 0.25 : -0.2));
    const g2 = geo.toNonIndexed(), p = g2.attributes.position as THREE.BufferAttribute;
    const h = (x: number, y: number, z: number) => { const s = Math.sin(Math.round(x * 3) * 127.1 + Math.round(y * 3) * 311.7 + Math.round(z * 3) * 74.7 + k * 13.1) * 43758.5453; return s - Math.floor(s); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = 0.16;
      p.setXYZ(i, x + (h(x, y, z) - 0.5) * j + 0.12 * Math.sin(y * 2.1 + z * 0.9), y + (h(y, z, x) - 0.5) * j * 0.6, z + (h(z, x, y) - 0.5) * j + 0.3 * Math.sin(y * 1.3 + k)); }
    let mg = new THREE.BufferGeometry(); mg.setAttribute("position", p); mg = mergeVertices(mg, 0.02); mg.computeVertexNormals(); const pm = mg.attributes.position as THREE.BufferAttribute;
    // moss in the joints and the shaded underside (green), lichen on top (pale): vertex colours
    const n = mg.attributes.normal as THREE.BufferAttribute, c = new Float32Array(pm.count * 3), base = new THREE.Color(cols[k]), moss = new THREE.Color("#5e7040"), t = new THREE.Color();
    for (let i = 0; i < pm.count; i++) { const y = pm.getY(i), z = pm.getZ(i), under = sst(-0.2, -0.8, n.getY(i)), joint = Math.max(sst(ya - 0.5, ya, y), sst(yb + 0.5, yb, y));
      t.copy(base).lerp(moss, 0.45 * Math.max(under, joint) * (0.5 + 0.5 * Math.sin(z * 1.7 + y))); c.set([t.r, t.g, t.b], i * 3); }
    mg.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(mg, smoothShade(lam("omLedge", () => ({ vertexColors: true })), 0.9, 0.09, "omLedgeSmG", 1));
    m.castShadow = true; m.receiveShadow = true; return m; };
  const outlineOf = (k: number): [number, number][] => { const ya = LEDGE_Y[k], yb = LEDGE_Y[k + 1], seg = PROFILE.filter(([, y]) => y < ya && y > yb);
    return [[yAt(PROFILE, ya), ya], ...seg, [yAt(PROFILE, yb), yb]]; };
  for (let k = 0; k < 5; k++) {
    const ya = LEDGE_Y[k], yb = LEDGE_Y[k + 1], outline = outlineOf(k);
    const sh = new THREE.Shape(); sh.moveTo(3.2, ya); for (const [x, y] of outline) sh.lineTo(x, y); sh.lineTo(3.2, yb); sh.closePath();
    // the chin casts no shadow (contact review 4: its hard cast shadow on the wall under it read as a black slot in the cliff)
    const bk = block(sh, k, ya, yb); if (k === 4) bk.castShadow = false; G.add(bk);
  }
  // the core behind the blocks: one mass of granite following the profile 0.7 m further back, so every joint between the
  // ledges shows rock in shade (contact review 2: the gaps read as flat navy bands)
  { const sh = new THREE.Shape(); sh.moveTo(3.2, 0.1); for (const [x, y] of PROFILE) sh.lineTo(Math.min(3.0, x + 0.7), y); sh.lineTo(3.2, LEDGE_Y[5]); sh.closePath();
    const d = FACE.depth * 0.82, geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -d / 2);
    const m = new THREE.Mesh(geo, smoothShade(lam("omLedgeCore", () => ({ color: "#8c8278" })), 0.9, 0.09, "omLedgeCoreSm")); m.castShadow = false; m.receiveShadow = false; m.name = "core"; G.add(m); }
  // the slipping forehead ("By 1916 the forehead was slipping", contact review 3: nothing read as slipping): the forehead cut
  // in two along its crack (x = SLIP_X); the back stays on the cliff, the front (the brow) sits in a pivot on its bottom front
  // edge, so tipping it (world.ts, st.slip) swings its top out and opens a wedge-shaped gap behind it. Shown only in that shot,
  // in place of the whole forehead (children[0]); it is the last child, named "slip"
  { const ya = LEDGE_Y[0], yb = LEDGE_Y[1], o = outlineOf(0), S = new THREE.Group(); S.name = "slip"; S.visible = false;
    const back = new THREE.Shape(); back.moveTo(3.2, ya); back.lineTo(SLIP_X, ya); back.lineTo(SLIP_X, yb); back.lineTo(3.2, yb); back.closePath(); S.add(block(back, 0, ya, yb));
    // the crack's raw insides: dark rock lining both cut faces (hidden while the brow sits shut; unlit, a lit lining caught the
    // sky and read as a pale hole), so the open gap reads as a deep crack in shade, not as more lit rock
    const crackM = new THREE.MeshBasicMaterial({ color: "#2c2622" }), d0 = LEDGE_D(0) * 0.96, z0 = -LEDGE_D(0) / 2 - 0.2 + LEDGE_D(0) / 2;
    const lin = (x: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.3, d0), crackM); m.position.set(x, (ya + yb) / 2 + 0.05, z0); m.castShadow = false; return m; };
    S.add(lin(SLIP_X - 0.02));
    // the core again, but only under the forehead (in this shot the full core would fill the opened crack with lit rock)
    { const sh = new THREE.Shape(); sh.moveTo(3.2, yb - 0.1); for (const [x, y] of PROFILE) if (y < yb - 0.1) sh.lineTo(Math.min(3.0, x + 0.7), y); sh.lineTo(3.2, LEDGE_Y[5]); sh.closePath();
      const d = FACE.depth * 0.82, geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -d / 2);
      S.add(new THREE.Mesh(geo, smoothShade(lam("omLedgeCore", () => ({ color: "#8c8278" })), 0.9, 0.09, "omLedgeCoreSm"))); }
    // the core again, but only under the forehead (in this shot the full core would fill the opened crack with lit rock)
    { const sh = new THREE.Shape(); sh.moveTo(3.2, yb - 0.1); for (const [x, y] of PROFILE) if (y < yb - 0.1) sh.lineTo(Math.min(3.0, x + 0.7), y); sh.lineTo(3.2, LEDGE_Y[5]); sh.closePath();
      const d = FACE.depth * 0.82, geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -d / 2);
      S.add(new THREE.Mesh(geo, smoothShade(lam("omLedgeCore", () => ({ color: "#8c8278" })), 0.9, 0.09, "omLedgeCoreSm"))); }
    // and a dark back wall a little inside each end of the forehead, seen through the opened V from the side (inside the
    // solid rock while the brow sits shut)
    for (const zz of [-LEDGE_D(0) / 2 - 0.2 + 0.45, LEDGE_D(0) / 2 - 0.2 - 0.45]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.45, 0.08), crackM); w.position.set(SLIP_X - 0.3, (ya + yb) / 2 - 0.05, zz); w.castShadow = false; S.add(w); }
    const front = new THREE.Shape(); front.moveTo(SLIP_X, ya); for (const [x, y] of o) if (x < SLIP_X) front.lineTo(x, y); front.lineTo(SLIP_X, yb); front.closePath();
    const pv = new THREE.Group(); pv.name = "pivot"; pv.position.set(SLIP_PIVOT[0], SLIP_PIVOT[1], 0); const fm = block(front, 0, ya, yb); fm.position.set(-SLIP_PIVOT[0], -SLIP_PIVOT[1], 0); pv.add(fm);
    const li = lin(SLIP_X + 0.02 - SLIP_PIVOT[0]); li.position.y -= SLIP_PIVOT[1]; pv.add(li); S.add(pv);
    // the V's ends: a dark quad across the opened crack a little inside each end of the forehead, refitted to the tilt each
    // frame (S.userData.set), so the crack reads deep and is never see-through
    const caps = [-LEDGE_D(0) / 2 - 0.2 + 0.5, LEDGE_D(0) / 2 - 0.2 - 0.5].map((zz) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#2c2622", side: THREE.DoubleSide })); m.position.z = zz; m.castShadow = false; m.frustumCulled = false; S.add(m); return g; });
    S.userData.set = (th: number) => { pv.rotation.z = th; const c = Math.cos(th), s = Math.sin(th);
      const rot = (x: number, y: number): [number, number] => { const dx = x - SLIP_PIVOT[0], dy = y - SLIP_PIVOT[1]; return [SLIP_PIVOT[0] + dx * c - dy * s, SLIP_PIVOT[1] + dx * s + dy * c]; };
      const q: [number, number][] = [[SLIP_X + 0.12, ya - 0.04], rot(SLIP_X - 0.12, ya - 0.04), rot(SLIP_X - 0.12, yb + 0.05), [SLIP_X + 0.12, yb + 0.05]];
      for (const g of caps) { const a = g.attributes.position as THREE.BufferAttribute; [0, 1, 2, 0, 2, 3].forEach((k, i) => a.setXYZ(i, q[k][0], q[k][1], 0)); a.needsUpdate = true; g.computeVertexNormals(); } };
    G.add(S); }
  return noInk(G);
};

/** a seam of grey epoxy along a wobbly line (a tube, smooth, sitting in the joint): face-local points */
const seam = (pts: THREE.Vector3[], r: number, m: THREE.Material) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 6), r, 6, false), m);
/** a flat seam: a thin ribbon of fill lying in the wall's own plane (the wall faces -x), `w` wide, following the face-local points
 *  (contact review 4, #18: tubes read as white noodles; the old epoxy is a flush grey-white fill pressed into the joint) */
const flatSeam = (pts: THREE.Vector3[], w: number, m: THREE.Material) => { const c = new THREE.CatmullRomCurve3(pts), n = Math.max(12, pts.length * 6), P: number[] = [], I: number[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPoint(u), t = c.getTangent(u), ww = w * (0.75 + 0.25 * Math.sin(u * 23 + w * 90)) * Math.min(1, u * 14, (1 - u) * 14 + 0.25);
    const nx = -t.z, nz = t.y, l = Math.hypot(nx, nz) || 1; P.push(p.x, p.y + (nx / l) * ww / 2, p.z + (nz / l) * ww / 2, p.x, p.y - (nx / l) * ww / 2, p.z - (nz / l) * ww / 2); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
/** a turnbuckle (contact review 1: a half-ring read as a horseshoe): an open steel frame, two side bars and two threaded end
 *  barrels, along +y, `len` long */
const turnbuckle = (len: number, m: THREE.Material) => { const g = new THREE.Group();
  for (const sx of [-1, 1]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, len * 0.7, 0.05).translate(sx * 0.07, 0, 0), m));
  for (const sy of [-1, 1]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, len * 0.16, 6).translate(0, sy * len * 0.42, 0), m));
  return g; };
/** an anchor: a plain square steel plate bolted flat on the rock (four low hex bolt heads; contact review 4: round studs read as
 *  Lego bricks), an upright with a round eye at `eye` (height above the plate) that the rod or cable is pinned to */
const anchor = (G: THREE.Group, at: THREE.Vector3, m: THREE.Material, eye = 0.12, sc = 1) => { const g = new THREE.Group(), bm = M("omBoltHd", "#4a4540"); g.scale.setScalar(sc);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.3).translate(0, 0.0, 0), m));
  for (const [bx, bz] of [[-0.105, -0.105], [0.105, -0.105], [-0.105, 0.105], [0.105, 0.105]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.016, 6).translate(bx, 0.022, bz), bm));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, Math.max(0.03, eye - 0.03), 0.03).translate(0, (Math.max(0.03, eye - 0.03)) / 2 + 0.01, 0), m));
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 14).translate(0, eye, 0), m));
  g.position.copy(at); G.add(g); return g; };

/** the forehead's long crack cut into its top (contact review 4: a raised tube with a pale tube on it read as a snake or a hose):
 *  flat strips lying on the rock (draped on its top by `topY`, drawn over it): a narrow, ragged dark groove, its deeper shaded
 *  side darker still, and along its middle stretch a flush grey fill of epoxy with the groove's dark edges showing either side;
 *  a few short hairline cracks off it, and pale and dark lichen blotches on the top round it (it read as flat sand) */
const crackCut = (G: THREE.Group, topY: (x: number, z: number) => number) => {
  const mat = (key: string, col: string, k: number) => lam(key, () => ({ color: col, polygonOffset: true, polygonOffsetFactor: -2 - k, polygonOffsetUnits: -4 - 2 * k }));
  const dark = mat("omCrkDark", "#4a423c", 0), deep = mat("omCrkDeep", "#221d1a", 1), fillM = mat("omCrkFill", "#8c8984", 2), hair = mat("omCrkHair", "#3a342f", 0);
  /** a strip along a line of (x, z) points, half-width w(k) on each side (left, right), draped 4 mm over the rock */
  const strip = (pts: [number, number][], wl: (k: number) => number, wr: (k: number) => number, m: THREE.Material, lift = 0.004) => {
    const pos: number[] = [], idx: number[] = [];
    pts.forEach(([x, z], k) => { const [xa, za] = pts[Math.max(0, k - 1)], [xb, zb] = pts[Math.min(pts.length - 1, k + 1)], tx = xb - xa, tz = zb - za, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
      const L = [x + nx * wl(k), z + nz * wl(k)], R = [x - nx * wr(k), z - nz * wr(k)];
      pos.push(L[0], topY(L[0], L[1]) + lift, L[1], R[0], topY(R[0], R[1]) + lift, R[1]);
      if (k) { const a = 2 * (k - 1); idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mm = new THREE.Mesh(g, m); mm.name = "crack"; mm.receiveShadow = true; G.add(mm); return mm; };
  const n = 90, line: [number, number][] = Array.from({ length: n + 1 }, (_, k) => { const z = -3.6 + (7.0 * k) / n;
    return [-0.95 + 0.07 * Math.sin(k * 0.41) + 0.035 * Math.sin(k * 0.93 + 1) + 0.012 * Math.sin(k * 2.7), z]; });
  const jag = (k: number, s: number) => 0.55 + 0.45 * rr(k * 3.1 + s) + 0.25 * Math.sin(k * 0.37 + s);
  const W = (k: number) => 0.03 * (0.7 + 0.5 * Math.sin(k * 0.13 + 0.4) ** 2) * Math.min(1, k / 6, (n - k) / 6 + 0.15);
  strip(line, (k) => W(k) * jag(k, 1), (k) => W(k) * jag(k, 7), dark);
  strip(line, (k) => W(k) * 0.45 * jag(k, 3), (k) => W(k) * 0.15, deep, 0.005);
  // the epoxy: flush grey fill along the middle stretch (z -2.6 to 2.2), a little narrower than the groove
  const k0 = line.findIndex(([, z]) => z > -2.6), fz = line.filter(([, z]) => z > -2.6 && z < 2.2);
  strip(fz, (k) => W(k + k0) * jag(k + k0, 1) * 0.55, (k) => W(k + k0) * jag(k + k0, 7) * 0.5, fillM, 0.006).name = "fill";
  // short hairline cracks branching off it
  [[12, 1, 0.5], [34, -1, 0.65], [58, 1, 0.45], [76, -1, 0.55], [47, 1, 0.35], [5, -1, 0.9], [21, -1, 0.7], [27, 1, 0.6]].forEach(([k0, sd, len], j) => { const [x0, z0] = line[k0], pts: [number, number][] = [];
    for (let q = 0; q <= 10; q++) { const t = q / 10; pts.push([x0 + sd * len * t * 0.9 + 0.03 * Math.sin(q * 1.7 + j), z0 + len * t * 0.45 * (j % 2 ? 1 : -1) + 0.02 * Math.sin(q * 2.3 + j)]); }
    strip(pts, (q) => 0.007 * (1 - q / 12), (q) => 0.005 * (1 - q / 12), hair); });
  // lichen blotches on the top (not on the crack itself) (contact review 5, epoxya: a flat, hard-edged dark polygon on the grainy rock
  // read as a hole): soft blots, a faint stain at the middle fading to nothing at the rim (vertex alpha), close to the rock's colour
  const soft = lam("omLichSoft", () => ({ color: "#ffffff", vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  const lichC = [new THREE.Color("#7a6e5c"), new THREE.Color("#a39a86"), new THREE.Color("#7f8460")];
  for (let i = 0; i < 90; i++) { const cx = -2.9 + rr(i * 4.3 + 1) * 5.8, cz = -3.4 + rr(i * 7.7 + 2) * 6.8; if (Math.abs(cx + 0.95) < 0.18) continue;
    const r = 0.06 + 0.16 * rr(i * 2.9 + 3) ** 2, lc = lichC[i % 3], seg = 16, pos: number[] = [cx, topY(cx, cz) + 0.003, cz], col: number[] = [lc.r, lc.g, lc.b, 0.4], idx: number[] = [];
    for (let q = 0; q <= seg; q++) { const a = (q / seg) * Math.PI * 2, rq = r * (0.7 + 0.4 * rr(i * 11 + (q % seg) * 1.3)), x = cx + Math.cos(a) * rq, z = cz + Math.sin(a) * rq * 0.8; pos.push(x, topY(x, z) + 0.003, z); col.push(lc.r, lc.g, lc.b, 0); if (q) idx.push(0, q + 1, q); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); const mm = new THREE.Mesh(g, soft); mm.name = "crack"; mm.receiveShadow = true; G.add(mm); }
};

/** the 1916 tie rods (and later the cables) from the forehead's top back to anchors in the cliff, each with a turnbuckle in
 *  its middle; face-local like the ledges. `gone`: the forehead has fallen and the rods hang over the edge from their anchors.
 *  Nothing here casts a shadow (contact review 1: the rods' shadows ran across the rock as ruled black strokes). */
export const buildRods = (gone: boolean, surf?: (x: number, z: number) => number | null): THREE.Group => {
  const G = new THREE.Group(), iron = M("omIron2", "#6a625a"), rust = M("omRust2", "#8a5232");
  /** the rock's top under (x, z), face-local: the forehead block (raycast, given by buildNotch) or the cliff top's ground */
  const topY = (x: number, z: number) => { const h = surf?.(x, z); return h ?? groundY(FACE.x + x, FACE.z + z) - FACE.y; };
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => { const d = b.clone().sub(a), g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), m); g.position.copy(a).addScaledVector(d, 0.5); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); G.add(g); return g; };
  /** (contact review 5: the bars on upright posts read as a handrail, the cables hung in the air) a line lying on the rock along x
   *  at z, from xa to xb: the highest rock within 0.15 m either side carries it, lightly smoothed, `lift` above the surface; it
   *  starts and ends `lift` above the rock too (the eye of a flush anchor) */
  const onRock = (xa: number, xb: number, z: number, lift: number) => { const n = Math.max(8, Math.round(Math.abs(xb - xa) / 0.1)), xs = Array.from({ length: n + 1 }, (_, k) => xa + ((xb - xa) * k) / n);
    const top = xs.map((x) => { let y = -9; for (let q = -0.15; q <= 0.151; q += 0.05) y = Math.max(y, topY(x + q, z)); return y; });
    return xs.map((x, k) => { let a = 0, c = 0; for (let q = -2; q <= 2; q++) { a += top[Math.max(0, Math.min(n, k + q))]; c++; } return V(x, Math.max(a / c, topY(x, z)) + lift, z); }); };
  /** a flush eye-bolt: a small steel plate laid on the rock, its bolts and a low eye (the rod or cable ends in the eye) */
  const anchorFlat = (x: number, z: number, name?: string) => { const u = anchor(G, V(x, topY(x, z) + 0.012, z), iron, 0.06, 0.7); if (name) u.name = name; return u; };
  RODS.fz.forEach((z, i) => {
    const bolt = V(RODS.bx + 0.3 * i, 0.15, z);
    if (!surf || gone) { const y0 = 0.04; anchor(G, V(bolt.x, y0, z), iron, Math.max(0.05, 0.15 - y0)); }
    if (!gone && surf) { const xa = RODS.fx[i], pts = onRock(xa, bolt.x, z, 0.04);
      anchorFlat(xa, z); anchorFlat(bolt.x, z);
      G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), pts.length * 3, 0.028, 8, false), rust));
      const k = Math.max(1, Math.min(pts.length - 2, pts.findIndex((p) => p.x >= RODS.tx)));
      const tb = turnbuckle(0.5, iron); tb.scale.set(0.8, 1, 0.8); tb.position.copy(pts[k]).add(V(0, 0.012, 0)); tb.quaternion.setFromUnitVectors(V(0, 1, 0), pts[k + 1].clone().sub(pts[k - 1]).normalize()); G.add(tb); }
    else if (!gone) { const a = V(RODS.fx[i], 0.33, z), mid = V(RODS.tx, 0.24, z);
      rod(a, bolt, 0.04, rust);
      const tb = turnbuckle(0.6, iron); tb.position.copy(mid); tb.quaternion.setFromUnitVectors(V(0, 1, 0), bolt.clone().sub(a).normalize()); G.add(tb);
      { const y0 = 0.2; anchor(G, V(a.x, y0, z), iron, Math.max(0.05, 0.33 - y0)); } }
    else { // bent over the edge: from the anchor back to the edge, then hanging down the bare scar, close over the broken rock
      // (contact review 3: rods standing out over a stump read as skewers)
      const zz = z + 0.15 * i, e = V(0.3, 0.06, zz), y1 = -1.3, y2 = -3.0 - 0.9 * i, d1 = V(scarX(y1, zz) - 0.22, y1, zz + 0.1), d2 = V(scarX(y2, zz + 0.25) - 0.3, y2, zz + 0.25);
      rod(bolt, e, 0.055, rust); rod(e, d1, 0.055, rust); rod(d1, d2, 0.055, rust);
      const tb = turnbuckle(0.6, iron); tb.position.copy(d1.clone().lerp(d2, 0.45)); tb.quaternion.setFromUnitVectors(V(0, 1, 0), d2.clone().sub(d1).normalize()); G.add(tb); }
  });
  // the steel cables of later years: two lines from anchors further back, over the brow (or hanging when gone)
  // (contact review 4: three straight pieces bent at sharp kinks in mid-air): one smooth cable lying on the rock, taut over its
  // hollows (the highest rock within 0.35 m either side carries it), easing over the brow's edge and down to where it ends
  [[-0.9, 5.4], [1.0, 5.6]].forEach(([z, bx], i) => { const m = M("omCable", "#7a7c80"), y0 = surf ? topY(bx, z) + 0.015 : 0.04, b = V(bx, surf ? y0 + 0.1 : 0.16, z);
    if (!gone && surf) { // flush eye-bolts at both ends (the far one in the cliff top, the near one on the forehead short of its brow), the cable lying on the rock between
      const xe = -2.05 + 0.15 * i, pts = onRock(bx, xe, z, 0.03);
      anchorFlat(bx, z, "later"); anchorFlat(xe, z, "later");
      const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), pts.length * 3, 0.022, 8, false), m); t.name = "later"; G.add(t); }
    else { const u = anchor(G, V(bx, y0, z), iron, b.y - y0); u.name = "later"; }
    if (!gone && surf) { }
    else if (!gone) { rod(b, V(3.7, 0.3, z), 0.025, m).name = "later"; rod(V(3.7, 0.3, z), V(-1.2, 0.32, z), 0.025, m).name = "later"; rod(V(-1.2, 0.32, z), V(-3.0 - 0.3 * i, -0.45, z + 0.1), 0.025, m).name = "later"; }
    else { const ya = -0.9, yb = -5.6 - 1.6 * i, a1 = V(scarX(ya, z + 0.1) - 0.2, ya, z + 0.1), a2 = V(scarX(yb, z + 0.3) - 0.28, yb, z + 0.3); rod(b, V(0.3, 0.06, z), 0.025, m); rod(V(0.3, 0.06, z), a1, 0.035, m); rod(a1, a2, 0.035, m); } });
  // the epoxy: grey seams the caretakers pressed into the cracks: the long crack across the forehead's top (a dark crack, its
  // filled middle stretch grey), and the joints between the ledges on the near (-z) side
  const ep = M("omEpoxy2", "#9a968e"), crackM = M("omCrack", "#3a3430");
  if (!gone) {
    const zig = (z0: number, z1: number, n: number, x: number, y: number) => Array.from({ length: n + 1 }, (_, k) => V(x + 0.07 * Math.sin(k * 2.3) + 0.035 * Math.sin(k * 5.1), y, z0 + ((z1 - z0) * k) / n));
    if (surf) crackCut(G, topY); else {
    const cr = seam(zig(-3.6, 3.4, 16, -0.95, 0.135), 0.045, crackM); cr.name = "crack"; G.add(cr);
    const fill = seam(zig(-2.6, 2.2, 11, -0.95, 0.16), 0.03, M("omEpoxyF", "#8e8a82")); fill.name = "fill"; G.add(fill); }
    LEDGE_Y.slice(1, 5).forEach((y, j) => { const zf = Math.max(LEDGE_FRONT(j), LEDGE_FRONT(j + 1)) - 0.12, x0 = -3.4, x1 = 1.4;
      const pts = Array.from({ length: 9 }, (_, k) => V(x0 + ((x1 - x0) * k) / 8, y + 0.07 * Math.sin(k * 1.9 + j), zf + 0.05 * Math.sin(k * 2.7)));
      const m = seam(pts, 0.05, ep); m.name = "epoxy"; G.add(m); }); }
  // (gone: the old epoxy is on the scar, buildScar)
  // moss on the forehead's top near the brow (dark green patches lying on the rock; the caretakers sprayed it off)
  // a cushion of many small rounded clumps of uneven height (tall near the middle of each lobe, a ragged fringe of single tufts
  // round it), tinted from dark to bright, so the top is soft and bumpy and not a stack of flat plates (contact review 4)
  if (!gone) { const l: Fol = [], lobes: [number, number, number, number][] = [[-0.7, -1.6, 0.34, 46], [-0.42, -1.38, 0.2, 22], [-0.95, -1.82, 0.22, 24]]; let n = 0;
    lobes.forEach(([cx, cz, R, k], j) => { for (let i = 0; i < k; i++, n++) { const a = i * 2.39 + j * 1.3, u = Math.sqrt((i + 0.5) / k), r = R * u * (0.85 + 0.3 * rr(n * 2.9)), hh = (1.5 - u) * (0.7 + 0.6 * rr(n * 5.3));
      l.push({ g: rockGeo(0.03 + 0.022 * rr(n * 4.1 + 7), n + 950, 1, 1.0), m: M4(cx + r * Math.cos(a), 0.165 + 0.02 * hh, cz + r * Math.sin(a) * 0.85, rr(n) * 6, 1, 0.8 + 0.9 * hh), tint: 0.62 + 0.62 * rr(n * 1.7) + 0.12 * hh }); } });
    for (let i = 0; i < 16; i++, n++) { const a = i * 2.4 + 0.5, r = 0.38 + 0.3 * rr(i * 3.3);
      l.push({ g: rockGeo(0.022 + 0.014 * rr(n * 4.1), n + 950, 1, 0.9), m: M4(-0.7 + r * Math.cos(a) * 0.95, 0.17, -1.6 + r * Math.sin(a) * 0.85, rr(n) * 6, 1, 0.9), tint: 0.7 + 0.35 * rr(n) }); }
    const mo = new THREE.Mesh(mergeFacets(l), M("omMoss", "#5a6e3a")); mo.name = "moss"; G.add(mo); }
  // the crew's wider moss (crew shot only, st.moss "crew"): ragged mats of small dark tufts where one man pushes his broom and
  // the other scrubs on his knees, and a little heap of loosened moss pushed up ahead of the broom
  if (!gone) { const l: Fol = [], spots: [number, number, number, number][] = [[-0.33, -1.45, 0.5, 46], [-0.6, -2.15, 0.4, 28], [-0.95, -2.45, 0.42, 30], [0.35, -1.05, 0.4, 26], [0.55, -2.0, 0.36, 22], [-1.3, -1.0, 0.4, 24], [0.9, -0.3, 0.4, 20]];
    let n = 0; spots.forEach(([cx, cz, R, k], j) => { for (let i = 0; i < k; i++, n++) { const a = i * 2.39 + j, r = R * Math.sqrt((i + 0.5) / k) * (0.8 + 0.4 * rr(n * 2.9));
      l.push({ g: rockGeo(0.045 + 0.035 * rr(n * 4.1 + 7), n + 1700, 1, 0.3), m: M4(cx + r * Math.cos(a), 0.17, cz + r * Math.sin(a) * 0.8, rr(n) * 6, 1, 0.55), tint: 0.75 + 0.4 * rr(n * 1.3) }); } });
    for (let i = 0; i < 9; i++) l.push({ g: rockGeo(0.06 + 0.025 * rr(i + 40), i + 1800, 1, 0.8), m: M4(0.04 + 0.08 * Math.cos(i * 2.1), 0.18, -1.2 + 0.05 * Math.sin(i * 2.1), rr(i) * 6, 1), tint: 0.7 + 0.3 * rr(i * 2.7) });
    const mo = new THREE.Mesh(mergeFacets(l), M("omMoss2", "#435530")); mo.name = "moss2"; G.add(mo); }
  G.traverse((o) => { o.castShadow = false; }); return noInk(G);
};

/** the bare scar where the face hung (gone; contact review 3: a smooth stump following the old profile read as a loaf, or as
 *  the face still partly there): the cliff's own wall (face-local x = y / 5 under the edge) broken and raw where the five ledges
 *  tore away: a ragged patch of fresh, paler granite only a little proud of the wall, rough and angular (flat-shaded facets on a
 *  jittered grid, broken lips along the old joints, its outline buried in the wall), rust streaks under the rod stubs, and the
 *  caretakers' old epoxy: pale grey seams along the old joints and cracks, and collars round the stubs */
export const SCAR_Y0 = -13.6;
/** how far the broken face stands out from the wall at (y, z) (0 outside the patch), and the scar's surface x there */
const scarOut = (y: number, z: number) => {
  const h = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // the ragged outline: a rounded patch about the old face's size, its rim wandering
  const rz = 4.1 + 0.55 * Math.sin(y * 0.9 + 0.4) + 0.3 * Math.sin(y * 2.3 + 1.1), yb = SCAR_Y0 + 0.6 * Math.sin(z * 1.3 + 0.7) + 0.3 * Math.sin(z * 3.1);
  const m = sst(0, 1.6, rz - Math.abs(z)) * sst(yb, yb + 1.6, y);
  if (m <= 0) return 0;
  // broken lips along the old joints (where the ledges sat on one another), uneven along z
  let lip = 0; for (const yj of LEDGE_Y.slice(1, 5)) { const e = (y - yj + 0.25) / 0.55; lip += (0.2 + 0.12 * Math.sin(z * 1.7 + yj)) * Math.exp(-e * e) * (y > yj - 0.25 ? 1 : 0.55); }
  const c = Math.floor(y / 0.9), cz = Math.floor(z / 1.1), chunk = 0.12 * h(c, cz) + 0.07 * h(c + 7, cz + 3);
  return m * (0.12 + 0.08 * Math.sin(y * 0.7 + z * 0.5) + lip + chunk);
};
const scarX = (y: number, z: number) => Math.min(0.02, y / 5) - scarOut(y, z);
const buildScar = (): THREE.Group => { const G = new THREE.Group();
  const nz = 26, ny = 42, z0 = -5.8, z1 = 5.8, y0 = SCAR_Y0 - 1.5, y1 = -0.04, P: number[] = [], C: number[] = [];
  const fresh = new THREE.Color("#a6a39e"), deep = new THREE.Color("#6c6a67"), rust = new THREE.Color("#94603e"), wall = new THREE.Color("#8a8886"), t = new THREE.Color();
  const jit = (i: number, j: number, k: number) => { const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const vtx = (i: number, j: number): [number, number, number] => { const z = z0 + ((z1 - z0) * i) / nz + (i > 0 && i < nz ? 0.18 * jit(i, j, 1) : 0), y = y0 + ((y1 - y0) * j) / ny + (j > 0 && j < ny ? 0.14 * jit(i, j, 2) : 0);
    // outside the patch the grid is buried in the wall (it would sit in the terrain's own shadow there)
    const o = scarOut(y, z); return [scarX(y, z) - (o > 0.01 ? 0.09 * jit(i, j, 3) : 0) + (o <= 0.01 ? 0.3 : 0), y, z]; };
  // rust streaks run down the rock under the rod stubs (face-local z of each stub, and the y it starts at)
  const STUBS: [number, number][] = [[-2.2, -3.75], [0.9, -3.8], [2.6, -7.1], [-1.1, -7.05], [1.7, -9.85]];
  const colAt = (x: number, y: number, z: number) => { const o = scarOut(y, z), k = sst(0.01, 0.12, o);
    t.copy(wall).lerp(fresh, k); t.lerp(deep, k * sst(0.35, 0.08, o) * 0.4);
    for (const [sz, sy] of STUBS) if (y < sy) t.lerp(rust, 0.4 * k * Math.exp(-(((z - sz) / 0.16) ** 2)) * sst(sy - 3.5, sy - 0.2, y));
    void x; return t; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nz; i++) { const a = vtx(i, j), b = vtx(i + 1, j), c = vtx(i + 1, j + 1), d = vtx(i, j + 1);
    for (const tri of [[a, b, c], [a, c, d]]) { const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, mz = (tri[0][2] + tri[1][2] + tri[2][2]) / 3, cc = colAt(mx, my, mz);
      for (const v of tri) { P.push(...v); C.push(cc.r, cc.g, cc.b); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, smoothShade(lam("omScar5", () => ({ vertexColors: true, side: THREE.DoubleSide })), 1.6, 0.08, "omScarSm5", 1)); m.castShadow = true; m.receiveShadow = true; m.name = "scar"; G.add(m);
  // the old epoxy: pale grey seams along the old joints and a few cracks, lying on the broken rock
  const ep = M("omEpoxyOld3", "#c8c3b7"), epF = M("omEpoxyOld4", "#bab6ad").clone(); epF.side = THREE.DoubleSide;
  const onRock = (y: number, z: number, lift = 0.05) => V(scarX(y, z) - lift, y, z);
  LEDGE_Y.slice(1, 5).forEach((yj, j) => { const za = -3.0 + 0.4 * Math.sin(j * 2.1), zb = 2.8 + 0.4 * Math.sin(j * 1.3 + 1);
    const pts = Array.from({ length: 10 }, (_, k) => { const z = za + ((zb - za) * k) / 9; return onRock(yj + 0.22 + 0.14 * Math.sin(k * 1.9 + j), z, 0.025); });
    G.add(flatSeam(pts, 0.11, epF)); });
  for (const [za, ya, zb, yb] of [[-1.6, -1.2, -0.6, -3.4], [1.4, -4.4, 2.2, -6.6], [-2.4, -8.8, -1.4, -9.5], [0.4, -10.4, 1.2, -12.2]] as [number, number, number, number][]) {
    const pts = Array.from({ length: 7 }, (_, k) => { const u = k / 6; return onRock(ya + (yb - ya) * u, za + (zb - za) * u + 0.12 * Math.sin(k * 2.7), 0.025); });
    G.add(flatSeam(pts, 0.09, epF)); }
  // the rod stubs: short bent ends of the steel pins that held the lower ledges, each in a collar of old epoxy
  const iron = M("omRust2", "#8a5232");
  for (const [sz, sy] of STUBS) { const b0 = onRock(sy, sz, -0.1), b1 = b0.clone().add(V(-0.55, 0.02, 0)), b2 = b1.clone().add(V(-0.25, -0.32, 0.04));
    for (const [p, q] of [[b0, b1], [b1, b2]]) { const d = q.clone().sub(p), g = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d.length(), 8), iron); g.position.copy(p).addScaledVector(d, 0.5); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); G.add(g); }
    const col = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), epF); col.scale.set(0.1, 0.8, 0.8); col.position.copy(onRock(sy, sz, -0.005)); G.add(col); }
  G.traverse((o) => { if (o !== m) o.castShadow = false; });
  return noInk(G); };

/** a steel profiler: a post, and on it the cut steel profile (alpha-tested, facing the marker behind it, toward -z).
 *  Round-4 g14 (contact review 3, fault 25: brown posts and grained plates read as wooden boards on posts): a thin dark steel
 *  pipe on a square base plate with four bolt heads, a flat steel bar up into the plate, and two hex bolt heads through the
 *  plate on each face where it is bolted to the bar */
const buildProfiler = (h: number): THREE.Group => { const G = new THREE.Group(), steel = M("omPost2", "#3c3b3a"), bolt = M("omBolt3", "#8f5530");
  G.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, h, 12).translate(0, h / 2, 0), steel));
  G.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34).translate(0, 0.015, 0), M("omPostBase2", "#4a4744")));
  for (const [bx, bz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) G.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 6).translate(bx, 0.04, bz), steel));
  // (contact review 4, #21b: the plate was a square whose cut-out filled only 80 % of its width, so seven in a row could not be
  // big) the plane is cropped to the cut-out (texture x 28..444 of 512, mirrored): 0.812 m wide and 1 m high
  const tx = steelTex().clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = -0.812; tx.offset.x = 0.945; tx.needsUpdate = true;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.812, 1.0), new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide })); pl.rotation.y = Math.PI; pl.position.set(0.0, h + 0.42, 0); pl.userData.y0 = h + 0.42; pl.name = "plate"; G.add(pl);
  G.add(new THREE.Mesh(B(-0.03, h - 0.02, 0.008, 0.03, h + 0.2, 0.024), steel));
  for (const by of [h + 0.03, h + 0.15]) for (const bz of [-0.012, 0.03]) G.add(new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.016, 6).rotateX(Math.PI / 2).translate(0, by, bz), bolt));
  return noInk(G); };

/** a 1990s sedan (nose toward +z), its plate on the rear (toward -z): a body extruded from its side outline (bumpers, a trunk
 *  lid, a sloped rear window, the roof, the hood), dark glass all round, tail lights, four wheels */
const buildCar = (): THREE.Group => { const G = new THREE.Group(), b = new Batch(), paint = M("omCar2", "#6a7480"), glass = M("omGlass", "#2e3a44"), tire = M("omTire", "#1a1a1c"), chrome = M("omChrome", "#b8bcc2"), lamp = M("omTail", "#c02a22"), hub = M("omHub", "#9a9ea4");
  const sh = new THREE.Shape(), o: [number, number][] = [[-2.38, 0.3], [-2.42, 0.78], [-2.25, 0.96], [-1.35, 1.0], [-0.85, 1.42], [0.55, 1.44], [1.15, 1.02], [2.25, 0.88], [2.4, 0.62], [2.38, 0.3]];
  sh.moveTo(o[0][0], o[0][1]); for (const [z, y] of o.slice(1)) sh.lineTo(z, y); sh.closePath();
  const body = new THREE.ExtrudeGeometry(sh, { depth: 1.62, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 2 });
  body.rotateY(-Math.PI / 2); body.translate(0.81, 0, 0); b.add(body, paint);
  // glass: the rear window along its slope, the windscreen, the side windows (a dark band just proud of the sides)
  const slope = (z0: number, y0: number, z1: number, y1: number, w: number) => { const d = Math.hypot(z1 - z0, y1 - y0), g = new THREE.PlaneGeometry(w, d * 0.86);
    g.rotateX(-Math.PI / 2 + Math.atan2(y1 - y0, z1 - z0)); g.translate(0, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
  const rw = slope(-1.35, 1.0, -0.85, 1.42, 1.42); rw.rotateY(Math.PI); rw.translate(0, 0.015, -0.03); b.add(rw, glass);
  b.add(slope(0.55, 1.44, 1.15, 1.02, 1.42).translate(0, 0.015, 0.03), glass);
  for (const sx of [-1, 1]) b.add(B(sx * 0.88, 1.06, -1.12, sx * 0.9, 1.36, 0.78), glass);
  b.add(B(-0.92, 0.28, -2.5, 0.92, 0.42, -2.36), chrome); b.add(B(-0.92, 0.28, 2.36, 0.92, 0.42, 2.48), chrome);
  // the tail lamps: a chrome bezel round a two-tone red lens with ribs across it and a white reversing lamp at its inner end
  // (contact review 3: one flat red block read as a red card stuck on the car)
  const lampD = M("omTailD", "#7e1a16"), rev = M("omTailW", "#eae6dc");
  for (const sx of [-1, 1]) { const x0 = sx * 0.72 - 0.17, x1 = sx * 0.72 + 0.17, xi = sx > 0 ? x0 : x1;
    b.add(B(x0 - 0.02, 0.645, -2.55, x1 + 0.02, 0.855, -2.525), chrome); b.add(B(x0, 0.66, -2.565, x1, 0.84, -2.54), lampD);
    for (let k = 0; k < 3; k++) { const y = 0.672 + k * 0.058; b.add(B(Math.min(xi, xi + sx * 0.25), y, -2.575, Math.max(xi, xi + sx * 0.25), y + 0.04, -2.555).translate(sx * 0.07, 0, 0), lamp); }
    b.add(B(Math.min(xi + sx * 0.01, xi + sx * 0.07), 0.672, -2.575, Math.max(xi + sx * 0.01, xi + sx * 0.07), 0.828, -2.555), rev);
    for (const z of [-1.45, 1.45]) { b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 18).rotateZ(Math.PI / 2).translate(sx * 0.8, 0.33, z), tire); b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.23, 14).rotateZ(Math.PI / 2).translate(sx * 0.8, 0.33, z), hub); } }
  b.build(G, true);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.305, 0.152), new THREE.MeshLambertMaterial({ map: plateTex() })); pl.rotation.y = Math.PI; pl.position.set(0, 0.58, -2.56); pl.name = "plate"; G.add(pl);
  return noInk(G); };

/** a steel truss bridge (the state's bridges were Niels Nielsen's job): two green Pratt trusses on concrete abutments, a deck
 *  between them, along x; its middle at the origin, the deck's top at y 0 */
const buildBridge = (L: number): THREE.Group => { const G = new THREE.Group(), b = new Batch(), st = M("omTruss", "#4e7462"), plate = M("omTrussPl", "#5a8270"), nut = M("omTrussNut", "#3a4640"), dk = M("omDeck", "#7a7670"), con = M("omConc", "#8a857c");
  const H = 4.2, W = 3.4, n = Math.round(L / 4), pw = L / n;
  const bar = (x0: number, y0: number, x1: number, y1: number, z: number, t: number) => { const d = Math.hypot(x1 - x0, y1 - y0), g = new THREE.BoxGeometry(d, t, t); g.rotateZ(Math.atan2(y1 - y0, x1 - x0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); b.add(g, st); };
  for (const sz of [-1, 1]) { const z = sz * W / 2;
    bar(-L / 2, 0, L / 2, 0, z, 0.32); bar(-L / 2 + pw, H, L / 2 - pw, H, z, 0.28); bar(-L / 2, 0, -L / 2 + pw, H, z, 0.28); bar(L / 2, 0, L / 2 - pw, H, z, 0.28);
    for (let k = 1; k < n; k++) { const x = -L / 2 + k * pw; bar(x, 0, x, H, z, 0.2); if (k < n / 2) bar(x, H, x + pw, 0, z, 0.14); else if (k > n / 2) bar(x, H, x - pw, 0, z, 0.14); }
    for (let k = 1; k < n; k++) { const x = -L / 2 + k * pw; b.add(B(x - 0.22, -0.2, z - 0.2, x + 0.22, 0.2, z + 0.2), st); }
    // a bolted splice plate on each post's inner face at hand height, a big hex nut in its middle and four bolt heads round it
    // (contact review 4: Niels's wrench jaw hung in the air; it now sits on one of these nuts)
    const fz = z - sz * 0.1, dz = -sz;
    for (let k = 1; k < n; k++) { const x = -L / 2 + k * pw;
      b.add(B(x - 0.15, BOLT_Y - 0.17, fz, x + 0.15, BOLT_Y + 0.17, fz + dz * 0.016), plate);
      b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 6).rotateX(Math.PI / 2).translate(x, BOLT_Y, fz + dz * 0.04), nut);
      for (const [bx, by] of [[-0.1, -0.12], [0.1, -0.12], [-0.1, 0.12], [0.1, 0.12]]) b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 6).rotateX(Math.PI / 2).translate(x + bx, BOLT_Y + by, fz + dz * 0.028), nut); } }
  for (let k = 1; k < n; k++) { const x = -L / 2 + k * pw; b.add(B(x - 0.1, H - 0.1, -W / 2, x + 0.1, H + 0.1, W / 2), st); }
  b.add(B(-L / 2, -0.25, -W / 2 + 0.1, L / 2, 0, W / 2 - 0.1), dk);
  for (const sx of [-1, 1]) b.add(B(sx * L / 2 - (sx > 0 ? 0 : 2.2), -6, -W / 2 - 0.6, sx * L / 2 + (sx > 0 ? 2.2 : 0), -0.25, W / 2 + 0.6), con);
  b.build(G, true); G.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); return noInk(G); };

/** the state route sign on its post (facing -z), its plate's middle at `h` */
const buildRouteSign = (h: number): THREE.Group => { const G = new THREE.Group(), post = M("omSignPost", "#8a8c90");
  G.add(new THREE.Mesh(B(-0.05, 0, -0.03, 0.05, h + 0.3, 0.05), post));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshLambertMaterial({ map: routeTex() })); s.rotation.y = Math.PI; s.position.set(0, h, -0.06); G.add(s);
  G.add(new THREE.Mesh(B(-0.39, h - 0.39, -0.055, 0.39, h + 0.39, -0.03), M("omSignBack", "#9a9ca0")));
  return noInk(G); };

const asphaltTex = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 1024; const g = c.getContext("2d")!; g.fillStyle = "#4a4a4c"; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(Math.random() * 256, Math.random() * 1024, 2, 2); }
  g.fillStyle = "#e0c040"; g.fillRect(122, 0, 5, 1024); g.fillRect(131, 0, 5, 1024); g.fillStyle = "#e8e8e2"; g.fillRect(12, 0, 6, 1024); g.fillRect(238, 0, 6, 1024);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** the lake's own shore function in GLSL: the same as place.ts lakeQ (1 = about the shore), wobble included */
const LAKEQ_GLSL = `float lkQ(vec2 p){ vec2 e = (p - vec2(${LAKE.x.toFixed(1)}, ${LAKE.z.toFixed(1)})) / vec2(${LAKE.rx.toFixed(1)}, ${LAKE.rz.toFixed(1)}); float an = atan(e.y, e.x);
  float wS = smoothstep(-40.0, 20.0, p.y);
  return length(e) / (1.0 + wS * (0.11 * sin(3.0 * an + 1.0) + 0.06 * sin(5.0 * an + 2.3) + 0.035 * sin(11.0 * an + 0.4))
    + (1.0 - wS) * (0.042 * sin(7.0 * an + 0.7) + 0.03 * sin(13.0 * an + 1.9) + 0.02 * sin(23.0 * an + 0.3) + 0.012 * sin(37.0 * an + 2.1))); }`;
/** calm lake water: the sky's colour mirrored more at grazing angles, slow broad ripples and a fine ruffle (faded out before they
 *  alias), darker over the deep middle, a pale line at the shore */
const lakeMat = () => { const U = { uTime: { value: 0 }, uSky: { value: new THREE.Color("#a8c4dc") }, uDeep: { value: new THREE.Color("#24424a") }, uShal: { value: new THREE.Color("#4a6a5a") } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec3 uSky; uniform vec3 uDeep; uniform vec3 uShal;\n${NOISE}\n${LAKEQ_GLSL}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vWP.xz; vec3 V = normalize(cameraPosition - vWP); float q = lkQ(p);
    float r1 = sgF(p * 0.06 + vec2(uTime * 0.02, uTime * 0.013)), r2 = sgF(p * 0.7 + vec2(-uTime * 0.11, uTime * 0.07));
    float fine = 1.0 - smoothstep(0.2, 0.9, fwidth(p.x * 0.7) + fwidth(p.y * 0.7));
    float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
    vec3 body = mix(uDeep, uShal, smoothstep(0.75, 1.0, q));
    vec3 col = mix(body, uSky, 0.25 + 0.55 * fres) * (0.9 + 0.16 * r1 + 0.1 * (r2 - 0.5) * fine);
    // (contact review 4, #16: the lake read as one flat plane) long ripple bands across the water, fading out before they alias,
    // pale glints on the crests, and the woods along the south, east and west shores mirrored in it: a dark spruce green that
    // thickens toward the shore and breaks into vertical streaks and slivers where the ripples move it
    float fb = 1.0 - smoothstep(0.25, 0.8, fwidth(p.y * 1.1));
    float rb = sgF(vec2(p.x * 0.11, p.y * 1.1 + uTime * 0.18)), rc = sgF(vec2(p.x * 0.3 + uTime * 0.05, p.y * 2.6 - uTime * 0.1));
    col *= 1.0 + fb * (0.22 * (rb - 0.5) + 0.1 * (rc - 0.5) * (1.0 - smoothstep(0.2, 0.6, fwidth(p.y * 2.6))));
    col += uSky * 0.16 * fb * smoothstep(0.62, 0.86, rc) * (0.4 + 0.6 * fres);
    // far water, where the small ripples have faded: broad lanes and patches of wind-ruffled water, lighter toward the horizon
    float dd = length(cameraPosition - vWP);
    float wl = sgF(vec2(p.x * 0.028, p.y * 0.11 + uTime * 0.02)), wp = sgF(vec2(p.x * 0.09 + 5.0, p.y * 0.35));
    col *= 0.86 + 0.34 * wl + 0.12 * (wp - 0.5) * (1.0 - smoothstep(0.3, 1.2, fwidth(p.y * 0.35)));
    col = mix(col, uSky * 1.05, 0.3 * smoothstep(60.0, 520.0, dd));
    // the woods mirrored: the ray bouncing off this bit of water rises at slope V.y / |V.xz|; where it meets the far woods (south, east
    // and west of the lake, up to a spruce's height) the water shows dark spruce, thicker the nearer the woods
    vec2 dh = normalize(p - cameraPosition.xz); float sl = V.y / max(length(V.xz), 0.001), wood = 0.0;
    for (int k = 0; k < 7; k++) { float s = 22.0 + 52.0 * float(k) * (1.0 + 0.18 * float(k)); vec2 p2 = p + dh * s; float q2 = lkQ(p2);
      wood += smoothstep(0.99, 1.07, q2) * smoothstep(-45.0, -5.0, p2.y) * (1.0 - smoothstep(9.0 + 9.0 * sgF(vec2(p2.x * 0.8, 1.7)), 17.0 + 11.0 * sgF(vec2(p2.x * 0.8, 1.7)), sl * s)) / 7.0; }
    float stk = smoothstep(0.25, 0.7, sgF(vec2(p.x * 0.3, p.y * 0.022 + 2.0))) * (0.55 + 0.45 * smoothstep(0.3, 0.65, sgF(vec2(p.x * 0.2, p.y * 1.8 + uTime * 0.12))));
    col = mix(col, vec3(0.1, 0.22, 0.15), clamp(wood * 4.5, 0.0, 1.0) * (0.55 + 0.45 * stk) * (0.6 + 0.4 * fres));
    diffuseColor.rgb = col; }`); };
  return { mat: m, U }; };

export type NotchSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; face: THREE.Group; ledges: THREE.Group; rodsOn: THREE.Group; rodsGone: THREE.Group; scar: THREE.Group;
  lake: ReturnType<typeof lakeMat>; profilers: THREE.Group[]; markers: THREE.Mesh[]; car: THREE.Group; sign: THREE.Group; clouds: THREE.Mesh[]; plaza: THREE.Group; bridge: THREE.Group; knobWood: THREE.Group };
export function buildNotch(): NotchSet {
  const G = new THREE.Group(), ox = SET.notch[0];
  // ---- the ground: a coarse sheet out to the ranges, fine sheets over the cliff top and over the lake and the plaza (the
  // coarse one sunk a little under them, so it never shows through) ----
  const gm = smoothShade(lam("omGround", () => ({ vertexColors: true })), 0.08, 0.16, "omGroundSm");
  const inCliff = (x: number, z: number) => x > -150 && x < 200 && z > 700 && z < 1150, inVal = (x: number, z: number) => x > -150 && x < 90 && z > -240 && z < 400;
  { const g = groundSheet(-1600, 1600, -1000, 2600, 260, 300, (x, z) => (inCliff(x + 8, z) && inCliff(x - 8, z) ? 14 : inVal(x + 10, z) && inVal(x - 10, z) ? (Math.hypot(x - KNOB.x, z - KNOB.z) < 40 ? 8 : 1.5) : 0)); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  { const g = groundSheet(-150, 200, 700, 1150, 420, 540, () => 0); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.castShadow = true; G.add(m); }
  { const g = groundSheet(-150, 90, -240, 400, 160, 400, () => 0); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  // ---- skies ----
  const skies = { summer: skyCyl(G, "summer", "#4f86c8", ox, 400, 3000, 3600, -600), grey: skyCyl(G, "grey", "#8a9298", ox, 400, 3000, 3600, -600) } as Record<SkyKind, THREE.Mesh>;
  // ---- the lake ----
  const lake = lakeMat(); { const w = new THREE.Mesh(new THREE.PlaneGeometry(LAKE.rx * 3.2, LAKE.rz * 2.9).rotateX(-Math.PI / 2), lake.mat); w.position.set(ox + LAKE.x, 0, LAKE.z); w.receiveShadow = false; G.add(w); }
  // ---- the face, its rods, the scar ----
  const face = new THREE.Group(); face.position.set(ox + FACE.x, FACE.y, FACE.z); G.add(face);
  const ledges = buildLedges();
  // the forehead's top, face-local, found by a ray straight down onto its block (the crack, its anchors and the cables lie on it)
  // (a two-sided stand-in of its geometry: the block's own faces are wound so a ray from above meets their back)
  const surf = (() => { const rc = new THREE.Raycaster(), L0 = new THREE.Mesh((ledges.children[0] as THREE.Mesh).geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), dn = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3();
    return (x: number, z: number) => { o.set(x, 3, z); rc.set(o, dn); const h = rc.intersectObject(L0, false)[0]; return h && h.point.y > -1.2 ? h.point.y : null; }; })();
  const rodsOn = buildRods(false, surf), rodsGone = buildRods(true), scar = buildScar(); face.add(ledges, rodsOn, rodsGone, scar);
  // ---- pines: on the valley floor round the lake (not in it, not on the road or the plaza, not where the cameras work) and
  // up the mountain's lower slopes; a band along the cliff's foot ----
  { const fol: Fol = [], bark: Fol = [];
    // (the woods come down close to the south, east and west shores, raggedly; the north shore keeps its open ground)
    const keep = (x: number, z: number) => { const q = lakeQ(x, z); if (q < 1.25 - (0.13 + 0.08 * Math.sin(x * 0.13 + z * 0.09)) * sst(-40, 20, z)) return false;
      if (Math.abs(x - ROAD.x) < 12) return false; if (Math.abs(x - PLAZA.x) < PLAZA.hx + 16 && Math.abs(z - PLAZA.z) < PLAZA.hz + 30) return false;
      if (Math.abs(x - SURVEY.x) < 26 && z - SURVEY.z < 30 && z - SURVEY.z > -50) return false; // the surveyors' knob and the camera at its foot
      if (z < -205 && z > -330 && Math.abs(x + 8) < 60) return false; // behind the plaza's cameras
      if (Math.abs(x - ROAD.carX) < 16 && z < -30 && z > -110) return false;
      if (Math.abs(x - BRIDGE.x) < BRIDGE.L / 2 + 14 && Math.abs(z - BRIDGE.z) < 14) return false;
      return true; };
    let n = 0;
    for (let i = 0; i < 14000 && n < 3600; i++) { const x = -420 + rr(i * 3.1) * 820, z = -420 + rr(i * 7.3 + 1) * 1700, y = groundY(x, z), e = 3;
      const s = Math.hypot(groundY(x + e, z) - groundY(x - e, z), groundY(x, z + e) - groundY(x, z - e)) / (2 * e);
      // never on a ledge of Cannon's cliff (a wall above or below would slice it): the slope over 8 m round it must be gentle too
      if (x > -160 && x < 200 && z > 680 && z < 1160 && y > 30 && Math.hypot(groundY(x + 8, z) - groundY(x - 8, z), groundY(x, z + 8) - groundY(x, z - 8)) / 16 > 0.7) continue;
      if (s > 1.25 || y > 640 || (y > 330 && (x < 22 && Math.abs(z - FACE.z) < 40)) || !keep(x, z)) continue; const sc = 0.9 + 0.8 * rr(i * 2.2), [f, t] = pineGeo(14 * sc, 3.2 * sc, (i % 23) + 3);
      fol.push({ g: f, m: M4(ox + x, y - 0.4, z, rr(i) * 6), tint: 0.75 + 0.3 * rr(i * 5) }); bark.push({ g: t, m: M4(ox + x, y - 0.4, z, rr(i) * 6) }); n++; }
    // the far valley and the ridges closing its two ends (contact review 4: past the near woods the floor was bare and striped):
    // bigger, sparser pines out to the far ends, none on steep rock or the high tops
    for (let i = 0, m = 0; i < 16000 && m < 2600; i++) { const north = i % 3 === 0, x = -640 + rr(i * 5.9 + 3) * 980, z = north ? -1000 + rr(i * 2.7 + 8) * 580 : 1280 + rr(i * 3.3 + 5) * 1150, y = groundY(x, z), e = 4;
      if (y > 560 || !keep(x, z)) continue; if (x > -20 && z > 1100 && z < 1700) continue; // not on Cannon's walls behind the face
      const s = Math.hypot(groundY(x + e, z) - groundY(x - e, z), groundY(x, z + e) - groundY(x, z - e)) / (2 * e); if (s > 0.9) continue;
      const sc = 1.1 + 0.9 * rr(i * 4.1), [f, t] = pineGeo(14 * sc, 3.4 * sc, (i % 23) + 4);
      fol.push({ g: f, m: M4(ox + x, y - 0.5, z, rr(i * 0.7) * 6), tint: 0.72 + 0.3 * rr(i * 6.1) }); bark.push({ g: t, m: M4(ox + x, y - 0.5, z, rr(i * 0.7) * 6) }); m++; }
    const a = new THREE.Mesh(mergeFacets(fol), lam("omPine", () => ({ color: "#3a5a3c", vertexColors: true, flatShading: true }))); a.castShadow = false; a.receiveShadow = false; G.add(a);
    const b2 = new THREE.Mesh(mergeFacets(bark), lam("omBark", () => ({ color: "#4a3c30", vertexColors: true, flatShading: true }))); G.add(b2); }
  // ---- spruce on Cannon's top behind the face (contact review 3: a bare flat top read as a table): a ragged wood from 22 m
  // behind the forehead's edge inland, none where the cliff top is steep ----
  { const fol: Fol = [], bark: Fol = [];
    for (let i = 0, n = 0; i < 3000 && n < 170; i++) { const z = 730 + rr(i * 4.7 + 9) * 260, x = 18 + Math.pow(rr(i * 2.3 + 4), 0.8) * 110, y = groundY(x, z), e = 2;
      if (x < 22 + 10 * rr(i * 8.1) || y < 300) continue; const s2 = Math.hypot(groundY(x + e, z) - groundY(x - e, z), groundY(x, z + e) - groundY(x, z - e)) / (2 * e); if (s2 > 0.6) continue;
      const sc = 0.55 + 0.45 * rr(i * 3.9), [f, t] = pineGeo(14 * sc, 3.4 * sc, (i % 23) + 5);
      fol.push({ g: f, m: M4(ox + x, y - 0.4, z, rr(i * 1.3) * 6), tint: 0.7 + 0.3 * rr(i * 5.5) }); bark.push({ g: t, m: M4(ox + x, y - 0.4, z, rr(i * 1.3) * 6) }); n++; }
    G.add(new THREE.Mesh(mergeFacets(fol), lam("omPine", () => ({ color: "#3a5a3c", vertexColors: true, flatShading: true }))), new THREE.Mesh(mergeFacets(bark), lam("omBark", () => ({ color: "#4a3c30", vertexColors: true, flatShading: true })))); }
  // ---- a wood over the surveyors' knob, shown only in the views from far above (contact review 4, new 9: from the brow its
  // bare grey dome read as a dark lump or a hole in the forest); the 1805 shots on the knob itself never see it ----
  const knobWood = new THREE.Group(); knobWood.visible = false; G.add(knobWood);
  { const fol: Fol = [], bark: Fol = [];
    for (let i = 0, n = 0; i < 900 && n < 260; i++) { const a = rr(i * 4.3 + 21) * 6.283, d = Math.sqrt(rr(i * 6.1 + 3)) * (i % 2 ? KNOB.r1 + 2 : KNOB.r1 + 10), x = KNOB.x + Math.cos(a) * d, z = KNOB.z + Math.sin(a) * d, y = groundY(x, z);
      const sc = 0.85 + 0.55 * rr(i * 2.9), [f, t] = pineGeo(13 * sc, 3.8 * sc, (i % 23) + 6);
      fol.push({ g: f, m: M4(ox + x, y - 0.6, z, rr(i * 1.9) * 6), tint: 0.72 + 0.3 * rr(i * 3.7) }); bark.push({ g: t, m: M4(ox + x, y - 0.6, z, rr(i * 1.9) * 6) }); n++; }
    knobWood.add(new THREE.Mesh(mergeFacets(fol), lam("omPine", () => ({ color: "#3a5a3c", vertexColors: true, flatShading: true }))), new THREE.Mesh(mergeFacets(bark), lam("omBark", () => ({ color: "#4a3c30", vertexColors: true, flatShading: true })))); }
  // ---- the surveyors' knob: granite blocks lying on the apron round its foot ----
  { const l: Fol = [], scrub: Fol = [], e = 1.0;
    for (let i = 0, n = 0; i < 4000 && n < 70; i++) { const a = rr(i * 3.7 + 11) * 6.283, d = 7 + rr(i * 5.3 + 2) * 14, x = KNOB.x + Math.cos(a) * d, z = KNOB.z + Math.sin(a) * d, y = groundY(x, z);
      const gx = (groundY(x + e, z) - groundY(x - e, z)) / (2 * e), gz = (groundY(x, z + e) - groundY(x, z - e)) / (2 * e), sl = Math.hypot(gx, gz); if (y > 3.0 + KNOB.h * 0.35 || sl > 1.6) continue; // on its apron only (none stuck on the steep rock)
      const nl = Math.hypot(gx, 1, gz), r = 0.3 + 0.8 * rr(i * 2.9) * rr(i * 1.1 + 5), k = 0.3 * r;
      l.push({ g: roundRock(r, i + 1400, 0.62), m: new THREE.Matrix4().compose(V(ox + x + (gx / nl) * k, y - k / nl, z + (gz / nl) * k), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4 * rr(i), rr(i * 1.7) * 6.28, 0.4 * rr(i * 2.1))), V(1, 1, 1)), tint: 0.85 + 0.25 * rr(i * 4.3) }); n++; }
    // the lip on the side facing the cliff's viewers' camera (south, -z): a rubble of granite blocks set into the top of its
    // steep face, below the surveyors' feet (on the long lens this strip fills the bottom of the frame: bare it read as dead
    // ground)
    { const ax = Math.atan2(FACE.x - KNOB.x, FACE.z - KNOB.z) + Math.PI;
      for (let i = 0; i < 260; i++) { const a = ax + (rr(i * 6.1 + 3) - 0.5) * 1.3, dir = [Math.sin(a), Math.cos(a)];
        let k = 0; while (k < 20 && groundY(KNOB.x + dir[0] * k, KNOB.z + dir[1] * k) - groundY(KNOB.x + dir[0] * (k + 0.5), KNOB.z + dir[1] * (k + 0.5)) < 0.25) k += 0.25;
        // (contact review 4: big flat-faceted blocks here read as crumpled paper and dwarfed the men: small rounded stones now,
        // with scrub between them, below)
        const d = k + 0.3 + rr(i * 2.7) * 3.6, x = KNOB.x + dir[0] * d, z = KNOB.z + dir[1] * d, y = sheetY(x, z), r = 0.09 + 0.2 * rr(i * 4.4 + 1);
        if (i % 3 === 0 && d > k + 1.6) { const [f2] = pineGeo(0.4 + 0.45 * rr(i * 3.3), 0.24 + 0.16 * rr(i * 1.9), (i % 19) + 7); scrub.push({ g: f2, m: M4(ox + x, y - 0.1, z, rr(i) * 6), tint: 0.85 + 0.25 * rr(i * 2.2) }); continue; }
        l.push({ g: roundRock(r, i + 1700, 0.66), m: new THREE.Matrix4().compose(V(ox + x, y - 0.3 * r, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3 * rr(i * 3.1), rr(i * 1.9) * 6.28, 0.3 * rr(i * 2.3))), V(1, 1, 1)), tint: 0.8 + 0.3 * rr(i * 5.1) }); } }
    // and a close cluster of small stones and low spruce scrub on the steep top of the slope right under the surveyors, where
    // the camera at the knob's foot sees it (contact review 4: there it was bare dark ground once the big blocks went); none
    // nearer the brink than 0.9 m, so nothing rises in front of their feet
    { const ax = Math.atan2(FACE.x - KNOB.x, FACE.z - KNOB.z) + Math.PI;
      for (let i = 0; i < 320; i++) { const a = ax + (rr(i * 3.9 + 41) - 0.5) * 0.34, dir = [Math.sin(a), Math.cos(a)];
        let k = 0; while (k < 20 && groundY(KNOB.x + dir[0] * k, KNOB.z + dir[1] * k) - groundY(KNOB.x + dir[0] * (k + 0.5), KNOB.z + dir[1] * (k + 0.5)) < 0.25) k += 0.25;
        const d = k + 0.9 + Math.pow(rr(i * 5.7 + 2), 1.4) * 3.4, x = KNOB.x + dir[0] * d, z = KNOB.z + dir[1] * d, y = sheetY(x, z);
        if (i % 3 === 0) { const [f2] = pineGeo(0.32 + 0.3 * rr(i * 2.3), 0.2 + 0.12 * rr(i * 4.9), (i % 17) + 9); scrub.push({ g: f2, m: M4(ox + x, y - 0.05, z, rr(i * 1.7) * 6), tint: 0.8 + 0.3 * rr(i * 3.1) }); continue; }
        const r = 0.08 + 0.17 * rr(i * 6.6 + 4);
        l.push({ g: roundRock(r, i + 2300, 0.66), m: new THREE.Matrix4().compose(V(ox + x, y - 0.3 * r, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3 * rr(i * 2.1), rr(i * 1.3) * 6.28, 0.3 * rr(i * 3.7))), V(1, 1, 1)), tint: 0.85 + 0.3 * rr(i * 7.1) }); } }
    const m = new THREE.Mesh(mergeSmooth(l), smoothShade(lam("omKnobRk2", () => ({ color: "#94918b", vertexColors: true })), 2.2, 0.13, "omKnobRkSm2", 1)); m.castShadow = false; m.receiveShadow = true; G.add(m);
    if (scrub.length) { const sc = new THREE.Mesh(mergeFacets(scrub), lam("omShrub", () => ({ color: "#3e5a34", vertexColors: true }))); sc.castShadow = false; G.add(sc); } }
  // ---- boulders along the shore and the talus at the cliff's foot ----
  { const l: Fol = []; for (let i = 0; i < 260; i++) { const a = rr(i * 4.1) * 6.283, k = 1.05 + 0.25 * rr(i * 2.9), x0 = LAKE.x + Math.cos(a) * LAKE.rx * k, z0 = LAKE.z + Math.sin(a) * LAKE.rz * k, wb = lakeWob(x0, z0), x = LAKE.x + (x0 - LAKE.x) * wb, z = LAKE.z + (z0 - LAKE.z) * wb;
      if (Math.abs(x - PLAZA.x) < PLAZA.hx + 2 && Math.abs(z - PLAZA.z) < PLAZA.hz + 14) continue; if (Math.abs(x - BRIDGE.x) < BRIDGE.L / 2 + 4 && Math.abs(z - BRIDGE.z) < 6) continue; const s = 0.4 + 1.2 * rr(i * 1.7); l.push({ g: roundRock(s, i + 200, 0.6), m: M4(ox + x, groundY(x, z) - s * 0.25, z, rr(i) * 6), tint: 0.9 + 0.2 * rr(i * 3) }); }
    // (contact review 4: flat-faceted rocks read as crumpled paper: rounded, weathered boulders)
    G.add(new THREE.Mesh(mergeSmooth(l), smoothShade(lam("omBoulder2", () => ({ color: "#9a9088", vertexColors: true })), 1.6, 0.1, "omBoulderSm2", 1))); }
  // ---- sedge and rushes along the whole shore (contact review 4, #16: ruled, bare shores): clumps of thin blades leaning out,
  // thickest where the shore bends in, set on the sheet's own height at the water's edge ----
  { const l: Fol = []; let n = 0;
    for (let i = 0; i < 6000 && n < 1500; i++) { const a = rr(i * 5.3 + 3) * 6.283, k = 0.93 + 0.2 * rr(i * 2.3 + 1), wb = lakeWob(LAKE.x + Math.cos(a) * LAKE.rx, LAKE.z + Math.sin(a) * LAKE.rz),
        x = LAKE.x + Math.cos(a) * LAKE.rx * k * wb, z = LAKE.z + Math.sin(a) * LAKE.rz * k * wb, y = groundY(x, z);
      if (y < 0.02 || y > 0.9) continue; if (Math.abs(x - PLAZA.x) < PLAZA.hx + 2 && Math.abs(z - PLAZA.z) < PLAZA.hz + 14) continue; if (Math.abs(x - BRIDGE.x) < BRIDGE.L / 2 + 4 && Math.abs(z - BRIDGE.z) < 6) continue;
      const nb = 5 + Math.floor(rr(i * 1.9) * 4), hh = 0.4 + 0.55 * rr(i * 3.1), sp = 0.12 + 0.25 * rr(i * 4.7);
      for (let j = 0; j < nb; j++) { const h = hh * (0.6 + 0.6 * rr(i * 7.7 + j)), ang = rr(i * 9.1 + j * 3.3) * 6.283, tl = 0.18 + 0.32 * rr(i * 2.9 + j * 5.1);
        const g = new THREE.ConeGeometry(0.03, h, 3, 1); g.translate(0, h / 2, 0);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(ang) * tl, 0, Math.cos(ang) * tl, "XYZ"));
        l.push({ g, m: new THREE.Matrix4().compose(V(ox + x + Math.cos(ang) * sp * rr(j + i), y - 0.05, z + Math.sin(ang) * sp * rr(j + i * 2)), q, V(1, 1, 1)), tint: 0.7 + 0.5 * rr(i * 1.3 + j) }); }
      n++; }
    const se = new THREE.Mesh(mergeFacets(l), lam("omSedge", () => ({ color: "#5c6a32", vertexColors: true, flatShading: true }))); se.castShadow = false; se.receiveShadow = false; G.add(se); }
  const markers: THREE.Mesh[] = [];
  // ---- the plaza: granite pavers, a low stone wall on the lake side, the markers, the seven profilers ----
  const plaza = new THREE.Group(); G.add(plaza);
  { const pav = smoothShade(lam("omPaver", () => ({ color: "#b4aca2" })), 1.6, 0.06, "omPaverSm"); const pad = new THREE.Mesh(B(PLAZA.x - PLAZA.hx, PLAZA.y - 0.4, PLAZA.z - PLAZA.hz, PLAZA.x + PLAZA.hx, PLAZA.y + 0.02, PLAZA.z + PLAZA.hz), pav); pad.position.x += ox; pad.receiveShadow = true; plaza.add(pad);
    const wall = new THREE.Mesh(B(PLAZA.x - PLAZA.hx, PLAZA.y - 0.2, PLAZA.z + PLAZA.hz - 0.5, PLAZA.x + PLAZA.hx, PLAZA.y + 0.55, PLAZA.z + PLAZA.hz), smoothShade(lam("omWall", () => ({ color: "#8e867c" })), 1.4, 0.1, "omWallSm")); wall.position.x += ox; wall.castShadow = true; wall.receiveShadow = true; plaza.add(wall);
    // the cap: a speckled granite top (the quarter stands on it in two close-ups; contact review 2: a plain flat top was dead ground)
    { const cap = new THREE.Mesh(new THREE.PlaneGeometry(2 * PLAZA.hx, 0.5), new THREE.MeshLambertMaterial({ map: texRep(graniteTex(), (2 * PLAZA.hx) / 0.08, 0.5 / 0.08) })); cap.rotation.x = -Math.PI / 2; cap.position.set(ox + PLAZA.x, PLAZA.y + 0.5505, PLAZA.z + PLAZA.hz - 0.25); cap.receiveShadow = true; plaza.add(cap); }
    // its near face laid in coursed granite blocks with dark joints (contact review 2: the bare face read as a featureless plane)
    { const wb = new Batch(), ms = ["#9a9288", "#8a8379", "#a39b90", "#938b80"].map((c, i) => smoothShade(lam("omWallBlk" + i, () => ({ color: c })), 2.2, 0.08, "omWallBlkSm" + i)), zf = PLAZA.z + PLAZA.hz - 0.5, gap = 0.012;
      for (let row = 0; row < 3; row++) { const y0 = PLAZA.y - 0.2 + row * 0.25; let x = PLAZA.x - PLAZA.hx + (row % 2) * 0.3, k = row * 17;
        while (x < PLAZA.x + PLAZA.hx - 0.05) { const L = Math.min(0.38 + 0.4 * rr(k * 3.7 + 1), PLAZA.x + PLAZA.hx - x); wb.add(B(ox + x + gap / 2, y0 + gap / 2, zf - 0.025, ox + x + L - gap / 2, y0 + 0.25 - gap / 2, zf + 0.01), ms[Math.floor(rr(k * 5.3) * 4) % 4]); x += L; k++; } }
      wb.add(B(ox + PLAZA.x - PLAZA.hx, PLAZA.y - 0.2, zf - 0.014, ox + PLAZA.x + PLAZA.hx, PLAZA.y + 0.549, zf - 0.006), M("omMortar", "#4a443e")); wb.build(plaza, true); }
    const ft = new THREE.MeshLambertMaterial({ map: footTex() }), bronze = M("omMarker", "#6a4e2a"); for (const x of PROFILERS) { const mk = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.025, 0.42), [bronze, bronze, ft, bronze, bronze, bronze]); mk.position.set(ox + x, PLAZA.y + 0.02, PLAZA.rowZ - PLAZA.markD); plaza.add(mk); markers.push(mk); } }
  const profilers = PROFILERS.map((x, i) => { const p = buildProfiler(1.85 + 0.04 * (i % 3)); p.position.set(ox + x, PLAZA.y, PLAZA.rowZ); plaza.add(p); return p; });
  noInk(plaza);
  // ---- the highway, the parked car, the route sign ----
  { const g = new THREE.PlaneGeometry(ROAD.w, 1400, 1, 280); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    // (contact review 3, R2-29: where Cannon's foot reaches the road's line, z ~760-830 and past 880, the road sheet climbed the
    // cliff wall, and its white edge lines and yellow centre line read as straight waterfall streaks down the rock) the road
    // keeps to its own bed (1.8 + 0.002 z) and runs on under the rock there, out of sight
    for (let i = 0; i < p.count; i++) { const x = ROAD.x + p.getX(i), z = p.getZ(i) + 200; p.setXYZ(i, ox + x, Math.min(groundY(x, z), 2.3 + 0.002 * z) + 0.06, z); } g.computeVertexNormals();
    const t = asphaltTex(); t.repeat.set(1, 140); const m = new THREE.Mesh(g, lam("omRoad", () => ({ map: t }))); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  const bridge = buildBridge(BRIDGE.L); bridge.position.set(ox + BRIDGE.x, BRIDGE.y, BRIDGE.z); G.add(bridge);
  const car = buildCar(); car.position.set(ox + ROAD.carX, groundY(ROAD.carX, ROAD.carZ) + 0.06, ROAD.carZ); G.add(car);
  const sign = buildRouteSign(2.1); sign.position.set(ox + ROAD.signX, groundY(ROAD.signX, ROAD.signZ), ROAD.signZ); G.add(sign);
  // the road's verge (contact review 4, #14: the route-sign picture was bare mown lawn): a gravel shoulder beside the asphalt, a
  // galvanized guard rail on steel posts along its outer edge, a patch of gravel round the sign's foot, and stones on the shoulder
  { const gx0 = ROAD.x + ROAD.w / 2 - 0.2, gx1 = gx0 + 3.1, z0 = -110, z1 = -10, nz = 50, g = new THREE.PlaneGeometry(gx1 - gx0, z1 - z0, 4, nz); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = gx0 + (p.getX(i) + (gx1 - gx0) / 2), z = z0 + (p.getZ(i) + (z1 - z0) / 2) + 0; p.setXYZ(i, ox + x + 0.18 * Math.sin(z * 0.37), groundY(x, z) + 0.035, z); }
    g.computeVertexNormals(); const gm = new THREE.Mesh(g, M("omGravel", "#a39a8a")); gm.receiveShadow = true; gm.layers.set(NOINK); G.add(gm);
    const ap = new THREE.Mesh(new THREE.CircleGeometry(1.1, 18).rotateX(-Math.PI / 2).scale(1.3, 1, 1), M("omGravel2", "#9a9182")); ap.position.set(ox + ROAD.signX, groundY(ROAD.signX, ROAD.signZ) + 0.03, ROAD.signZ); ap.layers.set(NOINK); G.add(ap);
    const rail = new THREE.Group(), rx = gx1 + 0.45, steel = M("omGuardRail", "#b9bec3"), post = M("omGuardPost", "#6c7076");
    for (let z = z0; z <= z1; z += 2) { const y = groundY(rx, z), pm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.1), post); pm.position.set(ox + rx, y + 0.4, z); rail.add(pm); }
    for (let z = z0; z < z1; z += 4) { const y = groundY(rx, z + 2), bm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 4.02), steel); bm.position.set(ox + rx - 0.08, y + 0.66, z + 2); rail.add(bm);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 4.02), steel); rib.position.set(ox + rx - 0.1, y + 0.66, z + 2); rail.add(rib); }
    rail.traverse((o) => { o.castShadow = false; }); rail.layers.set(NOINK); rail.traverse((o) => o.layers.set(NOINK)); G.add(rail); }
  // ---- the cloud bank (May 2003): soft grey cloud cards across the mountainside, turned to the lake ----
  const clouds: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) { const tx = cloudHD(40 + i, { lit: "#d4d8da", mid: "#bcc2c6", shade: "#a2a8ae" }), w = 520 + 160 * rr(i * 3.3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.92, depthWrite: false, fog: true }));
    m.position.set(ox - 260 + 90 * i + 40 * rr(i), 180 + 70 * (i % 3) + 30 * rr(i * 7), 640 + 60 * (i % 2)); m.renderOrder = 4; m.visible = false; m.layers.set(NOINK); G.add(m); clouds.push(m); }
  void CLOUD_DAY;
  noInk(G);
  return { group: G, skies, face, ledges, rodsOn, rodsGone, scar, lake, profilers, markers, car, sign, clouds, plaza, bridge, knobWood };
}
