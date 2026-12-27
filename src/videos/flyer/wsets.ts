// The Wright Flyer sets (place.ts says where): the Potomac with Langley's houseboat (1903), Keuka Lake with a slipway (1914),
// one museum hall with four dressings, the underground store (the war), and one office. Built to the background rules: sets
// carry no ink line (NOINK), ground and water are shaded per pixel in world space (no tiled bitmap), skies are closed,
// nothing floats, every lamp hangs on something.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, ctex } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { mergeFacets, pineGeo } from "../bridge/scenery";
import { SET, ROOM, DESK, BOAT, DECK_Y, FAR_Z, KITTY, SLIP, HALL, PLINTH, VAULT, lakeY } from "./place";
import { rep, skyTex } from "./cpaint";
import { roomInTex } from "./hpaint";
import { flyer, aerodrome, crateBox, wingBay } from "./planes";
import { buildProp } from "./props";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const NOISE = `float fwH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fwN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fwH(i), fwH(i + vec2(1.0, 0.0)), f.x), mix(fwH(i + vec2(0.0, 1.0)), fwH(i + vec2(1.0, 1.0)), f.x), f.y); }
float fwF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * fwN(p); p = R * p * 2.3 + 7.1; n += 0.3 * fwN(p); p = R * p * 2.3 + 3.7; n += 0.2 * fwN(p); return n; }`;
const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

const skyCyl = (G: THREE.Object3D, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex("old").clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
const sheet = (ox: number, x0: number, x1: number, z0: number, z1: number, cell: number, y: (x: number, z: number) => number, mat: THREE.Material) => {
  const nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x + ox, y(x, z), z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.layers.set(NOINK); return m; };
const pines = (G: THREE.Object3D, spots: [number, number, number, number][], key: string, col = "#34523a") => {
  const fol: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [], bark: typeof fol = [];
  spots.forEach(([x, y, z, s], i) => { const h = 13 * s, [f, t] = pineGeo(h, 2.4 * s, i + 3), m = new THREE.Matrix4().makeRotationY(i * 1.7).setPosition(x, y - 0.2, z);
    fol.push({ g: f, m, tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m }); });
  const mk = (l: typeof fol, k: string, c: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(k, () => ({ color: c, vertexColors: true, flatShading: true }))); a.castShadow = false; a.receiveShadow = true; a.layers.set(NOINK); G.add(a); };
  mk(fol, "fwPine" + key, col); mk(bark, "fwBark" + key, "#4a3c30"); };

/** water: soft swells moved in the vertex shader, their slopes shading the surface per pixel (fading out before they alias),
 *  colour mottling in world space, paler toward the far bank; broken foam rings and spray streaks round a splash point */
export const WATER = { uT: { value: 0 }, uSplash: { value: new THREE.Vector4(0, 0, -99, 0) } };
const waterMat = (key: string, deep: string, light: string, far: string) => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WATER);
    const W = `uniform float uT; uniform vec4 uSplash; varying vec3 vFwP;
vec3 fwWave(vec2 p){ float h = 0.0; vec2 d = vec2(0.0);
  vec4 A = vec4(0.06, 0.045, 0.03, 0.02), K = vec4(0.45, 0.8, 1.5, 2.6); vec2 D[4]; D[0] = normalize(vec2(1.0, 0.3)); D[1] = normalize(vec2(0.6, 1.0)); D[2] = normalize(vec2(-0.4, 1.0)); D[3] = normalize(vec2(1.0, -0.7));
  for (int i = 0; i < 4; i++) { float ph = dot(D[i], p) * K[i] + uT * (1.0 + 0.5 * float(i)); h += A[i] * sin(ph); d += A[i] * K[i] * cos(ph) * D[i]; }
  return vec3(h, d); }`;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + W).replace("#include <begin_vertex>", "#include <begin_vertex>\nvec3 wp0 = (modelMatrix * vec4(transformed, 1.0)).xyz; transformed.y += fwWave(wp0.xz).x; vFwP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + W + "\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vFwP.xz; vec3 w = fwWave(p); float fade = 1.0 - smoothstep(0.08, 0.4, length(fwidth(p)) * 0.6);
    // finer ripples (fade with the pixel footprint so they never alias into bands)
    vec2 q = p * 1.7 + vec2(uT * 0.3, uT * 0.2); float r1 = fwN(q) - 0.5, r2 = fwN(q * 2.3 + 5.0) - 0.5; float f2 = 1.0 - smoothstep(0.03, 0.15, length(fwidth(p)));
    vec3 n = normalize(vec3(-w.y - r1 * 0.25 * f2, 1.0, -w.z - r2 * 0.25 * f2));
    float lit = clamp(dot(n, normalize(vec3(-0.35, 0.8, 0.5))), 0.0, 1.0), slope = (lit - 0.86) * 5.0 * mix(0.4, 1.0, fade);
    float mott = fwF(p * 0.04);
    vec3 c = mix(${lin(deep)}, ${lin(light)}, clamp(0.45 + slope + 0.35 * (mott - 0.5), 0.0, 1.0));
    float dist = length(vFwP - cameraPosition); c = mix(c, ${lin(far)}, smoothstep(80.0, 400.0, dist) * 0.5);
    // splash: broken foam rings spreading from uSplash.xy since time uSplash.z, strength uSplash.w
    float age = uT - uSplash.z; if (age > 0.0 && age < 6.0 && uSplash.w > 0.0) { vec2 sp = p - uSplash.xy; float d = length(sp), a = atan(sp.y, sp.x);
      float ring = 0.0; for (int k = 0; k < 3; k++) { float rad = 0.6 + age * (2.2 + float(k) * 1.1) - float(k) * 1.2; float br = fwN(vec2(a * 3.0 + float(k) * 7.0, rad * 0.7)); ring += smoothstep(0.35, 0.0, abs(d - rad) - 0.15 * br) * step(0.42, br) * (1.0 - age / 6.0); }
      float pch = (1.0 - smoothstep(0.5, 2.6 + age * 0.4, d + 0.8 * (fwN(sp * 1.3) - 0.5))) * (1.0 - age / 7.0) * step(0.5, fwN(sp * 3.0 + 2.0) + 0.3);
      c = mix(c, vec3(0.92, 0.94, 0.95), clamp((ring * 0.8 + pch * 0.7) * uSplash.w, 0.0, 0.9)); }
    diffuseColor.rgb *= c; }`); };
  return m; };
/** ground shaded per pixel: grass or winter turf mottling, a pebble/sand band at the water's edge */
const groundMat = (key: string, a: string, b: string, sand: string) => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFgP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vFgP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vFgP.xz; float n = fwF(p * 0.07), n2 = fwF(p * 0.5 + 3.0);
    vec3 c = mix(${lin(a)}, ${lin(b)}, smoothstep(0.3, 0.75, n));
    c = mix(c, ${lin(sand)} * (0.9 + 0.15 * n2), 1.0 - smoothstep(0.15, 0.7, vFgP.y + 0.25 * (n2 - 0.5)));
    diffuseColor.rgb *= c * (0.93 + 0.1 * n2); }`); };
  return m; };

/** a splash crown: an uneven ring of thrown water (white, with a pale blue shadow side), scaled per frame */
export const splashCrown = () => { const g = new THREE.Group(), n = 22, white = new THREE.MeshBasicMaterial({ color: "#eef3f6", side: THREE.DoubleSide });
  // (Dec 21 quick fix: rounded domes of spray round the ring, no triangle spikes: the spikes read as ice shards)
  for (let i = 0; i < n; i++) { const am = ((i + 0.4) / n) * Math.PI * 2, h = 0.6 + rr(i) * 0.7, lean = 0.1 + rr(i + 9) * 0.25, w = 0.2 + rr(i + 3) * 0.06;
    const d = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), white); d.scale.set(w, h, 0.17); d.position.set(Math.cos(am) * (1 + lean), 0, Math.sin(am) * (1 + lean)); d.rotation.y = -am - Math.PI / 2; d.layers.set(NOINK); g.add(d); }
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.35, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#d4e2ea", side: THREE.DoubleSide })); inner.position.y = 0.15; inner.layers.set(NOINK); g.add(inner);
  g.visible = false; return g; };

/** the Aerodrome's spray (local frame: nose +z, origin under the middle of the plane at the waterline): a white wake joined to the rear of
 *  each float, a bow wave and flung sheets of water at the float's sides, a few drops. Scaled in height per frame (k). */
export const planeSpray = () => { const g = new THREE.Group(), pos: number[] = [], tri = (a: number[], b: number[], c: number[]) => pos.push(...a, ...b, ...c);
  for (const sx of [-2.4, 2.4]) { const o = Math.sign(sx);
    // the wake on the water: a long tapering V joined to the float's stern, with broken chevrons
    tri([sx - 0.7, 0.12, -0.3], [sx + 0.7, 0.12, -0.3], [sx + o * 0.9, 0.12, -13]); tri([sx - 0.5, 0.12, -1.4], [sx - 1.5, 0.12, -6.5], [sx - 0.05, 0.12, -4.5]); tri([sx + 0.5, 0.12, -1.4], [sx + 1.5, 0.12, -6.5], [sx + 0.05, 0.12, -4.5]);
    tri([sx - 0.9, 0.12, -7.5], [sx - 1.9, 0.12, -10.5], [sx - 0.3, 0.12, -9.5]); tri([sx + 0.9, 0.12, -7.5], [sx + 1.9, 0.12, -10.5], [sx + 0.3, 0.12, -9.5]);
    // flung sheets of water at the float's sides and bow (rising from the waterline, leaning out and back)
    for (let i = 0; i < 7; i++) { const z = 3.8 - i * 0.62, h = 0.8 + 0.45 * Math.sin(i * 1.7 + 1) + (i === 0 ? 0.4 : 0);
      for (const side of [-1, 1]) tri([sx + side * 0.42, 0.1, z], [sx + side * 0.42, 0.1, z - 0.7], [sx + side * (1.2 + 0.3 * (i % 3)), h, z - 0.55]); }
    // drops thrown higher
    for (let i = 0; i < 9; i++) { const z = 3.0 - i * 0.55, side = i % 2 ? 1 : -1, x = sx + side * (1.0 + (i % 4) * 0.22), y = 0.7 + (i % 3) * 0.3; tri([x - 0.1, y, z], [x + 0.1, y, z], [x, y + 0.2, z - 0.15]); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#f2f7fa", side: THREE.DoubleSide })); m.layers.set(NOINK); g.add(m); g.visible = false; return g; };

export type WaterSet = { group: THREE.Group; aero: THREE.Group; crown: THREE.Group; spray?: THREE.Group; kitty?: THREE.Group };
/** Kitty Hawk, Dec 17 1903: a spit of pale sand and dunes in the sea, the Wrights' 18 m launching rail, the Flyer on its launching
 *  truck at the rail's end (nose toward +x), the camp shed behind. Its own group, shown only for its shot. */
const buildKitty = (): THREE.Group => {
  const G = new THREE.Group(), ox = SET.river[0] + KITTY.x, kz = KITTY.z, sy = KITTY.sand, kb = new Batch();
  const dune = (x: number, z: number) => { const e = Math.max(0, 1 - Math.hypot(x / 70, (z + 6) / 44) ** 2.2);
    const d = 2.6 * Math.exp(-(((x + 26) / 16) ** 2 + ((z + 18) / 9) ** 2)) + 3.4 * Math.exp(-(((x - 34) / 20) ** 2 + ((z + 22) / 10) ** 2)) + 1.8 * Math.exp(-(((x + 62) / 18) ** 2 + ((z + 10) / 12) ** 2));
    return -0.7 + (sy + 0.7) * Math.min(1, e * 3) + d * Math.min(1, e * 2) + 0.12 * Math.sin(x * 0.9 + z * 0.4) * e; };
  const flat = (x: number, z: number) => { const k = Math.min(1, Math.max(0, (Math.hypot(x / 26, (z + 3) / 7) - 1) * 1.2)); return sy + (dune(x, z) - sy) * k; };
  const sand = groundMat("fwSandKH", "#dccb9e", "#cdb88a", "#dccb9e");
  G.add(sheet(ox, -90, 90, kz - 60, kz + 60, 1.5, (x, z) => flat(x, z - kz), sand));
  // the rail: a plank track along x with sleepers, the launching truck, the Flyer on it
  const wd = M("fwKRail", "#8a6a44"), sl = M("fwKSleeper", "#6a5034");
  for (let x = -10; x <= 24; x += 1.5) kb.add(B(ox + x - 0.1, sy, kz - 0.5, ox + x + 0.1, sy + 0.08, kz + 0.5), sl);
  kb.add(B(ox - 10, sy + 0.08, kz - 0.06, ox + 24, sy + 0.16, kz + 0.06), wd);
  kb.add(B(ox - 8.6, sy + 0.16, kz - 0.25, ox - 7.4, sy + 0.24, kz + 0.25), M("fwKTruck", "#4a3828"));
  // dune grass: small clumps of thin blades on the sand (they break up the bare ground), kept off the rail
  { const gm = M("fwKGrass", "#9a9456"); for (let i = 0; i < 160; i++) { const gx = (rr(i + 40) - 0.5) * 70, gz = -14 + rr(i + 7) * 44; if (Math.abs(gz) < 1.4) continue; const gy = flat(gx, gz) - 0.05;
      for (let k = 0; k < 4; k++) { const c = new THREE.ConeGeometry(0.035, 0.5 + 0.35 * rr(i * 4 + k), 4); c.rotateZ((rr(i + k) - 0.5) * 0.7); c.translate(ox + gx + (k - 1.5) * 0.07, gy + 0.25, kz + gz + (rr(k + i) - 0.5) * 0.1); kb.add(c, gm); } } }
  // the camp shed: boards, a gabled roof, a dark door
  { const sx = ox - 34, sz = kz + 3, h = 3.0; kb.add(B(sx - 3.2, sy, sz - 2.4, sx + 3.2, sy + h, sz + 2.4), lam("fwKShed", () => ({ map: rep(planksHD(), 2, 1), color: "#9a8a72" })));
    const rg = new THREE.BoxGeometry(7.0, 0.14, 3.2); rg.rotateX(-0.5); rg.translate(sx, sy + h + 0.75, sz - 1.2); kb.add(rg, M("fwKRoof", "#5a4c40"));
    const rg2 = new THREE.BoxGeometry(7.0, 0.14, 3.2); rg2.rotateX(0.5); rg2.translate(sx, sy + h + 0.75, sz + 1.2); kb.add(rg2, M("fwKRoof", "#5a4c40"));
    kb.add(B(sx + 3.18, sy, sz - 0.6, sx + 3.25, sy + 2.1, sz + 0.6), M("fwKDoor", "#2e2218")); }
  kb.build(G, true);
  const fl = flyer(); fl.position.set(ox - 8, sy + 0.24, kz); fl.rotation.y = Math.PI / 2; G.add(fl); G.userData.flyer = fl;
  noInk(G); fl.traverse((c) => c.layers.set(0)); G.visible = false; return G; };
/** the Potomac, December 1903: grey-blue water, the far bank's bare winter woods (dark pines and brown hills), Langley's
 *  houseboat moored mid-river with the catapult track on its roof, the Aerodrome on it facing -x (screen right) */
export function buildRiver(): WaterSet {
  const G = new THREE.Group(), ox = SET.river[0], rb = new Batch();
  skyCyl(G, "#6a8eb8", ox, 0, 1400, 700, -100);
  G.add(sheet(ox, -700, 700, -400, 700, 2.5, () => 0, waterMat("fwRiverW", "#34464e", "#7a8e96", "#8a9aa0")));
  const hillY = (x: number, z: number) => Math.max(0, (z - FAR_Z) * 0.22) * (0.8 + 0.25 * Math.sin(x * 0.012)) + 3 * Math.sin(x * 0.03) * Math.min(1, Math.max(0, (z - FAR_Z) / 20)) - 0.6;
  G.add(sheet(ox, -900, 900, FAR_Z - 10, 700, 6, hillY, groundMat("fwRiverG", "#7a6e5a", "#8a7a62", "#9a8e78")));
  pines(G, Array.from({ length: 360 }, (_, i) => { const x = (rr(i) - 0.5) * 1500, z = FAR_Z + 12 + rr(i + 3) * 300; return [ox + x, hillY(x, z), z, 0.8 + rr(i + 1) * 0.7] as [number, number, number, number]; }), "R", "#3e5444");
  // the houseboat: a dark hull, a plank cabin the length of the deck, the flat roof, the catapult's track and rails on the roof
  { const hull = M("fwHull", "#3a3230"), cab = lam("fwCabin", () => ({ map: rep(planksHD(), 3, 1), color: "#9a8a70" })), roofM = M("fwRoof", "#5a5048"), rail = M("fwTrack", "#2a2624");
    const hl = BOAT.l, hw = BOAT.w;
    rb.add(B(ox - hl / 2, -0.6, -hw / 2, ox + hl / 2, BOAT.hull, hw / 2), hull);
    for (const sx of [-1, 1]) { const g = new THREE.BoxGeometry(1.6, BOAT.hull + 0.6, hw, 1, 1, 1); g.translate(ox + sx * (hl / 2 + 0.6), BOAT.hull / 2 - 0.3, 0); const p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) if (Math.sign(p.getX(i) - ox) === sx && Math.abs(p.getX(i) - ox) > hl / 2 + 0.5 && p.getY(i) < 0) p.setX(i, ox + sx * (hl / 2 + 0.1)); g.computeVertexNormals(); rb.add(g, hull); }
    rb.add(B(ox - hl / 2 + 0.6, BOAT.hull, -hw / 2 + 0.5, ox + hl / 2 - 0.6, DECK_Y, hw / 2 - 0.5), cab);
    for (let x = -hl / 2 + 2; x < hl / 2 - 1; x += 3) { rb.add(B(ox + x - 0.45, BOAT.hull + 1.0, -hw / 2 + 0.41, ox + x + 0.45, BOAT.hull + 2.0, -hw / 2 + 0.43), M("fwBoatWin", "#3a4650"));
      rb.add(B(ox + x - 0.52, BOAT.hull + 0.93, -hw / 2 + 0.45, ox + x + 0.52, BOAT.hull + 2.07, -hw / 2 + 0.47), M("fwBoatWinF", "#e8e0cc")); }
    rb.add(B(ox - hl / 2 + 0.3, DECK_Y, -hw / 2 + 0.2, ox + hl / 2 - 0.3, DECK_Y + 0.18, hw / 2 - 0.2), roofM);
    // the catapult: two rails on a timber bed along x, raised on trestles, overhanging the boat's -x end
    for (let x = -hl / 2 - 2; x <= hl / 2 - 2; x += 2.5) rb.add(B(ox + x - 0.12, DECK_Y + 0.18, -0.7, ox + x + 0.12, DECK_Y + 0.45, 0.7), rail);
    rb.add(B(ox - hl / 2 - 3, DECK_Y + 0.45, -0.6, ox + hl / 2 - 1.5, DECK_Y + 0.55, 0.6), M("fwTrackBed", "#6a5040"));
    for (const z of [-0.4, 0.4]) rb.add(B(ox - hl / 2 - 3, DECK_Y + 0.55, z - 0.05, ox + hl / 2 - 1.5, DECK_Y + 0.62, z + 0.05), rail);
    // a rail round the roof's edge (posts and a top rail)
    for (const z of [-hw / 2 + 0.3, hw / 2 - 0.3]) { rb.add(B(ox - hl / 2 + 0.4, DECK_Y + 0.95, z - 0.03, ox + hl / 2 - 0.4, DECK_Y + 1.0, z + 0.03), M("fwBoatRail", "#e8e0cc"));
      for (let x = -hl / 2 + 0.4; x <= hl / 2 - 0.4; x += 1.5) rb.add(B(ox + x - 0.03, DECK_Y + 0.18, z - 0.03, ox + x + 0.03, DECK_Y + 0.98, z + 0.03), M("fwBoatRail", "#e8e0cc")); } }
  rb.build(G, true);
  const aero = aerodrome(false); G.add(aero); aero.position.set(ox, 0, 0);
  const crown = splashCrown(); G.add(crown);
  const kitty = buildKitty(); G.add(kitty);
  noInk(G); aero.traverse((c) => c.layers.set(0)); (kitty.userData.flyer as THREE.Group).traverse((c) => c.layers.set(0)); return { group: G, aero, crown, kitty };
}
/** Keuka Lake, June 1914: blue water, green hills round it, a plank slipway from the grassy shore, the rebuilt Aerodrome */
export function buildLake(): WaterSet {
  const G = new THREE.Group(), ox = SET.lake[0], rb = new Batch();
  skyCyl(G, "#6a8eb8", ox, 0, 1400, 700, -100);
  G.add(sheet(ox, -700, 700, -6, 900, 2.5, () => 0, waterMat("fwLakeW", "#244a62", "#6a98b0", "#86a8bc")));
  // the near shore and the hills round the lake (the far hills beyond z 420)
  const far = (x: number, z: number) => Math.max(0, z - 420) * 0.3 * (0.7 + 0.3 * Math.sin(x * 0.01 + 1)) - 2;
  G.add(sheet(ox, -700, 700, -300, 8, 1.5, (x, z) => lakeY(x, z), groundMat("fwShore", "#5e8a46", "#6e9a52", "#a89a7a")));
  G.add(sheet(ox, -900, 900, 410, 900, 8, far, groundMat("fwLakeHill", "#4e7a40", "#6a8e4e", "#8a8a6a")));
  pines(G, Array.from({ length: 260 }, (_, i) => { const x = (rr(i) - 0.5) * 1500, z = 440 + rr(i + 3) * 300; return [ox + x, far(x, z), z, 0.9 + rr(i + 1) * 0.7] as [number, number, number, number]; }), "L", "#3a6a3e");
  pines(G, Array.from({ length: 50 }, (_, i) => { const x = (rr(i + 50) - 0.5) * 300, z = -40 - rr(i + 9) * 120; return [ox + x, lakeY(x, z), z, 0.8 + rr(i + 2) * 0.5] as [number, number, number, number]; }).filter(([x]) => Math.abs(x - ox) > 25), "L2", "#3a6a3e");
  // the slipway: a plank ramp on posts from the shore into the water
  { const pl = lam("fwSlip", () => ({ map: rep(planksHD(), 1, 4), color: "#a89070" })), post = M("fwSlipPost", "#5a4a3a");
    for (let z = SLIP.z0; z < SLIP.z1; z += 0.5) { const y = Math.max(lakeY(0, z), -0.1) + 0.25; rb.add(B(ox - SLIP.w / 2, y - 0.08, z, ox + SLIP.w / 2, y, z + 0.5), pl); }
    for (let z = -2; z <= SLIP.z1; z += 2) for (const sx of [-1, 1]) rb.add(B(ox + sx * (SLIP.w / 2 - 0.1) - 0.1, -1.5, z - 0.1, ox + sx * (SLIP.w / 2 - 0.1) + 0.1, 0.22, z + 0.1), post); }
  // the shed on the shore behind (a plain hangar of boards with a wide open front)
  { const wall = lam("fwShed", () => ({ map: rep(planksHD(), 2, 1), color: "#b8a080" }));
    const sx = 26, sz = -26, y0 = lakeY(sx, sz); rb.add(B(ox + sx - 7, y0 - 0.5, sz - 5, ox + sx + 7, y0 + 5, sz + 5), wall);
    rb.add(B(ox + sx - 5.5, y0, sz + 5, ox + sx + 5.5, y0 + 4.2, sz + 5.05), M("fwShedIn", "#4a3a2a"));
    const r = new THREE.BoxGeometry(15, 0.2, 11); r.translate(ox + sx, y0 + 5.2, sz); rb.add(r, M("fwShedRoof", "#5a5048")); }
  rb.build(G, true);
  const aero = aerodrome(true); G.add(aero); const crown = splashCrown(); G.add(crown); const spray = planeSpray(); G.add(spray);
  noInk(G); aero.traverse((c) => c.layers.set(0)); spray.traverse((c) => c.layers.set(NOINK)); return { group: G, aero, crown, spray };
}

export type HallKind = "smith" | "london" | "wash" | "today";
export type HallSet = { group: THREE.Group; shells: Record<HallKind, THREE.Group>; aero: THREE.Group; flyer: THREE.Group; drape: THREE.Group; label: THREE.Group; flag: THREE.Group; crate: THREE.Group; bunting: THREE.Group; panel: THREE.Group; londonEdge: THREE.Group };
/** a tall window: a painted pane (pale sky at the top, darker below, a glare streak) with white sash bars and a frame */
const winTex = () => ctex("fwHallWin", 256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#e8f0f6"); gr.addColorStop(1, "#9ab0c0"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(110, 0); g.lineTo(30, 512); g.lineTo(0, 512); g.fill();
  g.fillStyle = "#f2eee4"; for (const x of [0, 124, 248]) g.fillRect(x - 4, 0, 12, 512); for (const y of [0, 128, 256, 384, 504]) g.fillRect(0, y, 256, 10); });
/** a floor of big polished stone slabs: soft grey-beige, faint joints, a little mottling */
const floorTex = (key: string, a: string, b: string) => ctex("fwFloor" + key, 512, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 200; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"; g.beginPath(); g.ellipse((k * 97) % 512, (k * 61) % 512, 20 + (k % 30), 10 + (k % 12), k, 0, 7); g.fill(); }
  g.fillStyle = b; g.fillRect(0, 0, 512, 3); g.fillRect(0, 0, 3, 512); g.fillRect(0, 256, 512, 2); g.fillRect(256, 0, 2, 512); });
const brickTex = () => ctex("fwBrick", 512, 512, (g) => { g.fillStyle = "#c8b8a0"; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) { const x = c * 64 - (r % 2) * 32, y = r * 32; g.fillStyle = ["#9a4e3a", "#a85a42", "#8e4634", "#a2523e"][(r * 7 + c * 3) % 4]; g.fillRect(x + 2, y + 2, 60, 28); } });
export const labelTex = () => ctex("fwLabelBoard2", 1024, 640, (g) => { g.fillStyle = "#1e1a16"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#c8a24a"; g.lineWidth = 14; g.strokeRect(20, 20, 984, 600);
  // the placard's words, 3 lines of big capitals (about 100 px type on the page): what the museum wrote under the Aerodrome
  g.fillStyle = "#f2e6b8"; g.textAlign = "center"; g.textBaseline = "middle"; const lines = ["FIRST", "MAN-CARRYING", "AEROPLANE"];
  lines.forEach((t, i) => { let px = 150; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; while (g.measureText(t).width > 900 && px > 60) { px -= 4; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; } g.fillText(t, 512, 130 + i * 190); });
  });
/** the same placard struck through with a red cross (the 1942 retraction) */
export const labelTexX = () => ctex("fwLabelBoardX", 1024, 640, (g) => { g.fillStyle = "#1e1a16"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#c8a24a"; g.lineWidth = 14; g.strokeRect(20, 20, 984, 600);
  // the placard's words, 3 lines of big capitals (about 100 px type on the page): what the museum wrote under the Aerodrome
  g.fillStyle = "#f2e6b8"; g.textAlign = "center"; g.textBaseline = "middle"; const lines = ["FIRST", "MAN-CARRYING", "AEROPLANE"];
  lines.forEach((t, i) => { let px = 150; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; while (g.measureText(t).width > 900 && px > 60) { px -= 4; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; } g.fillText(t, 512, 130 + i * 190); });
    // struck off: a big red cross over the words (the museum took the claim back)
  g.strokeStyle = "rgba(208,42,36,0.92)"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 60); g.lineTo(954, 580); g.moveTo(954, 60); g.lineTo(70, 580); g.stroke(); });

/** the Union Jack (a plain version: blue field, white and red diagonals, white and red cross) */
const jackTex = () => ctex("fwJack", 512, 256, (g) => { g.fillStyle = "#1c2f78"; g.fillRect(0, 0, 512, 256);
  g.lineCap = "butt"; g.strokeStyle = "#f4f0e8"; g.lineWidth = 56; for (const [a, b, c, d] of [[0, 0, 512, 256], [512, 0, 0, 256]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  g.strokeStyle = "#c8202e"; g.lineWidth = 22; for (const [a, b, c, d] of [[0, 0, 512, 256], [512, 0, 0, 256]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  g.fillStyle = "#f4f0e8"; g.fillRect(0, 128 - 48, 512, 96); g.fillRect(256 - 48, 0, 96, 256); g.fillStyle = "#c8202e"; g.fillRect(0, 128 - 28, 512, 56); g.fillRect(256 - 28, 0, 56, 256); });
/** Big Ben through a tall arched window: pale sky, the clock tower with its lit clock face and a gold spire, river-side houses below */
const benTex = () => ctex("fwBigBen", 320, 640, (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#9ec0e0"); gr.addColorStop(1, "#f0e6c8"); g.fillStyle = gr; g.fillRect(0, 0, 320, 640);
  g.fillStyle = "#e8e2d4"; g.beginPath(); g.ellipse(70, 120, 50, 18, 0, 0, 7); g.ellipse(250, 200, 40, 14, 0, 0, 7); g.fill();
  g.fillStyle = "#a89870"; g.fillRect(118, 190, 84, 450); g.fillStyle = "#8c7c58"; for (const y of [300, 400, 500, 590]) g.fillRect(118, y, 84, 8); g.fillRect(118, 190, 8, 450);
  g.fillStyle = "#a89870"; g.fillRect(108, 150, 104, 50); g.fillStyle = "#c8a24a"; g.beginPath(); g.moveTo(108, 150); g.lineTo(160, 40); g.lineTo(212, 150); g.fill(); g.fillRect(156, 10, 8, 36);
  g.fillStyle = "#f6f0d0"; g.strokeStyle = "#2a2a2a"; g.lineWidth = 6; g.beginPath(); g.arc(160, 250, 34, 0, 7); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(160, 250); g.lineTo(160, 226); g.moveTo(160, 250); g.lineTo(178, 258); g.stroke();
  g.fillStyle = "#7a6a58"; g.fillRect(0, 520, 320, 120); g.fillStyle = "#5a4a3c"; for (let x = 10; x < 320; x += 46) g.fillRect(x, 500 - ((x * 7) % 30), 30, 140);
  g.strokeStyle = "#3a2a1e"; g.lineWidth = 22; g.strokeRect(0, 0, 320, 640); });
const signTex = () => ctex("fwSciSign", 1536, 275, (g) => { g.fillStyle = "#14382c"; g.fillRect(0, 0, 1536, 275); g.strokeStyle = "#c8a24a"; g.lineWidth = 12; g.strokeRect(12, 12, 1512, 251);
  g.fillStyle = "#f2e6b8"; g.textAlign = "center"; g.textBaseline = "middle"; const t = "SCIENCE MUSEUM  LONDON"; let px = 200; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`;
  while (g.measureText(t).width > 1420 && px > 60) { px -= 4; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; } g.fillText(t, 768, 142); });
/** plank boards for the crates: horizontal boards with joints and nail dots */
const plankTex = () => ctex("fwCrateOT", 256, 256, (g) => { g.fillStyle = "#b8905a"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 43) { g.fillStyle = "#6a4a2a"; g.fillRect(0, y, 256, 4); g.fillStyle = "rgba(80,56,30,0.25)"; for (let k = 0; k < 5; k++) g.fillRect((k * 71 + y * 3) % 256, y + 8 + k * 6, 60, 2); g.fillStyle = "#4a3420"; g.fillRect(8, y + 18, 5, 5); g.fillRect(243, y + 18, 5, 5); } });
const panelTex = () => ctex("fwPanelToday", 768, 512, (g) => { g.fillStyle = "#26324a"; g.fillRect(0, 0, 768, 512); g.fillStyle = "#e8e4da"; g.fillRect(40, 60, 440, 36);
  for (let i = 0; i < 7; i++) g.fillRect(40, 140 + i * 40, i === 6 ? 260 : 420, 12); g.fillStyle = "#8aa0b8"; g.fillRect(520, 60, 200, 300); g.fillStyle = "#e8e4da"; g.fillRect(560, 160, 120, 10); g.fillRect(540, 190, 160, 10); });

export function buildHall(): HallSet {
  const G = new THREE.Group(), ox = SET.hall[0], W = HALL.w, z0 = HALL.z0, z1 = HALL.z1, h = HALL.h;
  const mkShell = (kind: HallKind, wall: THREE.Material, wain: THREE.Material, floor: THREE.Material, pil: THREE.Material, ceil: string) => { const S = new THREE.Group(), b = new Batch();
    b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floor);
    b.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.2, z1), 0, true), new THREE.MeshBasicMaterial({ color: ceil }));
    b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.2), wall); b.add(B(ox - W / 2, 0, z0 - 0.2, ox + W / 2, h, z0), wall);
    for (const sx of [-1, 1]) b.add(B(ox + sx * W / 2, 0, z0, ox + sx * (W / 2 + 0.2), h, z1), wall);
    // a wainscot band all round, pilasters every 5 m, a cornice
    b.add(B(ox - W / 2, 0, z1 - 0.06, ox + W / 2, 1.2, z1), wain); b.add(B(ox - W / 2, 0, z0, ox + W / 2, 1.2, z0 + 0.06), wain);
    for (const sx of [-1, 1]) { b.add(B(ox + sx * (W / 2 - 0.06), 0, z0, ox + sx * W / 2, 1.2, z1), wain);
      for (let z = z0 + 2.5; z < z1; z += 5) b.add(B(ox + sx * (W / 2 - 0.5), 0, z - 0.45, ox + sx * W / 2, h, z + 0.45), pil); }
    for (let x = -W / 2 + 2.5; x < W / 2; x += 5) b.add(B(ox + x - 0.45, 0, z1 - 0.5, ox + x + 0.45, h, z1), pil);
    b.add(B(ox - W / 2, h - 0.6, z1 - 0.3, ox + W / 2, h, z1), pil); for (const sx of [-1, 1]) b.add(B(ox + sx * (W / 2 - 0.3), h - 0.6, z0, ox + sx * W / 2, h, z1), pil);
    // tall windows high on the side walls between the pilasters (glass is a painted pane, never black)
    const win = lam("fwHallWinM", () => ({ map: winTex(), emissive: new THREE.Color("#5a6670") }));
    for (const sx of [-1, 1]) for (let z = z0 + 5; z < z1 - 1; z += 5) { const g = new THREE.PlaneGeometry(2.4, 4.6); g.rotateY(-sx * Math.PI / 2); g.translate(ox + sx * (W / 2 - 0.02), 6.4, z); b.add(g, win);
      b.add(B(ox + sx * (W / 2 - 0.08), 3.95, z - 1.35, ox + sx * W / 2, 4.1, z + 1.35), pil); }
    b.build(S, true); S.userData.kind = kind; G.add(S); return S; };
  const plaster = (k: string, c: string) => M("fwHallW" + k, c);
  const shells: Record<HallKind, THREE.Group> = {
    smith: mkShell("smith", plaster("S", "#d6c8a8"), M("fwWainS", "#6a4a30"), lam("fwFloorS", () => ({ map: rep(floorTex("S", "#c8bca4", "#a89c86"), 8, 10) })), M("fwPilS", "#e4d8bc"), "#cfc4ae"),
    london: mkShell("london", plaster("L", "#e4e0cc"), M("fwWainL", "#2c4a3a"), lam("fwFloorL", () => ({ map: rep(floorTex("L", "#b8b0a2", "#958c80"), 8, 10) })), M("fwPilL", "#f0ece2"), "#dcd6ca"),
    wash: mkShell("wash", lam("fwBrickM", () => ({ map: rep(brickTex(), 10, 5), color: "#ffffff" })), M("fwWainW", "#4a3a30"), lam("fwFloorW", () => ({ map: rep(floorTex("W", "#c4b49a", "#a0907a"), 8, 10) })), M("fwPilW", "#d8cfbe"), "#cfc6b4"),
    // today: the same brick hall as Washington's 1948 (Dec 21 fix: the Flyer is in Washington, never the white London hall), without the flag and bunting
    today: mkShell("today", lam("fwBrickM", () => ({ map: rep(brickTex(), 10, 5), color: "#ffffff" })), M("fwWainW", "#4a3a30"), lam("fwFloorW", () => ({ map: rep(floorTex("W", "#c4b49a", "#a0907a"), 8, 10) })), M("fwPilW", "#d8cfbe"), "#cfc6b4"),
  };
  const londonEdge = new THREE.Group();
  // London's hall: Union Jacks between the pilasters of the back wall, Big Ben through a tall window, a SCIENCE MUSEUM LONDON sign
  // across the pilasters above them (it must read as London and not as Washington's brick hall)
  { const ld = new THREE.Group(), edge = londonEdge, zb = z1 - 0.04; const emis = new THREE.Color("#3a3830");
    const wall = (mat: THREE.Material, w: number, hh: number, cx: number, cy: number, z = zb) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mat); m.position.set(ox + cx, cy, z); m.rotation.y = Math.PI; ld.add(m); return m; };
    const jack = lam("fwJackM", () => ({ map: jackTex(), emissive: emis })), ben = lam("fwBenM", () => ({ map: benTex(), emissive: emis })), sign = lam("fwSciSignM", () => ({ map: signTex(), emissive: emis }));
    const pb = new Batch(), brass = M("fwBrassL", "#c8a24a");
    // the outer flag (x 7) and the Big Ben window (x -8) sit in londonEdge: hidden in the crate shot, where the frame edges would cut them
    const eb = new Batch();
    for (const cx of [-3, 2]) { const m = wall(jack, 3.2, 1.6, cx, 3.9); (cx === 2 ? eb : pb).add(B(ox + cx - 1.7, 4.78, zb - 0.1, ox + cx + 1.7, 4.86, zb - 0.02), brass); if (cx === 2) { ld.remove(m); edge.add(m); } } // (quick fix: the flag at x 2 joins the edge group, hidden in the high view that would cut it)
    { const m = wall(jack, 3.2, 1.6, 7, 3.9); ld.remove(m); edge.add(m); eb.add(B(ox + 7 - 1.7, 4.78, zb - 0.1, ox + 7 + 1.7, 4.86, zb - 0.02), brass); }
    { const m = wall(ben, 3.0, 5.6, -8, 4.3); ld.remove(m); edge.add(m); eb.add(B(ox - 8 - 1.6, 1.4, zb - 0.1, ox - 8 + 1.6, 1.52, zb - 0.02), brass); eb.add(B(ox - 8 - 1.6, 7.0, zb - 0.1, ox - 8 + 1.6, 7.12, zb - 0.02), brass); }
    eb.build(edge, true);
    // the sign: a slab across the pilasters, 6.6 m x 1.2 m
    const slab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.3, 0.14), M("fwSignE", "#14382c")); slab.position.set(ox - 1.5, 7.7, z1 - 0.58); ld.add(slab);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.1), sign); face.position.set(ox - 1.5, 7.7, z1 - 0.665); face.rotation.y = Math.PI; ld.add(face);
    pb.build(ld, true); shells.london.add(ld); shells.london.add(edge); }
  // the plinth: a low platform with a dark edge and a felt top, a brass rail on posts round it
  const pb = new Batch(), P = PLINTH;
  pb.add(B(ox + P.x - P.w / 2, 0, P.z - P.d / 2, ox + P.x + P.w / 2, P.h - 0.05, P.z + P.d / 2), M("fwPlinth", "#2e2a28"));
  pb.add(B(ox + P.x - P.w / 2 + 0.1, P.h - 0.05, P.z - P.d / 2 + 0.1, ox + P.x + P.w / 2 - 0.1, P.h, P.z + P.d / 2 - 0.1), M("fwFelt", "#5a524a"));
  { const brass = M("fwBrass", "#c8a24a"), m = 0.9, x0 = P.x - P.w / 2 - m, x1 = P.x + P.w / 2 + m, za = P.z - P.d / 2 - m, zb = P.z + P.d / 2 + m;
    for (const [a, c] of [[[x0, za], [x1, za]], [[x0, zb], [x1, zb]], [[x0, za], [x0, zb]], [[x1, za], [x1, zb]]] as [[number, number], [number, number]][]) {
      const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.round(L / 2.2);
      for (let i = 0; i <= n; i++) { const x = a[0] + ((c[0] - a[0]) * i) / n, z = a[1] + ((c[1] - a[1]) * i) / n; pb.add(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8).translate(ox + x, 0.45, z), brass); pb.add(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 12).translate(ox + x, 0.025, z), brass); }
      const g = new THREE.CylinderGeometry(0.025, 0.025, L, 8); g.rotateZ(Math.PI / 2); g.rotateY(-Math.atan2(c[1] - a[1], c[0] - a[0])); g.translate(ox + (a[0] + c[0]) / 2, 0.88, (a[1] + c[1]) / 2); pb.add(g, brass); } }
  pb.build(G, true);
  // the two machines on the plinth (one shown per dressing)
  const aero = aerodrome(false); aero.position.set(ox + P.x, P.h + 0.25, P.z); aero.rotation.y = -Math.PI / 2 - 0.75; aero.scale.setScalar(0.8); G.add(aero);
  { const tb = new Batch(), t = M("fwTrestle", "#4a3a2e"); for (const z of [-1.2, 1.6]) tb.add(B(-0.5, -P.h - 0.25 + P.h, z - 0.15, 0.5, 0.15, z + 0.15), t); tb.build(aero, true); }
  const fl = flyer(); fl.position.set(ox + P.x, P.h, P.z); fl.rotation.y = -Math.PI / 2 - 0.8; G.add(fl);
  // the unveiling's dust sheet still hanging off the near wing (shown by St3.sheet)
  const drape = buildProp("drape"); drape.visible = false; fl.add(drape);
  // the label board on a stand at the plinth's front corner (lettering drawn as lines: the caption says the words)
  const label = new THREE.Group(); { const b = new Batch(), st = M("fwStand", "#2a2420");
    // a big placard on two posts with feet (board 2.0 x 1.25 m, its middle 2.5 m up)
    for (const sx of [-0.8, 0.8]) { b.add(B(sx - 0.05, 0, -0.05, sx + 0.05, 2.0, 0.05), st); b.add(B(sx - 0.35, 0, -0.3, sx + 0.35, 0.05, 0.3), st); } b.build(label, true);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.25, 0.06), [M("fwBoardE", "#3a2a1e"), M("fwBoardE", "#3a2a1e"), M("fwBoardE", "#3a2a1e"), M("fwBoardE", "#3a2a1e"), M("fwBoardE", "#3a2a1e"), lam("fwBoardF2", () => ({ map: labelTex(), emissive: new THREE.Color("#2a2418") }))]);
    bd.rotation.x = 0.1; bd.position.set(0, 2.45, 0); label.add(bd); }
  label.position.set(ox + P.x - 3.5, 0, P.z - P.d / 2 - 1.6); G.add(label);
  // the 1948 flag on its pole, bunting along the plinth front
  const flag = new THREE.Group(); { const b = new Batch(); b.add(new THREE.CylinderGeometry(0.04, 0.04, 4.2, 8).translate(0, 2.1, 0), M("fwFlagP", "#c8a040")); b.add(new THREE.CylinderGeometry(0.3, 0.35, 0.12, 12).translate(0, 0.06, 0), M("fwFlagB", "#3a2a1e")); b.build(flag, true);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.15, 12, 1), lam("fwFlag", () => ({ map: usFlag(), side: THREE.DoubleSide })));
    const p = f.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.08 * Math.sin((p.getX(i) + 0.9) * 3.2)); f.geometry.computeVertexNormals();
    f.position.set(-0.94, 3.55, 0); f.rotation.y = Math.PI; f.scale.x = -1; flag.add(f); }
  flag.position.set(ox + P.x + P.w / 2 + 2.2, 0, P.z + 1.5); G.add(flag);
  const bunting = new THREE.Group(); { const b = new Batch(); const cols = ["#b22234", "#f2eee4", "#2e3a6e"]; for (let i = 0; i < 3; i++) b.add(B(ox + P.x - P.w / 2, P.h - 0.12 - i * 0.11, P.z - P.d / 2 - 0.02 - 0.001 * i, ox + P.x + P.w / 2, P.h - 0.01 - i * 0.11, P.z - P.d / 2 - 0.01), M("fwBunt" + i, cols[i])); b.build(bunting, true); } G.add(bunting);
  // an opened shipping crate (London, 1928): an open plank box on the floor in front of the plinth, straw inside, a bay of the Flyer's wings
  // standing out of it, a propeller leaning on it, the lid propped against its end. Origin at the crate's middle on the floor (x -1.5, z RAIL-0.85)
  const crate = new THREE.Group(); { const cb = new Batch(), pl = lam("fwCrateOM", () => ({ map: plankTex(), color: "#ffffff" })), dk = M("fwCrateOB", "#7a5a36"), L = 3.6, D = 2.4, H = 1.1, t = 0.1;
    cb.add(B(-L / 2, 0, -D / 2, L / 2, 0.12, D / 2), pl); cb.add(B(-L / 2, 0, -D / 2, L / 2, H, -D / 2 + t), pl); cb.add(B(-L / 2, 0, D / 2 - t, L / 2, H, D / 2), pl); cb.add(B(-L / 2, 0, -D / 2, -L / 2 + t, H, D / 2), pl); cb.add(B(L / 2 - t, 0, -D / 2, L / 2, H, D / 2), pl);
    for (const x of [-L / 2 + 0.25, 0, L / 2 - 0.25]) { cb.add(B(x - 0.07, 0, -D / 2 - 0.02, x + 0.07, H, -D / 2 + 0.01), dk); cb.add(B(x - 0.07, 0, D / 2 - 0.01, x + 0.07, H, D / 2 + 0.02), dk); }
    cb.add(B(-L / 2 + t, 0.12, -D / 2 + t, L / 2 - t, 0.5, D / 2 - t), M("fwStraw", "#d8c070"));
    // the lid lying on the floor beside the crate, a crowbar across it
    // the lid lying on the floor in front of the crate (askew), a crowbar across it
    { const lid = new THREE.Group(), lb = new Batch(); lb.add(B(-1.1, 0, -0.65, 1.1, 0.1, 0.65), pl); lb.add(B(-0.75, 0.1, -0.65, -0.62, 0.17, 0.65), dk); lb.add(B(0.62, 0.1, -0.65, 0.75, 0.17, 0.65), dk); { const bar = M("fwBarM", "#b4bac2"), rd = new THREE.CylinderGeometry(0.035, 0.035, 1.4, 12); rd.rotateZ(Math.PI / 2); rd.translate(0.1, 0.23, 0.0); lb.add(rd, bar);
      const hk = new THREE.CylinderGeometry(0.035, 0.035, 0.32, 12); hk.rotateZ(Math.PI / 2 - 0.9); hk.translate(0.86, 0.34, 0.0); lb.add(hk, bar);
      const tip = new THREE.BoxGeometry(0.1, 0.05, 0.09); tip.translate(-0.62, 0.23, 0); lb.add(tip, M("fwBarT", "#e6eaee")); } lb.build(lid, true); lid.position.set(0.3, 0, -D / 2 - 4.4); lid.rotation.y = 0.25; cb.build(crate, true); crate.add(lid); lid.traverse((c) => c.layers.set(0)); }
    crate.traverse((c) => c.layers.set(0));
    const wb = wingBay(); wb.position.set(0.25, 0.35, 0.75); wb.rotation.set(-0.75, 0.0, 0.1); crate.add(wb); wb.traverse((c) => c.layers.set(0));
  }
  crate.position.set(ox - 1.5, 0, PLINTH.z - PLINTH.d / 2 - 0.9 - 0.85); G.add(crate);
  // today's information panel on a slanted lectern
  const panel = new THREE.Group(); { const b = new Batch(); b.add(B(-0.5, 0, -0.15, 0.5, 0.95, 0.15), M("fwLect", "#5a5e66")); b.build(panel, true);
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), lam("fwPanelT", () => ({ map: panelTex(), emissive: new THREE.Color("#141820") }))); pm.rotation.set(-Math.PI / 2 + 0.6, Math.PI, 0); pm.position.set(0, 1.05, 0); panel.add(pm); }
  panel.position.set(ox + P.x - 5.5, 0, P.z - P.d / 2 - 1.6); G.add(panel);
  const lamp = new THREE.PointLight("#fff0d8", 3, 40, 1.2); lamp.position.set(ox, 8, -4); G.add(lamp);
  noInk(G); aero.traverse((c) => c.layers.set(0)); fl.traverse((c) => c.layers.set(0));
  return { group: G, shells, aero, flyer: fl, drape, label, flag, crate, bunting, panel, londonEdge };
}


/** two paintings for the store's gilt frames: a landscape (sky, hills, a tree) and a dark oval portrait */
const paintLand = () => ctex("fwPaintL", 256, 320, (g) => { const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#8ab0d0"); gr.addColorStop(0.5, "#e8d8a8"); gr.addColorStop(0.5, "#6a8a4a"); gr.addColorStop(1, "#3e5a30"); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#4a6a3e"; g.beginPath(); g.moveTo(0, 170); g.quadraticCurveTo(80, 110, 160, 160); g.quadraticCurveTo(210, 130, 256, 170); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  g.fillStyle = "#5a3a22"; g.fillRect(176, 120, 12, 80); g.fillStyle = "#2e5a2a"; g.beginPath(); g.arc(182, 108, 38, 0, 7); g.fill(); g.fillStyle = "#f4f0e0"; g.beginPath(); g.ellipse(70, 60, 34, 12, 0, 0, 7); g.fill(); });
const paintFace = () => ctex("fwPaintF", 256, 320, (g) => { g.fillStyle = "#3a2a1e"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#2a2018"; g.beginPath(); g.ellipse(128, 160, 108, 140, 0, 0, 7); g.fill();
  g.fillStyle = "#1e1c22"; g.beginPath(); g.moveTo(40, 320); g.quadraticCurveTo(50, 230, 128, 222); g.quadraticCurveTo(206, 230, 216, 320); g.fill(); g.fillStyle = "#e8c8a0"; g.beginPath(); g.ellipse(128, 140, 46, 56, 0, 0, 7); g.fill();
  g.fillStyle = "#4a3a2a"; g.beginPath(); g.ellipse(128, 100, 50, 26, 0, Math.PI, 0); g.fill(); g.fillStyle = "#2a1e16"; for (const sx of [-1, 1]) { g.beginPath(); g.arc(128 + sx * 18, 140, 5, 0, 7); g.fill(); } g.fillRect(114, 174, 28, 4); });
/** a stencil on a crate: big black capitals on the plank colour */
const stencilTex = (lines: string[], key: string) => ctex("fwStencil" + key, 512, 128, (g) => { g.clearRect(0, 0, 512, 128); g.fillStyle = "#16120e"; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((t, i) => { g.font = `900 100px Impact, "Arial Black", sans-serif`; let px = 100; while (g.measureText(t).width > 480 && px > 30) { px -= 4; g.font = `900 ${px}px Impact, "Arial Black", sans-serif`; } g.fillText(t, 256, (128 / (lines.length + 1)) * (i + 1)); }); });
/** a gilt-framed painting standing on the floor leaning back a little (origin: the foot's middle; faces -z) */
const framedArt = (w: number, h: number, which: 0 | 1) => { const G = new THREE.Group(), fb = new Batch(), gilt = M("fwGiltV", "#d4a838"), dk = M("fwGiltVD", "#8a6a20"), t = 0.11;
  fb.add(B(-w / 2, 0, -0.04, w / 2, t, 0.02), gilt); fb.add(B(-w / 2, h - t, -0.04, w / 2, h, 0.02), gilt); fb.add(B(-w / 2, 0, -0.04, -w / 2 + t, h, 0.02), gilt); fb.add(B(w / 2 - t, 0, -0.04, w / 2, h, 0.02), gilt);
  fb.add(B(-w / 2 + t, t, -0.01, w / 2 - t, t + 0.03, 0.0), dk); fb.add(B(-w / 2 + t, h - t - 0.03, -0.01, w / 2 - t, h - t, 0.0), dk); fb.build(G, true);
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(w - 2 * t, h - 2 * t), lam(which ? "fwPaintFM" : "fwPaintLM", () => ({ map: which ? paintFace() : paintLand(), emissive: new THREE.Color("#2a2418"), emissiveMap: which ? paintFace() : paintLand() })));
  pm.rotation.y = Math.PI; pm.position.set(0, h / 2, -0.03); G.add(pm); G.rotation.x = 0.1; return G; };
/** a robed marble statue on a plinth: a flared robe, shoulders, a head with a plain face, one arm raised with a torch (about 2.3 m) */
const statue = () => { const G = new THREE.Group(), sb = new Batch(), mar = M("fwMarble", "#dcd6c8"), dim = M("fwMarbleD", "#b8b2a4");
  sb.add(B(-0.5, 0, -0.5, 0.5, 0.9, 0.5), dim); sb.add(B(-0.56, 0.9, -0.56, 0.56, 1.0, 0.56), mar);
  const robe = new THREE.LatheGeometry([new THREE.Vector2(0.4, 0), new THREE.Vector2(0.36, 0.3), new THREE.Vector2(0.28, 0.7), new THREE.Vector2(0.2, 1.0), new THREE.Vector2(0.22, 1.2), new THREE.Vector2(0.14, 1.32), new THREE.Vector2(0.05, 1.36)], 18); robe.translate(0, 1.0, 0); sb.add(robe, mar);
  sb.add(new THREE.SphereGeometry(0.15, 14, 10).translate(0, 2.48, 0), mar);
  const arm = new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8); arm.rotateZ(0.5); arm.translate(-0.28, 2.22, 0); sb.add(arm, mar);
  const torch = new THREE.CylinderGeometry(0.03, 0.04, 0.32, 8); torch.translate(-0.4, 2.62, 0); sb.add(torch, dim); sb.add(new THREE.ConeGeometry(0.07, 0.16, 8).translate(-0.4, 2.86, 0), M("fwTorchF", "#e8b040"));
  sb.add(B(0.2, 2.0, -0.1, 0.38, 2.2, 0.1), mar); sb.build(G, true); return G; };
/** a crown on a red velvet cushion on a pedestal (the royal regalia's stand) */
const crownStand = (ped = true) => { const G = new THREE.Group(), cb = new Batch(), au = M("fwCrownAu", "#e8b830"), red = M("fwVelvet", "#8a1e2a"), wd = M("fwPedestal", "#4a3626"), jw = [M("fwJewR", "#d0202a"), M("fwJewB", "#2a4ad0"), M("fwJewG", "#20a050")];
  if (ped) { cb.add(B(-0.34, 0, -0.34, 0.34, 0.85, 0.34), wd); cb.add(B(-0.4, 0.85, -0.4, 0.4, 0.92, 0.4), M("fwPedTop", "#d8c490")); }
  cb.add(new THREE.CylinderGeometry(0.26, 0.3, 0.08, 18).translate(0, 0.96, 0), red);
  cb.add(new THREE.CylinderGeometry(0.2, 0.22, 0.17, 18, 1, true).translate(0, 1.09, 0), au); cb.add(new THREE.SphereGeometry(0.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.16, 0), red);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, c = new THREE.ConeGeometry(0.04, 0.14, 6); c.translate(Math.cos(a) * 0.205, 1.24, Math.sin(a) * 0.205); cb.add(c, au); cb.add(new THREE.SphereGeometry(0.022, 8, 6).translate(Math.cos(a) * 0.205, 1.32, Math.sin(a) * 0.205), jw[k % 3]); }
  for (const a of [0, Math.PI / 2]) { const arch = new THREE.TorusGeometry(0.2, 0.018, 6, 16, Math.PI); arch.rotateY(a); arch.translate(0, 1.17, 0); cb.add(arch, au); }
  cb.add(new THREE.SphereGeometry(0.04, 10, 8).translate(0, 1.38, 0), au); cb.build(G, true); return G; };

export type VaultSet = { group: THREE.Group; flyerCrate: THREE.Group };
/** the underground store: a tunnel cut in pale limestone (rounded bosses, no ruled lines), a dusty floor, electric lamps on iron
 *  brackets along one wall with their cable clipped to the rock, crates stacked along the walls, the Flyer's long crates */
export function buildVault(): VaultSet {
  const G = new THREE.Group(), ox = SET.vault[0], V0 = VAULT, b = new Batch();
  const rock = lam("fwVaultRock", () => ({ color: "#ffffff", side: THREE.BackSide })); rock.customProgramCacheKey = () => "fwVaultRock";
  rock.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vVr;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvVr = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vVr;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 q = vec2(vVr.z, vVr.y + abs(vVr.x - ${ox.toFixed(1)})); float n = fwF(q * 0.6), n2 = fwF(q * 2.2 + 3.0);
    vec3 c = mix(${lin("#cfc4ae")}, ${lin("#b4a88e")}, smoothstep(0.3, 0.75, n)); c *= 0.86 + 0.2 * n2;
    diffuseColor.rgb *= c; }`); };
  // the tunnel: a squashed half-pipe with its walls bulging a little (pick marks are soft mottling, not lines)
  { const seg = 48, L = V0.z1 - V0.z0, g = new THREE.CylinderGeometry(V0.w / 2, V0.w / 2, L, seg, 70, true, -Math.PI / 2, Math.PI);
    g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), bump = 1 + 0.035 * Math.sin(z * 0.9 + x) * Math.sin(y * 1.7 + z * 0.3);
      p.setXYZ(i, ox + x * bump, Math.max(0, y * (V0.h / (V0.w / 2)) * bump), (V0.z0 + V0.z1) / 2 + z); }
    g.computeVertexNormals(); G.add(new THREE.Mesh(g, rock)); }
  b.add(B(ox - V0.w / 2, -0.1, V0.z0, ox + V0.w / 2, 0, V0.z1), lam("fwVaultFloor", () => ({ map: rep(floorTex("V", "#a89c86", "#9a8e78"), 2, 20), color: "#ffffff" })));
  // lamps on brackets along the +x wall (screen left), the cable clipped along the rock above them
  { const iron = M("fwIron", "#2a2624"), bulbM = new THREE.MeshBasicMaterial({ color: "#fff2c8" });
    for (let z = V0.z0 + 4; z < V0.z1; z += 6) { const x = V0.w / 2 - 0.7, y = 2.9;
      b.add(B(ox + x - 0.05, y - 0.05, z - 0.05, ox + x + 0.55, y + 0.05, z + 0.05), iron); b.add(new THREE.ConeGeometry(0.18, 0.16, 12, 1, true).translate(ox + x, y - 0.12, z), iron);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), bulbM); bl.position.set(ox + x, y - 0.2, z); G.add(bl); }
    b.add(B(ox + V0.w / 2 - 0.62, 3.0, V0.z0, ox + V0.w / 2 - 0.56, 3.04, V0.z1), iron); }
  // crates along both walls (paintings' flat crates, square boxes), leaving the middle clear
  { let k = 0; for (let z = V0.z0 + 3; z < V0.z1 - 2; z += 3.2) for (const sx of [-1, 1]) { k++; if (z > -6 && z < 14 && sx < 0) continue;
      const w = 0.6 + rr(k) * 0.5, hh = 0.8 + rr(k + 3) * 1.0, d = 1.2 + rr(k + 7) * 1.2, c = crateBox(w, hh, d, "V"); c.position.set(ox + sx * (V0.w / 2 - 0.9), 0, z); c.rotation.y = (rr(k + 1) - 0.5) * 0.2; G.add(c);
      if (rr(k + 5) > 0.5) { const c2 = crateBox(w * 0.9, 0.6, d * 0.8, "V"); c2.position.set(ox + sx * (V0.w / 2 - 0.9), hh, z); G.add(c2); } } }
  b.build(G, true);
  // the Flyer's crates: one long crate (the wings) and a shorter one on timber bearers, screen right of the middle
  const flyerCrate = new THREE.Group(); { const c1 = crateBox(1.3, 1.1, 6.6, "F"); c1.position.set(0, 0.2, 0); flyerCrate.add(c1); const c2 = crateBox(1.1, 0.9, 3.0, "F"); c2.position.set(-1.4, 0.2, -1.2); flyerCrate.add(c2);
    const bb = new Batch(); for (const z of [-2.6, 0, 2.6]) bb.add(B(-2.1, 0, z - 0.12, 0.8, 0.2, z + 0.12), M("fwBearer", "#5a4430")); bb.build(flyerCrate, true); }
  flyerCrate.position.set(ox - 0.1, 0, 4); G.add(flyerCrate);
  // the nation's treasures: gilt-framed paintings leaning in a row, a marble statue, the crown on its cushion; the Flyer's crate carries its name
  { const art: [number, number, number, number, 0 | 1][] = [[1.0, 1.0, 1.1, 1.45, 0], [0.6, 2.3, 1.0, 1.3, 1]]; for (const [x, z, w, h, k] of art) { const f = framedArt(w, h, k); f.position.set(ox + x, 0, z); f.rotation.y = 0.12 * (x > 0 ? 1 : -1); G.add(f); }
    const st = statue(); st.position.set(ox - 2.3, 0, 8.5); st.scale.setScalar(0.95); G.add(st);
    
    { const fc = crateBox(1.9, 0.42, 1.0, "V"); fc.position.set(ox + 0.1, 0, -3.4); fc.rotation.y = 0.06; G.add(fc); const cr = crownStand(false); cr.position.set(ox + 0.45, 0.42 - 0.92, -3.4); cr.rotation.y = 0.15; cr.scale.setScalar(0.85); G.add(cr); }
    const sm = (lines: string[], key: string) => new THREE.MeshBasicMaterial({ map: stencilTex(lines, key), transparent: true, alphaTest: 0.4 });
    const end = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.31), sm(["WRIGHT FLYER"], "E")); end.rotation.y = Math.PI; end.position.set(0, 0.98, -3.37); flyerCrate.add(end);
    const side = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), sm(["WRIGHT FLYER"], "S")); side.rotation.y = Math.PI / 2; side.position.set(0.67, 0.76, 0.2); flyerCrate.add(side); }

  const lamp = new THREE.PointLight("#ffe2b0", 3, 25, 1.4); lamp.position.set(ox + 1.5, 3, 2); G.add(lamp);
  noInk(G); return { group: G, flyerCrate };
}

export type RoomSet = { group: THREE.Group; flag: THREE.Object3D; prop: THREE.Object3D; castle: THREE.Object3D; desk: THREE.Object3D; lamp: THREE.PointLight; win: THREE.PointLight };
/** one office: plaster walls over a wood wainscot, a plank floor, a ceiling, tall windows on the +x wall (screen left), a
 *  panelled door on the -x wall, a big desk, a framed picture; a 48-star flag (Washington) or a wooden propeller on the back
 *  wall (Orville's office in Dayton) */
/** the Smithsonian castle wall (round 3 g02): a red-sandstone arched window with a pale sky and cross bars, a keystone and a sill, and under it a dark-green
 *  plaque in gold capitals, SMITHSONIAN / INSTITUTION; transparent outside, so it sits on the room's wall (panel 1.5 m x 1.5 m) */
const castleTex = () => ctex("fwCastle", 768, 768, (g) => { g.clearRect(0, 0, 768, 768);
  const cx = 384, r = 190, top = 40, sill = 470; // window: arch centre y = top + r
  const stone = "#a4523a", lite = "#d9b08a", dk = "#6a2e22";
  const arch = (rad: number, y0: number, y1: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx - rad, y1); g.lineTo(cx - rad, y0 + r); g.arc(cx, y0 + r, rad, Math.PI, 0); g.lineTo(cx + rad, y1); g.closePath(); g.fill(); };
  arch(r + 48, top - 48, sill + 12, stone); arch(r + 48 - 14, top - 34, sill + 12, lite); arch(r + 14, top - 14, sill + 12, stone);
  { const gr = g.createLinearGradient(0, top, 0, sill); gr.addColorStop(0, "#f0f6fa"); gr.addColorStop(1, "#a8bccc"); arch(r, top, sill, "#e8f0f6"); g.save(); g.beginPath(); g.moveTo(cx - r, sill); g.lineTo(cx - r, top + r); g.arc(cx, top + r, r, Math.PI, 0); g.lineTo(cx + r, sill); g.closePath(); g.clip(); g.fillStyle = gr; g.fillRect(cx - r, top, 2 * r, sill - top); g.restore(); }
  g.fillStyle = "#f2eee4"; g.fillRect(cx - 7, top, 14, sill - top); g.fillRect(cx - r, top + r + 40, 2 * r, 14);
  g.fillStyle = dk; g.fillRect(cx - r, sill - 4, 2 * r, 6);
  g.fillStyle = lite; g.beginPath(); g.moveTo(cx - 34, top - 52); g.lineTo(cx + 34, top - 52); g.lineTo(cx + 26, top + 6); g.lineTo(cx - 26, top + 6); g.closePath(); g.fill(); // keystone
  g.fillStyle = lite; g.fillRect(cx - r - 70, sill + 8, 2 * r + 140, 26); g.fillStyle = dk; g.fillRect(cx - r - 70, sill + 32, 2 * r + 140, 6); // sill
  // plaque
  const px0 = 24, px1 = 744, py0 = 560, py1 = 744; g.fillStyle = "#14382c"; g.fillRect(px0, py0, px1 - px0, py1 - py0); g.strokeStyle = "#c8a24a"; g.lineWidth = 10; g.strokeRect(px0 + 8, py0 + 8, px1 - px0 - 16, py1 - py0 - 16);
  g.fillStyle = "#f2e6b8"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 70px Impact, "Arial Narrow", "Arial Black", sans-serif`;
  g.fillText("SMITHSONIAN", 384, 612); g.fillText("INSTITUTION", 384, 692); });
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], b = new Batch(), W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = M("hbPlaster", "#d8ccb0"), wain = lam("hbWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a5434" })), floorM = lam("hbFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a7a58" }));
  b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM); b.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#c2b8a2" }));
  b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
  b.add(B(ox - W / 2, 0, z0 - 0.1, ox + W / 2, h, z0), plaster);
  b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
  b.add(B(ox - W / 2, h - 0.18, z1 - 0.08, ox + W / 2, h, z1), M("hbCrown", "#f0e8d8"));
  for (const wz of [-2.4, 0.6]) { b.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.75, ox + W / 2 - 0.02, 2.9, wz + 0.75), M("hbWinF", "#4a3424"));
    const gl = new THREE.PlaneGeometry(1.3, 1.7); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.95, wz); b.add(gl, lam("fwRoomWin", () => ({ map: winTex(), emissive: new THREE.Color("#8a96a0") })));
    b.add(B(ox + W / 2 - 0.1, 1.92, wz - 0.65, ox + W / 2 - 0.07, 1.98, wz + 0.65), M("hbSashW", "#f2eee4")); }
  { const dz = -1.4; b.add(B(ox - W / 2 + 0.02, 0, dz - 0.62, ox - W / 2 + 0.1, 2.35, dz + 0.62), M("hbDoorF", "#4a3424")); b.add(B(ox - W / 2 + 0.06, 0, dz - 0.5, ox - W / 2 + 0.12, 2.2, dz + 0.5), M("hbDoorL", "#6a4428"));
    for (const [y0, y1] of [[0.25, 1.0], [1.2, 2.0]]) b.add(B(ox - W / 2 + 0.12, y0, dz - 0.38, ox - W / 2 + 0.14, y1, dz + 0.38), M("hbDoorP", "#5a3820"));
    b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(ox - W / 2 + 0.17, 1.05, dz + 0.38), M("hbKnob", "#d8b04a")); }
  // the desk (its own batch, so the Langley picture can hide it)
  const db = new Batch();
  { const m = M("hbDesk", "#4a2e1c"), x = DESK.x, z = DESK.z, w = DESK.w, d = DESK.d, y = DESK.y;
    db.add(B(ox + x - w / 2, y - 0.05, z - d / 2, ox + x + w / 2, y, z + d / 2), m);
    for (const sx of [-1, 1]) db.add(B(ox + x + sx * (w / 2 - 0.3) - 0.28, 0, z - d / 2 + 0.04, ox + x + sx * (w / 2 - 0.3) + 0.28, y - 0.05, z + d / 2 - 0.04), m);
    db.add(B(ox + x - 0.6, y, z + 0.15, ox + x - 0.3, y + 0.04, z + 0.35), M("fwBlotter", "#2e4a3a"));
    // drawer fronts with brass pulls on both pedestals, a centre drawer, a lighter top edge: the desk reads as a desk
    const fz = z - d / 2 + 0.04, dm = M("hbDrawer", "#6a4228"), km = M("hbPull", "#c8a040");
    for (const sx of [-1, 1]) { const cx = ox + x + sx * (w / 2 - 0.3);
      for (const [y0, y1] of [[0.08, 0.3], [0.34, 0.5], [0.54, 0.7]] as [number, number][]) { db.add(B(cx - 0.24, y0, fz - 0.02, cx + 0.24, y1, fz), dm); db.add(B(cx - 0.06, (y0 + y1) / 2 - 0.012, fz - 0.035, cx + 0.06, (y0 + y1) / 2 + 0.012, fz - 0.02), km); } }
    // a modesty panel closes the knee-hole (Dec 21 round 2 g06: a seated man's one leg showed under the desk as a black peg): a panelled front between the pedestals
    { const px0 = ox + x - (w / 2 - 0.58), px1 = ox + x + (w / 2 - 0.58), pz = z - d / 2 + 0.05;
      db.add(B(px0, 0.0, pz, px1, y - 0.05, pz + 0.03), m); db.add(B(px0 + 0.07, 0.1, pz - 0.02, px1 - 0.07, y - 0.2, pz), dm);
      db.add(B(px0, 0.0, pz - 0.02, px1, 0.08, pz + 0.03), M("hbDeskEdge", "#7a5034")); }
    db.add(B(ox + x - 0.38, y - 0.17, z - d / 2 + 0.1, ox + x + 0.38, y - 0.05, z - d / 2 + 0.12), dm);
    db.add(B(ox + x - 0.07, y - 0.123, z - d / 2 + 0.085, ox + x + 0.07, y - 0.097, z - d / 2 + 0.1), km);
    db.add(B(ox + x - w / 2 - 0.02, y - 0.06, z - d / 2 - 0.02, ox + x + w / 2 + 0.02, y - 0.02, z - d / 2 + 0.01), M("hbDeskEdge", "#7a5034")); }
  // a framed picture on the back wall (screen right)
  // (Dec 21 round 2 g07: the frame was cut by the right edge in seven shots, so it is off: whole or fully out)
  b.build(G, true); const deskG = new THREE.Group(); db.build(deskG, true); G.add(deskG);
  const flag = new THREE.Group(); { const fb = new Batch(); fb.add(new THREE.CylinderGeometry(0.03, 0.03, 2.9, 8).translate(ox + 2.4, 1.45, 3.3), M("hbFlagP", "#c8a040")); fb.add(new THREE.CylinderGeometry(0.25, 0.3, 0.1, 12).translate(ox + 2.4, 0.05, 3.3), M("hbFlagB", "#3a2a1e")); fb.build(flag, true);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), lam("hbFlag", () => ({ map: usFlag(), side: THREE.DoubleSide }))); f.position.set(ox + 1.83, 2.5, 3.3); f.rotation.y = Math.PI; flag.add(f); }
  flag.position.x = -0.5; G.add(flag);
  // the castle wall (window + plaque) on the back wall, shown only in the Langley picture (st.castle); screen right of him (world -x)
  const castle = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), lam("fwCastleM", () => ({ map: castleTex(), transparent: true, alphaTest: 0.5, emissive: new THREE.Color("#3a3028") })));
    pl.position.set(ox + 1.75, 1.9, z1 - 0.06); pl.rotation.y = Math.PI; castle.add(pl); }
  castle.visible = false; G.add(castle);
  // Orville's office: a long wooden propeller mounted across the back wall over the desk
  const prop = new THREE.Group(); { const pb = new Batch(), wd = M("fwProp", "#9a6a3a");
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(1.25, 0.16, 0.05); g.translate(s * 0.68, 0, 0); g.rotateZ(s * 0.04); pb.add(g, wd); }
    pb.add(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12).rotateX(Math.PI / 2), M("fwHub", "#3a3430")); for (const s of [-1, 1]) pb.add(B(s * 0.9 - 0.04, -0.12, 0.03, s * 0.9 + 0.04, 0.12, 0.08), M("fwPeg", "#3a2a1e")); pb.build(prop, true); }
  prop.position.set(ox + 0.9, 2.65, z1 - 0.08); G.add(prop);
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.2, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, flag, prop, castle, desk: deskG, lamp, win };
}
/** a 48-star flag (1912-1959) */
const usFlag = () => ctex("fwUsFlag48", 380, 200, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#b22234"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f0e6"; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(10 + k * 19, 9 + r * 18, 3.2, 0, 6.3); g.fill(); } });
