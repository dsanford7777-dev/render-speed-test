// The Crossing set (place.ts says where): a winter river choked with drifting ice, the Pennsylvania bank with the
// ferry house and the camp table, the New Jersey landing, the road of the night march, the town at its end.
// Built to the background rules: nothing floats, far ground has texture, the sky is closed, no flag and no logo.
// What moves with the story is placed per frame by the world: the boats, the guns, the ice, the falling snow.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, flame, waterMat, rodGeo } from "../frozen/fsets";
import { NOINK, AFTERINK } from "../bridge/ink";
import { V3, RW, WATER_Y, LEN, SHORE, ROAD_Z, TOWN_X0, TOWN_X1, POST_X, HOUSE, TABLE, DECK_Y, groundY } from "./place";
import { snowTex, roadTex, floeTex, stoneTex, skyTex, flakeTex, rep, SkyKind } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };
const sky = (G: THREE.Object3D, kind: SkyKind, top: string, r: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(0, 450 - 110, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = 450 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a bare winter tree: a trunk and a few boughs (h = height) */
const bareTree = (h: number, seed: number) => { const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.05 * h, 0.085 * h, h * 0.62, 6).translate(0, h * 0.31, 0)];
  for (let k = 0; k < 7; k++) { const a = rr(seed + k) * 6.28, up = 0.5 + 0.45 * rr(seed + k * 3 + 1), len = h * (0.3 + 0.22 * rr(seed + k * 5 + 2)), g = new THREE.CylinderGeometry(0.012 * h, 0.03 * h, len, 5).translate(0, len / 2, 0);
    g.rotateZ(0.5 + 0.5 * rr(seed + k * 7)); g.rotateY(a); g.translate(0, h * (0.36 + 0.3 * up), 0); parts.push(g); }
  return parts; };
/** a gabled house with snow on its roof: stone or painted boards, windows lit or dark; its front (door, windows) faces -z before the yaw */
const house = (G: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, col: string, stone: boolean, lit: boolean, yaw: number) => {
  const g = new THREE.Group(), wall = stone ? lam("crStoneW" + col, () => ({ map: rep(stoneTex(), w / 5, h / 5), color: col })) : M("crWall" + col, col), rf = M("crRoofSnow", "#e9eef3"), eave = M("crEave", "#4a3c34");
  const win = new THREE.MeshBasicMaterial({ color: lit ? new THREE.Color(1.25, 0.95, 0.5) : new THREE.Color(0.16, 0.2, 0.28), fog: true }), frame = M("crFrame", "#e8e2d2");
  g.add(new THREE.Mesh(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), 0), wall));
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, h), new THREE.Vector2(0, h + w * 0.4), new THREE.Vector2(w / 2 + 0.3, h)]), rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -d / 2 - 0.3);
  g.add(new THREE.Mesh(rg, rf)); g.add(new THREE.Mesh(boxGeo(V(-w / 2 - 0.32, h - 0.12, -d / 2 - 0.32), V(w / 2 + 0.32, h, d / 2 + 0.32)), eave));
  // a chimney at one gable end
  g.add(new THREE.Mesh(boxGeo(V(-0.4, h, d / 2 - 0.9), V(0.4, h + w * 0.4 + 0.9, d / 2 - 0.2)), stone ? wall : M("crBrick", "#7a4a3c")));
  for (const sx of [-0.3, 0.3]) for (const sy of h > 4.2 ? [0.3, 0.72] : [0.52]) { const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.06), frame); fm.rotation.y = Math.PI; fm.position.set(sx * w, h * sy, -d / 2 - 0.01); g.add(fm);
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), win); wm.rotation.y = Math.PI; wm.position.set(sx * w, h * sy, -d / 2 - 0.02); g.add(wm);
    for (const [bw, bh] of [[0.05, 0.9], [0.7, 0.05]]) { const br = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), frame); br.rotation.y = Math.PI; br.position.set(sx * w, h * sy, -d / 2 - 0.03); g.add(br); } }
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.9), M("crDoor", "#3a2a22")); dr.rotation.y = Math.PI; dr.position.set(0, 0.95, -d / 2 - 0.012); g.add(dr);
  g.position.set(x, groundY(x, z) - 0.05, z); g.rotation.y = yaw; shadowAll(g); G.add(g); return g; };
/** a river boat of the time, the kind that carried iron down the river: long, low, black, pointed at both ends. Men
 *  stand in it; its floor is at the group's y + 0.06 */
const boat = (k: number) => { const g = new THREE.Group(), len = 11, w = 2.5, h = 0.98, hw = w / 2, b = len / 2;
  const line = (p: THREE.Shape | THREE.Path, i: number) => { const a = hw - i, e = b - 2.2 * i; p.moveTo(-e, 0); p.quadraticCurveTo(-b * 0.7, -a * 0.95, -b * 0.3, -a); p.lineTo(b * 0.3, -a); p.quadraticCurveTo(b * 0.7, -a * 0.95, e, 0); p.quadraticCurveTo(b * 0.7, a * 0.95, b * 0.3, a); p.lineTo(-b * 0.3, a); p.quadraticCurveTo(-b * 0.7, a * 0.95, -e, 0); };
  const out = new THREE.Shape(); line(out, 0); const inner = new THREE.Path(); line(inner, 0.1);
  const wallS = new THREE.Shape(out.getPoints(20)); wallS.holes.push(new THREE.Path(inner.getPoints(20)));
  const wall = new THREE.ExtrudeGeometry(wallS, { depth: h, bevelEnabled: false }); wall.rotateX(-Math.PI / 2); wall.translate(0, -0.5, 0);
  g.add(new THREE.Mesh(wall, lam("crBoatW", () => ({ color: "#4a3e34", flatShading: true }))));
  const rimG = new THREE.ExtrudeGeometry(wallS, { depth: 0.07, bevelEnabled: false }); rimG.rotateX(-Math.PI / 2); rimG.translate(0, h - 0.5, 0);
  g.add(new THREE.Mesh(rimG, lam("crBoatR", () => ({ color: "#8a6e4c", flatShading: true }))));
  const fl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(inner.getPoints(20))), lam("crBoatF", () => ({ color: "#7a6a54" }))); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.06; g.add(fl);
  // the steering sweep over the stern, and a setting pole laid along one side
  const wood = M("crPole", "#8a6a48"); g.add(new THREE.Mesh(rodGeo(V(-b + 1.6, 1.0, 0), V(-b - 3.2, -0.3, 0.5), 0.05), wood)); g.add(new THREE.Mesh(rodGeo(V(-3.6, 0.56, hw - 0.2), V(3.4, 0.6, hw - 0.22), 0.04), wood));
  shadowAll(g); g.visible = false; void k; return g; };
/** a field gun: a bronze barrel on a two-wheeled carriage, its trail on the ground (the muzzle points along +x) */
const gun = () => { const g = new THREE.Group(), b = new Batch(), bronze = M("crBronze", "#8a6a3a"), wood = M("crCarriage", "#5a5a4a"), iron = M("crIron", "#2a2a30");
  b.add(new THREE.CylinderGeometry(0.1, 0.15, 1.9, 12).rotateZ(-Math.PI / 2).translate(0.35, 0.86, 0), bronze); b.add(new THREE.SphereGeometry(0.15, 10, 8).translate(-0.62, 0.86, 0), bronze);
  b.add(rodGeo(V(0.1, 0.7, 0), V(-2.0, 0.08, 0), 0.09), wood); b.add(B(-0.25, 0.6, -0.42, 0.35, 0.76, 0.42), wood);
  for (const s of [-1, 1]) { b.add(new THREE.TorusGeometry(0.58, 0.05, 6, 20).translate(0, 0.62, s * 0.56), iron); for (let k = 0; k < 4; k++) b.add(B(-0.56, 0.6, s * 0.56 - 0.02, 0.56, 0.64, s * 0.56 + 0.02).rotateZ(0).applyMatrix4(new THREE.Matrix4().makeTranslation(0, -0.62, 0)).applyMatrix4(new THREE.Matrix4().makeRotationZ(k * Math.PI / 4)).applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0.62, 0)), wood); }
  b.build(g, true); g.visible = false; return g; };

export type RiverSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; water: ReturnType<typeof waterMat>;
  /** the boats and guns the story places (hidden until placed) */
  boats: THREE.Group[]; guns: THREE.Group[];
  /** the ice: drift it to time t, leaving open water round the boats (x, z, yaw) */
  ice: (t: number, boats: [number, number, number][]) => void;
  /** the falling snow, round a point, at time t (k = how hard it falls, 0 = none) */
  snow: (t: number, at: THREE.Vector3, k: number) => void;
  /** the town's and the ferry house's windows are lit */
  lamp: THREE.Group };

export function buildRiver(): RiverSet {
  const G = new THREE.Group(), b = new Batch();
  // ---- the ground: fine where the story happens, coarse fields and low hills all round ----
  { const snow = lam("crSnow", () => ({ map: rep(snowTex(), 1, 1) })), add = (g: THREE.BufferGeometry) => { const me = new THREE.Mesh(g, snow); me.receiveShadow = true; G.add(me); };
    add(sheet(-100, 250, -70, 80, 230, 100, groundY, 7));
    add(sheet(-LEN, -100, -70, 80, 40, 30, groundY, 11)); add(sheet(250, LEN + 200, -70, 80, 40, 30, groundY, 11));
    add(sheet(-LEN, LEN + 200, 80, 560, 50, 40, groundY, 13)); add(sheet(-LEN, LEN + 200, -560, -70, 50, 40, groundY, 13)); }
  // ---- the river: dark moving water, ice driving down it ----
  const water = waterMat("#0e1a2a", "#22364a", "#56667e", "crossing");
  { const g = new THREE.PlaneGeometry(2 * LEN + 200, 2 * SHORE + 3, 360, 44); g.rotateX(-Math.PI / 2); g.translate(100, WATER_Y, 0); const w = new THREE.Mesh(g, water.mat); w.receiveShadow = true; G.add(w); }
  const floeM = lam("crFloe", () => ({ map: floeTex() })), floes: { m: THREE.Mesh; x: number; z: number; r: number; v: number }[] = [];
  for (let i = 0; i < 150; i++) { const r = 0.7 + 1.9 * rr(i * 3.1) * rr(i * 5.3 + 2), z = (rr(i * 7.7 + 1) * 2 - 1) * (SHORE - 0.6 - r * 0.5), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, 0.16, 5 + Math.floor(rr(i + 9) * 4)), floeM);
    m.rotation.y = rr(i + 4) * 6.28; m.scale.z = 0.6 + 0.4 * rr(i + 14); m.receiveShadow = true; G.add(m); floes.push({ m, x: rr(i * 11.3 + 5) * 300, z, r, v: 1.1 + 0.8 * rr(i + 21) }); }
  // rims of shore ice along both banks
  for (const s of [-1, 1]) for (let x = -LEN; x < LEN + 200; x += 3.1) { const r = 0.9 + 1.0 * rr(x * 0.37 + s), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.14, 6), floeM); m.position.set(x + 3 * rr(x + 7), WATER_Y + 0.07, s * (SHORE - 0.2 - 0.5 * rr(x * 1.3))); m.rotation.y = rr(x) * 6; m.scale.z = 0.55; m.receiveShadow = true; G.add(m); }
  const ice = (t: number, boats: [number, number, number][]) => { for (const f of floes) { const x = ((f.x + f.v * t) % 300 + 300) % 300 - 110;
      let clear = true; for (const [bx, bz, yaw] of boats) { const dx = x - bx, dz = f.z - bz, c = Math.cos(yaw), s = Math.sin(yaw), u = dx * c - dz * s, w = dx * s + dz * c; if (Math.abs(u) < 6.2 + f.r && Math.abs(w) < 1.6 + f.r) clear = false; }
      f.m.visible = clear; f.m.position.set(x, WATER_Y + 0.07 + 0.03 * Math.sin(t * 1.1 + f.x), f.z); } };
  // ---- Pennsylvania: the ferry house, the camp table in front of it with a lantern, a stack of crates, a rail fence ----
  const lamp = new THREE.Group(); G.add(lamp);
  const wood = M("crWood", "#6a5038"), dark = M("crDark", "#3a2c22");
  house(G, HOUSE[0], HOUSE[2], 11, 6.5, 5.2, "#b9b0a2", true, true, Math.PI);
  { const [tx, , tz] = TABLE, y = groundY(tx, tz);
    b.add(B(tx - 0.85, y + 0.56, tz - 0.42, tx + 0.85, y + 0.62, tz + 0.42), wood); for (const sx of [-0.75, 0.75]) for (const sz of [-0.34, 0.34]) b.add(B(tx + sx - 0.04, y, tz + sz - 0.04, tx + sx + 0.04, y + 0.56, tz + sz + 0.04), dark);
    b.add(B(tx - 0.3, y + 0.62, tz - 0.2, tx + 0.22, y + 0.63, tz + 0.18), M("crPaper", "#f2ecd8")); b.add(new THREE.CylinderGeometry(0.035, 0.045, 0.07, 8).translate(tx + 0.36, y + 0.655, tz - 0.1), M("crInk", "#1e1c24"));
    b.add(B(tx + 0.6, y + 0.62, tz + 0.12, tx + 0.74, y + 0.86, tz + 0.26), M("crLantern", "#2a2a2e")); flame(lamp, V(tx + 0.67, y + 0.8, tz + 0.19 + 0.09), 0.03);
    for (const [dx, dz, s] of [[5.2, -2.4, 0.9], [6.1, -2.1, 0.7], [5.6, -2.3, 0.6]] as [number, number, number][]) b.add(B(tx + dx - s / 2, y + (s === 0.6 ? 0.9 : 0), tz + dz - s / 2, tx + dx + s / 2, y + (s === 0.6 ? 1.5 : s), tz + dz + s / 2), wood); }
  // ---- New Jersey: the road of the march (a path up from the landing, then east to the town), a rail fence on its far side ----
  { const road = lam("crRoad", () => ({ map: rep(roadTex(), 1, 1) })), y = (x: number, z: number) => groundY(x, z) + 0.035;
    const r1 = new THREE.Mesh(sheet(-40, 245, ROAD_Z - 2.6, ROAD_Z + 2.6, 190, 4, y, 5.2), road); r1.receiveShadow = true; G.add(r1);
    const g2 = sheet(-2.4, 2.4, SHORE + 1.5, ROAD_Z - 2.6, 4, 24, y, 5.2); const r2 = new THREE.Mesh(g2, road); r2.receiveShadow = true; G.add(r2);
    for (let x = -40; x < TOWN_X0 - 8; x += 3.2) { if (Math.abs(x) < 5) continue; const z = ROAD_Z - 4.2, gy = groundY(x, z); b.add(B(x - 0.07, gy, z - 0.07, x + 0.07, gy + 1.15, z + 0.07), dark);
      for (const yy of [0.5, 0.95]) b.add(rodGeo(V(x, gy + yy, z + 0.02), V(x + 3.2, gy + yy + 0.05 * (rr(x) - 0.5), z + 0.02), 0.045), wood); } }
  // ---- the outpost house before the town, and the town: two rows of houses along the road ----
  house(G, POST_X, ROAD_Z - 9.5, 7.5, 5.5, 3.6, "#8a6a52", false, true, Math.PI);
  { const cols: [string, boolean][] = [["#b9b0a2", true], ["#9a5a48", false], ["#c9bfa6", false], ["#7a8478", false], ["#b0a898", true], ["#8a6a52", false]]; let i = 0;
    for (let x = TOWN_X0; x <= TOWN_X1; x += 12.5) for (const s of [-1, 1]) { const [col, st] = cols[i % cols.length], tall = i % 3 !== 1; i++;
      house(G, x + (s > 0 ? 4 : 0), ROAD_Z + s * (9.2 + 1.2 * rr(i)), 8 + 2 * rr(i + 3), 6, tall ? 5.4 : 3.6, col, st, i % 2 === 0, s > 0 ? 0 : Math.PI); } }
  // ---- trees: bare woods along both banks and behind the road, never where the cast or a camera stands ----
  { const trees: Fol = [];
    const put = (x: number, z: number, i: number) => { const h = 6 + rr(i + 30) * 8; for (const g of bareTree(h, i * 13)) trees.push({ g, m: M4(x, groundY(x, z) - 0.2, z, i), tint: 0.7 + 0.45 * rr(i + 40) }); };
    for (let i = 0; i < 520; i++) { const x = -LEN + rr(i + 10) * (2 * LEN + 200), sgn = i % 2 ? 1 : -1, band = i % 5;
      const z = band < 2 ? sgn * (SHORE + 3.5 + rr(i + 20) * 16) : band < 4 ? sgn * (64 + rr(i + 20) * 130) : ROAD_Z - 7 - rr(i + 20) * 14;
      if (z < 0 && z > -62 && x > -62 && x < 26) continue;                       // the camp and the ferry house
      if (z > 0 && z < ROAD_Z + 30 && Math.abs(x) < 16) continue;                 // the landing and the path up from it
      if (Math.abs(z - ROAD_Z) < 6.5) continue;                                  // the road
      if (x > TOWN_X0 - 16 && x < TOWN_X1 + 16 && Math.abs(z - ROAD_Z) < 22) continue; // the town
      if (Math.abs(x - POST_X) < 10 && Math.abs(z - ROAD_Z) < 16) continue;        // the outpost
      if (z > ROAD_Z + 4 && z < ROAD_Z + 30) continue;                           // where the cameras of the march stand
      put(x, z, i); }
    facets(G, trees, "crTree", "#3e3630"); }
  const skies = { dusk: sky(G, "dusk", "#39406a", 900), night: sky(G, "night", "#0e1630", 899), dawn: sky(G, "dawn", "#5a6688", 898), grey: sky(G, "grey", "#8e9cb0", 897) };
  b.build(G, true); noInk(G);
  const boats = [0, 1, 2, 3, 4].map((k) => { const bt = boat(k); bt.traverse((c) => c.layers.set(NOINK)); G.add(bt); return bt; });
  const guns = [0, 1, 2, 3].map(() => { const gn = gun(); gn.traverse((c) => c.layers.set(NOINK)); G.add(gn); return gn; });
  // ---- the falling snow: a box of flakes that follows the picture, each flake a pure function of time ----
  const NF = 2600, BX = 46, BY = 16, base = new Float32Array(NF * 3), fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NF * 3), 3));
  for (let i = 0; i < NF; i++) { base[i * 3] = rr(i * 1.7) * BX; base[i * 3 + 1] = rr(i * 2.3 + 5) * BY; base[i * 3 + 2] = rr(i * 3.1 + 9) * BX; }
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: flakeTex(), alphaTest: 0.05, color: new THREE.Color(0.95, 0.97, 1.0), size: 0.085, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  flakes.frustumCulled = false; flakes.layers.set(AFTERINK); flakes.visible = false; G.add(flakes);
  const md = (a: number, m: number) => ((a % m) + m) % m;
  const snow = (t: number, at: THREE.Vector3, k: number) => { flakes.visible = k > 0; if (k <= 0) return; const a = fg.attributes.position.array as Float32Array, n = Math.round(NF * Math.min(1, k));
    // the flakes live in world space (they do not ride along with the camera): each wraps inside a box centred on the picture
    for (let i = 0; i < NF; i++) { const fall = 2.6 + 1.5 * rr(i + 3), wx = 3.4 + 1.2 * rr(i + 6);
      a[i * 3] = at.x - BX / 2 + md(base[i * 3] + wx * t - at.x, BX); a[i * 3 + 1] = i < n ? md(base[i * 3 + 1] - fall * t, BY) - 1 : -50; a[i * 3 + 2] = at.z - BX / 2 + md(base[i * 3 + 2] + 0.6 * Math.sin(i) * t - at.z, BX); }
    fg.attributes.position.needsUpdate = true; };
  void RW; void DECK_Y;
  return { group: G, skies, water, boats, guns, ice, snow, lamp };
}
export type { V3 };
