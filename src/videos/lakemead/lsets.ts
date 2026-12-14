// The Lake Mead sets (place.ts says where). Built to the background rules and the digest: rocks and desert warm, never blue;
// one body of water, one colour family; water never one flat plane (slow ripples, the sky and the far ranges mirrored in it,
// the sun's glint, a line of foam where it meets the shore and round a hull); skies closed; nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, bushGeo, rockGeo } from "../bridge/scenery";
import { M, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { headK, SET, SHORE, lakeY, lakeGLSL, midX, ST, CAB, WATER_NOW, bedY, sstep, PANEL_RAKE, PANEL_PIVOT } from "./place";
import { desertSkyTex, sonarTex, altTex, panelTex, signTex, planformTex, navTex, consoleTex } from "./lpaint";
import { loft } from "../bomber/b17";
import { mergeVertices, mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string, cast = true) => { if (!l.length) return null; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); if (!cast) a.castShadow = false; G.add(a); return a; };
/** ground detail sampled triplanar in world space (never smeared down a slope); unused since the Lake Mead review */
export const triplanar = (m: THREE.MeshLambertMaterial, tile: number, key: string) => { const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTpP; varying vec3 vTpN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTpP = (modelMatrix * vec4(transformed, 1.0)).xyz; vTpN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vTpP; varying vec3 vTpN;")
      .replace("#include <map_fragment>", `#ifdef USE_MAP
  vec3 tpB = pow(abs(normalize(vTpN)), vec3(4.0)); tpB /= (tpB.x + tpB.y + tpB.z);
  vec4 tpT = texture2D(map, vTpP.zy * ${(1 / tile).toFixed(4)}) * tpB.x + texture2D(map, vTpP.xz * ${(1 / tile).toFixed(4)}) * tpB.y + texture2D(map, vTpP.xy * ${(1 / tile).toFixed(4)}) * tpB.z;
  diffuseColor *= tpT;
#endif`); };
  m.customProgramCacheKey = () => key; return m; };

/** smooth seamless ground shading (Lake Mead review: tiled grit/silt textures drew tile seams and ruled lines): soft value
 *  noise in world space over the ground's own directions (triplanar), a few octaves, multiplied onto the vertex colour */
/** (Lake Mead fix 12) per shot: 1 draws the bathtub ring as tan-brown desert rock (no pale crust, no stripes) */
export const RING_U = { uRingTan: { value: 0 } };
const smoothGround = (m: THREE.MeshLambertMaterial, k: number, amp: number, key: string) => { const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); if (key === "lmGroundSm") sh.uniforms.uRingTan = RING_U.uRingTan;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz; vSgN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vSgP; varying vec3 vSgN;${key === "lmGroundSm" ? " uniform float uRingTan;" : ""}
float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z); float kk = ${k.toFixed(4)};
    float n = sgF(vSgP.zy * kk) * b.x + sgF(vSgP.xz * kk) * b.y + sgF(vSgP.xy * kk) * b.z;
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * (n - 0.5) * 2.0;
    ${key === "lmGroundSm" ? `// the bathtub ring (Lake Mead fix 7): chalky near-white crust from the old 1948 waterline down to today's water, its top a
    // sharp line under the tan desert (only seen when the water is low: in 1948 it is all under the lake)
    float rk = (1.0 - smoothstep(-0.9, -0.25, vSgP.y)) * smoothstep(${(WATER_NOW - 1).toFixed(1)}, ${(WATER_NOW + 1).toFixed(1)}, vSgP.y)
      * smoothstep(${(ST.r * 0.55).toFixed(1)}, ${(ST.r * 1.25).toFixed(1)}, length(vSgP.xz - vec2(${(SET.lake[0] + ST.x).toFixed(1)}, ${ST.z.toFixed(1)}))); // not on St. Thomas's dried flat
    float bands = 0.93 + 0.07 * sin(vSgP.y * 2.1 + 0.6 * sgN(vSgP.xz * 0.05));
    // (Lake Mead fix 11: a near-white slope with green bushes on it read as snow) a pale stone-grey crust, warmer, with darker brown
    // mineral lines along the old water levels, so it reads as a stained rock bank, still pale against the tan desert above it
    vec3 crust = vec3(0.7, 0.66, 0.58) * bands * (0.94 + 0.12 * n);
    float lines = smoothstep(0.78, 0.97, sin(vSgP.y * 1.3 + 1.2 * sgN(vSgP.xz * 0.04))) * (0.6 + 0.4 * sgN(vSgP.xz * 0.15 + 3.0));
    crust = mix(crust, vec3(0.48, 0.41, 0.33), 0.6 * lines);
    // (Lake Mead fix 12: behind the St. Thomas sign the pale crust still read as a snowy slope, and seen far off from above its
    // stripes read as a band of wood grain) in those shots: tan-brown desert rock, mottled in patches, darker brown rock showing
    vec3 rock = vec3(0.52, 0.31, 0.16) * (0.9 + 0.2 * n) * (0.92 + 0.16 * sgF(vSgP.xz * 0.03 + vSgP.y * 0.02));
    rock = mix(rock, vec3(0.33, 0.19, 0.1), 0.55 * smoothstep(0.55, 0.75, sgF(vSgP.xz * 0.045 + vec2(vSgP.y * 0.04, 0.0))));
    crust = mix(crust, rock, uRingTan);
    diffuseColor.rgb = mix(diffuseColor.rgb, crust, 0.9 * rk);` : ""} }`); };
  m.customProgramCacheKey = () => key; return m; };

// ---------------- the sky ----------------
/** a sky cylinder with a lid (skies are closed); its painted horizon sits at the water's height. Mirrored repeat, an even
 *  number of times round (no cloud cut at a seam) */
export const SKY_R = 2800, SKY_H = 3400, SKY_Y0 = -0.121 * SKY_H;
const skyCyl = (G: THREE.Object3D, kind: "day" | "late", top: string, x: number, z: number, y = 0) => {
  const tx = desertSkyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(SKY_R, SKY_R, SKY_H, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y + SKY_Y0 + SKY_H / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(SKY_R, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = SKY_H / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

// ---------------- the lake's water ----------------
/** calm lake water: slow broad ripples and a fine ruffle (moving), the sky and the far ranges mirrored in it (the painted sky
 *  looked up along the reflected ray), the sun's glint, shallows and a broken line of foam at the shore; and, posed per frame,
 *  the crash's churned wake and foam (uWake), foam round a floating hull (uHull) and rings spreading where it went down (uRing) */
export const lakeWater = (skyT: THREE.Texture, key: string) => {
  const U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.4, 0.6, 0.6) }, uDeep: { value: new THREE.Color("#1f5670") }, uShal: { value: new THREE.Color("#4f8a8a") },
    uSky: { value: skyT }, uRip: { value: 1 }, uLevel: { value: 0 }, uGlare: { value: 1 }, uCamY: { value: 0 },
    uWake: { value: new THREE.Vector4(0, 0, 0, 1) }, uWakeP: { value: new THREE.Vector4(4, 0, 0, 0) },
    uHull: { value: new THREE.Vector4(0, 0, 0, 1) }, uHullP: { value: new THREE.Vector4(1.5, 0, 0, 0) }, uRing: { value: new THREE.Vector4(0, 0, 1, 0) },
    uGhost: { value: new THREE.Vector4(0, 0, 0, 0) }, uGhostT: { value: planformTex() },
    uSpl: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uBank: { value: 1 }, uVP: { value: new THREE.Matrix4() } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform float uTime, uRip, uLevel, uGlare; uniform vec3 uSun, uDeep, uShal; uniform sampler2D uSky, uGhostT; uniform vec4 uWake, uWakeP, uHull, uHullP, uRing, uGhost; uniform vec4 uSpl[3]; uniform float uBank; uniform mat4 uVP; varying vec3 vWP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
float segD(vec2 p, vec2 a, vec2 b, out float u){ vec2 v = b - a; u = clamp(dot(p - a, v) / max(dot(v, v), 1e-4), 0.0, 1.0); return length(p - a - u * v); }
${lakeGLSL}
vec2 grad(vec2 p, float t, float px){
  // px: metres of water under one pixel. Each ripple fades out before its wavelength shrinks to a few pixels (Lake Mead review:
  // ripples finer than the pixels aliased into scanline stripes in the mirrored clouds and halftone dots on the water)
  vec2 g = vec2(0.0);
  vec2 k1 = vec2(0.23, 0.11), k2 = vec2(-0.13, 0.29), k3 = vec2(0.71, -0.45), k4 = vec2(-1.3, 1.7);
  #define RF(k) (1.0 - smoothstep(0.08, 0.35, length(k) * px))
  g += 0.05 * k1 * cos(dot(k1, p) + 0.6 * t) * RF(k1); g += 0.04 * k2 * cos(dot(k2, p) + 0.5 * t) * RF(k2); g += 0.016 * k3 * cos(dot(k3, p) + 1.1 * t) * RF(k3);
  g += 0.004 * k4 * cos(dot(k4, p) + 1.7 * t) * RF(k4);
  return g;
}`).replace("#include <map_fragment>", `
  vec2 p = vWP.xz; float t = uTime;
  vec3 Vd = normalize(cameraPosition - vWP);
  float dist = length(cameraPosition - vWP);
  // the ripples fade out with distance (no shimmer of fine detail far off, where it would alias into noise)
  vec2 fw = fwidth(p); vec2 gr = grad(p, t, max(fw.x, fw.y)) * uRip;
  // spreading rings where the plane went down
  float rgD = length(p - uRing.xy), ring = 0.0;
  // (Lake Mead review 3: evenly spaced sine rings filling the water read as a printed target) three ripples only, spreading at
  // different speeds, each broken round its circle by noise and fainter the further out; a patch of churned bubbles at the middle
  float ang = atan(p.y - uRing.y, p.x - uRing.x);
  if (uRing.w > 0.0) { for (int k = 0; k < 3; k++) { float fk = float(k), rk = uRing.z * (0.38 + 0.31 * fk) + 0.6 * sin(ang * 3.0 + fk * 1.7);
      float cr = exp(-pow((rgD - rk) / (0.55 + 0.25 * fk), 2.0)) * smoothstep(0.35, 0.7, vn(p * 0.8 + vec2(fk * 5.1, fk * 2.3))) /* (Lake Mead fix 8b: noise round the angle cut small rings into wedges that read as rays) noise over the water */ * (1.0 - 0.28 * fk);
      ring += cr * uRing.w; gr += cr * uRing.w * 0.08 * normalize(p - uRing.xy + 1e-3); }
    float bub = (1.0 - smoothstep(1.2, 3.2, rgD + 1.2 * vn(p * 0.9))) * smoothstep(0.45, 0.65, vn(p * 1.7 + t * 0.4)) * uRing.w; ring += 0.9 * bub; }
  vec3 N = normalize(vec3(-gr.x, 1.0, -gr.y));
  vec3 R = reflect(-Vd, N); R.y = max(R.y, 0.002);
  // the painted sky, looked up along the reflected ray (the cylinder's horizon sits at the water's height)
  float yHit = ${SKY_R.toFixed(1)} * R.y / max(length(R.xz), 1e-3);
  float sv = clamp((yHit - (${SKY_Y0.toFixed(1)})) / ${SKY_H.toFixed(1)}, 0.0, 1.0);
  float su = atan(R.x, R.z) / 6.2831853 * 4.0;
  // the mirror shows only the sky above the painted far ranges (Lake Mead review 3: the cylinder's ranges, mirrored from its own
  // centre and not from the camera, floated on open water as purple blobs with nothing above them) ...
  vec3 skyC = texture2D(uSky, vec2(su, max(sv, 0.25)), 7.0).rgb; // (Lake Mead review 4: mirrored clouds read as pale ovals floating on the water) a very soft mirror: the sky's gradient only // a soft mirror: a sharp one showed the clouds in blocky stripes
  // ... and the real banks and hills: the reflected ray is marched over the ground (the same lakeY), so the sand bank above the
  // water is mirrored under it in its own colour, hazing with distance like the bank itself (Lake Mead review 3: the water
  // mirrored the far ranges but not the orange bank in front of them)
  // (Lake Mead review 4: brown blotches floated on open water, a chain of pale loops, a hard brown band) the bank is found from
  // the UNRIPPLED mirror ray, so its mirror image is the bank's own shape turned over, never broken into blobs by the ripples; the
  // hit is refined (a stepped march drew ruled bands); and it is only drawn where the bank it mirrors is itself in the picture
  // (uVP), so nothing shows in the mirror that does not stand above the water
  float bankK = 0.0; vec3 bankC = vec3(0.0);
  if (uBank > 0.0) { vec3 P0 = vec3(vWP.x, uLevel, vWP.z); vec3 R0 = reflect(-Vd, vec3(0.0, 1.0, 0.0)); vec3 Rr = normalize(vec3(R0.x, max(R0.y, 0.004), R0.z)); float tt = 2.0; float hitT = -1.0; float lastT = 0.0;
    for (int i = 0; i < 90; i++) { vec3 q = P0 + Rr * tt; if (q.y < lakeY(q.x, q.z)) { hitT = tt; break; } lastT = tt; tt *= 1.08; if (tt > 4000.0) break; }
    if (hitT > 0.0) { float a = lastT, b = hitT; for (int j = 0; j < 7; j++) { float m = 0.5 * (a + b); vec3 q = P0 + Rr * m; if (q.y < lakeY(q.x, q.z)) b = m; else a = m; } hitT = b;
      vec3 q = P0 + Rr * hitT; float hy = lakeY(q.x, q.z); float nn = vn(q.xz * 0.02) * 0.6 + vn(q.xz * 0.07) * 0.4;
      vec3 sand = mix(vec3(0.62, 0.42, 0.25), vec3(0.55, 0.36, 0.2), nn);
      // (Lake Mead fix 11: the mirrored bank was one flat beige band that did not show the hills' shapes) lit by the sun over the
      // ground's own slope like the bank itself, the steep faces darker, so the ridges and gullies show turned over in the water
      { float e = 3.0; vec3 hn = normalize(vec3(lakeY(q.x - e, q.z) - lakeY(q.x + e, q.z), 2.0 * e, lakeY(q.x, q.z - e) - lakeY(q.x, q.z + e)));
        sand *= 0.62 + 0.6 * max(dot(hn, normalize(vec3(0.45, 0.62, 0.62))), 0.0); sand = mix(sand, vec3(0.4, 0.27, 0.18), 0.55 * smoothstep(0.2, 0.55, 1.0 - hn.y)); }
      // today's pale bathtub ring and wet mud under the old waterline
      sand = mix(sand, vec3(0.7, 0.64, 0.52), (1.0 - smoothstep(-1.0, -0.2, hy)) * step(uLevel + 0.5, hy) * step(uLevel, -1.0));
      sand = mix(sand, vec3(0.62, 0.64, 0.66), smoothstep(250.0, 3200.0, hitT) * 0.85); // the haze over far hills
      vec4 cq = uVP * vec4(q, 1.0); vec2 nd = cq.xy / max(cq.w, 1e-3);
      float onS = step(0.0, cq.w) * (1.0 - smoothstep(0.9, 1.02, nd.y)) * (1.0 - smoothstep(1.0, 1.15, abs(nd.x)));
      bankK = uBank * onS; bankC = sand; } }
  float fr = 0.08 + 0.92 * pow(1.0 - max(dot(N, Vd), 0.0), 4.0);
  // today's high view down on the wreck's shape: a faint mirror only (Lake Mead review 2: the mirrored clouds and ranges drew a
  // pale blotch and a jagged dark band across the water)
  float mir = uGhost.z > 0.0 ? 0.3 : 1.0;
  vec3 wc = mix(uDeep, skyC, clamp(fr * 1.05 * mir, 0.0, 0.95));
  // the bank's mirror image: nearly its own colour, a little darker and bluer (calm water mirrors a bank almost fully)
  wc = mix(wc, bankC * vec3(0.86, 0.9, 0.95), bankK * mir * 0.85);
  // the shallows and the shore: lighter water, then a thin broken line of foam where it meets the ground
  float dep = uLevel - lakeY(vWP.x, vWP.z);
  wc = mix(wc, mix(uShal, skyC, fr), 0.4 * (1.0 - smoothstep(0.2, 3.0, dep))); // a narrower, fainter band (Lake Mead review 4: a wide pale band read as a flat sheet)
  // a thin soft wet line where the water meets the shore (Lake Mead review 4: thresholded noise drew blocky white dashes)
  float sf = (1.0 - smoothstep(0.0, 0.3, dep)) * (0.6 + 0.4 * vn(vec2(p.x * 0.11 + p.y * 0.07, p.y * 0.11)));
  wc = mix(wc, vec3(0.86, 0.9, 0.9), 0.45 * sf);
  // the crash's wake: churned pale-green water with long white streaks of foam along it, brightest at its fresh end
  if (uWakeP.y > 0.0) { float u; float d = segD(p, uWake.xy, uWake.zw, u); vec2 dir = normalize(uWake.zw - uWake.xy + 1e-4); float al = dot(p - uWake.xy, dir);
    float w = uWakeP.x * (0.45 + 0.55 * (1.0 - u)); float mk = (1.0 - smoothstep(w * 0.55, w, d)) * uWakeP.y * (0.4 + 0.6 * u + 0.4 * uWakeP.z);
    // foam in long thin streaks along the wake: three octaves of noise stretched along it, each turned a little (Lake Mead
    // review 2: one octave of square-celled noise drew blocky square patches)
    vec2 fq = vec2(al * 0.09, d * 1.3 + 3.0); mat2 fr = mat2(0.97, -0.26, 0.26, 0.97);
    float fn = 0.5 * vn(fq) + 0.3 * vn(fr * fq * 2.7 + 5.3) + 0.2 * vn(fr * fr * fq * 6.1 + 1.7);
    float st = smoothstep(0.5, 0.68, fn) * (1.0 - smoothstep(0.6, 1.2, length(fwidth(fq * 6.1))));
    // (Lake Mead review 3: an even translucent pale band read as a searchlight beam) the churn is patchy and its edges ragged,
    // the white is only in the streaks
    float rag = smoothstep(0.25, 0.65, 0.65 * vn(vec2(al * 0.06, d * 0.25 + 1.7)) + 0.35 * vn(vec2(al * 0.21, d * 0.6)));
    mk *= rag; wc = mix(wc, vec3(0.36, 0.56, 0.58), mk * 0.4);
    float st2 = smoothstep(0.62, 0.74, 0.6 * vn(vec2(al * 0.05, d * 2.4 + 9.0)) + 0.4 * vn(vec2(al * 0.13, d * 4.1)));
    wc = mix(wc, vec3(0.94, 0.96, 0.96), mk * max(st, st2) * 0.9); }
  // foam round a floating hull: a broken collar of white just outside the fuselage
  if (uHullP.y > 0.0) { float u; float d = segD(p, uHull.xy, uHull.zw, u) - uHullP.x; float c = (1.0 - smoothstep(0.0, 1.4, abs(d - 0.3))) * step(-0.2, d);
    float br = smoothstep(0.4, 0.7, vn(vec2(u * 30.0, d * 2.0) + t * 0.6)); wc = mix(wc, vec3(0.93, 0.95, 0.95), c * br * uHullP.y * 0.85); }
  // today: the wreck's dark shape under the surface where it lies (the lake giving it back)
  if (uGhost.z > 0.0) { vec2 gq = vec2((p.x - uGhost.x) / 60.0, (p.y - uGhost.y) / 52.0) + 0.5; float gm = (gq.x > 0.0 && gq.x < 1.0 && gq.y > 0.0 && gq.y < 1.0) ? texture2D(uGhostT, gq).a : 0.0;
    wc = mix(wc, vec3(0.015, 0.045, 0.06), min(1.0, gm * uGhost.z * 1.15)); }
  // the ripples: a lighter crest (no dark troughs), the bubbles white
  wc = mix(wc, vec3(0.86, 0.9, 0.9), clamp(0.45 * ring, 0.0, 0.8));
  // foam where the torn-off engines came down and lie half sunk: a broken white collar round each
  for (int k = 0; k < 3; k++) { vec4 sp = uSpl[k]; if (sp.w <= 0.0) continue; float ds = length(p - sp.xy);
    // (Lake Mead fix 8: round white patches round each engine read as cotton-ball puffs or clouds over the water) a thin broken
    // ring of foam close round the engine, and a fainter ripple ring further out, never a filled disc
    float rr = ds + 0.25 * sp.z * (vn(p * 0.6 + float(k) * 7.0) - 0.5);
    // (Lake Mead fix 9: noise round the angle broke each ring into evenly spaced dashes that read as wedges or rays) one ragged
    // collar of foam close round the engine, broken by noise over the water's position, no outer ring
    float c = exp(-pow((rr - 0.45 * sp.z) / (0.13 * sp.z), 2.0)) * smoothstep(0.3, 0.6, vn(p * 1.3 + vec2(float(k) * 7.0, 2.0)));
    wc = mix(wc, vec3(0.93, 0.95, 0.95), clamp(c, 0.0, 1.0) * sp.w * 0.8); }
  // the sun on the water: a soft glare
  vec3 sD = normalize(uSun); float sp = max(dot(R, sD), 0.0);
  wc += vec3(1.0, 0.95, 0.85) * (pow(sp, 60.0) * 0.4 + pow(sp, 10.0) * 0.06) * uGlare; // a soft glare only (calm water: no glinting flecks)
  diffuseColor.rgb = wc;`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * 0.0; reflectedLight.indirectDiffuse = diffuseColor.rgb * 1.0;");
  };
  m.customProgramCacheKey = () => "lmWater7_" + key;
  return { mat: m, U };
};

// ---------------- the ground's colour ----------------
const hex = (s: string) => new THREE.Color(s);
const DES = [hex("#c09a76"), hex("#b0835e"), hex("#cdaa84")], DES_DK = hex("#8e6348"), RING = [hex("#f2eee6"), hex("#e6e0d4")], MUD = hex("#8a7a62"), FLAT = [hex("#c2ad8c"), hex("#b29c7a")];
const groundCol = (x: number, z: number, out: THREE.Color) => {
  const y = lakeY(x, z), e = 1.5, s = Math.hypot(lakeY(x + e, z) - lakeY(x - e, z), lakeY(x, z + e) - lakeY(x, z - e)) / (2 * e);
  const a = z + 0.6 * x, b = y + 0.3 * x;
  const n = clamp01(0.5 + 0.3 * Math.sin(a * 0.023 + 1.1) * Math.sin(b * 0.05 + 0.3) + 0.2 * Math.sin(a * 0.071 + 2.3) * Math.sin(x * 0.043 - 0.5));
  out.copy(DES[0]).lerp(DES[1], n).lerp(DES[2], 0.4 * clamp01(0.5 + 0.5 * Math.sin(a * 0.011 - 0.7) * Math.sin(x * 0.017 + 1.9)));
  out.lerp(DES_DK, 0.6 * sstep(0.35, 0.9, s) * (0.6 + 0.4 * n));
  // the bathtub ring: the slopes the lake has left, pale with its mineral crust (blended over metres: no sawtooth edge)
  // (Lake Mead fix 7: a pale beige ring blended over 5 m read as plain beach sand, so nothing showed the lake had dropped) a
  // near-white mineral band with a sharp top edge at the old waterline, under the tan desert
  const kr = sstep(-0.3, -1.8, y) * sstep(WATER_NOW - 0.5, WATER_NOW + 3, y) * (1 - headK(x, z)) /* (Lake Mead fix 12) */;
  if (kr > 0) out.lerp(RING[0].clone().lerp(RING[1], n), kr);
  // the drowned town's flat: dried mud, a little darker and browner
  const sd = Math.hypot(x - ST.x, z - ST.z), kf = 1 - sstep(ST.r * 0.5, ST.r * 1.2, sd);
  if (kf > 0) out.lerp(FLAT[0].clone().lerp(FLAT[1], n), kf);
  // under today's water: wet mud
  out.lerp(MUD, sstep(WATER_NOW + 1, WATER_NOW - 2, y));
  return out;
};
const colourSheet = (g: THREE.BufferGeometry) => { const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { groundCol(p.getX(i), p.getZ(i), t); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

// ---------------- small props ----------------
/** an inflatable life raft: a fat yellow ring (oval) round a dark floor */
const raft = () => { const g = new THREE.Group();
  // a fat tube (the men sit IN it, their legs hidden behind the near side) round a floor that stands clear of the water at every
  // bob (Lake Mead review 2: the floor sank under the opaque water, so two men stood on open water inside the ring)
  const tube = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.3, 12, 32), lam("lmRaftM", () => ({ color: "#e8b228" }))); tube.rotation.x = Math.PI / 2; tube.scale.set(1.3, 0.85, 1); tube.position.y = 0.2; g.add(tube);
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.14, 28), lam("lmRaftFl", () => ({ color: "#a08438" }))); fl.scale.set(1.3, 1, 0.85); fl.position.y = 0.06; g.add(fl);
  // a grab line round its side
  const ln = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.022, 4, 40), lam("lmRaftLn", () => ({ color: "#3a3426" }))); ln.rotation.x = Math.PI / 2; ln.scale.set(1.6, 1.13, 1); ln.position.y = 0.28; g.add(ln);
  shadowAll(g); return g; };
/** an open boat hull (side walls, a floor, a transom) from a plan outline: pointed bow at +x */
const hull = (len: number, w: number, h: number, col: string, rim: string, key: string) => { const g = new THREE.Group();
  const out = new THREE.Shape(), hw = w / 2, b = len / 2;
  out.moveTo(-b, -hw); out.lineTo(b * 0.35, -hw); out.quadraticCurveTo(b * 0.85, -hw * 0.9, b, 0); out.quadraticCurveTo(b * 0.85, hw * 0.9, b * 0.35, hw); out.lineTo(-b, hw); out.closePath();
  const inner = new THREE.Path(), k = 0.09; inner.moveTo(-b + k, -hw + k); inner.lineTo(b * 0.35, -hw + k); inner.quadraticCurveTo(b * 0.8, -hw * 0.82, b - 0.25, 0); inner.quadraticCurveTo(b * 0.8, hw * 0.82, b * 0.35, hw - k); inner.lineTo(-b + k, hw - k); inner.closePath();
  const wallS = new THREE.Shape(out.getPoints(24)); wallS.holes.push(new THREE.Path(inner.getPoints(24)));
  const wall = new THREE.ExtrudeGeometry(wallS, { depth: h, bevelEnabled: false }); wall.rotateX(-Math.PI / 2); wall.translate(0, -0.5, 0);
  g.add(new THREE.Mesh(wall, lam(key + "W", () => ({ color: col, flatShading: true }))));
  const rimS = new THREE.Shape(out.getPoints(24)); rimS.holes.push(new THREE.Path(inner.getPoints(24)));
  const rimG = new THREE.ExtrudeGeometry(rimS, { depth: 0.06, bevelEnabled: false }); rimG.rotateX(-Math.PI / 2); rimG.translate(0, h - 0.5, 0);
  g.add(new THREE.Mesh(rimG, lam(key + "R", () => ({ color: rim, flatShading: true }))));
  const fl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(inner.getPoints(24))), lam(key + "F", () => ({ color: "#7a6a54" }))); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.06; g.add(fl);
  shadowAll(g); return g; };
/** the Park Service launch of 1948: a white wooden hull with a varnished rim, a small cabin forward, a flag */
const launch = () => { const g = hull(7.2, 2.7, 1.25, "#eeeae0", "#8a5a32", "lmLaunch");
  const cab = new THREE.Group(); const wm = lam("lmCabW", () => ({ color: "#e4dfd2", flatShading: true })), rf = lam("lmCabR", () => ({ color: "#8a5a32", flatShading: true }));
  cab.add(new THREE.Mesh(boxGeo(V(0.3, 0.7, -0.95), V(2.1, 1.75, 0.95)), wm)); cab.add(new THREE.Mesh(boxGeo(V(0.2, 1.75, -1.05), V(2.25, 1.85, 1.05)), rf));
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.42), lam("lmCabG", () => ({ color: "#2a3a48" }))); w.position.set(1.2, 1.35, s * 0.96); w.rotation.y = s > 0 ? 0 : Math.PI; cab.add(w); }
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), lam("lmCabG", () => ({ color: "#2a3a48" }))); fw.position.set(0.29, 1.35, 0); fw.rotation.y = -Math.PI / 2; cab.add(fw);
  { const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24), rf); wh.rotation.y = Math.PI / 2; wh.position.set(0.15, 1.05, 0.45); cab.add(wh);
    const ax = new THREE.Mesh(boxGeo(V(0.15, 1.02, 0.42), V(0.3, 1.08, 0.48)), rf); cab.add(ax); }
  // a bench along the starboard side and a life ring hung on the cabin's side: it reads as a boat from on board (Lake Mead
  // review 3: the arm shot's background was blank brown planes)
  // (Lake Mead fix 14: the solid bench's front face and the plain floor read as flat bands under Rico) a slatted seat on legs, the
  // dark gap under it, and a deck of boards running across the boat
  { const bm = lam("lmBench", () => ({ color: "#9a6a3e", flatShading: true })), bl = lam("lmBenchLeg", () => ({ color: "#6e4626", flatShading: true }));
    for (let k = 0; k < 3; k++) g.add(new THREE.Mesh(boxGeo(V(-2.9, 0.39, 0.8 + k * 0.145), V(-0.15, 0.44, 0.92 + k * 0.145)), bm));
    for (const x of [-2.8, -1.55, -0.28]) for (const z of [0.84, 1.16]) g.add(new THREE.Mesh(boxGeo(V(x - 0.04, 0.06, z - 0.04), V(x + 0.04, 0.39, z + 0.04)), bl));
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 2.4), lam("lmDeck", () => ({ map: deckTex() }))); deck.rotation.x = -Math.PI / 2; deck.position.set(-1.575, 0.075, 0); deck.receiveShadow = true; g.add(deck); }
  { const lr = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.085, 10, 24), lam("lmLifeR", () => ({ color: "#f2efe6" }))); lr.add(ring);
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 10, 5, 0.5), lam("lmLifeRed", () => ({ color: "#d8382e" }))); b.rotation.z = k * Math.PI / 2 - 0.25; lr.add(b); }
    lr.position.set(1.1, 1.15, -0.99); cab.add(lr); }
  // a first-aid kit (white, a red cross) and a coil of rope on the deck aft (Lake Mead review 4: a blank deck under Rico)
  // (Lake Mead fix 14) the kit at his feet, a roll of bandage beside it, a coil of rope on the other side
  { const wm2 = lam("lmBandage", () => ({ color: "#f4f1ea" })), cm = lam("lmRope", () => ({ color: "#b8a070" }));
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.11, 16), wm2); roll.rotation.z = Math.PI / 2; roll.position.set(-1.38, 0.14, 0.48); g.add(roll); // (Lake Mead fix 15: the roll and its strip just in front of the kit read as a white post the box stood on) the roll beside the kit, between it and the rope, its strip lying out sideways
    const tail = new THREE.Mesh(boxGeo(V(-1.33, 0.08, 0.43), V(-1.18, 0.085, 0.53)), wm2); g.add(tail);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.2 - k * 0.04, 0.03, 8, 28), cm); c.rotation.x = Math.PI / 2; c.position.set(-1.78, 0.1 + k * 0.05, 0.4); g.add(c); } }
  { const kit = new THREE.Mesh(boxGeo(V(-1.12, 0.08, 0.3), V(-0.72, 0.24, 0.6)) /* (Lake Mead fix 15: it stood up like a box on a post) a low case lying flat on the boards */ /* (Lake Mead fix 13: Rico small over a lower half of bare planking) on the deck in front of his feet, low in the closer arm shot, under the captions */ /* (Lake Mead fix 12: on the deck the caption sat on it) on the bench beside Rico, above the captions */, lam("lmKit", () => ({ map: kitTex() }))); g.add(kit);
    /* (Lake Mead fix 9: the rope coil was cut by the right edge of the arm shot) no coil */ }
  shadowAll(cab); g.add(cab); return g; };
/** the launch's deck: varnished boards running across the boat, dark seams between them (Lake Mead fix 14) */
const deckTex = () => { const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!; const cols = ["#8a6a48", "#7e6040", "#94744e", "#86663f"];
  for (let k = 0; k < 20; k++) { g.fillStyle = cols[(k * 7) % 4]; g.fillRect(k * 51.2, 0, 51.2, 512); g.fillStyle = "rgba(60,40,20,0.18)"; for (let j = 0; j < 4; j++) g.fillRect(k * 51.2 + 8 + j * 11, 0, 2, 512);
    g.fillStyle = "#3a2a1a"; g.fillRect(k * 51.2, 0, 4, 512); const y = ((k * 173) % 400) + 50; g.fillRect(k * 51.2, y, 51.2, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
/** a first-aid kit's sides: white with a red cross */
const kitTex = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#8a8680"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248); g.fillStyle = "#d8302a"; g.fillRect(98, 48, 60, 160); g.fillRect(48, 98, 160, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
/** the sonar team's aluminium boat in 2001, a console amidships with the screen on it, facing aft (toward -x) */
const sonarBoat = () => { const g = hull(6.4, 2.3, 1.0, "#9aa0a6", "#6a7078", "lmSonarB");
  const con = new THREE.Mesh(boxGeo(V(0.3, 0.05, -0.45), V(0.9, 1.05, 0.45)), lam("lmCon", () => ({ color: "#d8d8d2", flatShading: true }))); g.add(con);
  // a big screen (Lake Mead review: a small screen between two heads did not read)
  const scr = new THREE.Mesh(boxGeo(V(0.12, 0.95, -0.62), V(0.3, 1.77, 0.62)), lam("lmScrB", () => ({ color: "#2a2c30", flatShading: true }))); g.add(scr);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.72), new THREE.MeshBasicMaterial({ map: sonarTex(), fog: true })); face.position.set(0.115, 1.36, 0); face.rotation.y = -Math.PI / 2; g.add(face);
  // the side-scan towfish (a yellow torpedo with fins) and its coiled cable on the deck aft (Lake Mead review 4: a blank deck
  // filled the lower third)
  { const fm = lam("lmFish", () => ({ color: "#e8b828", flatShading: true })); const fish = new THREE.Group();
    const bod = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.2, 14), fm); bod.rotation.z = Math.PI / 2; fish.add(bod);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), fm); nose.position.x = 0.6; fish.add(nose);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const fin = new THREE.Mesh(boxGeo(V(-0.6, 0, -0.012), V(-0.35, 0.26, 0.012)), fm); fin.rotation.x = a; fish.add(fin); }
    fish.position.set(-1.55, 0.2, -0.4); fish.rotation.y = 0.15; fish.name = "towfish"; g.add(fish);
    const cm = lam("lmCable", () => ({ color: "#2a2a2c" }));
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.3 - k * 0.04, 0.03, 8, 28), cm); c.rotation.x = Math.PI / 2; c.position.set(-1.75, 0.09 + k * 0.05, 0.45); c.name = "towfish"; g.add(c); } }
  shadowAll(g); face.castShadow = false; return g; };

// =====================================================================================================================
export type LakeSet = { group: THREE.Group; water: ReturnType<typeof lakeWater>; waterMesh: THREE.Mesh; skies: Record<"day" | "late", THREE.Mesh>;
  rafts: THREE.Group[]; launch: THREE.Group; sonar: THREE.Group; cabin: THREE.Group; cabShell: THREE.Group; console: THREE.Group; town: THREE.Group; alt: { hand: THREE.Mesh; small: THREE.Mesh; face: THREE.Mesh }; stool: THREE.Mesh;
  spray: THREE.Mesh[]; rockMirror?: THREE.Mesh };
export function buildLake(): LakeSet {
  const G = new THREE.Group(), ox = SET.lake[0];
  const gm = smoothGround(lam("lmGround2", () => ({ vertexColors: true })), 0.35, 0.07, "lmGroundSm");
  // ---- the ground: a coarse sheet out to the ranges, a fine one over the drowned town and the end card's shore ----
  const FX0 = 110, FX1 = 390, FZ0 = 170, FZ1 = 450;
  // a second fine sheet over the drought shot's bank, joined to the town's (Lake Mead review 4: the coarse sheet drew today's
  // shoreline in straight segments, and the fine sheet's edge showed as a flat ledge with a straight top)
  const DX0 = 60, DZ0 = -110;
  { const g = colourSheet(sheet(-2600, 2600, -2600, 3400, 300, 340, (x, z) => lakeY(x, z) - ((x > FX0 + 25 && x < FX1 - 25 && z > FZ0 + 25 && z < FZ1 - 25) || (x > DX0 + 25 && x < FX1 - 25 && z > DZ0 + 25 && z <= FZ0 + 25) ? 4 : 0), 4)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  { const g = colourSheet(sheet(DX0, FX1, DZ0, FZ0, 330, 280, (x, z) => lakeY(x, z) + 0.05 * Math.sin(x * 1.7 + z * 0.9) + 0.04 * Math.sin(x * 3.1 - z * 2.3), 4)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  { const g = colourSheet(sheet(FX0, FX1, FZ0, FZ1, 280, 280, (x, z) => lakeY(x, z) + 0.05 * Math.sin(x * 1.7 + z * 0.9) + 0.04 * Math.sin(x * 3.1 - z * 2.3), 4)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  // ---- the sky (day and late afternoon) ----
  const skies = { day: skyCyl(G, "day", "#3f78c0", ox, 400), late: skyCyl(G, "late", "#4e6a9a", ox, 400) };
  // ---- the water: one sheet over the whole arm, set to 1948's level or today's ----
  const skyT = desertSkyTex("day").clone(); skyT.wrapS = THREE.MirroredRepeatWrapping; skyT.needsUpdate = true;
  const water = lakeWater(skyT, "lake");
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000, 1, 1).rotateX(-Math.PI / 2), water.mat); waterMesh.position.set(ox, 0, 400); waterMesh.receiveShadow = false; waterMesh.layers.set(NOINK); G.add(waterMesh);
  let rockMirror: THREE.Mesh | undefined;
  // ---- creosote bushes on the desert slopes above 1948's shore, tamarisk on the town's flat; a few boulders ----
  { const bl: Fol = [], rl: Fol = [];
    for (let i = 0; i < 2600; i++) { const x = -1400 + rr(i * 3.1) * 2800, z = -1200 + rr(i * 7.3 + 1) * 3200, y = lakeY(x, z);
      const e = 2, s = Math.hypot(lakeY(x + e, z) - lakeY(x - e, z), lakeY(x, z + e) - lakeY(x, z - e)) / (2 * e);
      if (y < 0.8 || s > 0.5) continue;
      bl.push({ g: bushGeo(0.6 + 0.5 * rr(i), i, 4), m: M4(x, y - 0.1, z, rr(i * 1.3) * 6, 1.2 + rr(i * 2.2), 0.8), tint: 0.85 + 0.2 * rr(i * 5) }); }
    // the town's flat: tamarisk thickets round its edges, clear of the ruins and the cameras' spots
    for (let i = 0; i < 260; i++) { const a = rr(i * 4.7) * 6.283, r0 = ST.r * (0.55 + 0.6 * rr(i * 9.1)), x = ST.x + Math.cos(a) * r0, z = ST.z + Math.sin(a) * r0, y = lakeY(x, z);
      if (y < WATER_NOW + 1.5 || y > ST.y + 5 /* (Lake Mead fix 11: bushes stuck on the pale ring slope read as a snowy hillside) on the flat only */ || Math.hypot(x - (ST.x - 30), z - (ST.z - 22)) < 26) continue;
      // (Lake Mead fix 14: in the town shot big round clumps filled the bottom 40 %, cut by the edges, and read as cabbages) none
      // between the town shot's lens (St. Thomas + 25.9, 73.8) and the ruins, nor beside that path: the sand runs to the bottom
      { const cx = x - (ST.x + 25.9), cz = z - (ST.z + 73.8), t = (cx * -0.341 + cz * -0.94), l = Math.abs(cx * 0.94 - cz * 0.341); if (t > -6 && t < 70 && l < 6 + 0.45 * t) continue; }
      // upright clumps sunk into the ground, taller than wide (Lake Mead review 2: wide flat ones read as discs hovering on pale rings)
      { const sc = 1.1 + 1.1 * rr(i * 3.2); bl.push({ g: bushGeo(0.9 + 0.6 * rr(i), i + 900, 6), m: M4(x, y - 0.55 * sc, z, rr(i * 1.7) * 6, sc, sc * 1.9), tint: 0.9 + 0.15 * rr(i * 6) }); } }
    for (let i = 0; i < 160; i++) { const x = ST.x - 90 + rr(i * 2.9) * 180, z = ST.z - 90 + rr(i * 8.1) * 180, y = lakeY(x, z); if (y < WATER_NOW + 0.5 || Math.hypot(x - (ST.x - 30), z - (ST.z - 22)) < 28) continue;
      const s = 0.25 + 0.6 * rr(i * 4.4); rl.push({ g: rockGeo(s, i, 1, 0.6), m: M4(x, y - s * 0.25, z, rr(i) * 6, 1) }); }
    // boulders and rock ledges along the 1948 waterline, in clusters, half in the water (Lake Mead review 3: flat sand meeting
    // flat water drew one ruled straight shoreline): they break the line into an uneven edge, each with its mirror below it
    { let n = 0; for (let i = 0; i < 60000 && n < 1400; i++) { const x = -900 + rr(i * 5.7 + 3) * 1900, z = -1400 + rr(i * 9.1 + 7) * 3800, y = lakeY(x, z);
        if (y < -0.9 || y > 1.8 || z < -760 /* (Lake Mead fix 11: from the drop's height they read as shards floating on the water) */ || Math.hypot(x - SHORE[0], z - SHORE[2]) < 28 || Math.hypot(x - 325, z - 120) < 16 /* (Lake Mead fix 12: in drought these three sat alone on the white old lakebed as a small dark block) */) continue; if (rr(Math.floor(z / 37) * 3.3 + Math.floor(x / 37) * 7.7) < 0.35) continue;
        const sc = 0.8 + 3.2 * Math.pow(rr(i * 1.9), 2); rl.push({ g: rockGeo(sc, i + 5000, 1, 0.6), m: M4(x, y - sc * 0.3, z, rr(i * 2.3) * 6, 1, 0.75) }); n++; } }
    // (Lake Mead fix 10: from the rafts the far shore still met the water on one ruled line: at 300 m a 4 m boulder is a speck) big
    // dark rock outcrops and headlands standing in the water along the 1948 shore, 6-18 m, so the far waterline is broken by rock
    const rh: Fol = [];
    for (let k = 0; k < 130; k++) { const z = 250 + k * 6 + 5 * rr(k * 3.7 + 1), side = -1; if (rr(k * 5.3 + 2) < 0.35) continue; // the far (-x) bank across from the crash site only: on the +x side they stood as boulders over St. Thomas and the drought bank
      let x = midX(z), found = false; for (let d = 200; d < 520; d += 2) { x = midX(z) + side * d; if (lakeY(x, z) > -0.5) { found = true; break; } }
      if (!found || Math.hypot(x - SHORE[0], z - SHORE[2]) < 90) continue;
      const sc = 6 + 12 * Math.pow(rr(k * 2.9 + 4), 1.5), y = lakeY(x, z); rh.push({ g: rockGeo(sc, k + 9000, 1, 0.6), m: M4(x - side * sc * 0.3, Math.min(y, 0) - sc * 0.12, z, rr(k * 2.3) * 6, 1, 1.1 + 0.5 * rr(k * 6.1)) }); }
    // (Lake Mead fix 11: the glass shot's far shore (z about -300) and the gone shot's far left (+x, z past 900) were still one ruled
    // line with a flat sand band) the same outcrops along the rest of the far (-x) bank, and on the +x bank only well up the arm,
    // far from St. Thomas, the drought bank and the end card's shore
    for (let k = 0; k < 420; k++) { const side = k % 2 ? 1 : -1, z = -1150 + (k >> 1) * 14 + 6 * rr(k * 4.1 + 3); if (rr(k * 6.7 + 5) < 0.3) continue;
      if (side < 0 && z >= 245 && z <= 1035) continue; if (side > 0 && z < 950) continue;
      let x = midX(z), found = false; for (let d = 40 /* (Lake Mead fix 12) from 40: the glass shot's headlands reach further out */; d < 520; d += 2) { x = midX(z) + side * d; if (lakeY(x, z) > -0.5) { found = true; break; } }
      if (!found || Math.hypot(x - SHORE[0], z - SHORE[2]) < 250 || headK(x, z) > 0.2 /* (Lake Mead fix 12) near, at a headland's tip, one read as a big odd block */ /* (Lake Mead fix 13: four more at the foot of the glass shot's far headland, z -620 to -570, read as a row of square brown crates on the waterline) none on a headland's flanks either */) continue;
      // (Lake Mead fix 14: in the sonar shot's close picture two dark outcrops on the far shore sat on the searcher's head and read
      // as a box on it) none in the narrow band of shore seen behind his head from the sonar boat (midX(1400) - 20, z 1400)
      { const dx = x - (midX(1400) - 24.2), dz = z - 1400.35, a = Math.atan2(dz, dx) - Math.atan2(0.51, 4.08); if (dx > 0 && Math.abs(a) < 0.3) continue; }
      const sc = 6 + 12 * Math.pow(rr(k * 3.3 + 8), 1.5), y = lakeY(x, z); rh.push({ g: rockGeo(sc, k + 9400, 1, 0.6), m: M4(x - side * sc * 0.3, Math.min(y, 0) - sc * 0.12, z, rr(k * 2.7) * 6, 1, 1.1 + 0.5 * rr(k * 6.9)) }); }
    facets(G, bl, "lmBush", "#7c8460", false); facets(G, rl, "lmRock", "#a58a6c"); const rhm = facets(G, rh, "lmRockH", "#8c7058");
    // (Lake Mead fix 11: the outcrops stood on the glassy water with no mirror image under them) their mirror image: the same rocks
    // turned over about the 1948 water, darker and bluer, drawn after the water at the water surface's own depth along each ray (so
    // they show only where the water does, and anything in front of the water still hides them); off with the bank mirror
    if (rhm) { const mm = new THREE.MeshBasicMaterial({ color: "#8e8c8c", vertexColors: true, side: THREE.DoubleSide, fog: true });
      mm.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vMy;").replace("#include <project_vertex>", `#include <project_vertex>
  { vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz; float tw = cameraPosition.y / max(cameraPosition.y - wp.y, 1e-3);
    vec3 ws = cameraPosition + (wp - cameraPosition) * clamp(tw, 0.0, 1.0); vec4 cw = projectionMatrix * viewMatrix * vec4(ws, 1.0);
    gl_Position.z = (cw.z / cw.w - 2e-6) * gl_Position.w; vMy = wp.y; }`);
        // the rocks' feet under the water turn over to above it: never drawn (only what stands above the water is mirrored)
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vMy;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n  if (vMy > 0.0) discard;"); };
      mm.customProgramCacheKey = () => "lmRockMirror";
      const mr = new THREE.Mesh(rhm.geometry, mm); mr.scale.y = -1; mr.renderOrder = 3; mr.layers.set(NOINK); mr.castShadow = mr.receiveShadow = false; mr.name = "rockMirror"; G.add(mr); rockMirror = mr; } }
  // ---- St. Thomas: concrete foundations and low broken walls on the dry flat, the Park Service sign ----
  const town = new THREE.Group(); G.add(town);
  { const b = new Batch(), conc = M("lmConc8", "#c2b49c", { flatShading: true }), conc2 = M("lmConc8b", "#a89a84", { flatShading: true });
    // (Lake Mead fix 8: clean grey boxes and slabs read as boxes, not ruins) weathered colours, broken tops, irregular chunks: every
    // vertex moved by a hash of its own position, so the faces sharing a corner stay joined
    const ph = (x: number, y: number, z: number, k: number) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + k * 4.1) * 43758.5453; return v - Math.floor(v) - 0.5; };
    const jag = (g: THREE.BufferGeometry, top: number, side: number, k: number) => { const p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = y > 0 ? 1 : 0.25;
        p.setXYZ(i, x + side * ph(x, y, z, k) * t, y + (y > 0 ? top * (ph(z, x, y, k + 1) - 0.1) : 0), z + side * ph(y, z, x, k + 2) * t); }
      g.computeVertexNormals(); return g; };
    const chunk = (w: number, h: number, d: number, k: number) => { const g = new THREE.IcosahedronGeometry(1, 0); g.scale(w / 2, h / 2, d / 2); return jag(g, h * 0.3, w * 0.3, k); };
    // a foundation: a rectangle of walls 0.35 m thick, its top broken to different heights along each side
    const found = (cx: number, cz: number, w: number, d: number, h: number, seed: number, ry: number, sc = 1) => { const ground = (x: number, z: number) => lakeY(x, z); FOUNDS.push([cx, cz, w, d, h, ry]);
      const segs: [number, number, number, number][] = [[-w / 2, -d / 2, w / 2, -d / 2], [w / 2, -d / 2, w / 2, d / 2], [w / 2, d / 2, -w / 2, d / 2], [-w / 2, d / 2, -w / 2, -d / 2]];
      const c = Math.cos(ry), s = Math.sin(ry);
      segs.forEach(([ax, az, bx, bz], si) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 1.5)); // (Lake Mead fix 10: short pieces with spiky tops read as crystals or teeth) longer runs of low wall, gently broken tops // (Lake Mead fix 9: long upright segments with flat tops read as grey slabs) short broken pieces, more gaps, tumbled
        for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n; if (rr(seed * 13 + si * 7 + k) < 0.18) continue;
          const lx = ax + (bx - ax) * (u0 + u1) / 2, lz = az + (bz - az) * (u0 + u1) / 2, x = cx + lx * c - lz * s, z = cz + lx * s + lz * c, y = ground(x, z) - 0.25;
          const hh = h * (0.35 + 0.65 * rr(seed * 3 + si * 11 + k * 5)), seg = L / n * (0.82 + 0.18 * rr(seed + si * 5 + k * 3));
          // (Lake Mead fix 10: one box per piece read as crates or crystals) a dry-stone wall: rounded stones of different sizes
          // laid in courses along the piece, fewer toward its broken top, a few fallen at its foot
          const ang = Math.atan2(bz - az, bx - ax), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -(ang + ry), 0)), ax2 = V(1, 0, 0).applyQuaternion(q);
          const courses = Math.max(1, Math.round(hh / (0.32 * sc)));
          // (Lake Mead fix 13: seen from far off the town's low walls read as dotted lines drawn on the sand) the town's walls (sc > 1)
          // stand tall in big stones over a solid rubble core, so each piece reads as one broken wall with a lit face and a shadow
          if (sc > 1) { const q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -(ang + ry), 0)), core = jag(new THREE.BoxGeometry(seg * 0.96, hh * 0.9, 0.5 * sc, 3, 2, 1), hh * 0.25, 0.08, seed * 7 + si * 3 + k);
            b.add(core, conc2, new THREE.Matrix4().compose(V(x, y + 0.2 + hh * 0.45, z), q2, V(1, 1, 1))); }
          for (let cI = 0; cI < courses; cI++) { const run = seg * (1 - 0.35 * cI / courses * rr(k * 2.7 + cI)), m = Math.max(1, Math.round(run / (0.5 * sc)));
            for (let j = 0; j < m; j++) { const sd = seed * 31 + si * 17 + k * 7 + cI * 5 + j, w = run / m * (0.85 + 0.3 * rr(sd)), ht = (0.26 + 0.14 * rr(sd + 1)) * sc, off = -run / 2 + (j + 0.5) * run / m + 0.06 * (rr(sd + 2) - 0.5);
              const p = V(x, y + 0.2 + cI * 0.3 * sc + ht / 2, z).addScaledVector(ax2, off);
              b.add(chunk(w, ht, (0.42 + 0.12 * rr(sd + 3)) * sc, sd), rr(sd + 4) > 0.5 ? conc : conc2, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1 * (rr(sd + 5) - 0.5), -(ang + ry) + 0.2 * (rr(sd + 6) - 0.5), 0.1 * (rr(sd + 7) - 0.5))), V(1, 1, 1))); } }
          if (rr(k * 4.1 + si) > 0.5) { const sd = seed * 37 + si * 13 + k, p = V(x, y + 0.3 * sc, z).addScaledVector(ax2, (rr(sd) - 0.5) * seg).add(V(0.5 * sc * Math.sin(ang + ry), 0, 0.5 * sc * Math.cos(ang + ry))); b.add(chunk(0.45 * sc, 0.3 * sc, 0.4 * sc, sd), conc2, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, rr(sd) * 3, 0.2)), V(1, 1, 1))); } } }); };
    // (Lake Mead fix 13) the town's own foundations: walls about twice as tall, in stones half as big again
    found(ST.x - 6, ST.z + 10, 9, 7, 2.3, 1, 0.1, 1.5); found(ST.x + 10, ST.z + 1, 6, 4, 1.9, 2, 0.12, 1.5); /* (Lake Mead fix 13) smaller and moved: taller, it ran off the right edge behind the sign shot's ranger */ found(ST.x - 4, ST.z - 8, 11, 6, 1.7, 3, 0.08, 1.5);
    found(ST.x + 14, ST.z - 12, 6, 5, 2.5, 4, 0.1, 1.5);
    // (Lake Mead fix 14: with the tamarisk cleared from the town shot's lens the bottom third was bare sand) one more broken
    // foundation nearer that lens, so the ruins reach the frame's bottom fifth
    found(ST.x + 15, ST.z + 44, 8, 5, 1.6, 9, 0.1, 1.5);
    // the ruins round the Park Service sign (Lake Mead review 4: the sign stood alone on empty sand)
    found(ST.x - 26.5, ST.z - 17.3, 7, 3.6, 0.75, 7, 0.1); /* (Lake Mead fix 11: its right side ran off the right edge into the Like column) narrower, its right side nearer the sign */ found(ST.x - 29, ST.z - 23.5, 5, 4, 0.6, 8, 0.05); /* (Lake Mead fix 10: its walls sat in the Like column of the sign shot) the small one right of the sign left out */ // (Lake Mead fix 9: a wall piece cut by the left edge) no foundation in front of the sign's left end
    // broken chunks of concrete scattered on the sand in front of the sign, small enough that one at the frame's edge is rubble,
    // not a cut wall (Lake Mead review 4: an empty lower third)
    const stones: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) { const x = ST.x - 39.8 + rr(i * 4.7 + 11) * 4.6, z = ST.z - 22 + rr(i * 8.3 + 5) * 8, w = 0.16 + 0.3 * rr(i * 2.2 + 1), h = 0.06 + 0.1 * rr(i * 3.1 + 2), y = lakeY(x, z);
      if (Math.abs(z - (ST.z - 18)) < 1.3 && x > ST.x - 35.5) continue;
      // (Lake Mead fix 14: pale faceted inked chunks read as crumpled paper or ice cubes) rounded smooth desert stones, half sunk,
      // warm tan tops and dark brown sides, like the bed's stones: no facets, so no inner ink lines
      // (Lake Mead fix 14: one touched the frame's bottom edge and three sat cut by the side edges as the camera arcs in) left out,
      // and the one at the bottom middle smaller
      if ([0, 3, 6, 12, 22, 23].includes(i)) continue; const ws = i === 21 ? w * 0.6 : w;
      { const sd = i * 7.31 + 3, g0 = new THREE.IcosahedronGeometry(1, 2); g0.deleteAttribute("uv"); g0.deleteAttribute("normal");
        const g = mergeVertices(g0), p = g.attributes.position as THREE.BufferAttribute, q = new THREE.Vector3();
        for (let k = 0; k < p.count; k++) { q.fromBufferAttribute(p, k).normalize(); const n = 0.84 + 0.16 * Math.sin(q.x * 2.3 + sd) * Math.sin(q.z * 2.1 + sd * 1.7) + 0.08 * Math.sin(q.y * 3.1 + q.x * 1.3 + sd * 0.7);
          p.setXYZ(k, q.x * n * ws * 0.55, q.y * n * ws * 0.44, q.z * n * ws * (0.35 + 0.3 * rr(i * 5.5))); }
        g.computeVertexNormals(); const nr = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(p.count * 3), cc = new THREE.Color(), cTop = new THREE.Color("#9c8a74"), cSide = new THREE.Color("#544638");
        for (let k = 0; k < p.count; k++) { cc.copy(cSide).lerp(cTop, clamp01((nr.getY(k) - 0.3) / 0.5) * (0.8 + 0.2 * Math.sin(k * 1.7 + sd))); col[k * 3] = cc.r; col[k * 3 + 1] = cc.g; col[k * 3 + 2] = cc.b; }
        g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.applyMatrix4(new THREE.Matrix4().compose(V(x, y - ws * 0.04, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rr(i * 7.1) * 3, 0)), V(1, 1, 1))); stones.push(g); void h; } }
    if (stones.length) { const sm = new THREE.Mesh(mergeGeometries(stones), smoothGround(lam("lmTownStone", () => ({ vertexColors: true, color: "#ffffff" })), 3.0, 0.14, "lmTownStoneSm")); sm.castShadow = sm.receiveShadow = true; town.add(sm); } found(ST.x - 22, ST.z + 2, 8, 8, 2.1, 5, 0.06, 1.5); found(ST.x + 2, ST.z + 24, 10, 6, 1.8, 6, 0.1, 1.5);
    // a cistern's round rim, a short flight of steps up to nothing
    { const x = ST.x + 3, z = ST.z - 1, y = lakeY(x, z); b.add(new THREE.CylinderGeometry(1.3, 1.3, 0.7, 20, 1, true).translate(x, y + 0.2, z), conc2); }
    { const x = ST.x - 12, z = ST.z + 14, y = lakeY(x, z); for (let k = 0; k < 3; k++) b.add(boxGeo(V(x - 0.9, y - 0.2, z - 0.3 * k), V(x + 0.9, y + 0.2 + 0.18 * k, z - 0.3 * k + 0.3)), conc); }
    b.build(town);
    // the sign: two posts, a routed brown board (faces -x, toward the cameras on the water's side)
    const sx = ST.x - 34, sz = ST.z - 18, sy = lakeY(sx, sz), post = M("lmPost", "#4a3020");
    for (const dz of [-1.0, 1.0]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.14), post); p.position.set(sx + 0.11, sy + 1.0, sz + dz); town.add(p); }
    const brd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 2.6), post); brd.position.set(sx, sy + 1.7, sz); town.add(brd);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.92), lam("lmSignF", () => ({ map: signTex() }))); face.rotation.y = -Math.PI / 2; face.position.set(sx - 0.045, sy + 1.7, sz); town.add(face);
    shadowAll(town); }
  // ---- the rafts, the launch, the sonar boat (posed per frame) ----
  const rafts = [raft(), raft()]; rafts.forEach((r) => { r.visible = false; G.add(r); });
  const ln = launch(); ln.visible = false; G.add(ln);
  const sb = sonarBoat(); sb.visible = false; G.add(sb);
  // ---- the cabin: the B-29's nose from inside, over the 1948 water (its windows show the lake and the sky) ----
  const cabin = new THREE.Group(); cabin.position.set(ox + CAB[0], CAB[1], CAB[2]); G.add(cabin);
  let alt: LakeSet["alt"]; let stool: THREE.Mesh; let cabShell: THREE.Group; let consoleG: THREE.Group;
  { const C = cabin, wall = M("lmCabWall", "#5a6252", { flatShading: true }), dk = M("lmCabDk", "#4c5048", { flatShading: true }), floorM = M("lmCabFloor", "#6e6a5c", { flatShading: true }), seat = M("lmSeat", "#4a3426", { flatShading: true }), frame = M("lmFrame", "#3a3e3c", { flatShading: true });
    // The B-29's glazed nose from inside (Lake Mead review: a green wall and open sky read as outdoors). The pilots sit inside a
    // round greenhouse of glass: heavy dark frame ribs and rings arch over and around them from the bulkhead behind their
    // seats to the nose tip ahead, the bombardier's place in front. Every camera stays inside it, so no frame crosses anyone.
    const DY = 0.95, DR = 1.45, DL = 3.1, rz = (z: number) => z <= 0 ? DR : DR * Math.sqrt(Math.max(0, 1 - (z / DL) ** 2));
    const dome = (th: number, z: number) => { const r = rz(z); return V(r * Math.sin(th), DY + r * Math.cos(th), z); };
    // the shell (floor, walls, glass, frame) is its own group: the side-on pilots' shots widen it (cabShell.scale.x) so a camera
    // can stand far enough off to their side inside it
    const S = new THREE.Group(); C.add(S); cabShell = S;
    // the floor, the bulkhead behind the seats (round, filling the tube), low side walls under the glazing
    S.add(new THREE.Mesh(boxGeo(V(-1.3, -0.08, -1.2), V(1.3, 0, 2.7)), floorM)); // a mid-tone floor (Lake Mead review 2: a near-black floor filled the lower third)
    { const bh = new THREE.Mesh(new THREE.CircleGeometry(DR, 40), wall); bh.position.set(0, DY, -1.2); bh.name = "bulkhead"; S.add(bh); const bb = new THREE.Mesh(boxGeo(V(-DR, 0, -1.25), V(DR, DY, -1.2)), wall); bb.name = "bulkhead"; S.add(bb); }
    for (const s of [-1, 1]) S.add(new THREE.Mesh(boxGeo(V(s > 0 ? 1.3 : -1.45, 0, -1.2), V(s > 0 ? 1.45 : -1.3, 0.62, 1.6)), wall));
    // the glass: a faint tint over the whole greenhouse (seen from inside, never between a camera and the people)
    { const NZ = 24, NT = 30, pos: number[] = [], z0 = -1.2, z1 = DL - 0.02, t0 = -2.45, t1 = 2.45, at = (i: number, j: number) => dome(t0 + (t1 - t0) * j / NT, z0 + (z1 - z0) * i / NZ);
      for (let i = 0; i < NZ; i++) for (let j = 0; j < NT; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      const gl = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#d4e8f4", transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, fog: false })); gl.renderOrder = 2; S.add(gl); }
    // the lower skin under the glazing (Lake Mead review 4, again: through the nose the lower ribs still ended in mid-air over
    // the open bottom): an opaque chin the lower ribs and rings land on
    { const NZ = 24, NT = 12, pos: number[] = [], z0 = -1.2, z1 = DL - 0.02, t0 = 2.2, t1 = 2 * Math.PI - 2.2, at = (i: number, j: number) => dome(t0 + (t1 - t0) * j / NT, z0 + (z1 - z0) * i / NZ);
      for (let i = 0; i < NZ; i++) for (let j = 0; j < NT; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      S.add(new THREE.Mesh(g, M("lmCabChin", "#6a705e", { flatShading: true, side: THREE.DoubleSide }))); }
    // the frame: ribs running fore and aft, rings round the tube
    { const tube = (pts: THREE.Vector3[], r: number) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 6, false), frame);
      // (Lake Mead review 4: the lower bars ended in mid-air) the glazing runs down to the floor all round, every rib and ring
      // runs on down into the floor, and a sill rail runs along the floor's edge where they land
      for (const th of [-2.35, -1.75, -1.15, -0.55, 0, 0.55, 1.15, 1.75, 2.35]) S.add(tube(Array.from({ length: 25 }, (_, i) => dome(th, -1.2 + (DL - 0.05 + 1.2) * i / 24)), 0.028));
      for (const z of [-1.15, -0.2, 0.75, 1.55, 2.25, 2.75]) S.add(tube(Array.from({ length: 31 }, (_, i) => dome(-2.45 + 4.9 * i / 30, z)), 0.034));
      // the nose rim (Lake Mead recheck 5: the ribs ran on past the last ring toward the tip and ended in mid-air in the glare):
      // a closed frame ring round the flat optical panel at the very tip, every rib ends on it
      { const zt = DL - 0.05, rt = rz(zt); S.add(tube(Array.from({ length: 41 }, (_, i) => V(rt * Math.sin(i / 40 * Math.PI * 2), DY + rt * Math.cos(i / 40 * Math.PI * 2), zt)), 0.04)); }
      for (const sx of [-1, 1]) S.add(tube(Array.from({ length: 25 }, (_, i) => { const z = -1.2 + (DL - 0.1 + 1.2) * i / 24, r = rz(z), th = Math.acos(Math.max(-1, Math.min(1, (0.02 - DY) / Math.max(r, 0.2)))); return V(sx * r * Math.sin(th), 0.02, z); }), 0.04)); }
    // the two seats (pilot on +x, co-pilot on -x), each with a back, and a control wheel on a column in front of each
    for (const x of [0.55, -0.55]) { { const cu = new THREE.Mesh(boxGeo(V(x - 0.26, 0.2, -0.88), V(x + 0.26, 0.33, -0.42)), seat); if (x < 0) cu.name = "seatback"; C.add(cu); } /* (Lake Mead fix 9: the empty co-pilot cushion read as an orange block in the glare shot) hidden with noConsole */
      // (Lake Mead fix 10: with its back hidden the captain's seat read as a crate floating over the floor) his seat keeps a lower back,
      // and each seat stands on a post and a foot plate on the floor
      { const sb = new THREE.Mesh(boxGeo(V(x - 0.26, 0.33, -0.98), V(x + 0.26, x > 0 ? 0.66 : 0.98, -0.88)), seat); sb.name = x > 0 ? "seatbackM" : "seatback"; C.add(sb); } // cushion at the side-on figure's hip (0.35 m)
      { const post = new THREE.Mesh(boxGeo(V(x - 0.06, 0, -0.72), V(x + 0.06, 0.2, -0.6)), frame); post.name = x < 0 ? "seatback" : "seatpost"; C.add(post); const foot = new THREE.Mesh(boxGeo(V(x - 0.22, 0, -0.8), V(x + 0.22, 0.03, -0.52)), frame); foot.name = post.name; C.add(foot); }
      C.add(new THREE.Mesh(boxGeo(V(x - 0.035, 0, -0.16), V(x + 0.035, 0.74, -0.09)), dk));
      // the control wheel: a full round wheel with a hub and a cross spoke, big and dark against the light glazing (Lake Mead fix 10:
      // a thin half ring behind his hands did not show, so his hands held nothing)
      const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.034, 8, 28), frame); wh.position.set(x, 0.86, -0.14); C.add(wh);
      const hb = new THREE.Mesh(boxGeo(V(x - 0.2, 0.84, -0.16), V(x + 0.2, 0.88, -0.12)), frame); C.add(hb);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), frame); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.86, -0.13); C.add(hub); }
    // the throttle quadrant between the seats: four levers with red knobs
    { C.add(new THREE.Mesh(boxGeo(V(-0.14, 0, -0.5), V(0.14, 0.62, -0.1)), dk));
      for (let k = 0; k < 4; k++) { const x = -0.09 + k * 0.06; C.add(new THREE.Mesh(boxGeo(V(x - 0.008, 0.62, -0.32), V(x + 0.008, 0.78, -0.3)), frame)); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M("lmKnob", "#c22a2a")); kn.position.set(x, 0.79, -0.31); C.add(kn); } }
    // the instrument panel in front of the seats (its top below their chins), the altimeter on its face (facing the pilots).
    // Raked back (PANEL_RAKE) so its dials face up toward the pilots and read from the side-on cameras beside them (Lake Mead
    // review 2: seen edge-on or from behind, the panel read as an empty green box)
    const PG = new THREE.Group(); PG.position.set(...PANEL_PIVOT); PG.rotation.x = PANEL_RAKE; PG.name = "panel"; C.add(PG);
    PG.add(new THREE.Mesh(boxGeo(V(-1.1, 0, -0.07), V(1.1, 0.8, 0.08)), M("lmPanelBox", "#4e5648", { flatShading: true })));
    { const pf = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.75), lam("lmPanelF2", () => ({ map: panelTex(), emissive: "#101010" }))); pf.rotation.y = Math.PI; pf.position.set(0, 0.42, -0.075); PG.add(pf);
      // the altimeter: its face and bezel are one painted disc (a separate ring read as broken segments, off centre)
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), lam("lmAltF", () => ({ map: altTex(), emissive: "#202020" }))); face.rotation.y = Math.PI; face.position.set(0.3, 0.56, -0.084); PG.add(face);
      const hm = new THREE.MeshBasicMaterial({ color: "#f4f4ec" });
      const hand = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.006, -0.02), new THREE.Vector2(0.006, -0.02), new THREE.Vector2(0.005, 0.11), new THREE.Vector2(0.014, 0.11), new THREE.Vector2(0, 0.14), new THREE.Vector2(-0.014, 0.11), new THREE.Vector2(-0.005, 0.11)])), hm); hand.rotation.y = Math.PI; hand.position.set(0.3, 0.56, -0.089); PG.add(hand);
      const small = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.016, -0.015), new THREE.Vector2(0.016, -0.015), new THREE.Vector2(0.01, 0.07), new THREE.Vector2(0, 0.085), new THREE.Vector2(-0.01, 0.07)])), hm); small.rotation.y = Math.PI; small.position.set(0.3, 0.56, -0.087); PG.add(small);
      const hub = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), M("lmHub", "#1a1a1c")); hub.rotation.y = Math.PI; hub.position.set(0.3, 0.56, -0.091); PG.add(hub);
      alt = { hand, small, face }; }
    // the navigation test instrument (Lake Mead review 4: its dials lay on top, seen edge-on as black splats, and no hand was on
    // it): a grey-green cabinet on the left side of the nose, its face turned toward the cameras on the right (+x), with a big
    // compass card, a second dial, knobs and the SECRET plate on it, and two knobs on its top for the scientist's hands
    { const bx = new THREE.Group(); bx.position.set(-0.6, 0, 1.62); bx.rotation.y = Math.PI / 2;
      bx.add(new THREE.Mesh(boxGeo(V(-0.06, 0, -0.06), V(0.06, 0.72, 0.06)), dk)); // (Lake Mead fix 9) 0.1 m higher, so a closer framing cuts his shins, not the SECRET plate
      bx.add(new THREE.Mesh(boxGeo(V(-0.31, 0.72, -0.22), V(0.31, 1.42, 0.2)), M("lmBox", "#4a5a48", { flatShading: true })));
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.66), lam("lmNavF", () => ({ map: navTex(), emissive: "#181818" }))); pl.position.set(0, 1.07, 0.203); bx.add(pl);
      for (const dx of [0.2, 0.04]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.05, 12), M("lmKnob2", "#1a1a1a")); k.position.set(dx, 1.445, 0.12); bx.add(k); }
      bx.name = "navbox"; C.add(bx); }
    // the captain's side console beside his right knee, raked up and out toward the cameras on his right, its gauges facing them
    { const cg = new THREE.Group(); cg.name = "console"; cg.position.set(1.08, 0, -0.32); C.add(cg); consoleG = cg;
      cg.add(new THREE.Mesh(boxGeo(V(-0.14, 0, -0.62), V(0.1, 0.5, 0.62)), dk));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.48), lam("lmConsF", () => ({ map: consoleTex(), emissive: "#121212" }))); f.rotation.set(0, Math.PI / 2, 0); f.rotateX(-0.75); f.position.set(-0.02, 0.62, 0); cg.add(f);
      const bk = new THREE.Mesh(boxGeo(V(-0.16, 0.42, -0.63), V(-0.1, 0.82, 0.63)), dk); cg.add(bk); }
    // a stool for the scientist beside it
    // (dark, so it never reads as an orange box in the foreground of the pilots' shots)
    stool = new THREE.Mesh(boxGeo(V(-0.6, 0, 0.8), V(-0.32, 0.42, 1.08)), M("lmStool", "#34352f", { flatShading: true })); C.add(stool); // shown only under the scientist
    shadowAll(C); C.traverse((o) => { o.layers.set(NOINK); const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && (m.transparent || m === frame)) o.castShadow = false; }); }
  // ---- the crash's spray: three curved sheets of streaky white water, thrown up and back (posed per frame) ----
  const spray: THREE.Mesh[] = [];
  { const st = sprayTex(); for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true, -0.9, 1.8); g.translate(0, 0.5, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(0.95, 0.97, 1.0), fog: true }));
      m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; G.add(m); spray.push(m); } }
  void midX; void loft;
  return { group: G, water, waterMesh, skies, rafts, launch: ln, sonar: sb, cabin, cabShell: cabShell!, console: consoleG!, town, alt: alt!, spray, stool: stool!, rockMirror };
}
/** every St. Thomas foundation's footprint [cx, cz, w, d, h, ry] (world x, z of the lake set before its offset), for the
 *  framing check (Lake Mead recheck 5: wall pieces cut by the frame's left and right edges) */
export const FOUNDS: [number, number, number, number, number, number][] = [];
/** the splash collar round a hull ploughing the water (Lake Mead recheck 5: only a thin white line where the belly met the
 *  water): a ragged band of thrown water hugging the belly at the waterline, both sides and round the front of the contact,
 *  its strands rising and thrown back. One strip of N loop points x 2 rows; the world fills in its points every frame. */
export const buildCollar = (N = 97) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(N * 2 * 2), 2)); const ix: number[] = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; ix.push(a, c, b, b, c, d); } g.setIndex(ix);
  const tx = collarTex(); tx.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(0.96, 0.98, 1.0), fog: true }));
  m.frustumCulled = false; m.layers.set(NOINK); m.renderOrder = 3; m.visible = false; return m; };
/** the collar's water: a dense white band of foam at the waterline with a ragged top, strands and droplets thrown up out of
 *  it, drawn wrapped round the canvas's side edges so it repeats round the hull with no seam */
const collarTex = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 256); let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const band = (x: number) => 256 - (70 + 16 * Math.sin(x / 512 * Math.PI * 2 * 3) + 10 * Math.sin(x / 512 * Math.PI * 2 * 7 + 1.3) + 6 * Math.sin(x / 512 * Math.PI * 2 * 13 + 0.4));
  g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 512; x += 4) g.lineTo(x, band(x)); g.lineTo(512, 256); g.closePath(); g.fill();
  for (let i = 0; i < 260; i++) { const x0 = r() * 512, w = 2.5 + r() * 6, h = 40 + r() * 150, a = 0.45 + 0.45 * r(), lean = (r() - 0.5) * 26;
    for (const dx of [-512, 0, 512]) { const x = x0 + dx; if (x < -40 || x > 552) continue; const b = band(Math.min(511, Math.max(0, x))) + 6;
      const gr = g.createLinearGradient(0, b, 0, b - h); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.75, `rgba(245,250,255,${a * 0.55})`); gr.addColorStop(1, "rgba(245,250,255,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, b); g.quadraticCurveTo(x + lean * 0.4 - w * 0.3, b - h * 0.5, x + lean, b - h); g.quadraticCurveTo(x + lean * 0.4 + w * 0.3, b - h * 0.5, x + w, b); g.fill(); } }
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = 20 + r() * 170, rad = 1.5 + r() * 3.5; g.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * r()})`; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
/** streaks of thrown water: long vertical strands, thick at the base, fraying and fading upward and at the sides */
const sprayTex = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 512);
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 520; i++) { const x = 20 + r() * 472, w = 2 + r() * 7, h = 120 + r() * 380, a = 0.12 + 0.35 * r();
    const gr = g.createLinearGradient(0, 512, 0, 512 - h); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.7, `rgba(240,248,255,${a * 0.5})`); gr.addColorStop(1, "rgba(240,248,255,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, 512); g.quadraticCurveTo(x + (r() - 0.5) * 30, 512 - h * 0.5, x + (r() - 0.5) * 40, 512 - h); g.quadraticCurveTo(x + (r() - 0.5) * 30, 512 - h * 0.5, x + w, 512); g.fill(); }
  // fade the sides
  const side = g.createLinearGradient(0, 0, 512, 0); side.addColorStop(0, "rgba(0,0,0,1)"); side.addColorStop(0.15, "rgba(0,0,0,0)"); side.addColorStop(0.85, "rgba(0,0,0,0)"); side.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = side; g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// =====================================================================================================================
export type DeepSet = { group: THREE.Group; surface: THREE.Mesh; surfU: { uTime: { value: number }; uFog: { value: THREE.Color } } };
/** the lake bed: silt in soft mottling, a few half-buried rocks, the water's surface far above (for the shallow shots) */
export function buildDeep(): DeepSet {
  const G = new THREE.Group(), ox = SET.deep[0];
  const gm = smoothGround(lam("lmBed2", () => ({ vertexColors: true })), 0.45, 0.1, "lmBedSm");
  { const g = sheet(-90, 90, -90, 90, 200, 200, (x, z) => bedY(x, z), 6); g.translate(ox, 0, 0);
    const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), a = new THREE.Color("#8a8270"), b2 = new THREE.Color("#706a5c"), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - ox, z = p.getZ(i), n = clamp01(0.5 + 0.35 * Math.sin(x * 0.13 + 0.4) * Math.sin(z * 0.11 + 1.2) + 0.15 * Math.sin(x * 0.37 - z * 0.29)); t.copy(a).lerp(b2, n);
      // (Lake Mead fix 13) soft silt: broad, soft-edged paler drifts and darker hollows a few metres across, never a hard edge
      { const v = 0.5 * Math.sin(x * 0.53 + 1.1 + Math.sin(z * 0.31)) * Math.sin(z * 0.47 - 0.6 + Math.sin(x * 0.29)) + 0.3 * Math.sin(x * 1.07 + z * 0.83 + 2.0) * Math.sin(z * 0.97 - x * 0.41); t.multiplyScalar(1 + 0.17 * v); } c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  { const rl: Fol = []; for (let i = 0; i < 70; i++) { if (i === 30) continue; /* (Lake Mead fix 10: this one sat under the raise's lens, cut by the bottom right corner) */ const a = rr(i * 3.3) * 6.283, r0 = 22 + rr(i * 5.1) * 50, x = Math.cos(a) * r0, z = Math.sin(a) * r0, s = 0.3 + 0.9 * rr(i * 2.7);
      rl.push({ g: rockGeo(s, i + 300, 1, 0.55), m: M4(ox + x, bedY(x, z) - s * 0.25, z, rr(i) * 6, s) }); }
    // smaller stones nearer the wreck, so the bed under it is never a blank lower third (Lake Mead review 4)
    for (let i = 0; i < 130; i++) { if (i === 69 || i === 127) continue; /* (Lake Mead fix 10: under the hook's lens, cut by the bottom right corner) */ const a = rr(i * 7.7 + 1) * 6.283, r0 = 15 + rr(i * 4.3 + 2) * 30, x = Math.cos(a) * r0, z = Math.sin(a) * r0, s = 0.18 + 0.45 * rr(i * 1.9 + 3);
      rl.push({ g: rockGeo(s, i + 900, 1, 0.55), m: M4(ox + x, bedY(x, z) - s * 0.25, z, rr(i + 0.5) * 6, s) }); }
    for (let i = 0; i < 80; i++) { const a = rr(i * 3.9 + 5) * 6.283, r0 = 8 + rr(i * 6.1 + 4) * 8, x = Math.cos(a) * r0, z = Math.sin(a) * r0, s = 0.08 + 0.17 * rr(i * 2.9 + 6);
      rl.push({ g: rockGeo(s, i + 1400, 1, 0.55), m: M4(ox + x, bedY(x, z) - s * 0.25, z, rr(i + 0.7) * 6, s) }); }
    // (Lake Mead fix 13: pale low-poly faceted stones with ink on every facet read as crumpled paper or small boxes) rounded
    // smooth stones (no facets, so no inner ink lines), half sunk, a pale silt dusting on top and dark crusted brown sides
    { const parts: THREE.BufferGeometry[] = [], cTop = new THREE.Color("#544c3e"), cSide = new THREE.Color("#2c241c"), cc = new THREE.Color(), q = new THREE.Vector3();
      for (const { m: mt } of rl) { const sd = parts.length * 7.31 + 3, g0 = new THREE.IcosahedronGeometry(1, 2); g0.deleteAttribute("uv"); g0.deleteAttribute("normal");
        const g = mergeVertices(g0), p = g.attributes.position as THREE.BufferAttribute;
        for (let k = 0; k < p.count; k++) { q.fromBufferAttribute(p, k).normalize(); const n = 0.86 + 0.12 * Math.sin(q.x * 2.3 + sd) * Math.sin(q.z * 2.1 + sd * 1.7) + 0.06 * Math.sin(q.y * 3.1 + q.x * 1.3 + sd * 0.7);
          p.setXYZ(k, q.x * n * (1 + 0.2 * Math.sin(sd)), q.y * n * 0.62, q.z * n); }
        g.computeVertexNormals(); const nr = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(p.count * 3);
        for (let k = 0; k < p.count; k++) { cc.copy(cSide).lerp(cTop, clamp01((nr.getY(k) - 0.35) / 0.5) * (0.75 + 0.25 * Math.sin(k * 1.7 + sd))); col[k * 3] = cc.r; col[k * 3 + 1] = cc.g; col[k * 3 + 2] = cc.b; }
        g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.applyMatrix4(mt); parts.push(g); }
      const brm = smoothGround(lam("lmBedRock3", () => ({ vertexColors: true, color: "#ffffff" })), 3.0, 0.12, "lmBedRockSm");
      const br = new THREE.Mesh(mergeGeometries(parts), brm); shadowAll(br); G.add(br); } }
  // the surface seen from below: bright and wavering (only in the shallow shots)
  const surfU = { uTime: { value: 0 }, uFog: { value: new THREE.Color("#24605e") } };
  // broad soft brightening only (calm water: no flecks), fading into the murk with distance
  const sm = new THREE.ShaderMaterial({ uniforms: surfU, transparent: false, side: THREE.DoubleSide, fog: false,
    vertexShader: "varying vec2 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uTime; uniform vec3 uFog; varying vec2 vP;
      void main(){ float a = sin(vP.x * 0.22 + uTime * 0.5) * sin(vP.y * 0.18 - uTime * 0.4) + 0.5 * sin((vP.x + vP.y) * 0.4 + uTime * 0.7);
        vec3 c = mix(vec3(0.5, 0.74, 0.73), vec3(0.78, 0.92, 0.88), smoothstep(-1.2, 1.4, a));
        float d = length(vP - cameraPosition.xz); c = mix(c, uFog, smoothstep(12.0, 55.0, d)); gl_FragColor = vec4(c, 1.0); }` });
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(Math.PI / 2), sm); surface.position.set(ox, 30, 0); surface.layers.set(NOINK); surface.visible = false; G.add(surface);
  return { group: G, surface, surfU };
}
