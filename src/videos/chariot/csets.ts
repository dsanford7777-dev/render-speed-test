// The Chariot sets (place.ts says where): Tournament Park (the football field inside the dirt oval, the wooden grandstand, rail
// fences, palms, the San Gabriel Mountains behind), a sunny Pasadena street, and a snowed-in Eastern street. Background rules:
// sets carry no ink line (NOINK), ground shaded per pixel in world space (soft value noise, no tiled bitmap), skies closed,
// nothing floats, no team marks anywhere (plain colours only).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, ctex } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET, FIELD, TRACK, STAND, ROAD } from "./place";
import { rep } from "./cpaint";
import { NOISE, noInk, sheet, pines, lin, rr, addHouse, HOUSES, HouseSpec } from "./ssets";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom);

/** ground shaded per pixel: a base colour mottled by soft value noise in world space; `paths` GLSL may set `path` (0..1),
 *  `line` (0..1, painted white) and `snow` (0..1) */
const groundMat = (key: string, a: string, b: string, pathCol: string, paths = "") => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.08), n2 = hbF(p * 0.8 + 4.0);
    vec3 c = mix(${lin(a)}, ${lin(b)}, smoothstep(0.3, 0.8, n));
    float path = 0.0; float line = 0.0; float snow = 0.0; ${paths}
    c = mix(c, ${lin(pathCol)} * (0.9 + 0.16 * n2), path);
    c = mix(c, vec3(0.93, 0.92, 0.88), line * 0.9);
    c = mix(c, vec3(0.95, 0.96, 0.98) * (0.94 + 0.06 * n2), snow);
    diffuseColor.rgb *= c * (0.9 + 0.14 * n2);
  }`); };
  return m; };

/** a sky with the snow-capped San Gabriel Mountains along its foot (or, for the snow set, a grey winter sky over pine hills) */
const skyTex = (kind: "west" | "winter") => ctex("chSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900, west = kind === "west";
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, west ? "#4a86c8" : "#8a98a8"); gr.addColorStop(0.6, west ? "#9cc4e6" : "#b8c2cc"); gr.addColorStop(1, west ? "#e6ecee" : "#d8dce0");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < (west ? 8 : 14); i++) { const x = 120 + r() * (W - 240), y = 100 + r() * 360, w = 140 + r() * 260;
    for (let k = 0; k < 6; k++) { g.fillStyle = west ? "rgba(255,255,255,0.5)" : "rgba(236,238,242,0.55)"; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.7, y + (r() - 0.5) * 30, w * (0.3 + 0.3 * r()), 16 + r() * 20, 0, 0, 6.3); g.fill(); } }
  if (west) {
    // the mountain wall: a long ridge with soft peaks, blue-grey with haze, snow on the tops (soft lower edge, no straight lines)
    const top = (x: number) => HZ - 150 - 90 * Math.sin(x * 0.0042 + 0.6) - 55 * Math.sin(x * 0.011 + 2.0) - 28 * Math.sin(x * 0.027 + 0.3);
    g.fillStyle = "#7d8ea6"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, top(x)); g.lineTo(W, H); g.closePath(); g.fill();
    g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, top(x)); g.lineTo(W, H); g.closePath(); g.clip();
    for (let x = 0; x <= W; x += 3) { const t = top(x), d = 26 + 30 * Math.max(0, Math.sin(x * 0.0042 + 0.6)) + 10 * Math.sin(x * 0.05);
      const sg = g.createLinearGradient(0, t, 0, t + d + 20); sg.addColorStop(0, "#f6f8fa"); sg.addColorStop(0.7, "#e8eef4"); sg.addColorStop(1, "rgba(232,238,244,0)"); g.fillStyle = sg; g.fillRect(x, t, 3.5, d + 20); }
    const hz = g.createLinearGradient(0, HZ - 160, 0, HZ); hz.addColorStop(0, "rgba(200,214,226,0)"); hz.addColorStop(1, "rgba(200,214,226,0.85)"); g.fillStyle = hz; g.fillRect(0, HZ - 160, W, 160); g.restore();
    // the foothills: low, green-brown, rounded
    g.fillStyle = "#8a9470"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, HZ - 34 - 16 * Math.sin(x * 0.009 + 1) - 8 * Math.sin(x * 0.03)); g.lineTo(W, H); g.closePath(); g.fill();
  } else { g.fillStyle = "#7a8a84"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, HZ - 20 - 10 * Math.sin(x * 0.011) - 6 * Math.abs(Math.sin(x * 0.19))); g.lineTo(W, H); g.closePath(); g.fill(); }
  g.fillStyle = west ? "#8a9470" : "#dfe2e4"; g.fillRect(0, HZ + 20, W, H - HZ - 20);
});
const skyCyl = (G: THREE.Object3D, kind: "west" | "winter", x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(kind === "west" ? "#4a86c8" : "#8a98a8"), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; m.add(lid); G.add(m); return m; };

/** a fan palm: a tall, slightly curved trunk with ring marks, a crown of long drooping fronds and a skirt of dead ones */
const palm = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const trunk = M("chPalmT", "#8a7458"), ring = M("chPalmR", "#6e5c46"), leaf = M("chPalmL", "#4a7a3a"), leaf2 = M("chPalmL2", "#5e8a44"), dead = M("chPalmD", "#9a8458");
  const lean = (rr(seed) - 0.5) * 0.12, n = 8;
  let px = x, py = 0;
  for (let k = 0; k < n; k++) { const seg = h / n, r0 = 0.24 - 0.06 * (k / n), r1 = 0.24 - 0.06 * ((k + 1) / n), g = new THREE.CylinderGeometry(r1, r0, seg, 10); g.translate(px, py + seg / 2, z); b.add(g, trunk);
    b.add(new THREE.CylinderGeometry(r0 + 0.02, r0 + 0.02, 0.05, 10).translate(px, py + 0.03, z), ring); px += lean * seg; py += seg; }
  b.add(new THREE.SphereGeometry(0.55, 10, 8).scale(1, 1.2, 1).translate(px, py - 0.6, z), dead);
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2 + rr(seed + k) * 0.3, L = 2.2 + rr(seed + k + 9) * 0.6, droop = 0.35 + 0.35 * rr(seed + k + 4);
    const g = new THREE.ConeGeometry(0.42, L, 4, 1); g.rotateX(Math.PI / 2); g.scale(1, 0.18, 1); g.translate(0, 0, L / 2); g.rotateX(droop); g.rotateY(a); g.translate(px, py + 0.1, z); b.add(g, k % 2 ? leaf : leaf2); }
};

/** a split rail fence: posts every 3 m with two rails along a list of points (closed loop or open) */
const fence = (b: Batch, pts: [number, number][], col: string, h = 1.1) => { const m = M("chFence" + col, col);
  for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    b.add(new THREE.BoxGeometry(0.14, h, 0.14).translate(x0, h / 2, z0), m);
    for (const y of [h * 0.55, h - 0.06]) { const g = new THREE.BoxGeometry(L, 0.1, 0.06); g.rotateY(-a); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); b.add(g, m); } } };

/** the oval track's centre-line point at parameter s (0..1 round the loop, starting at the near straight's middle going -x) */
export const trackPt = (s: number, off = 0): [number, number, number] => { // x, z, heading (yaw of travel, three's y rotation with +x forward)
  const r = TRACK.inner + TRACK.w / 2 + off, L = 2 * TRACK.half, C = Math.PI * r, tot = 2 * L + 2 * C; let d = (((s % 1) + 1) % 1) * tot;
  // near straight from x = 0 to -half (going -x), round the -x end, the far straight +x, round the +x end, back to the start
  if (d < L / 2) return [-d, -r, Math.PI];
  d -= L / 2; if (d < C) { const a = d / r; return [-TRACK.half - Math.sin(a) * r, -Math.cos(a) * r, Math.PI + a]; }
  d -= C; if (d < L) return [-TRACK.half + d, r, 0];
  d -= L; if (d < C) { const a = d / r; return [TRACK.half + Math.sin(a) * r, Math.cos(a) * r, a]; }
  d -= C; return [TRACK.half - d, -r, Math.PI];
};


/** a wooden grandstand: stepped rows from z0 back to z1, a back wall, end walls, posts and a sloping roof (roofless when short),
 *  a rail along its front; its rows hold a painted crowd (the `crowd` child, switched per picture) */
const standGroup = (ox: number, z0: number, z1: number, w: number, h: number, rows: number, key: string) => {
  const g = new THREE.Group(), crowd = new THREE.Group(), rb = new Batch(); g.add(crowd);
  const wood = lam("chStandW", () => ({ map: rep(planksHD(), 6, 1), color: "#b89a6a" })), dark = M("chStandD", "#6a5034"), roof = M("chStandR", "#8a5a44"), trim = M("chStandT", "#ece4d0");
  const x0 = ox - w / 2, x1 = ox + w / 2, dz = (z1 - z0) / rows, dy = (h - 1.0) / rows, tall = h > 5;
  rb.add(B(x0, 0, z0, x1, 1.0, z0 + 0.3), dark);
  for (let k = 0; k < rows; k++) { const z = z0 + k * dz, y = 1.0 + k * dy; rb.add(B(x0, y - dy, z, x1, y, z + dz), wood); rb.add(B(x0, y - 0.04, z, x1, y, z + 0.06), trim); }
  rb.add(B(x0 - 0.3, 0, z1, x1 + 0.3, h + (tall ? 3.4 : 1.2), z1 + 0.3), wood);
  for (const sx of [x0 - 0.15, x1 + 0.15]) rb.add(B(sx - 0.15, 0, z0, sx + 0.15, h + (tall ? 3.4 : 1.0), z1), wood);
  if (tall) { for (let x = x0; x <= x1 + 0.1; x += 8) rb.add(new THREE.CylinderGeometry(0.1, 0.1, h + 2.6, 8).translate(x, (h + 2.6) / 2, z0 + 0.2), trim);
    const rg = new THREE.BoxGeometry(w + 1.6, 0.18, z1 - z0 + 1.6); rg.rotateX(-0.08); rg.translate(ox, h + 3.0, (z0 + z1) / 2); rb.add(rg, roof); }
  rb.add(B(x0, 1.05, z0 - 0.05, x1, 1.12, z0 + 0.05), trim);
  rb.build(g, true);
  const crowdTex = ctex("chCrowd", 2048, 128, (c) => { c.fillStyle = "#4a3a2e"; c.fillRect(0, 0, 2048, 128);
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const coats = ["#2e3a5a", "#5a3a2a", "#3a3a3e", "#6a5a44", "#e8e0cc", "#7a2e2e", "#2e4a3a", "#8a7a5a"], hats = ["#1e1a1e", "#5a3a22", "#d8c08a", "#2a2a30", "#e8dcc0", "#6a6660"];
    for (let row = 0; row < 3; row++) for (let x = 6; x < 2048; x += 22 + rnd() * 6) { const y = 30 + row * 34 + rnd() * 6;
      c.fillStyle = coats[Math.floor(rnd() * coats.length)]; c.beginPath(); c.ellipse(x, y + 34, 13, 22, 0, 0, 6.3); c.fill();
      c.fillStyle = rnd() < 0.5 ? "#e8bc96" : "#d8a880"; c.beginPath(); c.arc(x, y + 8, 8, 0, 6.3); c.fill();
      c.fillStyle = hats[Math.floor(rnd() * hats.length)]; c.fillRect(x - 12, y - 1, 24, 4); c.fillRect(x - 7, y - 9, 14, 9); } });
  const cm = lam("chCrowdM" + key, () => ({ map: (() => { const t = crowdTex.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 21, 1); t.needsUpdate = true; return t; })() }));
  for (let k = 0; k < rows; k++) { const z = z0 + k * dz + 0.15, y = 1.0 + k * dy, pg = new THREE.PlaneGeometry(w - 0.4, 1.05); pg.rotateY(Math.PI); pg.translate(ox, y + 0.5, z + 0.02); crowd.add(new THREE.Mesh(pg, cm)); }
  return { g, crowd };
};

export type ParkSet = { group: THREE.Group; big: THREE.Group; bigCrowd: THREE.Group; small: THREE.Group; smallCrowd: THREE.Group; posts: THREE.Group };
/** Tournament Park: the grass field with white lines and goal posts, the dirt oval round it with rail fences on both edges, the
 *  wooden grandstand (its rows full of a painted crowd when `crowd` is on), palms, the mountains */
export function buildPark(): ParkSet {
  const G = new THREE.Group(), ox = SET.park[0], rb = new Batch();
  skyCyl(G, "west", ox, 0, 1400, 700, -100);
  const T = TRACK, F = FIELD;
  G.add(sheet(ox, -500, 500, -500, 500, 10, () => 0, groundMat("chParkG", "#6e8a44", "#7e9450", "#b8946a", `{
      vec2 q = vec2(p.x - ${ox.toFixed(1)}, p.y);
      // the oval: distance from the loop's centre line (straights along x, round ends)
      float ax = max(abs(q.x) - ${T.half.toFixed(1)}, 0.0); float rad = length(vec2(ax, q.y));
      float mid = ${(T.inner + T.w / 2).toFixed(1)}; float tw = ${(T.w / 2).toFixed(1)} + 0.4 * (hbN(p * 0.4) - 0.5);
      path = 1.0 - smoothstep(tw - 0.4, tw + 0.3, abs(rad - mid));
      // hoof-churned dirt: a darker band along each lane's middle
      path *= 1.0; c = mix(c, c, 0.0);
      // the field's white lines: side lines, goal lines and a line every 10 m (none outside the field)
      float inF = step(abs(q.x), ${(F.l / 2 + 0.1).toFixed(1)}) * step(abs(q.y), ${(F.w / 2 + 0.1).toFixed(1)});
      float lx = abs(fract((q.x + 0.06) / 10.0) - 0.5) * 10.0; float yl = 1.0 - smoothstep(4.88, 4.94, lx);
      float side = 1.0 - smoothstep(0.06, 0.1, abs(abs(q.y) - ${(F.w / 2).toFixed(1)}));
      line = inF * max(yl * step(abs(q.y), ${(F.w / 2).toFixed(1)}), side * step(abs(q.x), ${(F.l / 2).toFixed(1)}));
      line *= 0.8 + 0.2 * hbN(p * 3.0); }`)));
  // rail fences on the track's inner and outer edges (white rails), with a gap at the near side's middle where the people come in
  const loop = (r: number, n = 120): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const [x, z] = trackPt(i / n, r - (T.inner + T.w / 2)); return [ox + x, z]; });
  { const inner = loop(T.inner - 0.3), outer = loop(T.inner + T.w + 0.3); fence(rb, inner, "#ece8de"); fence(rb, outer, "#ece8de"); }
  // the goal posts (1902 / 1916: on the goal line): two tall uprights and a crossbar, white
  const posts = new THREE.Group(); G.add(posts);
  { const pb = new Batch(), wm = M("chPost", "#f2eee4");
    for (const sx of [-1, 1]) { const x = ox + sx * F.l / 2; for (const sz of [-1, 1]) pb.add(new THREE.CylinderGeometry(0.09, 0.1, 7.0, 10).translate(x, 3.5, sz * 2.85), wm);
      pb.add(new THREE.CylinderGeometry(0.08, 0.08, 5.7, 10).rotateX(Math.PI / 2).translate(x, 3.05, 0), wm); }
    pb.build(posts, true); }
  // the grandstands: the chariot years' long stand (big) and the 1902 bleachers of about 1,000 seats (small); each its own group
  // with its painted crowd in a child group (switched per picture)
  const big = standGroup(ox, STAND.z0, STAND.z1, STAND.w, STAND.h, STAND.rows, "B"), small = standGroup(ox, STAND.z0, STAND.z0 + 5.5, 22, 3.8, 6, "S");
  G.add(big.g, small.g);
  // palms behind the stand and round the far ends; none inside the oval or on the near side's camera ground
  for (let i = 0; i < 26; i++) { const x = -150 + i * 12 + (rr(i) - 0.5) * 6, z = 70 + rr(i + 3) * 25; palm(rb, ox + x, z, 10 + rr(i + 5) * 6, i); }
  for (let i = 0; i < 10; i++) { const sx = i % 2 ? 1 : -1, x = sx * (T.half + T.inner + T.w + 10 + rr(i + 20) * 20), z = (rr(i + 30) - 0.5) * 60; palm(rb, ox + x, z, 9 + rr(i + 7) * 5, 40 + i); }
  pines(G, Array.from({ length: 80 }, (_, i) => [ox + (rr(i + 60) - 0.5) * 700, 0, 120 + rr(i + 61) * 200, 0.8 + rr(i + 62) * 0.5] as [number, number, number, number]), "Pk");
  rb.build(G, true);
  noInk(G); return { group: G, big: big.g, bigCrowd: big.crowd, small: small.g, smallCrowd: small.crowd, posts };
}

export type StreetSet = { group: THREE.Group };
/** a sunny Pasadena street: a packed-earth road along x, low houses and palms behind (+z), the mountains */
export function buildStreet(): StreetSet {
  const G = new THREE.Group(), ox = SET.street[0], rb = new Batch();
  skyCyl(G, "west", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, groundMat("chStreetG", "#7a8a4c", "#8a9454", "#c2a47a", `{ float z = p.y; path = 1.0 - smoothstep(${(ROAD.w / 2).toFixed(1)}, ${(ROAD.w / 2 + 0.6).toFixed(1)}, abs(z - ${ROAD.z.toFixed(1)}) + 0.4 * (hbN(p * 0.4) - 0.5)); }`)));
  const H = (k: number, seed: number): HouseSpec => ({ ...HOUSES[k], porch: true, seed: seed + 200 });
  for (const [x, k, z] of [[-40, 1, 18], [-26, 3, 17], [-12, 0, 18], [3, 5, 19], [18, 2, 18], [32, 4, 17], [46, 3, 18]] as [number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), H(k, x));
  for (let i = 0; i < 16; i++) { const x = -60 + i * 8 + (rr(i + 80) - 0.5) * 2; palm(rb, ox + x, 9.5 + (i % 2) * 0.8, 9 + rr(i + 81) * 4, 80 + i); }
  for (let i = 0; i < 16; i++) { const x = -60 + i * 8 + 4; palm(rb, ox + x, -9.5 - (i % 2) * 0.8, 9 + rr(i + 91) * 4, 120 + i); }
  rb.build(G, true);
  noInk(G); return { group: G };
}

export type SnowSet = { group: THREE.Group };
/** a snowed-in Eastern street: snow over everything (the road a trampled grey-white), snow banks along it, houses with white
 *  roofs, snowy pines behind */
export function buildSnow(): SnowSet {
  const G = new THREE.Group(), ox = SET.snow[0], rb = new Batch();
  skyCyl(G, "winter", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, groundMat("chSnowG", "#eef0f2", "#e2e6ea", "#c8ccd0", `{ float z = p.y; path = 0.55 * (1.0 - smoothstep(3.0, 4.2, abs(z) + 0.6 * (hbN(p * 0.5) - 0.5))); }`)));
  // snow banks along both sides of the road: long soft mounds
  { const sm = M("chSnowBank", "#f2f4f6");
    for (let i = 0; i < 40; i++) for (const sz of [-1, 1]) { const x = -80 + i * 4 + (rr(i + sz) - 0.5) * 2, z = sz * (5.2 + rr(i + 3 + sz) * 0.8), r = 1.3 + rr(i + 7 + sz) * 0.7;
      rb.add(new THREE.SphereGeometry(r, 12, 8).scale(1.6, 0.42, 0.8).translate(ox + x, 0, z), sm); } }
  const H = (k: number, seed: number): HouseSpec => ({ ...HOUSES[k], roof: "#eef0f2", porch: false, seed: seed + 400 });
  for (const [x, k, z] of [[-36, 4, 16], [-22, 5, 17], [-8, 1, 16], [6, 0, 17], [20, 2, 16], [34, 4, 17]] as [number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), H(k, x));
  rb.build(G, true);
  pines(G, Array.from({ length: 140 }, (_, i) => [ox + (rr(i + 300) - 0.5) * 500, 0, 40 + rr(i + 301) * 200, 0.9 + rr(i + 302) * 0.5] as [number, number, number, number]), "Sn");
  noInk(G); return { group: G };
}
