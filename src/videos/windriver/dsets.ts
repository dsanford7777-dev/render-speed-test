// The Wind River sets (place.ts says where). Built to the background rules and the production checklist: every post
// reaches the ground, nothing floats, far ground has texture, skies are closed, trees keep clear of buildings, cameras
// and the cast, winter-safe trees only (pines), no flag anywhere (a wrong star count reads worse than none).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, pineGeo, bushGeo, rockGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { wySkyTex, logTex } from "../dubois/dpaint";
import { SET, valleyY, SHO_TIPIS, ARA_TIPIS, AGENCY, MEET, SIGN, PLAIN, RISE, ROOM, DESK, BENCH, MAP } from "./place";
import { rep, sageTex, tipiTex, boardTex, signTex, PageKind } from "./dpaint";

/** everything in the valley a person must not stand in: [x, z, radius] (lodges, the agency's corners, the sign posts) */
export const SOLIDS: [number, number, number, number][] = [];
/** what is standing right now (the world sets it every frame): the Arapaho camp, the sign */
export const UP = { ara: false, sign: false };
export const isUp = (tag: number) => tag === 0 || (tag === 1 && UP.ara) || (tag === 2 && UP.sign);

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: "day" | "today" | "dusk", top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = wySkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };

/** one lodge at (x, z): a cover on a frame of poles that cross above the smoke hole, a dark door facing the camera side */
const tipi = (G: THREE.Object3D, b: Batch, x: number, z: number, r: number, k: number, cover: THREE.Material, pole: THREE.Material, door: THREE.Material, tag = 0) => {
  const h = r * 2.15, y = valleyY(x, z) - 0.08;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18, 1, true), cover); cone.position.set(x, y + h / 2, z); cone.rotation.y = k * 1.3; cone.castShadow = true; cone.receiveShadow = true; G.add(cone);
  // the poles: from the foot of the cover through the top and on past it, fanning out
  for (let q = 0; q < 9; q++) { const a = q * 0.698 + k, top = h * 0.985, ex = 0.95 + 0.25 * rr(k * 9 + q);
    const p0 = V(x + Math.cos(a) * r * 0.2, y + h * 0.8, z + Math.sin(a) * r * 0.2), p1 = V(x - Math.cos(a) * r * 0.12 * ex * 3, y + top + ex, z - Math.sin(a) * r * 0.12 * ex * 3);
    const d = p1.clone().sub(p0), g = new THREE.CylinderGeometry(0.028, 0.04, d.length(), 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2); b.add(g, pole); }
  // the door: a dark oval lying on the cover, on the camera side
  const slope = Math.atan2(r, h), dm = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), door); dm.scale.set(0.82, 1.5, 1); dm.position.set(x, y + 0.86, z - r * (1 - 0.86 / h) - 0.03); dm.rotation.set(slope, Math.PI, 0, "YXZ"); G.add(dm);
  SOLIDS.push([x, z, r + 0.2, tag]);
};

// =====================================================================================================================
export type ValleySet = { group: THREE.Group; skies: Record<"day" | "dusk" | "today", THREE.Mesh>; turf: (x: number, z: number) => number | null;
  /** dressings that come and go with the story: the Arapaho camp, the sign's two boards, the buffalo */
  ara: THREE.Group; sign: THREE.Group; signOld: THREE.Mesh; signNew: THREE.Mesh; bison: THREE.Group[]; bisonMat: THREE.MeshLambertMaterial[] };
/** a buffalo standing side-on (its head toward +x): a deep chest and hump, a low head, short horns, a thin tail */
const bisonAt = (mat: THREE.MeshLambertMaterial, dark: THREE.MeshLambertMaterial, horn: THREE.Material) => {
  const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], s: [number, number, number] = [1, 1, 1]) => { const ms = new THREE.Mesh(geo, m); ms.position.set(...p); ms.scale.set(...s); ms.castShadow = true; g.add(ms); return ms; };
  const sph = (r: number) => new THREE.SphereGeometry(r, 14, 10);
  add(sph(0.62), mat, [-0.55, 1.12, 0], [1.25, 0.86, 0.72]);            // hindquarters
  add(sph(0.7), dark, [0.35, 1.32, 0], [1.1, 1.08, 0.82]);              // chest and hump
  add(sph(0.5), dark, [0.62, 1.72, 0], [0.9, 0.7, 0.66]);               // the hump's crest
  add(sph(0.42), dark, [1.12, 0.98, 0], [1.0, 1.05, 0.78]);             // the head, carried low
  add(sph(0.2), dark, [1.2, 0.56, 0], [0.9, 1.3, 0.8]);                 // the beard
  for (const s of [-1, 1]) { const hn = add(new THREE.ConeGeometry(0.06, 0.3, 6), horn, [1.08, 1.34, s * 0.3]); hn.rotation.set(s * 0.9, 0, -0.3); }
  for (const [x, zz, hh] of [[-0.85, 0.2, 0.9], [-0.7, -0.2, 0.9], [0.45, 0.22, 0.85], [0.6, -0.2, 0.85]] as [number, number, number][]) add(new THREE.CylinderGeometry(0.11, 0.08, hh, 8), dark, [x, hh / 2, zz]);
  const tl = add(new THREE.CylinderGeometry(0.03, 0.02, 0.7, 5), dark, [-1.3, 1.0, 0]); tl.rotation.z = -0.35;
  return g; };
export function buildValley(): ValleySet {
  const G = new THREE.Group(), b = new Batch(), ara = new THREE.Group(), ba = new Batch(); G.add(ara);
  // ---- the ground: a fine sheet where the story plays (both the camps and the plain), a coarse one out to the bench ----
  const gm = lam("wrGround", () => ({ map: rep(sageTex(), 1, 1), color: "#dcd8b8" }));
  for (const cx of [0, PLAIN]) { const m = new THREE.Mesh(sheet(cx - 90, cx + 90, -60, 110, 220, 200, valleyY, 6), gm); m.receiveShadow = true; G.add(m); }
  { const m = new THREE.Mesh(sheet(-900, 1300, -420, 900, 220, 140, (x, z) => valleyY(x, z) - (((Math.abs(x) < 89 || Math.abs(x - PLAIN) < 89) && z > -59 && z < 109) ? 0.3 : 0), 6), gm); m.receiveShadow = true; G.add(m); }
  // ---- the lodges: the Shoshone camp (always), the Arapaho camp (from 1878 on) ----
  const pole = M("wrPole", "#5a4630"), door = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.07, 0.05, 0.045) });
  const coverS = lam("wrCoverS", () => ({ map: tipiTex("s", "#e2d2ac"), side: THREE.DoubleSide })), coverA = lam("wrCoverA", () => ({ map: tipiTex("a", "#d8c8a4"), side: THREE.DoubleSide }));
  SHO_TIPIS.forEach(([x, z, r], k) => tipi(G, b, x, z, r, k + 1, coverS, pole, door));
  ARA_TIPIS.forEach(([x, z, r], k) => tipi(ara, ba, x, z, r, k + 20, coverA, pole, door, 1));
  // cook fires' thin smoke is left to the story (puffs); drying racks beside a few lodges: two forked posts and a rail
  for (const [x, z] of [[-18, 24], [-34, 25], [-25, 43]] as [number, number][]) { const y = valleyY(x, z); for (const dx of [-0.9, 0.9]) b.add(new THREE.CylinderGeometry(0.04, 0.05, 1.7, 6).translate(x + dx, y + 0.75, z), pole); b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 6).rotateZ(Math.PI / 2).translate(x, y + 1.5, z), pole); SOLIDS.push([x, z, 1.1, 0]); }
  // ---- the agency: a long log house on a stone footing, a porch on posts, a board over the door ----
  { const { x, z, w, d, h } = AGENCY, y0 = valleyY(x, z - d / 2) - 0.3, logM = lam("wrLog", () => ({ map: rep(logTex("wrLogT", "#8a6a4a"), 5, 1.2) })), roof = M("wrRoof", "#5a4634"), stone = M("wrFoot", "#8a8478");
    b.add(B(x - w / 2 - 0.2, y0 - 0.3, z - d / 2 - 0.2, x + w / 2 + 0.2, y0 + 0.3, z + d / 2 + 0.2), stone); b.add(B(x - w / 2, y0 + 0.3, z - d / 2, x + w / 2, y0 + 0.3 + h, z + d / 2, 2), logM);
    const sh = new THREE.Shape([new THREE.Vector2(-d / 2 - 2.4, 0), new THREE.Vector2(0, 2.4), new THREE.Vector2(d / 2 + 0.5, 0)]), rg = new THREE.ExtrudeGeometry(sh, { depth: w + 1, bevelEnabled: false }); rg.translate(0, 0, -w / 2 - 0.5); rg.rotateY(Math.PI / 2); rg.translate(x, y0 + 0.3 + h, z); b.add(rg, roof);
    for (let k = 0; k < 5; k++) { const px = x - w / 2 + 0.4 + (k * (w - 0.8)) / 4; b.add(new THREE.CylinderGeometry(0.1, 0.1, h + 0.5, 8).translate(px, y0 + (h + 0.5) / 2 - 0.2, z - d / 2 - 2.0), pole); }
    b.add(B(x - w / 2, y0, z - d / 2 - 2.2, x + w / 2, y0 + 0.3, z - d / 2), M("wrPorch", "#7a6248"));
    b.add(B(x - 0.6, y0 + 0.3, z - d / 2 - 0.06, x + 0.6, y0 + 2.5, z - d / 2), M("wrDoor", "#4a3626"));
    for (const dx of [-4.6, 4.6]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.24, 0.3) })); gl.rotation.y = Math.PI; gl.position.set(x + dx, y0 + 1.9, z - d / 2 - 0.02); G.add(gl); }
    SOLIDS.push([x - 5, z, 5.5, 0], [x + 5, z, 5.5, 0], [x, z, 5.5, 0]); }
  // ---- the sign: two posts set in the ground, the old board and the new one in the same place ----
  const sign = new THREE.Group(); G.add(sign);
  let signOld: THREE.Mesh, signNew: THREE.Mesh;
  { const { x, z, w, h, y } = SIGN, y0 = valleyY(x, z), bs = new Batch(), post = M("wrSignPost", "#6a5038");
    for (const dx of [-w / 2 + 0.12, w / 2 - 0.12]) bs.add(B(x + dx - 0.09, y0 - 0.4, z - 0.02, x + dx + 0.09, y0 + y + h / 2 + 0.25, z + 0.16), post);
    bs.add(B(x - w / 2 - 0.06, y0 + y - h / 2 - 0.06, z - 0.03, x + w / 2 + 0.06, y0 + y + h / 2 + 0.06, z + 0.02), M("wrSignBack", "#3a2c1e")); bs.build(sign, true);
    const mk = (kind: "old" | "new") => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex(kind) })); m.rotation.y = Math.PI; m.position.set(x, y0 + y, z - 0.045); sign.add(m); return m; };
    signOld = mk("old"); signNew = mk("new"); SOLIDS.push([x - w / 2, z, 0.35, 2], [x + w / 2, z, 0.35, 2]); }
  // ---- the buffalo on the rise out on the plain ----
  const bison: THREE.Group[] = [], bisonMat: THREE.MeshLambertMaterial[] = [];
  for (let k = 0; k < 3; k++) { const mat = new THREE.MeshLambertMaterial({ color: "#5a3e2a", transparent: true }), dark = new THREE.MeshLambertMaterial({ color: "#33241a", transparent: true }), horn = new THREE.MeshLambertMaterial({ color: "#d8d0bc", transparent: true });
    const g = bisonAt(mat, dark, horn); g.visible = false; G.add(g); bison.push(g); bisonMat.push(mat, dark, horn as THREE.MeshLambertMaterial); }
  // ---- sagebrush and rocks: everywhere but where the cast and the cameras work ----
  { const clear = (x: number, z: number) => { for (const cx of [0, PLAIN]) if (Math.abs(x - cx) < 16 && z < 22) return true; if (Math.hypot(x - RISE[0], z - RISE[2]) < 7) return true; for (const [sx, sz, r] of SOLIDS) if (Math.hypot(x - sx, z - sz) < r + 1.2) return true; if (Math.abs(x - MEET[0]) < 44 && z > 16 && z < 50) return true; return false; };
    const sage: Fol = [], rocks: Fol = [];
    for (let i = 0; i < 2600; i++) { const x = -420 + rr(i + 100) * 1260, z = -160 + Math.pow(rr(i + 200), 0.8) * 560, s = 0.35 + rr(i + 300) * 0.55; if (clear(x, z)) continue; sage.push({ g: bushGeo(s, i + 3, 4), m: M4(x, valleyY(x, z) - 0.1, z, i), tint: 0.8 + 0.4 * rr(i + 400) }); }
    for (let i = 0; i < 260; i++) { const x = -300 + rr(i + 500) * 1040, z = -120 + rr(i + 600) * 420, s = 0.18 + rr(i + 700) * 0.4; if (clear(x, z)) continue; rocks.push({ g: rockGeo(s, i + 7, 0, 0.6), m: M4(x, valleyY(x, z) + s * 0.05, z, i), tint: 0.85 + 0.3 * rr(i + 800) }); }
    facets(G, sage, "wrSageBush", "#7f8f6a"); facets(G, rocks, "wrRock", "#a89a84"); }
  // ---- pines on the bench under the range (far back: never near a lodge, the agency or a camera) ----
  { const fol: Fol = [], bark: Fol = [];
    for (let i = 0; i < 520; i++) { const x = -700 + rr(i + 1000) * 1800, z = 150 + rr(i + 1100) * 520, s = 0.8 + rr(i + 1200) * 0.8, h = 11 * s, [f, t] = pineGeo(h, 2.6 * s, i + 3), y = valleyY(x, z) - 0.2;
      fol.push({ g: f, m: M4(x, y, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y, z, i) }); }
    facets(G, fol, "wrPine", "#36543a"); facets(G, bark, "wrBark", "#4a3c30"); }
  const skies = { day: skyPl(G, "day", "#5a8ec8", 200, 60, 1700, 1100, -300), dusk: skyPl(G, "dusk", "#4a5a8a", 200, 60, 1699, 1100, -300), today: skyPl(G, "today", "#4f86c6", 200, 60, 1698, 1100, -300) };
  b.build(G, true); ba.build(ara, true); noInk(G);
  // grass grows everywhere but inside a lodge, under the agency and round the sign posts
  const turf = (x: number, z: number) => { for (const [sx, sz, r, tag] of SOLIDS) if (isUp(tag) && Math.hypot(x - sx, z - sz) < r) return null; return valleyY(x, z) + 0.02; };
  return { group: G, skies, turf, ara, sign, signOld: signOld!, signNew: signNew!, bison, bisonMat };
}

// =====================================================================================================================
export type RoomKind = "washington" | "agency" | "court" | "board";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight; map: THREE.MeshLambertMaterial; pages: Record<PageKind, THREE.Texture> };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { washington: new THREE.Group(), agency: new THREE.Group(), court: new THREE.Group(), board: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("wrRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("wrRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("wrRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  // four walls, a floor and a ceiling with a bottom face (a reverse angle always has its wall)
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  const desk = (bb: Batch) => { const [dx, , dz] = DESK; bb.add(B(ox + dx - 0.95, 0.76, dz - 0.45, ox + dx + 0.95, 0.82, dz + 0.45), oak); bb.add(B(ox + dx - 0.9, 0, dz - 0.4, ox + dx + 0.9, 0.76, dz - 0.34), oak); for (const sx of [-1, 1]) bb.add(B(ox + dx + sx * 0.9, 0, dz - 0.4, ox + dx + sx * 0.84, 0.76, dz + 0.4), oak); };
  const window = (R: THREE.Group, bb: Batch, x: number, trim: THREE.Material, wd = 1.3, ht = 1.6) => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, 2.0, z1 - 0.04); R.add(wn);
    bb.add(B(ox + x - 0.03, 2.0 - ht / 2, z1 - 0.07, ox + x + 0.03, 2.0 + ht / 2, z1 - 0.045), trim); bb.add(B(ox + x - wd / 2, 1.97, z1 - 0.07, ox + x + wd / 2, 2.03, z1 - 0.045), trim); };
  // ---- Washington: pale plaster, a dark wainscot, tall bright windows with red drapes, the desk, a bookcase ----
  { const R = dress.washington, rb = new Batch(), plaster = M("wrWaWall", "#e4dcc6"), drape = M("wrDrape", "#8a2a2a"); walls(rb, plaster, M("wrWaCeil", "#efe8d8"));
    rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.0, z1), darkOak); desk(rb);
    for (const x of [-3.4, 3.3]) { window(R, rb, x, plaster, 1.3, 1.9); for (const sx of [-1, 1]) rb.add(B(ox + x + sx * 0.95 - 0.28, 0.7, z1 - 0.16, ox + x + sx * 0.95 + 0.28, 3.15, z1 - 0.07), drape); }
    // a bookcase between the windows, clear of the people at the desk (it stands against the back wall, left of the desk)
    { const x0 = -1.9, x1 = -0.5; rb.add(B(ox + x0, 0, z1 - 0.42, ox + x1, 2.5, z1 - 0.05), darkOak); for (const y of [0.55, 1.15, 1.75]) { let x = x0 + 0.08, k = 0; while (x < x1 - 0.14) { const bw = 0.07 + 0.05 * ((k * 7) % 3) / 2, bh = 0.4 + 0.12 * ((k * 5) % 4) / 3; rb.add(B(ox + x, y, z1 - 0.46, ox + x + bw, y + bh, z1 - 0.42), M("wrBook" + (k % 5), ["#7a2a24", "#2a4a3a", "#3a3a5a", "#8a6a3a", "#4a2a1a"][k % 5])); x += bw + 0.012; k++; } } }
    rb.build(R, true); }
  // ---- the agency office: squared-log walls, a small window, the desk, a ledger shelf ----
  { const R = dress.agency, rb = new Batch(), logM = lam("wrAgLog", () => ({ map: rep(logTex("wrAgLogT", "#8a6a4a"), 3, 1.1) })); walls(rb, logM, darkOak); desk(rb);
    window(R, rb, -3.2, M("wrAgTrim", "#d8ceb4"), 1.1, 1.1);
    rb.add(B(ox + 2.6, 1.7, z1 - 0.34, ox + 4.4, 1.76, z1 - 0.02), darkOak); for (let k = 0; k < 9; k++) rb.add(B(ox + 2.7 + k * 0.18, 1.76, z1 - 0.3, ox + 2.82 + k * 0.18, 2.12 + 0.06 * (k % 3), z1 - 0.06), M("wrBook" + (k % 5), ["#7a2a24", "#2a4a3a", "#3a3a5a", "#8a6a3a", "#4a2a1a"][k % 5]));
    for (let z = z0 + 1; z < z1; z += 2.2) rb.add(B(ox - w, h - 0.28, z, ox + w, h, z + 0.22), darkOak);
    rb.build(R, true); }
  // ---- the Supreme Court: dark panelling, pale columns, a red drape, the long bench on a dais (the justices stand in
  // behind it on the dais: only chest and head show, as behind any bench) ----
  { const R = dress.court, rb = new Batch(), panel = lam("wrCtPanel", () => ({ map: planksHD(), color: "#5a3e2a" })), marble = M("wrCtMarble", "#e8e2d4"), drape = M("wrCtDrape", "#7a1f24"); walls(rb, M("wrCtWall", "#d8d0bc"), M("wrCtCeil", "#efe8d8"));
    rb.add(B(ox - w, 0, z1 - 0.05, ox + w, 1.5, z1), panel); rb.add(B(ox - 2.6, 1.5, z1 - 0.09, ox + 2.6, h - 0.1, z1 - 0.02), drape);
    for (const x of [-4.3, -2.95, 2.95, 4.3]) { rb.add(new THREE.CylinderGeometry(0.2, 0.23, h - 0.3, 14).translate(ox + x, (h - 0.3) / 2 + 0.15, z1 - 0.4), marble); rb.add(B(ox + x - 0.3, 0, z1 - 0.7, ox + x + 0.3, 0.15, z1 - 0.1), marble); rb.add(B(ox + x - 0.28, h - 0.15, z1 - 0.68, ox + x + 0.28, h, z1 - 0.12), marble); }
    rb.add(B(ox - BENCH.x - 0.3, 0, BENCH.z1, ox + BENCH.x + 0.3, BENCH.dais, z1), floorM);
    rb.add(B(ox - BENCH.x, 0, BENCH.z0, ox + BENCH.x, BENCH.y, BENCH.z1, 1), panel); rb.add(B(ox - BENCH.x - 0.08, BENCH.y, BENCH.z0 - 0.08, ox + BENCH.x + 0.08, BENCH.y + 0.07, BENCH.z1 + 0.05), darkOak);
    for (const x of [-1.5, 0, 1.5]) rb.add(B(ox + x - 0.42, BENCH.dais, z1 - 0.5, ox + x + 0.42, BENCH.dais + 1.75, z1 - 0.38), M("wrCtChair", "#3a2420"));
    rb.build(R, true); }
  // ---- the map board: a plain plastered wall, a wainscot, the framed board ----
  const map = new THREE.MeshLambertMaterial({ map: boardTex("where") }), pages = { where: boardTex("where"), both: boardTex("both"), half: boardTex("half") };
  { const R = dress.board, rb = new Batch(); walls(rb, M("wrBdWall", "#dcd4bc"), M("wrBdCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
    rb.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), darkOak);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), map); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.13); R.add(mp);
    rb.build(R, true); }
  const lamp = new THREE.PointLight("#ffe0a8", 0, 12, 1.2); lamp.position.set(ox + 0.6, h - 0.85, 1.4); G.add(lamp);
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox - 1.0, 2.4, 2.0); G.add(win);
  noInk(G);
  return { group: G, dress, lamp, win, map, pages };
}
