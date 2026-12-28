// The monument world's sets (place.ts says where): the grounds (grass and bare earth, far trees, sheds, tents), the plain
// interiors, the night river with its wharf, and the quarry. Sets carry no ink line, skies are closed, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, ctex } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET } from "./place";
import { rep } from "./cpaint";
import { NOISE, noInk, skyCyl, sheet, pines, lin, rr, addHouse, HOUSES } from "./ssets";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom);

const groundMat = (key: string, a: string, b: string, pathCol: string, paths = "") => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.08), n2 = hbF(p * 0.8 + 4.0);
    vec3 c = mix(${lin(a)}, ${lin(b)}, smoothstep(0.3, 0.8, n));
    float path = 0.0; ${paths}
    c = mix(c, ${lin(pathCol)} * (0.85 + 0.25 * n2), path * 0.92);
    diffuseColor.rgb *= c * (0.84 + 0.24 * n2);
  }`); };
  return m; };

export type MallSet = { group: THREE.Group; sheds: THREE.Group };
/** the grounds: grass with a wide patch of trodden earth round the foot, a tree line far off, and (in the old days) a couple of
 *  plank sheds and houses to one side */
export function buildMall(): MallSet {
  const G = new THREE.Group(), S = new THREE.Group(), rb = new Batch();
  skyCyl(G, "old", "#7a96b8", 0, 0, 2600, 1300, -150);
  G.add(sheet(0, -1500, 1500, -1500, 1500, 20, () => 0, groundMat("mnGrass", "#5e7c3e", "#86904e", "#a58a62", `{ float d = length(p * vec2(1.0, 1.3)); path = 1.0 - smoothstep(34.0, 70.0, d + 22.0 * (hbF(p * 0.07) - 0.5)); }`)));
  pines(G, Array.from({ length: 420 }, (_, i) => { const x = (rr(i) - 0.5) * 1600, z = 190 + rr(i + 3) * 420; return [x, 0, z, 0.8 + rr(i + 1) * 0.8] as [number, number, number, number]; }), "Ml");
  pines(G, Array.from({ length: 90 }, (_, i) => { const sx = i % 2 ? 1 : -1; return [sx * (110 + rr(i + 11) * 300), 0, -40 + rr(i + 5) * 240, 0.6 + rr(i + 7) * 0.5] as [number, number, number, number]; }), "Ms");
  for (const [x, z, k] of [[-62, 70, 3], [74, 86, 3], [-105, 110, 2], [120, 130, 4]] as [number, number, number][]) addHouse(rb, S, new THREE.Matrix4().makeTranslation(x, 0, z), { ...HOUSES[k], porch: false, seed: 20 + k });
  rb.build(S, true);
  noInk(G); noInk(S); G.add(S); return { group: G, sheds: S };
}

export type RoomSet = { group: THREE.Group; lamp: THREE.PointLight };
/** five plain rooms 20 m apart: plank floor, painted walls over a dark wainscot, a ceiling, a tall window with bright panes */
export function buildRooms(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], b = new Batch();
  const floor = lam("mnFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a6a4a" })), wain = lam("mnWain", () => ({ map: rep(planksHD(), 2, 0.4), color: "#5a3a24" }));
  const walls = ["#c8b894", "#8a9a86", "#b9c4cc", "#c2b6a4", "#8a6a56"];
  walls.forEach((col, i) => { const x = ox + i * 20, wall = M("mnWall" + i, col), trim = M("mnTrim", "#efe8d8"), z1 = 3.6;
    b.add(B(x - 4, -0.1, -7, x + 4, 0, z1), floor); b.add(B(x - 4, 0, z1, x + 4, 5.6, z1 + 0.1), wall); b.add(B(x - 4.1, 0, -7, x - 4, 5.6, z1), wall); b.add(B(x + 4, 0, -7, x + 4.1, 5.6, z1), wall);
    b.add(B(x - 4, 5.6, -7, x + 4, 5.7, z1, 0, true), M("mnCeil", "#e8e0d0")); b.add(B(x - 4, 0, z1 - 0.05, x + 4, 0.9, z1), wain); b.add(B(x - 4, 0.9, z1 - 0.08, x + 4, 0.98, z1), trim);
    if (i !== 2) { const wx = x - 1.5; b.add(B(wx - 0.55, 1.35, z1 - 0.04, wx + 0.55, 3.0, z1 - 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.08, 1.25) }));
      for (const dx of [-0.58, -0.02, 0.54]) b.add(B(wx + dx, 1.3, z1 - 0.08, wx + dx + 0.05, 3.05, z1 - 0.04), trim);
      for (const y of [1.3, 2.15, 3.0]) b.add(B(wx - 0.62, y, z1 - 0.09, wx + 0.62, y + 0.06, z1 - 0.04), trim); }
  });
  // Tiffany's: a wall of glass-fronted shelves behind the counter
  { const x = ox + 40; for (const y of [1.2, 1.75, 2.3, 2.85]) { b.add(B(x - 2.6, y, 3.35, x + 2.6, y + 0.05, 3.6), M("mnShelf", "#5a3a2a"));
      for (let k = -5; k <= 5; k++) { const g = k % 2 ? new THREE.CylinderGeometry(0.07, 0.1, 0.24, 10) : new THREE.SphereGeometry(0.1, 10, 8); g.translate(x + k * 0.45, y + 0.18, 3.45); b.add(g, M(k % 3 ? "mnSilver" : "mnGoldw", k % 3 ? "#d8dce4" : "#d8b450")); } } }
  b.build(G, true);
  const lamp = new THREE.PointLight("#ffdcaa", 3, 14, 1.3); lamp.position.set(ox, 3.2, -1.5); G.add(lamp);
  noInk(G); return { group: G, lamp };
}

const rippleTex = () => ctex("mnRipple", 512, 512, (g, r) => { g.fillStyle = "#3e5a80"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? "rgba(190,214,240,0.3)" : "rgba(20,34,60,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 30, 1.5 + r() * 2.5, 0, 0, 7); g.fill(); } });
export type RiverSet = { group: THREE.Group; water: THREE.Texture };
/** the river at night: a timber wharf (its deck 0.5 m up, ending at z = 2), water beyond and round it, a far bank with trees, a moon */
export function buildRiver(): RiverSet {
  const G = new THREE.Group(), ox = SET.river[0], b = new Batch(), wood = lam("mnWharf", () => ({ map: rep(planksHD(), 1, 1), color: "#8a6a4a" })), post = M("mnPile", "#4a3426");
  skyCyl(G, "old", "#2a3a5a", ox, 0, 900, 500, -60);
  const water = rep(rippleTex(), 40, 60);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(600, 400), lam("mnWater", () => ({ map: water }))); w.rotation.x = -Math.PI / 2; w.position.set(ox, -0.4, 100); G.add(w);
  for (let k = -12; k <= 12; k++) b.add(B(ox + k * 0.34 - 0.16, 0.38, -14, ox + k * 0.34 + 0.16, 0.5, 2), wood);
  for (const x of [-4.1, -2.0, 2.0, 4.1]) for (const z of [1.9, -1.5]) b.add(B(ox + x - 0.14, -1, z - 0.14, ox + x + 0.14, z > 0 ? 1.05 : 0.5, z + 0.14), post);
  b.add(B(ox - 300, -0.5, 95, ox + 300, 1.2, 110), M("mnBank", "#3a4634"));
  b.add(B(ox - 300, -0.5, -110, ox + 300, 0.45, -13.5), M("mnBank", "#3a4634"));
  b.build(G, true);
  pines(G, Array.from({ length: 90 }, (_, i) => [ox + (rr(i + 7) - 0.5) * 110, 0.45, -30 - rr(i + 11) * 45, 0.45 + rr(i + 5) * 0.35] as [number, number, number, number]), "RvN");
  pines(G, Array.from({ length: 200 }, (_, i) => [ox + (rr(i) - 0.5) * 500, 1, 100 + rr(i + 3) * 60, 0.6 + rr(i + 1) * 0.5] as [number, number, number, number]), "Rv");
  const moon = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.45, 1.5), fog: false })); moon.position.set(ox - 70, 95, 480); moon.rotation.y = Math.PI; G.add(moon);
  noInk(G); return { group: G, water };
}

export type QuarrySet = { group: THREE.Group };
/** the quarry: a gritty floor, stepped walls of squared pale rock behind, trees on top */
export function buildQuarry(): QuarrySet {
  const G = new THREE.Group(), ox = SET.quarry[0], b = new Batch();
  skyCyl(G, "old", "#7a96b8", ox, 0, 900, 500, -60);
  G.add(sheet(ox, -300, 300, -300, 300, 6, () => 0, groundMat("mnGrit", "#a89c86", "#beb4a0", "#d8d2c4", `path = smoothstep(0.5, 0.75, hbF(p * 0.35));`)));
  const cols = ["#e6e0d2", "#d4cec0", "#c4bcac", "#eee9dc"];
  for (let tier = 0; tier < 4; tier++) for (let k = -22; k <= 22; k++) { const h = 2.6, w = 3.2 + rr(k * 3 + tier) * 1.2, x = ox + k * 3.4 + rr(k + tier * 17) * 0.8, z = 15 + tier * 2.6 + rr(k * 7 + tier) * 1.2;
    const top = (tier + 1) * h - rr(k + 5 * tier) * 0.6; b.add(B(x - w / 2, tier * h - 0.2, z, x + w / 2, top, z + 4), M("mnRock" + ((k + 44 + tier) % 4), cols[(k + 44 + tier) % 4]));
    // the ledge's edge and the drill grooves: the marks that make it read as cut stone
    b.add(B(x - w / 2, top - 0.08, z - 0.03, x + w / 2, top, z), M("mnCut", "#aca391"));
    for (const j of [-1, 1]) b.add(B(x + j * w * 0.22 - 0.025, tier * h, z - 0.03, x + j * w * 0.22 + 0.025, top, z), M("mnGroove", "#bcb4a3")); }
  b.build(G, true);
  pines(G, Array.from({ length: 80 }, (_, i) => [ox + (rr(i) - 0.5) * 200, 10, 30 + rr(i + 3) * 40, 0.5 + rr(i + 1) * 0.4] as [number, number, number, number]), "Qy");
  noInk(G); return { group: G };
}
