// The John J. Clark sets (place.ts says where). Built to the background rules: sets carry no ink line (NOINK), no tiled
// bitmap on the ground (seamless value noise in world space over vertex colour), rock faces are round domes with soft
// mottling (no strata, no cracks, no facets), shrubs are upright clumps, every post reaches the ground, nothing floats, the
// sky is closed, the road is drawn per pixel (never vertex colour on a coarse grid).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, brick } from "../bridge/paint";
import { bushGeo, rockGeo, mergeFacets } from "../bridge/scenery";
import { M, noInk, sheet, shadowAll } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, groundY, floorY, rockH, ROAD, roadZ, CRADLE, WAG, MEM, MARK, PSIGN, ROOM, DESK, COTS, COT, CHART, SAMPLER, FLAGS, WINDOWS, WINSZ } from "./place";
import { rep, desertSkyTex, windowTex, winterWindowTex, markerTex, parkSignTex, plaqueTex, flagTex, samplerTex, quiltTex, babyTex, chartTex } from "./cpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string, cast = true) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); if (!cast) a.castShadow = false; a.layers.set(NOINK); G.add(a); };
const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };

/** the road's look, switched per shot: 0 = 1915's rough dirt track with two wheel ruts, 1 = today's paved park road */
export const ROADU = { uPaved: { value: 0 } };
/** the road, per pixel (desert set at the origin): soft wandering edges in 1915; today a grey asphalt band with a double
 *  yellow centre line and pale shoulders */
const ROADGLSL = `{ float rx = vSgP.x, rz = vSgP.z - (${ROAD.z.toFixed(2)}) - 0.6 * sin(rx * 0.013);
    float wob = 0.3 * (sgF(vec2(rx * 0.3, 1.7)) - 0.5) + 0.14 * (sgF(vec2(rx * 1.3, 5.2)) - 0.5);
    float inX = step(${ROAD.x0.toFixed(1)}, rx) * step(rx, ${ROAD.x1.toFixed(1)}) * smoothstep(0.93, 0.98, normalize(vSgN).y);
    if (uPaved < 0.5) {
      // 1915 (Clark review 2): the track reads as a road: a paler, greyer band of packed dirt with soft wandering edges, two
      // broad wheel ruts that wander, change width and fade in and out in patches along their length (never two ruled lines),
      // and a trodden hoof path down the middle; pebbles pressed into it
      float rk = (1.0 - smoothstep(${(ROAD.hw - 0.6).toFixed(2)}, ${(ROAD.hw + 0.7).toFixed(2)}, abs(rz) + 1.6 * wob)) * inX;
      vec3 dirt = ${lin("#dcc4a2")} * (1.0 + 0.1 * (sgF(vSgP.xz * 0.7) - 0.5) + 0.06 * (sgF(vSgP.xz * 3.1) - 0.5));
      float ru = 0.0; for (int i = 0; i < 2; i++) { float fi = float(i);
        float c = (i == 0 ? -0.8 : 0.8) + 0.09 * (sgF(vec2(rx * 0.35, fi * 9.0)) - 0.5) + 0.05 * (sgF(vec2(rx * 1.7, fi * 4.0 + 2.0)) - 0.5);
        float w = 0.13 + 0.09 * sgF(vec2(rx * 0.5, fi * 3.0 + 7.0));
        float k = smoothstep(0.25, 0.6, sgF(vec2(rx * 0.22, fi * 5.0 + 1.0))) * (0.55 + 0.45 * sgF(vec2(rx * 1.3, fi * 2.0)));
        ru = max(ru, k * (1.0 - smoothstep(w * 0.4, w, abs(rz - c)))); }
      float hoof = (1.0 - smoothstep(0.15, 0.45, abs(rz - 0.05 * sin(rx * 0.4)))) * (0.4 + 0.6 * sgF(vec2(rx * 2.3, 3.3)));
      dirt = mix(dirt, ${lin("#c0a07c")}, 0.5 * hoof);
      dirt = mix(dirt, ${lin("#8e6a4c")}, 0.85 * ru);
      dirt *= 1.0 - 0.18 * smoothstep(0.82, 0.9, sgN(vSgP.xz * 5.0)) * (1.0 - ru);
      diffuseColor.rgb = mix(diffuseColor.rgb, dirt, rk);
    } else {
      float hw = 3.4, ak = (1.0 - smoothstep(hw - 0.04, hw + 0.04, abs(rz))) * inX;
      vec3 asp = ${lin("#4a4644")} * (1.0 + 0.06 * (sgF(vSgP.xz * 2.1) - 0.5));
      float yl = (1.0 - smoothstep(0.05, 0.08, abs(abs(rz) - 0.14)));
      asp = mix(asp, ${lin("#e8b830")}, yl);
      float ed = (1.0 - smoothstep(0.05, 0.08, abs(abs(rz) - (hw - 0.25))));
      asp = mix(asp, ${lin("#e8e6e0")}, ed);
      float sh = (1.0 - smoothstep(hw + 0.4, hw + 1.6, abs(rz) + wob)) * inX;
      diffuseColor.rgb = mix(diffuseColor.rgb, ${lin("#c4a07e")}, sh * (1.0 - ak) * 0.8);
      diffuseColor.rgb = mix(diffuseColor.rgb, asp, ak);
    } }`;
/** seamless soft value noise over the vertex colour, in world space, triplanar (rock faces take it along their own slope, never
 *  smeared down it), then the road */
const groundMat = (k: number, amp: number) => { const m = lam("clGround", () => ({ vertexColors: true }));
  m.onBeforeCompile = (sh) => { sh.uniforms.uPaved = ROADU.uPaved;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN; attribute float aRock; varying float vRock;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz; vSgN = normalize(mat3(modelMatrix) * objectNormal); vRock = aRock;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform float uPaved;
varying vec3 vSgP; varying vec3 vSgN; varying float vRock;
float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z); float kk = ${k.toFixed(4)};
    float n = sgF(vSgP.zy * kk) * b.x + sgF(vSgP.xz * kk) * b.y + sgF(vSgP.xy * kk) * b.z;
    float n2 = sgF(vSgP.zy * kk * 6.1 + 3.1) * b.x + sgF(vSgP.xz * kk * 6.1 + 3.1) * b.y + sgF(vSgP.xy * kk * 6.1 + 3.1) * b.z;
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * (n - 0.5) * 2.0 + ${(amp * 0.5).toFixed(3)} * (n2 - 0.5) * 2.0; }
  // the domes' Aztec sandstone (Clark review 1: "a featureless orange haze"): broad pale and deep-red patches, soft swirled
  // cross-bedding (bands warped hard by noise, never ruled), round dark pockets with pale rims (the honeycomb weathering),
  // all in world space, triplanar, faded in with the rock amount
  if (vRock > 0.01) { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z);
    vec2 pa = vSgP.zy, pb = vSgP.xz, pc = vSgP.xy;
    float big = sgF(pa * 0.035) * b.x + sgF(pb * 0.035) * b.y + sgF(pc * 0.035) * b.z;
    float wrp = sgF(pa * 0.06 + 2.0) * b.x + sgF(pb * 0.06 + 2.0) * b.y + sgF(pc * 0.06 + 2.0) * b.z;
    float band = sin(vSgP.y * 0.55 + wrp * 9.0 + 2.5 * sin(vSgP.x * 0.02 + vSgP.z * 0.015));
    float bandK = smoothstep(0.35, 0.95, band) * (0.6 + 0.4 * big);
    float pk = sgN(pa * 0.45) * b.x + sgN(pb * 0.45) * b.y + sgN(pc * 0.45) * b.z;
    float pk2 = sgN(pa * 1.1 + 5.0) * b.x + sgN(pb * 1.1 + 5.0) * b.y + sgN(pc * 1.1 + 5.0) * b.z;
    float hole = smoothstep(0.80, 0.88, pk) + 0.7 * smoothstep(0.84, 0.9, pk2), rim = smoothstep(0.7, 0.8, pk) - smoothstep(0.8, 0.86, pk);
    vec3 rc = diffuseColor.rgb;
    rc = mix(rc, rc * vec3(1.32, 1.18, 1.1), 0.55 * smoothstep(0.45, 0.8, big));
    rc = mix(rc, rc * vec3(0.72, 0.6, 0.58), 0.45 * smoothstep(0.55, 0.2, big));
    rc = mix(rc, rc * vec3(1.25, 1.2, 1.12), 0.45 * bandK);
    rc = mix(rc, rc * vec3(1.15, 1.1, 1.05), 0.6 * rim);
    rc = mix(rc, rc * vec3(0.42, 0.3, 0.3), 0.85 * clamp(hole, 0.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, rc, vRock); }
  ${ROADGLSL}`); };
  m.customProgramCacheKey = () => "clGroundSm2"; return m; };

/** the ground's colour (set-local x, z): pinkish sand on the floor, the domes' red sandstone above it (deep red and orange
 *  mottled in broad round patches, paler on the rounded tops), blended over metres */
const SAND = new THREE.Color("#d8ae88"), SAND2 = new THREE.Color("#cf9c78"), RED = new THREE.Color("#c2552e"), RED2 = new THREE.Color("#a8432a"), PALE = new THREE.Color("#dc9a68");
const sstep = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const groundCol = (x: number, z: number, out: THREE.Color): number => {
  out.copy(SAND).lerp(SAND2, 0.5 + 0.5 * Math.sin(x * 0.031 + z * 0.023) * Math.sin(z * 0.041 - x * 0.017));
  const h = rockH(x, z), k = sstep(0.2, 2.4, h + 0.6 * Math.sin(x * 0.17 + z * 0.13));
  if (k > 0) { const rc = RED.clone().lerp(RED2, 0.5 + 0.5 * Math.sin(x * 0.045 + z * 0.06) * Math.sin(z * 0.035 - x * 0.05)); rc.lerp(PALE, 0.35 * sstep(14, 40, h) * (0.6 + 0.4 * Math.sin(x * 0.02 - z * 0.03))); out.lerp(rc, k); }
  return k;
};
const colourSheet = (g: THREE.BufferGeometry) => { const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), rk = new Float32Array(p.count), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { rk[i] = groundCol(p.getX(i), p.getZ(i), t); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setAttribute("aRock", new THREE.BufferAttribute(rk, 1)); g.computeVertexNormals(); return g; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, tex: THREE.Texture, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = tex.clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

/** places shrubs and pebbles keep clear of: the road, the spot, the park sign, the cameras' near ground (x, z, radius) */
export const CLEAR: [number, number, number][] = [[WAG.x, WAG.z, 16], [-13, -15, 6], [292, -12.5, 6], [39, 14, 7], [-10.3, 30.9, 2.5], [-13, -15, 6], [WAG.x + 1, -32, 6], [WAG.x + 1, -25, 6], [WAG.x + 1, -18, 5], [WAG.x + 18, -22, 8], [WAG.x + 12, -14, 6], [MEM.x, MEM.z, 10], [PSIGN.x, PSIGN.z, 14], [-40, -6, 10], [30, -10, 10], [-18, 14, 9], [14, 22, 8], [22, -7.5, 5], [PSIGN.x - 10, PSIGN.z - 21, 6], [1, -14.5, 6]];
const clearOf = (x: number, z: number) => Math.abs(z - roadZ(x)) > ROAD.hw + 3.5 && CLEAR.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r);

/** shot 02's second picture looks at the hat from the front quarter (camera about WAG + (-0.9, 0.6, -2.65)): a low rock
 *  mound in its lower frame (offset x, offset z, size, squash, seed) */
const FORE: [number, number, number, number, number][] = [[-0.3, -1.2, 0.2, 0.62, 91001], [-0.12, -1.32, 0.13, 0.7, 91002], [-0.45, -1.08, 0.12, 0.66, 91003], [-0.2, -1.45, 0.08, 0.7, 91004], [-0.5, -1.36, 0.09, 0.6, 91005], [-0.62, -1.42, 0.14, 0.62, 91006], [-0.7, -1.25, 0.08, 0.7, 91007]];

export type DesertSet = { group: THREE.Group; skies: Record<"day" | "late" | "today", THREE.Object3D>; today: THREE.Group };

// =====================================================================================================================
export function buildDesert(): DesertSet {
  const G = new THREE.Group(), b = new Batch();
  const gm = groundMat(0.09, 0.07);
  // ---- the ground: a fine sheet over the valley and the domes round it, a coarse one to the horizon ----
  const FX0 = -440, FX1 = 440, FZ0 = -260, FZ1 = 330;
  { const m = new THREE.Mesh(colourSheet(sheet(FX0, FX1, FZ0, FZ1, 440, 295, groundY, 4)), gm); m.receiveShadow = true; m.castShadow = true; m.layers.set(NOINK); G.add(m); }
  { const m = new THREE.Mesh(colourSheet(sheet(-2600, 2600, -2600, 2600, 300, 300, (x, z) => groundY(x, z) - (x > FX0 + 8 && x < FX1 - 8 && z > FZ0 + 8 && z < FZ1 - 8 ? 1.2 : 0), 4)), gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  // ---- the skies ----
  const skies = { day: skyCyl(G, desertSkyTex("day"), "#4a86c8", 0, 0, 2800, 3400, -420), late: skyCyl(G, desertSkyTex("late"), "#5a74a4", 0, 0, 2800, 3400, -420), today: skyCyl(G, desertSkyTex("today"), "#3c7cc6", 0, 0, 2800, 3400, -420) };
  // ---- creosote shrubs (upright clumps, sunk a little into the sand, taller than wide) and small stones on the floor ----
  { const bl: Fol = [], sl: Fol = [];
    for (let i = 0; i < 3400; i++) { const x = -420 + rr(i * 3.1) * 840, z = -240 + rr(i * 7.3 + 1) * 560;
      if (rockH(x, z) > 0.05 || !clearOf(x, z)) continue; const y = floorY(x, z), sc = 0.7 + 0.7 * rr(i * 2.2);
      bl.push({ g: bushGeo(0.45 + 0.25 * rr(i), i, 5), m: M4(x, y - 0.12 * sc, z, rr(i * 1.3) * 6, sc, sc * 1.55), tint: 0.82 + 0.25 * rr(i * 5) }); }
    for (let i = 0; i < 2600; i++) { const x = -60 + rr(i * 1.7 + 9) * 120, z = -40 + rr(i * 2.9 + 4) * 80;
      if (rockH(x, z) > 0.02 || Math.abs(z - roadZ(x)) < ROAD.hw + 0.6 + 0.6 * Math.sin(x * 0.9 + z) || rr(i * 5.9 + 3) > Math.min(1, Math.min(x + 60, 60 - x, z + 40, 40 - z) / (5 + 4 * Math.sin(x * 0.3 + z * 0.4)))) continue; const s = 0.03 + 0.09 * rr(i * 3.3) * rr(i * 5.1);
      sl.push({ g: rockGeo(s, i, 0, 0.55), m: M4(x, floorY(x, z) - s * 0.15, z, rr(i) * 6, 1), tint: 0.8 + 0.3 * rr(i * 7) }); }
    // the near ground of every desert camera: a field of stones and red rock chips along both sides of the road (the bottom
    // third of a tall frame is near sand; bare, it reads as a dead lower third). Big ones keep to the clear zones' outside.
    const fl: Fol = [], keep: [number, number, number][] = [[WAG.x, WAG.z, 6.5], [WAG.x - 3, WAG.z - 7, 6.5], [MEM.x, MEM.z, 4], [MARK.x, MARK.z, 3], [PSIGN.x, PSIGN.z, 4.5], [-30.2, -2.3, 2.4], [WAG.x - 19.5, WAG.z - 1.2, 2], [19.8, -1.45, 2]];
    // the field's edges are ragged (Clark review 1: it ended in ruler-straight lines): its density falls off over a noisy margin
    // of several metres at its bounds, and the clear strip down the road follows the road's own wandering centre line
    const wob = (x: number, z: number) => 0.5 + 0.3 * Math.sin(x * 0.37 + z * 0.21) * Math.sin(z * 0.43 - x * 0.19) + 0.2 * Math.sin(x * 1.1 - z * 0.7);
    for (let i = 0; i < 36000; i++) { const x = -300 + rr(i * 4.7 + 2) * 500, z = -62 + rr(i * 6.1 + 3) * 94, k = rr(i * 8.3 + 5);
      if (rockH(x, z) > 0.02) continue;
      const rz = Math.abs(z - roadZ(x)), edge = Math.min(x + 300, 200 - x, z + 62, 32 - z), dens = Math.min(1, edge / (4 + 10 * wob(x, z)));
      if (rr(i * 3.7 + 11) > dens || rz < 1.0 + 0.9 * wob(x * 2.3, z)) continue;
      const s = 0.05 + 0.34 * k * k; if (s > 0.09 && (rz < ROAD.hw + 0.6 + 1.2 * wob(x, z * 1.7) || keep.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r))) continue;
      fl.push({ g: rockGeo(s, i + 7000, 0, 0.45 + 0.2 * rr(i * 2.1)), m: M4(x, floorY(x, z) - s * 0.18, z, rr(i * 1.9) * 6, 1), tint: 0.5 + 0.45 * rr(i * 9.7) }); }
    // a denser spread of small pebbles round the spot, so the close shots under the wagon have no bare flat sand in their lower
    // half (Clark review 2); never under the hat
    for (let i = 0; i < 1400; i++) { const a = rr(i * 5.3 + 17) * Math.PI * 2, r = 1.2 + 5.8 * Math.sqrt(rr(i * 7.7 + 19)), x = WAG.x + Math.cos(a) * r, z = WAG.z + Math.sin(a) * r * 0.8;
      if (Math.hypot(x - WAG.x - 0.25, z - WAG.z - 0.05) < 0.45) continue; const s = 0.025 + 0.05 * rr(i * 2.3 + 23);
      fl.push({ g: rockGeo(s, i + 52000, 0, 0.5), m: M4(x, floorY(x, z) - s * 0.2, z, rr(i * 1.1) * 6, 1), tint: 0.5 + 0.45 * rr(i * 4.1) }); }
    // a few bigger stones on the sand in front of the wagon (the -z side), low enough not to hide the hat in its shade,
    // so the low shots of the hat have stones in their bottom half, not bare sand (Clark recheck 3)
    for (let i = 0; i < 160; i++) { const x = WAG.x - 2.2 + 4.8 * rr(i * 3.9 + 71), z = WAG.z - 3.4 + 1.6 * rr(i * 6.7 + 73), hx = WAG.x + 0.25, hz = WAG.z + 0.05;
      const dh = Math.hypot(x - hx, z - hz);
      if (dh < 0.6 || rr(i * 8.1 + 79) > 0.8) continue; const s = 0.035 + (dh > 1.3 ? 0.09 : 0.03) * rr(i * 2.7 + 77);
      fl.push({ g: rockGeo(s, i + 61000, 0, 0.5 + 0.2 * rr(i * 1.3)), m: M4(x, floorY(x, z) - s * 0.2, z, rr(i * 1.7) * 6, 1), tint: 0.5 + 0.45 * rr(i * 4.9) }); }
    // and a dense scatter of pebbles there, so the near ground under those low lenses is gravel, not a flat colour
    for (let i = 0; i < 900; i++) { const x = WAG.x - 2.2 + 4.8 * rr(i * 2.3 + 171), z = WAG.z - 3.6 + 2.6 * rr(i * 4.1 + 173), dh = Math.hypot(x - WAG.x - 0.25, z - WAG.z - 0.05);
      if (dh < 0.55) continue; const s = 0.018 + 0.03 * rr(i * 3.1 + 177);
      fl.push({ g: rockGeo(s, i + 63000, 0, 0.5), m: M4(x, floorY(x, z) - s * 0.2, z, rr(i * 1.9) * 6, 1), tint: 0.45 + 0.5 * rr(i * 5.3) }); }
    // a low rock mound on the sand in front of the wagon, in the line of the close look at the hat
    // from the front quarter (shot 02's second picture; Clark recheck 4: its bottom 40 % was still flat sand with pebbles).
    // Low enough to stay under the hat in that picture, and left of the first picture's narrow view
    for (const [dx, dz, s, sq, sd] of FORE) { const x = WAG.x + dx, z = WAG.z + dz;
      sl.push({ g: rockGeo(s, sd, 1, sq), m: M4(x, floorY(x, z) - s * 0.25, z, sd * 0.7, 1), tint: 0.78 + 0.08 * (sd % 3) }); }
    facets(G, bl, "clBush", "#7a8a58", false); facets(G, sl, "clStone", "#a86e50"); facets(G, fl, "clChip", "#9a5a3e", false); }
  // ---- today's dressing: the memorial, the park's marker, the entrance sign (switched on in "today" light) ----
  const today = new THREE.Group(); G.add(today);
  { const tb = new Batch(), post = M("clPost", "#4a3020"), conc = M("clConc", "#d8d2c6"), brk = lam("clBrick", () => ({ map: rep(brick(), 1, 2), color: "#b8644a" })), stone = M("clSignStone", "#a8764e");
    // the memorial: a square brick column on a concrete footing, a concrete cross on top (about 1.8 m in all), a bronze plaque
    { const x = MEM.x, z = MEM.z, y = floorY(x, z);
      tb.add(B(x - 0.45, y - 0.2, z - 0.45, x + 0.45, y + 0.1, z + 0.45), conc);
      tb.add(B(x - 0.3, y + 0.1, z - 0.3, x + 0.3, y + 1.05, z + 0.3, 1), brk);
      tb.add(B(x - 0.34, y + 1.05, z - 0.34, x + 0.34, y + 1.12, z + 0.34), conc);
      tb.add(B(x - 0.06, y + 1.12, z - 0.06, x + 0.06, y + 1.85, z + 0.06), conc);
      tb.add(B(x - 0.26, y + 1.52, z - 0.06, x + 0.26, y + 1.63, z + 0.06), conc);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), lam("clPlaque", () => ({ map: plaqueTex() }))); pl.rotation.y = Math.PI; pl.position.set(x, y + 0.8, z - 0.305); today.add(pl); }
    // the park's marker: a routed board on two posts, facing the road (-z), tipped back a little
    { const { x, z, w, h, y: my } = MARK, y = floorY(x, z);
      for (const dx of [-w / 2 + 0.12, w / 2 - 0.12]) tb.add(B(x + dx - 0.07, y - 0.3, z - 0.02, x + dx + 0.07, y + my + h / 2 - 0.1, z + 0.12), post);
      const bd = new THREE.Group(); bd.position.set(x, y + my, z - 0.06); bd.rotation.x = -0.12; today.add(bd);
      bd.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.06), post));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("clMarkerF", () => ({ map: markerTex() }))); f.rotation.y = Math.PI; f.position.z = -0.035; bd.add(f); }
    // the entrance sign: a low wall of red stone with a routed board on it, facing the road
    { const { x, z, w, h, y: sy } = PSIGN, y = floorY(x, z);
      tb.add(B(x - w / 2 - 0.4, y - 0.3, z - 0.25, x + w / 2 + 0.4, y + sy - h / 2 + 0.05, z + 0.45), stone);
      for (const dx of [-w / 2 - 0.25, w / 2 + 0.25]) tb.add(B(x + dx - 0.15, y + sy - h / 2, z - 0.15, x + dx + 0.15, y + sy + h / 2 + 0.15, z + 0.35), stone);
      tb.add(B(x - w / 2 - 0.05, y + sy - h / 2, z + 0.02, x + w / 2 + 0.05, y + sy + h / 2 + 0.05, z + 0.12), post);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("clParkF", () => ({ map: parkSignTex() }))); f.rotation.y = Math.PI; f.position.set(x, y + sy, z - 0.005); today.add(f); }
    tb.build(today); shadowAll(today); }
  b.build(G);
  G.traverse((o) => { if (!(o as THREE.Mesh).isMesh) return; o.layers.set(NOINK); });
  void WAG; void planksHD;
  return { group: G, skies, today };
}

// =====================================================================================================================
export type RoomKind = "office" | "discharge" | "ward" | "farm";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; win: THREE.PointLight; lamp: THREE.PointLight; bedBlanket: THREE.Group };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { office: new THREE.Group(), discharge: new THREE.Group(), ward: new THREE.Group(), farm: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const bedBlanket = new THREE.Group(); dress.ward.add(bedBlanket);
  const floorM = lam("clRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("clRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("clRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, wains: THREE.Material = darkOak) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM);
    bb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.9, z1), wains); };
  const windowAt = (R: THREE.Group, rb: Batch, wx: number, winter = false) => { const [wd, ht, wy] = WINSZ[winter ? "farm" : "ward"], trim = M("clTrim", "#efe8d8");
    const wt = (winter ? winterWindowTex() : windowTex()).clone(); wt.needsUpdate = true;
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: wt, color: new THREE.Color(1.12, 1.12, 1.12) })); wn.rotation.y = Math.PI; wn.position.set(ox + wx, wy, z1 - 0.04); R.add(wn);
    rb.add(B(ox + wx - wd / 2 - 0.08, wy - ht / 2 - 0.08, z1 - 0.1, ox + wx + wd / 2 + 0.08, wy - ht / 2, z1 - 0.02), trim); };
  /** a flat picture on the back wall (its middle x, y, its width and height) */
  const onWall = (R: THREE.Group, tex: THREE.Texture, x: number, y: number, ww: number, hh: number, key: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), lam(key, () => ({ map: tex }))); m.rotation.y = Math.PI; m.position.set(ox + x, y, z1 - 0.03); R.add(m); return m; };
  /** a U.S. flag hung on the back wall from a short gilt pole (its middle x, top y) */
  const flagAt = (R: THREE.Group, rb: Batch, x: number, top: number) => { const fw = 1.5, fh = 0.8; onWall(R, flagTex(), x, top - fh / 2 - 0.04, fw, fh, "clFlagM"); rb.add(B(ox + x - fw / 2 - 0.12, top - 0.04, z1 - 0.1, ox + x + fw / 2 + 0.12, top + 0.02, z1 - 0.02), M("clGilt", "#c8a048")); };
  // ---- the recruiting office (1862): buff walls, the flag ----
  { const R = dress.office, rb = new Batch(); walls(rb, M("clOfWall", "#c8bc98"), M("clOfCeil", "#e8e0cc"));
    flagAt(R, rb, FLAGS.office.x, FLAGS.office.top);
    void DESK; void oak;
    rb.build(R, true); }
  // ---- the discharge office (1863): grey-green walls, a pale wainscot (no flag: it never fit whole beside the sergeant) ----
  { const R = dress.discharge, rb = new Batch(); walls(rb, M("clDsWall", "#a9b096"), M("clDsCeil", "#e0e2d4"), oak);
    rb.build(R, true); }
  // ---- the hospital ward: whitewashed walls, a window, an iron cot with a white sheet and a grey blanket, the fever chart ----
  { const R = dress.ward, rb = new Batch(); walls(rb, M("clWdWall", "#e2ddd0"), M("clWdCeil", "#efeadc"));
    windowAt(R, rb, WINDOWS.ward);
    const iron = M("clIron", "#3a3a40"), sheetM = M("clSheet", "#f4f2ea"), blanket = M("clBlanket", "#7a7e86");
    // the cot runs along the back wall (along x), its long side to the camera, so it reads as a bed (Clark review 2: seen end
    // on it read as a stool): iron frame and legs, a white sheet, a grey blanket folded over the foot half, a pillow at the
    // head end (+x, screen left), a tall iron head rail
    for (const [cx, cz] of COTS) { const x = ox + cx, z = cz, L = COT.l / 2, W2 = COT.w / 2;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(x + sx * L - 0.025, 0, z + sz * W2 - 0.025, x + sx * L + 0.025, COT.y + (sx > 0 ? 0.5 : 0.22), z + sz * W2 + 0.025), iron);
      rb.add(B(x + L - 0.02, COT.y + 0.42, z - W2, x + L + 0.02, COT.y + 0.48, z + W2), iron);
      rb.add(B(x - L, COT.y - 0.05, z - W2, x + L, COT.y, z + W2), iron);
      rb.add(B(x - L + 0.02, COT.y, z - W2 + 0.02, x + L - 0.02, COT.y + 0.1, z + W2 - 0.02), sheetM);
      rb.add(B(x - L + 0.02, COT.y + 0.1, z - W2 - 0.01, x - 0.1, COT.y + 0.15, z + W2 - 0.02), blanket);
      rb.add(B(x - L + 0.02, COT.y - 0.12, z - W2 - 0.03, x - 0.1, COT.y + 0.15, z - W2 - 0.01), blanket);
      rb.add(B(x + L - 0.5, COT.y + 0.1, z - 0.3, x + L - 0.08, COT.y + 0.22, z + 0.3), sheetM);
      // (Clark fix 5) the patient's blanket drawn up over him to his waist, a white sheet turned down over its top edge;
      // switched on per shot (st.inBed)
      { const bbk = new Batch(); bbk.add(B(x - L + 0.02, COT.y + 0.1, z - W2 - 0.04, x - 0.17, COT.y + 0.33, z + W2 + 0.02), blanket);
        bbk.add(B(x - 0.25, COT.y + 0.325, z - W2 - 0.045, x - 0.14, COT.y + 0.35, z + W2 + 0.025), sheetM);
        bbk.add(B(x - L + 0.02, COT.y - 0.12, z - W2 - 0.06, x - 0.17, COT.y + 0.33, z - W2 - 0.03), blanket); bbk.build(bedBlanket, true); }
      // the fever chart pinned on the wall above the head of the cot, at head height
      onWall(R, chartTex(), CHART.x, CHART.y, CHART.w, CHART.h, "clChartW"); }
    rb.build(R, true); }
  // ---- the farmhouse (Canada West, 1844): (Clark fix 5: plank walls read as any wooden room) a log cabin: round logs laid
  // along every wall over pale chinking, a small window full of snow and snowy pines, the cradle with the baby ----
  { const R = dress.farm, rb = new Batch();
    walls(rb, M("clFmChink", "#c9b896"), M("clFmCeil", "#5a3e2a"), darkOak);
    windowAt(R, rb, WINDOWS.farm, true);
    { const logM = [lam("clLog0", () => ({ color: "#8a5a36" })), lam("clLog1", () => ({ color: "#7a4e2e" })), lam("clLog2", () => ({ color: "#94643c" }))], r0 = 0.135, wx = WINDOWS.farm, [ww0, wh0, wyc] = WINSZ.farm, wy0 = wyc - wh0 / 2 - 0.08, wy1 = wyc + wh0 / 2 + 0.08, hw0 = ww0 / 2 + 0.08;
      const log = (x0: number, x1: number, y: number, z: number, k: number) => { if (x1 - x0 < 0.05) return; const g = new THREE.CylinderGeometry(r0, r0, x1 - x0, 12); g.rotateZ(Math.PI / 2); g.translate(ox + (x0 + x1) / 2, y, z); rb.add(g, logM[k % 3]); };
      for (let k = 0; ; k++) { const y = r0 + k * 0.26; if (y > h - 0.05) break;
        if (y > wy0 - r0 && y < wy1 + r0) { log(-w, wx - hw0, y, z1 - r0 + 0.02, k); log(wx + hw0, w, y, z1 - r0 + 0.02, k + 1); } else log(-w, w, y, z1 - r0 + 0.02, k);
        for (const sx of [-1, 1]) { const g = new THREE.CylinderGeometry(r0, r0, z1 - z0, 12); g.rotateX(Math.PI / 2); g.translate(ox + sx * (w - r0 + 0.02), y, (z0 + z1) / 2); rb.add(g, logM[(k + 2) % 3]); } } }
    // no sampler (Clark review 2: its CANADA WEST repeated the caption and the CANADA, 1844 label, and the label covered it)
    void samplerTex; void SAMPLER;
    const { x: cx, z: cz } = CRADLE, X = ox + cx, cw = M("clCradle", "#7a4a2a");
    // the cradle: a wooden box on two curved rockers, a patchwork quilt, the baby asleep in it
    rb.add(B(X - 0.45, 0.16, cz - 0.24, X + 0.45, 0.2, cz + 0.24), cw);
    for (const s2 of [-1, 1]) { rb.add(B(X - 0.45, 0.16, cz + s2 * 0.24 - 0.02, X + 0.45, 0.5, cz + s2 * 0.24 + 0.02), cw); rb.add(B(X + s2 * 0.45 - 0.02, 0.16, cz - 0.24, X + s2 * 0.45 + 0.02, s2 > 0 ? 0.62 : 0.5, cz + 0.24), cw); }
    for (const s2 of [-1, 1]) { const rk = new THREE.TorusGeometry(0.9, 0.025, 6, 24, 0.9); rk.rotateZ(-Math.PI / 2 - 0.45); rk.translate(X, 0.93, cz + s2 * 0.2); rb.add(rk, cw); }
    { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.4), lam("clQuiltM", () => ({ map: quiltTex() }))); q.rotation.x = -Math.PI / 2; q.position.set(X - 0.08, 0.47, cz); R.add(q); }
    { const bm = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshLambertMaterial({ map: babyTex(), transparent: true, alphaTest: 0.5 })); bm.rotation.set(-Math.PI / 2 + 0.75, Math.PI, 0, "YXZ"); bm.position.set(X + 0.22, 0.52, cz - 0.02); R.add(bm); }
    // (Clark fix 5) an oval braided rug under the cradle, so the floor in front of it is not bare
    { const cols = ["#8a3a2e", "#c8a46a", "#4a5a7a", "#b86a3a", "#6a7a4a", "#c8a46a"];
      cols.forEach((c, i) => { const r = 1.05 - i * 0.16, g = new THREE.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2); g.scale(1, 1, 0.68); g.translate(X, 0.004 + i * 0.002, cz + 0.05); rb.add(g, M(`clRug${i}`, c)); }); }
    rb.build(R, true); }
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox + 1.6, 2.5, 1.0); G.add(win);
  const lamp = new THREE.PointLight("#ffe0a8", 0, 10, 1.2); lamp.position.set(ox - 0.5, h - 0.7, -0.6); G.add(lamp);
  noInk(G);
  return { group: G, dress, win, lamp, bedBlanket };
}
