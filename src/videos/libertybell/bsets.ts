// The Liberty Bell sets (place.ts says where): today's glass hall, Philadelphia's square with the State House, and the rooms
// (the steeple's belfry, the 1944 tower hall). Background rules: sets carry no ink line (NOINK), ground shaded per pixel in world
// space (soft value noise, no tiled bitmap), skies closed, nothing floats, no flat black holes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, ctex } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET, HALL, IH, STATE, CLOCK, HOUSE, ROOM, TOWER } from "./place";
import { rep } from "./cpaint";
import { NOISE, noInk, skyCyl, sheet, pines, lin, rr, addHouse, HOUSES, HouseSpec } from "./ssets";
import { clockTex } from "./bpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom);

/** ground shaded per pixel: a base colour mottled by soft value noise in world space, `extra` GLSL may set `path` (0..1) */
const groundMat = (key: string, a: string, b: string, pathCol: string, paths = "") => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.08), n2 = hbF(p * 0.8 + 4.0);
    vec3 c = mix(${lin(a)}, ${lin(b)}, smoothstep(0.3, 0.8, n));
    float path = 0.0; ${paths}
    c = mix(c, ${lin(pathCol)} * (0.92 + 0.12 * n2), path * 0.9);
    diffuseColor.rgb *= c * (0.9 + 0.14 * n2);
  }`); };
  return m; };

/** red brick in Flemish bond with pale mortar, on a 2 m square tile */
const brickTex = () => ctex("lbBrickT", 512, 512, (g, r) => {
  g.fillStyle = "#d8ccb8"; g.fillRect(0, 0, 512, 512); const bh = 512 / 30, bw = 512 / 9;
  for (let row = 0; row < 30; row++) { let x = row % 2 ? -bw * 0.75 : 0; let k = 0;
    while (x < 512) { const w2 = k % 2 ? bw * 0.5 : bw; const t = r(); g.fillStyle = k % 2 ? `rgb(${92 + t * 20},${44 + t * 10},${36})` : `rgb(${150 + t * 30},${66 + t * 16},${48 + t * 10})`;
      g.fillRect(x + 1.5, row * bh + 1.5, w2 - 3, bh - 3); x += w2; k++; } }
});
/** a pale stone floor in big square slabs (1.2 m) with thin joints */
const slabTex = () => ctex("lbSlab", 512, 512, (g, r) => {
  g.fillStyle = "#d6d0c4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const t = r() * 0.06; g.fillStyle = `rgba(${r() < 0.5 ? "120,112,100" : "255,250,240"},${t})`; g.fillRect(i * 256, j * 256, 256, 256); }
  g.fillStyle = "rgba(80,74,66,0.7)"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 256, 512, 5); g.fillRect(0, 0, 5, 512); g.fillRect(256, 0, 5, 512);
  for (let k = 0; k < 3000; k++) { g.fillStyle = r() < 0.5 ? "rgba(90,84,76,0.12)" : "rgba(255,255,255,0.15)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});

/** Independence Hall's tower as seen from outside: a brick base, a white wooden belfry stage with a clock, an octagonal cupola, a spire */
const addTower = (b: Batch, x: number, z: number, s: number, clockOn: boolean) => {
  const brick = lam("lbBrickM", () => ({ map: rep(brickTex(), 1, 1) })), white = M("lbTrimW", "#f2eee4"), roof = M("lbSpire", "#3e4a46");
  const w = 6 * s, h = 14 * s; b.add(B(x - w / 2, 0, z - w / 2, x + w / 2, h, z + w / 2, 2), brick);
  b.add(B(x - w / 2 - 0.1, h, z - w / 2 - 0.1, x + w / 2 + 0.1, h + 0.4 * s, z + w / 2 + 0.1), white);
  // windows up the brick front: white frames, dark-blue glass
  for (const y of [2.2, 6.0, 9.8]) { b.add(B(x - 0.75 * s, y * s, z - w / 2 - 0.06, x + 0.75 * s, (y + 2.4) * s, z - w / 2), white); b.add(B(x - 0.6 * s, (y + 0.15) * s, z - w / 2 - 0.08, x + 0.6 * s, (y + 2.25) * s, z - w / 2 - 0.05), M("lbGlassD", "#4a5a6a")); }
  const s2 = 4.2 * s, y2 = h + 0.4 * s, h2 = 4.6 * s; b.add(B(x - s2 / 2, y2, z - s2 / 2, x + s2 / 2, y2 + h2, z + s2 / 2), white);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(x + sx * s2 / 2 - 0.25 * s, y2, z + sz * s2 / 2 - 0.25 * s, x + sx * s2 / 2 + 0.25 * s, y2 + h2, z + sz * s2 / 2 + 0.25 * s), M("lbTrimW2", "#e4dfd2"));
  b.add(B(x - s2 / 2 - 0.2, y2 + h2, z - s2 / 2 - 0.2, x + s2 / 2 + 0.2, y2 + h2 + 0.35 * s, z + s2 / 2 + 0.2), white);
  if (!clockOn) { const d = new THREE.CircleGeometry(1.0 * s, 40); d.rotateY(Math.PI); d.translate(x, y2 + h2 * 0.52, z - s2 / 2 - 0.03); b.add(d, lam("lbClockFar", () => ({ map: clockTex() }))); }
  const y3 = y2 + h2 + 0.35 * s; b.add(new THREE.CylinderGeometry(1.5 * s, 1.7 * s, 3.2 * s, 8).translate(x, y3 + 1.6 * s, z), white);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; b.add(B(x + Math.sin(a) * 1.55 * s - 0.18 * s, y3 + 0.5 * s, z + Math.cos(a) * 1.55 * s - 0.18 * s, x + Math.sin(a) * 1.55 * s + 0.18 * s, y3 + 2.6 * s, z + Math.cos(a) * 1.55 * s + 0.18 * s), M("lbLouvre", "#5a6a6a")); }
  b.add(new THREE.ConeGeometry(1.75 * s, 1.6 * s, 8).translate(x, y3 + 4.0 * s, z), roof);
  b.add(new THREE.CylinderGeometry(0.7 * s, 0.8 * s, 1.6 * s, 8).translate(x, y3 + 5.6 * s, z), white);
  b.add(new THREE.ConeGeometry(0.75 * s, 4.2 * s, 8).translate(x, y3 + 8.5 * s, z), roof);
  b.add(new THREE.SphereGeometry(0.22 * s, 10, 8).translate(x, y3 + 10.7 * s, z), M("lbGold", "#d8b04a"));
};

export type HallSet = { group: THREE.Group };
/** today's hall: a pale stone floor, cream side walls, a flat ceiling, a tall glass wall at +z (thin dark mullions) with a lawn,
 *  trees and Independence Hall's brick tower beyond it */
export function buildHall(): HallSet {
  const G = new THREE.Group(), ox = SET.hall[0], H = HALL, b = new Batch();
  skyCyl(G, "today", "#4a86c8", ox, 0, 900, 500, -50);
  b.add(B(ox - H.w / 2, -0.1, H.z0, ox + H.w / 2, 0, H.z1, 2.4), lam("lbHallFloor", () => ({ map: rep(slabTex(), 1, 1), color: "#b4aa9a" })));
  b.add(B(ox - H.w / 2, H.h, H.z0, ox + H.w / 2, H.h + 0.2, H.z1, 0, true), M("lbCeil", "#e8e4dc"));
  for (const sx of [-1, 1]) b.add(B(ox + sx * H.w / 2, 0, H.z0, ox + sx * (H.w / 2 + 0.2), H.h, H.z1), M("lbHallWall", "#e4dccc"));
  b.add(B(ox - H.w / 2, 0, H.z0 - 0.2, ox + H.w / 2, H.h, H.z0), M("lbHallWall", "#e4dccc"));
  // a dark skirting board and a low bench along the side walls
  for (const sx of [-1, 1]) b.add(B(ox + sx * (H.w / 2 - 0.04), 0, H.z0, ox + sx * H.w / 2, 0.15, H.z1), M("lbSkirt", "#4a4440"));
  // the glass wall: mullions every 1.75 m, a transom, a sill; the glass itself is a faint blue sheet (see-through)
  for (let x = -H.w / 2; x <= H.w / 2 + 0.01; x += 1.75) b.add(B(ox + x - 0.05, 0, H.z1 - 0.05, ox + x + 0.05, H.h, H.z1 + 0.05), M("lbMull", "#3a3e44"));
  b.add(B(ox - H.w / 2, 0, H.z1 - 0.06, ox + H.w / 2, 0.12, H.z1 + 0.06), M("lbMull", "#3a3e44"));
  b.add(B(ox - H.w / 2, 4.2, H.z1 - 0.05, ox + H.w / 2, 4.3, H.z1 + 0.05), M("lbMull", "#3a3e44"));
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(H.w, H.h), new THREE.MeshBasicMaterial({ color: "#c8dcec", transparent: true, opacity: 0.12, depthWrite: false })); gl.position.set(ox, H.h / 2, H.z1); G.add(gl); }
  // outside: a lawn, a brick path, Independence Hall's long brick front and its tower straight across
  G.add(sheet(ox, -300, 300, H.z1 + 0.1, 400, 6, () => -0.02, groundMat("lbLawn", "#6a8a4a", "#7a9452", "#b8a890", `path = 1.0 - smoothstep(1.2, 1.6, abs(p.x - ${(ox + 2).toFixed(1)}));`)));
  { const brick = lam("lbBrickM", () => ({ map: rep(brickTex(), 1, 1) })), white = M("lbTrimW", "#f2eee4");
    b.add(B(ox + IH.x - 30, 0, IH.z + 2.5, ox + IH.x + 30, 9.5, IH.z + 16, 2), brick); b.add(B(ox + IH.x - 30.2, 9.5, IH.z + 2.3, ox + IH.x + 30.2, 10.0, IH.z + 16.2), white);
    for (let k = -6; k <= 6; k++) if (Math.abs(k) > 1) for (const y of [1.6, 5.6]) { const x = ox + IH.x + k * 4.2; b.add(B(x - 0.8, y, IH.z + 2.44, x + 0.8, y + 2.6, IH.z + 2.5), white); b.add(B(x - 0.65, y + 0.15, IH.z + 2.42, x + 0.65, y + 2.45, IH.z + 2.45), M("lbGlassD", "#4a5a6a")); }
    addTower(b, ox + IH.x, IH.z, 1, false); }
  b.build(G, true);
  pines(G, Array.from({ length: 80 }, (_, i) => { const x = (rr(i + 70) - 0.5) * 400; const z = 30 + rr(i + 9) * 40; return Math.abs(x - IH.x) < 40 && z < 70 ? [ox + x + 90 * Math.sign(x - IH.x), 0, z + 30, 0.9 + rr(i) * 0.5] : [ox + x, 0, z + 40, 0.9 + rr(i) * 0.5]; }) as [number, number, number, number][], "Hl");
  const fill = new THREE.PointLight("#fff4e8", 2.2, 30, 1.2); fill.position.set(ox, 5.2, -3); G.add(fill);
  noInk(G); return { group: G };
}

export type TownSet = { group: THREE.Group; clock: THREE.Group };
/** the town: a packed-earth square and road, frame houses round the square and along the road, the State House (a long brick
 *  front with white trim) behind the square with its tower and steeple clock; the foundry house at +x */
export function buildTown(): TownSet {
  const G = new THREE.Group(), ox = SET.town[0], rb = new Batch();
  skyCyl(G, "old", "#7a96b8", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, groundMat("lbTownG", "#7a8450", "#8e8a58", "#a8946e", `{ float z = p.y; float rd = 1.0 - smoothstep(4.0, 4.6, abs(z) + 0.3 * (hbN(p * 0.4) - 0.5));
      vec2 q = p - vec2(${ox.toFixed(1)}, 16.0); float sq = 1.0 - smoothstep(15.0, 16.0, length(q * vec2(0.6, 1.0)) + 0.6 * hbN(p * 0.3));
      float yd = 1.0 - smoothstep(6.0, 7.5, length(p - vec2(${(ox + HOUSE.x).toFixed(1)}, 9.0)) + 0.6 * hbN(p * 0.5));
      float ty = 1.0 - smoothstep(6.0, 7.5, length(p - vec2(${(ox - 60).toFixed(1)}, 16.0)) + 0.6 * hbN(p * 0.5));
      path = max(max(rd, sq), max(yd, ty)); }`)));
  const old = (k: number, seed: number): HouseSpec => ({ ...HOUSES[k], porch: false, seed });
  for (const [x, k, z, s] of [[-26, 5, 24, 41], [26, 3, 24, 44], [-38, 1, 20, 45], [38, 4, 20, 46]] as [number, number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), old(k, s));
  for (const [x, k, z, s] of [[-130, 2, 18, 47], [-82, 0, 24, 48], [-44, 5, 28, 49], [80, 1, 18, 50], [-60, 4, 30, 53]] as [number, number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), old(k, s));
  // the State House: a long two-storey brick front with white window frames, a white cornice and a low hipped roof; the tower in front
  { const S = STATE, x = ox + S.x, z = S.z, brick = lam("lbBrickM", () => ({ map: rep(brickTex(), 1, 1) })), white = M("lbTrimW", "#f2eee4");
    rb.add(B(x - S.w / 2, 0, z, x + S.w / 2, S.h, z + S.d, 2), brick); rb.add(B(x - S.w / 2 - 0.2, S.h, z - 0.2, x + S.w / 2 + 0.2, S.h + 0.5, z + S.d + 0.2), white);
    { const sh = new THREE.Shape([new THREE.Vector2(-0.2, 0), new THREE.Vector2(S.d + 0.2, 0), new THREE.Vector2(S.d / 2, 3.2)]), g = new THREE.ExtrudeGeometry(sh, { depth: S.w + 0.4, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - S.w / 2 - 0.2, S.h + 0.5, z + S.d); rb.add(g, M("lbRoofS", "#5a4a44")); }
    for (let k = -3; k <= 3; k++) if (k !== 0) for (const y of [1.2, 5.2]) { const wx = x + k * 4.6; rb.add(B(wx - 0.85, y, z - 0.06, wx + 0.85, y + 2.6, z), white); rb.add(B(wx - 0.7, y + 0.15, z - 0.08, wx + 0.7, y + 2.45, z - 0.05), M("lbGlassD", "#4a5a6a"));
      rb.add(B(wx - 0.7, y + 1.27, z - 0.1, wx + 0.7, y + 1.33, z - 0.08), white); rb.add(B(wx - 0.03, y + 0.15, z - 0.1, wx + 0.03, y + 2.45, z - 0.08), white); }
    addTower(rb, x, S.tz, 1, true);
    // the tower's door: a white frame, a dark green panelled leaf, a fanlight
    rb.add(B(x - 1.1, 0, S.tz - 3.06, x + 1.1, 3.4, S.tz - 3.0), white); rb.add(B(x - 0.85, 0, S.tz - 3.1, x + 0.85, 3.0, S.tz - 3.05), M("lbDoor", "#2e4a3a"));
    rb.add(B(x - 0.04, 0, S.tz - 3.12, x + 0.04, 3.0, S.tz - 3.1), M("lbDoorL", "#1e3428")); }
  // the foundry house: a plain two-storey frame front with a wide shop door, a fieldstone footing
  { const H = HOUSE, x = ox + H.x, z = H.z, hw = H.w / 2, wall = lam("lbShopW", () => ({ map: rep(planksHD(), 3, 4), color: "#b8a88a" })), trim = M("lbShopT", "#efe8d8");
    rb.add(B(x - hw, 0, z, x + hw, H.h, z + 8), wall);
    { const sh = new THREE.Shape([new THREE.Vector2(-0.3, H.h), new THREE.Vector2(8.3, H.h), new THREE.Vector2(4.0, H.h + 3.0)]), g = new THREE.ExtrudeGeometry(sh, { depth: H.w + 0.6, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - hw - 0.3, 0, z + 8); rb.add(g, M("lbShopR", "#5a4a40")); }
    rb.add(B(x - 1.5, 0, z - 0.12, x + 1.5, 3.1, z + 0.02), trim); rb.add(B(x - 1.3, 0, z - 0.14, x + 1.3, 2.9, z - 0.1), M("lbShopD", "#5a3a24"));
    for (let k = 0; k < 6; k++) rb.add(B(x - 1.3 + k * 0.52 - 0.02, 0.1, z - 0.16, x - 1.3 + k * 0.52 + 0.02, 2.8, z - 0.14), M("lbShopDL", "#3e2818"));
    for (const [wx, wy] of [[-3.0, 1.2], [3.0, 1.2], [-2.8, 4.0], [0, 4.0], [2.8, 4.0]] as [number, number][]) { rb.add(B(x + wx - 0.62, wy, z - 0.08, x + wx + 0.62, wy + 1.6, z + 0.01), trim);
      rb.add(B(x + wx - 0.5, wy + 0.1, z - 0.1, x + wx + 0.5, wy + 1.5, z - 0.07), M("lbGlassD", "#4a5a6a")); rb.add(B(x + wx - 0.5, wy + 0.77, z - 0.12, x + wx + 0.5, wy + 0.83, z - 0.1), trim); }
    rb.add(B(x - hw - 0.05, 0, z - 0.1, x + hw + 0.05, 0.3, z), M("lbFound", "#6a665c")); }
  rb.build(G, true);
  // the steeple clock's dial (the hands are a prop): on the front of the tower's white stage
  const clock = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CircleGeometry(CLOCK.r, 48), lam("lbClockD", () => ({ map: clockTex(), emissiveMap: clockTex(), emissive: new THREE.Color(0.25, 0.25, 0.25) }))); d.rotation.y = Math.PI; d.position.set(ox + CLOCK.x, CLOCK.y, CLOCK.z); clock.add(d);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(CLOCK.r, 0.07, 8, 48), M("lbClockRim", "#1a1614")); rim.position.set(ox + CLOCK.x, CLOCK.y, CLOCK.z - 0.01); clock.add(rim); G.add(clock); }
  pines(G, Array.from({ length: 220 }, (_, i) => { const x = (rr(i) - 0.5) * 700, z = 70 + rr(i + 3) * 260; return [ox + x, 0, z, 0.8 + rr(i + 1) * 0.6] as [number, number, number, number]; }), "Tn");
  noInk(G); return { group: G, clock };
}

export type RoomSet = { group: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight; win2: THREE.PointLight };
/** the belfry: dark plank walls, a plank floor, heavy corner posts and beams, a louvred opening in the back wall (bright slats) and
 *  in the +x wall; and 20 m along, the 1944 tower hall: plaster walls over a dark wainscot, a plank floor, a tall arched window */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const planks = lam("lbBelfryW", () => ({ map: rep(planksHD(), 2, 1), color: "#7a5a3e" })), floorM = lam("lbFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a6a4a" })), post = M("lbPost", "#4a3424");
  const b = new Batch();
  b.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), M("lbBelfryC", "#5a4432"));
  b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM);
  b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), planks); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), planks); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), planks); b.add(B(ox - W / 2, 0, z0 - 0.1, ox + W / 2, h, z0), planks);
  for (const sx of [-1, 1]) for (const z of [z0 + 0.15, z1 - 0.15]) b.add(B(ox + sx * (W / 2 - 0.3), 0, z - 0.15, ox + sx * W / 2, h, z + 0.15), post);
  for (let k = 0; k < 4; k++) { const z = z0 + 1.2 + k * 2.6; b.add(B(ox - W / 2, h - 0.25, z - 0.14, ox + W / 2, h, z + 0.14), post); }
  // louvred openings: a frame, bright sky behind slanted slats (never a black hole)
  const louvre = (cx: number, cz: number, ry: number, w: number, y0: number, y1: number) => {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(cx, 0, cz);
    const sky = new THREE.PlaneGeometry(w, y1 - y0); sky.translate(0, (y0 + y1) / 2, 0.03); b.add(sky, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.18, 1.22) }), m);
    for (let y = y0 + 0.12; y < y1; y += 0.2) { const s = new THREE.BoxGeometry(w, 0.025, 0.14); s.rotateX(0.7); s.translate(0, y, -0.02); b.add(s, M("lbSlat", "#5a4430"), m); }
    b.add(B(-w / 2 - 0.12, y0 - 0.12, -0.08, w / 2 + 0.12, y0, 0.06), post, m); b.add(B(-w / 2 - 0.12, y1, -0.08, w / 2 + 0.12, y1 + 0.12, 0.06), post, m);
    for (const sx of [-1, 1]) b.add(B(sx * w / 2 - 0.12 * (sx < 0 ? 1 : 0), y0, -0.08, sx * w / 2 + 0.12 * (sx > 0 ? 1 : 0), y1, 0.06), post, m); };
  louvre(ox - 1.6, z1 - 0.05, Math.PI, 1.3, 1.4, 3.4); louvre(ox + W / 2 - 0.05, -1.2, -Math.PI / 2, 1.3, 1.4, 3.4);
  // the tower hall (1944)
  { const T = TOWER, tx = ox + T.x, plaster = M("lbPlaster", "#e2d8c4"), wain = lam("lbWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#5a3a24" }));
    b.add(boxGeo(V(tx - T.w / 2, T.h, T.z0), V(tx + T.w / 2, T.h + 0.1, T.z1), 0, true), M("lbTCeil", "#efe8da"));
    b.add(B(tx - T.w / 2, -0.1, T.z0, tx + T.w / 2, 0, T.z1), floorM);
    b.add(B(tx - T.w / 2, 0, T.z1, tx + T.w / 2, T.h, T.z1 + 0.1), plaster); b.add(B(tx - T.w / 2 - 0.1, 0, T.z0, tx - T.w / 2, T.h, T.z1), plaster); b.add(B(tx + T.w / 2, 0, T.z0, tx + T.w / 2 + 0.1, T.h, T.z1), plaster); b.add(B(tx - T.w / 2, 0, T.z0 - 0.1, tx + T.w / 2, T.h, T.z0), plaster);
    b.add(B(tx - T.w / 2, 0, T.z1 - 0.04, tx + T.w / 2, 1.0, T.z1), wain); b.add(B(tx - T.w / 2, 0, T.z0, tx - T.w / 2 + 0.04, 1.0, T.z1), wain); b.add(B(tx + T.w / 2 - 0.04, 0, T.z0, tx + T.w / 2, 1.0, T.z1), wain);
    b.add(B(tx - T.w / 2, 3.9, T.z1 - 0.12, tx + T.w / 2, 4.1, T.z1), M("lbCornice", "#f4f0e6"));
    // the tall arched window in the back wall, left of the bell: white frame, bright panes, glazing bars
    { const wx = tx + 2.0, sh = new THREE.Shape(); sh.moveTo(-0.6, 1.2); sh.lineTo(0.6, 1.2); sh.lineTo(0.6, 3.0); sh.absarc(0, 3.0, 0.6, 0, Math.PI, false); sh.lineTo(-0.6, 1.2);
      const gl = new THREE.ShapeGeometry(sh, 12); gl.rotateY(Math.PI); gl.translate(wx, 0, T.z1 - 0.06); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.14, 1.2) }));
      for (let k = 1; k < 4; k++) b.add(B(wx - 0.6, 1.2 + k * 0.5, T.z1 - 0.1, wx + 0.6, 1.24 + k * 0.5, T.z1 - 0.06), M("lbTrimW", "#f2eee4"));
      b.add(B(wx - 0.02, 1.2, T.z1 - 0.1, wx + 0.02, 3.55, T.z1 - 0.06), M("lbTrimW", "#f2eee4"));
      for (const sx of [-1, 1]) b.add(B(wx + sx * 0.64 - 0.06, 1.1, T.z1 - 0.1, wx + sx * 0.64 + 0.06, 3.0, T.z1 - 0.04), M("lbTrimW", "#f2eee4"));
      b.add(B(wx - 0.75, 1.05, T.z1 - 0.2, wx + 0.75, 1.15, T.z1 - 0.02), M("lbTrimW", "#f2eee4")); } }
  b.build(G, true);
  const lamp = new THREE.PointLight("#ffd8a0", 3, 10, 1.4); lamp.position.set(ox, 3.0, -1.0); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 5, 12, 1.2); win.position.set(ox - 1.6, 2.4, z1 - 1.2); G.add(win);
  const win2 = new THREE.PointLight("#e8f0ff", 4, 12, 1.2); win2.position.set(ox + TOWER.x + 2.0, 2.6, TOWER.z1 - 1.5); G.add(win2);
  noInk(G); return { group: G, lamp, win, win2 };
}
