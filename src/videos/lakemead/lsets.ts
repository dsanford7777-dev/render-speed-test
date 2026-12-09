// The Lake Mead sets (place.ts says where). Built to the background rules and the digest: rocks and desert warm, never blue;
// one body of water, one colour family; water never one flat plane (slow ripples, the sky and the far ranges mirrored in it,
// the sun's glint, a line of foam where it meets the shore and round a hull); skies closed; nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, bushGeo, rockGeo } from "../bridge/scenery";
import { M, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, lakeY, lakeGLSL, midX, ST, CAB, WATER_NOW, bedY, sstep } from "./place";
import { rep, desertSkyTex, gritTex, siltTex, sonarTex, altTex, panelTex, secretTex, signTex, crustTex } from "./lpaint";
import { loft } from "../bomber/b17";

const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string, cast = true) => { if (!l.length) return null; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); if (!cast) a.castShadow = false; G.add(a); return a; };
/** ground detail sampled triplanar in world space (never smeared down a slope) */
const triplanar = (m: THREE.MeshLambertMaterial, tile: number, key: string) => { const prev = m.onBeforeCompile;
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
    uHull: { value: new THREE.Vector4(0, 0, 0, 1) }, uHullP: { value: new THREE.Vector4(1.5, 0, 0, 0) }, uRing: { value: new THREE.Vector4(0, 0, 1, 0) } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform float uTime, uRip, uLevel, uGlare; uniform vec3 uSun, uDeep, uShal; uniform sampler2D uSky; uniform vec4 uWake, uWakeP, uHull, uHullP, uRing; varying vec3 vWP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
float segD(vec2 p, vec2 a, vec2 b, out float u){ vec2 v = b - a; u = clamp(dot(p - a, v) / max(dot(v, v), 1e-4), 0.0, 1.0); return length(p - a - u * v); }
${lakeGLSL}
vec2 grad(vec2 p, float t){
  vec2 g = vec2(0.0);
  vec2 k1 = vec2(0.23, 0.11), k2 = vec2(-0.13, 0.29), k3 = vec2(0.71, -0.45), k4 = vec2(-1.3, 1.7), k5 = vec2(2.9, 2.2), k6 = vec2(-4.1, 3.3);
  g += 0.05 * k1 * cos(dot(k1, p) + 0.6 * t); g += 0.04 * k2 * cos(dot(k2, p) + 0.5 * t); g += 0.016 * k3 * cos(dot(k3, p) + 1.1 * t);
  g += 0.008 * k4 * cos(dot(k4, p) + 1.7 * t); g += 0.0018 * k5 * cos(dot(k5, p) + 2.3 * t); g += 0.0008 * k6 * cos(dot(k6, p) + 2.9 * t);
  return g;
}`).replace("#include <map_fragment>", `
  vec2 p = vWP.xz; float t = uTime;
  vec3 Vd = normalize(cameraPosition - vWP);
  float dist = length(cameraPosition - vWP);
  // the ripples fade out with distance (no shimmer of fine detail far off, where it would alias into noise)
  vec2 gr = grad(p, t) * uRip * (0.35 + 0.65 * (1.0 - smoothstep(40.0, 400.0, dist)));
  // spreading rings where the plane went down
  float rgD = length(p - uRing.xy), ring = 0.0;
  if (uRing.w > 0.0) { float env = (1.0 - smoothstep(uRing.z * 0.6, uRing.z, rgD)) * uRing.w; ring = env * sin(rgD * 2.2 - t * 3.0); gr += env * 0.12 * normalize(p - uRing.xy + 1e-3) * cos(rgD * 2.2 - t * 3.0); }
  vec3 N = normalize(vec3(-gr.x, 1.0, -gr.y));
  vec3 R = reflect(-Vd, N); R.y = max(R.y, 0.002);
  // the painted sky, looked up along the reflected ray (the cylinder's horizon sits at the water's height)
  float yHit = ${SKY_R.toFixed(1)} * R.y / max(length(R.xz), 1e-3);
  float sv = clamp((yHit - (${SKY_Y0.toFixed(1)})) / ${SKY_H.toFixed(1)}, 0.0, 1.0);
  float su = atan(R.x, R.z) / 6.2831853 * 4.0;
  vec3 skyC = texture2D(uSky, vec2(su, sv)).rgb;
  float fr = 0.08 + 0.92 * pow(1.0 - max(dot(N, Vd), 0.0), 4.0);
  vec3 wc = mix(uDeep, skyC, clamp(fr * 1.05, 0.0, 0.95));
  // the shallows and the shore: lighter water, then a thin broken line of foam where it meets the ground
  float dep = uLevel - lakeY(vWP.x, vWP.z);
  wc = mix(wc, mix(uShal, skyC, fr), 0.55 * (1.0 - smoothstep(0.5, 6.0, dep)));
  float sf = (1.0 - smoothstep(0.05, 0.45, dep)) * smoothstep(0.35, 0.65, vn(vec2(p.x * 0.4 + p.y * 0.1, p.y * 0.4) + 0.2 * t));
  wc = mix(wc, vec3(0.92, 0.94, 0.94), 0.7 * sf);
  // the crash's wake: churned pale-green water with long white streaks of foam along it, brightest at its fresh end
  if (uWakeP.y > 0.0) { float u; float d = segD(p, uWake.xy, uWake.zw, u); vec2 dir = normalize(uWake.zw - uWake.xy + 1e-4); float al = dot(p - uWake.xy, dir);
    float w = uWakeP.x * (0.45 + 0.55 * (1.0 - u)); float mk = (1.0 - smoothstep(w * 0.55, w, d)) * uWakeP.y * (0.4 + 0.6 * u + 0.4 * uWakeP.z);
    float st = smoothstep(0.55, 0.8, vn(vec2(al * 0.35, d * 3.0 / max(w, 0.5) * 2.0 + 3.0))) ;
    wc = mix(wc, vec3(0.5, 0.68, 0.68), mk * 0.7); wc = mix(wc, vec3(0.94, 0.96, 0.96), mk * st * 0.85); }
  // foam round a floating hull: a broken collar of white just outside the fuselage
  if (uHullP.y > 0.0) { float u; float d = segD(p, uHull.xy, uHull.zw, u) - uHullP.x; float c = (1.0 - smoothstep(0.0, 1.4, abs(d - 0.3))) * step(-0.2, d);
    float br = smoothstep(0.4, 0.7, vn(vec2(u * 30.0, d * 2.0) + t * 0.6)); wc = mix(wc, vec3(0.93, 0.95, 0.95), c * br * uHullP.y * 0.85); }
  // rings: lit and shaded bands
  wc *= 1.0 + 0.12 * ring;
  // the sun on the water: a soft glare
  vec3 sD = normalize(uSun); float sp = max(dot(R, sD), 0.0);
  wc += vec3(1.0, 0.95, 0.85) * (pow(sp, 60.0) * 0.4 + pow(sp, 10.0) * 0.06) * uGlare; // a soft glare only (calm water: no glinting flecks)
  diffuseColor.rgb = wc;`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * 0.0; reflectedLight.indirectDiffuse = diffuseColor.rgb * 1.0;");
  };
  m.customProgramCacheKey = () => "lmWater_" + key;
  return { mat: m, U };
};

// ---------------- the ground's colour ----------------
const hex = (s: string) => new THREE.Color(s);
const DES = [hex("#c09a76"), hex("#b0835e"), hex("#cdaa84")], DES_DK = hex("#8e6348"), RING = [hex("#e4ded2"), hex("#d4cebf")], MUD = hex("#8a7a62"), FLAT = [hex("#c2ad8c"), hex("#b29c7a")];
const groundCol = (x: number, z: number, out: THREE.Color) => {
  const y = lakeY(x, z), e = 1.5, s = Math.hypot(lakeY(x + e, z) - lakeY(x - e, z), lakeY(x, z + e) - lakeY(x, z - e)) / (2 * e);
  const a = z + 0.6 * x, b = y + 0.3 * x;
  const n = clamp01(0.5 + 0.3 * Math.sin(a * 0.023 + 1.1) * Math.sin(b * 0.05 + 0.3) + 0.2 * Math.sin(a * 0.071 + 2.3) * Math.sin(x * 0.043 - 0.5));
  out.copy(DES[0]).lerp(DES[1], n).lerp(DES[2], 0.4 * clamp01(0.5 + 0.5 * Math.sin(a * 0.011 - 0.7) * Math.sin(x * 0.017 + 1.9)));
  out.lerp(DES_DK, 0.6 * sstep(0.35, 0.9, s) * (0.6 + 0.4 * n));
  // the bathtub ring: the slopes the lake has left, pale with its mineral crust (blended over metres: no sawtooth edge)
  const kr = sstep(-0.4, -5, y) * sstep(WATER_NOW - 0.5, WATER_NOW + 3, y);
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
  const tube = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.24, 10, 28), lam("lmRaftM", () => ({ color: "#e8b228" }))); tube.rotation.x = Math.PI / 2; tube.scale.set(1.3, 0.85, 1); tube.position.y = 0.14; g.add(tube);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(1.05, 24), lam("lmRaftFl", () => ({ color: "#6a5a2a" }))); fl.rotation.x = -Math.PI / 2; fl.scale.set(1.3, 0.85, 1); fl.position.y = 0.03; g.add(fl);
  // a grab line round its side
  const ln = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.022, 4, 40), lam("lmRaftLn", () => ({ color: "#3a3426" }))); ln.rotation.x = Math.PI / 2; ln.scale.set(1.53, 1.08, 1); ln.position.y = 0.2; g.add(ln);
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
const launch = () => { const g = hull(8.5, 2.7, 1.25, "#eeeae0", "#8a5a32", "lmLaunch");
  const cab = new THREE.Group(); const wm = lam("lmCabW", () => ({ color: "#e4dfd2", flatShading: true })), rf = lam("lmCabR", () => ({ color: "#8a5a32", flatShading: true }));
  cab.add(new THREE.Mesh(boxGeo(V(1.0, 0.7, -0.95), V(2.8, 1.75, 0.95)), wm)); cab.add(new THREE.Mesh(boxGeo(V(0.9, 1.75, -1.05), V(2.95, 1.85, 1.05)), rf));
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.42), lam("lmCabG", () => ({ color: "#2a3a48" }))); w.position.set(1.9, 1.35, s * 0.96); w.rotation.y = s > 0 ? 0 : Math.PI; cab.add(w); }
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), lam("lmCabG", () => ({ color: "#2a3a48" }))); fw.position.set(0.99, 1.35, 0); fw.rotation.y = -Math.PI / 2; cab.add(fw);
  shadowAll(cab); g.add(cab); return g; };
/** the sonar team's aluminium boat in 2001, a console amidships with the screen on it, facing aft (toward -x) */
const sonarBoat = () => { const g = hull(6.4, 2.3, 1.0, "#9aa0a6", "#6a7078", "lmSonarB");
  const con = new THREE.Mesh(boxGeo(V(0.3, 0.05, -0.45), V(0.9, 1.05, 0.45)), lam("lmCon", () => ({ color: "#d8d8d2", flatShading: true }))); g.add(con);
  const scr = new THREE.Mesh(boxGeo(V(0.12, 1.0, -0.42), V(0.3, 1.58, 0.42)), lam("lmScrB", () => ({ color: "#2a2c30", flatShading: true }))); g.add(scr);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.5), new THREE.MeshBasicMaterial({ map: sonarTex(), fog: true })); face.position.set(0.115, 1.29, 0); face.rotation.y = -Math.PI / 2; g.add(face);
  shadowAll(g); face.castShadow = false; return g; };

// =====================================================================================================================
export type LakeSet = { group: THREE.Group; water: ReturnType<typeof lakeWater>; waterMesh: THREE.Mesh; skies: Record<"day" | "late", THREE.Mesh>;
  rafts: THREE.Group[]; launch: THREE.Group; sonar: THREE.Group; cabin: THREE.Group; town: THREE.Group; alt: { hand: THREE.Mesh; small: THREE.Mesh; face: THREE.Mesh };
  spray: THREE.Mesh[] };
export function buildLake(): LakeSet {
  const G = new THREE.Group(), ox = SET.lake[0];
  const gT = rep(gritTex(), 1, 1), gm = triplanar(lam("lmGround", () => ({ map: gT, vertexColors: true })), 4, "lmGroundTri");
  // ---- the ground: a coarse sheet out to the ranges, a fine one over the drowned town and the end card's shore ----
  const FX0 = 110, FX1 = 390, FZ0 = 170, FZ1 = 450;
  { const g = colourSheet(sheet(-2600, 2600, -2600, 3400, 300, 340, (x, z) => lakeY(x, z) - (x > FX0 + 25 && x < FX1 - 25 && z > FZ0 + 25 && z < FZ1 - 25 ? 4 : 0), 4)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  { const g = colourSheet(sheet(FX0, FX1, FZ0, FZ1, 280, 280, (x, z) => lakeY(x, z) + 0.05 * Math.sin(x * 1.7 + z * 0.9) + 0.04 * Math.sin(x * 3.1 - z * 2.3), 4)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  // ---- the sky (day and late afternoon) ----
  const skies = { day: skyCyl(G, "day", "#3f78c0", ox, 400), late: skyCyl(G, "late", "#4e6a9a", ox, 400) };
  // ---- the water: one sheet over the whole arm, set to 1948's level or today's ----
  const skyT = desertSkyTex("day").clone(); skyT.wrapS = THREE.MirroredRepeatWrapping; skyT.needsUpdate = true;
  const water = lakeWater(skyT, "lake");
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000, 1, 1).rotateX(-Math.PI / 2), water.mat); waterMesh.position.set(ox, 0, 400); waterMesh.receiveShadow = false; waterMesh.layers.set(NOINK); G.add(waterMesh);
  // ---- creosote bushes on the desert slopes above 1948's shore, tamarisk on the town's flat; a few boulders ----
  { const bl: Fol = [], rl: Fol = [];
    for (let i = 0; i < 2600; i++) { const x = -1400 + rr(i * 3.1) * 2800, z = -1200 + rr(i * 7.3 + 1) * 3200, y = lakeY(x, z);
      const e = 2, s = Math.hypot(lakeY(x + e, z) - lakeY(x - e, z), lakeY(x, z + e) - lakeY(x, z - e)) / (2 * e);
      if (y < 0.8 || s > 0.5) continue;
      bl.push({ g: bushGeo(0.6 + 0.5 * rr(i), i, 4), m: M4(x, y - 0.1, z, rr(i * 1.3) * 6, 1.2 + rr(i * 2.2), 0.8), tint: 0.85 + 0.2 * rr(i * 5) }); }
    // the town's flat: tamarisk thickets round its edges, clear of the ruins and the cameras' spots
    for (let i = 0; i < 260; i++) { const a = rr(i * 4.7) * 6.283, r0 = ST.r * (0.55 + 0.6 * rr(i * 9.1)), x = ST.x + Math.cos(a) * r0, z = ST.z + Math.sin(a) * r0, y = lakeY(x, z);
      if (y < WATER_NOW + 1.5 || Math.hypot(x - (ST.x - 30), z - (ST.z - 22)) < 26) continue;
      bl.push({ g: bushGeo(0.9 + 0.6 * rr(i), i + 900, 5), m: M4(x, y - 0.15, z, rr(i * 1.7) * 6, 1.6 + rr(i * 3.2), 1.3), tint: 0.9 + 0.15 * rr(i * 6) }); }
    for (let i = 0; i < 160; i++) { const x = ST.x - 90 + rr(i * 2.9) * 180, z = ST.z - 90 + rr(i * 8.1) * 180, y = lakeY(x, z); if (y < WATER_NOW + 0.5 || Math.hypot(x - (ST.x - 30), z - (ST.z - 22)) < 28) continue;
      const s = 0.25 + 0.6 * rr(i * 4.4); rl.push({ g: rockGeo(s, i, 1, 0.6), m: M4(x, y + s * 0.15, z, rr(i) * 6, 1) }); }
    facets(G, bl, "lmBush", "#7c8460", false); facets(G, rl, "lmRock", "#a58a6c"); }
  // ---- St. Thomas: concrete foundations and low broken walls on the dry flat, the Park Service sign ----
  const town = new THREE.Group(); G.add(town);
  { const b = new Batch(), conc = M("lmConc", "#cfc8b8", { flatShading: true }), conc2 = M("lmConc2", "#b8b0a0", { flatShading: true });
    // a foundation: a rectangle of walls 0.35 m thick, its top broken to different heights along each side
    const found = (cx: number, cz: number, w: number, d: number, h: number, seed: number, ry: number) => { const ground = (x: number, z: number) => lakeY(x, z);
      const segs: [number, number, number, number][] = [[-w / 2, -d / 2, w / 2, -d / 2], [w / 2, -d / 2, w / 2, d / 2], [w / 2, d / 2, -w / 2, d / 2], [-w / 2, d / 2, -w / 2, -d / 2]];
      const c = Math.cos(ry), s = Math.sin(ry);
      segs.forEach(([ax, az, bx, bz], si) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 1.6));
        for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n; if (rr(seed * 13 + si * 7 + k) < 0.18) continue;
          const lx = ax + (bx - ax) * (u0 + u1) / 2, lz = az + (bz - az) * (u0 + u1) / 2, x = cx + lx * c - lz * s, z = cz + lx * s + lz * c, y = ground(x, z) - 0.25;
          const hh = h * (0.35 + 0.65 * rr(seed * 3 + si * 11 + k * 5)), seg = L / n + 0.02, g = new THREE.BoxGeometry(seg, hh + 0.25, 0.35);
          const ang = Math.atan2(bz - az, bx - ax); const m4 = new THREE.Matrix4().compose(V(x, y + (hh + 0.25) / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -(ang + ry), 0)), V(1, 1, 1)); b.add(g, rr(k + si) > 0.5 ? conc : conc2, m4); } }); };
    found(ST.x - 6, ST.z + 10, 9, 7, 1.1, 1, 0.1); found(ST.x + 9, ST.z + 4, 7, 6, 0.8, 2, 0.12); found(ST.x - 4, ST.z - 8, 11, 6, 0.6, 3, 0.08);
    found(ST.x + 14, ST.z - 12, 6, 5, 1.3, 4, 0.1); found(ST.x - 22, ST.z + 2, 8, 8, 0.9, 5, 0.06); found(ST.x + 2, ST.z + 24, 10, 6, 0.7, 6, 0.1);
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
  let alt: LakeSet["alt"];
  { const C = cabin, wall = M("lmCabWall", "#5a6252", { flatShading: true }), dk = M("lmCabDk", "#2e3230", { flatShading: true }), seat = M("lmSeat", "#6a4a32", { flatShading: true }), frame = M("lmFrame", "#3a3e3c", { flatShading: true });
    // the floor, the bulkhead behind the seats (a round door in it), the tube's walls behind
    C.add(new THREE.Mesh(boxGeo(V(-1.3, -0.08, -2.2), V(1.3, 0, 2.6)), dk));
    C.add(new THREE.Mesh(boxGeo(V(-1.45, 0, -1.25), V(1.45, 2.4, -1.15)), wall));
    { const d = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), dk); d.position.set(0, 1.15, -1.14); C.add(d); const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 6, 24), frame); r2.position.set(0, 1.15, -1.13); C.add(r2); }
    for (const s of [-1, 1]) C.add(new THREE.Mesh(boxGeo(V(s > 0 ? 1.3 : -1.45, 0, -1.25), V(s > 0 ? 1.45 : -1.3, 0.85, 2.4)), wall));
    // the two seats (pilot on +x, co-pilot on -x), each with a back
    for (const x of [0.55, -0.55]) { C.add(new THREE.Mesh(boxGeo(V(x - 0.28, 0.3, -0.85), V(x + 0.28, 0.42, -0.35)), seat)); C.add(new THREE.Mesh(boxGeo(V(x - 0.28, 0.42, -0.92), V(x + 0.28, 1.15, -0.82)), seat)); }
    // the instrument panel in front of the seats (its top below their chins), the altimeter on its face (facing the pilots)
    C.add(new THREE.Mesh(boxGeo(V(-1.1, 0, 0.35), V(1.1, 0.8, 0.5)), M("lmPanelBox", "#4e5648", { flatShading: true })));
    { const pf = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.46), lam("lmPanelF", () => ({ map: panelTex(), emissive: "#101010" }))); pf.rotation.y = Math.PI; pf.position.set(0, 0.55, 0.345); C.add(pf);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), lam("lmAltF", () => ({ map: altTex(), emissive: "#202020" }))); face.rotation.y = Math.PI; face.position.set(0.3, 0.56, 0.338); C.add(face);
      const bez = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 6, 32), frame); bez.rotation.y = Math.PI; bez.position.set(0.3, 0.56, 0.336); C.add(bez);
      const hm = new THREE.MeshBasicMaterial({ color: "#f4f4ec" });
      const hand = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.12).translate(0, 0.05, 0), hm); hand.rotation.y = Math.PI; hand.position.set(0.3, 0.56, 0.333); C.add(hand);
      const small = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.075).translate(0, 0.03, 0), hm); small.rotation.y = Math.PI; small.position.set(0.3, 0.56, 0.334); C.add(small);
      alt = { hand, small, face }; }
    // the glazed nose ahead of and over the seats: a few heavy frame arcs only (no lattice across anyone), the panes open
    // (no frame arcs ahead of the seats: every camera on the pilots looks back through where they would be, a lattice)
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.05, 5, 40, Math.PI), frame); ring.position.set(0, 0.85, -1.1); C.add(ring); }
    // the secret instrument: a grey-green box on a stand by the left wall, a glass dome on top looking at the sky, dials
    { const bx = new THREE.Group(); bx.position.set(-0.95, 0, 1.55);
      bx.add(new THREE.Mesh(boxGeo(V(-0.06, 0, -0.06), V(0.06, 0.8, 0.06)), dk));
      bx.add(new THREE.Mesh(boxGeo(V(-0.32, 0.8, -0.28), V(0.32, 1.12, 0.28)), M("lmBox", "#4a5a48", { flatShading: true })));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("lmDome", () => ({ color: "#b8d4e4", emissive: "#3a5060" }))); dome.position.set(0, 1.12, 0); bx.add(dome);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), lam("lmSecretF", () => ({ map: secretTex() }))); pl.position.set(0, 0.96, 0.285); bx.add(pl);
      C.add(bx); }
    shadowAll(C); C.traverse((o) => { o.layers.set(NOINK); }); }
  // ---- the crash's spray: three curved sheets of streaky white water, thrown up and back (posed per frame) ----
  const spray: THREE.Mesh[] = [];
  { const st = sprayTex(); for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true, -0.9, 1.8); g.translate(0, 0.5, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(0.95, 0.97, 1.0), fog: true }));
      m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; G.add(m); spray.push(m); } }
  void midX; void loft;
  return { group: G, water, waterMesh, skies, rafts, launch: ln, sonar: sb, cabin, town, alt: alt!, spray };
}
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
  const sT = rep(siltTex(), 1, 1), gm = triplanar(lam("lmBed", () => ({ map: sT, vertexColors: true })), 6, "lmBedTri");
  { const g = sheet(-90, 90, -90, 90, 200, 200, (x, z) => bedY(x, z), 6); g.translate(ox, 0, 0);
    const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), a = new THREE.Color("#8a8270"), b2 = new THREE.Color("#706a5c"), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - ox, z = p.getZ(i), n = clamp01(0.5 + 0.35 * Math.sin(x * 0.13 + 0.4) * Math.sin(z * 0.11 + 1.2) + 0.15 * Math.sin(x * 0.37 - z * 0.29)); t.copy(a).lerp(b2, n); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  { const rl: Fol = []; for (let i = 0; i < 70; i++) { const a = rr(i * 3.3) * 6.283, r0 = 22 + rr(i * 5.1) * 50, x = Math.cos(a) * r0, z = Math.sin(a) * r0, s = 0.3 + 0.9 * rr(i * 2.7);
      rl.push({ g: rockGeo(s, i + 300, 1, 0.55), m: M4(ox + x, bedY(x, z) + s * 0.1, z, rr(i) * 6, 1) }); } facets(G, rl, "lmBedRock", "#6a6052"); }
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
