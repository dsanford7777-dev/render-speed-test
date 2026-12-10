// The football set (Daniel, Dec 10 2026: football episodes get their own place, the town stays for town experiments).
// One world, three places, all in the town's art style (flat colours, no ink line on sets, painted boards):
//   THE STADIUM   a field with yard lines and numbers, two end zones in the two teams' colours with the team's NAME in
//                 plain type, a plain initials roundel at midfield, goal posts, a far stand and two end stands full of
//                 people in the teams' colours, a press box, a big screen, wall boards, a sideline board on posts.
//   THE DESK      an analyst desk on a low stage at the near sideline, the field and the stand behind it.
//   THE WAR ROOM  a draft room: the big board on the back wall, a long table, pennants, a clock. It stands far off to
//                 one side (x = 220) so neither place ever shows in the other's shots.
// No logos anywhere: a team is its name or its plain initials on its colours (teams.ts). Cameras stand on the -z side
// looking toward +z, as in every kit, so world +x is screen LEFT.
// What a shot can change (FootballSet.dress / .brands, and the board's face): the two teams, which brand spots are
// dressed, what the board shows. Everything else is built once.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, bushGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { ctex } from "../bridge/paint";
import { skyTex, lawnTex, rep, SkyKind } from "../cfp/spaint";
import { teamKit } from "./teams";
import { adBoard, billboard, poster, van, brandPicks, BrandId, BrandSpot } from "./brands";

export type V3 = [number, number, number];
const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
/** where things stand. Field: 72 long (two 6-deep end zones and 60 of play: 0.6 to a yard), 30 wide. */
export const FB = {
  /** the field's edges; the HOME end zone is at +x (screen left), the away one at -x */
  field: { x0: -36, x1: 36, z0: -15, z1: 15, ez: 6 },
  /** the sideline board on two posts at the near sideline (the kits' 880 x 1100 board): middle x, face z, foot, size */
  board: { x: 10, z: -19.4, y0: 1.5, w: 4.8, h: 6.0 },
  /** the big screen behind the far stand (the same face as the board) */
  screen: { x: 30, z: 47.6, y0: 16.5, w: 12, h: 15 },
  /** the analyst desk: the stage's top (y), where four people stand behind it (their feet), the desk's front (z) */
  desk: { x: -22, y: 0.4, z: -18.8, front: -20.1, top: 1.08, spots: [[-20.05, 0.4, -18.8], [-21.35, 0.4, -18.8], [-22.65, 0.4, -18.8], [-23.95, 0.4, -18.8]] as V3[] },
  /** the war room: its middle (x), the board on the back wall, where people stand behind the table (their feet) */
  war: { x: 220, board: { x: 220, z: 7.9, y0: 2.7, w: 4.4, h: 5.5 }, tableTop: 0.72, spots: [[222.0, 0, 4.3], [220.67, 0, 4.3], [219.33, 0, 4.3], [218.0, 0, 4.3]] as V3[], floor: { x0: 207, x1: 233, z0: -9, z1: 8 } },
  /** the far bench (home) and where a coach stands on each sideline */
  coach: { far: [0, 0, 16.4] as V3, near: [0, 0, -16.4] as V3 },
};
/** yards from the HOME goal line (0..100) -> x */
export const yardX = (n: number) => 30 - 0.6 * n;
/** a spot on the field: `yard` from the home goal line, `across` from the near sideline (0) to the far one (1) */
export const onField = (yard: number, across = 0.5): V3 => [yardX(yard), 0, -15 + 30 * across];

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sstep = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** the land: flat where the stadium and the war room stand, low hills far behind the stand and far behind the cameras */
export const fbLandY = (x: number, z: number) => -0.04 + 14 * sstep(78, 230, z) * (0.75 + 0.25 * Math.sin(x * 0.021 + 1.3)) + 9 * sstep(-110, -280, z) * (0.8 + 0.2 * Math.sin(x * 0.017 + 0.4));
const inRect = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const STAGE = { x0: -25.3, x1: -18.7, z0: -21.6, z1: -17.4 };
/** the ground under a standing figure: the field and its apron, the desk's stage, the war room's floor, the lawn */
export const fbGroundY = (x: number, z: number) => (inRect(x, z, STAGE.x0, STAGE.x1, STAGE.z0, STAGE.z1) ? FB.desk.y : inRect(x, z, -44, 44, -22, 22) || inRect(x, z, FB.war.floor.x0, FB.war.floor.x1, FB.war.floor.z0, FB.war.floor.z1) ? 0 : fbLandY(x, z));

// ---------------- painted faces ----------------
const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, rot = 0, space = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot);
  let z = px; const F = (q: number) => `900 ${q}px ${SANS}`; (g as unknown as { letterSpacing: string }).letterSpacing = `${space}px`; g.font = F(z); while (g.measureText(s).width > maxW && z > 8) { z -= 2; g.font = F(z); }
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, z * 0.04); g.restore(); };
const PX = 4096 / 88, cx = (x: number) => (44 - x) * PX, cy = (z: number) => (22 - z) * PX;
/** the whole playing surface seen from above, drawn the way the main camera sees it (far side up, +x on the left) */
export const fieldTex = (home: string, away: string) => ctex(`fbField_${home}_${away}`, 4096, 2048, (g) => {
  const h = teamKit(home), a = teamKit(away), white = "#f6f6f0", { x0, x1, z0, z1 } = FB.field, R = (xa: number, za: number, xb: number, zb: number) => g.fillRect(cx(Math.max(xa, xb)), cy(Math.max(za, zb)), Math.abs(xb - xa) * PX, Math.abs(zb - za) * PX);
  g.fillStyle = "#3a7e30"; g.fillRect(0, 0, 4096, 2048);
  for (let k = 0; k < 20; k++) { g.fillStyle = k % 2 ? "#4a9a3c" : "#439236"; R(30 - k * 3, z0, 27 - k * 3, z1); }
  g.fillStyle = h.col; R(30, z0, 36, z1); g.fillStyle = a.col; R(-36, z0, -30, z1);
  text(g, h.name.toUpperCase(), cx(33), cy(0), 3.9 * PX, 26 * PX, h.fg, -Math.PI / 2, 10); text(g, a.name.toUpperCase(), cx(-33), cy(0), 3.9 * PX, 26 * PX, a.fg, Math.PI / 2, 10);
  g.fillStyle = white; const L = 0.16;
  R(x0 - 0.35, z0 - 0.35, x1 + 0.35, z0); R(x0 - 0.35, z1, x1 + 0.35, z1 + 0.35); R(x0 - 0.35, z0, x0, z1); R(x1, z0, x1 + 0.35, z1);
  for (let n = 0; n <= 100; n += 5) { const x = yardX(n), w = n % 100 === 0 ? 0.26 : L; R(x - w / 2, z0, x + w / 2, z1); }
  for (let n = 1; n < 100; n++) { if (n % 5 === 0) continue; const x = yardX(n); for (const [za, zb] of [[z0 + 0.1, z0 + 0.75], [-3.4, -2.75], [2.75, 3.4], [z1 - 0.75, z1 - 0.1]]) R(x - 0.05, za, x + 0.05, zb); }
  for (let n = 10; n <= 90; n += 10) { const s = String(n <= 50 ? n : 100 - n); text(g, s, cx(yardX(n)), cy(-9.6), 2.5 * PX, 4 * PX, white, 0, 26); text(g, s, cx(yardX(n)), cy(9.6), 2.5 * PX, 4 * PX, white, Math.PI, 26); }
  // midfield: a plain roundel in the home colour with the initials
  g.beginPath(); g.arc(cx(0), cy(0), 3.7 * PX, 0, 7); g.fillStyle = h.fg; g.fill(); g.beginPath(); g.arc(cx(0), cy(0), 3.4 * PX, 0, 7); g.fillStyle = h.col; g.fill();
  text(g, h.letters, cx(0), cy(0), (h.letters.length > 2 ? 2.2 : 3.6) * PX, 5.6 * PX, h.fg);
});
/** a team's banner: its name on its colour, a rule of its second colour above and below */
export const banTex = (team: string) => ctex("fbBan_" + team, 1024, 256, (g) => { const t = teamKit(team); g.fillStyle = t.col; g.fillRect(0, 0, 1024, 256); g.fillStyle = t.alt === t.col ? t.fg : t.alt; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 234, 1024, 22);
  text(g, t.name.toUpperCase(), 512, 128, 150, 940, t.fg, 0, 6); });
/** a team's plate (a card someone holds, a name on the board): the name on its colour */
export const teamPlateTex = (team: string) => ctex("fbPlate_" + team, 640, 220, (g) => { const t = teamKit(team); g.fillStyle = "#16121a"; g.fillRect(0, 0, 640, 220); g.fillStyle = t.col; g.fillRect(10, 10, 620, 200); g.fillStyle = t.alt === t.col ? t.fg : t.alt; g.fillRect(10, 178, 620, 32);
  text(g, t.name.toUpperCase(), 320, 98, 120, 580, t.fg); });
/** the plate on a desk's front or over a door */
export const signTex = (s: string, bg = "#16121a", fg = "#ffffff") => ctex("fbSign_" + s + bg, 1024, 144, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 144); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(4, 4, 1016, 136); text(g, s, 512, 74, 92, 940, fg); });
const concreteTex = () => ctex("fbConcrete", 256, 256, (g, r) => { g.fillStyle = "#b4b0a8"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 256, r() * 256, 10 + r() * 50, 2 + r() * 3); } });
const carpetTex = () => ctex("fbCarpet", 256, 256, (g, r) => { g.fillStyle = "#2f3d58"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 256, r() * 256, 3, 3); } });
const lampTex = () => ctex("fbLamps", 256, 128, (g) => { g.fillStyle = "#2a2c32"; g.fillRect(0, 0, 256, 128); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(24 + i * 41.6, 22 + j * 42, 15, 0, 7); g.fillStyle = "#fdf8e0"; g.fill(); } });
const clockTex = () => ctex("fbClock", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fillStyle = "#16121a"; g.fill(); g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fillStyle = "#fbf8ee"; g.fill();
  g.strokeStyle = "#16121a"; g.lineCap = "round"; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.lineWidth = 7; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.stroke(); }
  g.lineWidth = 11; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 44, 128 - 40); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 18, 128 - 84); g.stroke(); });

const face = (G: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };
const pic = (tex?: THREE.Texture) => new THREE.MeshLambertMaterial({ map: tex });
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };
const sky = (G: THREE.Object3D, kind: SkyKind, top: string, r: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(0, 450 - 110, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = 450 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

/** the brand spots, in the order brandPicks numbers them */
/** the two teams the set is dressed for when it is built, and for any shot that names none */
export const FB_START_TEAMS: [string, string] = ["Utah", "Georgia"];
/** width of a brand on a wall panel (the panel is 5 wide). 5 fills the panel; 2.6 keeps a brand from filling the frame behind a close-up. */
const WALL_AD = 5;
export const BRAND_SLOTS = ["wall board, right of midfield", "wall board, midfield", "wall board, left of midfield", "billboard by the lot at the right end", "van by the near corner", "poster in the war room"] as const;
export type FootballSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>;
  /** grass grows here (Grass): the lawn outside the stadium */
  turf: (x: number, z: number) => number | null;
  /** the board's face: the sideline board, the big screen and the war room's board all show it (set .map, .needsUpdate) */
  board: THREE.MeshLambertMaterial;
  /** the plate on the desk's front */
  deskSign: THREE.MeshLambertMaterial;
  /** put the two teams on the set: end zones, midfield, banners, the crowd, the trim. Cheap to call every frame. */
  dress: (home: string, away: string) => void;
  /** dress the brand spots for this video (brandPicks): pass the composition's name; `n` spots get a brand, the rest stay plain */
  brands: (video: string, n?: number) => (BrandId | null)[] };

export function buildFootballSet(): FootballSet {
  const G = new THREE.Group(), b = new Batch(), flat = new Batch(); // flat: never casts a shadow (the war room's walls)
  const conc = lam("fbConc", () => ({ map: concreteTex() })), steel = M("fbSteel", "#5a5e66"), white = M("fbWhite", "#f4f1ea"), dark = M("fbDark", "#22242a");
  const trimHome = M("fbTrimHome", "#888888"), trimAway = M("fbTrimAway", "#666666");
  // ---- the ground: lawn and hills; the playing surface (field and apron) as one painted sheet ----
  { const m = new THREE.Mesh(sheet(-800, 800, -460, 460, 160, 110, fbLandY, 7), lam("fbLawn", () => ({ map: rep(lawnTex(), 1, 1) }))); m.receiveShadow = true; G.add(m); }
  const fieldMat = pic();
  { const g = new THREE.PlaneGeometry(88, 44); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (44 - p.getX(i)) / 88, (p.getZ(i) + 22) / 44);
    const m = new THREE.Mesh(g, fieldMat); m.receiveShadow = true; G.add(m); }
  // the stadium's floor round the field (under the stands, the concourse behind the near apron's corners)
  b.add(B(-60, -0.6, 22, 60, -0.01, 52, 3), conc); b.add(B(-60, -0.6, -22, -44, -0.01, 22, 3), conc); b.add(B(44, -0.6, -22, 60, -0.01, 22, 3), conc);
  // ---- goal posts, pylons ----
  { const gold = M("fbGoal", "#f2c230");
    for (const s of [-1, 1]) { const x = s * 36.6; b.add(new THREE.CylinderGeometry(0.16, 0.2, 3.1, 12).translate(x + s * 0.9, 1.55, 0), gold); b.add(B(x, 3.0, -0.14, x + s * 0.9, 3.28, 0.14), gold);
      b.add(new THREE.CylinderGeometry(0.12, 0.12, 5.6, 10).rotateX(Math.PI / 2).translate(x, 3.14, 0), gold);
      for (const z of [-2.8, 2.8]) b.add(new THREE.CylinderGeometry(0.1, 0.1, 6.2, 10).translate(x, 6.2, z), gold);
      b.add(B(x + s * 0.55, 0, -0.38, x + s * 1.25, 1.9, 0.38), s > 0 ? trimHome : trimAway); // the pad round the post's foot
      for (const gx of [s * 30, s * 36]) for (const z of [-15, 15]) b.add(B(gx - 0.09, 0, z - 0.09, gx + 0.09, 0.5, z + 0.09), M("fbPylon", "#f07a22")); } }
  // ---- the stands: stepped concrete; the people are placed below ----
  let sn = 0; const seats: V3[] = [], RISE = 0.85, STEP = 1.5, Y0 = 1.5, FAR = { z: 23.5, rows: 14, x0: -46, x1: 46 }, END = { x: 40.5, rows: 9, z0: -17.5, z1: 17.5 };
  for (let k = 0; k < FAR.rows; k++) { const z = FAR.z + k * STEP, y = Y0 + k * RISE; b.add(B(FAR.x0, 0, z, FAR.x1, y, z + STEP, 3), conc);
    for (let x = FAR.x0 + 0.7; x < FAR.x1 - 0.5; x += 0.95) { const i = ++sn * 3 + k * 7; if (Math.abs(((x + 46) % 15.4) - 7.7) < 0.55 || rr(i) < 0.06) continue; seats.push([x + (rr(i + 1) - 0.5) * 0.2, y, z + 0.7]); } }
  for (const s of [-1, 1]) for (let k = 0; k < END.rows; k++) { const x = s * (END.x + k * STEP), y = Y0 + k * RISE; b.add(B(x, 0, END.z0, x + s * STEP, y, END.z1, 3), conc);
    for (let z = END.z0 + 0.7; z < END.z1 - 0.5; z += 0.95) { const i = ++sn * 3 + k * 5; if (rr(i) < 0.08) continue; seats.push([x + s * 0.7, y, z + (rr(i + 1) - 0.5) * 0.2]); } }
  // the far wall under the first row, with the boards on it; the end walls
  b.add(B(FAR.x0, 0, FAR.z - 0.35, FAR.x1, Y0 + 0.55, FAR.z, 3), conc);
  for (const s of [-1, 1]) b.add(B(s * (END.x - 0.35), 0, END.z0, s * END.x, Y0 + 0.55, END.z1, 3), conc);
  const homeBan = pic(), awayBan = pic(), wallBrand: BrandSpot[] = [], wallBrandIdx = [5, 8, 11];
  for (let k = 0; k < 16; k++) { const x = -41.25 + 5.5 * k, bi = wallBrandIdx.indexOf(k);
    b.add(B(x - 2.56, 0.2, FAR.z - 0.43, x + 2.56, 1.57, FAR.z - 0.35), dark);
    if (bi >= 0) { const sp = adBoard(WALL_AD, 5); sp.group.position.set(x, 0.26, FAR.z - 0.5); G.add(sp.group); wallBrand[bi] = sp; }
    face(G, 5, 1.25, x, 0.885, FAR.z - 0.45, k % 3 === 1 ? awayBan : homeBan); }
  // ---- the press box on the far stand's top, the home name across it ----
  { const top = Y0 + FAR.rows * RISE, z = FAR.z + FAR.rows * STEP; b.add(B(-17, 0, z, 17, top + 5.2, z + 4.5, 3), white); b.add(B(-17.3, top + 5.2, z - 0.4, 17.3, top + 5.6, z + 4.8), steel);
    b.add(B(-16.2, top + 0.7, z - 0.06, 16.2, top + 2.6, z), M("fbGlass", "#2c3a4c")); for (let k = -3; k <= 3; k++) b.add(B(k * 4.6 - 0.1, top + 0.7, z - 0.1, k * 4.6 + 0.1, top + 2.6, z), white);
    face(G, 13.6, 1.9, 0, top + 3.85, z - 0.03, homeBan); }
  // ---- the big screen behind the far stand; the sideline board on two posts; both show the board's face ----
  const board = pic();
  { const { x, z, y0, w, h } = FB.screen; for (const px of [x - w * 0.32, x + w * 0.32]) b.add(B(px - 0.5, 0, z + 0.2, px + 0.5, y0 + h, z + 1.2), steel);
    b.add(B(x - w / 2 - 0.5, y0 - 0.5, z, x + w / 2 + 0.5, y0 + h + 0.5, z + 0.45), dark); face(G, w, h, x, y0 + h / 2, z - 0.05, board); }
  { const { x, z, y0, w, h } = FB.board, post = M("fbPost", "#6a5038");
    for (const px of [x - w / 2 - 0.3, x + w / 2 + 0.3]) b.add(B(px - 0.16, 0, z + 0.04, px + 0.16, y0 + h + 0.2, z + 0.36), post);
    b.add(B(x - w / 2 - 0.16, y0 - 0.16, z - 0.02, x + w / 2 + 0.16, y0 + h + 0.16, z + 0.1), M("fbBoardBack", "#3a2c1e")); b.add(B(x - w / 2 - 0.6, y0 + h + 0.16, z - 0.32, x + w / 2 + 0.6, y0 + h + 0.4, z + 0.44), M("fbBoardCap", "#2a2018"));
    face(G, w, h, x, y0 + h / 2, z - 0.07, board); }
  // ---- two light towers behind the far stand's ends; the far bench ----
  for (const x of [-52, 52]) { b.add(new THREE.CylinderGeometry(0.45, 0.7, 34, 10).translate(x, 17, 50), steel); b.add(B(x - 4, 33, 49.4, x + 4, 37.2, 50), dark); face(G, 7.6, 3.8, x, 35.1, 49.35, new THREE.MeshBasicMaterial({ map: lampTex(), fog: false })); }
  for (const x of [-9, 9]) { b.add(B(x - 5, 0.42, 18.3, x + 5, 0.52, 18.95), white); for (const lx of [-4.6, 0, 4.6]) b.add(B(x + lx - 0.06, 0, 18.4, x + lx + 0.06, 0.42, 18.85), steel);
    b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 14).translate(x + 5.9, 1.05, 18.6), M("fbCooler", "#f07a22")); b.add(B(x + 5.5, 0, 18.25, x + 6.3, 0.7, 18.95), steel); }
  b.add(B(-14.6, 0.36, 18.3, 14.6, 0.42, 18.95), trimHome);
  // ---- the analyst desk: a low stage at the near sideline, the desk, a header on two posts ----
  const deskSign = pic(signTex("THE AI DESK"));
  { const { x0, x1, z0, z1 } = STAGE, y = FB.desk.y, f = FB.desk.front, t = FB.desk.top;
    b.add(B(x0, 0, z0, x1, y - 0.08, z1), dark); b.add(B(x0 - 0.06, y - 0.08, z0 - 0.06, x1 + 0.06, y, z1 + 0.06), trimHome);
    b.add(B(-24.7, y, f, -19.3, t - 0.07, f + 0.8), M("fbDesk", "#3a3f4c")); b.add(B(-24.85, t - 0.07, f - 0.1, -19.15, t, f + 0.92), white);
    face(G, 3.4, 0.47, -22, y + 0.33, f - 0.02, deskSign);
    for (const px of [x0 + 0.25, x1 - 0.25]) b.add(B(px - 0.12, y, z1 - 0.4, px + 0.12, 4.9, z1 - 0.16), steel);
    b.add(B(x0, 4.1, z1 - 0.46, x1, 4.9, z1 - 0.1), dark); face(G, 4.3, 0.6, -22, 4.5, z1 - 0.48, pic(signTex("AIRUNSEVERYTHING", "#d2262a")));
    for (const [mx, c] of [[-20.7, "#f4f1ea"], [-23.3, "#f2c230"]] as [number, string][]) b.add(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 10).translate(mx, t + 0.08, f + 0.3), M("fbMug" + c, c)); }
  // ---- a lot by the near right corner (the van parks there), the billboard beyond the right end stand ----
  b.add(B(-58, -0.6, -34, -40, 0.0, -24.5, 3), lam("fbLot", () => ({ color: "#55585e" })));
  const vanSpot = van(); vanSpot.group.position.set(-48, 0, -29); G.add(vanSpot.group);
  const bill = billboard(9, 6.5); bill.group.position.set(-50, 0, -20.5); G.add(bill.group);
  // ---- the war room ----
  const W = FB.war, { x0: wx0, x1: wx1, z0: wz0, z1: wz1 } = W.floor, wall = M("fbWarWall", "#e6e0d2"), wood = M("fbWarWood", "#5a4030"), WH = 9.6;
  { flat.add(B(wx0, -0.4, wz0, wx1, 0, wz1, 2.5), lam("fbCarpet", () => ({ map: carpetTex() })));
    flat.add(B(wx0 - 0.4, 0, wz1, wx1 + 0.4, WH, wz1 + 0.4), wall); flat.add(B(wx0 - 0.4, 0, wz0, wx0, WH, wz1), wall); flat.add(B(wx1, 0, wz0, wx1 + 0.4, WH, wz1), wall);
    flat.add(B(wx0, 0, wz1 - 0.06, wx1, 1.05, wz1), wood); flat.add(B(wx0, 1.05, wz1 - 0.08, wx1, 1.2, wz1), trimHome);
    flat.add(B(wx0, 0, wz0, wx0 + 0.06, 1.05, wz1), wood); flat.add(B(wx1 - 0.06, 0, wz0, wx1, 1.05, wz1), wood);
    // the big board
    const { x, z, y0, w, h } = W.board; flat.add(B(x - w / 2 - 0.18, y0 - 0.18, z - 0.02, x + w / 2 + 0.18, y0 + h + 0.18, z + 0.1), M("fbWarFrame", "#2a2018")); face(G, w, h, x, y0 + h / 2, z - 0.05, board);
    // the table, with what a draft room has on it
    b.add(B(W.x - 6.2, W.tableTop - 0.1, 2.2, W.x + 6.2, W.tableTop, 3.9), wood); for (const tx of [-5.6, 5.6]) b.add(B(W.x + tx - 0.12, 0, 2.5, W.x + tx + 0.12, W.tableTop - 0.1, 3.6), dark);
    b.add(B(W.x - 6.0, 0.25, 2.28, W.x + 6.0, W.tableTop - 0.1, 2.36), M("fbWarSkirt", "#3a2a1e"));
    for (const lx of [-4.6, -3.2, 3.2, 4.6]) { b.add(B(W.x + lx - 0.3, W.tableTop, 2.8, W.x + lx + 0.3, W.tableTop + 0.03, 3.2), steel); const lid = B(-0.3, 0, -0.015, 0.3, 0.36, 0.015); lid.rotateX(0.22); lid.translate(W.x + lx, W.tableTop + 0.02, 2.76); b.add(lid, steel); }
    b.add(B(W.x - 0.2, W.tableTop, 2.6, W.x + 0.2, W.tableTop + 0.12, 2.95), M("fbPhone", "#c8342c")); b.add(B(W.x + 1.2, W.tableTop, 2.5, W.x + 1.75, W.tableTop + 0.02, 3.1), white); b.add(B(W.x - 1.8, W.tableTop, 2.5, W.x - 1.3, W.tableTop + 0.02, 3.1), white);
    for (const mx of [0.75, 2.4, -2.5]) b.add(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 10).translate(W.x + mx, W.tableTop + 0.08, 2.75), white);
    // a clock, a dark screen, a water cooler, a plant
    { const c = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), new THREE.MeshLambertMaterial({ map: clockTex(), transparent: true, alphaTest: 0.5 })); c.rotation.y = Math.PI; c.position.set(W.x + 5.4, 6.4, wz1 - 0.04); G.add(c); }
    flat.add(B(W.x + 3.6, 2.6, wz1 - 0.12, W.x + 7.2, 4.7, wz1), dark); flat.add(B(W.x + 3.72, 2.72, wz1 - 0.14, W.x + 7.08, 4.58, wz1 - 0.12), M("fbScreenOff", "#2c3a4c"));
    b.add(B(wx0 + 0.6, 0, 6.6, wx0 + 1.3, 1.15, 7.3), white); b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.75, 14).translate(wx0 + 0.95, 1.52, 6.95), M("fbWater", "#9ac4e0"));
    b.add(new THREE.CylinderGeometry(0.42, 0.32, 0.7, 12).translate(wx1 - 1.0, 0.35, 6.9), M("fbPot", "#8a5a3a")); facets(G, [{ g: bushGeo(0.9, 5, 5), m: M4(wx1 - 1.0, 1.0, 6.9) }], "fbPlant", "#3f8a44");
    // pennants on a string along the back wall, in the colours of teams our episodes talk about
    const teams = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "Boise State", "USC", "Alabama", "Ohio State", "Michigan", "Oregon", "LSU"];
    flat.add(B(wx0, 9.0, wz1 - 0.05, wx1, 9.04, wz1 - 0.02), dark);
    const tri = new THREE.Shape([new THREE.Vector2(-0.42, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0, -1.0)]);
    for (let k = 0; k < 24; k++) { const t = teamKit(teams[k % teams.length]), g = new THREE.ShapeGeometry(tri); g.rotateY(Math.PI); g.translate(wx0 + 1.2 + k * 1.03, 9.0, wz1 - 0.05); flat.add(g, M("fbPen" + t.col, t.col)); } }
  const warPoster = poster(1.7); warPoster.group.position.set(W.x - 5.6, 2.9, wz1 - 0.1); G.add(warPoster.group);
  // ---- trees and bushes far off (never near the field, a camera or the cast) ----
  { const fol: Fol = [], bark: Fol = [], bush: Fol = [];
    for (let i = 0; i < 760; i++) { const back = i % 3 !== 0, x = -480 + rr(i + 10) * 960, z = back ? 62 + Math.pow(rr(i + 20), 0.7) * 300 : -70 - rr(i + 20) * 280, s = 0.8 + rr(i + 30) * 0.8, [f, t] = pineGeo(10 * s, 2.5 * s, i + 3), y = fbLandY(x, z) - 0.2;
      if (x > 190 && x < 250 && z > -70) continue;
      fol.push({ g: f, m: M4(x, y, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y, z, i) }); }
    for (let i = 0; i < 420; i++) { const x = -440 + rr(i + 50) * 880, z = i % 2 ? 60 + rr(i + 60) * 220 : -58 - rr(i + 60) * 240, s = 0.6 + rr(i + 70) * 1.0; if (x > 195 && x < 245) continue; bush.push({ g: bushGeo(s, i + 3, 4), m: M4(x, fbLandY(x, z) - 0.1, z, i), tint: 0.8 + 0.4 * rr(i + 80) }); }
    facets(G, fol, "fbPine", "#36643a"); facets(G, bark, "fbBark", "#4a3c30"); facets(G, bush, "fbBush", "#5a9040"); }
  const skies = { day: sky(G, "day", "#3f7ccc", 900), storm: sky(G, "storm", "#3c4350", 899), dusk: sky(G, "dusk", "#4a4a80", 898) };
  b.build(G, true); flat.build(G, false);
  // ---- the crowd: a body and a head per seat, coloured by dress() ----
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.72, 0.36).translate(0, 0.36, 0), new THREE.MeshLambertMaterial({ color: "#ffffff" }), seats.length);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.235, 10, 8).translate(0, 0.94, 0), new THREE.MeshLambertMaterial({ color: "#ffffff" }), seats.length);
  { const skin = ["#f0d2b0", "#e2b48c", "#c99a6c", "#a87048", "#7c5034", "#f4d8ba"].map((c) => new THREE.Color(c));
    seats.forEach((p, i) => { const m = M4(p[0], p[1], p[2], 0, 0.9 + rr(i + 3) * 0.2); bodies.setMatrixAt(i, m); heads.setMatrixAt(i, m); heads.setColorAt(i, skin[Math.floor(rr(i + 9) * skin.length)]); bodies.setColorAt(i, skin[0]); });
    for (const im of [bodies, heads]) { im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; G.add(im); } }
  noInk(G);
  // ---- what a shot can change ----
  let dressed = "", brandKey = "", picks: (BrandId | null)[] = [];
  const col = new THREE.Color();
  const dress = (home: string, away: string) => { if (dressed === home + "|" + away) return; dressed = home + "|" + away; const h = teamKit(home), a = teamKit(away);
    fieldMat.map = fieldTex(home, away); fieldMat.needsUpdate = true; homeBan.map = banTex(home); homeBan.needsUpdate = true; awayBan.map = banTex(away); awayBan.needsUpdate = true;
    trimHome.color.set(h.col); trimAway.color.set(a.col);
    // the crowd: mostly the home colours; the away fans sit together at the right end
    const pal = (t: typeof h) => [t.col, t.col, t.col, t.col, t.alt === t.col ? t.fg : t.alt, "#f4f1ea", "#d8d4cc"];
    seats.forEach((p, i) => { const awaySide = p[0] < -30 && rr(i + 21) < 0.85, pl = pal(awaySide ? a : h); bodies.setColorAt(i, col.set(pl[Math.floor(rr(i + 5) * pl.length)])); });
    bodies.instanceColor!.needsUpdate = true; };
  const spots: BrandSpot[] = [...wallBrand, bill, vanSpot, warPoster];
  const brands = (video: string, n = 3) => { if (brandKey === video + n) return picks; brandKey = video + n; picks = brandPicks(video, spots.length, n);
    spots.forEach((s, i) => s.show(picks[i])); return picks; };
  dress(FB_START_TEAMS[0], FB_START_TEAMS[1]); brands("", 0);
  const turf = (x: number, z: number) => (inRect(x, z, -60.5, 60.5, -22.3, 52.5) || inRect(x, z, -58.3, -39.7, -34.3, -22) || inRect(x, z, wx0 - 0.8, wx1 + 0.8, wz0 - 0.3, wz1 + 0.8) ? null : fbLandY(x, z) + 0.02);
  return { group: G, skies, turf, board, deskSign, dress, brands };
}
