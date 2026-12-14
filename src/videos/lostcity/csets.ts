// The Lost City sets (place.ts says where), from the Lake Mead Short's lake (its water, sky and desert ground). Built to the
// background rules and the digest: rocks and desert warm, never blue; one body of water, one colour family; water never one flat
// plane; skies closed; nothing floats; ruins are irregular (jagged tops, hashed vertices), never boxes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, bushGeo, rockGeo } from "../bridge/scenery";
import { M, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, lakeY, lakeGLSL, midX, ST, LC, MUS, RIDGE, sstep, damY, CANYON_H, DAM_H, DAM_Z, gorgeW, Plan, BIG, BIG_ROOMS, SMALL, RIDGEP, cellAt, PropKind, MUS_DOOR, RE_PUEBLO, PIT, ARCH_R, archZ, SIGN, damRock, ROCK_TOP, MUS_BACK_H, MUS_STACK, MUS_KNOLL } from "./place";
export type { PropKind };
import { desertSkyTex, planformTex, museumSignTex, paperTex, noteTex, windowTex, doorTex } from "./cpaint";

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
const smoothGround = (m: THREE.MeshLambertMaterial, k: number, amp: number, key: string) => { const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz; vSgN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vSgP; varying vec3 vSgN;
float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z); float kk = ${k.toFixed(4)};
    float n = sgF(vSgP.zy * kk) * b.x + sgF(vSgP.xz * kk) * b.y + sgF(vSgP.xy * kk) * b.z;
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * (n - 0.5) * 2.0;
 }`); };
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
export const lakeWater = (skyT: THREE.Texture, key: string, groundGLSL = lakeGLSL) => {
  const U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.4, 0.6, 0.6) }, uDeep: { value: new THREE.Color("#1f5670") }, uShal: { value: new THREE.Color("#4f8a8a") },
    uSky: { value: skyT }, uRip: { value: 1 }, uLevel: { value: 0 }, uGlare: { value: 1 }, uCamY: { value: 0 },
    uWake: { value: new THREE.Vector4(0, 0, 0, 1) }, uWakeP: { value: new THREE.Vector4(4, 0, 0, 0) },
    uHull: { value: new THREE.Vector4(0, 0, 0, 1) }, uHullP: { value: new THREE.Vector4(1.5, 0, 0, 0) }, uRing: { value: new THREE.Vector4(0, 0, 1, 0) },
    uGhost: { value: new THREE.Vector4(0, 0, 0, 0) }, uGhostT: { value: planformTex() },
    uSpl: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uBank: { value: 1 }, uMir: { value: 1 }, uMud: { value: 0 }, uCrest: { value: new THREE.Vector4(1, 0, 1, 0.045) }, uVP: { value: new THREE.Matrix4() }, uSee: { value: new THREE.Vector2(0, 3) }, uSeeC: { value: new THREE.Vector4(0, 0, 1e5, 2e5) } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform float uTime, uRip, uLevel, uGlare; uniform vec3 uSun, uDeep, uShal; uniform sampler2D uSky, uGhostT; uniform vec4 uWake, uWakeP, uHull, uHullP, uRing, uGhost; uniform vec4 uSpl[4]; uniform float uBank; uniform float uMir; uniform float uMud; uniform vec4 uCrest; uniform mat4 uVP; uniform vec2 uSee; uniform vec4 uSeeC; varying vec3 vWP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
float segD(vec2 p, vec2 a, vec2 b, out float u){ vec2 v = b - a; u = clamp(dot(p - a, v) / max(dot(v, v), 1e-4), 0.0, 1.0); return length(p - a - u * v); }
${groundGLSL}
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
  vec3 skyC = textureLod(uSky, vec2(su, max(sv, 0.25)), 7.0).rgb; /* (Lost City review 1: the atan seam's derivative picked a sharp mip along R.x = 0, a dark crack line down the middle of the water) an explicit level */ // (Lake Mead review 4: mirrored clouds read as pale ovals floating on the water) a very soft mirror: the sky's gradient only // a soft mirror: a sharp one showed the clouds in blocky stripes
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
      sand = mix(sand, vec3(0.62, 0.64, 0.66), smoothstep(250.0, 3200.0, hitT) * 0.85); // the haze over far hills
      vec4 cq = uVP * vec4(q, 1.0); vec2 nd = cq.xy / max(cq.w, 1e-3);
      float onS = step(0.0, cq.w) * (1.0 - smoothstep(0.9, 1.02, nd.y)) * (1.0 - smoothstep(1.0, 1.15, abs(nd.x)));
      bankK = uBank * onS; bankC = sand; } }
  float fr = (0.08 + 0.92 * pow(1.0 - max(dot(N, Vd), 0.0), 4.0)) * uMir; // (Lost City review 1: muddy flood water mirroring the pale sky read as snow or concrete) a weaker mirror on silty water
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
  wc = mix(wc, vec3(0.86, 0.9, 0.9), 0.45 * sf * (1.0 - uMud));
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
  for (int k = 0; k < 4; k++) { vec4 sp = uSpl[k]; if (sp.w <= 0.0) continue; float ds = length(p - sp.xy);
    // (Lake Mead fix 8: round white patches round each engine read as cotton-ball puffs or clouds over the water) a thin broken
    // ring of foam close round the engine, and a fainter ripple ring further out, never a filled disc
    float rr = ds + 0.25 * sp.z * (vn(p * 0.6 + float(k) * 7.0) - 0.5);
    float c = exp(-pow((rr - 0.55 * sp.z) / (0.09 * sp.z), 2.0)) * smoothstep(0.4, 0.62, vn(vec2(atan(p.y - sp.y, p.x - sp.x) * 4.0 + float(k) * 3.0, t * 0.2)));
    c += 0.45 * exp(-pow((ds - 0.95 * sp.z) / (0.07 * sp.z), 2.0)) * smoothstep(0.45, 0.65, vn(vec2(atan(p.y - sp.y, p.x - sp.x) * 3.0 + float(k) * 5.0, 1.3)));
    wc = mix(wc, vec3(0.93, 0.95, 0.95), clamp(c, 0.0, 1.0) * sp.w * 0.8); }
  // silty river and flood water (Lost City review 2: the flood water was one flat pale grey sheet, read as fog, glass, concrete
  // or snow): its own muddy olive-brown, mottled in slow drifting patches, light ripple crests in short broken streaks across
  // the flow that fade out before they get finer than a few pixels, a little of the sky, and the wet line at its edge
  float crestK = 0.0;
  if (uMud > 0.0) { float pxm = max(fw.x, fw.y);
    float n1 = vn(p * 0.23 + vec2(t * 0.04, 0.0)), n2 = vn(p * 0.9 * uCrest.z - vec2(0.0, t * 0.07));
    vec3 mud = mix(uDeep, uShal, clamp(0.25 + 0.45 * n1 + 0.3 * n2 * (1.0 - smoothstep(0.05, 0.3, pxm * uCrest.z)), 0.0, 1.0));
    // (Lost City review 3, hookA: crests drawn out along the view read as pale vertical scratches) per shot, the crest pattern can
    // be turned (uCrest.y, radians) so its long axis runs across the picture, made stronger (uCrest.x; 1 = as before) and finer
    // (uCrest.z; 1 = as before: near the lens the default crests and mottling drew metre-wide pale blotches)
    vec2 pq = mat2(cos(uCrest.y), sin(uCrest.y), -sin(uCrest.y), cos(uCrest.y)) * p * uCrest.z;
    float cr = smoothstep(0.66, 0.8, vn(vec2(pq.x * 2.2 + pq.y * 0.6 + t * 0.9, pq.y * 6.0 - pq.x * 0.8))) * (1.0 - smoothstep(0.04, 0.16, pxm * uCrest.z));
    float cr2 = smoothstep(0.6, 0.78, vn(vec2(pq.x * 0.4 + pq.y * 0.15 + t * 0.3, pq.y * 1.1 - pq.x * 0.2 + 7.0))) * (1.0 - smoothstep(0.15, 0.6, pxm * uCrest.z));
    mud = mix(mud, vec3(0.74, 0.72, 0.62), clamp(0.12 * uCrest.x, 0.0, 0.6) * max(cr, 0.6 * cr2));
    crestK = max(cr, 0.6 * cr2);
    mud = mix(mud, skyC, 0.18 * clamp(fr / max(uMir, 0.05), 0.0, 1.0));
    wc = mix(wc, mud, uMud);
    // (uCrest.w: the wet line's depth, default 0.045 m; 0 or less: none. On the flat terrace, where the ground sheet's 4 cm ripple
    // and the water lie within a few cm of each other, it drew a pale grey sheet metres wide over the floor, Lost City review 3)
    float edge = step(0.0001, uCrest.w) * (1.0 - smoothstep(0.0, max(uCrest.w, 0.0001), dep)) * (0.6 + 0.4 * vn(vec2(p.x * 0.5 + p.y * 0.3, p.y * 0.5)));
    wc = mix(wc, vec3(0.80, 0.76, 0.64), 0.5 * edge * uMud); }
  // the sun on the water: a soft glare
  vec3 sD = normalize(uSun); float sp = max(dot(R, sD), 0.0);
  wc += vec3(1.0, 0.95, 0.85) * (pow(sp, 60.0) * 0.4 + pow(sp, 10.0) * 0.06) * uGlare; // a soft glare only (calm water: no glinting flecks)
  diffuseColor.rgb = wc;
  // (round-4 group 13, review 3 N24: "under the lake" showed the drowned city as pebble walls standing above the water) clear
  // shallow water you see into: what lies under the surface shows through it, fainter the deeper the bottom and the flatter the
  // view (uSee.x: how clear, 0 = opaque, the default; uSee.y: metres of depth over which the bottom fades out). Only drawn
  // with the material made transparent for that shot (world.ts)
  // what shows through is darkened and turned green-blue by a multiply pass drawn first (seeMat, buildValley), so here the
  // water's own colour is only added on top, weaker where the bottom shows (premultiplied: the material is blended One + One
  // in that shot); a pale sky mirror over the see-through water read as fog or frosted glass, so it is pulled to deep teal;
  // the ripple crests stay nearly opaque, so the surface itself still reads over what lies under it
  if (uSee.x > 0.0) { float sk = uSee.x * exp(-max(dep, 0.0) / uSee.y) * smoothstep(0.04, 0.45, Vd.y) * (1.0 - smoothstep(uSeeC.z, uSeeC.w, length(p - uSeeC.xy))) * (1.0 - 0.85 * crestK);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02, 0.16, 0.24), 0.5 * (1.0 - crestK)) * (1.0 - sk); }`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * 0.0; reflectedLight.indirectDiffuse = diffuseColor.rgb * 1.0;");
  };
  m.customProgramCacheKey = () => "lcWater4_" + key;
  return { mat: m, U };
};

// ---------------- the ground's colour ----------------
const hex = (s: string) => new THREE.Color(s);
const DES = [hex("#c09a76"), hex("#b0835e"), hex("#cdaa84")], DES_DK = hex("#8e6348"), FLAT = [hex("#d8bc96"), hex("#ccae88")], WET = hex("#8a7660");
const groundCol = (x: number, z: number, out: THREE.Color) => {
  const y = lakeY(x, z), e = 1.5, s = Math.hypot(lakeY(x + e, z) - lakeY(x - e, z), lakeY(x, z + e) - lakeY(x, z - e)) / (2 * e);
  const a = z + 0.6 * x, b = y + 0.3 * x;
  const n = clamp01(0.5 + 0.3 * Math.sin(a * 0.023 + 1.1) * Math.sin(b * 0.05 + 0.3) + 0.2 * Math.sin(a * 0.071 + 2.3) * Math.sin(x * 0.043 - 0.5));
  out.copy(DES[0]).lerp(DES[1], n).lerp(DES[2], 0.4 * clamp01(0.5 + 0.5 * Math.sin(a * 0.011 - 0.7) * Math.sin(x * 0.017 + 1.9)));
  out.lerp(DES_DK, 0.6 * sstep(0.35, 0.9, s) * (0.6 + 0.4 * n));
  // the terrace: packed earth, a little browner
  const sd = Math.hypot(x - ST.x, z - ST.z), kf = 1 - sstep(ST.r * 0.5, ST.r * 1.2, sd);
  if (kf > 0) out.lerp(FLAT[0].clone().lerp(FLAT[1], n), kf);
  // the river's banks: darker damp silt just above the river's level
  out.lerp(WET, sstep(-52, -58, y));
  return out;
};
const colourSheet = (g: THREE.BufferGeometry, col = groundCol) => { const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { col(p.getX(i), p.getZ(i), t); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

// ---------------- jagged adobe ----------------
/** a hash of a vertex's own position: faces sharing a corner stay joined when it is moved (Lake Mead fix 8: boxes read as crates) */
const ph = (x: number, y: number, z: number, k: number) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + k * 4.1) * 43758.5453; return v - Math.floor(v) - 0.5; };
const jag = (g: THREE.BufferGeometry, top: number, side: number, k: number) => { const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = y > 0 ? 1 : 0.25;
    p.setXYZ(i, x + side * ph(x, y, z, k) * t, y + (y > 0 ? top * (ph(z, x, y, k + 1) - 0.1) : 0), z + side * ph(y, z, x, k + 2) * t); }
  g.computeVertexNormals(); return g; };
/** a wall piece from (ax, az) to (bx, bz) standing on the ground (gy), h tall, t thick; broken (ruin) or plastered (whole) */
const wallSeg = (b: Batch, mat: THREE.Material, ax: number, az: number, bx: number, bz: number, gy: (x: number, z: number) => number, h: number, t: number, k: number, broken: boolean) => {
  const L = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2, y = gy(x, z) - 0.3, ang = Math.atan2(bz - az, bx - ax);
  const g = new THREE.BoxGeometry(L + t * 0.9, h + 0.3, t, Math.max(2, Math.round(L / 0.5)), broken ? 3 : 1, 1);
  if (broken) jag(g, h * 0.28, 0.04, k); else jag(g, 0.04, 0.025, k);
  b.add(g, mat, new THREE.Matrix4().compose(V(x, y + (h + 0.3) / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -ang, 0)), V(1, 1, 1))); };

// ---------------- the Lost City ----------------
/** a house of rooms: nx by nz cells of `cell` metres round (cx, cz), turned ry; rooms listed in `skip` are left out (an
 *  irregular outline). Returns the wall lines so the ruin and the whole pueblo share one plan */
const has = (P: Plan, i: number, k: number) => i >= 0 && k >= 0 && i < P.nx && k < P.nz && !P.skip.has(`${i},${k}`);
/** the wall lines of a plan: every cell edge with a room on either side (shared walls once) */
const walls = (P: Plan) => { const out: [number, number, number, number, number][] = []; const c = Math.cos(P.ry), s = Math.sin(P.ry), h = P.cell / 2;
  const w = (lx: number, lz: number): [number, number] => [P.cx + lx * c - lz * s, P.cz + lx * s + lz * c];
  for (let i = 0; i <= P.nx; i++) for (let k = 0; k < P.nz; k++) if (has(P, i - 1, k) || has(P, i, k)) { const lx = (i - P.nx / 2) * P.cell, lz = (k - (P.nz - 1) / 2) * P.cell; const [ax, az] = w(lx, lz - h), [bx, bz] = w(lx, lz + h); out.push([ax, az, bx, bz, i * 31 + k * 7]); }
  for (let k = 0; k <= P.nz; k++) for (let i = 0; i < P.nx; i++) if (has(P, i, k - 1) || has(P, i, k)) { const lz = (k - P.nz / 2) * P.cell, lx = (i - (P.nx - 1) / 2) * P.cell; const [ax, az] = w(lx - h, lz), [bx, bz] = w(lx + h, lz); out.push([ax, az, bx, bz, i * 13 + k * 29 + 500]); }
  return out; };
/** one rough stone (jittered icosahedron), l long, h high, t thick, rotated ang about y */
const stoneG = (l: number, h: number, t: number, k: number) => { const g = new THREE.IcosahedronGeometry(0.5, 1); g.scale(l, h, t); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.16 * ph(x * 3, y * 3, z * 3, k); p.setXYZ(i, x * n, y * (0.86 + 0.14 * n), z * n); } g.computeVertexNormals(); return g; };
/** a rubble-stone wall stub from (ax, az) to (bx, bz): courses of rough stones laid in mud, the top course broken off unevenly,
 *  a low earth mound of fallen stuff along its foot (Lost City review 1: box slabs read as crates, a lattice or a trellis) */
export const stoneWall = (b: Batch, mats: THREE.Material[], mound: THREE.Material, ax: number, az: number, bx: number, bz: number, gy: (x: number, z: number) => number, h: number, t: number, k: number, broken = true, ss = 1) => {
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, ang = Math.atan2(bz - az, bx - ax), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -ang, 0));
  const CH = 0.15 * ss, nc = Math.max(1, Math.round(h / CH));
  for (let c = 0; c < nc; c++) { let s0 = (c % 2) * 0.17 - 0.1; let j = 0;
    // how far along the wall this course still stands (the top courses broken back)
    const keep0 = broken && c >= nc - 2 ? 0.25 * rr(k * 3.7 + c) : 0, keep1 = broken && c >= nc - 2 ? 1 - 0.3 * rr(k * 5.9 + c) : 1;
    while (s0 < L + 0.1) { const sl = (0.2 + 0.16 * rr(k * 13.1 + c * 7 + j)) * ss; const u = (s0 + sl / 2) / L; j++;
      if (u < keep0 || u > keep1 || (broken && c === nc - 1 && rr(k * 2.3 + c * 11 + j) < 0.35)) { s0 += sl + 0.02; continue; }
      const x = ax + ux * (s0 + sl / 2) + (rr(k + j * 3.3 + c) - 0.5) * 0.04 * uz, z = az + uz * (s0 + sl / 2) - (rr(k + j * 3.3 + c) - 0.5) * 0.04 * ux, sh = CH * (0.85 + 0.3 * rr(k * 7 + j + c * 5));
      const y = gy(x, z) - 0.05 + c * CH + sh / 2;
      b.add(stoneG(sl + 0.04, sh, t * (0.85 + 0.2 * rr(k * 9 + j * 2 + c)), k * 31 + j * 7 + c), mats[Math.floor(rr(k * 17.3 + j * 5.1 + c * 2.7) * mats.length)], new THREE.Matrix4().compose(V(x, y, z), q, V(1, 1, 1)));
      s0 += sl + 0.015; } }
  if (broken && ss <= 1) { // the mound of fallen stone and melted mud along the foot, on both sides
    const g = new THREE.SphereGeometry(0.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(L + 0.3, 0.22 + 0.18 * h, t + 0.6); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setY(i, y * (0.8 + 0.4 * (ph(x * 2, 0, z * 2, k) + 0.5))); } g.computeVertexNormals();
    const x = (ax + bx) / 2, z = (az + bz) / 2; b.add(g, mound, new THREE.Matrix4().compose(V(x, gy(x, z) - 0.08, z), q, V(1, 1, 1)));
    for (let r = 0; r < 4; r++) { const u = rr(k * 4.1 + r), sd = (rr(k * 6.6 + r) < 0.5 ? -1 : 1) * (t * 0.5 + 0.25 + 0.5 * rr(k * 8.8 + r)), w = 0.16 + 0.16 * rr(k + r * 5);
      const x2 = ax + ux * u * L - uz * sd, z2 = az + uz * u * L + ux * sd; b.add(stoneG(w * 1.4, w * 0.8, w, k * 5 + r), mats[r % mats.length], new THREE.Matrix4().compose(V(x2, gy(x2, z2) + w * 0.2, z2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3 * rr(r + k), rr(k * r) * 3, 0.2)), V(1, 1, 1))); } } };
export const stoneMats = () => [M("lcStone1", "#a89074", { flatShading: true }), M("lcStone2", "#988068", { flatShading: true }), M("lcStone3", "#b49c7c", { flatShading: true }), M("lcStone4", "#8c7a68", { flatShading: true })];
/** the houses as ruins (1924-1935): low broken walls of rough stone laid in mud, fallen rubble mounds along them, a few rooms
 *  heaped with rubble; muted tan and grey (never one saturated orange) */
const ruins = (G: THREE.Group, plans: Plan[], pi0 = 0) => { const b = new Batch(), ms = stoneMats(), mound = M("lcMound", "#b99a78", { flatShading: true });
  const gy = (x: number, z: number) => lakeY(x, z);
  plans.forEach((P, pj) => { const pi = pj + pi0; walls(P).forEach(([ax, az, bx, bz, k]) => { const kk = k + pi * 1000;
      if (rr(kk * 1.7) < (P.gap ?? 0.24)) {
        // (round-5 group 5, review 4 fault 7: the strip of bare sand where a wall piece has fallen away ran between two earth floors
        // as a pale straight line, plain through the lake's clear water) a strip of the same packed earth fills the doorway gap
        if (P.floor) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, W = 0.62, g = new THREE.PlaneGeometry(L + 0.3, W, 4, 1); g.rotateX(-Math.PI / 2);
          const pp = g.attributes.position as THREE.BufferAttribute; for (let v = 0; v < pp.count; v++) { const lx = pp.getX(v) + L / 2, lz = pp.getZ(v), x = ax + ux * lx - uz * lz, z = az + uz * lx + ux * lz; pp.setXYZ(v, x, gy(x, z) + 0.06, z); }
          g.computeVertexNormals(); b.add(g, M(`lcFloor${pi}`, P.floor, { flatShading: true }), new THREE.Matrix4()); }
        return; }
      const [h0, hx] = P.ruinH ?? [0.6, 0.9], h = h0 + hx * rr(kk * 3.1); stoneWall(b, ms, mound, ax, az, bx, bz, gy, h, 0.4, kk, true, P.stoneS ?? 1); });
    // a packed-earth floor in every room, darker than the sand, so each room reads as a room between its walls
    if (P.floor) { const fm = M(`lcFloor${pi}`, P.floor, { flatShading: true }), w = P.cell - 0.12, wS = P.cell - 0.45, c = Math.cos(P.ry), sn = Math.sin(P.ry); /* (round-5 group 5) the floors run nearly to each other under the walls (were 0.45 m apart: pale sand hairlines along every wall line seen from above); stones keep their old spread wS */
      for (let i = 0; i < P.nx; i++) for (let kq = 0; kq < P.nz; kq++) { if (P.skip.has(`${i},${kq}`)) continue; const [x0, z0] = cellAt(P, i, kq), g = new THREE.PlaneGeometry(w, w, 8, 8); g.rotateX(-Math.PI / 2);
        const pp = g.attributes.position as THREE.BufferAttribute; for (let v = 0; v < pp.count; v++) { const lx = pp.getX(v), lz = pp.getZ(v), x = x0 + lx * c - lz * sn, z = z0 + lx * sn + lz * c; pp.setXYZ(v, x, gy(x, z) + 0.06, z); }
        g.computeVertexNormals(); b.add(g, fm, new THREE.Matrix4());
        // a fallen stone or two lying on the floor of about half the rooms
        for (let r = 0; r < 2; r++) { const kk = i * 17 + kq * 5 + r * 3 + pi * 100; if (rr(kk * 2.9) < 0.55) continue; const sz = (0.22 + 0.14 * rr(kk * 1.3)) * (P.stoneS ?? 1), lx = (rr(kk * 4.7) - 0.5) * wS * 0.6, lz = (rr(kk * 6.1) - 0.5) * wS * 0.6, x = x0 + lx * c - lz * sn, z = z0 + lx * sn + lz * c;
          b.add(stoneG(sz * 1.3, sz * 0.55, sz, kk), ms[r % ms.length], new THREE.Matrix4().compose(V(x, gy(x, z) + 0.06 + sz * 0.15, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, rr(kk) * 3, 0.1)), V(1, 1, 1))); } } }
  });
  b.build(G); shadowAll(G); };

/** a roof hatch: a coping of four peeled logs round a 0.75 m opening, the opening's walls stepping down in darkening browns */
const hatch = (b: Batch, x: number, y: number, z: number, ry: number, log: THREE.Material, roof: THREE.Material) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), W = 1.05;
  const at = (lx: number, ly: number, lz: number) => V(lx, ly, lz).applyQuaternion(q).add(V(x, y, z));
  for (const [lx, lz, rot] of [[0, -W / 2 - 0.07, 0], [0, W / 2 + 0.07, 0], [-W / 2 - 0.07, 0, 1], [W / 2 + 0.07, 0, 1]] as [number, number, number][]) { const g = new THREE.CylinderGeometry(0.1, 0.11, W + 0.3, 9); g.rotateZ(Math.PI / 2); if (rot) g.rotateY(Math.PI / 2);
    b.add(g, log, new THREE.Matrix4().compose(at(lx, 0.07, lz), q, V(1, 1, 1))); }
  // the opening: the shaded inside walls painted on a plate just over the roof (a lit rim, darker down, a warm deep brown at the
  // bottom where the room's floor shows), so it reads as a way down, never a flat black square
  const tex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!;
    for (let r = 0; r < 32; r++) { const t = r / 31, c0 = [0x8a, 0x66, 0x46], c1 = [0x46, 0x33, 0x24]; g.fillStyle = `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * Math.pow(t, 0.7))).join(",")})`; g.fillRect(r, r, 64 - 2 * r, 64 - 2 * r); }
    g.fillStyle = "#6e5038"; g.fillRect(14, 40, 36, 10); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  b.add(new THREE.PlaneGeometry(W, W).rotateX(-Math.PI / 2), lam("lcHatchIn", () => ({ map: tex })), new THREE.Matrix4().compose(at(0, 0.006, 0), q, V(1, 1, 1))); void roof; };
/** a ladder: two peeled-log rails, splayed a little, with lashed rungs, leaning back `lean` (rad) */
export const ladder = (b: Batch, log: THREE.Material, x: number, y: number, z: number, ry: number, h: number, lean: number) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, ry, 0, "YXZ"));
  const at = (lx: number, ly: number) => V(lx, ly, 0).applyQuaternion(q).add(V(x, y, z));
  for (const sd of [-1, 1]) { const g = new THREE.CylinderGeometry(0.05, 0.06, h, 6); g.rotateZ(sd * 0.04); b.add(g, log, new THREE.Matrix4().compose(at(sd * 0.27, h / 2), q, V(1, 1, 1))); }
  for (let r = 0; r < Math.floor(h / 0.38); r++) { const ly = 0.95 + r * 0.38; if (ly > h - 0.15) break; const g = new THREE.CylinderGeometry(0.05, 0.05, 0.66, 8); g.rotateZ(Math.PI / 2); b.add(g, log, new THREE.Matrix4().compose(at(0, ly), q, V(1, 1, 1))); } };
/** a doorway in a wall face (the wall's outward normal along local +z after ry): plaster jambs proud of the wall, a log lintel,
 *  a stone sill, the opening a deep brown under a hide hung over its upper half */
const doorway = (b: Batch, x: number, gy0: number, z: number, ry: number, wm: THREE.Material, log: THREE.Material) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0));
  const at = (lx: number, ly: number, lz: number) => V(lx, ly, lz).applyQuaternion(q).add(V(x, gy0, z));
  b.add(new THREE.BoxGeometry(0.62, 1.15, 0.02), M("lcDoorIn", "#5a4232"), new THREE.Matrix4().compose(at(0, 0.62, 0.01), q, V(1, 1, 1)));
  b.add(new THREE.BoxGeometry(0.6, 0.55, 0.03), M("lcHide", "#c8a478"), new THREE.Matrix4().compose(at(0, 0.98, 0.05), q, V(1, 1, 1)));
  for (const sd of [-1, 1]) b.add(new THREE.BoxGeometry(0.14, 1.25, 0.12), wm, new THREE.Matrix4().compose(at(sd * 0.38, 0.62, 0.05), q, V(1, 1, 1)));
  const lg = new THREE.CylinderGeometry(0.07, 0.07, 1.05, 6); lg.rotateZ(Math.PI / 2); b.add(lg, log, new THREE.Matrix4().compose(at(0, 1.3, 0.08), q, V(1, 1, 1)));
  b.add(new THREE.BoxGeometry(0.85, 0.12, 0.22), M("lcSill", "#9a8a74", { flatShading: true }), new THREE.Matrix4().compose(at(0, 0.1, 0.1), q, V(1, 1, 1))); };
/** the same houses whole (about AD 1100): plastered adobe walls, flat roofs on peeled-log beams (their ends out past the
 *  walls), a second storey on some rooms, ladders up through the roofs, a few doorways */
const pueblo = (G: THREE.Group, plans: Plan[]) => { const b = new Batch(), wm = M("lcPlaster", "#c99c70", { flatShading: true }), wm2 = M("lcPlaster2", "#bd9066", { flatShading: true }), roof = M("lcRoof", "#9a7652", { flatShading: true }), log = M("lcViga", "#8e6c4a"), dark = M("lcDoor", "#3a2a20");
  const gy = (x: number, z: number) => lakeY(x, z), H = 2.3;
  plans.forEach((P, pi) => { walls(P).forEach(([ax, az, bx, bz, k]) => wallSeg(b, rr(k + pi) > 0.5 ? wm : wm2, ax, az, bx, bz, gy, H, 0.42, k, false));
    const c = Math.cos(P.ry), s = Math.sin(P.ry);
    for (let i = 0; i < P.nx; i++) for (let k = 0; k < P.nz; k++) { if (!has(P, i, k)) continue; const [x, z] = cellAt(P, i, k), y = gy(x, z) + H; const hc = P.cell / 2 + 0.21;
      // the roof: a slab with log ends poking out on two sides
      const rg = new THREE.BoxGeometry(P.cell + 0.42, 0.22, P.cell + 0.42); b.add(rg, roof, new THREE.Matrix4().compose(V(x, y + 0.08, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -P.ry, 0)), V(1, 1, 1)));
      for (let q = 0; q < 3; q++) { const lz = (q - 1) * P.cell * 0.32, lg = new THREE.CylinderGeometry(0.08, 0.09, P.cell + 1.1, 12); lg.rotateZ(Math.PI / 2);
        b.add(lg, log, new THREE.Matrix4().compose(V(x - lz * s, y - 0.06, z + lz * c), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -P.ry, 0)), V(1, 1, 1))); }
      void hc;
      // a second storey
      if (P.two.has(`${i},${k}`)) { for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as [number, number][]) { const lx0 = dx * P.cell / 2, lz0 = dz * P.cell / 2, ex = dz !== 0 ? P.cell / 2 : 0, ez = dx !== 0 ? P.cell / 2 : 0;
          const ax = x + (lx0 - ex) * c - (lz0 - ez) * s, az = z + (lx0 - ex) * s + (lz0 - ez) * c, bx = x + (lx0 + ex) * c - (lz0 + ez) * s, bz = z + (lx0 + ex) * s + (lz0 + ez) * c;
          wallSeg(b, wm, ax, az, bx, bz, () => y + 0.18, 2.1, 0.4, i * 17 + k * 3 + dx * 5 + dz * 7, false); }
        b.add(rg.clone(), roof, new THREE.Matrix4().compose(V(x, y + 2.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -P.ry, 0)), V(1, 1, 1))); }
      // a hatch and a ladder on every fourth roof: a raised coping of logs round the opening, the opening's inside walls
      // shaded down into the room, the ladder standing up out of it (Lost City review 1: a flat black square read as a hole)
      if ((i * 7 + k * 3 + pi) % 4 === 0 && !P.two.has(`${i},${k}`)) { const hx = x + 0.3 * c, hz = z + 0.3 * s; hatch(b, hx, y + 0.19, hz, -P.ry, log, roof);
        // turned 45 degrees off the walls (alternating), so no camera sees a ladder edge-on as a bare pole (Lost City review 2, fault 24)
        ladder(b, log, hx, y + 0.19 - 0.9, hz, -P.ry + Math.PI / 4 + ((i + k) % 2) * Math.PI / 2, 2.5, 0.16); } }
    // doorways on the outer walls: a plastered frame standing proud of the wall, a log lintel, a sill, and a hide hung over the
    // upper part (never a flat dark rectangle)
    for (let k = 0; k < P.nz; k += 3) { const i = 0; if (!has(P, i, k)) continue; const [x, z] = cellAt(P, i, k), lx = -P.cell / 2 - 0.21; const dx = x + lx * c, dz = z + lx * s;
      doorway(b, dx, gy(dx, dz), dz, -P.ry - Math.PI / 2, wm, log); } });
  // logs and ladders cast no shadow: their card-thin shadows read as slanted streaks and ghost ladders on the walls (review 2, 14)
  b.build(G); shadowAll(G); G.traverse((o) => { if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).material === log) o.castShadow = false; }); };

// ---------------- props (posed per shot) ----------------
const wood = () => M("lcWood", "#8a6440"), steel = () => M("lcSteel", "#5a5e62");
/** a long-handled shovel: the blade at the origin pointing down -y, the handle up +y (1.45 m) */
const shovel = () => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.25, 6), wood()); h.position.y = 0.78; g.add(h);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.03), steel()); bl.position.y = 0.0; g.add(bl); const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.16, 6), steel()); nk.position.y = 0.2; g.add(nk);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.04), wood()); grip.position.y = 1.42; g.add(grip); shadowAll(g); return g; };
/** a sifting screen on two legs: a wooden frame with a wire mesh (drawn as a square grid), lumps of dug soil and stones on it,
 *  a rough heap of sifted dirt under it (Lost City review 1: a flat round soil disc read as a pizza) */
const meshTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d")!; g.fillStyle = "#8a7a62"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#3a3a36"; g.lineWidth = 2; for (let i = 0; i <= 128; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const lumps = (b: Batch, m: THREE.Material[], n: number, rx: number, rz: number, y: number, k: number, sz = 0.07) => { for (let i = 0; i < n; i++) { const w = sz * (0.6 + 0.8 * rr(k + i * 3.1)), x = (rr(k * 2 + i * 5.3) - 0.5) * 2 * rx, z = (rr(k * 7 + i * 1.7) - 0.5) * 2 * rz;
  b.add(stoneG(w * 1.3, w * 0.8, w, k + i), m[i % m.length], new THREE.Matrix4().makeTranslation(x, y + w * 0.3, z)); } };
const sifter = () => { const g = new THREE.Group(); const w = wood(); const fr = new THREE.Group();
  for (const [x, z, sx, sz] of [[0, -0.45, 1.0, 0.07], [0, 0.45, 1.0, 0.07], [-0.5, 0, 0.07, 0.97], [0.5, 0, 0.07, 0.97]] as [number, number, number, number][]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.12, sz), w); m.position.set(x, 0, z); fr.add(m); }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.85).rotateX(-Math.PI / 2), lam("lcMeshT", () => ({ map: meshTex() }))); fr.add(mesh);
  const sm = [M("lcSoil", "#9a7a58", { flatShading: true }), M("lcSoil2", "#86684a", { flatShading: true }), M("lcStone2", "#988068", { flatShading: true })];
  { const b = new Batch(); lumps(b, sm, 14, 0.25, 0.22, 0.0, 3); b.build(fr); }
  fr.rotation.z = 0.45; fr.position.y = 0.75; g.add(fr);
  for (const z of [-0.42, 0.42]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 5), w); leg.position.set(0.32, 0.47, z); leg.rotation.z = -0.15; g.add(leg); }
  { const b = new Batch(); const hp = new THREE.IcosahedronGeometry(0.4, 1); const p = hp.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.25 * ph(x * 4, y * 4, z * 4, 9); p.setXYZ(i, x * n * 1.2, Math.max(0, y) * n * 0.7, z * n); } hp.computeVertexNormals();
    b.add(hp, sm[0], new THREE.Matrix4().makeTranslation(-0.45, 0, 0)); lumps(b, sm, 8, 0.4, 0.4, 0.02, 11, 0.06); b.build(g); }
  shadowAll(g); return g; };
/** a wheelbarrow: a steel tray on one wheel, two handles (the handles toward -x) */
const barrow = () => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.32, 4, 1, true).rotateY(Math.PI / 4).scale(1.3, 1, 0.9), M("lcBarrow", "#3e5a46", { side: THREE.DoubleSide, flatShading: true }));
  tr.position.set(0.15, 0.55, 0); g.add(tr); const soil = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1).scale(1.3, 0.35, 0.9), M("lcSoil", "#9a7a58", { flatShading: true })); soil.position.set(0.15, 0.68, 0); g.add(soil);
  const wh = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 16), M("lcTyre", "#2a2a2a")); wh.position.set(0.72, 0.21, 0); g.add(wh);
  for (const z of [-0.26, 0.26]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 5), wood()); h.rotation.z = Math.PI / 2 + 0.12; h.position.set(-0.05, 0.5, z); g.add(h);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 5), steel()); leg.position.set(-0.2, 0.25, z); g.add(leg); }
  shadowAll(g); return g; };
/** a clay pot: black-on-white painted bowl shape (lathe), a canteen-like jar */
const pot = () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.04 + 0.16 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95) + (t > 0.85 ? 0.03 : 0), t * 0.3)); }
  const g = new THREE.Group(); const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d")!; x.fillStyle = "#ece6d8"; x.fillRect(0, 0, 256, 64); x.fillStyle = "#2a2420";
  for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 32, 44); x.lineTo(i * 32 + 16, 20); x.lineTo(i * 32 + 32, 44); x.fill(); } x.fillRect(0, 50, 256, 5); x.fillRect(0, 10, 256, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); g.add(m); shadowAll(g); return g; };
/** an open notebook: two pages (a board 0.3 x 0.2 m), its back dark */
const notebook = () => { const g = new THREE.Group(); const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshLambertMaterial({ map: noteTex(), emissive: "#ffffff", emissiveIntensity: 0.45, emissiveMap: noteTex() })); pg.position.z = 0.006; g.add(pg);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.01), M("lcNoteB", "#3a2a1e")); g.add(bk); shadowAll(g); return g; };
/** a newspaper held open (0.58 m tall, the paper's own proportions) */
const newspaper = () => { const g = new THREE.Group(); const t = paperTex(); const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.58), new THREE.MeshLambertMaterial({ map: t, emissive: "#ffffff", emissiveIntensity: 0.4, emissiveMap: t })); pg.position.z = 0.004; g.add(pg);
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.58), M("lcPaperB", "#d8d0bc")); bk.rotation.y = Math.PI; g.add(bk); return g; };
/** a crate of finds: a plain open packing crate of wide planks (no gaps between them, so nothing shows through like a drawer
 *  slot), corner battens, packed to the rim with straw for the pots (round-4 group 10, review 3 fault 13: the slatted crate
 *  with pot rims in it read as a chest of drawers with a ring on top). 0.72 x 0.5 m, 0.42 m high; its front faces +z */
const crate = () => { const g = new THREE.Group(), b = new Batch(), wd = M("lcCrate", "#9a7040", { flatShading: true }), wd2 = M("lcCrate2", "#8a6236", { flatShading: true }), bat = M("lcCrateBat", "#6e4c2a", { flatShading: true });
  const W = 0.72, D = 0.5, H = 0.42, ph3 = H / 3;
  b.add(new THREE.BoxGeometry(W, 0.03, D), bat, new THREE.Matrix4().makeTranslation(0, 0.015, 0));
  // four sides, three wide planks each, edge to edge (a hairline shade change only, no gap)
  for (const [x, z, sx, sz] of [[0, -D / 2, W, 0.022], [0, D / 2, W, 0.022], [-W / 2, 0, 0.022, D], [W / 2, 0, 0.022, D]] as [number, number, number, number][])
    for (let l = 0; l < 3; l++) b.add(new THREE.BoxGeometry(sx, ph3 - 0.004, sz), l % 2 ? wd2 : wd, new THREE.Matrix4().makeTranslation(x, ph3 / 2 + l * ph3, z));
  // corner battens, a little proud of the planks
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]]) b.add(new THREE.BoxGeometry(0.055, H + 0.01, 0.055), bat, new THREE.Matrix4().makeTranslation(x, H / 2, z));
  // the straw: a lumpy pale-gold bed just over the rim, loose stalks poking out over the edges
  const st = M("lcStraw", "#d8b862", { flatShading: true }), st2 = M("lcStraw2", "#c4a250", { flatShading: true });
  { const sg = new THREE.IcosahedronGeometry(0.5, 2); const p = sg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.18 * ph(x * 7, y * 7, z * 7, 3); p.setXYZ(i, x * (W - 0.03) * n, Math.max(-0.1, y) * 0.16 * n, z * (D - 0.03) * n); }
    sg.computeVertexNormals(); b.add(sg, st, new THREE.Matrix4().makeTranslation(0, H - 0.04, 0)); }
  for (let i = 0; i < 18; i++) { const a = rr(i * 3.7) * Math.PI * 2, r = 0.55 + 0.45 * rr(i * 5.1), x = Math.cos(a) * r * (W / 2 - 0.02), z = Math.sin(a) * r * (D / 2 - 0.02), L = 0.1 + 0.1 * rr(i * 7.3);
    const sg = new THREE.CylinderGeometry(0.006, 0.006, L, 4); sg.rotateZ(1.0 + 0.5 * rr(i * 2.3)); sg.rotateY(-a);
    b.add(sg, i % 2 ? st : st2, new THREE.Matrix4().makeTranslation(x, H + 0.02, z)); }
  b.build(g); shadowAll(g); return g; };
/** a hand's grip on a held paper or prop edge (a small rounded mitten in the holder's skin, drawn in front of the edge so the
 *  hand reads as holding it) */
const grip = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8).scale(0.8, 1.15, 0.7), new THREE.MeshLambertMaterial({ color: "#e8c09a" })); g.add(m);
  const rim = new THREE.Mesh(new THREE.SphereGeometry(0.043, 10, 8).scale(0.8, 1.15, 0.7), new THREE.MeshBasicMaterial({ color: "#241726", side: THREE.BackSide })); g.add(rim); return g; };
/** a pencil (yellow, a dark point) */
const pencil = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 6), M("lcPencil", "#e8b830")); g.add(m);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 6), M("lcPencilT", "#3a2a20")); tip.position.y = -0.085; tip.rotation.x = Math.PI; g.add(tip); return g; };
/** a low heap of loose dug earth where a spade is driven in */
const heap = () => { const g = new THREE.IcosahedronGeometry(0.3, 2); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.22 * ph(x * 6, y * 6, z * 6, 5); p.setXYZ(i, x * n * 1.1, Math.max(-0.02, y) * n * 0.5, z * n); } g.computeVertexNormals();
  const o = new THREE.Group(); const b = new Batch(); b.add(g, M("lcSoil2", "#86684a", { flatShading: true })); lumps(b, [M("lcSoil", "#9a7a58", { flatShading: true })], 5, 0.25, 0.25, 0.02, 21, 0.05); b.build(o); shadowAll(o); return o; };
/** a rough building stone, carried in two hands */
const stone = () => { const b = new Batch(), g = new THREE.Group(); b.add(stoneG(0.36, 0.2, 0.26, 77), M("lcStone3", "#b49c7c", { flatShading: true })); b.build(g); shadowAll(g); return g; };
/** a wall being built about AD 1100: three courses of stone laid in mud, the top one half laid, a mud pot beside it */
const newwall = () => { const b = new Batch(), g = new THREE.Group(); stoneWall(b, stoneMats(), M("lcMound", "#b99a78"), -1.1, 0, 1.1, 0, () => 0, 0.62, 0.4, 41, false);
  b.build(g); shadowAll(g); return g; };
/** a ruined wall stub of the 1920s city, 2.6 m long, broken off unevenly with its mound of fallen stone (Lost City review 3,
 *  shot 4: "reported ruins along the Muddy River" showed no ruins): laid out as rooms in a shot's props; each copy a new seed */
let ruinN = 0;
const ruin = () => { const b = new Batch(), g = new THREE.Group(); stoneWall(b, stoneMats(), M("lcMound", "#b99a78", { flatShading: true }), -1.3, 0, 1.3, 0, () => 0, 0.75, 0.42, 61 + 37 * ruinN++, true);
  b.build(g); shadowAll(g); return g; };
/** a sun-dried adobe brick's mud: the same mud as the half-built walls' blocks, mottled lighter and darker, a few pits and straw
 *  flecks, and no painted rim (round-4 group 11, review 3 N20: the stacked and carried blocks, sharp boxes with a dark painted
 *  rim and lighter tops, read as hay bales or wooden crates) */
const adobeMudM = () => lam("lcAdobeMudR3", () => ({ map: (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!;
  // (Lost City review 4, R1-46) the same duller grey-brown mud as the walls' blocks (was a bright #b88758 that read yellow)
  g.fillStyle = "#7e634b"; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 60; i++) { const x = (i * 41) % 64, y = (i * 29 + 7) % 64, r = 1.5 + ((i * 7) % 4); g.fillStyle = i % 3 ? "rgba(122,86,54,0.25)" : "rgba(214,172,124,0.28)"; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = "rgba(214,180,118,0.35)"; for (let i = 0; i < 4; i++) { g.save(); g.translate((i * 37) % 52 + 6, (i * 23) % 52 + 6); g.rotate(i * 1.3); g.fillRect(-3, -0.6, 6, 1.2); g.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
/** one hand-moulded mud brick: a box with soft, slumped, rounded edges and a slightly uneven top (never a sharp-cornered box) */
const mudBrickG = (w: number, h: number, d: number, k: number) => { const g = new THREE.BoxGeometry(w, h, d, 5, 2, 4), p = g.attributes.position as THREE.BufferAttribute, r = Math.min(h, d) * 0.32;
  const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r, c = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cx = c(x, ix), cy = c(y, iy), cz = c(z, iz), dx = x - cx, dy = y - cy, dz = z - cz, l = Math.hypot(dx, dy, dz) || 1;
    const n = 1 + 0.08 * ph(x, y, z, k); p.setXYZ(i, cx + (dx / l) * r * n, cy + (dy / l) * r * n + (y > 0 ? 0.012 * ph(z, x, 0, k + 3) : 0), cz + (dz / l) * r * n); }
  g.computeVertexNormals(); return g; };
/** a stack of adobe bricks as a brickyard piles them: courses of bricks laid crosswise (two across, three along, turned a quarter
 *  each course), small gaps between, so it reads as a pile of many bricks */
const bricks = () => { const b = new Batch(), m = adobeMudM(); let n = 0;
  for (let l = 0; l < 5; l++) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const g = mudBrickG(0.4, 0.12, 0.26, 3 + n++), a = (i - 1) * 0.29, bb = (k - 0.5) * 0.43, rot = l % 2 ? Math.PI / 2 : 0;
    const mt = new THREE.Matrix4().compose(V(l % 2 ? a : bb, 0.065 + l * 0.128, l % 2 ? bb : a), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot + 0.04 * ph(l, i, k, 9), 0)), V(1, 1, 1)); b.add(g, m, mt); }
  const g = new THREE.Group(); b.build(g); shadowAll(g); return g; };
/** one adobe brick (carried, or being laid) */
const brick = () => { const g = new THREE.Mesh(mudBrickG(0.4, 0.12, 0.26, 7), adobeMudM()); shadowAll(g); const o = new THREE.Group(); o.add(g); return o; };
/** a white canvas wall tent */
const tent = () => { const g = new THREE.Group(), cm = M("lcCanvas", "#e8e2d2", { flatShading: true, side: THREE.DoubleSide });
  const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(-1.6, 1.1); sh.lineTo(0, 2.3); sh.lineTo(1.6, 1.1); sh.lineTo(1.6, 0); sh.closePath();
  const e = new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); e.translate(0, 0, -1.8); g.add(new THREE.Mesh(e, cm));
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4), M("lcTentD", "#8a7a5a")); door.position.set(0, 0.7, 1.81); g.add(door); shadowAll(g); return g; };
/** a flag on a pole: a 3 m pole with a gilt ball, flying Nevada's state flag as it was in 1924 (Clara Crisler's 1915 design:
 *  a blue field, the state seal in the middle, 36 stars round it for the 36th state), hanging in gentle folds. (Lost City
 *  review 3: the Stars and Stripes is federal and said nothing about a governor or Nevada; no lettering, so no unverified text) */
const flag = () => { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 3.0, 8), M("lcPole", "#6a5a48")); pole.position.y = 1.5; g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M("lcGilt", "#d8b040")); ball.position.y = 3.04; g.add(ball);
  const cv = document.createElement("canvas"); cv.width = 380; cv.height = 220; const x = cv.getContext("2d")!; x.fillStyle = "#24408c"; x.fillRect(0, 0, 380, 220);
  const cx = 190, cy = 110;
  // the ring of 36 stars
  const star = (sx: number, sy: number, r: number) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; x.lineTo(sx + rr * Math.cos(a), sy + rr * Math.sin(a)); } x.closePath(); x.fill(); };
  x.fillStyle = "#f4f0e0"; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; star(cx + 92 * Math.cos(a), cy + 84 * Math.sin(a), 6.5); }
  // the seal: a gold ring round a little picture of the state (sky, sun over snowy mountains, green valley, a mine's trestle)
  x.fillStyle = "#d8b040"; x.beginPath(); x.arc(cx, cy, 62, 0, 7); x.fill(); x.fillStyle = "#f4ecd0"; x.beginPath(); x.arc(cx, cy, 55, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(cx, cy, 50, 0, 7); x.clip(); x.fillStyle = "#8cc4e8"; x.fillRect(cx - 50, cy - 50, 100, 100);
  x.fillStyle = "#f2c840"; x.beginPath(); x.arc(cx + 2, cy - 8, 14, 0, 7); x.fill();
  x.fillStyle = "#7a6a8a"; x.beginPath(); x.moveTo(cx - 52, cy + 10); x.lineTo(cx - 26, cy - 22); x.lineTo(cx - 8, cy + 2); x.lineTo(cx + 18, cy - 26); x.lineTo(cx + 52, cy + 8); x.lineTo(cx + 52, cy + 20); x.lineTo(cx - 52, cy + 20); x.fill();
  x.fillStyle = "#f4f4f4"; x.beginPath(); x.moveTo(cx - 33, cy - 14); x.lineTo(cx - 26, cy - 22); x.lineTo(cx - 19, cy - 14); x.fill(); x.beginPath(); x.moveTo(cx + 11, cy - 18); x.lineTo(cx + 18, cy - 26); x.lineTo(cx + 25, cy - 18); x.fill();
  x.fillStyle = "#5a9a48"; x.fillRect(cx - 52, cy + 12, 104, 40); x.fillStyle = "#c8a050"; x.fillRect(cx - 52, cy + 30, 104, 22);
  x.strokeStyle = "#5a4030"; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 40, cy + 28); x.lineTo(cx - 40, cy + 8); x.lineTo(cx - 14, cy + 8); x.lineTo(cx - 14, cy + 28); x.stroke(); x.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const fg = new THREE.PlaneGeometry(1.2, 0.7, 16, 1); const pp = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) { const u = (pp.getX(i) + 0.6) / 1.2; pp.setZ(i, 0.07 * Math.sin(u * 9) * u); pp.setY(i, pp.getY(i) - 0.12 * u * u); } fg.computeVertexNormals();
  const f = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, emissive: "#ffffff", emissiveIntensity: 0.25, emissiveMap: t })); f.position.set(0.63, 2.6, 0); g.add(f); shadowAll(g); return g; };
/** an agave (century plant): a rosette of thick, pointed blue-green leaves fanning up and out from the ground, so it reads as a
 *  desert plant even close to the lens (round-4 group 13: dressing for the museum yard's foreground); each copy a new seed */
let agaveN = 0;
const agave = () => { const g = new THREE.Group(), b = new Batch(), k = 31 * agaveN++, lf = M("lcAgave", "#6f8c76", { flatShading: true }), lf2 = M("lcAgave2", "#5e7c68", { flatShading: true });
  for (let i = 0; i < 22; i++) { const ring = i < 11 ? 0 : i < 18 ? 1 : 2, n = [11, 7, 4][ring], a = ((i - [0, 11, 18][ring]) / n) * Math.PI * 2 + ring * 0.4 + 0.35 * rr(k + i * 1.7), L = [0.85, 0.7, 0.5][ring] * (0.85 + 0.3 * rr(k + i * 2.3)), tilt = [0.95, 0.55, 0.2][ring] + 0.25 * rr(k + i * 3.7);
    const lg = new THREE.ConeGeometry(0.13, L, 5); lg.scale(1, 1, 0.4); lg.translate(0, L / 2, 0); lg.rotateX(tilt); lg.rotateY(a);
    b.add(lg, i % 3 ? lf : lf2, new THREE.Matrix4().makeTranslation(0, 0.02, 0)); }
  b.build(g); g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; o.layers.set(NOINK); }); return g; };
const MAKERS: Record<PropKind, () => THREE.Object3D> = { shovel, sifter, barrow, pot, notebook, paper: newspaper, crate, bricks, brick, tent, grip, pencil, stone, newwall, heap, flag, ruin, agave };
export class Props { private pool = new Map<PropKind, THREE.Object3D[]>(); constructor(private G: THREE.Group) {}
  begin() { for (const l of this.pool.values()) l.forEach((o) => (o.visible = false)); }
  use(kind: PropKind, i: number) { let l = this.pool.get(kind); if (!l) this.pool.set(kind, (l = [])); while (l.length <= i) { const o = MAKERS[kind](); o.visible = false; this.G.add(o); l.push(o); } l[i].visible = true; return l[i]; } }

// ---------------- the museum ----------------
/** the cart track up the museum's hill (u 0: the yard north of the building; 1: down the north slope toward the valley), x, z */
const trackP = (u: number): [number, number] => [MUS.x - 8 - 30 * u + 7 * Math.sin(u * 6.5), MUS.z + 19 + 95 * u];
/** how far a point lies off the museum shot's camera lane (from the low north wall down the slope, north-north-west) */
const camLane = (x: number, z: number) => { const ax = MUS.x, az = MUS.z + 14, bx = MUS.x - 26, bz = MUS.z + 90, vx = bx - ax, vz = bz - az, t = clamp01(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); return Math.hypot(x - ax - vx * t, z - az - vz * t); };
/** roughly how far (metres, signed) a point lies off the track */
const trackD = (x: number, z: number) => { let b = 1e9; for (let i = 0; i <= 40; i++) { const [px, pz] = trackP(i / 40), d = Math.hypot(x - px, z - pz); if (d < b) b = d; } return b; };
// ----
/** the museum on its hilltop pad in Overton: a long adobe building with a flat roof and log ends, a deep porch at its door
 *  facing -x (down toward the valley), the sign board over the porch; the rebuilt pueblo and the pit house beside it. `build`
 *  is the half-built state (walls a few courses up, no roof, stacks of bricks) */
const museum = (G: THREE.Group, done: boolean) => { const b = new Batch(), wm = done ? M("lcMusW", "#c8986a", { flatShading: true }) : adobeBrickM(), wm2 = done ? M("lcMusW2", "#bb8c60", { flatShading: true }) : adobeBrickM(), log = M("lcViga", "#8e6c4a"), dark = M("lcWin", "#2c2a2a"), trim = M("lcTrim", "#5a3a24");
  // (round-4 group 10, review 3 R1-46: the half-built museum was one long knee-high wall in a red and grey brick pattern, no
  // building) half-built, the walls stand 2 m (about half the finished 4.6 m) with the openings of a building in them: the
  // door's gap in a timber frame and four window openings in the front wall, each a timber frame on its sill with a lintel
  const gy = (x: number, z: number) => lakeY(x, z), x0 = MUS.x - 5, x1 = MUS.x + 5, z0 = MUS.z - 13, z1 = MUS.z + 13, H = done ? 4.6 : 2.0;
  const top = (k: number) => 0 * k;
  // four walls (the front, facing -x, has the door's gap)
  const seg = (ax: number, az: number, bx: number, bz: number, k: number, h = H - top(k)) => wallSeg(b, rr(k) > 0.5 ? wm : wm2, ax, az, bx, bz, gy, h, 0.6, k, false);
  if (done) { seg(x0, z0, x0, MUS.z - 1.2, 1); seg(x0, MUS.z + 1.2, x0, z1, 2); }
  else { const WIN = [-8, -4.5, 4.5, 8], hw = 0.6, sill = 0.95, tm = M("lcFrameW", "#6e5034", { flatShading: true });
    // the front wall in runs between the openings: full height between, sill height under each window
    const cuts: [number, number, number][] = []; let zc = z0;
    for (const w of [...WIN.filter((v) => v < 0).map((v) => MUS.z + v), MUS.z - 1.2, MUS.z + 1.2, ...WIN.filter((v) => v > 0).map((v) => MUS.z + v)]) {
      if (Math.abs(w - (MUS.z - 1.2)) < 1e-6) { cuts.push([zc, w, H]); zc = MUS.z + 1.2; continue; } if (Math.abs(w - (MUS.z + 1.2)) < 1e-6) continue;
      cuts.push([zc, w - hw - 0.27, H], [w - hw, w + hw, sill]); zc = w + hw + 0.27; } // wallSeg runs 0.27 m past each end: trimmed so the opening stays 1.2 m
    cuts.push([zc, z1, H]); cuts.forEach(([za, zb, h], i) => seg(x0, za, x0, zb, 11 + i, h));
    // the window frames (posts, sill board, head) and a lintel log over each opening, on the wall's line
    for (const w of WIN) { const z = MUS.z + w, yb = gy(x0, z) + sill;
      for (const d of [-hw + 0.05, hw - 0.05]) b.add(new THREE.BoxGeometry(0.66, H - sill, 0.1), tm, new THREE.Matrix4().makeTranslation(x0, yb + (H - sill) / 2, z + d));
      b.add(new THREE.BoxGeometry(0.72, 0.08, 1.3), tm, new THREE.Matrix4().makeTranslation(x0, yb + 0.04, z));
      { const lg = new THREE.CylinderGeometry(0.1, 0.11, 1.7, 10); lg.rotateX(Math.PI / 2); b.add(lg, log, new THREE.Matrix4().makeTranslation(x0, gy(x0, z) + H - 0.08, z)); } }
    // the door frame: two posts and a head beam, standing a little over the walls (the door's height)
    for (const dz of [-0.88, 0.88]) b.add(new THREE.BoxGeometry(0.66, 2.5, 0.14), tm, new THREE.Matrix4().makeTranslation(x0, gy(x0, MUS.z) + 1.25, MUS.z + dz));
    b.add(new THREE.BoxGeometry(0.7, 0.16, 2.0), tm, new THREE.Matrix4().makeTranslation(x0, gy(x0, MUS.z) + 2.5, MUS.z)); }
  // (round-4 group 11) half-built, the north end wall is only a few courses up (0.85 m): the museum shot's bricklayers stand
  // inside and lay the next course on its top, the camera outside it
  seg(x1, z0, x1, z1, 3); seg(x0, z0, x1, z0, 4); seg(x0, z1, x1, z1, 5, done ? H : MUS_BACK_H);
  if (done) {
    // over the door: the wall above the opening, the roof, the parapet, the log ends
    b.add(new THREE.BoxGeometry(0.6, 1.6, 2.6), wm, new THREE.Matrix4().makeTranslation(x0, gy(x0, MUS.z) + H - 0.8, MUS.z));
    b.add(new THREE.BoxGeometry(10.8, 0.3, 26.8), M("lcMusRoof", "#9a7652", { flatShading: true }), new THREE.Matrix4().makeTranslation(MUS.x, gy(MUS.x, MUS.z) + H, MUS.z));
    for (let k = 0; k < 13; k++) { const z = z0 + 1 + k * 2, lg = new THREE.CylinderGeometry(0.12, 0.13, 11.6, 12); lg.rotateZ(Math.PI / 2); b.add(lg, log, new THREE.Matrix4().makeTranslation(MUS.x, gy(MUS.x, z) + H - 0.35, z)); }
    // the door: a plank door in a dark wooden frame, set back in the opening, with a brass knob; glass windows with sills
    // (Lost City review 1: a flat dark rectangle with no frame, leaf or knob; black windows)
    const trimM = M("lcTrim", "#5a3a24");
    b.add(new THREE.BoxGeometry(0.08, 2.4, 1.9), lam("lcDoorLeaf", () => ({ map: doorTex() })), new THREE.Matrix4().makeTranslation(x0 + 0.1, gy(x0, MUS.z) + 1.2, MUS.z));
    for (const dz of [-1.02, 1.02]) b.add(new THREE.BoxGeometry(0.75, 2.62, 0.16), trimM, new THREE.Matrix4().makeTranslation(x0, gy(x0, MUS.z) + 1.31, MUS.z + dz));
    b.add(new THREE.BoxGeometry(0.75, 0.2, 2.3), trimM, new THREE.Matrix4().makeTranslation(x0, gy(x0, MUS.z) + 2.62, MUS.z));
    b.add(new THREE.SphereGeometry(0.06, 10, 8), M("lcKnob", "#c8a040"), new THREE.Matrix4().makeTranslation(x0 + 0.0, gy(x0, MUS.z) + 1.1, MUS.z + 0.7));
    for (const z of [MUS.z - 8, MUS.z - 4.5, MUS.z + 4.5, MUS.z + 8]) { b.add(new THREE.PlaneGeometry(1.1, 1.2).rotateY(-Math.PI / 2), lam("lcWinG", () => ({ map: windowTex() })), new THREE.Matrix4().makeTranslation(x0 - 0.31, gy(x0, z) + 2.1, z));
      b.add(new THREE.BoxGeometry(0.22, 0.1, 1.35), trimM, new THREE.Matrix4().makeTranslation(x0 - 0.36, gy(x0, z) + 1.47, z));
      b.add(new THREE.BoxGeometry(0.16, 0.12, 1.4), trimM, new THREE.Matrix4().makeTranslation(x0 - 0.33, gy(x0, z) + 2.75, z)); }
    // (round-4 group 12, review 3 N22: from the rebuilt pueblo's side the museum was its blank south end, a plain box that read
    // as nothing) the south end facing the pueblo and the pit house gets a door like the front's (plank leaf, dark frame, brass
    // knob), two glass windows and a name board over the door, so from there too it reads as the museum
    { const zf = z0 - 0.3, xd = MUS.x + 1.0, gd = gy(xd, z0);
      b.add(new THREE.BoxGeometry(1.9, 2.4, 0.08), lam("lcDoorLeaf", () => ({ map: doorTex() })), new THREE.Matrix4().makeTranslation(xd, gd + 1.2, zf - 0.02));
      for (const dx of [-1.02, 1.02]) b.add(new THREE.BoxGeometry(0.16, 2.62, 0.3), trimM, new THREE.Matrix4().makeTranslation(xd + dx, gd + 1.31, zf - 0.08));
      b.add(new THREE.BoxGeometry(2.3, 0.2, 0.3), trimM, new THREE.Matrix4().makeTranslation(xd, gd + 2.62, zf - 0.08));
      b.add(new THREE.SphereGeometry(0.06, 10, 8), M("lcKnob", "#c8a040"), new THREE.Matrix4().makeTranslation(xd - 0.7, gd + 1.1, zf - 0.09));
      for (const x of [MUS.x - 3.0, MUS.x + 3.9]) { b.add(new THREE.PlaneGeometry(1.1, 1.2).rotateY(Math.PI), lam("lcWinG", () => ({ map: windowTex() })), new THREE.Matrix4().makeTranslation(x, gy(x, z0) + 2.1, zf - 0.01));
        b.add(new THREE.BoxGeometry(1.35, 0.1, 0.22), trimM, new THREE.Matrix4().makeTranslation(x, gy(x, z0) + 1.47, zf - 0.06));
        b.add(new THREE.BoxGeometry(1.4, 0.12, 0.16), trimM, new THREE.Matrix4().makeTranslation(x, gy(x, z0) + 2.75, zf - 0.03)); }
      const nb = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.84), new THREE.MeshLambertMaterial({ map: museumSignTex(), emissive: "#ffffff", emissiveIntensity: 0.55, emissiveMap: museumSignTex() }));
      nb.rotation.y = Math.PI; nb.position.set(xd, gd + 3.6, zf - 0.07); G.add(nb);
      b.add(new THREE.BoxGeometry(2.56, 0.96, 0.08), M("lcSignBd", "#4a3020"), new THREE.Matrix4().makeTranslation(xd, gd + 3.6, zf - 0.02)); }
    // (Lost City review 4, R1-46: from down the hill's north-west slope the finished museum's north end was one blank, flat
    // yellow face, a box) the north end gets two glass windows with sills and heads like the other walls'
    { const zn = z1 + 0.3; for (const x of [MUS.x - 2.6, MUS.x + 2.6]) { b.add(new THREE.PlaneGeometry(1.1, 1.2), lam("lcWinG", () => ({ map: windowTex() })), new THREE.Matrix4().makeTranslation(x, gy(x, z1) + 2.1, zn + 0.01));
      b.add(new THREE.BoxGeometry(1.35, 0.1, 0.22), trimM, new THREE.Matrix4().makeTranslation(x, gy(x, z1) + 1.47, zn + 0.06));
      b.add(new THREE.BoxGeometry(1.4, 0.12, 0.16), trimM, new THREE.Matrix4().makeTranslation(x, gy(x, z1) + 2.75, zn + 0.03)); } }
    // the porch: two log posts and a beam in front of the door
    for (const dz of [-1.6, 1.6]) b.add(new THREE.CylinderGeometry(0.13, 0.15, 3.3, 7), log, new THREE.Matrix4().makeTranslation(x0 - 2.2, gy(x0 - 2.2, MUS.z + dz) + 1.65, MUS.z + dz));
    b.add(new THREE.BoxGeometry(2.6, 0.2, 4.0), M("lcMusRoof", "#9a7652", { flatShading: true }), new THREE.Matrix4().makeTranslation(x0 - 1.2, gy(x0, MUS.z) + 3.35, MUS.z));
  } else {
    // stacks of bricks along the walls
    for (let k = 0; k < 6; k++) { const bs = bricks(); bs.position.set(x0 - 1.6, gy(x0 - 1.6, z0 + 3 + k * 4), z0 + 3 + k * 4); bs.rotation.y = 0.2 * rr(k); G.add(bs); }
    // and in the yard north of the low end wall, where the next courses come from (the museum shot's first picture)
    for (const [x, z, ry] of [[MUS_STACK[0], MUS_STACK[1], 0.35], [MUS.x - 3.4, MUS.z + 15.0, -0.2], [MUS.x + 3.8, MUS.z + 14.6, 0.1]] as [number, number, number][]) { const bs = bricks(); bs.position.set(x, gy(x, z), z); bs.rotation.y = ry; G.add(bs); }
  }
  b.build(G);
  // the sign: a painted board on two posts in the yard beside the path to the door, low enough for a hand on it
  if (done) { const sx = SIGN[0], sz = SIGN[1], g0 = gy(sx, sz), face = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.84), new THREE.MeshLambertMaterial({ map: museumSignTex(), emissive: "#ffffff", emissiveIntensity: 0.55, emissiveMap: museumSignTex() })); face.rotation.y = -Math.PI / 2; face.position.set(sx - 0.05, g0 + 1.32, sz); G.add(face);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 2.56), M("lcSignBd", "#4a3020")); bd.position.set(sx, g0 + 1.32, sz); G.add(bd);
    for (const d of [-1.15, 1.15]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.9, 7), log); p.position.set(sx + 0.06, g0 + 0.9, sz + d); G.add(p); } }
  shadowAll(G); };
/** the half-built museum's walls: sun-dried adobe bricks in courses (a world-space brick pattern, so every wall shows the same
 *  brick size), mud joints */
let adobeBrickC: THREE.Material | null = null;
/** memoised: triplanar() chains onBeforeCompile, so applying it twice to the cached material redefined vTpP/vTpN and the shader
 *  failed (the half-built museum's walls drew nothing but their shadows) */
const adobeBrickM = () => adobeBrickC ?? (adobeBrickC = adobeBrickM0());
const adobeBrickM0 = () => { const m = lam("lcAdobeBrick6", () => ({ map: (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!;
    // (round-4 group 10, review 3 R1-46: the courses read as red and grey fired brick) sun-dried mud blocks, 4 courses x 2 blocks
    // a tile (tile 0.8 m: blocks 0.4 x 0.2 m). (Lost City review 4, R1-46: under the noon sun the blocks still read as bright
    // yellow fired brick in ruled courses) a duller grey-brown mud: the blocks only a little lighter than the mud joints, each
    // block a slightly different size and shade with ragged, slumped edges, mud smeared over the joints in patches, pits and
    // straw flecks, so the wall reads as hand-made mud brick, not a toy brick pattern
    g.fillStyle = "#6e5642"; g.fillRect(0, 0, 256, 256);
    const jr = (i: number) => (((i * 9301 + 49297) % 233280) / 233280);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const q = r * 5 + c + 7, x = c * 128 + (r % 2) * 64 + 4 + jr(q) * 5, y = r * 64 + 4 + jr(q + 40) * 4, w = 114 + jr(q + 80) * 8, h = 52 + jr(q + 120) * 6, v = Math.round(jr(q + 160) * 10) - 5;
      g.fillStyle = `rgb(${122 + v * 2},${98 + v * 2},${76 + v})`; g.beginPath(); g.moveTo(x + 3, y + jr(q + 1) * 3); g.lineTo(x + w - 2, y + jr(q + 2) * 3); g.lineTo(x + w - jr(q + 3) * 3, y + h - 2);
      g.lineTo(x + jr(q + 4) * 4, y + h - jr(q + 5) * 3); g.closePath(); g.fill();
      for (let k = 0; k < 18; k++) { g.fillStyle = k % 3 ? "rgba(92,72,54,0.14)" : "rgba(160,132,104,0.14)"; g.beginPath(); g.arc(x + 6 + ((k * 41 + r * 13 + c * 7 + 300) % 106), y + 6 + ((k * 29 + c * 11 + 50) % 42), 3 + (k % 4) * 2.5, 0, 6.3); g.fill(); }
      g.fillStyle = "rgba(186,160,112,0.35)"; for (let k = 0; k < 6; k++) { g.save(); g.translate(x + 8 + ((k * 37 + r * 11 + c * 5 + 400) % 100), y + 8 + ((k * 23 + c * 7 + 100) % 38)); g.rotate(k * 1.1 + r); g.fillRect(-4, -0.7, 8, 1.4); g.restore(); } }
    // mud smeared over the joints in broad soft patches (a plastered, hand-worked wall, not ruled courses)
    for (let k = 0; k < 14; k++) { const x = jr(k + 300) * 256, y = jr(k + 340) * 256, rg = g.createRadialGradient(x, y, 2, x, y, 26 + jr(k + 380) * 30); rg.addColorStop(0, "rgba(116,92,70,0.55)"); rg.addColorStop(1, "rgba(116,92,70,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() }));
  return triplanar(m as THREE.MeshLambertMaterial, 0.8, "lcAdobeBrickTp6"); };
/** the rebuilt pueblo (a two-storey block of rooms, a ladder) and the pit house (an earth mound, a hatch, ladder poles) */
const pithouse = (G: THREE.Group) => { const gy = lakeY(PIT[0], PIT[1]), R = 3.6, Hh = 2.1; const dg = new THREE.SphereGeometry(R, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2); dg.scale(1, Hh / R, 1); jag(dg, 0.06, 0.08, 5);
  const m = new THREE.Mesh(dg, M("lcPit", "#9c7652", { flatShading: true })); m.position.set(PIT[0], gy - 0.05, PIT[1]); G.add(m);
  const b = new Batch(), log = M("lcViga", "#8e6c4a"), dark = M("lcPitIn", "#5a4030");
  // log ribs at the eaves: short peeled log ends poking out all round, so the mound reads as a built roof
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, lg = new THREE.CylinderGeometry(0.07, 0.08, 1.0, 10); lg.rotateZ(Math.PI / 2 - 0.5); lg.rotateY(-a);
    b.add(lg, log, new THREE.Matrix4().makeTranslation(PIT[0] + Math.cos(a) * (R - 0.15), gy + 0.45, PIT[1] + Math.sin(a) * (R - 0.15))); }
  // the entry passage on the south side: a low earth-covered box with a log lintel and posts round a doorway, its inside a warm
  // brown falling off into shade (never a flat black hole)
  const ex = PIT[0], ez = PIT[1] - R - 0.6; b.add(new THREE.BoxGeometry(1.7, 1.3, 1.8), M("lcPit", "#9c7652", { flatShading: true }), new THREE.Matrix4().makeTranslation(ex, gy + 0.6, ez + 0.4));
  b.add(new THREE.BoxGeometry(0.9, 1.0, 0.04), dark, new THREE.Matrix4().makeTranslation(ex, gy + 0.5, ez - 0.48));
  for (const sd of [-1, 1]) b.add(new THREE.CylinderGeometry(0.07, 0.08, 1.15, 10), log, new THREE.Matrix4().makeTranslation(ex + sd * 0.52, gy + 0.57, ez - 0.52));
  { const lg = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 10); lg.rotateZ(Math.PI / 2); b.add(lg, log, new THREE.Matrix4().makeTranslation(ex, gy + 1.15, ez - 0.52)); }
  // the roof hatch: a log coping round the opening, the shaded way down, and the entry ladder standing up out of it
  hatch(b, PIT[0], gy + Hh - 0.08, PIT[1], 0, log, log); ladder(b, log, PIT[0], gy + Hh - 1.0, PIT[1], 0, 3.0, 0.18);
  b.build(G); shadowAll(G); };

// =====================================================================================================================
/** (round-4 group 13) the see-through water's first pass: multiplies what lies under the surface by the water's transmission,
 *  green-blue and darker the deeper the bottom, so drowned walls read as under the water (uSee as on the water) */
const seeMat = (U: ReturnType<typeof lakeWater>["U"]) => new THREE.ShaderMaterial({ uniforms: { uLevel: U.uLevel, uSee: U.uSee, uSeeC: U.uSeeC }, transparent: true, depthWrite: false, fog: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  vertexShader: "varying vec3 vWP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
  fragmentShader: `uniform float uLevel; uniform vec2 uSee; uniform vec4 uSeeC; varying vec3 vWP;
${lakeGLSL}
void main(){ float dep = max(uLevel - lakeY(vWP.x, vWP.z), 0.0); vec3 Vd = normalize(cameraPosition - vWP);
  // (only round the drowned houses, uSeeC: centre x, z and the radii where it fades out; elsewhere the lake stays opaque, so
  // the brush drowned on the terrace does not show through as blobs)
  float k = uSee.x * exp(-dep / uSee.y) * smoothstep(0.04, 0.45, Vd.y) * (1.0 - smoothstep(uSeeC.z, uSeeC.w, length(vWP.xz - uSeeC.xy)));
  gl_FragColor = vec4(k * vec3(0.42, 0.74, 0.80), 1.0); }` });
export type Valley = { group: THREE.Group; water: ReturnType<typeof lakeWater>; waterMesh: THREE.Mesh; seeMesh: THREE.Mesh; lowBush: THREE.Object3D | null; skies: Record<"day" | "late", THREE.Mesh>;
  ruins: THREE.Group; ridge: THREE.Group; bigOld: THREE.Group; bigRooms: THREE.Group; pueblo: THREE.Group; camp: THREE.Group; musDone: THREE.Group; musBuild: THREE.Group; props: Props };
/** per-shot ground uniforms (world.ts sets them each frame) */
export const GROUND_U = { uShore: { value: 0 } };
export function buildValley(): Valley {
  const G = new THREE.Group(), ox = SET.lake[0];
  const gm = smoothGround(lam("lcGround", () => ({ vertexColors: true })), 0.35, 0.07, "lcGroundSm");
  // (round-4 group 08, rise: the sheets' fine 4 cm ripple, sampled on the 1 m grid, cut the flood's edge on the near-level terrace
  // into straight-edged sawtooth wedges) per shot, GROUND_U.uShore swaps that ripple for a slow ~30 m swell west of the big house,
  // so the waterline there wanders in smooth coves and points (0: as built, every other shot)
  if (!gm.userData.shore) { gm.userData.shore = true; const prev = gm.onBeforeCompile; gm.onBeforeCompile = (sh, r) => { prev.call(gm, sh, r); sh.uniforms.uShore = GROUND_U.uShore;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uShore;").replace("#include <project_vertex>", `{ vec2 wq = (modelMatrix * vec4(transformed, 1.0)).xz;
  float sw = 0.05 * sin(wq.x * 0.19 + wq.y * 0.11 + 0.4) * sin(wq.y * 0.23 - wq.x * 0.05 + 1.1) + 0.025 * sin(wq.y * 0.47 + wq.x * 0.13);
  float fade = 1.0 - smoothstep(${(BIG.cx - BIG.nx * BIG.cell / 2 - 9).toFixed(1)}, ${(BIG.cx - BIG.nx * BIG.cell / 2 - 2).toFixed(1)}, wq.x);
  transformed.y += uShore * fade * (sw - 0.04 * sin(wq.x * 1.7 + wq.y * 0.9)); }
#include <project_vertex>`); };
    gm.customProgramCacheKey = () => "lcGroundSm_shore"; }
  const ground = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, sink = (x: number, z: number) => 0) => { const g = colourSheet(sheet(x0, x1, z0, z1, nx, nz, (x, z) => lakeY(x, z) - sink(x, z) + (nx > 100 ? 0.04 * Math.sin(x * 1.7 + z * 0.9) : 0), 4)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); };
  // fine sheets over the Lost City's terrace (and the river below it) and the museum's hilltop; the coarse sheet sinks under them
  const FX0 = -60, FX1 = 400, FZ0 = 150, FZ1 = 460, MX0 = MUS.x - 110, MX1 = MUS.x + 90, MZ0 = MUS.z - 100, MZ1 = MUS.z + 100;
  const inF = (x: number, z: number, a: number, b: number, c: number, d: number) => x > a + 25 && x < b - 25 && z > c + 25 && z < d - 25;
  ground(-2600, 2600, -2600, 3400, 300, 340, (x, z) => (inF(x, z, FX0, FX1, FZ0, FZ1) ? 4 : inF(x, z, MX0, MX1, MZ0, MZ1) ? 4 + MUS_KNOLL : 0)); // (round-4 group 11) under the museum's knoll the coarse sheet's long chords would cut through its slopes
  ground(FX0, FX1, FZ0, FZ1, 460, 310); ground(MX0, MX1, MZ0, MZ1, 200, 200);
  const skies = { day: skyCyl(G, "day", "#3f78c0", ox, 400), late: skyCyl(G, "late", "#4e6a9a", ox, 400) };
  const skyT = desertSkyTex("day").clone(); skyT.wrapS = THREE.MirroredRepeatWrapping; skyT.needsUpdate = true;
  const water = lakeWater(skyT, "lake");
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000, 1, 1).rotateX(-Math.PI / 2), water.mat); waterMesh.position.set(ox, 0, 400); waterMesh.receiveShadow = false; waterMesh.layers.set(NOINK); G.add(waterMesh);
  const seeMesh = new THREE.Mesh(waterMesh.geometry, seeMat(water.U)); seeMesh.position.set(ox, 0, 400); seeMesh.renderOrder = 1; seeMesh.visible = false; seeMesh.frustumCulled = false; G.add(seeMesh);
  let lowBush: THREE.Object3D | null = null;
  // creosote on the desert slopes, mesquite and arrowweed along the river's banks; boulders; all clear of the houses
  const clearOf = (x: number, z: number) => Math.hypot(x - BIG.cx, z - BIG.cz) < 24 || Math.hypot(x - SMALL.cx, z - SMALL.cz) < 12 || Math.hypot(x - RIDGE.x, z - RIDGE.z) < 9 || Math.hypot(x - MUS.x, z - MUS.z) < 52;
  { const bl: Fol = [], bLow: Fol = [], rl: Fol = [], rLow: Fol = [];
    // (round-5 group 5, review 4 fault 7) bushes whose foot lies under the lake of shot 23 ("under": level = the big house's ground + 2.9 m)
    // are kept in their own mesh, hidden in that shot: their tops poked through the surface as dark green discs
    const UL = lakeY(BIG.cx, BIG.cz) + 2.9 + 0.3, addB = (y: number, it: Fol[number]) => (y < UL ? bLow : bl).push(it), addR = (y: number, it: Fol[number]) => (y < UL ? rLow : rl).push(it);
    for (let i = 0; i < 3200; i++) { const x = -1400 + rr(i * 3.1) * 2800, z = -1200 + rr(i * 7.3 + 1) * 3200, y = lakeY(x, z);
      const e = 2, s = Math.hypot(lakeY(x + e, z) - lakeY(x - e, z), lakeY(x, z + e) - lakeY(x, z - e)) / (2 * e);
      if (y < -57 || s > 0.5 || clearOf(x, z) || (y < -26.7 && Math.hypot(x - LC.x, z - LC.z) < 260)) continue;
      addB(y, { g: bushGeo(0.6 + 0.5 * rr(i), i, 4), m: M4(x, y - 0.1, z, rr(i * 1.3) * 6, 1.2 + rr(i * 2.2), 0.8), tint: 0.85 + 0.2 * rr(i * 5) }); }
    // the terrace: scattered low brush and stones round the houses (never inside them)
    for (let i = 0; i < 420; i++) { const x = LC.x - 70 + rr(i * 4.7) * 140, z = LC.z - 70 + rr(i * 9.1) * 140, y = lakeY(x, z); if (clearOf(x, z) || y < -26.7) continue;
      if (rr(i * 2.2) < 0.55) { const sc = 0.6 + 0.6 * rr(i * 3.2); addB(y, { g: bushGeo(0.7, i + 900, 5), m: M4(x, y - 0.1, z, rr(i * 1.7) * 6, sc, sc * 0.8), tint: 0.9 + 0.15 * rr(i * 6) }); }
      else { const s = 0.2 + 0.4 * rr(i * 4.4); addR(y, { g: rockGeo(s, i, 1, 0.6), m: M4(x, y - s * 0.25, z, rr(i) * 6, 1) }); } }
    for (let i = 0; i < 160; i++) { const x = MUS.x - 90 + rr(i * 2.9) * 180, z = MUS.z - 90 + rr(i * 8.1) * 180, y = lakeY(x, z); if (Math.hypot(x - MUS.x, z - MUS.z) < 50) continue;
      const s = 0.25 + 0.5 * rr(i * 4.4); addR(y, { g: rockGeo(s, i + 300, 1, 0.6), m: M4(x, y - s * 0.25, z, rr(i) * 6, 1) }); }
    // (round-4 group 11, review 3 N21: "on a hill in Overton" showed no hill: the museum's hillside was one even sheet of sand,
    // so its slope read as flat ground) creosote and boulders down the knoll's north slope (behind the building's north end)
    // and its west slope below the yard (from 30 m west of the building: the yard itself stays clear) and on the back yard east
    // of the building, so the slope falling away reads as a hillside
    for (let i = 0; i < 700; i++) { const a = rr(i * 5.3 + 2) * Math.PI * 2, d = 26 + Math.sqrt(rr(i * 6.7 + 4)) * 170, x = MUS.x + Math.cos(a) * d, z = MUS.z + Math.sin(a) * d, y = lakeY(x, z);
      if ((x > MUS.x - 30 && z < MUS.z + 22) || trackD(x, z) < 3 || camLane(x, z) < 1.5) continue;
      if (rr(i * 2.7) < 0.62) { const sc = 0.8 + 0.9 * rr(i * 3.9); addB(y, { g: bushGeo(0.7, i + 4000, 5), m: M4(x, y - 0.12, z, rr(i * 1.9) * 6, sc, sc * 0.8), tint: 0.85 + 0.2 * rr(i * 6.1) }); }
      else { const sz = 0.35 + 0.8 * rr(i * 4.1); addR(y, { g: rockGeo(sz, i + 5000, 1, 0.6), m: M4(x, y - sz * 0.25, z, rr(i) * 6, 1) }); } }
    // the north slope itself (the museum shot looks up it): creosote and stones every few metres on a jittered grid
    for (let gx = -46; gx <= 34; gx += 3.6) for (let gz = 19; gz <= 96; gz += 3.6) { const i = Math.round(gx * 31 + gz * 7 + 9000), x = MUS.x + gx + 2.6 * (rr(i * 1.1) - 0.5), z = MUS.z + gz + 2.6 * (rr(i * 2.3) - 0.5), y = lakeY(x, z), q = rr(i * 3.7);
      if (trackD(x, z) < 2.6 || camLane(x, z) < 1.2 || (Math.abs(x - MUS.x) < 9 && z < MUS.z + 20)) continue;
      if (q < 0.42) { const sc = 0.9 + 0.9 * rr(i * 3.9); addB(y, { g: bushGeo(0.7, i, 5), m: M4(x, y - 0.12, z, rr(i * 1.9) * 6, sc, sc * 0.8), tint: 0.82 + 0.22 * rr(i * 6.1) }); }
      else if (q < 0.7) { const sz = 0.3 + 0.7 * rr(i * 4.1); addR(y, { g: rockGeo(sz, i + 500, 1, 0.6), m: M4(x, y - sz * 0.25, z, rr(i) * 6, 1) }); } }
    for (let i = 0; i < 70; i++) { const x = MUS.x + 14 + rr(i * 3.3 + 9) * 30, z = MUS.z - 30 + rr(i * 7.7 + 5) * 60, y = lakeY(x, z);
      if (rr(i * 2.1) < 0.5) { const sc = 0.7 + 0.6 * rr(i * 3.1); addB(y, { g: bushGeo(0.7, i + 6000, 5), m: M4(x, y - 0.1, z, rr(i * 1.3) * 6, sc, sc * 0.8), tint: 0.9 + 0.15 * rr(i * 6) }); }
      else { const sz = 0.3 + 0.5 * rr(i * 4.7); addR(y, { g: rockGeo(sz, i + 7000, 1, 0.6), m: M4(x, y - sz * 0.25, z, rr(i) * 6, 1) }); } }
    facets(G, bl, "lcBush", "#7c8460", false); facets(G, rl, "lcRock", "#a58a6c");
    { const lg = new THREE.Group(); facets(lg, bLow, "lcBushLo", "#7c8460", false); facets(lg, rLow, "lcRockLo", "#a58a6c"); G.add(lg); lowBush = lg; } }
  // the cart track climbing the museum's hill from the valley: a strip of packed, wheel-rutted earth winding down the north slope
  // from the yard behind the building's north end (no other shot looks there)
  { const pts: THREE.Vector3[] = [], N = 90; for (let i = 0; i <= N; i++) { const [x, z] = trackP(i / N); pts.push(V(x, 0, z)); }
    const pos: number[] = [], idx: number[] = [], col: number[] = [], W = 1.7;
    for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      for (const [k, sd] of [[0, -1], [1, -0.55], [2, -0.35], [3, 0.35], [4, 0.55], [5, 1]] as [number, number][]) { const x = pts[i].x + nx * W * sd, z = pts[i].z + nz * W * sd; pos.push(x, lakeY(x, z) + 0.1, z);
        const rut = k === 1 || k === 4 ? 0.82 : 1, e = k === 0 || k === 5 ? 0.92 : 1; col.push(0.44 * rut * e, 0.23 * rut * e, 0.11 * rut * e); } // linear (about sRGB #a8805c: packed earth a shade darker than the sand)
      if (i < N) for (let k = 0; k < 5; k++) { const q = i * 6 + k; idx.push(q, q + 1, q + 6, q + 1, q + 7, q + 6); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const tm = new THREE.Mesh(g, lam("lcTrack", () => ({ color: "#ffffff", vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); tm.receiveShadow = true; G.add(tm); }
  // the houses: ruined (1924-1935, and under the lake) and whole (about AD 1100)
  // (the big house in its own group, built with the same seeds as before, so shot 7 can swap it for BIG_ROOMS: the same 118
  // rooms with standing walls and earth floors; Lost City review 3, shot 7: "the over 100 ruin is a pebble maze")
  const ruinsG = new THREE.Group(); G.add(ruinsG); const bigOld = new THREE.Group(), bigRooms = new THREE.Group(), rest = new THREE.Group(); ruinsG.add(bigOld, bigRooms, rest);
  ruins(bigOld, [BIG], 0); ruins(rest, [SMALL], 1);
  // (round-4 group 13, review 3 fault 15: the ridge house, a speck on the far dune, read as scribbled letters in the drowned-city
  // shot) in its own group, with the same seeds as before, so a shot can leave it out
  const ridgeG = new THREE.Group(); ruinsG.add(ridgeG); ruins(ridgeG, [RIDGEP], 2); ruins(bigRooms, [BIG_ROOMS], 3); bigRooms.visible = false;
  const puebloG = new THREE.Group(); G.add(puebloG); pueblo(puebloG, [BIG, SMALL, RIDGEP]);
  // the 1934 dig camp: wall tents on the terrace's back
  const camp = new THREE.Group(); G.add(camp);
  for (const [x, z, ry] of [[LC.x + 34, LC.z + 26, 0.3], [LC.x + 40, LC.z + 20, 0.25], [LC.x + 46, LC.z + 14, 0.2]] as [number, number, number][]) { const t = tent(); t.position.set(x, lakeY(x, z), z); t.rotation.y = ry; camp.add(t); }
  // the museum (half-built and done), the rebuilt pueblo and the pit house
  const musDone = new THREE.Group(), musBuild = new THREE.Group(); G.add(musDone, musBuild); museum(musDone, true); museum(musBuild, false);
  { const rg = new THREE.Group(); pueblo(rg, [RE_PUEBLO]); pithouse(rg); musDone.add(rg); }
  // sets carry no ink line (background rules): only the people and the props in hands are inked
  G.traverse((o) => o.layers.set(NOINK));
  const props = new Props(G);
  return { group: G, water, waterMesh, seeMesh, lowBush, skies, ruins: ruinsG, ridge: ridgeG, bigOld, bigRooms, pueblo: puebloG, camp, musDone, musBuild, props };
}

// ---------------- Black Canyon and the dam ----------------
const damGLSL = `
float sst(float a, float b, float x){ float u = clamp((x - a) / (b - a), 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float lakeY(float x, float z){ x -= ${SET.dam[0].toFixed(1)};
  float c = 6.0 * sin(z * 0.013) + 3.0 * sin(z * 0.041 + 1.0); float d = abs(x - c);
  float y = d < 14.0 ? 0.0 : min(${CANYON_H.toFixed(1)}, (d - 14.0) / 0.55);
  y += (4.0 * sin(z * 0.07 + x * 0.05) * sin(x * 0.11 - z * 0.03) + 2.5 * sin(z * 0.19 + 1.3 * x * 0.1)) * sst(14.0, 30.0, d);
  y += 25.0 * sst(${(CANYON_H + 30).toFixed(1)}, 400.0, d * 0.55 + 14.0) * (0.6 + 0.4 * sin(z * 0.01 + x * 0.007));
  float zz = z + 5.0 * sin(x * 0.29 + 0.4), xx = x + 1.6 * sin(z * 0.21 + 1.2);
  y += (4.4 * sin(zz * 0.15) * sin(xx * 0.31 + 1.0) + 1.7 * sin(zz * 0.36 + 2.0) * sin(xx * 0.72 + 0.3) + 0.3 * sin(zz * 0.8 + 0.5) * sin(xx * 1.6 + 1.3)) * sst(14.5, 19.0, d) * (1.0 - sst(${ROCK_TOP[0].toFixed(1)}, ${ROCK_TOP[1].toFixed(1)}, d));
  return y; }`;
const ROCK = [hex("#7a5a46"), hex("#6a4c3c"), hex("#8a6a52")];
const damCol = (x: number, z: number, out: THREE.Color) => { const n = clamp01(0.5 + 0.3 * Math.sin(z * 0.031 + x * 0.02) * Math.sin(x * 0.05 - 0.3) + 0.2 * Math.sin(z * 0.09 + 2) * Math.sin(x * 0.07 + 1));
  out.copy(ROCK[0]).lerp(ROCK[1], n).lerp(ROCK[2], 0.4 * clamp01(0.5 + 0.5 * Math.sin(z * 0.013 + x * 0.011))); return out; };
/** the arch's downstream face: z of the face at x (the arch bulges upstream, -z; its middle at DAM_Z) */
export type DamSet = { group: THREE.Group; up: ReturnType<typeof lakeWater>; upMesh: THREE.Mesh; down: ReturnType<typeof lakeWater>; downMesh: THREE.Mesh };
export function buildDam(): DamSet {
  const G = new THREE.Group(), ox = SET.dam[0];
  const gm = smoothGround(lam("lcDamGround", () => ({ vertexColors: true })), 0.3, 0.24, "lcDamSm3");
  // (Lost City review 3, N15: flat cardboard walls) a grid fine enough (1 m across, 2 m along the gorge near the dam) to carry the
  // walls' rock bosses (place.ts damRock), coarse further out; each vertex shaded by its boss (hollows darker, bosses lighter),
  // dust on the flatter ledges and round darker patches of varnish, so the walls read as broken stone
  { const axis = (a: number, b: number, i0: number, i1: number, fine: number, coarse: number) => { const o: number[] = []; let v = a; while (v < b) { o.push(v); v += v >= i0 && v < i1 ? fine : coarse; } o.push(b); return o; };
    const xs = axis(-700, 700, -205, 205, 1, 5), zs = axis(-900, 700, -330, 450, 2, 5), NX = xs.length, pos = new Float32Array(NX * zs.length * 3), idx: number[] = [];
    zs.forEach((z, j) => xs.forEach((x, i) => { const k = (j * NX + i) * 3; pos[k] = x; pos[k + 1] = damY(x, z); pos[k + 2] = z; }));
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal as THREE.BufferAttribute, col = new Float32Array(pos.length), t = new THREE.Color(), DUST = hex("#a88d72"), VARN = hex("#4a362c"), HOLLOW = hex("#4c3a30"), BOSS = hex("#b08c70"), t2 = new THREE.Color();
    for (let i = 0; i < pos.length / 3; i++) { const x = pos[i * 3], z = pos[i * 3 + 2], c0 = 6 * Math.sin(z * 0.013) + 3 * Math.sin(z * 0.041 + 1), wall = sstep(14.5, 19, Math.abs(x - c0)) * (1 - sstep(ROCK_TOP[0], ROCK_TOP[1], Math.abs(x - c0)));
      damCol(x, z, t); const b = clamp01(0.5 + damRock(x, z) / 9), ny = nrm.getY(i);
      t.lerp(t2.copy(HOLLOW).lerp(BOSS, b), wall * 0.7);
      t.lerp(VARN, wall * 0.45 * sstep(0.25, 0.75, Math.sin(z * 0.045 + 1.3) * Math.sin(x * 0.09 - 0.7) + 0.35 * Math.sin(z * 0.11) * Math.sin(x * 0.23 + 2)));
      t.lerp(DUST, wall * 0.55 * sstep(0.62, 0.86, ny));
      col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  // the arch: a curved concrete wall keyed into both walls, thick at its foot, thin at the crest; a road along the crest
  { const conc = M("lcConc", "#d6d0c4", { flatShading: false }), NX = 60, NY = 30, pos: number[] = [];
    const P = (u: number, v: number, back: boolean): THREE.Vector3 => { const y = v * DAM_H, hw = gorgeW(y) + 6, x = u * hw, th = 4 + 26 * Math.pow(1 - v, 1.4), z = archZ(x) - (back ? th : 0); return V(ox + x, y - 2, z); };
    const quadP = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const u0 = -1 + 2 * i / NX, u1 = -1 + 2 * (i + 1) / NX, v0 = j / NY, v1 = (j + 1) / NY;
      quadP(P(u0, v0, false), P(u1, v0, false), P(u1, v1, false), P(u0, v1, false)); quadP(P(u1, v0, true), P(u0, v0, true), P(u0, v1, true), P(u1, v1, true)); }
    for (let i = 0; i < NX; i++) { const u0 = -1 + 2 * i / NX, u1 = -1 + 2 * (i + 1) / NX; quadP(P(u0, 1, false), P(u1, 1, false), P(u1, 1, true), P(u0, 1, true)); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, conc); m.castShadow = m.receiveShadow = true; G.add(m);
    // a parapet along the crest
    const par: number[] = []; void par;
    for (let i = 0; i < NX; i++) { const u = -1 + 2 * (i + 0.5) / NX, p = P(u, 1, false); const b = new THREE.Mesh(new THREE.BoxGeometry(2 * (gorgeW(DAM_H) + 6) / NX + 0.05, 1.2, 0.5), conc); b.position.set(p.x, p.y + 0.6, p.z + 0.1); b.rotation.y = -Math.atan2(p.x - ox, ARCH_R - (p.z - DAM_Z)) * 0; G.add(b); }
    // the four intake towers upstream, against the canyon walls, their tops over the crest
    for (const [x, z] of [[-26, -40], [26, -40], [-30, -78], [30, -78]] as [number, number][]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5, DAM_H + 12, 20), conc); t.position.set(ox + x, (DAM_H + 12) / 2 - 2, z); t.castShadow = t.receiveShadow = true; G.add(t);
      // a flat top: a wider cornice slab, a lower crown ring with slots, and a small square cupola (Lost City review 1: domed
      // tops read as silos)
      const cor = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 4.6, 1.4, 20), conc); cor.position.set(ox + x, DAM_H + 10.6, z); G.add(cor);
      const cup = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 3.6), conc); cup.position.set(ox + x, DAM_H + 12.8, z); G.add(cup);
      const cupT = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.5, 4.2), conc); cupT.position.set(ox + x, DAM_H + 14.5, z); G.add(cupT);
      for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.7, 6, 0.3), M("lcSlot", "#8a8478")); const a = k / 6 * Math.PI * 2; r.position.set(ox + x + 4.25 * Math.cos(a), DAM_H + 4, z + 4.25 * Math.sin(a)); r.rotation.y = -a; G.add(r); } }
    // the powerhouse wings at the foot, along both walls downstream
    for (const s of [-1, 1]) { const ph2 = new THREE.Mesh(new THREE.BoxGeometry(10, 16, 70), M("lcPower", "#cfc8ba", { flatShading: true })); ph2.position.set(ox + s * 9.5, 8 - 1, archZ(0) + 45); ph2.rotation.y = s * 0.05; ph2.castShadow = ph2.receiveShadow = true; G.add(ph2);
      for (let k = 0; k < 7; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 10), lam("lcPwrGlass", () => ({ map: windowTex() }))); w.position.set(ox + s * 4.45, 8, archZ(0) + 17 + k * 9); w.rotation.y = -s * Math.PI / 2; G.add(w); }
      // its downstream end: three tall windows, and a parapet along the roof (Lost City review 1: plain white boxes)
      for (let k = -1; k <= 1; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 10), lam("lcPwrGlass", () => ({ map: windowTex() }))); w.position.set(ox + s * 9.5 + k * 3, 8, archZ(0) + 80.06); G.add(w); }
      const par = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.2, 70.6), M("lcPwrPar", "#b8b0a2", { flatShading: true })); par.position.set(ox + s * 9.5, 15.6, archZ(0) + 45); par.rotation.y = s * 0.05; G.add(par); } }
  const skyT = desertSkyTex("day").clone(); skyT.wrapS = THREE.MirroredRepeatWrapping; skyT.needsUpdate = true;
  skyCyl(G, "day", "#3f78c0", ox, 0, 0);
  // the lake behind the dam, and the river below it (two levels: one water each side of the arch)
  const up = lakeWater(skyT, "damUp", damGLSL), down = lakeWater(skyT, "damDown", damGLSL);
  // its downstream edge follows the arch's upstream face (never past it onto the downstream side)
  const sh = new THREE.Shape(); sh.moveTo(-700, 900); for (let i = 0; i <= 40; i++) { const x = -90 + 180 * i / 40; sh.lineTo(x, -(archZ(x) - 3.5)); } sh.lineTo(700, 900); sh.closePath();
  const upMesh = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), up.mat); upMesh.position.set(ox, 0, 0); upMesh.layers.set(NOINK); G.add(upMesh);
  const downMesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700, 1, 1).rotateX(-Math.PI / 2), down.mat); downMesh.position.set(ox, 1.2, archZ(0) + 350 + 2); downMesh.layers.set(NOINK); G.add(downMesh);
  G.traverse((o) => o.layers.set(NOINK));
  return { group: G, up, upMesh, down, downMesh };
}
