// The storm sea's one look (eastwood round 3): smooth rolling swells with per-pixel normals (no facets), foam streaks painted
// on the crests by the water's own shader, curling breakers in the same colours, and spray as soft see-through mist.
import * as THREE from "three";
import { NOINK } from "../bridge/ink";

/** frame time shared by the sea, the breakers and the mist (set by the storm set every frame) */
export const SEA_T = { value: 0 };

const NOISE = `
float eh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float en(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(eh(i), eh(i + vec2(1.0, 0.0)), f.x), mix(eh(i + vec2(0.0, 1.0)), eh(i + vec2(1.0, 1.0)), f.x), f.y); }
float ef(vec2 p){ return 0.55 * en(p) + 0.3 * en(p * 2.13 + 7.1) + 0.15 * en(p * 4.37 + 3.3); }
`;
const OUT = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
`;
const mat = (vert: string, frag: string, uniforms: Record<string, { value: unknown }>, extra: THREE.ShaderMaterialParameters = {}) => {
  const m = new THREE.ShaderMaterial({ fog: true, vertexShader: vert, fragmentShader: frag, ...extra });
  m.uniforms = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...uniforms };
  return m;
};
const col = (c: string) => ({ value: new THREE.Color(c) });

export const seaUniforms = () => ({ uT: SEA_T, uOrg: { value: new THREE.Vector2() }, uAmp: { value: 1 }, uShore: { value: 10 },
  uHull: { value: new THREE.Vector4(0, 0, 0, 0) }, uHullOn: { value: 0 },
  uCalm: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, -999, 1)) }, uBore: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -999, 1, 0.1)) },
  uDeep: col("#102b35"), uMid: col("#2c5661"), uCrest: col("#548c8e"), uSky: col("#93a3ad"), uFoam: col("#dfe8ea") });

/** the swells: long rounded ridges with bent crest lines; calmed round people and rafts, dying out at the shore */
const SWELL = `
uniform float uT, uAmp, uShore, uHullOn; uniform vec2 uOrg; uniform vec4 uHull; uniform vec3 uCalm[4];
float ridge(vec2 q, vec2 d, float L, float A, float v){ float ph = dot(q, d) / L * 6.2832 + v * uT + 1.3 * sin(dot(q, vec2(d.y, -d.x)) / L * 2.1); return A * pow(0.5 + 0.5 * sin(ph), 1.7); }
float damp(vec2 q){ float k = smoothstep(0.0, uShore, q.y);
  for (int i = 0; i < 4; i++) k *= mix(0.12, 1.0, smoothstep(uCalm[i].z * 0.6, uCalm[i].z * 2.2, distance(q, uCalm[i].xy)));
  if (uHullOn > 0.5) { vec2 a = q - uHull.xy; float along = dot(a, uHull.zw), side = dot(a, vec2(uHull.w, -uHull.z)); k *= 0.12 + 0.88 * smoothstep(1.0, 1.9, length(vec2(side / 4.5, along / 6.5))); }
  return k * uAmp; }
float swell(vec2 q){ return (ridge(q, vec2(0.28, 0.96), 13.0, 1.05, 2.0) + ridge(q, vec2(-0.62, 0.78), 7.7, 0.45, 2.6) + ridge(q, vec2(0.9, 0.44), 3.6, 0.13, 3.6) - 0.62) * damp(q); }
`;
export const seaMat = (U: ReturnType<typeof seaUniforms>) => mat(`
${SWELL}
varying vec2 vQ; varying vec3 vW;
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vQ = w.xz - uOrg; w.y += swell(vQ); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, `
${SWELL}
${NOISE}
uniform vec3 uDeep, uMid, uCrest, uSky, uFoam; uniform vec4 uBore[4];
varying vec2 vQ; varying vec3 vW;
#include <fog_pars_fragment>
void main(){
  float e = 0.12, h = swell(vQ), hx = swell(vQ + vec2(e, 0.0)) - swell(vQ - vec2(e, 0.0)), hz = swell(vQ + vec2(0.0, e)) - swell(vQ - vec2(0.0, e));
  // small chop: only in the normal, fading with distance so it never sparkles
  float dist = distance(cameraPosition, vW), near = 1.0 - smoothstep(10.0, 45.0, dist);
  vec2 c = vQ * vec2(1.3, 2.0) + vec2(uT * 0.5, uT * 0.9); float n0 = ef(c);
  vec3 N = normalize(vec3(-hx / (2.0 * e) - (ef(c + vec2(0.25, 0.0)) - n0) * 0.9 * near, 1.0, -hz / (2.0 * e) - (ef(c + vec2(0.0, 0.25)) - n0) * 0.9 * near));
  vec3 V = normalize(cameraPosition - vW);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0), lit = clamp(dot(N, normalize(vec3(-0.35, 0.75, -0.55))), 0.0, 1.0);
  float amp = max(uAmp, 0.05);
  vec3 wc = mix(uDeep, uMid, smoothstep(0.2, 0.95, lit));
  wc = mix(wc, uCrest, smoothstep(0.1, 0.9, h / amp) * 0.75);
  wc = mix(wc, uSky, clamp(fr * 0.75, 0.0, 0.7));
  // foam streaks: stretched along the crest lines, thick on the tops of the big swells, thin lacy lines elsewhere
  vec2 s = vec2(vQ.x * 0.96 - vQ.y * 0.28, vQ.x * 0.28 + vQ.y * 0.96);
  float wob = ef(s * 0.9 + vec2(uT * 0.12, 0.0)) * 1.6;
  float streak = ef(vec2(s.x * 0.8 + wob, s.y * 3.4 + wob));
  float crest = smoothstep(0.42, 0.85, h / amp);
  float f = crest * smoothstep(0.42, 0.66, streak);
  float lace = 1.0 - smoothstep(0.012, 0.045, abs(ef(vec2(s.x * 0.45 + wob, s.y * 1.25 - uT * 0.25)) - 0.5));
  f = max(f, lace * 0.55 * smoothstep(0.45, 0.7, en(s * 0.6 + 3.0)) * (1.0 - smoothstep(30.0, 70.0, dist)));
  // white water: along a ditched hull, and the churned bands of the surf (x, z, half width, half depth)
  float churn = 0.0;
  if (uHullOn > 0.5) { vec2 a = vQ - uHull.xy; float along = dot(a, uHull.zw), side = dot(a, vec2(uHull.w, -uHull.z)); churn = 1.0 - smoothstep(0.8, 1.7, length(vec2(side / 1.6, along / 6.5)) + 0.6 * (ef(vQ * 1.6 + uT) - 0.5)); }
  for (int i = 0; i < 4; i++) { vec2 a = (vQ - uBore[i].xy) / uBore[i].zw; churn = max(churn, 1.0 - smoothstep(0.35, 1.25, length(a) + 1.1 * (ef(vQ * vec2(1.1, 2.4) + vec2(0.0, uT * 0.8)) - 0.5))); }
  f = max(f, churn * (0.55 + 0.45 * smoothstep(0.3, 0.65, ef(vQ * vec2(2.2, 4.5) - vec2(0.0, uT * 1.4)))));
  wc = mix(wc, uFoam, clamp(f, 0.0, 1.0) * 0.95);
  gl_FragColor = vec4(wc, 1.0);
${OUT}
}`, U as unknown as Record<string, { value: unknown }>);

/** a curling breaking wave (L = crest length along local x, about 1 m high, curling toward local -z): one smooth sheet from
 *  the back of the swell over the lip and down the face, foam broken along the lip and streaking down, ends sinking away */
export const buildBreaker = (L: number) => {
  const g = new THREE.Group();
  const prof = new THREE.CatmullRomCurve3([[1.7, -0.25], [1.05, 0.1], [0.55, 0.55], [0.12, 0.96], [-0.26, 1.04], [-0.56, 0.9], [-0.66, 0.66], [-0.52, 0.72], [-0.3, 0.74], [-0.14, 0.56], [-0.14, 0.32], [-0.34, 0.1], [-0.7, -0.04], [-1.2, -0.22]].map(([z, y]) => new THREE.Vector3(0, y, z)));
  const M2 = 90, N = 140, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const pts = prof.getSpacedPoints(M2);
  // where the lip's tip sits along the profile
  let tip = 0; pts.forEach((p, j) => { if (j < M2 * 0.62 && p.z < pts[tip].z) tip = j; });
  for (let i = 0; i <= N; i++) { const u = i / N, x = (u - 0.5) * L, k = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 1.5), wob = 1 + 0.13 * Math.sin(x * 2.3 + 1) + 0.07 * Math.sin(x * 5.1);
    pts.forEach((p, j) => { // the lip hangs in an uneven, torn edge, never a ruled line
      const torn = Math.exp(-Math.pow((j - tip) / (M2 * 0.09), 2)) * (0.1 * Math.sin(x * 4.1) + 0.06 * Math.sin(x * 9.7 + 2));
      pos.push(x, (p.y + torn) * k * wob - 0.02, p.z * (0.35 + 0.65 * k)); uv.push(u * L, j / M2); }); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * (M2 + 1) + j, d = a + M2 + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, mat(`
varying vec2 vU; varying vec3 vN, vW;
#include <fog_pars_vertex>
void main(){ vU = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, `
${NOISE}
uniform float uT, uTip, uL; uniform vec3 uDeep, uMid, uCrest, uSky, uFoam;
varying vec2 vU; varying vec3 vN, vW;
#include <fog_pars_fragment>
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW); if (dot(N, V) < 0.0) N = -N;
  float t = vU.y, fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  // dark at the foot, glassy green-grey where the lip is thin
  vec3 wc = mix(uDeep, uMid, smoothstep(0.95, 0.72, t));
  wc = mix(wc, uCrest, smoothstep(0.2, 0.0, abs(t - uTip + 0.1)) * 0.7);
  wc = mix(wc, uDeep, smoothstep(0.02, 0.1, t - uTip) * smoothstep(0.3, 0.14, t - uTip) * 0.75);
  wc = mix(wc, uSky, fr * 0.45);
  float ragged = (ef(vec2(vU.x * 3.2, uT * 1.3)) - 0.5) * 0.16 + (en(vec2(vU.x * 9.0, t * 20.0 - uT * 2.0)) - 0.5) * 0.07;
  float lip = 1.0 - smoothstep(0.012, 0.05, abs(t - (uTip - 0.012) + ragged * 0.8));
  // a torn line of foam along the top of the crest, and lacy streaks down the front of the curl
  lip = max(lip, (1.0 - smoothstep(0.012, 0.045, abs(t - 0.27) + ragged)) * smoothstep(0.35, 0.65, ef(vec2(vU.x * 2.2, 3.0))));
  lip = max(lip, smoothstep(0.55, 0.7, ef(vec2(vU.x * 6.0 + t * 4.0, t * 9.0 - uT))) * smoothstep(0.26, 0.34, t) * smoothstep(uTip, uTip - 0.06, t) * 0.75);
  // streaks drawn down the face and over the back, broken along the crest
  float st = ef(vec2(vU.x * 7.0 + ef(vec2(vU.x * 2.0, t * 5.0)) * 1.5, t * 3.5 - uT * 0.9));
  float face = smoothstep(0.55, 0.72, st) * smoothstep(uTip + 0.3, uTip + 0.02, t) * smoothstep(uTip - 0.34, uTip - 0.08, t);
  float boil = smoothstep(0.82, 0.95, t + (ef(vec2(vU.x * 3.0, t * 14.0 - uT * 2.0)) - 0.5) * 0.3) * smoothstep(1.0, 0.93, t);
  float f = max(max(lip, face * 0.8), boil * 0.9);
  wc = mix(wc, uFoam, clamp(f, 0.0, 1.0));
  gl_FragColor = vec4(wc, 1.0);
${OUT}
}`, { uT: SEA_T, uTip: { value: tip / M2 }, uL: { value: L }, uDeep: col("#102b35"), uMid: col("#2c5661"), uCrest: col("#6aa4a2"), uSky: col("#93a3ad"), uFoam: col("#e6eef0") }, { side: THREE.DoubleSide })));
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};

/** one soft sheet of blown spray, w wide and h high, its foot at the origin: torn see-through mist, thickest at the foot.
 *  Faces the camera (bill) */
export const buildMist = (w: number, h: number, seed: number, alpha = 0.8) => {
  const geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, mat(`
varying vec2 vU;
#include <fog_pars_vertex>
void main(){ vU = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, `
${NOISE}
uniform float uT, uSeed, uA, uAsp; uniform vec3 uFoam;
varying vec2 vU;
#include <fog_pars_fragment>
void main(){
  vec2 p = vec2((vU.x - 0.5) * uAsp, vU.y);
  float n = ef(p * vec2(3.0, 2.4) + vec2(uSeed, -uT * 1.6)), n2 = ef(p * 7.0 + vec2(uSeed * 3.0, -uT * 3.0));
  float top = 0.45 + 0.55 * ef(vec2(vU.x * 3.5 * uAsp + uSeed, uT * 0.6));
  float side = smoothstep(0.0, 0.3, vU.x) * smoothstep(1.0, 0.7, vU.x);
  float a = smoothstep(top, 0.0, vU.y) * side * smoothstep(0.22, 0.75, n * 0.7 + n2 * 0.3 + 0.18 * (1.0 - vU.y)) * smoothstep(0.0, 0.07, vU.y);
  gl_FragColor = vec4(uFoam, a * uA);
${OUT}
}`, { uT: SEA_T, uSeed: { value: seed }, uA: { value: alpha }, uAsp: { value: w / h }, uFoam: col("#e8eff1") }, { transparent: true, depthWrite: false }));
  m.renderOrder = 3; (m as unknown as { bill: boolean }).bill = true; m.layers.set(NOINK);
  return m;
};
