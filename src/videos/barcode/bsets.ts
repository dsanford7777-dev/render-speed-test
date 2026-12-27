// The barcode world's sets (place.ts says where): the beach, the plain interiors and the two grocery floors. Sets carry no
// ink line, skies are closed, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, ctex, rep } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET } from "./place";
import { NOISE, noInk, skyCyl, sheet, lin, rr } from "../monument/ssets";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom);

/** beach sand: two close tans, soft wind ripples and fine grain, darker and wet toward the sea */
const sandMat = () => { const m = lam("bcSand", () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => "bcSand";
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.35), g = hbF(p * 14.0), r = hbF(vec2(p.x * 1.2, p.y * 6.0) + 2.0 * n);
    vec3 c = mix(${lin("#eed6a0")}, ${lin("#fae8c0")}, smoothstep(0.3, 0.75, n));
    c *= 0.88 + 0.2 * g; c *= 0.93 + 0.13 * r;
    float wet = smoothstep(13.0, 17.0, p.y + 2.0 * (hbF(p * 0.2) - 0.5));
    c = mix(c, ${lin("#a8875a")}, wet);
    diffuseColor.rgb *= c;
  }`); };
  return m; };

const seaTex = () => ctex("bcSea", 512, 512, (g, r) => { g.fillStyle = "#2e96ac"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 800; k++) { g.fillStyle = r() < 0.5 ? "rgba(200,245,240,0.35)" : "rgba(10,70,100,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 26, 1.5 + r() * 2.5, 0, 0, 7); g.fill(); } });

const palm = (b: Batch, x: number, z: number, h: number, lean: number) => {
  const trunk = M("bcTrunk", "#8a6a44"), leaf = lam("bcLeaf", () => ({ color: "#3f8a48", side: THREE.DoubleSide }));
  let px = x, py = 0;
  for (let i = 0; i < 7; i++) { const g = new THREE.CylinderGeometry(0.16 - i * 0.01, 0.19 - i * 0.01, h / 7 + 0.1, 8); g.rotateZ(-lean * (i / 7)); g.translate(px, py + h / 14, z); b.add(g, trunk); px += Math.sin(lean * (i / 7)) * (h / 7); py += Math.cos(lean * (i / 7)) * (h / 7); }
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, c = new THREE.ConeGeometry(0.45, 2.6, 4); c.scale(1, 1, 0.18); c.translate(0, 1.3, 0); c.rotateZ(-1.75); c.rotateY(a); c.translate(px, py, z); b.add(c, leaf); }
};

export type BeachSet = { group: THREE.Group; water: THREE.Texture };
export function buildBeach(): BeachSet {
  const G = new THREE.Group(), b = new Batch();
  skyCyl(G, "old", "#5aa0d8", 0, 0, 900, 500, -60);
  G.add(sheet(0, -300, 300, -60, 18, 2, () => 0, sandMat()));
  const water = rep(seaTex(), 50, 30);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(900, 420), lam("bcWater", () => ({ map: water }))); w.rotation.x = -Math.PI / 2; w.position.set(0, -0.02, 228); G.add(w);
  // thin broken foam where the sea meets the sand
  for (let k = -60; k <= 60; k++) { const x = k * 0.9 + rr(k + 90) * 0.5, z = 17.9 + Math.sin(k * 0.55) * 0.35; b.add(B(x, -0.01, z, x + 0.5 + rr(k + 7) * 0.6, 0.03, z + 0.14), M("bcFoam", "#f4fbf8")); }
  for (const [x, z, h, l] of [[-7.5, 11, 6.5, 0.5], [8.4, 13, 7.2, -0.45], [-16, 15, 6, -0.3], [19, 9, 5.5, 0.35]] as [number, number, number, number][]) palm(b, x, z, h, l);
  // the hotels along the shore, far off to one side: pastel blocks with rows of windows
  for (let i = 0; i < 9; i++) { const x = -150 + i * 14 + (i > 4 ? 150 : 0), h = 9 + rr(i + 3) * 10, z = 120 + rr(i) * 20;
    b.add(B(x - 5.5, 0, z, x + 5.5, h, z + 8), M("bcHotel" + (i % 3), ["#f2c8b8", "#bfe0d4", "#f4e6c0"][i % 3]));
    b.add(B(x - 1.4, h, z, x + 1.4, h + 2.4, z + 3), M("bcHotelT", "#f8f4ea"));
    for (let y = 2; y < h - 1; y += 2.6) b.add(B(x - 4.8, y, z - 0.1, x + 4.8, y + 1.1, z), M("bcWin", "#5a7a96")); }
  b.build(G, true);
  noInk(G); return { group: G, water };
}

/** a little shell or starfish for the near sand */
export type RoomSet = { group: THREE.Group; lamp: THREE.PointLight };
export function buildRooms(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], b = new Batch();
  const floor = lam("bcFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a6a4a" })), wain = lam("bcWain", () => ({ map: rep(planksHD(), 2, 0.4), color: "#5a3a24" }));
  const walls = ["#c8b894", "#b9c4cc", "#8a9a8e", "#c2a88a", "#c4ccd2"], trim = M("bcTrim", "#efe8d8"), pane = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.08, 1.25) });
  walls.forEach((col, i) => { const x = ox + i * 20, wall = M("bcWall" + i, col), z1 = 3.6;
    b.add(B(x - 4, -0.1, -7, x + 4, 0, z1), floor); b.add(B(x - 4, 0, z1, x + 4, 5.6, z1 + 0.1), wall); b.add(B(x - 4.1, 0, -7, x - 4, 5.6, z1), wall); b.add(B(x + 4, 0, -7, x + 4.1, 5.6, z1), wall);
    b.add(B(x - 4, 5.6, -7, x + 4, 5.7, z1, 0, true), M("bcCeil", "#e8e0d0")); b.add(B(x - 4, 0, z1 - 0.05, x + 4, 0.9, z1), wain); b.add(B(x - 4, 0.9, z1 - 0.08, x + 4, 0.98, z1), trim);
    const win = (wx: number, y0: number) => { b.add(B(wx - 0.55, y0, z1 - 0.04, wx + 0.55, y0 + 1.65, z1 - 0.02), pane);
      for (const dx of [-0.58, -0.02, 0.54]) b.add(B(wx + dx, y0 - 0.05, z1 - 0.08, wx + dx + 0.05, y0 + 1.7, z1 - 0.04), trim);
      for (const dy of [-0.05, 0.8, 1.65]) b.add(B(wx - 0.62, y0 + dy, z1 - 0.09, wx + 0.62, y0 + dy + 0.06, z1 - 0.04), trim); };
    const books = (x0: number, x1: number, y: number) => { b.add(B(x0 - 0.05, y - 0.05, z1 - 0.35, x1 + 0.05, y, z1), wain);
      for (let k = 0, bx = x0; bx < x1 - 0.1; k++) { const bw = 0.06 + rr(k + i * 31) * 0.06, bh = 0.3 + rr(k + 5) * 0.16; b.add(B(bx, y, z1 - 0.3, bx + bw - 0.008, y + bh, z1 - 0.06), M("bcBook" + (k % 4), ["#8a2a2a", "#2a4a6a", "#3a6a3a", "#a87a2a"][k % 4])); bx += bw; } };
    if (i === 0) { win(x - 1.5, 1.5); for (const y of [1.15, 1.75, 2.35]) books(x + 0.5, x + 2.4, y); }
    if (i === 1) { // the school hall: a tall open double door to the daylight, and benches' plaques
      b.add(B(x - 0.75, 0, z1 - 0.06, x + 0.75, 2.7, z1 - 0.02), pane); for (const s of [-1, 1]) b.add(B(x + s * 0.75 - 0.08, 0, z1 - 0.14, x + s * 0.75 + 0.08, 2.75, z1 - 0.02), trim); b.add(B(x - 0.9, 2.7, z1 - 0.14, x + 0.9, 2.95, z1 - 0.02), trim);
      for (const s of [-1, 1]) books(x + s * 1.9 - 0.6, x + s * 1.9 + 0.6, 1.9); }
    if (i === 2) { win(x - 2.0, 1.5); for (const y of [1.3, 1.9]) { b.add(B(x + 0.6, y, z1 - 0.4, x + 2.8, y + 0.05, z1), wain); for (let k = 0; k < 6; k++) { const g = new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10); g.translate(x + 0.8 + k * 0.36, y + 0.19, z1 - 0.2); b.add(g, M(k % 2 ? "bcTin" : "bcJar", k % 2 ? "#9aa2aa" : "#6a9a8a")); } } }
    if (i === 3) { win(x - 1.6, 1.5); win(x + 1.6, 1.5); }
    if (i === 4) { win(x - 1.6, 1.5); for (const y of [1.2, 1.7]) books(x + 0.8, x + 2.6, y); }
  });
  b.build(G, true);
  const lamp = new THREE.PointLight("#ffdcaa", 3, 14, 1.3); lamp.position.set(ox, 3.2, -1.5); G.add(lamp);
  noInk(G); return { group: G, lamp };
}

export type MarketSet = { group: THREE.Group };
/** two grocery floors: a checkerboard floor and tall shelves of cans and boxes (0: 1974, bright; 20: the 1940s, darker) */
export function buildMarket(): MarketSet {
  const G = new THREE.Group(), ox = SET.market[0], b = new Batch();
  [0, 20].forEach((dx, i) => { const x = ox + dx, z1 = 3.4;
    for (let k = -8; k < 8; k++) for (let j = -14; j < 7; j++) b.add(B(x + k * 0.5, -0.1, j * 0.5, x + k * 0.5 + 0.5, 0, j * 0.5 + 0.5), M((k + j + 40) % 2 ? "bcTileA" + i : "bcTileB" + i, (k + j + 40) % 2 ? (i ? "#8a6a4a" : "#e8e4d8") : (i ? "#6a4a34" : "#8ab4a0")));
    const wall = M("bcMkWall" + i, i ? "#b8a47c" : "#f0dca8"); b.add(B(x - 4, 0, z1, x + 4, 5.6, z1 + 0.1), wall); b.add(B(x - 4.1, 0, -7, x - 4, 5.6, z1), wall); b.add(B(x + 4, 0, -7, x + 4.1, 5.6, z1), wall); b.add(B(x - 4, 5.6, -7, x + 4, 5.7, z1, 0, true), M("bcCeil", "#e8e0d0"));
    const cols = ["#c8362c", "#2e6ab0", "#e8a82c", "#3a8a50", "#e86a2a", "#7a4aa0"];
    for (const y of [0.25, 0.85, 1.45, 2.05, 2.65]) { b.add(B(x - 3.6, y, z1 - 0.45, x + 3.6, y + 0.05, z1), M("bcShelf", "#c8c4bc"));
      for (let k = 0; k < 24; k++) { const cx = x - 3.45 + k * 0.3, c = cols[(k + Math.round(y * 5)) % 6], mat = M("bcG" + c, c);
        if ((Math.floor(k / 4) + Math.round(y * 3)) % 2) { const g = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12); g.translate(cx, y + 0.2, z1 - 0.28); b.add(g, mat); const l = new THREE.CylinderGeometry(0.102, 0.102, 0.1, 12); l.translate(cx, y + 0.2, z1 - 0.28); b.add(l, M("bcLbl", "#f4efe0")); }
        else { b.add(B(cx - 0.11, y + 0.05, z1 - 0.36, cx + 0.11, y + 0.47, z1 - 0.12), mat); b.add(B(cx - 0.08, y + 0.17, z1 - 0.362, cx + 0.08, y + 0.33, z1 - 0.36), M("bcLbl", "#f4efe0")); } } }
    for (const k of [-1.2, 1.2]) b.add(B(x + k - 0.04, 0, z1 - 0.47, x + k + 0.04, 3.1, z1), M("bcShelf", "#c8c4bc"));
  });
  b.build(G, true); noInk(G); return { group: G };
}
