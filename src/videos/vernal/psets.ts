// The Plymouth sets (place.ts says where): the shore with the Rock's harbour, the town (square, liberty pole, Pilgrim Hall, the
// Harlow house's doorstep) and one plain room. Background rules: sets carry no ink line (NOINK), ground shaded per pixel in world
// space (soft value noise, no tiled bitmap), skies closed, water never one flat colour, nothing floats, no flat black holes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET, ROOM, DESK, CANOPY, POLE, HALL, HOUSE, WATER_Y, shoreY } from "./place";
import { rep } from "./cpaint";
import { NOISE, noInk, skyCyl, sheet, pines, lin, rr, addHouse, HOUSES, HouseSpec } from "./ssets";
import { graniteTex } from "./lpaint";
import { flagTex, hallSignTex, canopyStoneTex } from "./ppaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom);

/** ground shaded per pixel: a base colour mottled by soft value noise in world space, `extra` GLSL may set `path` (0..1) */
const groundMat = (key: string, a: string, b: string, pathCol: string, paths = "") => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.08), n2 = hbF(p * 0.8 + 4.0);
    vec3 c = mix(${lin(a)}, ${lin(b)}, smoothstep(0.3, 0.8, n));
    float path = 0.0; float wet = 0.0; ${paths}
    c = mix(c, ${lin(pathCol)} * (0.92 + 0.12 * n2), path * 0.9);
    c *= 1.0 - 0.32 * wet;
    diffuseColor.rgb *= c * (0.9 + 0.14 * n2);
  }`); };
  return m; };

/** moving water: the harbour's own colour, soft swells and fine ripples in world space, sun glints, the sky's sheen at a grazing
 *  view, a thin broken line of foam where it meets the sand; uT is the time in seconds */
export const WATERU = { uT: { value: 0 }, uWY: { value: WATER_Y } };
const waterMat = (deep: string, sheen: string) => { const m = new THREE.MeshLambertMaterial({ color: deep });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = WATERU.uT; sh.uniforms.uWY = WATERU.uWY;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uT; uniform float uWY; varying vec3 vSgP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vSgP.xz; float t = uT;
    float sw = hbF(vec2(p.x * 0.08 + t * 0.05, p.y * 0.2)), rp = hbF(vec2(p.x * 0.9 - t * 0.3, p.y * 1.6 + t * 0.4));
    float w = fwidth(p.x * 0.9) + fwidth(p.y * 1.6), fine = 1.0 - smoothstep(0.3, 1.0, w);
    vec3 Vv = normalize(cameraPosition - vSgP); float graze = pow(1.0 - abs(Vv.y), 3.0);
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.85 + 0.3 * sw), ${lin(sheen)}, 0.42 * graze + 0.12 * sw);
    float crest = smoothstep(0.62, 0.78, rp) * fine; diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(sheen)} * 1.15, 0.35 * crest);
    float gl = smoothstep(0.8, 0.9, hbF(vec2(p.x * 2.1 + t * 0.4, p.y * 6.0 - t * 0.3))) * fine; diffuseColor.rgb += vec3(0.22) * gl;
    // the shallows over the sand: lighter and greener near the waterline, a soft broken foam line right at it
    float depth = uWY - (-0.03 * (p.y - ${SET.shore[2].toFixed(1)}) - 0.0012 * pow(max(0.0, p.y - ${SET.shore[2].toFixed(1)}), 2.0));
    float sh2 = 1.0 - smoothstep(0.0, 0.7, -depth); diffuseColor.rgb = mix(diffuseColor.rgb, ${lin("#8aa49a")}, 0.45 * sh2);
    float foam = (1.0 - smoothstep(0.0, 0.07, abs(depth + 0.02 + 0.03 * sin(p.x * 0.7 + t * 0.8)))) * smoothstep(0.35, 0.6, hbF(vec2(p.x * 0.6 + t * 0.2, t * 0.1)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.94, 0.95), 0.7 * foam * fine);
  }`); };
  m.customProgramCacheKey = () => "plyWater" + deep;
  return m; };

export type ShoreSet = { group: THREE.Group; canopy: THREE.Group; water: THREE.Mesh };
/** the beach (sand, wet near the water), the harbour, the far shore across the bay (a low green ridge and a pale sand spit), a
 *  few far houses up the slope behind the beach (kept out of the cameras looking toward the water); the canopy round the Rock */
export function buildShore(): ShoreSet {
  const G = new THREE.Group(), ox = SET.shore[0], oz = SET.shore[2];
  let water!: THREE.Mesh;
  skyCyl(G, "old", "#7a96b8", ox, oz, 1400, 700, -100);
  G.add(sheet(ox, -300, 300, -200, 60, 1.0, (x, z) => shoreY(x, z), groundMat("plySand", "#c8b48e", "#b8a27a", "#a89474", `wet = 1.0 - smoothstep(-0.05, 0.25, vHbP.y - (${WATER_Y.toFixed(3)}) - 0.12 * hbN(p * 0.5));`)));
  { const g = new THREE.PlaneGeometry(4000, 2400, 1, 1); g.rotateX(-Math.PI / 2); g.translate(ox, WATER_Y, oz + 1200 - 2);
    water = new THREE.Mesh(g, waterMat("#3e5e66", "#a8bcc8")); water.receiveShadow = false; G.add(water); }
  // the far shore: a long low ridge with soft rises, green-brown, its foot in the water; a pale spit of sand along its front
  { const sh = sheet(ox, -1600, 1600, 520, 760, 20, (x, z) => { const k = (z - 520) / 240; return WATER_Y - 2 + Math.sin(Math.min(1, k) * Math.PI) * (14 + 10 * Math.sin(x * 0.004) + 6 * Math.sin(x * 0.011 + 1.3)); },
      groundMat("plyFar", "#6a7448", "#7e7a50", "#c8b896", `path = 1.0 - smoothstep(0.0, 4.0, vHbP.y - (${(WATER_Y - 1).toFixed(2)}));`));
    sh.position.z = oz; G.add(sh); }
  pines(G, Array.from({ length: 260 }, (_, i) => { const x = (rr(i) - 0.5) * 2600, z = 600 + rr(i + 3) * 120; return [ox + x, WATER_Y + 8 + 10 * rr(i + 5), oz + z, 1.4 + rr(i + 1) * 0.8] as [number, number, number, number]; }), "S");
  // the canopy: four square granite piers on a low stone platform round the Rock, a segmental stone arch (cut voussoirs, a keystone,
  // impost blocks) on each of the four sides, a deep cornice with a stone soffit, a hipped stone roof
  const canopy = new THREE.Group(); G.add(canopy);
  { const rb = new Batch(), C = CANOPY, cx = ox + C.x, cz = oz + C.z, hw = C.w / 2, p = C.pier, y0 = shoreY(C.x, C.z - hw) - 0.2;
    const gran = lam("plyCanG2", () => ({ map: rep(canopyStoneTex(), 1 / 3.6, 1 / 3.6) })), pale = M("plyCanP", "#c8c2b4"), vA = M("plyCanVa", "#cfcabe"), vB = M("plyCanVb", "#b4afa2");
    const SPR = C.h - 1.35, a = hw - p, rise = 0.85, wv = 0.3, NV = 11;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = cx + sx * (hw - p / 2), z = cz + sz * (hw - p / 2); rb.add(B(x - p / 2, y0, z - p / 2, x + p / 2, C.h, z + p / 2, 3.6), gran);
      rb.add(B(x - p / 2 - 0.1, y0, z - p / 2 - 0.1, x + p / 2 + 0.1, y0 + 0.7, z + p / 2 + 0.1), pale); rb.add(B(x - p / 2 - 0.08, C.h - 0.3, z - p / 2 - 0.08, x + p / 2 + 0.08, C.h, z + p / 2 + 0.08), pale); }
    // each side: a spandrel wall above a segmental arch opening (the curve bulges UP: spring line at SPR, crown at SPR + rise), a ring of cut
    // wedge stones round the opening (alternating tone, thin gaps = joints, a taller keystone) and a pale impost block at each spring
    for (const [ax, az, along] of [[0, -1, "x"], [0, 1, "x"], [-1, 0, "z"], [1, 0, "z"]] as [number, number, string][]) {
      const put = (g: THREE.BufferGeometry, m: THREE.Material) => { g.translate(0, 0, 0); if (along === "z") g.rotateY(Math.PI / 2); g.translate(cx + ax * (hw - 0.25), 0, cz + az * (hw - 0.25)); rb.add(g, m); };
      const sp = new THREE.Shape(); sp.moveTo(-a, SPR); for (let i = 0; i <= 48; i++) { const t = Math.PI - (i / 48) * Math.PI; sp.lineTo(a * Math.cos(t), SPR + rise * Math.sin(t)); }
      sp.lineTo(a, C.h); sp.lineTo(-a, C.h); sp.lineTo(-a, SPR);
      const sg = new THREE.ExtrudeGeometry(sp, { depth: 0.5, bevelEnabled: false, curveSegments: 4 }); sg.translate(0, 0, -0.25);
      { const uv = sg.attributes.uv as THREE.BufferAttribute, ps = sg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) + 1.3, ps.getY(i)); }
      put(sg, gran);
      for (let i = 0; i < NV; i++) { const key = i === (NV - 1) / 2, t0 = Math.PI - (i / NV) * Math.PI, t1 = Math.PI - ((i + 1) / NV) * Math.PI, ex = key ? 0.14 : 0;
        const pts: [number, number][] = [[a * Math.cos(t0), SPR + rise * Math.sin(t0)], [a * Math.cos(t1), SPR + rise * Math.sin(t1)], [(a + wv + ex) * Math.cos(t1), SPR + (rise + wv + ex) * Math.sin(t1)], [(a + wv + ex) * Math.cos(t0), SPR + (rise + wv + ex) * Math.sin(t0)]];
        const mx = pts.reduce((q, r) => q + r[0], 0) / 4, my = pts.reduce((q, r) => q + r[1], 0) / 4, sh = new THREE.Shape();
        pts.forEach(([x, y], k) => { const dx = mx - x, dy = my - y, l = Math.hypot(dx, dy) || 1, X = x + (dx / l) * 0.014, Y = y + (dy / l) * 0.014; if (k) sh.lineTo(X, Y); else sh.moveTo(X, Y); });
        const vg = new THREE.ExtrudeGeometry(sh, { depth: 0.56, bevelEnabled: false }); vg.translate(0, 0, -0.28); put(vg, key ? vA : i % 2 ? vB : vA); }
      for (const sgn of [-1, 1]) { const ib = B(sgn * a - 0.14, SPR - 0.14, -0.3, sgn * a + 0.14, SPR + 0.08, 0.3); put(ib, pale); } }
    rb.add(B(cx - hw - 0.3, C.h, cz - hw - 0.3, cx + hw + 0.3, C.h + 0.55, cz + hw + 0.3, 0, true), pale);
    { const r = new THREE.ConeGeometry((hw + 0.3) * Math.SQRT2, 2.4, 4, 1); r.rotateY(Math.PI / 4); r.translate(cx, C.h + 0.55 + 1.2, cz); rb.add(r, M("plyCanR", "#9a9488")); }
    // the stone platform under it
    rb.add(B(cx - hw - 0.4, y0 - 0.3, cz - hw - 0.4, cx + hw + 0.4, y0 + 0.08, cz + hw + 0.4), M("plyCanF", "#a8a294"));
    rb.build(canopy, true); }
  noInk(G); return { group: G, canopy, water };
}

export type TownSet = { group: THREE.Group };
/** the town: a packed-earth square and road, frame houses round the square, the liberty pole (a tall mast with a striped flag),
 *  Pilgrim Hall (a granite front: steps, four columns, a pediment) along the road, the Harlow house's door and doorstep */
export function buildTown(): TownSet {
  const G = new THREE.Group(), ox = SET.town[0], rb = new Batch();
  skyCyl(G, "old", "#7a96b8", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, groundMat("plyTownG", "#7a8450", "#8e8a58", "#a8946e", `{ float z = p.y; float rd = 1.0 - smoothstep(4.0, 4.6, abs(z) + 0.3 * (hbN(p * 0.4) - 0.5));
      vec2 q = p - vec2(${(ox + POLE.x).toFixed(1)}, ${POLE.z.toFixed(1)}); float sq = 1.0 - smoothstep(13.0, 14.0, length(q * vec2(0.8, 1.0)) + 0.6 * hbN(p * 0.3));
      // a worn dirt footpath from the road up to the Harlow house's door (the doorstep shot's foreground)
      float hp = (1.0 - smoothstep(0.55, 1.15, abs(p.x - ${(ox + HOUSE.x).toFixed(1)} + 0.35 * (hbN(p * 0.7) - 0.5)))) * smoothstep(3.0, 4.8, z) * (1.0 - smoothstep(13.0, 13.9, z));
      path = max(max(rd, sq), hp); }`)));
  // houses round the square (no porches: 18th-century fronts), and along the road
  const old = (k: number, seed: number): HouseSpec => ({ ...HOUSES[k], porch: false, seed });
  for (const [x, k, z, s] of [[-22, 5, 26, 41], [22, 3, 26, 44], [-34, 1, 22, 45], [34, 4, 22, 46], [-4.2, 3, 30, 51], [4.4, 0, 31, 52]] as [number, number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), old(k, s));
  for (const [x, k, z, s] of [[-130, 2, 18, 47], [-16, 0, 16, 48], [40, 5, 16, 49], [80, 1, 18, 50]] as [number, number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), old(k, s));
  // the liberty pole: a tall tapered mast with a crosstree near the top
  { const pc = M("plyPole", "#8a6a48"), x = ox + POLE.x, z = POLE.z; rb.add(new THREE.CylinderGeometry(0.09, 0.2, POLE.h, 12).translate(x, POLE.h / 2, z), pc);
    rb.add(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8).rotateZ(Math.PI / 2).translate(x + 0.9, POLE.h - 0.55, z), pc);
    rb.add(new THREE.SphereGeometry(0.16, 12, 10).translate(x, POLE.h + 0.1, z), M("plyBall", "#d8b04a")); }
  // Pilgrim Hall: a granite front set back from the road on a lawn: a base, steps, four columns, an entablature and pediment
  { const H = HALL, x = ox + H.x, z = H.z, hw = H.w / 2, gran = lam("plyHallG", () => ({ map: rep(graniteTex("hl", 4, 3, "#c4beb0"), 2, 1) })), pale = M("plyHallP", "#d4ceC0".toLowerCase());
    rb.add(B(x - hw, 0, z + 2.2, x + hw, H.h - 2.6, z + H.d), gran);
    for (let k = 0; k < 4; k++) rb.add(B(x - hw + 0.4, k * 0.22, z - 0.6 + k * 0.5, x + hw - 0.4, (k + 1) * 0.22, z + 2.2), pale);
    const cy0 = 0.88, cy1 = H.h - 2.6; for (let k = 0; k < 4; k++) { const cxk = x - hw + 1.8 + k * (H.w - 3.6) / 3; rb.add(new THREE.CylinderGeometry(0.42, 0.48, cy1 - cy0, 16).translate(cxk, (cy0 + cy1) / 2, z + 0.9), pale);
      rb.add(B(cxk - 0.6, cy1 - 0.2, z + 0.3, cxk + 0.6, cy1, z + 1.5), pale); }
    rb.add(B(x - hw - 0.2, cy1, z + 0.1, x + hw + 0.2, cy1 + 0.9, z + H.d), pale);
    { const sh = new THREE.Shape([new THREE.Vector2(-hw - 0.3, 0), new THREE.Vector2(hw + 0.3, 0), new THREE.Vector2(0, 2.0)]), g = new THREE.ExtrudeGeometry(sh, { depth: H.d - 0.1, bevelEnabled: false }); g.translate(x, cy1 + 0.9, z + 0.1); rb.add(g, gran); }
    // the door between the middle columns: a frame, two panelled leaves, a fanlight
    rb.add(B(x - 1.2, cy0, z + 2.15, x + 1.2, 4.4, z + 2.25), M("plyHallDF", "#e8e2d4")); rb.add(B(x - 0.95, cy0, z + 2.12, x + 0.95, 4.0, z + 2.16), M("plyHallD", "#3e4a3a"));
    rb.add(B(x - 0.02, cy0, z + 2.1, x + 0.02, 4.0, z + 2.12), M("plyHallDL", "#2a3428"));
    for (const sx of [-1, 1]) for (const [y0, y1] of [[1.2, 2.4], [2.6, 3.8]]) rb.add(B(x + sx * 0.5 - 0.32, y0, z + 2.105, x + sx * 0.5 + 0.32, y1, z + 2.115), M("plyHallDP", "#4e5a48"));
    // windows either side of the door
    for (const sx of [-1, 1]) { rb.add(B(x + sx * 4.0 - 0.75, 1.6, z + 2.15, x + sx * 4.0 + 0.75, 4.6, z + 2.2), M("plyHallWF", "#e8e2d4"));
      rb.add(B(x + sx * 4.0 - 0.6, 1.75, z + 2.12, x + sx * 4.0 + 0.6, 4.45, z + 2.15), lam("plyHallWG", () => ({ color: "#8aa0b0", emissive: new THREE.Color("#2a3440") })));
      rb.add(B(x + sx * 4.0 - 0.6, 3.06, z + 2.1, x + sx * 4.0 + 0.6, 3.14, z + 2.12), M("plyHallWF", "#e8e2d4")); rb.add(B(x + sx * 4.0 - 0.04, 1.75, z + 2.1, x + sx * 4.0 + 0.04, 4.45, z + 2.12), M("plyHallWF", "#e8e2d4")); } }
  // the Harlow house: a plain two-storey frame front, its door in the middle with a frame, panels and a brass knob; the doorstep
  // is the Rock's 400-pound piece (a rough grey granite slab, added in the story as a prop)
  { const H = HOUSE, x = ox + H.x, z = H.z, hw = H.w / 2, wall = lam("plyHarlowW", () => ({ map: rep(planksHD(), 3, 4), color: "#b8a88a" })), trim = M("plyHarlowT", "#efe8d8");
    rb.add(B(x - hw, 0, z, x + hw, H.h, z + 8), wall);
    { const sh = new THREE.Shape([new THREE.Vector2(-0.3, H.h), new THREE.Vector2(8.3, H.h), new THREE.Vector2(4.0, H.h + 3.0)]), g = new THREE.ExtrudeGeometry(sh, { depth: H.w + 0.6, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - hw - 0.3, 0, z + 8); rb.add(g, M("plyHarlowR", "#5a4a40")); }
    rb.add(B(x - 0.75, 0.3, z - 0.12, x + 0.75, 2.75, z + 0.02), trim); rb.add(B(x - 0.55, 0.3, z - 0.14, x + 0.55, 2.55, z - 0.1), M("plyHarlowD", "#5a2e24"));
    for (const [y0, y1] of [[0.55, 1.35], [1.55, 2.35]]) for (const sx of [-1, 1]) rb.add(B(x + sx * 0.25 - 0.2, y0, z - 0.155, x + sx * 0.25 + 0.2, y1, z - 0.14), M("plyHarlowDP", "#4a241c"));
    rb.add(new THREE.SphereGeometry(0.05, 10, 8).translate(x - 0.4, 1.4, z - 0.2), M("plyKnob", "#d8b04a"));
    for (const [wx, wy] of [[-2.8, 1.2], [2.8, 1.2], [-2.8, 4.0], [0, 4.0], [2.8, 4.0]] as [number, number][]) { rb.add(B(x + wx - 0.62, wy, z - 0.08, x + wx + 0.62, wy + 1.6, z + 0.01), trim);
      rb.add(B(x + wx - 0.5, wy + 0.1, z - 0.1, x + wx + 0.5, wy + 1.5, z - 0.07), lam("plyHarlowG", () => ({ color: "#8aa0b0", emissive: new THREE.Color("#2a3440") })));
      rb.add(B(x + wx - 0.5, wy + 0.77, z - 0.12, x + wx + 0.5, wy + 0.83, z - 0.1), trim); rb.add(B(x + wx - 0.03, wy + 0.1, z - 0.12, x + wx + 0.03, wy + 1.5, z - 0.1), trim); }
    // a fieldstone foundation band along the front's foot
    rb.add(B(x - hw - 0.05, 0, z - 0.1, x + hw + 0.05, 0.3, z), M("plyFound", "#6a665c")); }
  rb.build(G, true);
  // the pole's flag: nine red and white upright stripes on a plain cloth, hanging from the crosstree
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), lam("plyFlag", () => ({ map: flagTex(), side: THREE.DoubleSide }))); f.position.set(ox + POLE.x + 1.05, POLE.h - 1.2, POLE.z); f.rotation.y = 0; G.add(f); }
  void hallSignTex;
  pines(G, Array.from({ length: 220 }, (_, i) => { const x = (rr(i) - 0.5) * 700, z = 60 + rr(i + 3) * 260; return [ox + x, 0, z, 0.8 + rr(i + 1) * 0.6] as [number, number, number, number]; }), "Tn");
  noInk(G); return { group: G };
}

export type RoomSet = { group: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight };
/** one plain room (the 1620s study): plaster walls over a plank wainscot, a plank floor, a small-paned window in the +x wall
 *  (screen left), a heavy oak table, a shelf of books on the back wall */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = M("plyPlaster", "#d8ccb0"), wain = lam("plyWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#6a4a30" })), floorM = lam("plyFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a6a4a" }));
  const b = new Batch();
  b.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#b8ae98" }));
  b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM);
  b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
  b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
  // dark oak beams across the ceiling
  for (let k = 0; k < 4; k++) { const z = z0 + 1.2 + k * 2.6; b.add(B(ox - W / 2, h - 0.22, z - 0.12, ox + W / 2, h, z + 0.12), M("plyBeam", "#4a3424")); }
  // the window in the +x wall: a frame, small diamond-free square panes (lead bars), bright glass
  for (const wz of [0.6]) { b.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.7, ox + W / 2 - 0.02, 2.5, wz + 0.7), M("plyWinF", "#4a3424"));
    const gl = new THREE.PlaneGeometry(1.2, 1.3); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.75, wz); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.15, 1.2) }));
    for (let k = 1; k < 4; k++) b.add(B(ox + W / 2 - 0.1, 1.1 + k * 0.325, wz - 0.6, ox + W / 2 - 0.07, 1.12 + k * 0.325, wz + 0.6), M("plyLead", "#3a3a3a"));
    for (let k = 1; k < 3; k++) b.add(B(ox + W / 2 - 0.1, 1.1, wz - 0.6 + k * 0.4 - 0.01, ox + W / 2 - 0.07, 2.4, wz - 0.6 + k * 0.4 + 0.01), M("plyLead", "#3a3a3a")); }
  // the table: a thick oak top on turned legs
  { const D = DESK, oak = lam("plyOak", () => ({ map: rep(planksHD(), 1, 0.5), color: "#6a4428" })), x0 = ox + D.x - D.w / 2, x1 = ox + D.x + D.w / 2;
    b.add(B(x0, D.y - 0.06, D.z - D.d / 2, x1, D.y, D.z + D.d / 2), oak);
    for (const sx of [x0 + 0.08, x1 - 0.08]) for (const sz of [D.z - D.d / 2 + 0.08, D.z + D.d / 2 - 0.08]) b.add(new THREE.CylinderGeometry(0.045, 0.055, D.y - 0.06, 10).translate(sx, (D.y - 0.06) / 2, sz), M("plyOakD", "#4a2e1a"));
    b.add(B(x0 + 0.05, 0.12, D.z - 0.03, x1 - 0.05, 0.18, D.z + 0.03), M("plyOakD", "#4a2e1a")); }
  // a shelf of books on the back wall
  { const y = 1.7; b.add(B(ox - 1.6, y - 0.04, z1 - 0.32, ox + 0.4, y, z1), M("plyShelf", "#5a3a22"));
    for (let k = 0; k < 11; k++) { const x = ox - 1.5 + k * 0.17, hh = 0.24 + rr(k + 40) * 0.08; b.add(B(x, y, z1 - 0.28, x + 0.13, y + hh, z1 - 0.04), M("plyBook" + (k % 3), ["#6a2e22", "#3a4a2e", "#4a3a24"][k % 3])); } }
  b.build(G, true);
  const lamp = new THREE.PointLight("#ffd8a0", 3, 10, 1.4); lamp.position.set(ox, 2.6, 0.8); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 5, 12, 1.2); win.position.set(ox + W / 2 - 0.8, 2.0, 0.6); G.add(win);
  noInk(G); return { group: G, lamp, win };
}
