// The ghost blimp sets (place.ts says where). Background rules: sets carry no ink line, the ground included; skies closed;
// water never one flat plane (moving swell, the sky mirrored in it, the sun's glint, surf where it meets the beach); ground
// shaded with smooth world-space noise (no tiled bitmap, no ruled lines); nothing floats.
import * as THREE from "three";
import { boxGeo, V, lam } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { mergeFacets, bushGeo } from "../bridge/scenery";
import { shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { radioTex } from "./bmodel";
import { SET, coastY, coastGLSL, islandY, islandGLSL, ISLAND_Y, MAST, MAST_H, HOUSE_Z, streetY, ROOM, HALL, sstep, shoreZ, bluffZ, MU_LIFT, MU_BENCH, MU_BENCH2 } from "./place";

const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));

/** smooth seamless ground shading: soft value noise in world space (triplanar) multiplied onto the vertex colour */
export const smoothGround = (m: THREE.MeshLambertMaterial, k: number, amp: number, key: string) => { const prev = m.onBeforeCompile;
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
    float n2 = sgF(vSgP.xz * kk * 6.0 + 3.0);
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * ((n - 0.5) * 1.6 + (n2 - 0.5) * 0.6); }`); };
  m.customProgramCacheKey = () => key; return m; };

// ---------------- skies ----------------
export type SkyKind = "day" | "dawn" | "late" | "haze";
/** a sky painted round a cylinder (mirrored repeat, an even number of times round: no seam), its horizon at the water's height.
 *  hills: far ranges painted along the horizon (the bay and Daly City have hills all round; the open sea has none) */
const skyTex = (kind: SkyKind, hills: boolean, bridge = false) => ctex(`blSky_${kind}_${hills ? 1 : 0}_${bridge ? 1 : 0}`, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const cols: Record<SkyKind, [string, string, string]> = { day: ["#4a86c6", "#9cc4e4", "#e6ecee"], dawn: ["#5a6a9e", "#d8a0a0", "#f6c896"], late: ["#56709e", "#d0a888", "#f4cc98"], haze: ["#7c9cc0", "#b8cada", "#e8ecec"] };
  const [a, b, c] = cols[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 11; i++) { const x = 100 + r() * (W - 200), y = 180 + r() * 380, w = 140 + r() * 240;
    for (let k = 0; k < 5; k++) { g.fillStyle = kind === "dawn" ? (k % 2 ? "rgba(255,226,210,0.4)" : "rgba(246,200,190,0.3)") : (k % 2 ? "rgba(255,255,255,0.42)" : "rgba(238,242,248,0.32)"); g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.6, y + (r() - 0.5) * 24, w * (0.3 + 0.3 * r()), 14 + r() * 16, 0, 0, 6.3); g.fill(); } }
  if (hills) { const range = (y0: number, amp: number, col: string, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) { const u = (x / W) * Math.PI * 2, y = y0 - amp * (0.5 + 0.28 * Math.sin(u * 3 + seed) + 0.16 * Math.sin(u * 7 + seed * 2) + 0.06 * Math.sin(u * 15 + seed)); g.lineTo(x, y); }
      g.lineTo(W, H); g.closePath(); g.fill(); };
    const far = kind === "dawn" ? "#8a7a96" : kind === "late" ? "#9a8a90" : "#98a2ae", near = kind === "dawn" ? "#6e6478" : kind === "late" ? "#7a6a6a" : "#7e8a86";
    range(HZ - 6, 70, far, 1.1); range(HZ + 8, 44, near, 3.7);
    if (bridge) { // the Bay Bridge far off across the water: two towers and the deck, a soft dark silhouette in the haze
      g.strokeStyle = "rgba(70,64,84,0.75)"; g.fillStyle = "rgba(70,64,84,0.75)"; const x0 = 300, x1 = 760, dy = HZ - 14; g.fillRect(x0 - 40, dy, x1 - x0 + 80, 5);
      for (const tx of [x0 + 110, x1 - 110]) g.fillRect(tx - 3, dy - 62, 6, 64);
      g.lineWidth = 2; g.beginPath(); g.moveTo(x0 - 40, dy); g.quadraticCurveTo(x0 + 55, dy - 10, x0 + 110, dy - 60); g.quadraticCurveTo((x0 + x1) / 2, dy + 8, x1 - 110, dy - 60); g.quadraticCurveTo(x1 - 55, dy - 10, x1 + 40, dy); g.stroke(); } }
  const gg = g.createLinearGradient(0, HZ - 70, 0, HZ + 30); gg.addColorStop(0, "rgba(236,232,226,0)"); gg.addColorStop(1, kind === "dawn" ? "rgba(246,214,180,0.6)" : "rgba(232,236,236,0.6)"); g.fillStyle = gg; g.fillRect(0, HZ - 70, W, 100);
  g.fillStyle = kind === "dawn" ? "#5a5870" : "#5e7484"; g.fillRect(0, HZ + 30, W, H - HZ - 30);
});
export const SKY_R = 2800, SKY_H = 3400, SKY_Y0 = -0.121 * SKY_H;
const skyCyl = (G: THREE.Object3D, tx0: THREE.Texture, top: string, x: number, z: number, y = 0) => {
  const tx = tx0.clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(SKY_R, SKY_R, SKY_H, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y + SKY_Y0 + SKY_H / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(SKY_R, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = SKY_H / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

// ---------------- water ----------------
/** sea or bay water: a moving swell and a fine ruffle (each fading before it aliases), the painted sky mirrored, the sun's
 *  glint, lighter shallows and surf where it meets the shore (groundY in GLSL), an oil slick (uSlick: x, z, radius, strength:
 *  dark, smoothed, a faint rainbow sheen at its rim, its edge ragged), a boat's wake (uWake) */
export const seaWater = (skyT: THREE.Texture, groundGLSL: string, key: string, deep: string, shal: string, swell: number, surf: number) => {
  const U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.5, 0.7, 0.45) }, uDeep: { value: new THREE.Color(deep) }, uShal: { value: new THREE.Color(shal) },
    uSky: { value: skyT }, uGlare: { value: 1 }, uSlick: { value: new THREE.Vector4(0, 0, 1, 0) }, uWake: { value: new THREE.Vector4(0, 0, 0, 0) }, uWakeD: { value: new THREE.Vector2(1, 0) }, uOx: { value: 0 } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform float uTime, uGlare, uOx; uniform vec3 uSun, uDeep, uShal; uniform sampler2D uSky; uniform vec4 uSlick, uWake; uniform vec2 uWakeD; varying vec3 vWP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
${groundGLSL}
vec2 grad(vec2 p, float t, float px){
  vec2 g = vec2(0.0);
  vec2 k1 = vec2(0.03, 0.11), k2 = vec2(-0.09, 0.16), k3 = vec2(0.31, 0.22), k4 = vec2(-0.55, 0.71), k5 = vec2(1.3, -0.9);
  #define RF(k) (1.0 - smoothstep(0.08, 0.35, length(k) * px))
  g += ${(0.6 * swell).toFixed(3)} * k1 * cos(dot(k1, p) - 0.9 * t) * RF(k1); g += ${(0.35 * swell).toFixed(3)} * k2 * cos(dot(k2, p) - 1.1 * t + 1.0) * RF(k2);
  g += 0.05 * k3 * cos(dot(k3, p) + 1.3 * t) * RF(k3); g += 0.022 * k4 * cos(dot(k4, p) + 1.9 * t) * RF(k4); g += 0.007 * k5 * cos(dot(k5, p) + 2.6 * t) * RF(k5);
  return g;
}`).replace("#include <map_fragment>", `
  vec2 p = vWP.xz; float t = uTime; vec2 lp = vec2(p.x - uOx, p.y);
  vec3 Vd = normalize(cameraPosition - vWP);
  vec2 fw = fwidth(p); float px = max(fw.x, fw.y);
  vec2 gr = grad(p, t, px);
  // the slick: calm (the ripples damped), dark, a ragged edge
  vec2 sq = p - uSlick.xy; sq = vec2(sq.x * 0.75 + sq.y * 0.2, sq.y * 1.05); // drawn out along the wind into a long ragged streak
  float sd = length(sq), sr = uSlick.z * (0.7 + 0.42 * vn(p * 0.03 + 3.1) + 0.18 * vn(p * 0.09));
  float slick = (1.0 - smoothstep(sr * 0.97, sr, sd)) * uSlick.w;
  slick *= 0.35 + 0.65 * smoothstep(0.3, 0.55, vn(vec2((p.x - uSlick.x) * 0.04, (p.y - uSlick.y) * 0.35))); // broken into long ribbons of film with water between
  gr *= 1.0 - 0.8 * slick;
  vec3 N = normalize(vec3(-gr.x, 1.0, -gr.y));
  vec3 R = reflect(-Vd, N); R.y = max(R.y, 0.002);
  float yHit = ${SKY_R.toFixed(1)} * R.y / max(length(R.xz), 1e-3);
  float sv = clamp((yHit - (${SKY_Y0.toFixed(1)})) / ${SKY_H.toFixed(1)}, 0.0, 1.0);
  float su = atan(R.x, R.z) / 6.2831853 * 4.0;
  vec3 skyC = texture2D(uSky, vec2(su, max(sv, 0.27)), 6.0).rgb;
  float fr = 0.06 + 0.94 * pow(1.0 - max(dot(N, Vd), 0.0), 4.0);
  vec3 wc = mix(uDeep, skyC, clamp(fr, 0.0, 0.9));
  // the swell's crests a touch lighter, its troughs a touch darker (never dark stripes)
  wc *= 0.94 + 0.12 * clamp(0.5 + 2.0 * dot(gr, normalize(vec2(0.3, 1.0))), 0.0, 1.0);
  float dep = -groundY(lp.x, lp.y);
  wc = mix(wc, mix(uShal, skyC, fr * 0.6), 0.55 * (1.0 - smoothstep(0.3, 4.0, dep)));
  // surf: broken lines of foam running in toward the beach, each its own length, fading out beyond the break
  float sfk = ${surf.toFixed(2)};
  if (sfk > 0.0) { float br = 1.0 - smoothstep(0.6, 3.6, dep);
    float ph = dep * 1.6 + t * 0.9 + 0.8 * vn(vec2(p.x * 0.04, 1.0));
    float lines = smoothstep(0.72, 0.95, 0.5 + 0.5 * sin(ph)) * smoothstep(0.35, 0.7, vn(vec2(p.x * 0.09 + dep * 0.3, t * 0.15 + dep * 0.5)));
    float wash = (1.0 - smoothstep(0.0, 0.35, dep)) * (0.55 + 0.45 * vn(vec2(p.x * 0.2, t * 0.3)));
    wc = mix(wc, vec3(0.92, 0.95, 0.95), clamp((lines * br + wash) * sfk, 0.0, 0.9) * (1.0 - smoothstep(0.08, 0.6, px))); }
  // the slick's colour: dark olive-black, a thin oily rainbow sheen at its rim
  if (slick > 0.0) { // a dark brown-black film, calm and glossy: soft lighter streaks along it, the sky's sheen on it, a crisp edge
    vec3 oil = mix(vec3(0.04, 0.035, 0.03), vec3(0.1, 0.09, 0.08), smoothstep(0.35, 0.75, vn(vec2(p.x * 0.02, p.y * 0.12))));
    // a rainbow sheen in swirled bands, strongest toward the edge (Contact review 2: a plain dark patch read as a shadow or a hole)
    float edge = smoothstep(sr * 0.45, sr * 0.97, sd), sw = sd * 0.09 + 2.5 * vn(p * 0.05 + 7.0) + 1.2 * vn(p * 0.15);
    vec3 rb = mix(vec3(0.45), 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + sw)), 0.35);
    vec3 film = mix(oil + skyC * fr * 0.15, mix(vec3(0.12, 0.1, 0.08), rb * 0.4, 0.4), clamp(0.25 + 0.75 * edge, 0.0, 1.0) * smoothstep(0.25, 0.6, vn(p * 0.07 + 2.0) + 0.3 * edge));
    wc = mix(wc, film, slick * 0.95); }
  // a boat's wake: a pale V of churned water behind it
  if (uWake.w > 0.0) { vec2 q = p - uWake.xy; float al = -dot(q, uWakeD), ac = abs(dot(q, vec2(-uWakeD.y, uWakeD.x)));
    float v = step(0.0, al) * (1.0 - smoothstep(0.0, uWake.z, al)) * (1.0 - smoothstep(0.5 + al * 0.32, 1.4 + al * 0.36, ac)) * smoothstep(0.42, 0.7, vn(vec2(al * 0.3, ac * 1.2) + t * 0.5));
    wc = mix(wc, vec3(0.9, 0.94, 0.94), v * uWake.w * 0.8); }
  vec3 sD = normalize(uSun); float sp = max(dot(R, sD), 0.0);
  wc += vec3(1.0, 0.95, 0.85) * (pow(sp, 80.0) * 0.5 + pow(sp, 12.0) * 0.07) * uGlare * (1.0 - 0.9 * slick);
  diffuseColor.rgb = wc;`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * 0.0; reflectedLight.indirectDiffuse = diffuseColor.rgb * 1.0;");
  };
  m.customProgramCacheKey = () => "blWater_" + key;
  return { mat: m, U };
};
const waterDisc = (G: THREE.Object3D, mat: THREE.Material, x: number, z: number, r = 2700) => { const g = new THREE.CircleGeometry(r, 96); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.set(x, 0, z); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); return m; };

// ---------------- boats ----------------
/** an open boat hull (side walls, a floor, a transom) from a plan outline: pointed bow at +x */
const hull = (len: number, w: number, h: number, col: string, rim: string, key: string) => { const g = new THREE.Group();
  const out = new THREE.Shape(), hw = w / 2, b = len / 2;
  out.moveTo(-b, -hw); out.lineTo(b * 0.35, -hw); out.quadraticCurveTo(b * 0.85, -hw * 0.9, b, 0); out.quadraticCurveTo(b * 0.85, hw * 0.9, b * 0.35, hw); out.lineTo(-b, hw); out.closePath();
  const inner = new THREE.Path(), k = 0.1; inner.moveTo(-b + k, -hw + k); inner.lineTo(b * 0.35, -hw + k); inner.quadraticCurveTo(b * 0.8, -hw * 0.82, b - 0.3, 0); inner.quadraticCurveTo(b * 0.8, hw * 0.82, b * 0.35, hw - k); inner.lineTo(-b + k, hw - k); inner.closePath();
  const wallS = new THREE.Shape(out.getPoints(24)); wallS.holes.push(new THREE.Path(inner.getPoints(24)));
  const wall = new THREE.ExtrudeGeometry(wallS, { depth: h, bevelEnabled: false }); wall.rotateX(-Math.PI / 2); wall.translate(0, -0.6, 0);
  g.add(new THREE.Mesh(wall, lam(key + "W", () => ({ color: col, flatShading: true }))));
  const rimS = new THREE.Shape(out.getPoints(24)); rimS.holes.push(new THREE.Path(inner.getPoints(24)));
  const rimG = new THREE.ExtrudeGeometry(rimS, { depth: 0.08, bevelEnabled: false }); rimG.rotateX(-Math.PI / 2); rimG.translate(0, h - 0.6, 0);
  g.add(new THREE.Mesh(rimG, lam(key + "R", () => ({ color: rim, flatShading: true }))));
  const fl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(inner.getPoints(24))), lam(key + "F", () => ({ color: "#6a6a66" }))); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.6; fl.name = "deck"; g.add(fl); // the deck 0.6 up: the bulwark stands ~0.8 m over it, waist high (round 4 group 11)
  // the waterline: a dark boot-top band round the hull where it meets the water, and a ring of white foam on the water round it
  // (Contact review 1: with a flat bottom edge and no waterline the boat sat on top of the sea)
  { const btS = new THREE.Shape(out.getPoints(24)); btS.holes.push(new THREE.Path(inner.getPoints(24))); const bt = new THREE.ExtrudeGeometry(btS, { depth: 0.22, bevelEnabled: false });
    // a band, not a lid over the deck. (Contact review 3, round 4 group 11: these calls sat behind the comment on its line, so the
    // band stood unrotated as a tall dark slab along the keel: the "huge black beam" across the search shot and the black frame in never)
    bt.rotateX(-Math.PI / 2); bt.scale(1.01, 1, 1.02); bt.translate(0, -0.12, 0);
    g.add(new THREE.Mesh(bt, lam("blBootTop", () => ({ color: "#2a2e32" }))));
    const pts = out.getPoints(32), fo = new THREE.Shape(pts.map((q) => new THREE.Vector2(q.x * 1.06 + (q.x < 0 ? -0.35 : 0.2), q.y * 1.35))); fo.holes.push(new THREE.Path(pts.map((q) => new THREE.Vector2(q.x * 0.99, q.y * 0.99))));
    const fm = new THREE.Mesh(new THREE.ShapeGeometry(fo), new THREE.MeshBasicMaterial({ color: "#eef2f2", transparent: true, opacity: 0.75, depthWrite: false })); fm.rotation.x = -Math.PI / 2; fm.position.y = 0.04; fm.layers.set(NOINK); fm.name = "foam"; g.add(fm); }
  // the deck takes no sun shadows (round 6 group 3: seen from high in never, the wheelhouse's shadow left a lit trapezoid on it)
  shadowAll(g); fl.receiveShadow = false; return g; };
/** a Navy patrol boat, 1942: a long grey hull, a wheelhouse forward with dark windows, a mast, the hull number in white */
const numTex = () => ctex("blHullNo", 256, 128, (g) => { g.clearRect(0, 0, 256, 128); g.fillStyle = "#f2f2ee"; g.font = "900 96px Montserrat, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("32", 128, 68); });
export const patrolBoat = () => { const g = hull(14, 3.8, 1.9, "#8a9096", "#5c6268", "blPB");
  const grey = lam("blPBc", () => ({ color: "#9aa0a6", flatShading: true })), dark = lam("blPBg", () => ({ color: "#26303a" }));
  const cab = new THREE.Group(); cab.add(new THREE.Mesh(boxGeo(V(0.6, 0.6, -1.2), V(3.6, 2.6, 1.2)), grey)); cab.add(new THREE.Mesh(boxGeo(V(0.5, 2.6, -1.3), V(3.7, 2.75, 1.3)), lam("blPBr", () => ({ color: "#6e747a", flatShading: true }))));
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), dark); w.position.set(2.1, 2.05, s * 1.21); w.rotation.y = s > 0 ? 0 : Math.PI; cab.add(w); }
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.6), dark); fw.position.set(3.61, 2.05, 0); fw.rotation.y = Math.PI / 2; cab.add(fw);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), grey); mast.position.set(2.0, 4.3, 0); mast.name = "mast"; cab.add(mast);
  // no yard across the mast (Contact review 2: mast and yard read as a cross over "neither man was ever found"); a small ensign on a halyard
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), lam("blPBflag", () => ({ color: "#2a3a6a", side: THREE.DoubleSide }))); flag.position.set(1.62, 5.5, 0); flag.name = "mast"; cab.add(flag);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: numTex(), transparent: true, depthWrite: false })); n.position.set(4.6, 0.75, s * 1.92 * (1 - 0.12)); n.rotation.y = s > 0 ? -0.18 : Math.PI + 0.18; n.layers.set(NOINK); g.add(n); }
  // a coil of line and a life ring aft
  const lr = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 24), lam("blLifeR", () => ({ color: "#f0ece2" }))); lr.position.set(1.4, 1.5, -1.25); cab.add(lr); // hung on the wheelhouse side
  // (round 4 group 11) coils of line flaked down on the deck aft: flat spirals of tan rope, in the search and never shots' bottom
  // fifth (the deck there was bare)
  const rope = lam("blPBrope", () => ({ color: "#c8a872" }));
  for (const [cx, cz, r0] of [[-4.2, 0.55, 0.38], [-5.85, -0.55, 0.28]] as [number, number, number][]) { const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 150; i++) { const a = (i / 150) * Math.PI * 2 * 4.2, r = r0 * (0.32 + 0.68 * (i / 150)), y = 0.66 + 0.07 * Math.max(0, 1 - i / 60); pts.push(V(cx + r * Math.cos(a), y, cz + r * Math.sin(a))); }
    pts.push(V(cx + r0 * 0.9, 0.64, cz - r0 * 0.6)); // the tail end lies flat on the deck
    const cm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.035, 6, false), rope); cm.name = "coil"; g.add(cm); }
  shadowAll(cab); g.add(cab); return g; };
/** the lost depth charge: a heavy dark drum with domed ends, a yellow band (live), lifting lugs and its arming pistol; and the
 *  burst of sand it throws up where it lands (child "puff": scaled 0..1 by the story) */
export const looseCharge = () => { const g = new THREE.Group(), body = lam("blCharge", () => ({ color: "#3a4038" })), dk = lam("blCarDk", () => ({ color: "#5a6068" }));
  // (Contact review 2: a drum with lugs read as a paint tin) an aerial depth bomb: a fat body with a round nose, a tapered tail
  // with four fins in a box ring, a yellow nose band; nose toward +x
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 20), body); cy.rotation.z = Math.PI / 2; g.add(cy);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), body); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 0.75, 1); nose.position.x = 0.4; g.add(nose);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.1, 0.6, 20), body); cone.rotation.z = Math.PI / 2; cone.position.x = -0.7; g.add(cone);
  for (let k = 0; k < 4; k++) { const fin = new THREE.Mesh(boxGeo(V(-1.25, -0.012, 0), V(-0.75, 0.012, 0.42)), dk); fin.rotation.x = k * Math.PI / 2 + Math.PI / 4; g.add(fin); }
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 4, 1, true), dk); ring.rotation.z = Math.PI / 2; ring.rotation.x = Math.PI / 4; ring.position.x = -1.05; (ring.material as THREE.Material).side = THREE.DoubleSide; g.add(ring);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.12, 20), lam("blChargeY", () => ({ color: "#e8c020" }))); band.rotation.z = Math.PI / 2; band.position.x = 0.3; g.add(band);
  g.traverse((c) => { (c as THREE.Mesh).castShadow = true; });
  const puff = new THREE.Group(); puff.name = "puff"; const sm = new THREE.MeshLambertMaterial({ color: "#e6d6b0", transparent: true, opacity: 0.55, depthWrite: false });
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, r = 0.5 + 0.35 * rr(k); const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.16 + 0.1 * rr(k + 3), 10, 8), sm); b2.position.set(Math.cos(a) * r, 0.1 + 0.35 * rr(k + 7), Math.sin(a) * r); puff.add(b2); }
  puff.traverse((c) => c.layers.set(NOINK)); g.add(puff); puff.visible = false; return g; };

// ---------------- vertex colours for ground ----------------
const hex = (s: string) => new THREE.Color(s);
const colourSheet = (g: THREE.BufferGeometry, fn: (x: number, y: number, z: number, out: THREE.Color) => void, ox = 0) => { const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(p.getX(i) - ox, p.getY(i), p.getZ(i), t); c.set([t.r, t.g, t.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); };
const WET = hex("#9a8466"), SAND = hex("#d8c49c"), SAND2 = hex("#ceb68a"), BLUFF = hex("#c8a676"), BLUFF2 = hex("#b8925e"), GRASS = hex("#c2a462"), GRASS2 = hex("#a89052"), SCRUB = hex("#6e7a44");
const coastCol = (x: number, y: number, z: number, o: THREE.Color) => { const d = shoreZ(x) - z, b = bluffZ(x) - z;
  o.copy(SAND).lerp(SAND2, 0.5 + 0.5 * Math.sin(x * 0.07 + z * 0.05));
  o.lerp(WET, 1 - sstep(0, 7, d));
  o.lerp(BLUFF.clone().lerp(BLUFF2, 0.5 + 0.5 * Math.sin(y * 0.7 + x * 0.03)), sstep(-2, 4, b));
  o.lerp(GRASS.clone().lerp(GRASS2, 0.5 + 0.5 * Math.sin(x * 0.02 + z * 0.03)), sstep(16, 30, b));
  o.lerp(SCRUB, 0.55 * sstep(15, 22, b) * (1 - sstep(24, 34, b)) + 0.3 * sstep(30, 60, b) * (0.5 + 0.5 * Math.sin(x * 0.05) * Math.sin(z * 0.04))); };

// =====================================================================================================================
export type Water = ReturnType<typeof seaWater>;
export type Sets = { coast: THREE.Group; island: THREE.Group; street: THREE.Group; room: THREE.Group; museum: THREE.Group;
  waters: Record<"coast" | "island", { w: Water; mesh: THREE.Mesh }>; skies: Record<string, THREE.Mesh>; boat: THREE.Group; charge: THREE.Group;
  roomDress: { radio: THREE.Group; report: THREE.Group; window: THREE.Mesh }; engine: THREE.Group; };

const engineRef = { g: null as unknown as THREE.Group };
export function buildSets(): Sets {
  const coast = new THREE.Group(), island = new THREE.Group(), street = new THREE.Group(), room = new THREE.Group(), museum = new THREE.Group();
  const skies: Record<string, THREE.Mesh> = {};
  // ---------------- the coast ----------------
  { const [ox] = SET.coast;
    skies.coastDay = skyCyl(coast, skyTex("day", false), "#3e7cc0", ox, 0); skies.coastLate = skyCyl(coast, skyTex("late", false), "#4e6a9a", ox, 0);
    const gm = smoothGround(lam("blCoastG", () => ({ color: "#ffffff", vertexColors: true })), 0.05, 0.08, "blCoastG");
    const near = sheet(-320, 320, -230, 60, 320, 145, (x, z) => coastY(x, z), 10); colourSheet(near, coastCol);
    const far = sheet(-2600, 2600, -2600, -170, 200, 110, (x, z) => coastY(x, z) - 0.4, 10); colourSheet(far, coastCol);
    // the coast beyond the near sheet's ends, running on both ways
    const sideL = sheet(-2600, -300, -190, 60, 115, 14, (x, z) => coastY(x, z) - 0.2, 10), sideR = sheet(300, 2600, -190, 60, 115, 14, (x, z) => coastY(x, z) - 0.2, 10); colourSheet(sideL, coastCol); colourSheet(sideR, coastCol);
    for (const g of [near, far, sideL, sideR]) { g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.layers.set(NOINK); coast.add(m); }
    // dark cypress and scrub clumps on the hills above the bluffs (never on the bluff face)
    const fol: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [];
    for (let i = 0; i < 420; i++) { const x = -1400 + rr(i) * 2800, z = -95 - rr(i + 0.5) * 900, b = bluffZ(x) - z; if (b < 32) continue;
      const s = 2.2 + rr(i + 0.3) * 4; fol.push({ g: bushGeo(1, 900 + i, 5), m: M4(x + ox, coastY(x, z) + s * 0.25, z, rr(i) * 6, s, s * 0.8), tint: 0.85 + 0.3 * rr(i + 0.7) }); }
    if (fol.length) { const a = new THREE.Mesh(mergeFacets(fol), lam("blCypress", () => ({ color: "#4a5a34", vertexColors: true, flatShading: true }))); a.layers.set(NOINK); a.castShadow = true; a.receiveShadow = true; coast.add(a); } }
  // ---------------- Treasure Island ----------------
  { const [ox] = SET.island;
    skies.island = skyCyl(island, skyTex("dawn", true, true), "#4e5c90", ox, 0);
    const gm = smoothGround(lam("blIslG", () => ({ color: "#ffffff", vertexColors: true })), 0.04, 0.06, "blIslG");
    const gs = sheet(-340, 340, -300, 300, 170, 150, (x, z) => islandY(x, z), 10);
    colourSheet(gs, (x, y, z, o) => { const r = Math.hypot(x * 0.8, z); o.set("#a8a296"); o.lerp(hex("#8a9a5a"), 0.7 * sstep(95, 175, r)); /* (Contact review 4, #4) the apron fades into the grass: its hard edge ran level with the sailors' hair */ if (r > 258) o.set("#8a8278"); void y; });
    gs.translate(ox, 0, 0); { const m = new THREE.Mesh(gs, gm); m.receiveShadow = true; m.layers.set(NOINK); island.add(m); }
    // the mooring mast: a tapered steel tower, four legs and their braces, a cup at the top; painted red and white bands
    { const mm = lam("blMastR", () => ({ color: "#b8463a" })), mw = lam("blMastW", () => ({ color: "#e8e4dc" })); const T = new THREE.Group();
      const leg = (a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material, r = 0.09) => { const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 8), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.castShadow = true; T.add(c); };
      const w0 = 2.2, w1 = 0.5, H = MAST_H; const cn = (y: number, sx: number, sz: number) => { const w = w0 + (w1 - w0) * (y / H); return V(sx * w, y, sz * w); };
      const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const [sx, sz] of corners) leg(cn(0, sx, sz), cn(H, sx, sz), mm, 0.11);
      for (let j = 0; j < 5; j++) { const y0 = (j * H) / 5, y1 = ((j + 1) * H) / 5, m = j % 2 ? mw : mm;
        for (let k = 0; k < 4; k++) { const [ax, az] = corners[k], [bx, bz] = corners[(k + 1) % 4]; leg(cn(y0, ax, az), cn(y1, bx, bz), m, 0.05); leg(cn(y1, ax, az), cn(y1, bx, bz), m, 0.06); } }
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.4, 0.8, 14), mm); cup.position.y = H + 0.3; cup.castShadow = true; T.add(cup);
      T.position.set(ox + MAST[0], ISLAND_Y, MAST[2]); noInk(T); island.add(T); }
    // a big hangar behind the field (arched roof, sliding doors), and long low barracks
    { const hm = lam("blHang", () => ({ color: "#d8d0c0" })), rm2 = lam("blHangR", () => ({ color: "#8a8a86", side: THREE.DoubleSide })), dm = lam("blHangD", () => ({ color: "#6a6e72" }));
      const H = new THREE.Group(); const w = 70, d = 50, h = 16;
      H.add(new THREE.Mesh(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2)), hm));
      const arch = new THREE.CylinderGeometry(d / 2 + 0.5, d / 2 + 0.5, w + 1, 32, 1, true, -Math.PI / 2, Math.PI); arch.rotateZ(Math.PI / 2); const am = new THREE.Mesh(arch, rm2); am.scale.set(1, 0.42, 1); am.position.y = h; H.add(am);
      for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(d / 2 + 0.5, 32, 0, Math.PI), hm); cap.rotation.y = s * Math.PI / 2; cap.scale.set(1, 0.42, 1); cap.position.set(s * (w / 2 + 0.5), h, 0); cap.rotation.z = 0; H.add(cap); }
      H.add(new THREE.Mesh(boxGeo(V(-w / 2 + 4, 0, d / 2 - 0.2), V(w / 2 - 4, h - 1.5, d / 2 + 0.3)), dm));
      for (let i = -3; i <= 3; i++) H.add(new THREE.Mesh(boxGeo(V(i * 8.6 - 0.15, 0, d / 2 + 0.3), V(i * 8.6 + 0.15, h - 1.5, d / 2 + 0.5)), hm));
      H.position.set(ox - 95, ISLAND_Y, -120); H.rotation.y = 0.35; shadowAll(H); noInk(H); island.add(H);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(boxGeo(V(-18, 0, -5), V(18, 5, 5)), lam("blBarr", () => ({ color: "#e6dcc8" }))); const r = new THREE.Mesh(boxGeo(V(-18.5, 5, -5.5), V(18.5, 5.6, 5.5)), lam("blBarrR", () => ({ color: "#7a6a5a" })));
        const gg = new THREE.Group(); gg.add(b, r); gg.position.set(ox + 60 + k * 44, ISLAND_Y, -150 - k * 6); gg.rotation.y = -0.1; shadowAll(gg); noInk(gg); island.add(gg); } } }
  // ---------------- Bellevue Avenue ----------------
  { const [ox] = SET.street;
    skies.street = skyCyl(street, skyTex("haze", true), "#6e92bc", ox, 0);
    const asphalt = lam("blAsph", () => ({ color: "#6e6a66" })), walk = lam("blWalk", () => ({ color: "#c8c2b6" })), lawn = smoothGround(lam("blLawn", () => ({ color: "#7e9a4e" })), 0.3, 0.12, "blLawn");
    const X0 = -170, X1 = 170;
    const strip = (z0: number, z1: number, m: THREE.Material, dy: number) => { const g = sheet(X0, X1, z0, z1, 68, 2, (x) => streetY(x, 0) + dy, 4); g.translate(ox, 0, 0); const ms = new THREE.Mesh(g, m); ms.receiveShadow = true; ms.layers.set(NOINK); street.add(ms); };
    strip(-6, 6, asphalt, 0); for (const s of [-1, 1]) { strip(s > 0 ? 6 : -9, s > 0 ? 9 : -6, walk, 0.15); strip(s > 0 ? 9 : -HOUSE_Z, s > 0 ? HOUSE_Z : -9, lawn, 0.18); }
    // curbs
    for (const s of [-1, 1]) { const g = sheet(X0, X1, s * 6 - 0.12, s * 6 + 0.12, 68, 1, (x) => streetY(x, 0) + 0.15, 4); g.translate(ox, 0, 0); street.add(noInk(new THREE.Mesh(g, walk))); }
    // the houses: two-storey stucco row houses, garage below, a picture window above, pastel walls, a low hipped roof
    const PAL = ["#e8dcc4", "#e4c8c0", "#cfdcc4", "#c8d4dc", "#ecd8b0", "#dcd0d8", "#f0e6d4"];
    const fac = (col: string, i: number) => ctex(`blFac${i}`, 512, 512, (g, r) => {
      g.fillStyle = col; g.fillRect(0, 0, 512, 512);
      for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "90,80,70"},0.05)`; g.fillRect(r() * 512, r() * 512, 3, 3); }
      const gx = i % 2 ? 40 : 250; g.fillStyle = "#8a8070"; g.fillRect(gx, 330, 220, 182); g.strokeStyle = "rgba(60,50,40,0.5)"; g.lineWidth = 4; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(gx, 330 + k * 45); g.lineTo(gx + 220, 330 + k * 45); g.stroke(); }
      g.fillStyle = "#f4f0e8"; g.fillRect(gx - 8, 322, 236, 10);
      const dx = i % 2 ? 330 : 90; g.fillStyle = "#6a4a32"; g.fillRect(dx, 360, 80, 152); g.fillStyle = "#c8b8a0"; g.fillRect(dx - 12, 350, 104, 10);
      // the picture window upstairs: dark glass in white frames, a bay
      g.fillStyle = "#f4f0e8"; g.fillRect(60, 90, 392, 170); g.fillStyle = "#3e4c58"; g.fillRect(72, 102, 368, 146); g.fillStyle = "#f4f0e8"; for (const x of [180, 330]) g.fillRect(x, 102, 10, 146);
      g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(80, 108, 90, 50);
    });
    const roofM = lam("blRoof", () => ({ color: "#9a6a52" }));
    let hi = 0;
    for (const s of [-1, 1]) for (let x = X0 + 4; x < X1 - 4; x += 8.2) { hi++; const col = PAL[(hi * 3 + (s > 0 ? 1 : 0)) % PAL.length], base = streetY(x, 0) + 0.18, w = 7.9, d = 11, h = 6.4;
      const H = new THREE.Group(); const wm = lam(`blHw${col}`, () => ({ color: col })), fm = lam(`blHf${hi % 7}_${col}`, () => ({ map: fac(col, hi % 7) }));
      H.add(new THREE.Mesh(boxGeo(V(-w / 2, -1.2, -d), V(w / 2, h, 0)), wm));
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fm); fr.position.set(0, h / 2, 0.02); H.add(fr);
      const roof = new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 1.6, 4, 1); roof.rotateY(Math.PI / 4); const rm3 = new THREE.Mesh(roof, roofM); rm3.scale.set(w / Math.hypot(w, d) * 1.45, 1, d / Math.hypot(w, d) * 1.45); rm3.position.set(0, h + 0.8, -d / 2); H.add(rm3);
      // front steps down to the walk
      H.add(new THREE.Mesh(boxGeo(V(hi % 2 ? 0.3 : -2.3, -1.2, 0), V(hi % 2 ? 1.6 : -1.0, 0.45, 1.2)), walk));
      H.position.set(ox + x, base, s * HOUSE_Z); H.rotation.y = s > 0 ? Math.PI : 0; shadowAll(H); noInk(H); street.add(H); }
    // the hills behind: more rows of houses climbing the slopes, then the bare ridge
    const hills = sheet(-1400, 1400, -1400, 1400, 140, 140, (x, z) => { const d = Math.max(Math.abs(z) - 30, 0); return streetY(x, 0) + 0.0002 * d * d + 40 * sstep(200, 900, d) - 1.0; }, 10);
    colourSheet(hills, (x, y, z, o) => { o.set("#a8a072"); o.lerp(hex("#8a8a5a"), 0.5 + 0.5 * Math.sin(x * 0.01 + z * 0.013)); void y; });
    hills.translate(ox, 0, 0); { const m = new THREE.Mesh(hills, smoothGround(lam("blHillG", () => ({ color: "#ffffff", vertexColors: true })), 0.02, 0.1, "blHillG")); m.receiveShadow = true; m.layers.set(NOINK); street.add(m); }
    // the houses on the hills: Daly City's rows of small stucco houses, each with its own hipped tile roof and a dark window
    // band, set in rows along the contours (Contact review 1: bare white cubes read as boxes or gravestones)
    const bx: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [], rf: typeof bx = [], wn: typeof bx = [];
    const hg = new THREE.BoxGeometry(7, 5, 9); hg.translate(0, 2.5, 0);
    const rg = new THREE.ConeGeometry(6.2, 2.4, 4, 1); rg.rotateY(Math.PI / 4); rg.scale(1.0, 1, 1.3); rg.translate(0, 6.2, 0);
    const wg = new THREE.BoxGeometry(5.2, 1.4, 9.1); wg.translate(0, 3.0, 0);
    let ii = 0;
    for (const side of [-1, 1]) for (let row = 0; row < 26; row++) { const z = side * (44 + row * 17 + (row > 10 ? (row - 10) * 6 : 0));
      for (let x = -720; x < 720; x += 8.6 + (row > 12 ? 2 : 0)) { ii++; if (Math.abs(x) < 190 && Math.abs(z) < 46) continue; if (rr(ii * 0.37) < 0.12) continue;
        const zz = z + (rr(ii) - 0.5) * 3, d = Math.max(Math.abs(zz) - 30, 0), y = streetY(x, 0) + 0.0002 * d * d + 40 * sstep(200, 900, d) - 1.0;
        const m = M4(x + ox, y - 0.4, zz, side > 0 ? Math.PI : 0, 1, 1), tn = 0.82 + 0.3 * rr(ii + 0.6);
        bx.push({ g: hg, m, tint: tn }); rf.push({ g: rg, m, tint: 0.8 + 0.35 * rr(ii + 0.2) }); wn.push({ g: wg, m, tint: 1 }); } }
    { const a = new THREE.Mesh(mergeFacets(bx), lam("blFarHouses", () => ({ color: "#ece2d0", vertexColors: true, flatShading: true }))); a.receiveShadow = true; a.layers.set(NOINK); street.add(a);
      const r2 = new THREE.Mesh(mergeFacets(rf), lam("blFarRoofs", () => ({ color: "#b0603e", vertexColors: true, flatShading: true }))); r2.receiveShadow = true; r2.layers.set(NOINK); street.add(r2);
      const w2 = new THREE.Mesh(mergeFacets(wn), lam("blFarWin", () => ({ color: "#5a6470", vertexColors: true, flatShading: true }))); w2.layers.set(NOINK); street.add(w2); }
    // a Daly City fire engine, 1942, pulled up in the street (switched on in the shots of the firemen)
    { const E = new THREE.Group(), red = lam("blEngR", () => ({ color: "#c82a22" })), blk = lam("blEngK", () => ({ color: "#1e1e22" })), chr = lam("blEngC", () => ({ color: "#e2e2e2" }));
      E.add(new THREE.Mesh(boxGeo(V(-3.6, 0.55, -1.15), V(1.2, 1.9, 1.15)), red)); // the body with its hose bed
      E.add(new THREE.Mesh(boxGeo(V(1.2, 0.55, -1.1), V(2.9, 2.6, 1.1)), red)); // the cab
      E.add(new THREE.Mesh(boxGeo(V(2.9, 0.55, -0.95), V(4.0, 1.75, 0.95)), red)); // the hood
      E.add(new THREE.Mesh(boxGeo(V(3.98, 0.7, -0.8), V(4.08, 1.6, 0.8)), chr)); // the grille
      E.add(new THREE.Mesh(boxGeo(V(3.95, 0.35, -1.15), V(4.25, 0.55, 1.15)), chr)); // the bumper
      for (const z of [-0.75, 0.75]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.6) })); hl.position.set(4.1, 1.55, z); E.add(hl); }
      for (const z of [-1.16, 1.16]) { const fl = new THREE.Mesh(boxGeo(V(2.4, 0.45, z - 0.12), V(3.7, 1.05, z + 0.12)), red); E.add(fl); } // the front fenders
      for (const z of [-1.11, 1.11]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), blk); w.position.set(2.05, 2.05, z); w.rotation.y = z > 0 ? 0 : Math.PI; E.add(w); }
      const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.7), blk); ws.position.set(2.91, 2.05, 0); ws.rotation.y = Math.PI / 2; E.add(ws);
      for (const z of [-1.0, 1.0]) for (const x of [-2.6, 3.0]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 18), blk); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.55, z); E.add(wh);
        const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.37, 12), chr); hb.rotation.x = Math.PI / 2; hb.position.set(x, 0.55, z); E.add(hb); }
      // the ladder along the top, the red light on the cab, chrome running board and bell
      for (const z of [-0.45, 0.45]) E.add(new THREE.Mesh(boxGeo(V(-3.8, 2.05, z - 0.05), V(1.6, 2.15, z + 0.05)), lam("blLad", () => ({ color: "#d8c8a0" }))));
      for (let x = -3.6; x < 1.6; x += 0.45) E.add(new THREE.Mesh(boxGeo(V(x - 0.03, 2.07, -0.45), V(x + 0.03, 2.12, 0.45)), lam("blLad", () => ({ color: "#d8c8a0" }))));
      for (const z of [-0.85, 0.85]) E.add(new THREE.Mesh(boxGeo(V(-1.8, 1.9, z - 0.04), V(1.2, 2.06, z + 0.04)), chr));
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.4, 0.3) })); bl.position.set(2.0, 2.75, 0); E.add(bl);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.28, 14, 1, true), lam("blBell", () => ({ color: "#d8b040", side: THREE.DoubleSide }))); bell.position.set(3.5, 2.0, 0); E.add(bell);
      for (const z of [-1.2, 1.2]) E.add(new THREE.Mesh(boxGeo(V(-3.5, 0.5, z - 0.12), V(2.8, 0.58, z + 0.12)), chr));
      const hose = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.09, 8, 18), lam("blHose", () => ({ color: "#d8d0b8" }))); hose.position.set(-3.65, 1.3, 0.6); hose.rotation.y = Math.PI / 2; E.add(hose);
      E.name = "engine"; shadowAll(E); noInk(E); E.visible = false; street.add(E); engineRef.g = E; } }
  // ---------------- the Navy room ----------------
  const roomDress = { radio: new THREE.Group(), report: new THREE.Group(), window: null as unknown as THREE.Mesh };
  { const [ox] = SET.room; const { w, d, h } = ROOM;
    const wl = lam("blRmWall", () => ({ color: "#c8d0b8", side: THREE.DoubleSide })), wu = lam("blRmUp", () => ({ color: "#ece6d4", side: THREE.DoubleSide })), fl = lam("blRmFl", () => ({ color: "#7a5a44" })), wd = lam("blDesk", () => ({ color: "#6a4a30" }));
    const R = new THREE.Group();
    R.add(new THREE.Mesh(boxGeo(V(-w / 2, -0.1, -d / 2), V(w / 2, 0, d / 2)), fl));
    R.add(new THREE.Mesh(boxGeo(V(-w / 2, h, -d / 2), V(w / 2, h + 0.1, d / 2), 0, true), wu));
    const wall = (a: THREE.Vector3, b: THREE.Vector3) => { R.add(new THREE.Mesh(boxGeo(a, V(b.x, 1.1, b.z)), wl)); R.add(new THREE.Mesh(boxGeo(V(a.x, 1.1, a.z), b), wu)); };
    // the back wall with a window onto the bay; the side walls; a front wall behind the camera (the fourth wall)
    // (round 4 group 12) the window is narrower (1.3 m, was 1.8), so the back wall beside it shows the Navy's crest on one side
    // and the flag on the other in the conjecture shot (Contact review 3, R1-29: nothing in the room said Navy office)
    const WX = 0.65;
    wall(V(-w / 2, 0, -d / 2 - 0.1), V(-WX, h, -d / 2)); wall(V(WX, 0, -d / 2 - 0.1), V(w / 2, h, -d / 2));
    R.add(new THREE.Mesh(boxGeo(V(-WX, 0, -d / 2 - 0.1), V(WX, 1.0, -d / 2)), wl)); R.add(new THREE.Mesh(boxGeo(V(-WX, 2.3, -d / 2 - 0.1), V(WX, h, -d / 2)), wu));
    wall(V(-w / 2 - 0.1, 0, -d / 2), V(-w / 2, h, d / 2)); wall(V(w / 2, 0, -d / 2), V(w / 2 + 0.1, h, d / 2)); wall(V(-w / 2, 0, d / 2), V(w / 2, h, d / 2 + 0.1));
    const view = new THREE.Mesh(new THREE.PlaneGeometry(2 * WX, 1.3), new THREE.MeshBasicMaterial({ map: ctex("blRmView", 512, 384, (g) => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#8ab0d8"); gr.addColorStop(0.55, "#dce6ea"); gr.addColorStop(0.56, "#6a8aa0"); gr.addColorStop(1, "#4a6a80"); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); g.fillStyle = "#7a7a8a"; g.beginPath(); g.moveTo(0, 215); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 200 - 18 * Math.sin(x * 0.02) - 8 * Math.sin(x * 0.07)); g.lineTo(512, 215); g.fill(); }) }));
    view.position.set(0, 1.65, -d / 2 - 0.12); R.add(view); roomDress.window = view;
    { const fm = lam("blWinF", () => ({ color: "#f4f0e8" })); for (const x of [-WX - 0.02, 0, WX + 0.02]) R.add(new THREE.Mesh(boxGeo(V(x - 0.04, 1.0, -d / 2 - 0.08), V(x + 0.04, 2.3, -d / 2 + 0.02)), fm)); for (const y of [1.0, 1.65, 2.3]) R.add(new THREE.Mesh(boxGeo(V(-WX - 0.05, y - 0.04, -d / 2 - 0.08), V(WX + 0.05, y + 0.04, -d / 2 + 0.02)), fm)); }
    // the desk under the window, a chair, a filing cabinet, a ceiling lamp
    R.add(new THREE.Mesh(boxGeo(V(-1.1, 0.74, -d / 2 + 0.3), V(1.1, 0.8, -d / 2 + 1.2)), wd));
    for (const [x, z] of [[-1.0, -d / 2 + 0.4], [1.0, -d / 2 + 0.4], [-1.0, -d / 2 + 1.1], [1.0, -d / 2 + 1.1]]) R.add(new THREE.Mesh(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 0.74, z + 0.05)), wd));
    R.add(new THREE.Mesh(boxGeo(V(w / 2 - 0.7, 0, -d / 2 + 0.1), V(w / 2 - 0.1, 1.35, -d / 2 + 0.75)), lam("blCab", () => ({ color: "#6a7462" }))));
    // the radio set on the desk (the radio room): a big receiver with two lit dials, a headset on it, a microphone
    { const rb = new THREE.Mesh(boxGeo(V(-0.75, 0.8, -d / 2 + 0.35), V(0.45, 1.42, -d / 2 + 0.85)), lam("blRadioB", () => ({ color: "#3a3e40" }))); roomDress.radio.add(rb);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.56), new THREE.MeshBasicMaterial({ map: radioTex() })); face.position.set(-0.15, 1.11, -d / 2 + 0.855); roomDress.radio.add(face);
      const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.25, 10), lam("blMetal", () => ({ color: "#6e747a" }))); mic.position.set(0.75, 0.92, -d / 2 + 0.75); roomDress.radio.add(mic); }
    // the board's report on the desk (the office): a stack of papers, a closed folder
    { const pm = lam("blPaper", () => ({ color: "#f2eee4" })), fm2 = lam("blFolder", () => ({ color: "#c8a868" }));
      roomDress.report.add(new THREE.Mesh(boxGeo(V(-0.6, 0.8, -d / 2 + 0.55), V(-0.1, 0.86, -d / 2 + 0.95)), pm)); roomDress.report.add(new THREE.Mesh(boxGeo(V(0.2, 0.8, -d / 2 + 0.5), V(0.75, 0.83, -d / 2 + 0.95)), fm2)); }
    R.add(roomDress.radio, roomDress.report);
    // it reads as a Navy office: the national flag on its pole in the corner, a framed picture of a Navy blimp on the wall
    { const flagT = ctex("blFlag48", 512, 320, (g) => { for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f2ec" : "#b8282e"; g.fillRect(0, (k * 320) / 13, 512, 320 / 13 + 1); }
        g.fillStyle = "#26386a"; g.fillRect(0, 0, 220, (7 * 320) / 13); g.fillStyle = "#f4f2ec"; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc(16 + c * 27, 14 + r * 26, 5, 0, 7); g.fill(); } });
      // (round 4 group 12) the flag stands just left of the window (it was in the far corner, out of every shot) and its cloth
      // flies toward the window, the stars at the pole
      const FX = -WX - 0.6, FZ = -d / 2 + 0.3;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.5, 10), lam("blPole", () => ({ color: "#8a6a3a" }))); pole.position.set(FX, 1.25, FZ); R.add(pole);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), lam("blBrass", () => ({ color: "#c8a040" }))); fin.position.set(FX, 2.53, FZ); R.add(fin);
      const fbase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 14), lam("blBrass", () => ({ color: "#c8a040" }))); fbase.position.set(FX, 0.03, FZ); R.add(fbase);
      const fg = new THREE.PlaneGeometry(1.1, 0.7, 12, 1); const fp = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, 0.06 * Math.sin((x + 0.55) * 6)); fp.setY(i, fp.getY(i) - 0.25 * (x + 0.55) * (x + 0.55)); } fg.computeVertexNormals();
      const flag = new THREE.Mesh(fg, lam("blFlagM", () => ({ map: flagT, side: THREE.DoubleSide }))); flag.rotation.y = -0.75; flag.position.set(FX + 0.57 * Math.cos(0.75), 2.05, FZ + 0.57 * Math.sin(0.75)); R.add(flag);
      // the Navy's crest on the wall right of the window: a navy-blue disc in a gold ring with a gold fouled anchor (no words)
      { const crT = ctex("blNavyCrest", 256, 256, (g) => { g.fillStyle = "#c8a040"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = "#1e2e5a"; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill();
          g.strokeStyle = "#e0b848"; g.fillStyle = "#e0b848"; g.lineCap = "round"; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 58); g.lineTo(128, 196); g.stroke();
          g.beginPath(); g.moveTo(92, 84); g.lineTo(164, 84); g.stroke(); g.lineWidth = 10; g.beginPath(); g.arc(128, 48, 13, 0, 7); g.stroke();
          g.lineWidth = 14; g.beginPath(); g.arc(128, 142, 58, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
          for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(128 + sx * 41, 183); g.lineTo(128 + sx * 66, 170); g.lineTo(128 + sx * 52, 198); g.closePath(); g.fill(); }
          g.strokeStyle = "#f2eee4"; g.lineWidth = 4; g.beginPath(); g.moveTo(100, 70); g.bezierCurveTo(150, 100, 90, 130, 150, 160); g.stroke(); });
        const crest = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), lam("blCrest", () => ({ map: crT }))); crest.position.set(WX + 0.42, 1.85, -d / 2 + 0.01); R.add(crest); }
      const picT = ctex("blPicBlimp", 512, 360, (g) => { g.fillStyle = "#d8dee4"; g.fillRect(0, 0, 512, 360); g.fillStyle = "#8a96a4"; g.fillRect(0, 250, 512, 110);
        g.fillStyle = "#c4c8cc"; g.strokeStyle = "#1a1c20"; g.lineWidth = 8; g.beginPath(); g.ellipse(250, 140, 180, 62, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(90, 140); g.lineTo(52, 92); g.lineTo(110, 112); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(90, 140); g.lineTo(52, 188); g.lineTo(110, 168); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#9aa0a8"; g.fillRect(222, 205, 70, 26); g.strokeRect(222, 205, 70, 26); });
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.63), new THREE.MeshBasicMaterial({ map: picT })); pic.position.set(w / 2 - 0.02, 1.75, -0.6); pic.rotation.y = -Math.PI / 2; R.add(pic);
      const pf = new THREE.Mesh(boxGeo(V(-0.04, -0.36, -0.5), V(0.0, 0.36, 0.5)), lam("blPicF", () => ({ color: "#3a2a1a" }))); pf.position.set(w / 2 - 0.0, 1.75, -0.6); R.add(pf);
      const pic2 = pic.clone(); pic2.position.set(-w / 2 + 0.02, 1.75, 0.4); pic2.rotation.y = Math.PI / 2; R.add(pic2);
      const pf2 = pf.clone(); pf2.position.set(-w / 2 + 0.04, 1.75, 0.4); R.add(pf2); }
    // (round 4 group 12) the ceiling lamp's shade hangs nearer the front wall, behind the conjecture shot's lens (it showed cut
    // by the top edge once that shot was widened); its light stays over the middle of the room
    const LZ = d / 2 - 0.2;
    // a navy-blue rug with a gold border on the floor, so the bottom fifth of the office shots is not bare boards
    { const rugT = ctex("blRug", 256, 256, (g) => { g.fillStyle = "#26355e"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#c8a040"; g.lineWidth = 10; g.strokeRect(14, 14, 228, 228); g.lineWidth = 3; g.strokeRect(30, 30, 196, 196); });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.0), lam("blRugM", () => ({ map: rugT }))); rug.rotation.x = -Math.PI / 2; rug.position.set(0.15, 0.005, 0.1); R.add(rug); }
    const lampS = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam("blLampS", () => ({ color: "#2e4a3a", side: THREE.DoubleSide }))); lampS.position.set(0, h - 0.55, LZ); R.add(lampS);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 2) })); bulb.position.set(0, h - 0.6, LZ); R.add(bulb);
    const pl = new THREE.PointLight("#ffe8c8", 4, 12, 1.4); pl.position.set(0, h - 0.7, 0.3); R.add(pl);
    R.position.set(ox, 0, 0); shadowAll(R); noInk(R); room.add(R); }
  // ---------------- the museum hall ----------------
  { const [ox] = SET.museum; const { w, d, h } = HALL;
    const fl = smoothGround(lam("blMuFl", () => ({ color: "#9a9a98" })), 0.08, 0.06, "blMuFl"), wl = lam("blMuW", () => ({ color: "#e4e2dc", side: THREE.DoubleSide })), dark = lam("blMuD", () => ({ color: "#3e4650" }));
    const R = new THREE.Group();
    R.add(new THREE.Mesh(boxGeo(V(-w / 2, -0.1, -d / 2), V(w / 2, 0, d / 2)), fl));
    R.add(new THREE.Mesh(boxGeo(V(-w / 2, h, -d / 2), V(w / 2, h + 0.2, d / 2), 0, true), lam("blMuC", () => ({ color: "#cfd2d6", side: THREE.DoubleSide }))));
    for (const [a, b] of [[V(-w / 2, 0, -d / 2 - 0.2), V(w / 2, h, -d / 2)], [V(-w / 2 - 0.2, 0, -d / 2), V(-w / 2, h, d / 2)], [V(w / 2, 0, -d / 2), V(w / 2 + 0.2, h, d / 2)], [V(-w / 2, 0, d / 2), V(w / 2, h, d / 2 + 0.2)]] as [THREE.Vector3, THREE.Vector3][]) R.add(new THREE.Mesh(boxGeo(a, b), wl));
    // a dark blue band along the walls, high windows, roof trusses
    R.add(new THREE.Mesh(boxGeo(V(-w / 2, 0, -d / 2 + 0.01), V(w / 2, 2.6, -d / 2 + 0.05)), dark));
    for (let i = -3; i <= 3; i++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.7, 1.8) })); win.position.set(i * 5.5, h - 3.2, -d / 2 + 0.06); R.add(win); }
    for (let k = -4; k <= 4; k++) R.add(new THREE.Mesh(boxGeo(V(-w / 2, h - 1.0, k * 5.5 - 0.15), V(w / 2, h - 0.7, k * 5.5 + 0.15)), lam("blTruss", () => ({ color: "#8a9098" }))));
    // the stand: a low black plinth with a rail round it
    R.add(new THREE.Mesh(boxGeo(V(-5, 0, -2.6), V(5, 0.45, 2.6)), lam("blPlinth", () => ({ color: "#2a2e34" }))));
    // two dark steel cradles on the plinth that the car's rounded belly rests in (its wheel clear of the plinth)
    for (const [x, top] of [[-1.8, 0.45 + 0.62 + MU_LIFT - 0.38], [1.5, 0.45 + 0.62 + MU_LIFT - 0.42]]) {
      const cr = new THREE.Mesh(boxGeo(V(x - 0.12, 0.45, -0.6), V(x + 0.12, top, 0.6)), lam("blCradle", () => ({ color: "#3a4048" }))); R.add(cr);
      const ft = new THREE.Mesh(boxGeo(V(x - 0.25, 0.45, -0.75), V(x + 0.25, 0.53, 0.75)), lam("blCradle", () => ({ color: "#3a4048" }))); R.add(ft); }
    for (const [x, z] of [[-5.6, -3.2], [5.6, -3.2], [-5.6, 3.2], [5.6, 3.2], [0, 3.2], [0, -3.2]]) R.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), lam("blRail", () => ({ color: "#b8bcc0" }))).translateX(x).translateY(0.47).translateZ(z));
    for (const [a, b] of [[V(-5.6, 0.92, -3.24), V(5.6, 0.97, -3.16)], [V(-5.6, 0.92, 3.16), V(5.6, 0.97, 3.24)], [V(-5.64, 0.92, -3.2), V(-5.56, 0.97, 3.2)], [V(5.56, 0.92, -3.2), V(5.64, 0.97, 3.2)]] as [THREE.Vector3, THREE.Vector3][]) R.add(new THREE.Mesh(boxGeo(a, b), lam("blRail", () => ({ color: "#b8bcc0" }))));
    // the placard on its post at the front of the rail (no words to read: the pill names the place)
    { const pst = new THREE.Mesh(boxGeo(V(-0.04, 0, -0.04), V(0.04, 1.0, 0.04)), dark); pst.position.set(3.2, 0, 3.6); R.add(pst);
      const pl = new THREE.Mesh(boxGeo(V(-0.4, 0, -0.03), V(0.4, 0.5, 0.03)), dark); pl.position.set(3.2, 1.0, 3.6); pl.rotation.x = -0.5; R.add(pl); }
    // (round 4 group 12) a visitors' bench off the car's bow quarter, near the lens of museum A, so the hall's floor in the
    // bottom fifth is not bare (Contact review 3, R1-31): dark wooden slats on two black steel legs
    { const B = new THREE.Group(), wood = lam("blBenchW", () => ({ color: "#6a4a32" })), stl = lam("blBenchS", () => ({ color: "#26282c" }));
      for (let k = 0; k < 4; k++) B.add(new THREE.Mesh(boxGeo(V(-1.1, 0.42, -0.24 + k * 0.125), V(1.1, 0.47, -0.15 + k * 0.125)), wood));
      for (const x of [-0.85, 0.85]) { B.add(new THREE.Mesh(boxGeo(V(x - 0.04, 0, -0.22), V(x + 0.04, 0.42, -0.16)), stl)); B.add(new THREE.Mesh(boxGeo(V(x - 0.04, 0, 0.16), V(x + 0.04, 0.42, 0.22)), stl));
        B.add(new THREE.Mesh(boxGeo(V(x - 0.04, 0.36, -0.24), V(x + 0.04, 0.42, 0.24)), stl)); B.add(new THREE.Mesh(boxGeo(V(x - 0.05, 0, -0.26), V(x + 0.05, 0.03, 0.26)), stl)); }
      B.position.set(MU_BENCH[0], 0, MU_BENCH[1]); B.rotation.y = MU_BENCH[2]; R.add(B);
      // (Contact review 4, #24 B: museum B was pulled back to hold the whole car, which left bare floor at the bottom right) a
      // second bench of the same kind near museum B's lens, angled away down the hall
      const B2 = B.clone(); B2.position.set(MU_BENCH2[0], 0, MU_BENCH2[1]); B2.rotation.y = MU_BENCH2[2]; R.add(B2); }
    // it reads as a museum: tall navy banners with a gold stripe down the walls, framed photograph panels, a second rope
    // barrier with brass posts, a few more exhibits in the hall (a propeller on a stand, an anchor)
    { const ban = lam("blBanner", () => ({ color: "#22386a", side: THREE.DoubleSide })), gold = lam("blBanG", () => ({ color: "#d8b040", side: THREE.DoubleSide }));
      for (let i = -3; i <= 3; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 7), ban); b.position.set(i * 5.5 + 2.7, h - 6.5, -d / 2 + 0.12); R.add(b);
        const gs2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 7), gold); gs2.position.set(i * 5.5 + 2.7, h - 6.5, -d / 2 + 0.13); R.add(gs2); }
      const photoT = ctex("blMuPhoto", 512, 384, (g) => { g.fillStyle = "#f2efe6"; g.fillRect(0, 0, 512, 384); g.fillStyle = "#6a6e74"; g.fillRect(30, 30, 452, 250);
        g.fillStyle = "#c8ccd0"; g.beginPath(); g.ellipse(256, 130, 170, 50, 0, 0, 7); g.fill(); g.fillStyle = "#4a4e54"; g.fillRect(226, 176, 60, 22); g.fillStyle = "#9a9ea4"; g.fillRect(30, 230, 452, 50);
        g.fillStyle = "#8a8a8a"; for (let k = 0; k < 4; k++) g.fillRect(40, 300 + k * 18, 300 - k * 40, 8); });
      for (const [x, z, ry] of [[-w / 2 + 0.25, -8, Math.PI / 2], [-w / 2 + 0.25, 0, Math.PI / 2], [-w / 2 + 0.25, 8, Math.PI / 2], [w / 2 - 0.25, -8, -Math.PI / 2], [w / 2 - 0.25, 0, -Math.PI / 2], [w / 2 - 0.25, 8, -Math.PI / 2]] as [number, number, number][]) {
        const ph = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), new THREE.MeshBasicMaterial({ map: photoT })); ph.position.set(x, 2.4, z); ph.rotation.y = ry; R.add(ph); }
      // the rope barrier in front: brass posts and a red rope between them
      const brass = lam("blBrass", () => ({ color: "#c8a040" })), rope = lam("blRedRope", () => ({ color: "#a8242a" }));
      for (let i = 0; i < 6; i++) { const x = -7 + i * 2.8; const pst = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.0, 10), brass); pst.position.set(x, 0.5, 5.4); R.add(pst);
        const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 14), brass); bs.position.set(x, 0.025, 5.4); R.add(bs);
        if (i < 5) { const c = new THREE.CatmullRomCurve3([V(x, 0.95, 5.4), V(x + 1.4, 0.72, 5.4), V(x + 2.8, 0.95, 5.4)]); R.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.03, 6), rope)); } }
      const prop = new THREE.Group(); prop.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8), dark)); const hubp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), lam("blMuProp", () => ({ color: "#5a5e64" }))); hubp.position.y = 1.7; prop.add(hubp);
      for (const a of [0, 2.09, 4.19]) { const bl = new THREE.Mesh(boxGeo(V(-0.08, 0, -0.03), V(0.08, 1.3, 0.03)), lam("blMuProp", () => ({ color: "#5a5e64" }))); bl.position.y = 1.7; bl.rotation.z = a; prop.add(bl); }
      prop.position.set(12, 0, -6); R.add(prop); }
    for (const [x, y, z] of [[-10, h - 2, -6], [10, h - 2, 6], [0, h - 2, 0]]) { const p = new THREE.PointLight("#fff4e4", 8, 40, 1.2); p.position.set(x, y, z); R.add(p); }
    R.position.set(ox, 0, 0); shadowAll(R); noInk(R); museum.add(R); }
  // ---------------- water ----------------
  const cw = seaWater(skyTex("day", false), coastGLSL, "coast", "#1f4e66", "#4e8a8a", 1.0, 1), iw = seaWater(skyTex("dawn", true, true), islandGLSL, "island", "#38506a", "#6a8890", 0.35, 0);
  cw.U.uOx.value = SET.coast[0]; iw.U.uOx.value = SET.island[0];
  const waters = { coast: { w: cw, mesh: waterDisc(coast, cw.mat, SET.coast[0], 0) }, island: { w: iw, mesh: waterDisc(island, iw.mat, SET.island[0], 0) } };
  const boat = patrolBoat(); coast.add(boat); boat.visible = false;
  const charge = looseCharge(); coast.add(charge); charge.visible = false;
  return { coast, island, street, room, museum, waters, skies, boat, charge, roomDress, engine: engineRef.g };
}
