// The Lost Dutchman long-form's 3D shots: the Short's four sets and cast (../dutchman), re-shot for 16:9.
// Short specs are reused through R(): the shot is played on the Short's own clock (so a kick timed to a word lands at the
// same moment after the cut), and the camera's vertical field of view is narrowed so the framing keeps roughly the
// portrait shot's width. The long-form's own shots are written for 16:9 directly.
// Cameras sit on the -z side looking toward +z (world +x is screen LEFT). Non-graphic throughout.
import { SPECS as FS, SHOTS as SSH, St3, Cam, ShotDef as FShot, V3, smooth, L3, move, secs, P, add, head, walker, horseD, gD, gT, gC, FACE_AT, HEAD_F, CART_AT, cartGlints, ST, WH, CTR, BOARD, CAMPP, NEEDLE_TOP, trailAt } from "../dutchman/story";
import { Rm, COUNTER, CAMP, ROAD_Z, FRONT_Z, MINE, PAD_Y, canyonY, groundY } from "../dutchman/place";
import type { Gait } from "../hayes/horse";
import { ShotDef } from "./timeline";
import { SHAKE } from "../shared/shake";

const vfov = (v: number) => (2 * Math.atan(0.74 * Math.tan((v * Math.PI) / 360)) * 180) / Math.PI;
const wide = (c: Cam): Cam => ({ ...c, fov: vfov(c.fov) });
/** a Short spec, re-shot for 16:9 on the Short's clock */
const R = (k: string, mod?: (st: St3, s: ShotDef, f: number) => St3) => (s: ShotDef, f: number): St3 => {
  const S = SSH.find((x) => x.g === k)!, off = S.a - s.a;
  const s2: FShot = { id: s.id, g: k, a: s.a + off, b: s.b + off, k: "3d" }, st = FS[k](s2, f + off), w = { ...st, cam: wide(st.cam) };
  return mod ? mod(w, s, f) : w;
};
const tt = (s: ShotDef, f: number) => secs(f - s.a);
/** pull the camera back (k > 1) along its line of sight */
const far = (st: St3, k: number): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
const mv = (s: ShotDef, f: number, a: Partial<Cam> & { pos: V3; look: V3 }, b: Partial<Cam> & { pos: V3; look: V3 }) => move(a, b, f, s.a, s.b, smooth, 0);
const STRIDE: Record<Gait, number> = { gallop: 6.8, canter: 3.6, trot: 2.9, walk: 1.7, stand: 1 };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- straight from the Short ----------------
  mountain: R("mountain", (st) => ({ ...st, subjects: [["the mountain", FACE_AT(-14, 0.55), 20]] })), gone: R("gone"), born: R("born"), bottom: R("bottom"), waltz: R("waltz"), stash: R("stash", (st) => { const g = far(st, 1.25); return { ...g, cam: { ...g.cam, look: add(g.cam.look, 0, -0.14, 0), pos: add(g.cam.pos, 0, 0.05, 0) } }; }), never: R("never", (st) => far(st, 1.3)),
  dutchman: R("dutchman"), flood: R("flood"), julia: R("julia", (st) => far(st, 1.15)), bedside: R("bedside"), died: R("died", (st) => far(st, 1.2)), box: R("box", (st) => far(st, 1.2)),
  sure: R("sure"), looking: R("looking"), nothing: R("nothing"), maps: R("maps"), writer: R("writer", (st, s, f) => ({ ...st, dof: 0.3,
    // 16:9: Bicknell at his desk on the left, the Chronicle page whole on the wall to the right (Dec 1: the page was cut by the frame edge)
    cam: { ...st.cam, ...mv(s, f, { pos: Rm(0.15, 1.45, -0.9), look: Rm(-0.1, 1.38, 3.0), fov: 40, roll: 0.03 }, { pos: Rm(0.1, 1.45, -0.6), look: Rm(-0.1, 1.38, 3.0), fov: 40, roll: -0.02 }) } })), chronicle: R("chronicle", (st) => far(st, 0.8)),
  ruth: R("ruth"), map: R("map", (st) => far(st, 1.2)), thousands: R("thousands"), twist: R("twist"), volcano: R("volcano", (st) => far(st, 1.0)), wrong: R("wrong", (st) => ({ ...st, subjects: [] })),
  foot: R("foot"), year: R("year"), mammoth: R("mammoth"), dry: R("dry"), q: R("q", (st) => far(st, 1.2)), today: R("today"), drive: R("drive"), up: R("up"),
  // the mountain again at sunset, from further along
  born2: R("born", (st) => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, -30, 2, 10), roll: -st.cam.roll } })),
  // the foot again, from the other side: the headframe small under the face
  foot2: (s, f) => ({ light: "day", dof: 0, focus: HEAD_F, cart: CART_AT(0.4), shadowR: 260,
    cam: mv(s, f, { pos: add(gD(MINE[0] + 20, 40), 0, 6, 0), look: add(HEAD_F, -4, 12, 30), fov: 40, roll: 0.02 }, { pos: add(gD(MINE[0] + 16, 46), 0, 7, 0), look: add(HEAD_F, -4, 14, 30), fov: 40, roll: -0.02 }),
    subjects: [["the mine", HEAD_F, 3]] }),
  // ---------------- the long-form's own ----------------
  // Every year, people hike into the Superstition Mountains: hikers on the trail, the cliff behind
  upT: (s, f) => { const u = tt(s, f), a = trailAt(0.1 + 0.01 * u), b = trailAt(0.085 + 0.01 * u);
    return { light: "today", dof: 0.2, focus: head(a), cart: null,
      people: [walker("hiker", a[0], a[1], a[2], -0.01, 0, "grin", { side: { phase: (u * 0.8) % 1, mirror: true, stride: 0.6 } }), walker("hiker3", b[0], b[1], b[2], -0.01, 0, "neutral", { side: { phase: (u * 0.8 + 0.4) % 1, mirror: true, stride: 0.6 } })],
      cam: mv(s, f, { pos: add(a, 3.5, 1.3, -8), look: add(a, 0.5, 2.2, 12), fov: 42, roll: 0.02 }, { pos: add(a, 3.0, 1.5, -7.4), look: add(a, 0.5, 2.6, 12), fov: 42, roll: -0.02 }),
      subjects: [["the hikers", head(a), 0.6]] }; },
  // the subscribe ask (card on the right): the mountain at sunset, the light on the face
  hookL: (s, f) => ({ light: "dusk", dof: 0, focus: FACE_AT(40, 0.7), cart: null, shadowR: 260,
    cam: mv(s, f, { pos: add(gD(-30, -60), 0, 4, 0), look: FACE_AT(40, 0.55), fov: 38, roll: 0.02 }, { pos: add(gD(-26, -54), 0, 5, 0), look: FACE_AT(40, 0.58), fov: 38, roll: -0.02 }),
    subjects: [["the mountain", FACE_AT(40, 0.7), 20]] }),
  // ...the end ask: Goldfield today, the headframe and the face, kept left
  hookR: (s, f) => ({ light: "today", dof: 0, focus: HEAD_F, cart: CART_AT(0.2),
    cam: mv(s, f, { pos: add(HEAD_F, -36, -8, -50), look: add(HEAD_F, 14, 6, 30), fov: 40, roll: 0.02 }, { pos: add(HEAD_F, -34, -7, -46), look: add(HEAD_F, 14, 7, 30), fov: 40, roll: -0.02 }),
    subjects: [["the headframe", HEAD_F, 3]] }),
  // By the 1870s, he had a homestead near the Salt River: Waltz at his adobe on a bright day, cottonwoods behind
  homeT: (s, f) => { const p = add(WH, -2.2, 0, -3.5);
    return { light: "town", dof: 0.3, focus: head(p), people: [P("waltz", p, "neutral", 1, { headTilt: 0.04 })],
      cam: mv(s, f, { pos: add(p, -1.5, 1.3, -6.5), look: add(p, 1.2, 1.8, 6), fov: 38, roll: 0.02 }, { pos: add(p, -1.2, 1.3, -5.8), look: add(p, 1.2, 1.8, 6), fov: 38, roll: -0.02 }),
      subjects: [["Waltz", head(p), 0.25], ["his adobe", add(WH, 0, 1.6, 0), 2]] }; },
  // An assayer who looked at that ore: the ore on the counter, close, glinting
  assay: (s, f) => { const bx = add(CTR, 0.1, 0, 0.05);
    return { light: "store", dof: 0.7, focus: add(bx, 0, 0.18, 0), boxAt: bx, glints: [[add(bx, 0.05, 0.22, -0.05), 0.22], [add(bx, -0.12, 0.2, 0.02), 0.16], [add(bx, 0.16, 0.19, 0.06), 0.13]], key: Rm(2, 2.4, 0),
      cam: mv(s, f, { pos: add(bx, 0.6, 0.5, -1.4), look: add(bx, 0, 0.15, 0), fov: 34, roll: 0.02 }, { pos: add(bx, 0.45, 0.45, -1.2), look: add(bx, 0, 0.15, 0), fov: 34, roll: -0.02 }),
      subjects: [["the ore", add(bx, 0, 0.18, 0), 0.25]] }; },
  // ...Dick Holmes walked out with the box: Holmes at the counter, hands on the box, a sly grin
  holmes: (s, f) => { const u = tt(s, f), bx = add(CTR, 0.1 - 0.15 * Math.min(1, u / 2), 0, 0.05), hp = Rm(COUNTER[0] - 0.7, 0, COUNTER[2] - 0.6);
    return { light: "store", dof: 0.6, focus: head(hp), boxAt: bx, key: Rm(2, 2.4, 0), people: [P("holmes", hp, "smile_closed", -1, { hw: [add(bx, 0.3, 0.15, -0.1), add(bx, -0.3, 0.15, -0.1)] })],
      cam: mv(s, f, { pos: add(hp, 0.6, 1.4, -3.4), look: add(hp, 0.4, 1.2, 0), fov: 40, roll: 0.02 }, { pos: add(hp, 0.5, 1.4, -3.0), look: add(hp, 0.4, 1.2, 0), fov: 40, roll: -0.02 }),
      subjects: [["Holmes", head(hp), 0.25], ["the box", add(bx, 0, 0.18, 0), 0.25]] }; },
  // August. In the Arizona desert.: the three riders from the other side, the sun hard, heat haze of dust
  heat: (s, f) => { const u = tt(s, f), x = -70 - 1.8 * u, z = 22;
    return { light: "day", dof: 0, focus: gD(x + 3.4, z), cart: null,
      horses: [horseD(0, x, z, -1.8, "walk", "julia", "stern"), horseD(1, x + 3.4, z - 1.6, -1.8, "walk", "rhine", "nervous"), horseD(2, x + 6.8, z, -1.8, "walk", "herman", "neutral")],
      puffs: [0, 1, 2].map((i) => ({ p: gD(x + 1 + i * 3.4, z - 0.6).map((v, k) => (k === 1 ? v + 0.4 : v)) as V3, s: 1.6 + 0.4 * i, c: [0.86, 0.76, 0.6] as [number, number, number], a: 0.35 })),
      cam: { pos: add(gD(x + 3.4, z), -4, 1.2, -13), look: add(gD(x + 3.4, z), 0, 2.4, 8), fov: 38, roll: 0.02 },
      subjects: [["the riders", add(gD(x + 3.4, z), 0, 2.4, 0), 1.2]] }; },
  // ...a tall rock spire called Weaver's Needle: the canyon, the Needle standing over it
  needleT: (s, f) => ({ light: "canyon", dof: 0, focus: NEEDLE_TOP, camp: false,
    cam: mv(s, f, { pos: gC(-10, -40).map((v, i) => (i === 1 ? v + 3 : v)) as V3, look: NEEDLE_TOP, fov: 36, roll: 0.02 }, { pos: gC(-8, -20).map((v, i) => (i === 1 ? v + 6 : v)) as V3, look: NEEDLE_TOP, fov: 36, roll: -0.02 }),
    subjects: [["Weaver's Needle", NEEDLE_TOP, 30]] }),
  // On June 13, two cowboys packed him into the mountains: three riders up the canyon toward the Needle, Ruth in the middle
  packin: (s, f) => { const u = tt(s, f), x = CAMP[0] + 14 - 1.5 * u, z = CAMP[2] - 14;
    const hz = (k: number, xx: number, zz: number, who: string, expr: "neutral" | "stern"): ReturnType<typeof horseD> => ({ k, p: gC(xx, zz), yaw: Math.PI, gait: "walk", phase: Math.abs(xx) / STRIDE.walk + k * 0.31, rider: { who, expr, pose: 0 } });
    return { light: "canyon", dof: 0, focus: gC(x + 3.4, z), camp: false,
      horses: [hz(0, x, z, "purnell", "neutral"), hz(1, x + 3.4, z + 1.2, "ruth", "stern"), hz(3, x + 6.8, z, "keenan", "neutral")],
      cam: { pos: add(gC(x + 3.4, z), 0, 1.8, -12), look: add(gC(x + 3.4, z), 0, 3.0, 10), fov: 38, roll: 0.02 - 0.03 * smooth(u / 3) },
      subjects: [["Ruth", add(gC(x + 3.4, z + 1.2), 0, 2.6, 0), 0.4]] }; },
  // A town sprang up around it, and they called it Goldfield: 1893, tents and shacks along the dirt road, miners walking
  town1893: (s, f) => { const u = tt(s, f), z = ROAD_Z + 2, a = gD(40 - 1.2 * u, z), b = gD(44 - 1.2 * u, z + 1.2);
    return { light: "day", dof: 0, focus: gD(60, FRONT_Z + 2), cart: CART_AT(0.3),
      people: [walker("miner1", a[0], a[1], a[2], -0.01, 0, "grin", { side: { phase: (u * 0.75) % 1, mirror: true, stride: 0.6 } }), walker("miner3", b[0], b[1], b[2], -0.01, 0, "neutral", { side: { phase: (u * 0.75 + 0.4) % 1, mirror: true, stride: 0.6 } })],
      cam: mv(s, f, { pos: add(L3(a, b, 0.5), -1.5, 2.2, -11), look: add(L3(a, b, 0.5), 2, 2.6, 12), fov: 40, roll: 0.02 }, { pos: add(L3(a, b, 0.5), -1.5, 2.2, -10), look: add(L3(a, b, 0.5), 2, 2.8, 12), fov: 40, roll: -0.02 }),
      subjects: [["the miners", add(a, 0, 1.5, 0), 0.4], ["the tents", gD(50, FRONT_Z + 3), 3]] }; },
};
// the thumbnail: Waltz with his box of ore, the mountain behind is in the title card (the headline is added by the script)
SPECS.thumb = (s, f) => { const st = R("q")(s, f), c = st.cam; return { ...st, glints: [...(st.glints ?? []), ...((st.glints ?? []).map(([p, g]) => [add(p, 0.1, 0.02, 0), g * 0.8] as [V3, number]))], cam: { ...c, fov: 36, pos: add(c.pos, 0.6, -0.12, -0.1), look: add(c.look, 0.6, -0.12, 0) } }; };
void canyonY; void groundY; void MINE; void PAD_Y; void ST; void BOARD; void CAMPP; void gT;

/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
const WHIP = new Set(["mountain", "waltz", "flood", "bedside", "sure", "writer", "ruth", "twist", "foot", "today", "upT", "homeT", "packin"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);
