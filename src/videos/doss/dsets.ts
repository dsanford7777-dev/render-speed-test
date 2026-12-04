// The Desmond Doss sets (place.ts says where). Built to the background rules and the production checklist: every post
// reaches the ground, nothing floats (rocks are sunk into what they sit on), far ground has texture, skies are closed,
// trees keep clear of buildings, cameras and the cast, broken material is irregular pieces (never boxes).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, pineGeo, bushGeo, rockGeo, rockWall, rockTex, dirtTex } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, CLIFF, CRATERS, rimY, ridgeY, STUMP, NET, PARADE, BARRACKS, FLAGPOLE, campY, ROOM, DESK, BUNK, WH, lawnY } from "./place";
import { dsSkyTex, SkyKind, flag48Tex, netTex, mudTex, lawnTex, rep, coralTex } from "./dpaint";

/** every rock on the ridge big enough to trip over (x, base y, z, radius): the framing check fails anyone standing in one */
export const RIDGE_ROCKS: [number, number, number, number][] = [];

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = dsSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string, map?: () => THREE.Texture) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true, ...(map ? { map: map() } : {}) }))); shadowAll(a); G.add(a); };
/** pines at spots [x, y, z, scale] */
const pines = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
  const fol: Fol = [], bark: Fol = [];
  spots.forEach(([x, y, z, s], i) => { const h = 11 * s, [f, t] = pineGeo(h, 2.6 * s, i + 3); fol.push({ g: f, m: M4(x, y - 0.2, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y - 0.2, z, i) }); });
  facets(G, fol, "dsPine" + key, "#36543a"); facets(G, bark, "dsBark" + key, "#4a3c30");
};
/** broad leafy trees at spots [x, y, z, scale]: a trunk that reaches the ground, three or four clumps of crown */
const leafy = (G: THREE.Object3D, b: Batch, spots: [number, number, number, number][], key: string, col = "#4f7a34") => {
  const leaf: Fol = [], bark = M("dsTrunk" + key, "#4a3a2c");
  spots.forEach(([x, y, z, s], i) => { b.add(new THREE.CylinderGeometry(0.28 * s, 0.42 * s, 5.2 * s, 8).translate(x, y + 2.4 * s, z), bark);
    for (let k = 0; k < 3; k++) leaf.push({ g: bushGeo(2.2 * s, i * 7 + k, 4), m: M4(x + (k - 1) * 1.4 * s, y + (3.8 + (k % 2) * 1.2) * s, z + ((k * 5) % 3 - 1) * 0.9 * s, i + k), tint: 0.85 + 0.25 * rr(i * 3 + k) });
    leaf.push({ g: bushGeo(2.7 * s, i * 3 + 1, 5), m: M4(x, y + 5.6 * s, z, i), tint: 0.95 }); });
  facets(G, leaf, "dsLeaf" + key, col);
};
const tintTerrain = (g: THREE.BufferGeometry, k: (x: number, y: number, z: number, ny: number) => [number, number, number]) => {
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = k(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); c.set(v, i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
const flagMesh = (w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: flag48Tex(), side: THREE.DoubleSide }));

// =====================================================================================================================
export type RidgeSet = { group: THREE.Group; skies: Record<"battle" | "dusk", THREE.Mesh> };
/** keep-clear on the plateau: where the cast and the cameras work (the rope spot and the ground behind it) */
const clearTop = (x: number, z: number) => Math.abs(x) < 10 && z < 13;
export function buildRidge(): RidgeSet {
  const G = new THREE.Group(), b = new Batch();
  const crater = (x: number, z: number) => { let k = 0; for (const [cx, cz, r] of CRATERS) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 1.2) k = Math.max(k, 1 - q / 1.2); } return k; };
  const mud = lam("dsMudM", () => ({ map: rep(mudTex(), 1, 1), vertexColors: true }));
  // ---- the plateau: a fine sheet where the story plays, a coarser one beyond (set a hand's width lower so it never shows through) ----
  { const tint = (x: number, _y: number, z: number): [number, number, number] => { const c = crater(x, z), s = 0.5 + 0.5 * Math.sin(x * 0.21 + z * 0.17 + 2 * Math.sin(z * 0.09)), k = (0.92 + 0.14 * rr(Math.floor(x / 3) + Math.floor(z / 3) * 19)) * (1 - 0.42 * c) * (0.88 + 0.12 * s); return [k * 1.02, k, k * 0.95]; };
    const near = tintTerrain(sheet(-60, 60, 0, 48, 300, 120, ridgeY, 4.5), tint), mn = new THREE.Mesh(near, mud); mn.receiveShadow = true; G.add(mn);
    const far = tintTerrain(sheet(-260, 260, 0, 300, 200, 110, (x, z) => ridgeY(x, z) - (Math.abs(x) < 59 && z < 47 ? 0.35 : 0), 4.5), tint), mf = new THREE.Mesh(far, mud); mf.receiveShadow = true; G.add(mf); }
  // ---- the ledge at the foot of the face and the hill falling away below it ----
  { const g = sheet(-320, 320, -460, 0.3, 220, 200, (x, z) => ridgeY(x, Math.min(z, -0.01)), 5.5);
    tintTerrain(g, (x, y, z, ny) => { const low = Math.min(1, Math.max(0, (-y - CLIFF) / 90)), k = 0.86 + 0.2 * rr(Math.floor(x / 5) + Math.floor(z / 5) * 23) - 0.14 * (0.5 + 0.5 * Math.sin(x * 0.05 + z * 0.08));
      // the rock bands (steep ground) show pale coral; the rest is torn-up earth, a little greener toward the plain
      if (ny < 0.8) return [1.5 * k, 1.42 * k, 1.22 * k]; return [k * (1 - 0.1 * low), k * (1 + 0.06 * low), k * (0.92 - 0.2 * low)]; });
    const m = new THREE.Mesh(g, mud); m.receiveShadow = true; G.add(m);
    const plain = new THREE.Mesh(new THREE.CircleGeometry(1700, 48).rotateX(-Math.PI / 2), lam("dsPlain", () => ({ map: rep(mudTex(), 200, 200), color: "#a8a880" }))); plain.position.set(0, -CLIFF - 111.6, -300); plain.receiveShadow = true; G.add(plain); }
  // ---- the face: rough coral rock, its top following the saw-tooth rim ----
  { const H0 = CLIFF + 1, g = rockWall(520, H0, 1.15, 1.0, 7, 5); g.rotateY(Math.PI);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) / H0; p.setY(i, -CLIFF - 1 + v * (CLIFF + 1 + rimY(p.getX(i)) + 0.3)); }
    p.needsUpdate = true; g.computeVertexNormals();
    // smooth-shaded and its own shadows off: flat facets and the rim's cast shadows read as panes of paper and glass on a face this big
    const m = new THREE.Mesh(g, lam("dsFaceM3", () => ({ map: coralTex(), color: "#ece4d2" }))); m.position.z = 0.15; m.castShadow = true; m.receiveShadow = false; G.add(m); }
  // ---- rocks: the broken rim, teeth along the skyline, rubble on the plateau, talus at the foot of the face ----
  { const rim: Fol = [], big: Fol = [], rub: Fol = [], tal: Fol = [];
    for (let i = 0; i < 1500; i++) { const x = -260 + (i / 1500) * 520 + (rr(i) - 0.5) * 0.4, s = 0.12 + rr(i + 100) * 0.22, z = -0.12 + rr(i + 200) * 0.6; rim.push({ g: rockGeo(s, i, 1, 0.75), m: M4(x, ridgeY(x, Math.max(z, 0.01)) + 0.02, z, i), tint: 0.9 + 0.25 * rr(i + 300) }); }
    for (let i = 0; i < 70; i++) { const x = -250 + rr(i + 1000) * 500, z = 0.9 + rr(i + 1100) * 2.4, s = 1.0 + rr(i + 1200) * 1.5; if (clearTop(x, z + 2) || Math.abs(x) < 12) continue;
      big.push({ g: rockGeo(s, i + 9, 0, 1.15), m: M4(x, ridgeY(x, z) + s * 0.25, z, i), tint: 0.9 + 0.2 * rr(i + 1300) }); RIDGE_ROCKS.push([x, ridgeY(x, z), z, s]); }
    for (let i = 0; i < 900; i++) { const x = -110 + rr(i + 2000) * 220, z = 0.8 + Math.pow(rr(i + 2100), 1.4) * 90, s = 0.14 + rr(i + 2200) * 0.75;
      if (clearTop(x, z) && s > 0.22) continue; if (crater(x, z) > 0.45) continue;
      rub.push({ g: rockGeo(s, i + 17, 0, 0.65), m: M4(x, ridgeY(x, z) + s * 0.1, z, i), tint: 0.85 + 0.3 * rr(i + 2300) }); if (s >= 0.45) RIDGE_ROCKS.push([x, ridgeY(x, z), z, s]); }
    // talus: clear where the sling lands (x -1..4.5) and under the net
    for (let i = 0; i < 520; i++) { const x = -120 + rr(i + 3000) * 240, z = -0.9 - Math.pow(rr(i + 3100), 1.6) * 5.5, s = 0.2 + rr(i + 3200) * 0.8;
      if (x > -2.5 && x < 6 && z < -1.2) continue; if (Math.abs(x - NET.x) < NET.w + 1.5 && z < -1.3) continue; if (z < -2.6 && s > 0.4) continue;
      tal.push({ g: rockGeo(s, i + 31, 0, 0.7), m: M4(x, -CLIFF + s * 0.1, z, i), tint: 0.88 + 0.26 * rr(i + 3300) }); if (s >= 0.45) RIDGE_ROCKS.push([x, -CLIFF, z, s]); }
    const coral = () => coralTex("dsCoralRockC", "#b2a68e");
    facets(G, rim, "dsRimRock", "#d8ccb4", coral); facets(G, big, "dsBigRock", "#d0c4ac", coral); facets(G, rub, "dsRubble", "#c4b8a0", coral); facets(G, tal, "dsTalus", "#d0c4ac", coral); }
  // ---- shattered trees: bare trunks broken off at different heights, each sunk into the ground; the stump Doss ties off to ----
  { const bark = M("dsBurnt", "#3a322a"), cut = M("dsCutWood", "#c8a878");
    for (let i = 0; i < 46; i++) { const x = -90 + rr(i + 4000) * 180, z = 5 + rr(i + 4100) * 75, h = 0.9 + rr(i + 4200) * 3.0, r0 = 0.14 + rr(i + 4300) * 0.14;
      if (clearTop(x, z)) continue; if (crater(x, z) > 0.2) continue;
      const y = ridgeY(x, z), tr = new THREE.CylinderGeometry(r0 * 0.7, r0, h + 0.3, 7); tr.rotateZ((rr(i + 4400) - 0.5) * 0.24); tr.translate(x, y + h / 2 - 0.15, z); b.add(tr, bark);
      // the broken top: two or three splinters
      for (let k = 0; k < 3; k++) { const sp = new THREE.ConeGeometry(r0 * 0.34, 0.3 + 0.4 * rr(i * 5 + k), 4); sp.translate(x + (k - 1) * r0 * 0.45, y + h + 0.12, z + ((k * 2) % 3 - 1) * r0 * 0.3); b.add(sp, bark); }
      RIDGE_ROCKS.push([x, y, z, r0 + 0.2]); }
    const [sx, , sz] = STUMP, sy = ridgeY(sx, sz);
    b.add(new THREE.CylinderGeometry(0.27, 0.36, 0.8, 10).translate(sx, sy + 0.2, sz), bark); b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 10).translate(sx, sy + 0.61, sz), cut);
    RIDGE_ROCKS.push([sx, sy, sz, 0.5]); }
  // ---- the cargo net up the face ----
  { const g = new THREE.PlaneGeometry(NET.w * 2, CLIFF + 0.7, 6, 14), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.1 * Math.sin(p.getY(i) * 1.7 + p.getX(i)));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: netTex(), alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(NET.x, -CLIFF / 2 + 0.3, -1.12); G.add(m);
    // two stakes on the rim it hangs from
    for (const dx of [-NET.w + 0.3, NET.w - 0.3]) b.add(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 6).translate(NET.x + dx, ridgeY(NET.x + dx, 0.7) + 0.3, 0.7), M("dsStake", "#6a5236")); }
  // ---- scrub on the hill below and on the far plateau ----
  { const scrub: Fol = [];
    for (let i = 0; i < 1700; i++) { const x = -300 + rr(i + 5000) * 600, z = -17 - Math.pow(rr(i + 5100), 0.8) * 430, s = 0.6 + rr(i + 5200) * 1.7;
      // clear where the cameras and the climbing riflemen are on the hill
      if (Math.hypot(x + 31, z + 138) < 26 || Math.hypot(x - 40, z + 206) < 16) continue;
      scrub.push({ g: bushGeo(s, i + 3, 4), m: M4(x, ridgeY(x, z) - 0.15, z, i), tint: 0.75 + 0.45 * rr(i + 5300) }); }
    { const hr: Fol = []; for (let i = 0; i < 700; i++) { const x = -260 + rr(i + 5500) * 520, z = -15 - rr(i + 5600) * 400, s = 0.25 + rr(i + 5700) * 1.1; if (Math.hypot(x + 31, z + 138) < 26 && s > 0.4) continue; hr.push({ g: rockGeo(s, i + 41, 0, 0.6), m: M4(x, ridgeY(x, z) + s * 0.05, z, i), tint: 0.85 + 0.3 * rr(i + 5800) }); }
      facets(G, hr, "dsHillRock", "#c4baa4", () => coralTex("dsCoralRockC", "#b2a68e")); }
    for (let i = 0; i < 160; i++) { const x = -240 + rr(i + 6000) * 480, z = 70 + rr(i + 6100) * 200, s = 0.6 + rr(i + 6200) * 1.2; scrub.push({ g: bushGeo(s, i + 5, 4), m: M4(x, ridgeY(x, z) - 0.15, z, i), tint: 0.7 + 0.3 * rr(i + 6300) }); }
    facets(G, scrub, "dsScrub", "#56663a"); }
  const skies = { battle: skyPl(G, "battle", "#7f8894", 0, -80, 1500, 1100, -330), dusk: skyPl(G, "dusk", "#5a3f6e", 0, -80, 1499, 1100, -330) };
  b.build(G, true); noInk(G);
  return { group: G, skies };
}

// =====================================================================================================================
export type CampSet = { group: THREE.Group; turf: (x: number, z: number) => number | null };
export function buildCamp(): CampSet {
  const G = new THREE.Group(), ox = SET.camp[0], b = new Batch();
  const gy = (x: number, z: number) => campY(x - ox, z);
  { const m = new THREE.Mesh(sheet(ox - 500, ox + 500, -260, 520, 160, 120, gy, 7), lam("dsCampGround", () => ({ map: rep(lawnTex(), 1, 1), color: "#d8dcc0" }))); m.receiveShadow = true; G.add(m);
    // the parade ground: packed dirt laid on the ground's own shape
    const pg = new THREE.Mesh(sheet(ox + PARADE.x0, ox + PARADE.x1, PARADE.z0, PARADE.z1, 68, 38, (x, z) => gy(x, z) + 0.035, 6), lam("dsParade", () => ({ map: dirtTex("dsParadeT", "#b09a72"), color: "#d8c8a4" }))); pg.receiveShadow = true; G.add(pg); }
  // the barracks: white clapboard, a green roof along the long side, a row of windows, a door with steps
  { const wall = M("dsBarrackWall", "#f0ede2"), roof = M("dsBarrackRoof", "#4a5a4a"), trim = M("dsBarrackTrim", "#fbf9f2"), glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.26, 0.34) }), doorM = M("dsBarrackDoor", "#3f5340");
    for (const [bx, bz] of BARRACKS) { const x = ox + bx, w = 22, d = 9, h = 3.5, y0 = gy(x, bz - d / 2) - 0.25;
      b.add(B(x - w / 2, y0, bz - d / 2, x + w / 2, y0 + h + 0.25, bz + d / 2, 2), wall);
      const sh = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.4, 0), new THREE.Vector2(0, 2.3), new THREE.Vector2(d / 2 + 0.4, 0)]), rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false }); rg.translate(0, 0, -w / 2 - 0.4); rg.rotateY(Math.PI / 2); rg.translate(x, y0 + h + 0.25, bz); b.add(rg, roof);
      for (let k = 0; k < 8; k++) { const wx = x - w / 2 + 1.6 + k * 2.7; if (k === 4) continue;
        b.add(B(wx - 0.62, y0 + 1.25, bz - d / 2 - 0.05, wx + 0.62, y0 + 2.85, bz - d / 2), trim);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.36), glass); gl.rotation.y = Math.PI; gl.position.set(wx, y0 + 2.05, bz - d / 2 - 0.06); G.add(gl);
        b.add(B(wx - 0.03, y0 + 1.37, bz - d / 2 - 0.08, wx + 0.03, y0 + 2.73, bz - d / 2 - 0.06), trim); b.add(B(wx - 0.5, y0 + 2.02, bz - d / 2 - 0.08, wx + 0.5, y0 + 2.08, bz - d / 2 - 0.06), trim); }
      const dx = x - w / 2 + 1.6 + 4 * 2.7; b.add(B(dx - 0.6, y0 + 0.45, bz - d / 2 - 0.05, dx + 0.6, y0 + 2.75, bz - d / 2), doorM);
      for (let s = 0; s < 2; s++) b.add(B(dx - 0.9, y0 - 0.2, bz - d / 2 - 0.45 * (s + 1), dx + 0.9, y0 + 0.45 - 0.22 * (s + 1) + 0.22, bz - d / 2 - 0.45 * s), M("dsStep", "#b8b0a0")); } }
  // the flagpole (down into the ground) and the flag
  { const [fx, , fz] = FLAGPOLE, y0 = gy(ox + fx, fz); b.add(new THREE.CylinderGeometry(0.06, 0.09, 11.4, 8).translate(ox + fx, y0 + 5.4, fz), M("dsPole", "#e8e8e4")); b.add(new THREE.SphereGeometry(0.14, 10, 8).translate(ox + fx, y0 + 11.15, fz), M("dsPoleBall", "#d8b04a"));
    b.add(new THREE.CylinderGeometry(0.5, 0.6, 0.3, 12).translate(ox + fx, y0 + 0.1, fz), M("dsStep", "#b8b0a0"));
    const fl = flagMesh(3.0, 1.58); fl.position.set(ox + fx - 1.56, y0 + 10.1, fz); fl.rotation.y = Math.PI; G.add(fl); }
  // pines behind the barracks and down both sides (clear of the buildings, the parade ground and the cameras)
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 620; i++) { const x = -420 + rr(i + 7000) * 840, z = -200 + rr(i + 7100) * 660; if (z < 52 && Math.abs(x) < 62) continue; if (z < -30 && Math.abs(x) < 110) continue; spots.push([ox + x, gy(ox + x, z), z, 0.85 + rr(i + 7200) * 0.7]); }
    pines(G, spots, "camp"); }
  skyPl(G, "day", "#3f78c0", ox, 60, 1300, 900, -80);
  b.build(G, true); noInk(G);
  const turf = (x: number, z: number) => { const lx = x - ox; if (lx > PARADE.x0 - 0.3 && lx < PARADE.x1 + 0.3 && z > PARADE.z0 - 0.3 && z < PARADE.z1 + 0.3) return null;
    for (const [bx, bz] of BARRACKS) if (Math.abs(lx - bx) < 11.6 && Math.abs(z - bz) < 5.8) return null; if (Math.hypot(lx - FLAGPOLE[0], z - FLAGPOLE[2]) < 0.8) return null; return gy(x, z) + 0.02; };
  return { group: G, turf };
}

// =====================================================================================================================
export type RoomKind = "barracks" | "office";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { barracks: new THREE.Group(), office: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("dsRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("dsRmOak", () => ({ map: planksHD(), color: "#6a4630" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  // ---- the barracks at night: board walls, a row of double bunks along the back wall, foot lockers, dark windows, one hanging lamp ----
  { const R = dress.barracks, rb = new Batch(), wall = lam("dsBkWall", () => ({ map: planksHD(), color: "#c9c4a4" })); walls(rb, wall, M("dsBkCeil", "#d8d2ba"));
    const iron = M("dsBunkIron", "#3e4a3a"), sheetM = M("dsBunkSheet", "#eeeadd"), blanket = M("dsBunkBlanket", "#6a6e46"), locker = M("dsLocker", "#55603c");
    for (const bx of [BUNK[0] - 3.0, BUNK[0], BUNK[0] + 3.0, BUNK[0] + 6.0]) { const x0 = ox + bx - 1.0, x1 = ox + bx + 1.0, zf = z1 - 1.0, zb = z1 - 0.08;
      for (const [px, pz] of [[x0, zf], [x1, zf], [x0, zb], [x1, zb]]) rb.add(B(px - 0.035, 0, pz - 0.035, px + 0.035, 1.78, pz + 0.035), iron);
      for (const y of [0.42, 1.24]) { rb.add(B(x0, y - 0.05, zf, x1, y, zb), iron); rb.add(B(x0 + 0.03, y, zf + 0.03, x1 - 0.03, y + 0.13, zb - 0.03), sheetM); rb.add(B(x0 + 0.5, y + 0.13, zf + 0.02, x1 - 0.02, y + 0.17, zb - 0.02), blanket); rb.add(B(x0 + 0.06, y + 0.13, zf + 0.12, x0 + 0.46, y + 0.24, zb - 0.12), sheetM); }
      rb.add(B(x1 - 0.75, 0, zf - 0.62, x1 - 0.05, 0.4, zf - 0.14), locker); }
    for (const x of [-3.1, -0.1, 2.9]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.016, 0.032) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, 2.2, z1 - 0.02); R.add(wn); rb.add(B(ox + x - 0.5, 1.64, z1 - 0.05, ox + x + 0.5, 1.7, z1), M("dsBkSill", "#eeeadc")); }
    rb.add(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 4).translate(ox + 0.6, h - 0.35, 1.6), iron); rb.add(new THREE.ConeGeometry(0.22, 0.16, 12, 1, true).translate(ox + 0.6, h - 0.72, 1.6), M("dsLampShade", "#3a4a3a", { side: THREE.DoubleSide }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.8, 1.8) })); bulb.position.set(ox + 0.6, h - 0.8, 1.6); R.add(bulb);
    rb.build(R, true); }
  // ---- the orderly office: plaster, a desk with a closed front, a filing cabinet, the flag on its staff, bright windows ----
  { const O = dress.office, ob = new Batch(), plaster = M("dsOfWall", "#d6d0b8"); walls(ob, plaster, M("dsOfCeil", "#e8e2d2"));
    const [dx, , dz] = DESK; ob.add(B(ox + dx - 0.95, 0.76, dz - 0.45, ox + dx + 0.95, 0.82, dz + 0.45), oak); ob.add(B(ox + dx - 0.9, 0, dz - 0.4, ox + dx + 0.9, 0.76, dz - 0.34), oak);
    for (const sx of [-1, 1]) ob.add(B(ox + dx + sx * 0.9, 0, dz - 0.4, ox + dx + sx * 0.84, 0.76, dz + 0.4), oak);
    ob.add(B(ox + 3.5, 0, z1 - 0.7, ox + 4.3, 1.45, z1 - 0.05), M("dsFile", "#5a6050")); ob.add(B(ox - w, 0, z1 - 0.03, ox + w, 0.95, z1), M("dsOfWains", "#8a7a5a"));
    for (const x of [-3.6, 3.0]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, 1.95, z1 - 0.04); O.add(wn);
      ob.add(B(ox + x - 0.03, 1.2, z1 - 0.07, ox + x + 0.03, 2.7, z1 - 0.045), plaster); ob.add(B(ox + x - 0.65, 1.92, z1 - 0.07, ox + x + 0.65, 1.98, z1 - 0.045), plaster); }
    // the flag hangs from a staff standing on the floor, clear of the desk
    ob.add(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 6).translate(ox + 1.5, 1.25, z1 - 0.3), M("dsStaff", "#c9a23a")); ob.add(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 10).translate(ox + 1.5, 0.04, z1 - 0.3), M("dsStaff", "#c9a23a"));
    const fl = flagMesh(0.95, 0.5); fl.rotation.set(0, Math.PI, 0.08); fl.position.set(ox + 1.0, 2.22, z1 - 0.32); O.add(fl);
    ob.build(O, true); }
  const lamp = new THREE.PointLight("#ffe0a8", 0, 12, 1.2); lamp.position.set(ox + 0.6, h - 0.85, 1.6); G.add(lamp);
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox - 1.0, 2.4, 2.4); G.add(win);
  noInk(G);
  return { group: G, dress, lamp, win };
}

// =====================================================================================================================
export type LawnSet = { group: THREE.Group; turf: (x: number, z: number) => number | null };
export function buildLawn(): LawnSet {
  const G = new THREE.Group(), ox = SET.lawn[0], b = new Batch();
  const gy = (x: number, z: number) => lawnY(x - ox, z);
  { const m = new THREE.Mesh(sheet(ox - 400, ox + 400, -260, 300, 140, 100, gy, 7), lam("dsLawnM", () => ({ map: rep(lawnTex(), 1, 1) }))); m.receiveShadow = true; G.add(m); }
  // ---- the White House: the main block, two rows of windows, the portico (six columns, a pediment), steps to the lawn ----
  { const white = M("dsWhWall", "#f3f1e9"), stone = M("dsWhStone", "#e2dfd4"), glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.14, 0.18, 0.26) }), { z, w, h, colZ, colH } = WH, base = 1.3;
    b.add(B(ox - w / 2, -0.4, z, ox + w / 2, h, z + 18), white); b.add(B(ox - w / 2 - 0.3, h, z - 0.3, ox + w / 2 + 0.3, h + 0.5, z + 18.3), stone);
    // the roof balustrade
    b.add(B(ox - w / 2, h + 0.5, z, ox + w / 2, h + 0.62, z + 0.3), stone); b.add(B(ox - w / 2, h + 1.3, z, ox + w / 2, h + 1.45, z + 0.3), stone);
    for (let k = 0; k <= 52; k++) b.add(B(ox - w / 2 + k - 0.09, h + 0.6, z + 0.06, ox - w / 2 + k + 0.09, h + 1.3, z + 0.24), stone);
    for (const row of [0, 1]) for (let k = 0; k < 11; k++) { const wx = ox - 22.5 + k * 4.5; if (Math.abs(wx - ox) < 10) continue; const y = base + 1.4 + row * 5.6;
      b.add(B(wx - 0.95, y - 0.2, z - 0.1, wx + 0.95, y + 3.3, z), stone); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.9), glass); gl.rotation.y = Math.PI; gl.position.set(wx, y + 1.5, z - 0.11); G.add(gl);
      b.add(B(wx - 0.04, y + 0.05, z - 0.14, wx + 0.04, y + 2.95, z - 0.115), white); b.add(B(wx - 0.75, y + 1.46, z - 0.14, wx + 0.75, y + 1.54, z - 0.115), white);
      if (row === 0) b.add(B(wx - 1.15, y + 3.3, z - 0.3, wx + 1.15, y + 3.55, z), stone); }
    // the portico: its floor, six columns standing on it, the entablature and the pediment
    b.add(B(ox - 11.4, -0.4, colZ - 1.4, ox + 11.4, base, z), stone);
    for (let s = 0; s < 5; s++) b.add(B(ox - 11.4, -0.4, colZ - 1.4 - 0.55 * (s + 1), ox + 11.4, base - 0.26 * (s + 1), colZ - 1.4 - 0.55 * s), stone);
    for (const cx of [-9.6, -5.76, -1.92, 1.92, 5.76, 9.6]) { b.add(new THREE.CylinderGeometry(0.52, 0.6, colH, 18).translate(ox + cx, base + colH / 2, colZ), white); b.add(B(ox + cx - 0.78, base, colZ - 0.78, ox + cx + 0.78, base + 0.3, colZ + 0.78), stone); b.add(B(ox + cx - 0.74, base + colH - 0.4, colZ - 0.74, ox + cx + 0.74, base + colH, colZ + 0.74), stone); }
    const top = base + colH; b.add(B(ox - 11.2, top, colZ - 0.9, ox + 11.2, top + 1.4, z), white);
    const sh = new THREE.Shape([new THREE.Vector2(-11.6, 0), new THREE.Vector2(0, 3.3), new THREE.Vector2(11.6, 0)]), pg = new THREE.ExtrudeGeometry(sh, { depth: z - colZ + 1.1, bevelEnabled: false }); pg.translate(ox, top + 1.4, colZ - 1.1); b.add(pg, white);
    b.add(B(ox - 11.7, top + 1.4, colZ - 1.2, ox + 11.7, top + 1.62, z), stone);
    // the door and its fan light, lamps left out
    b.add(B(ox - 1.55, base, z - 0.22, ox + 1.55, base + 4.5, z), stone);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.6), M("dsWhDoor2", "#d9d2bf")); door.rotation.y = Math.PI; door.position.set(ox, base + 1.8, z - 0.24); G.add(door);
    for (const sx of [-1, 1]) for (const row of [0, 1]) { const pn = new THREE.Mesh(new THREE.PlaneGeometry(0.72, row ? 1.5 : 1.3), M("dsWhPanel", "#c4bca6")); pn.rotation.y = Math.PI; pn.position.set(ox + sx * 0.52, base + 0.95 + row * 1.7, z - 0.25); G.add(pn); }
    b.add(B(ox - 0.03, base, z - 0.27, ox + 0.03, base + 3.6, z - 0.24), stone);
    // the flag on the roof
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 6.5, 8).translate(ox, h + 3.6, z + 6), M("dsPole", "#e8e8e4")); const fl = flagMesh(3.4, 1.8); fl.position.set(ox - 1.76, h + 5.9, z + 6); fl.rotation.y = Math.PI; G.add(fl);
    // a clipped hedge along the foot of the wall, either side of the steps
    const hedge: Fol = []; for (let k = 0; k < 40; k++) { const hx = -25 + k * 1.28; if (Math.abs(hx) < 12.4) continue; hedge.push({ g: bushGeo(0.95, k + 11, 4), m: M4(ox + hx, gy(ox + hx, z - 1.4) - 0.2, z - 1.4, k), tint: 0.85 + 0.2 * rr(k) }); }
    facets(G, hedge, "dsHedge", "#3f6a2e"); }
  // trees either side (clear of the house, the cast and the cameras)
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 90; i++) { const x = -160 + rr(i + 8000) * 320, z = -60 + rr(i + 8100) * 190; if (Math.abs(x) < 34 && z > 26) continue; if (Math.abs(x) < 22) continue; spots.push([ox + x, gy(ox + x, z), z, 1.0 + rr(i + 8200) * 0.9]); }
    leafy(G, b, spots, "lawn"); }
  skyPl(G, "day", "#3f78c0", ox, 40, 1300, 900, -80);
  b.build(G, true); noInk(G);
  const turf = (x: number, z: number) => { const lx = x - ox; if (z > WH.colZ - 4.4 && Math.abs(lx) < 11.6) return null; if (z > WH.z - 0.3 && Math.abs(lx) < WH.w / 2 + 0.3) return null; return gy(x, z) + 0.02; };
  return { group: G, turf };
}
void CLIFF;
