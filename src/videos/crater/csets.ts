// The Crater of Diamonds sets (place.ts says where). Built to the background rules: sets carry no ink line (NOINK), no
// tiled bitmap on the ground (seamless value noise in world space over vertex colour, Lake Mead review), every post
// reaches the ground, nothing floats, skies are closed (low smooth hills only), signs sit where cameras hold them whole.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, brick } from "../bridge/paint";
import { pineGeo, bushGeo, mergeFacets } from "../bridge/scenery";
import { M, noInk, sheet, shadowAll } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { twoTone } from "../bridge/shade";
import { SET, farmY, groundY, inField, FIELD, HOUSE, ROAD, TOWN, HOTEL, TSIGN, STORE, BANK, HOUSE2, PLANT1, PLANT2, ENGINE, PSIGN, BOOTH, ROOM, DESK, BOARD, HOOKGEM, plantFire, engineFire as engineFire_ } from "./place";
import { rep, daySkyTex, nightSkyTex, signTex, boardTex, windowTex } from "./cpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// foliage takes a fifth of the shade lift: the lift greys a dark crown's shaded underside, so night trees went ghost-white
// (Crater reviews 2 and 3)
const lowLift = new WeakSet<THREE.Material>();
/** the plants' sign materials: world.ts turns their self-light down in the fire (Crater review 3: washed out against it) */
export const PLANT_SIGNS: THREE.MeshLambertMaterial[] = [];
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const m = lam(key, () => ({ color: col, vertexColors: true, flatShading: true }));
  if (!lowLift.has(m)) { twoTone(m, 0.2); lowLift.add(m); } const a = new THREE.Mesh(mergeFacets(l), m); shadowAll(a); G.add(a); };

/** seamless soft value noise over the vertex colour, in world space (Lake Mead fix round: no tiled bitmap on the ground) */
const smoothGround = (m: THREE.MeshLambertMaterial, k: number, amp: number, key: string) => { const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vSgP;
float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { float n = sgF(vSgP.xz * ${k.toFixed(4)}); float n2 = sgF(vSgP.xz * ${(k * 7.3).toFixed(4)} + 3.1);
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * (n - 0.5) * 2.0 + ${(amp * 0.6).toFixed(3)} * (n2 - 0.5) * 2.0; }
  ${FURROWGLSL}
  ${ROADGLSL}`); };
  m.customProgramCacheKey = () => key; return m; };

/** the dirt road and its two ruts, per pixel (farm set at the origin, so world x/z = set-local x/z): soft edges that wander a
 *  little, never a hard or stepped line (Crater review 2: the ruts were chains of boxes and the road a vertex-colour band on a
 *  13 m sheet, both drawn as sawtooth bands) */
const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
/** soft furrows in the field round the hook's diamond, per pixel: shallow light and dark stripes along z that fade out at the patch's
 *  edges (Crater review 4: furrows built as geometry shaded into flat faceted bands) */
const FURROWGLSL = `{ vec2 fq = vSgP.xz - vec2(${HOOKGEM.x.toFixed(2)}, ${HOOKGEM.z.toFixed(2)});
    float fk = (1.0 - smoothstep(5.0, 8.0, abs(fq.x))) * (1.0 - smoothstep(6.0, 10.0, abs(fq.y))) * step(${FIELD.z0.toFixed(1)} + 2.0, vSgP.z);
    float fs = sin((fq.x + 0.06 * sin(fq.y * 0.8)) * 8.3776) ;
    diffuseColor.rgb *= 1.0 + fk * (0.1 * fs + 0.08 * (sgF(vSgP.xz * 3.1) - 0.5) + 0.12 * (sgF(vSgP.xz * 11.0 + 2.3) - 0.5)); }`;
const ROADGLSL = `{ float rx = vSgP.x, rz = vSgP.z - (${ROAD.z.toFixed(2)}) - 0.4 * sin(rx * 0.02);
    float wob = 0.25 * (sgF(vec2(rx * 0.35, 1.7)) - 0.5) + 0.12 * (sgF(vec2(rx * 1.3, 5.2)) - 0.5);
    float rk = (1.0 - smoothstep(${(ROAD.hw - 0.6).toFixed(2)}, ${(ROAD.hw + 0.9).toFixed(2)}, abs(rz) + wob)) * step(${ROAD.x0.toFixed(1)}, rx) * step(rx, ${ROAD.x1.toFixed(1)});
    vec3 dirt = ${lin("#a88a62")} * (1.0 + 0.08 * (sgF(vSgP.xz * 0.9) - 0.5));
    float ru = 0.0; for (int i = 0; i < 2; i++) { float c = (i == 0 ? -0.9 : 0.9) + 0.06 * sin(rx * 0.7) + 0.08 * (sgF(vec2(rx * 0.5, float(i) * 9.0)) - 0.5);
      ru = max(ru, 1.0 - smoothstep(0.08, 0.26, abs(rz - c))); }
    dirt = mix(dirt, ${lin("#957a56")}, 0.75 * ru);
    diffuseColor.rgb = mix(diffuseColor.rgb, dirt, rk); }`;
/** the ground's colour (set-local x, z): grass, the field's grey-olive soil (the old volcanic pipe's "yellow ground" weathered
 *  grey), the road and the pads of packed dirt, all blended over metres */
const GRASS = new THREE.Color("#5f8a3c"), SOIL = new THREE.Color("#8e7e66"), SOIL2 = new THREE.Color("#7a6e5c"), DIRT = new THREE.Color("#a88a62"), GRAVEL = new THREE.Color("#9a9080");
const sstep = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const groundCol = (x: number, z: number, out: THREE.Color) => {
  out.copy(GRASS).multiplyScalar(0.92 + 0.12 * Math.sin(x * 0.05 + z * 0.03) * Math.sin(z * 0.07 - x * 0.02));
  // the field: soil with a soft margin
  const fx = Math.min(x - FIELD.x0, FIELD.x1 - x), fz = Math.min(z - FIELD.z0, FIELD.z1 - z), fk = sstep(-1.5, 1.5, Math.min(fx, fz));
  if (fk > 0) { const s = SOIL.clone().lerp(SOIL2, 0.5 + 0.5 * Math.sin(x * 0.21 + z * 0.17) * Math.sin(z * 0.13 - x * 0.09)); out.lerp(s, fk); }
  // (the road and its ruts are drawn per pixel in the ground's shader, `roadShade`: as vertex colour on the coarse sheet its edges
  // stepped into a sawtooth; Crater review 2)
  // pads: the town street, the plants' yards
  const pad = (cx: number, cz: number, rx: number, rz: number, c: THREE.Color) => { const d = Math.max(Math.abs(x - cx) / rx, Math.abs(z - cz) / rz); const k = 1 - sstep(0.85, 1.15, d); if (k > 0) out.lerp(c, k); };
  pad(TOWN.x, (TOWN.z + 9 - 52) / 2, 30, (TOWN.z + 9 + 52) / 2, DIRT); pad(PLANT1.x - 4, (ROAD.z + ROAD.hw + PLANT1.z + 13) / 2, 24, (PLANT1.z + 13 - ROAD.z - ROAD.hw) / 2, GRAVEL); pad(PLANT2.x, PLANT2.z, 16, 14, GRAVEL);
  // the farmyard in front of the house
  pad(HOUSE.x, HOUSE.z - 4, 8, 5, DIRT);
};
const colourSheet = (g: THREE.BufferGeometry) => { const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { groundCol(p.getX(i), p.getZ(i), t); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, tex: THREE.Texture, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = tex.clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

/** a gable roof along x over a box (x0..x1, z0..z1) from height h, rising `rise` */
const gableX = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, rise: number, over: number, m: THREE.Material) => {
  const d = z1 - z0, sh = new THREE.Shape([new THREE.Vector2(-d / 2 - over, -0.05), new THREE.Vector2(0, rise), new THREE.Vector2(d / 2 + over, -0.05)]), g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0 + 2 * over, bevelEnabled: false });
  g.translate(0, 0, -(x1 - x0) / 2 - over); g.rotateY(Math.PI / 2); g.translate((x0 + x1) / 2, h, (z0 + z1) / 2); b.add(g, m); };
/** the triangle that closes a gable end at x */
const gableEndX = (b: Batch, x: number, z0: number, z1: number, h: number, rise: number, m: THREE.Material) => { const d = z1 - z0, sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(0, rise), new THREE.Vector2(d / 2, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false });
  g.translate(0, 0, -0.06); g.rotateY(Math.PI / 2); g.translate(x, h, (z0 + z1) / 2); b.add(g, m); };

/** footprints nobody may stand in (set-local boxes: x0, x1, z0, z1) */
export const BLOCKS: [number, number, number, number][] = [];

export type PlantSet = { g: THREE.Group; win: THREE.MeshBasicMaterial; fire: THREE.Vector3[]; closed?: THREE.Group; burnt: THREE.Group; whole: THREE.Group };
export type FarmSet = { group: THREE.Group; turf: (x: number, z: number) => number | null; skies: { day: THREE.Object3D; night: THREE.Object3D }; park: THREE.Group; old: THREE.Group; plants: PlantSet[]; engineFire: THREE.Vector3[]; table: THREE.Group; goods: Record<string, THREE.Group>; engine: THREE.Group; house: THREE.Group };

// =====================================================================================================================
export function buildFarm(): FarmSet {
  const G = new THREE.Group(), b = new Batch();
  // ---- the ground: a fine sheet over the field and farm, fine pads at the town and each plant, a coarse one to the horizon ----
  const gm = smoothGround(lam("crGround", () => ({ vertexColors: true })), 0.45, 0.06, "crGroundSm");
  const fines: [number, number, number, number, number, number][] = [[-50, 50, -30, 75, 400, 420], [TOWN.x - 40, TOWN.x + 40, -30, 40, 160, 140], [PLANT1.x - 40, PLANT1.x + 40, -25, 46, 160, 142], [PLANT2.x - 30, PLANT2.x + 30, PLANT2.z - 30, PLANT2.z + 30, 60, 60]];
  const inFine = (x: number, z: number) => fines.some(([x0, x1, z0, z1]) => x > x0 + 1 && x < x1 - 1 && z > z0 + 1 && z < z1 - 1);
  for (const [x0, x1, z0, z1, nx, nzz] of fines) { const m = new THREE.Mesh(colourSheet(sheet(x0, x1, z0, z1, nx, nzz, groundY, 4)), gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  { const m = new THREE.Mesh(colourSheet(sheet(-1700, 1700, -1500, 1800, 260, 260, (x, z) => farmY(x, z) - (inFine(x, z) ? 0.6 : 0), 4)), gm); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  // ---- the field's surface: small stones and clods of soil scattered over it, low (never hiding feet), irregular ----
  { const peb = [M("crPeb1", "#7a6e60"), M("crPeb2", "#a89e8a"), M("crPeb3", "#5e564c"), M("crClod", "#7e705c")];
    for (let i = 0; i < 5200; i++) { const x = FIELD.x0 + 0.5 + rr(i * 1.7) * (FIELD.x1 - FIELD.x0 - 1), z = FIELD.z0 + 0.5 + rr(i * 2.9 + 4) * (FIELD.z1 - FIELD.z0 - 1);
      const r = 0.012 + 0.05 * rr(i * 3.3) * rr(i * 5.1); if (r > 0.016 && Math.hypot(x - HOOKGEM.x, z - HOOKGEM.z) < 9) continue; const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1 + 0.6 * rr(i), 0.5, 1 + 0.6 * rr(i * 7)); g.rotateY(rr(i * 9) * 6.3); g.translate(x, groundY(x, z) + r * 0.15, z); b.add(g, peb[i % 4]); } }
  // (the road's ruts are drawn in the ground's shader: ROADGLSL)
  const wood = lam("crWood", () => ({ map: rep(planksHD(), 1, 1), color: "#9a7a58" })), white = lam("crClap", () => ({ map: rep(planksHD(), 2, 1.5), color: "#efe8da" })), roofM = M("crRoof", "#5a4a44"), trim = M("crTrim", "#efe8d8"), stone = M("crStone", "#b8b0a0"), dark = lam("crPaneW", () => ({ map: windowTex() })), post = M("crPost", "#6a5038");
  const old = new THREE.Group(); G.add(old); const ob = new Batch();
  // (Crater review 4: the plough ridges were drawn as geometry and the two-tone shading cut them into flat faceted bands, and the
  // clods near the hook's lens read as hard round blotches: the furrows are now soft shading in the ground's shader, FURROWGLSL)
  // ---- Huddleston's farmhouse: white clapboard, a porch with posts on the front, a stone chimney ----
  // its own group: left out of the shots that would cut it at the frame edge (Crater review 3)
  const houseG = new THREE.Group(); G.add(houseG);
  { const { x, z, hw, d, h } = HOUSE, b = new Batch();
    b.add(B(x - hw - 0.1, -0.4, z - 0.1, x + hw + 0.1, 0.45, z + d + 0.1), stone); b.add(B(x - hw, 0.45, z, x + hw, h, z + d, 2), white);
    gableX(b, x - hw, x + hw, z, z + d, h, 2.2, 0.5, roofM); for (const sx of [-1, 1]) gableEndX(b, x + sx * hw, z, z + d, h, 2.2, white);
    // the porch: a floor, four posts to the ground, a shed roof
    b.add(B(x - hw + 0.4, 0.0, z - 2.2, x + hw - 0.4, 0.45, z), wood);
    for (const px of [-hw + 0.6, -1.6, 1.6, hw - 0.6]) b.add(B(x + px - 0.08, 0.45, z - 2.1, x + px + 0.08, 2.6, z - 1.95), trim);
    { const g = new THREE.BoxGeometry(2 * hw - 0.4, 0.12, 2.6); g.rotateX(-0.2); g.translate(x, 2.85, z - 1.05); b.add(g, roofM); }
    b.add(B(x - 0.55, 0.45, z - 0.06, x + 0.55, 2.45, z - 0.02), M("crDoor", "#6a4a30"));
    for (const wx of [-3.1, 3.1]) { b.add(B(x + wx - 0.6, 1.1, z - 0.05, x + wx + 0.6, 2.4, z - 0.02), dark); b.add(B(x + wx - 0.7, 1.0, z - 0.1, x + wx + 0.7, 1.1, z), trim); b.add(B(x + wx - 0.7, 2.4, z - 0.08, x + wx + 0.7, 2.5, z), trim); }
    b.add(B(x + hw - 1.4, 0, z + d - 1.6, x + hw - 0.4, h + 3.4, z + d - 0.6), stone);
    b.build(houseG, true);
    BLOCKS.push([x - hw - 0.4, x + hw + 0.4, z - 2.4, z + d + 0.4]); }
  // ---- a split-rail fence round the back and sides of the field (zigzag, each rail a short timber; posts to the ground) ----
  { const rail = M("crRail", "#8a6e50");
    const run = (ax: number, az: number, bx: number, bz: number) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 3)), dx = (bx - ax) / L, dz = (bz - az) / L;
      for (let k = 0; k < n; k++) { const u0 = (k * L) / n, u1 = ((k + 1) * L) / n, off = (k % 2 ? 0.35 : -0.35), nx = -dz, nz2 = dx;
        const p0 = [ax + dx * u0 + nx * off, az + dz * u0 + nz2 * off], p1 = [ax + dx * u1 - nx * off, az + dz * u1 - nz2 * off];
        for (const y of [0.45, 0.85, 1.2]) { const g = new THREE.BoxGeometry(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.3, 0.09, 0.09); g.rotateY(-Math.atan2(p1[1] - p0[1], p1[0] - p0[0])); const mx = (p0[0] + p1[0]) / 2, mz = (p0[1] + p1[1]) / 2; g.translate(mx, groundY(mx, mz) + y, mz); ob.add(g, rail); }
        ob.add(B(p0[0] - 0.06, groundY(p0[0], p0[1]) - 0.2, p0[1] - 0.06, p0[0] + 0.06, groundY(p0[0], p0[1]) + 1.35, p0[1] + 0.06), post); } };
    run(FIELD.x0 - 1.5, FIELD.z1 + 2, FIELD.x1 + 1.5, FIELD.z1 + 2); }
  // ---- trees: hardwoods and pines in clumps well behind and beside the farm (never on the skyline straight behind the
  // field's middle, where people stand), and round the town and the plants ----
  { const fol: Fol = [], bark: Fol = [], hard: Fol = [];
    for (let i = 0; i < 900; i++) { const x = -900 + rr(i + 1000) * 1800, z = 70 + rr(i + 1100) * 700, s = 0.8 + rr(i + 1200) * 0.7, y = farmY(x, z) - 0.2;
      if (Math.abs(x) < 70 && z < 260) continue; if (Math.hypot(x - HOUSE.x, z - HOUSE.z) < 25) continue; if (Math.hypot(x - PLANT2.x, z - PLANT2.z) < 40) continue;
      if (rr(i * 3.7) < 0.55) { const h = 13 * s, [f, t] = pineGeo(h, 2.8 * s, i + 3); fol.push({ g: f, m: M4(x, y, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y, z, i) }); }
      else { const sc = 1.6 + 1.2 * rr(i * 5.3); hard.push({ g: bushGeo(2.6, i + 77, 7), m: M4(x, y + 2.2 * sc, z, rr(i) * 6, sc, sc * 1.1), tint: 0.82 + 0.3 * rr(i * 2.1) }); bark.push({ g: new THREE.CylinderGeometry(0.22 * sc, 0.32 * sc, 3.4 * sc, 7), m: M4(x, y + 1.6 * sc, z, 0, 1) }); } }
    // a few on the near sides (left and right of the field, behind the fence line)
    for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1, x = side * (58 + rr(i * 2.2) * 60), z = -30 + rr(i * 4.4) * 120, y = farmY(x, z) - 0.2, sc = 1.3 + rr(i * 6.6);
      if (Math.abs(z - ROAD.z) < 8) continue; if (x > 0 && x > 130) continue;
      // (Crater review 4: a canopy hid half the far hotel in the road shot looking west to the town): none near the road on that side
      if (x < 0 && z < 24) continue;
      hard.push({ g: bushGeo(2.4, i + 300, 7), m: M4(x, y + 2.1 * sc, z, rr(i) * 6, sc, sc * 1.1), tint: 0.82 + 0.3 * rr(i * 2.1) }); bark.push({ g: new THREE.CylinderGeometry(0.2 * sc, 0.3 * sc, 3.2 * sc, 7), m: M4(x, y + 1.5 * sc, z, 0, 1) }); }
    facets(G, fol, "crPine", "#3a5a3a"); facets(G, hard, "crHard", "#4e7034"); facets(G, bark, "crBark", "#4a3c30"); }

  // ---- Kimberley: the three-storey hotel (white clapboard, a two-level porch, HOTEL across the top), a small brick bank,
  // a store; the town sign on two posts by the road ----
  { const { x, z, hw, d, h } = HOTEL;
    ob.add(B(x - hw - 0.1, -0.4, z - 0.1, x + hw + 0.1, 0.5, z + d + 0.1), stone); ob.add(B(x - hw, 0.5, z, x + hw, h, z + d, 3), white);
    gableX(ob, x - hw, x + hw, z, z + d, h, 2.4, 0.4, roofM); for (const sx of [-1, 1]) gableEndX(ob, x + sx * hw, z, z + d, h, 2.4, white);
    // the porch: floor, posts to the ground, a balcony floor at the second storey with a rail, a roof over it
    ob.add(B(x - hw + 0.3, 0, z - 2.4, x + hw - 0.3, 0.5, z), wood);
    for (let k = 0; k <= 6; k++) { const px = x - hw + 0.5 + (k * (2 * hw - 1)) / 6; ob.add(B(px - 0.09, 0.5, z - 2.3, px + 0.09, 6.6, z - 2.12), trim); }
    ob.add(B(x - hw + 0.3, 3.35, z - 2.4, x + hw - 0.3, 3.5, z), wood); ob.add(B(x - hw + 0.3, 4.4, z - 2.38, x + hw - 0.3, 4.5, z - 2.3), trim);
    for (let k = 0; k < 40; k++) { const px = x - hw + 0.5 + (k * (2 * hw - 1)) / 39; ob.add(B(px - 0.025, 3.5, z - 2.36, px + 0.025, 4.4, z - 2.32), trim); }
    ob.add(B(x - hw + 0.2, 6.6, z - 2.5, x + hw - 0.2, 6.75, z), roofM);
    for (const wy of [1.75, 5.0, 8.1]) for (const wx of [-5.3, -3.0, 3.0, 5.3]) { ob.add(B(x + wx - 0.5, wy - 0.7, z - 0.05, x + wx + 0.5, wy + 0.7, z - 0.02), dark); ob.add(B(x + wx - 0.6, wy - 0.8, z - 0.08, x + wx + 0.6, wy - 0.7, z), trim); ob.add(B(x + wx - 0.6, wy + 0.7, z - 0.08, x + wx + 0.6, wy + 0.8, z), trim); }
    ob.add(B(x - 0.8, 0.5, z - 0.06, x + 0.8, 2.7, z - 0.02), M("crHDoor", "#5a3a26")); ob.add(B(x - 0.8, 3.5, z - 0.06, x + 0.8, 5.7, z - 0.02), M("crHDoor", "#5a3a26"));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.25), new THREE.MeshLambertMaterial({ map: signTex("HOTEL", "", "#efe2c2", "#2a1f16", 1536, 320) })); sg.rotation.y = Math.PI; sg.position.set(x, 9.45, z - 0.06); old.add(sg);
    BLOCKS.push([x - hw - 0.4, x + hw + 0.4, z - 2.6, z + d + 0.4]); }
  { const brk = lam("crBrick", () => ({ map: rep(brick(), 3, 2), color: "#c88a70" }));
    // (Crater review 3: the bank, which the story never names, is left out, so the town's wide shot holds its store and hotel whole)
    for (const [bx, name, w2, hh, mat] of [[STORE.x, "GENERAL STORE", STORE.hw, 4.2, white]] as [number, string, number, number, THREE.Material][]) {
      const z0 = STORE.z, z1 = z0 + 8; ob.add(B(bx - w2 - 0.1, -0.4, z0 - 0.1, bx + w2 + 0.1, 0.35, z1 + 0.1), stone); ob.add(B(bx - w2, 0.35, z0, bx + w2, hh, z1, 2), mat);
      ob.add(B(bx - w2 - 0.05, hh, z0 - 0.15, bx + w2 + 0.05, hh + 1.3, z0 + 0.05), mat); // a false front
      gableX(ob, bx - w2, bx + w2, z0, z1, hh, 1.6, 0.3, roofM);
      ob.add(B(bx - 0.6, 0.35, z0 - 0.05, bx + 0.6, 2.5, z0 - 0.02), M("crHDoor", "#5a3a26")); for (const wx of [-w2 + 1.4, w2 - 1.4]) ob.add(B(bx + wx - 0.6, 1.1, z0 - 0.05, bx + wx + 0.6, 2.5, z0 - 0.02), dark);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(2 * w2 - 0.6, 0.9), new THREE.MeshLambertMaterial({ map: signTex(name, "", "#efe2c2", "#2a1f16", 1536, 256) })); sg.rotation.y = Math.PI; sg.position.set(bx, hh + 0.65, z0 - 0.17); old.add(sg);
      BLOCKS.push([bx - w2 - 0.4, bx + w2 + 0.4, z0 - 0.4, z1 + 0.4]); } }
  // the bank: red brick, a flat false front with a cornice, a door between two windows; a plank house: a gable roof, a porch
  const town2 = new THREE.Group(), t2 = new Batch(); old.add(town2); town2.visible = false;
  { const brk = lam("crBrick", () => ({ map: rep(brick(), 3, 2), color: "#c88a70" })), { x, z, hw, d, h } = BANK, ob = t2;
    ob.add(B(x - hw - 0.1, -0.4, z - 0.1, x + hw + 0.1, 0.35, z + d + 0.1), stone); ob.add(B(x - hw, 0.35, z, x + hw, h, z + d), brk);
    ob.add(B(x - hw - 0.05, h, z - 0.12, x + hw + 0.05, h + 1.2, z + 0.1), brk); ob.add(B(x - hw - 0.2, h + 1.2, z - 0.25, x + hw + 0.2, h + 1.35, z + 0.25), trim);
    ob.add(B(x - hw, h, z + 0.1, x + hw, h + 0.1, z + d), roofM);
    ob.add(B(x - 0.55, 0.35, z - 0.05, x + 0.55, 2.5, z - 0.02), M("crHDoor", "#5a3a26")); for (const wx of [-hw + 0.9, hw - 0.9]) ob.add(B(x + wx - 0.5, 1.0, z - 0.05, x + wx + 0.5, 2.6, z - 0.02), dark);
    BLOCKS.push([x - hw - 0.4, x + hw + 0.4, z - 0.4, z + d + 0.4]); }
  { const { x, z, hw, d, h } = HOUSE2, hm = lam("crClapY", () => ({ map: rep(planksHD(), 2, 1.5), color: "#e8d6a8" })), ob = t2;
    ob.add(B(x - hw - 0.1, -0.4, z - 0.1, x + hw + 0.1, 0.4, z + d + 0.1), stone); ob.add(B(x - hw, 0.4, z, x + hw, h, z + d, 2), hm);
    gableX(ob, x - hw, x + hw, z, z + d, h, 1.5, 0.3, roofM); for (const sx of [-1, 1]) gableEndX(ob, x + sx * hw, z, z + d, h, 1.5, hm);
    ob.add(B(x - 0.5, 0.4, z - 0.05, x + 0.5, 2.4, z - 0.02), M("crHDoor", "#5a3a26")); for (const wx of [-hw + 0.9, hw - 0.9]) ob.add(B(x + wx - 0.45, 1.1, z - 0.05, x + wx + 0.45, 2.3, z - 0.02), dark);
    BLOCKS.push([x - hw - 0.4, x + hw + 0.4, z - 0.4, z + d + 0.4]); }
  t2.build(town2, true);
  { const { x, z, w, h, y, yaw } = TSIGN, gy = groundY(x, z), tg = new THREE.Group(), tb = new Batch(); tg.position.set(x, 0, z); tg.rotation.y = yaw; old.add(tg);
    for (const sx of [-1, 1]) tb.add(B(sx * (w / 2 - 0.2) - 0.09, gy - 0.3, -0.09, sx * (w / 2 - 0.2) + 0.09, y + h / 2 + 0.15, 0.09), post);
    tb.add(B(-w / 2 - 0.08, y - h / 2 - 0.08, 0.03, w / 2 + 0.08, y + h / 2 + 0.08, 0.1), post); tb.build(tg, true);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex("KIMBERLEY", "", "#efe2c2", "#2a1f16", 1536, 384) })); sg.rotation.y = Math.PI; sg.position.set(0, y, -0.11); tg.add(sg); }

  // ---- loose goods set out where a shot asks for them (st.goods): crates, barrels and heaps of washed gravel (Crater review 3:
  // a bare lower third below the town and in front of the plant) ----
  const goods: Record<string, THREE.Group> = { town2 };
  { const bar = new THREE.CylinderGeometry(0.32, 0.32, 0.9, 12), hoop = M("crHoop", "#3a3430"), staves = M("crBarrel", "#8e5c34"), crate = M("crCrate", "#b08a5a"), grav = M("crGravel", "#a09482");
    const mk = (name: string, crates: number[][], barrels: number[][], heaps: number[][] = [], hc?: string) => { const gg = new THREE.Group(), gb = new Batch(); old.add(gg); goods[name] = gg; gg.visible = false;
      for (const [cx, cz, cy, sc] of crates) { const gy = groundY(cx, cz) + cy; gb.add(B(cx - 0.4 * sc, gy, cz - 0.4 * sc, cx + 0.4 * sc, gy + 0.8 * sc, cz + 0.4 * sc), crate);
        gb.add(B(cx - 0.42 * sc, gy + 0.36 * sc, cz - 0.42 * sc, cx + 0.42 * sc, gy + 0.44 * sc, cz + 0.42 * sc), post); }
      for (const [bx2, bz] of barrels) { const gy = groundY(bx2, bz), g = bar.clone(); g.translate(bx2, gy + 0.45, bz); gb.add(g, staves);
        for (const hy of [0.15, 0.75]) { const hg = new THREE.CylinderGeometry(0.335, 0.335, 0.06, 12); hg.translate(bx2, gy + hy, bz); gb.add(hg, hoop); } }
      for (const [hx, hz, r0, ht] of heaps) { const m = new THREE.SphereGeometry(r0, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); m.scale(1, ht / r0, 1); m.translate(hx, groundY(hx, hz) - 0.05, hz); gb.add(m, hc ? M("crGravelD", hc) : grav);
        // loose stones over the heap, so it reads as gravel and not a smooth mound
        for (let q = 0; q < 90; q++) { const a = rr(q * 1.7 + hx) * 6.28, rd = r0 * Math.sqrt(rr(q * 2.3 + hz)), st = 0.035 + 0.03 * rr(q * 4.1), ge = new THREE.IcosahedronGeometry(st, 0), hh = ht * Math.sqrt(Math.max(0, 1 - (rd / r0) ** 2));
          ge.translate(hx + Math.cos(a) * rd, groundY(hx, hz) - 0.05 + hh, hz + Math.sin(a) * rd); gb.add(ge, [M("crPeb1", "#7a6e60"), M("crPeb2", "#a89e8a"), M("crPeb3", "#5e564c")][q % 3]); } }
      gb.build(gg, true); };
    // the town: crates and barrels on the dirt in front of the KIMBERLEY sign
    // (Crater review 4: blank tan cubes cut by the frame edge read as blocks, and barrels hid a promoter's legs: nothing here)
    mk("town", [], []);
    // the hotel's porch: a crate stack and barrels by its steps
    mk("hotel", [[HOTEL.x + 4.6, HOTEL.z - 3.4, 0, 0.8], [HOTEL.x + 5.5, HOTEL.z - 3.3, 0, 0.7], [HOTEL.x + 5.0, HOTEL.z - 3.4, 0.64, 0.6]], [[HOTEL.x - 5.2, HOTEL.z - 3.4], [HOTEL.x - 5.9, HOTEL.z - 3.2], [HOTEL.x - 4.5, HOTEL.z - 3.0]]);
    // by plant 1's sorting table: the washed gravel shovelled out in heaps on the ground in front of it
    // (Crater review 4: these heaps read as round spiky balls: none)
    mk("sort", [], []);
    // plant 1's yard in front of its door (the fire shot from high): gravel heaps, a stack of crates, barrels
    mk("frontyard", [[PLANT1.x + 7.5, PLANT1.z - 15.5, 0, 1.2], [PLANT1.x + 8.6, PLANT1.z - 15.2, 0, 1.1], [PLANT1.x + 8.0, PLANT1.z - 15.4, 1.0, 1.0]],
      [[PLANT1.x - 6.2, PLANT1.z - 12.5], [PLANT1.x - 5.5, PLANT1.z - 12.0], [PLANT1.x - 6.6, PLANT1.z - 11.7], [PLANT1.x - 5.9, PLANT1.z - 11.3]],
      [[PLANT1.x - 2.5, PLANT1.z - 17.5, 2.4, 1.7], [PLANT1.x + 2.6, PLANT1.z - 19.0, 2.0, 1.4], [PLANT1.x - 7.0, PLANT1.z - 18.5, 1.7, 1.2]], "#6e6456");
    // in front of the boiler house: coal heaps and a stack of crates either side of the owners
    mk("engine", [[ENGINE.x + 4.4, ENGINE.z - 17.4, 0, 0.8], [ENGINE.x + 5.0, ENGINE.z - 17.1, 0, 0.7], [ENGINE.x + 4.7, ENGINE.z - 17.3, 0.64, 0.6]], [[ENGINE.x - 2.4, ENGINE.z - 16.6], [ENGINE.x - 2.9, ENGINE.z - 16.2]],
      [[ENGINE.x + 0.6, ENGINE.z - 19.8, 1.0, 0.45], [ENGINE.x - 1.4, ENGINE.z - 19.3, 0.8, 0.35]], "#2e2a28");
    // plant 1's yard by the road: heaps of washed gravel across the near ground, barrels and a crate beside them
    mk("yard", [], [], [[PLANT1.x + 3.4, PLANT1.z - 29.4, 1.0, 0.45], [PLANT1.x + 1.9, PLANT1.z - 29.7, 0.9, 0.35], [PLANT1.x + 0.3, PLANT1.z - 29.5, 1.1, 0.5]]);
    // the plant's yard at night, seen from the road (Crater review 4: a featureless dark lower third): a rail fence across the near
    // yard with a gate gap, and barrels by it
    mk("nightyard", [], [[PLANT1.x + 2.7, PLANT1.z - 25.6], [PLANT1.x + 3.4, PLANT1.z - 25.2]]);
    { const gg = goods.nightyard, fb = new Batch(), fz = PLANT1.z - 27.0;
      for (let px = PLANT1.x - 16; px <= PLANT1.x + 18; px += 2.1) { const gy = groundY(px, fz);
        fb.add(B(px - 0.07, gy - 0.3, fz - 0.07, px + 0.07, gy + 1.25, fz + 0.07), post);
        for (const ry of [0.55, 1.05]) fb.add(B(px, gy + ry - 0.05, fz - 0.04, px + 2.1, gy + ry + 0.05, fz + 0.04), post); }
      fb.build(gg, true); } }
  // (Crater review 4: the TO MURFREESBORO road sign's lettering was too small to read on a phone: it is gone, and the caption says
  // the name again)
  // ---- the two rival washing plants: a two-storey plank mill with a gable roof, an inclined conveyor gallery up to its
  // gable, a brick stack, heaps of washed gravel (round mounds), its company's sign; plant 1 has a sorting table in front
  // and the boiler house beside it (boiler, engine, flywheel under an open shed). Each has a whole and a burnt version ----
  const plants: PlantSet[] = [];
  // plant 1's sorting table: shown only where a shot asks for it (Crater review 2: at night it read as a ghostly see-through table)
  const table = new THREE.Group(); old.add(table); table.visible = false;
  // the boiler house, its own group: left out of the night and fire shots of the plants (Crater review 3: beside plant 1 it was
  // cut by the frame edge in every whole-plant shot)
  const engineG = new THREE.Group(); old.add(engineG);
  const engineFire: THREE.Vector3[] = [];
  for (const [P, name, k] of [[PLANT1, "DIAMOND MINING CO.", 0], [PLANT2, "OZARK DIAMOND MINES", 1]] as [typeof PLANT1, string, number][]) {
    const g = new THREE.Group(), whole = new THREE.Group(), burnt = new THREE.Group(); g.add(whole, burnt); old.add(g);
    g.position.set(P.x, farmY(P.x, P.z), P.z); g.rotation.y = P.yaw;
    const wb = new Batch(), bb = new Batch(), sh = new Batch();
    // the rivals look different (Crater review 1): plant 1 bare grey-brown planks under a grey tin roof, plant 2 barn red
    // under a dark green roof, its sign white on green
    const { hw, d, h } = P, plank = k === 0 ? lam("crPlank", () => ({ map: rep(planksHD(), 2, 2), color: "#8a6a4a" })) : lam("crPlank2", () => ({ map: rep(planksHD(), 2, 2), color: "#a8483a" })), tin = k === 0 ? M("crTin", "#6e6a6a") : M("crTin2", "#3e5a44"), char = M("crChar", "#2c2622"), charL = M("crCharL", "#4a3e34");
    // shared: the stone footing, the stack, the gravel heaps
    sh.add(B(-hw - 0.15, -0.5, -0.15, hw + 0.15, 0.4, d + 0.15), stone);
    { const brk2 = lam("crBrick", () => ({ map: rep(brick(), 3, 2), color: "#c88a70" })), c = new THREE.CylinderGeometry(0.55, 0.75, 15, 14); c.translate(hw + 2.2, 7.4, d - 2); sh.add(c, brk2); }
    for (let q = 0; q < 3; q++) { const r0 = 2.2 + 0.8 * q, gx = -hw + 1 - q * 4.2, gz = d + 4 + q * 1.5, m = new THREE.SphereGeometry(r0, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); m.scale(1.3, 0.55, 1); m.translate(gx, -0.1, gz); sh.add(m, M("crGravel", "#a09482")); }
    // whole: plank walls, gable roof of grey tin, windows (their glass glows in the fire), the conveyor gallery, the sign
    wb.add(B(-hw, 0.4, 0, hw, h, d, 2), plank); gableX(wb, -hw, hw, 0, d, h, 2.8, 0.4, tin); for (const sx of [-1, 1]) gableEndX(wb, sx * hw, 0, d, h, 2.8, plank);
    for (const wx of [-5.4, -2.2, 2.2, 5.4].filter((v) => Math.abs(v) < hw - 0.8)) for (const wy of [2.0, 5.2]) { wb.add(B(wx - 0.7, wy - 0.06 - 0.75, -0.1, wx + 0.7, wy - 0.75, 0), trim); }
    wb.add(B(-1.4, 0.4, -0.06, 1.4, 2.8, -0.02), M("crPDoor", "#5a4030"));
    const win = new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color("#ffffff") });
    for (const wx of [-5.4, -2.2, 2.2, 5.4].filter((v) => Math.abs(v) < hw - 0.8)) for (const wy of [2.0, 5.2]) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.4), win); pm.rotation.y = Math.PI; pm.position.set(wx, wy, -0.04); pm.layers.set(NOINK); whole.add(pm); }
    // windows on both gable ends too (the boiler house stands in front of plant 1's end wall)
    for (const sx of [-1, 1]) for (const wz of [2.5, d - 2.5]) for (const wy of [2.0, 5.2]) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.4), win); pm.rotation.y = sx * Math.PI / 2; pm.position.set(sx * (hw + 0.04), wy, wz); pm.layers.set(NOINK); whole.add(pm);
      wb.add(B(sx * hw - 0.02, wy - 0.85, wz - 0.75, sx * hw + sx * 0.1, wy - 0.75, wz + 0.75), trim); }
    // the company's sign high under the eaves (above the captions in a whole-building shot), big enough to read across the field at night (Crater review 2: the two signs could not be read in the
    // fire): a little self-lit so the moonlight and the fire do not wash it out
    { const tx = k === 0 ? signTex(name, "", "#efe2c2", "#2a1f16", 1536, 220) : signTex(name, "", "#2f4a3a", "#f4ecd6", 1536, 220);
      const sgm = new THREE.MeshLambertMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color("#686868") }); PLANT_SIGNS.push(sgm); const sg = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 1.32), sgm); sg.rotation.y = Math.PI; sg.position.set(0, h - 0.8, -0.09); whole.add(sg);
      wb.add(B(-4.75, h - 1.54, -0.05, 4.75, h - 0.06, -0.02), M("crSignBk", "#2a1f16")); }
    // burnt: charred stumps of the walls at uneven heights, black posts, a fallen roof slab, the stack still standing
    for (let q = 0; q < 14; q++) { const u = q / 13, px = -hw + u * 2 * hw, ht = 0.6 + 2.6 * rr(q * 3.1 + k), w2 = 0.12 + 0.1 * rr(q);
      bb.add(B(px - w2, 0.4, -0.1, px + w2, 0.4 + ht, 0.1), q % 3 ? char : charL); bb.add(B(px - w2, 0.4, d - 0.1, px + w2, 0.4 + 0.5 * ht + 0.3, d + 0.1), char); }
    for (let q = 0; q < 6; q++) { const pz = (q / 5) * d, ht = 0.8 + 2 * rr(q * 7.7 + k); for (const sx of [-1, 1]) bb.add(B(sx * hw - 0.12, 0.4, pz - 0.12, sx * hw + 0.12, 0.4 + ht, pz + 0.12), char); }
    for (let q = 0; q < 26; q++) { const g2 = new THREE.BoxGeometry(1.2 + 2.4 * rr(q), 0.12, 0.25 + 0.3 * rr(q * 2)); g2.rotateY(rr(q * 3) * 3); g2.rotateZ((rr(q * 4) - 0.5) * 0.5); g2.translate(-hw + 1 + rr(q * 5) * (2 * hw - 2), 0.5 + 0.2 * rr(q * 6), 0.6 + rr(q * 7) * (d - 1.2)); bb.add(g2, q % 2 ? char : charL); }
    { const s2 = new THREE.BoxGeometry(2 * hw - 3, 0.1, d * 0.6); s2.rotateZ(0.12); s2.rotateX(0.08); s2.translate(0.5, 1.1, d * 0.55); bb.add(s2, tin); }
    sh.build(g, true); wb.build(whole, true); bb.build(burnt, true); burnt.visible = false;
    // fire anchors (world points), from place.ts so the story can aim at them too
    const wf = plantFire(k).map(([x, y, z]) => V(x - SET.farm[0], y - SET.farm[1], z - SET.farm[2]));
    // a closed board across plant 1's door
    let closed: THREE.Group | undefined;
    if (k === 0) { closed = new THREE.Group(); whole.add(closed); closed.visible = false; const cb = new Batch();
      for (const yy of [0.9, 2.6]) { const pl = new THREE.BoxGeometry(3.4, 0.22, 0.06); pl.rotateZ(yy < 2 ? 0.12 : -0.1); pl.translate(0, yy, -0.1); cb.add(pl, M("crBoardPl", "#a88a62")); }
      cb.build(closed, true);
      const cs = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.9), new THREE.MeshLambertMaterial({ map: signTex("CLOSED", "", "#f2ead6", "#b8282a", 1024, 384) })); cs.rotation.y = Math.PI; cs.position.set(0, 1.75, -0.14); closed.add(cs); }
    plants.push({ g, win, fire: wf, closed, burnt, whole });
    // nobody stands in a plant
    BLOCKS.push([P.x - hw - 14, P.x + hw + 0.5, P.z - 0.6, P.z + d + 0.6]);
    // ---- plant 1's sorting table in front, screen left of the door; and its boiler house screen right ----
    if (k === 0) {
      const tb = new Batch(), tx = P.x + 4.2, tz = P.z - 3.0;
      tb.add(B(tx - 1.1, 0.86, tz - 0.5, tx + 1.1, 0.92, tz + 0.5), wood); tb.add(B(tx - 1.12, 0.92, tz - 0.52, tx + 1.12, 0.98, tz - 0.46), wood); tb.add(B(tx - 1.12, 0.92, tz + 0.46, tx + 1.12, 0.98, tz + 0.52), wood);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.add(B(tx + sx * 1.0 - 0.05, -0.1, tz + sz * 0.4 - 0.05, tx + sx * 1.0 + 0.05, 0.86, tz + sz * 0.4 + 0.05), wood);
      // a low pile of washed gravel on the table (small irregular stones)
      for (let q = 0; q < 260; q++) { const a = rr(q * 1.3) * 6.28, rd = 0.55 * Math.sqrt(rr(q * 2.7)), gx = tx + 0.35 + Math.cos(a) * rd * 1.3, gz = tz + Math.sin(a) * rd * 0.6, r = 0.018 + 0.02 * rr(q * 3.9), ge = new THREE.IcosahedronGeometry(r, 0); ge.translate(gx, 0.93 + r * 0.6 + 0.04 * (1 - rd / 0.55), gz); tb.add(ge, [M("crPeb1", "#7a6e60"), M("crPeb2", "#a89e8a"), M("crPeb3", "#5e564c")][q % 3]); }
      // (Crater review 3: standing at the back his feet showed in front of the table): the sorter stands at the table's end
      // (Crater review 4: the sorting table had nothing saying where it was): a SORTING board on the plant's wall behind it, between
      // the windows, lettered big enough to read on a phone
      { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.91), new THREE.MeshLambertMaterial({ map: signTex("SORTING", "", "#efe2c2", "#2a1f16", 1536, 500) })); sg.rotation.y = Math.PI; sg.position.set(P.x + 3.8, 2.5, P.z - 0.07); table.add(sg);
        tb.add(B(P.x + 3.8 - 1.46, 2.5 - 0.51, P.z - 0.06, P.x + 3.8 + 1.46, 2.5 + 0.51, P.z - 0.01), post); }
      tb.build(table, true); BLOCKS.push([tx - 1.3, tx + 1.3, tz - 0.6, tz + 0.6]);
      // the boiler house: an open-fronted shed (posts, a roof), the boiler (a long cylinder on brick), a flywheel with spokes
      const eb = new Batch(), ex = ENGINE.x, ez = ENGINE.z, iron = M("crIron", "#3a3a3e"), red = M("crIronR", "#6a3a2e");
      for (const [px, pz] of [[-3.2, -2.2], [3.2, -2.2], [-3.2, 2.6], [3.2, 2.6]]) eb.add(B(ex + px - 0.12, -0.2, ez + pz - 0.12, ex + px + 0.12, 3.8, ez + pz + 0.12), post);
      { const rf = new THREE.BoxGeometry(7.2, 0.15, 5.6); rf.rotateX(0.12); rf.translate(ex, 4.0, ez + 0.2); eb.add(rf, M("crShedRoof", "#3e3634")); } // old dark tin (Crater review 3: the burning roof was a pale unburnt slab)
      eb.add(B(ex + 3.2, -0.2, ez + 2.5, ex - 3.2, 3.8, ez + 2.7), lam("crShedW", () => ({ map: rep(planksHD(), 2, 2), color: "#6e4a2e" })));
      eb.add(B(ex - 0.2, 0, ez - 0.2, ex + 2.8, 0.7, ez + 1.6), lam("crBrick", () => ({ map: rep(brick(), 3, 2), color: "#c88a70" })));
      { const c = new THREE.CylinderGeometry(0.75, 0.75, 3.2, 20); c.rotateZ(Math.PI / 2); c.translate(ex + 1.3, 1.45, ez + 0.7); eb.add(c, iron); const c2 = new THREE.CylinderGeometry(0.2, 0.2, 2.6, 10); c2.translate(ex + 2.3, 3.2, ez + 0.7); eb.add(c2, iron); }
      { const fx = ex - 1.6, fz = ez - 0.3, fy = 1.35, R = 1.15; const rim = new THREE.TorusGeometry(R, 0.11, 8, 32); rim.translate(fx, fy, fz); eb.add(rim, red);
        for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2, sp = new THREE.BoxGeometry(R * 2, 0.06, 0.06); sp.rotateZ(a); sp.translate(fx, fy, fz); eb.add(sp, red); }
        eb.add(B(fx - 0.25, -0.1, fz + 0.2, fx + 0.25, fy, fz + 0.5), iron); eb.add(B(fx + 0.3, 0, fz + 0.1, fx + 1.5, 0.9, fz + 0.9), iron);
      }
      for (const [x, y, z] of engineFire_()) engineFire.push(V(x - SET.farm[0], y - SET.farm[1], z - SET.farm[2]));
      eb.build(engineG, true); BLOCKS.push([ex - 3.4, ex + 3.4, ez - 2.4, ez + 2.8]);
    }
  }

  // ---- today: the park's sign at the field's edge and the fee booth by the road ----
  const park = new THREE.Group(); G.add(park); park.visible = false;
  { const pb = new Batch(), { x, z, w, h, y } = PSIGN, brown = M("crParkBrown", "#5a3e2a");
    for (const sx of [-1, 1]) pb.add(B(x + sx * (w / 2 - 0.25) - 0.12, groundY(x, z) - 0.3, z - 0.12, x + sx * (w / 2 - 0.25) + 0.12, y + h / 2 + 0.2, z + 0.12), brown);
    pb.add(B(x - w / 2 - 0.1, y - h / 2 - 0.1, z + 0.04, x + w / 2 + 0.1, y + h / 2 + 0.1, z + 0.14), brown);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex("CRATER OF DIAMONDS", "STATE PARK", "#6a4a30", "#f2e8c8", 1536, 500) })); sg.rotation.y = Math.PI; sg.position.set(x, y, z - 0.14); park.add(sg);
    // the booth: a small hut, a counter window toward the road (-z), a pitched roof
    const bx = BOOTH.x, bz = BOOTH.z, bw = 1.4, bd = 1.3;
    pb.add(B(bx - bw, groundY(bx, bz) - 0.2, bz, bx + bw, 2.5, bz + 2 * bd), white);
    pb.add(B(bx - 1.0, 1.0, bz - 0.06, bx + 1.0, 2.1, bz - 0.02), M("crBoothIn", "#8a7458"));
    pb.add(B(bx - 1.15, 0.95, bz - 0.5, bx + 1.15, 1.02, bz), wood);
    // the counter's front panel: the ranger stands behind it, in the window
    pb.add(B(bx - 1.15, groundY(bx, bz) - 0.2, bz - 0.5, bx + 1.15, 0.95, bz - 0.44), white);
    gableX(pb, bx - bw, bx + bw, bz, bz + 2 * bd, 2.5, 0.9, 0.25, M("crBoothRoof", "#3e5a44"));
    for (const sx of [-1, 1]) gableEndX(pb, bx + sx * bw, bz, bz + 2 * bd, 2.5, 0.9, white);
    // the booth says what it is (Crater review 2): a sign over its window
    { const bs = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.36), new THREE.MeshLambertMaterial({ map: signTex("PARK ADMISSION", "", "#3e5a44", "#f2e8c8", 1536, 280) })); bs.rotation.y = Math.PI; bs.position.set(bx, 2.29, bz - 0.04); park.add(bs); }
    pb.build(park, true); BLOCKS.push([bx - bw - 0.3, bx + bw + 0.3, bz - 0.02, bz + 2 * bd + 0.3]); }
  const skies = { day: skyCyl(G, daySkyTex(), "#3d7ac2", 50, 60, 1600, 1100, -260), night: skyCyl(G, nightSkyTex(), "#2c3c70", 50, 60, 1599, 1100, -260) };
  b.build(G, true); ob.build(old, true); noInk(G);
  // grass everywhere but the field, the road, the pads and the buildings
  // every edge of the grass is ragged (a per-blade jitter of up to 0.9 m): a straight cut edge reads as a carpet (Crater review 2)
  const turf = (x: number, z: number) => { const j = 0.9 * rr(Math.floor(x * 7.3) * 31.7 + Math.floor(z * 7.9) * 3.1);
    if (inField(x, z) || (x > FIELD.x0 - 1.2 + j && x < FIELD.x1 + 1.2 - j && z > FIELD.z0 - 1.2 + j && z < FIELD.z1 + 1.2 - j)) return null;
    if (Math.abs(z - ROAD.z - 0.4 * Math.sin(x * 0.02)) < ROAD.hw + 0.2 + j) return null;
    // the town's dirt square runs out from the buildings past the road (Crater review 3: a bare lawn filled the town's lower third)
    if (Math.abs(x - TOWN.x) < 31 - j && z > -52 + j && z < TOWN.z + 9) return null;
    // plant 1's yard runs down to the road (Crater review 3: the near lawn was a bare lower third in front of the plant)
    if (Math.abs(x - PLANT1.x + 4) < 25 && z > ROAD.z + ROAD.hw - 0.5 - j && z < PLANT1.z + 14) return null;
    if (Math.abs(x - PLANT2.x) < 17 && Math.abs(z - PLANT2.z) < 15) return null;
    if (Math.abs(x - HOUSE.x) < 9 && Math.abs(z - HOUSE.z + 4) < 6) return null;
    for (const [x0, x1, z0, z1] of BLOCKS) if (x > x0 && x < x1 && z > z0 && z < z1) return null; return groundY(x, z) + 0.01; };
  return { group: G, turf, skies, park, old, plants, engineFire, table, goods, engine: engineG, house: houseG };
}

// =====================================================================================================================
export type RoomKind = "office" | "board";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; win: THREE.PointLight; lamp: THREE.PointLight; desk: THREE.Group };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { office: new THREE.Group(), board: new THREE.Group() } as Record<RoomKind, THREE.Group>, desk = new THREE.Group();
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("crRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("crRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("crRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM);
    bb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.9, z1), darkOak); };
  // ---- the office: pale green walls, a tall window (screen left), a bookcase (screen right), the desk with papers and a lamp ----
  { const R = dress.office, rb = new Batch(); walls(rb, M("crOfWall", "#b4bca2"), M("crOfCeil", "#e8e0cc"));
    const wx = 2.7, wd = 1.5, ht = 1.9, wy = 1.95, trim = M("crOfTrim", "#efe8d8");
    // glass, not a glowing blank panel (Crater review 2): the painted pane, lit a little brighter than the wall
    const wt = windowTex().clone(); wt.repeat.set(1, 1); wt.needsUpdate = true;
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: wt, color: new THREE.Color(1.12, 1.12, 1.12) })); wn.rotation.y = Math.PI; wn.position.set(ox + wx, wy, z1 - 0.04); R.add(wn);
    for (let k = 1; k < 3; k++) rb.add(B(ox + wx - wd / 2 + (k * wd) / 3 - 0.03, wy - ht / 2, z1 - 0.07, ox + wx - wd / 2 + (k * wd) / 3 + 0.03, wy + ht / 2, z1 - 0.045), trim);
    rb.add(B(ox + wx - wd / 2, wy - 0.03, z1 - 0.07, ox + wx + wd / 2, wy + 0.03, z1 - 0.045), trim); rb.add(B(ox + wx - wd / 2 - 0.08, wy - ht / 2 - 0.08, z1 - 0.1, ox + wx + wd / 2 + 0.08, wy - ht / 2, z1 - 0.02), trim);
    // bookcase
    { const bx = ox - 2.9; rb.add(B(bx - 0.75, 0, z1 - 0.45, bx + 0.75, 2.3, z1 - 0.05), darkOak);
      for (let s = 0; s < 4; s++) { const y = 0.25 + s * 0.52; for (let q = 0; q < 12; q++) { const bw = 0.06 + 0.04 * rr(q + s * 13), bh = 0.3 + 0.12 * rr(q * 3 + s); rb.add(B(bx - 0.68 + q * 0.115, y, z1 - 0.48, bx - 0.68 + q * 0.115 + bw, y + bh, z1 - 0.2), M("crBook" + (q % 4), ["#7a2a24", "#2a4a6a", "#3a5a3a", "#8a6a3a"][q % 4])); } } }
    // the desk: a top on two pedestals, papers on it lying flat, a lamp
    const db = new Batch();
    const dx = ox + DESK.x, dz = DESK.z, dy = DESK.y;
    db.add(B(dx - DESK.w / 2, dy - 0.05, dz - DESK.d / 2, dx + DESK.w / 2, dy, dz + DESK.d / 2), oak);
    for (const sx of [-1, 1]) db.add(B(dx + sx * (DESK.w / 2 - 0.25) - 0.22, 0, dz - DESK.d / 2 + 0.04, dx + sx * (DESK.w / 2 - 0.25) + 0.22, dy - 0.05, dz + DESK.d / 2 - 0.04), darkOak);
    db.add(B(dx - 0.3, dy, dz - 0.05, dx + 0.05, dy + 0.006, dz + 0.3), M("crPaper", "#f2ead6")); db.add(B(dx + 0.25, dy, dz - 0.1, dx + 0.55, dy + 0.006, dz + 0.25), M("crPaper2", "#ece2c8"));
    db.add(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 14).translate(dx + 0.7, dy + 0.02, dz + 0.2), M("crLampB", "#2a3a2a")); db.add(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8).translate(dx + 0.7, dy + 0.22, dz + 0.2), M("crLampB", "#2a3a2a"));
    db.add(new THREE.ConeGeometry(0.16, 0.14, 16, 1, true).translate(dx + 0.7, dy + 0.46, dz + 0.2), M("crLampS", "#2e5a3a", { side: THREE.DoubleSide }));
    db.build(desk, true); R.add(desk);
    rb.build(R, true); }
  // ---- the board: plastered wall, a framed cork board ----
  { const R = dress.board, rb = new Batch(); walls(rb, M("crBdWall", "#d8d0bc"), M("crBdCeil", "#efe8d8"));
    rb.add(B(ox + BOARD.x - BOARD.w / 2 - 0.1, BOARD.y - BOARD.h / 2 - 0.1, z1 - 0.12, ox + BOARD.x + BOARD.w / 2 + 0.1, BOARD.y + BOARD.h / 2 + 0.1, z1 - 0.04), darkOak);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshLambertMaterial({ map: boardTex() })); mp.rotation.y = Math.PI; mp.position.set(ox + BOARD.x, BOARD.y, z1 - 0.13); R.add(mp);
    // a long table in the near foreground with the syndicate's papers and stacks of banknotes on it (Crater review 3: blank
    // floor filled the lower frame)
    { const tz = z1 - 4.5, ty = 0.8, tw = 2.6, td = 0.8, cash = M("crCashStk", "#5e8a5a"), band = M("crCashBand", "#efe6cc");
      rb.add(B(ox - tw / 2, ty - 0.06, tz - td / 2, ox + tw / 2, ty, tz + td / 2), oak);
      rb.add(B(ox - tw / 2 + 0.02, 0, tz - td / 2 + 0.02, ox + tw / 2 - 0.02, ty - 0.06, tz - td / 2 + 0.06), oak); // a solid front panel to the floor
      for (const px of [-0.85, 0, 0.85]) rb.add(B(ox + px - 0.36, 0.12, tz - td / 2 - 0.0, ox + px + 0.36, ty - 0.18, tz - td / 2 + 0.02), darkOak); // its panels
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(ox + sx * (tw / 2 - 0.1) - 0.05, 0, tz + sz * (td / 2 - 0.1) - 0.05, ox + sx * (tw / 2 - 0.1) + 0.05, ty - 0.06, tz + sz * (td / 2 - 0.1) + 0.05), darkOak);
      for (const [cx, cz, n] of [[0.55, -0.12, 3], [0.82, 0.05, 2], [0.62, 0.16, 1], [-0.7, -0.05, 2]] as number[][]) for (let k = 0; k < n; k++) {
        rb.add(B(ox + cx - 0.1, ty + k * 0.05, tz + cz - 0.05, ox + cx + 0.1, ty + (k + 1) * 0.05 - 0.004, tz + cz + 0.05), cash);
        rb.add(B(ox + cx - 0.025, ty + k * 0.05, tz + cz - 0.052, ox + cx + 0.025, ty + (k + 1) * 0.05 - 0.002, tz + cz + 0.052), band); }
      rb.add(B(ox - 0.35, ty, tz - 0.2, ox + 0.05, ty + 0.006, tz + 0.15), M("crPaper", "#f2ead6")); rb.add(B(ox - 0.15, ty + 0.006, tz - 0.1, ox + 0.2, ty + 0.012, tz + 0.22), M("crPaper2", "#ece2c8")); }
    rb.build(R, true); }
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox + 1.6, 2.5, 1.0); G.add(win);
  const lamp = new THREE.PointLight("#ffe0a8", 0, 10, 1.2); lamp.position.set(ox - 0.5, h - 0.7, -0.6); G.add(lamp);
  noInk(G);
  return { group: G, dress, win, lamp, desk };
}
