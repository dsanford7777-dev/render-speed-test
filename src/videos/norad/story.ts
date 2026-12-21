// NORAD Tracks Santa: every shot's camera, cast and props, frame by frame. Cuts come from the narration (timeline.ts) and sit on
// caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras mostly sit on the -z
// side looking toward +z (world +x is screen LEFT).
import type { Expr } from "../bridge/toon";
import { V3, FPS, Wd, Vg, Rm, groundY, SetKey } from "./place";
import { TOTAL, words, wordAt } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** home / ops / office / calls: the room's four dressings (a 1955 living room, CONAD's operations room, an office for the press,
 *  today's NORAD Tracks Santa call room); woods / night / village / today are the unused outdoor sets of the copied world */
export type Light = "woods" | "night" | "village" | "today" | "home" | "office" | "ops" | "calls";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["santa claus", "continental air defense command", "harry shoup", "christmas eve", "november 30th", "air defense command", "the correct number"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'-]/g, "")).join(" ").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
/** a cut at a word (segment index, word), snapped onto the nearest caption-group start */
const W = (seg: number, w: string) => snap(wordAt(seg, w));
const CUTS: [string, number][] = [
  ["hookA", 0],                   // A phone rang inside America's air defense command,
  ["hookB", G("and a small")],    // and a small voice asked, "Is this Santa Claus?"
  ["ad", G("you see")],           // You see, in 1955, a Sears ad in a Colorado Springs
  ["direct", G("paper told")],    // paper told kids to call Santa direct.
  ["conad", G("but the call")],   // But the call reached CONAD, the Continental Air Defense Command,
  ["soviet", G("watching")],      // watching the skies for a Soviet attack.
  ["shoup", G("the colonel")],    // The colonel on duty, Harry Shoup, thought it was a prank.
  ["private", G("his family")],   // His family says it was a private line to the Pentagon,
  ["cry", G("and the child")],    // and the child started to cry.
  ["hoho", G("in their")],        // In their telling, Shoup played along. He went "Ho,
  ["good", G("ho and asked")],    // ho," and asked if the child had been good.
  ["airmen", G("they say")],      // They say more kids called, so he put airmen on the phones to play Santa.
  ["sleigh", G("at christmas")],  // At Christmas, someone drew a sleigh on the glass board
  ["board", G("where conad")],    // where CONAD tracked unknown aircraft.
  ["press", G("instead")],        // Instead of erasing it, his command told reporters it would track and guard Santa's sleigh.
  ["norad", G("in 1958")],        // In 1958, a new American and Canadian command took over the job: NORAD.
  ["nobody", G("but nobody")],    // But nobody agrees how that first call happened.
  ["accounts", G("some accounts")], // Some accounts say the paper misprinted the number. Others say one child simply misdialed.
  ["date", G("even the date")],   // Even the date is disputed: November 30th, or Christmas Eve.
  ["twist", G("and here's")],     // And here's the twist: the ad itself warned kids, "Be sure and dial the correct number."
  ["today", G("every christmas")],// Every Christmas Eve, volunteers at NORAD still answer that call, telling kids where Santa is.
  ["end", W(15, "So")],           // So: misprint, or misdial? Which do you believe? (the end card)
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(a)] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
/** papers: a handwritten letter (the application, the replies, the senator's message), a child's letter, a newspaper, an envelope */
export type CardKind = "letter" | "kid" | "news" | "env" | "adn" | "adw";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type St3 = {
  light: Light;
  /** switch the sun's shadow map off for this picture (no shadow-box wedges, no hard shadow slashes) */
  flatSun?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** the living room (or the office) without the picture on its wall (a shot that would cut its frame at an edge) */
  noPic?: boolean;
  /** the living room without its sofa (a shot that would cut the sofa at an edge) */
  noSofa?: boolean;
  /** the operations room without the steel in-tray and its paper on the colonel's desk (a shot that would cut it at an edge) */
  noTray?: boolean;
  /** the office without its flag (the 1850s) */
  noFlag?: boolean;
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number; pitch?: number; roll?: number }[];
  /** telephone cords: from, to, sag (m) */
  cords?: [V3, V3, number?][];
  /** the plotting board with the sleigh drawn on it */
  sleigh?: boolean;
  /** the plotting board with plane blips and tracks (no sleigh) */
  planes?: boolean;
  /** the plotting board with only the map and its grid (no plots, no planes, no sleigh) */
  bare?: boolean;
  /** the operations room without its desks (a shot whose near ground would be bare desks) */
  noDesk?: boolean;
  likeOk?: string[];
  crop?: string[];
};

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
export const CARD_W: Record<CardKind, number> = { letter: 0.216, kid: 0.216, news: 0.38, env: 0.24, adn: 0.38, adw: 0.38 };
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side (a and b), at height y: each one's hand on its near edge */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** the camera swings round the point c at distance r from angle a0 to a1 (degrees; 0 = on the -z side looking +z, + = round
 *  toward +x) and from height y0 to y1, always looking at c (lifted by ly) */
const orbit = (s: { a: number; b: number }, f: number, c: V3, r: number, a0: number, a1: number, y0: number, y1: number, fov = 46, ly = 0): Cam => {
  const k = smooth(u01(s, f)), a = ((a0 + (a1 - a0) * k) * PI) / 180;
  return { pos: [c[0] + Math.sin(a) * r, c[1] + y0 + (y1 - y0) * k, c[2] - Math.cos(a) * r], look: add(c, 0, ly, 0), fov, roll: 0 }; };
/** a foreground thing standing on the ground d metres in front of camera c and `side` metres to its right */
const fgAt = (c: Cam, kind: string, d: number, side: number, yaw = 0, w?: number, y0 = 0) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, r = camRight(c);
  return { kind, p: [c.pos[0] + (fx / l) * d + r[0] * side, y0, c.pos[2] + (fz / l) * d + r[2] * side] as V3, yaw: Math.atan2(fx / l, fz / l) + yaw, w }; };
const midOf = (a: number, b: number) => Math.round((a + b) / 2);
const between = (a: V3, b: V3, y: number, c: Cam, toCam = 0.15): V3 => { const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1; return add(m, (tx / l) * toCam, y, (tz / l) * toCam); };
/** a point on the ground of a set (world coordinates in, ground height filled in) */
const gnd = (set: SetKey, p: V3): V3 => [p[0], groundY(set, p[0], p[2]), p[2]];
/** a walk's phase at frame f */
const ph = (f: number, rate = 0.06, o = 0) => (f * rate + o) % 1;


// ---- the room (place.ts ROOM / DESK): the back wall at z 4, cameras on the -z side; world +x is screen LEFT ----
/** a held paper's middle: chin height on a standing figure */
const HOLD = 1.12;
/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  1.5 m up, aimed so the feet land near 87 %; a push of `push` m in */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 4, push = 0.35, ly = 1.26, cy = 1.5): Cam => {
  const a: Shot = { pos: add(p, side, cy - p[1] + (p[1] > 0.3 ? p[1] : 0), -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };
// the ops room: the colonel behind his steel desk, his phone on it to screen right; the airmen's desks at the board's ends
const SH = Rm(0.25, 0, 2.45), PH = Rm(-0.45, 0.78, 1.85), A1 = Rm(0.75, 0, 3.45), A2 = Rm(-0.75, 0, 3.45), P1 = Rm(0.92, 0.78, 2.85), P2 = Rm(-0.92, 0.78, 2.85);
// the living room: the hall table with the phone at the back wall (screen right), the boy beside it, his mother by the sofa
const HP = Rm(-1.45, 0.72, 3.3), BOY = Rm(-0.95, 0, 2.9), MOM = Rm(0.45, 0, 2.55);
// today's call room: the volunteers behind the long table, their phones in front of them
const V1 = Rm(0.55, 0, 2.4), V2 = Rm(-0.52, 0, 2.4), Q1 = Rm(0.5, 0.78, 1.7), Q2 = Rm(-0.45, 0.78, 1.7);
/** the ear height of a standing adult / of the boy */
const EAR = 1.5, KEAR = 1.02;
/** the crying boy's tear lines start this far above/below his head centre (metres, tuned on the still) */
const TEAR_DY = 0.17;
/** a lifted handset at the ear of the person at p (side +1 = the screen-right ear), its cord down to the phone at ph:
 *  the handset prop, the hand on it, the cord */
const hset = (c: Cam, p: V3, side: number, ph: V3, ear = EAR, sag = 0.12, red = false) => {
  const r = camRight(c), tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1;
  const hp = add(p, r[0] * side * 0.25 + (tx / l) * 0.05, ear, r[2] * side * 0.25 + (tz / l) * 0.05);
  const foot = add(hp, -r[0] * side * 0.04, -0.095, -r[2] * side * 0.04);
  // the cups turn in toward the face (local -z points at the head's middle), so the camera sees the handset's side profile;
  // the pitch tips its foot toward the mouth
  return { fg: { kind: red ? "handsetR" : "handset", p: hp, yaw: Math.atan2(side * r[0], side * r[2]), pitch: side * 0.3 }, hw: add(hp, 0, -0.04, 0), cord: [foot, add(ph, 0, 0.05, 0.06), sag] as [V3, V3, number] }; };
const phone = (p: V3, off = false, roll = 0, red = false) => ({ kind: (red ? "phoneR" : "phone") + (off ? "Off" : ""), p, yaw: 0, roll });
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // A phone rang inside America's air defense command,: the colonel's steel desk seen at three quarters from above its near corner:
  // the black rotary phone shaking on its cradle with yellow ring lines, an airman behind it reaching for the handset, the lit
  // plotting board of North America filling the wall behind (blotter, pencil cup and mug on the desk's near end)
  hookA: (s, f) => { const AM = Rm(-0.4, 0, 2.6), PA = Rm(-0.1, 0.78, 1.98), CP = Rm(-1.2, 2.65, -1.25);
    const lk = Rm(-0.36, 0.9, 2.0), cam = move({ pos: CP, look: lk, fov: 46 }, { pos: add(CP, 0.04, -0.02, 0.07), look: lk, fov: 46 }, f, s.a, s.b);
    const dx = PA[0] - cam.pos[0], dz = PA[2] - cam.pos[2], dl = Math.hypot(dx, dz), rt = camRight(cam);
    const sh = 0.03 * Math.sin(f * 2.3), ringPos = add(PA, 0, 0.19, 0.03), yawTo = Math.atan2(-(cam.pos[0] - PA[0]), -(cam.pos[2] - PA[2]));
    return { light: "ops", dof: 0.03, focus: add(PA, 0, 0.1, 0), cam,
      people: [P("airman1", AM, "firm", -0.4, { heading: PI, hw: [add(PA, 0.0, 0.285, 0.0)] })],
      fg: [{ kind: "phone", p: PA, yaw: yawTo + sh, roll: 0.05 * Math.sin(f * 3.1), s: 1.5 }, { kind: "ring", p: ringPos, yaw: yawTo, roll: 0.07 * Math.sin(f * 2.3), s: 1.15 + 0.08 * Math.sin(f * 1.4) },
        { kind: "deskx", p: Rm(-0.55, 0, 1.15), w: 3.1 }, { kind: "blotter", p: add(PA, rt[0] * 0.05 - (dx / dl) * 0.75, 0, rt[2] * 0.05 - (dz / dl) * 0.75), yaw: yawTo * 0.5, s: 1.7 }],
      subjects: [["the phone", add(PA, 0, 0.1, 0), 0.2]] }; },
  // ...and a small voice asked, "Is this Santa Claus?": a 1955 living room: the boy at the hall table holds the handset to his ear,
  // beaming
  hookB: (s, f) => {
    const cam = move({ pos: Rm(-2.85, 1.35, 0.45), look: Rm(-1.1, 0.96, 3.2), fov: 46 }, { pos: Rm(-2.75, 1.35, 0.6), look: Rm(-1.1, 0.96, 3.2), fov: 46 }, f, s.a, s.b);
    const hs = hset(cam, BOY, 1, HP, KEAR);
    return { light: "home", noPic: true, dof: 0.03, focus: head(BOY, 1.0), cam,
      people: [P("boy", BOY, "beam", 0, { heading: PI, hw: [hs.hw] })], fg: [hs.fg, phone(HP, true)], cords: [hs.cord],
      subjects: [["the boy", head(BOY, 1.0), 0.2], ["the handset", hs.fg.p, 0.04]] }; },
  // You see, in 1955, a Sears ad in a Colorado Springs paper: his mother holds up the newspaper page with the Santa ad; the boy
  // beside her looks up at it, smiling (the pill SEARS AD / Colorado Springs, 1955)
  ad: (s, f) => { const B0 = Rm(0.0, 0, 2.75);
    const cam = std(s, f, L3(MOM, B0, 0.5), -0.12, 3.6, 0.3, 1.2);
    const h = held(cam, MOM, "news", HOLD - 0.06, 0.9);
    return { light: "home", noPic: true, dof: 0.04, focus: h.card.p, cam,
      people: [P("mom", MOM, "smile", -0.3, { heading: PI, hw: h.hw }), P("boy", B0, "beam", 0.6, { heading: PI })], cards: [h.card], grips: h.grips,
      fg: [{ kind: "rug", p: Rm(0.1, 0, 1.6) }],
      subjects: [["the mother", head(MOM), 0.25], ["the boy", head(B0, 1.0), 0.2], ["the ad", h.card.p, 0.05]] }; },
  // ...paper told kids to call Santa direct.: round 3: no longer the #3 picture again. Mother and boy stand in profile facing each
  // other by the hall table (its black phone behind them): she holds the Sears page out by its near edge, he reaches up and points
  // at the telephone drawn on it, his face turned to read it (the page sits at head height, above the captions)
  direct: (s, f) => { const MO = Rm(-1.3, 0, 2.4), BO = Rm(-0.3, 0, 2.4), AD = Rm(-0.85, 1.2, 2.44), AS = 1.45;
    const cam = move({ pos: Rm(-0.93, 1.62, -1.85), look: Rm(-0.93, 1.08, 2.4), fov: 46 }, { pos: Rm(-0.93, 1.6, -1.7), look: Rm(-0.93, 1.08, 2.4), fov: 46 }, f, s.a, s.b);
    // quick-fix: the mother is the same woman as in the front views (rose dress, mustard sleeves: `momS`); the page is bigger, and BOTH hands
    // are on its side edges, in front of it (hand dots drawn), the boy's arm reaching up from his shoulder to the page's left edge
    const r = camRight(cam), hw = (CARD_W.news * AS) / 2 - 0.03, hold = add(AD, r[0] * hw, -0.05, r[2] * hw - 0.03), pt = add(AD, -r[0] * hw, -0.3, -r[2] * hw - 0.03);
    return { light: "home", noPic: true, noSofa: true, dof: 0.03, focus: AD, cam,
      people: [P("momS", MO, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: hold } }), P("boy", BO, "beam", 0, { side: { phase: 0, mirror: true, stand: true, point: pt } })],
      cards: [{ kind: "news", p: AD, spin: 0, s: AS }], grips: [hold, pt],
      fg: [{ kind: "rug", p: Rm(-0.85, 0, 1.9) }],
      subjects: [["the mother", head(MO), 0.25], ["the boy", head(BO, 1.0), 0.2], ["the ad", AD, 0.05]] }; },

  // But the call reached CONAD, the Continental Air Defense Command,: the operations room wide: the lit plotting board of North
  // America across the back wall, an airman at each end of it with a clipboard, the colonel at his desk in the middle
  // (the pill CONAD / Continental Air Defense Command)
  conad: (s, f) => { const OF = Rm(0.2, 0, 2.6), PC = Rm(-0.05, 0.78, 2.0);
    // round 3: camera back and low so the desk top sits near the middle of the frame: the ringing phone at about 52 %, well left of the buttons
    const cam = move({ pos: Rm(0.9, 1.2, -1.9), look: Rm(-0.1, 1.04, 2.6), fov: 50 }, { pos: Rm(0.8, 1.2, -1.7), look: Rm(-0.1, 1.04, 2.6), fov: 50 }, f, s.a, s.b);
    const yawTo = Math.atan2(-(cam.pos[0] - PC[0]), -(cam.pos[2] - PC[2])), sh = 0.03 * Math.sin(f * 2.3);
    return { light: "ops", dof: 0.02, focus: head(OF), cam,
      people: [P("airman1", OF, "firm", -0.3, { heading: PI, hw: [add(PC, 0, 0.26, 0.0)] })],
      fg: [{ kind: "phone", p: PC, yaw: yawTo + sh, roll: 0.05 * Math.sin(f * 3.1), s: 1.5 }, { kind: "ring", p: add(PC, 0, 0.17, 0.03), yaw: yawTo, roll: 0.07 * Math.sin(f * 2.3), s: 1.0 + 0.1 * Math.sin(f * 1.4) }, { kind: "rug", p: Rm(0.0, 0, 0.3), w: 3.2 }],
      subjects: [["the officer", head(OF), 0.25], ["the phone", add(PC, 0, 0.24, 0), 0.08], ["the board", Rm(-0.1, 1.55, 3.7), 0.2]] }; },

  // ...watching the skies for a Soviet attack.: an airman in profile at the board, his hand on a yellow grease-pencil plot coming
  // in toward the coast
  soviet: (s, f) => { const A = Rm(1.25, 0, 2.3), hand = Rm(0.85, 2.0, 2.2);
    const cam = move({ pos: Rm(0.7, 1.5, -2.2), look: Rm(0.7, 1.65, 3.6), fov: 50 }, { pos: Rm(0.7, 1.5, -1.95), look: Rm(0.7, 1.65, 3.6), fov: 50 }, f, s.a, s.b);
    return { light: "ops", dof: 0.03, focus: head(A), cam,
      people: [P("airman1", A, "firm", -0.5, { heading: PI, hw: [hand] })],
      subjects: [["the airman", head(A), 0.25], ["the raid", Rm(0.7, 2.5, 3.72), 0.1]] }; },

  // The colonel on duty, Harry Shoup, thought it was a prank.: the colonel behind his desk with the handset at his ear, frowning
  // (the pill COL. HARRY SHOUP)
  shoup: (s, f) => {
    const cam = move({ pos: Rm(0.1, 1.3, -0.85), look: Rm(0.1, 1.36, 2.45), fov: 46 }, { pos: Rm(0.1, 1.3, -0.65), look: Rm(0.1, 1.36, 2.45), fov: 46 }, f, s.a, s.b);
    const PS = Rm(-0.12, 0.78, 1.95), hs = hset(cam, SH, 1, PS);
    return { light: "ops", noTray: true, dof: 0.03, focus: head(SH), cam,
      people: [P("shoup", SH, "firm", 0, { heading: PI, hw: [hs.hw] })], fg: [hs.fg, phone(PS, true), { kind: "blotter", p: Rm(0.05, 0.78, 1.6), yaw: Math.PI, s: 0.75 }], cords: [hs.cord],
      subjects: [["Shoup", head(SH), 0.25], ["the handset", hs.fg.p, 0.04]] }; },
  // His family says it was a private line to the Pentagon,: round 3, no longer the #7 picture again: seen from the colonel's side at
  // a low three-quarter angle across the desk, the big red phone standing on the desk's near corner in the middle of the frame,
  // the colonel turned toward it with the handset at his ear (the pill PRIVATE LINE? / family's account)
  private: (s, f) => { const RP = Rm(0.55, 0.78, 1.55), SP = Rm(0.15, 0, 2.2);
    const cam = move({ pos: Rm(-3.1, 1.15, -1.3), look: Rm(0.35, 1.12, 2.0), fov: 50 }, { pos: Rm(-2.9, 1.15, -1.1), look: Rm(0.35, 1.12, 2.0), fov: 50 }, f, s.a, s.b);
    const hs = hset(cam, SP, 1, RP, EAR, 0.12, true), yawTo = Math.atan2(-(cam.pos[0] - RP[0]), -(cam.pos[2] - RP[2]));
    return { light: "ops", noTray: true, dof: 0.03, focus: RP, cam,
      people: [P("shoup", SP, "firm", -0.2, { heading: -2.35, hw: [hs.hw] })], fg: [hs.fg, { kind: "phoneROff", p: RP, yaw: yawTo, s: 1.8 }, { kind: "rug", p: Rm(0.1, 0, 0.9), w: 3.2 }], cords: [hs.cord],
      subjects: [["Shoup", head(SP), 0.25], ["the red phone", add(RP, 0, 0.26, 0), 0.12]] }; },
  // ...and the child started to cry.: the boy at the phone, closer and lower, the handset at his ear, crying
  cry: (s, f) => {
    const cam = move({ pos: Rm(-0.25, 1.75, 1.3), look: add(BOY, -0.05, 0.98, 0), fov: 40 }, { pos: Rm(-0.3, 1.7, 1.5), look: add(BOY, -0.05, 0.98, 0), fov: 40 }, f, s.a, s.b);
    const hs = hset(cam, BOY, 1, HP, KEAR), r = camRight(cam), tc = [cam.pos[0] - BOY[0], cam.pos[2] - BOY[2]], tl = Math.hypot(tc[0], tc[1]) || 1;
    const hc = add(BOY, 0, 1.0 + TEAR_DY, 0), tear = (du: number, dv: number): V3 => add(hc, r[0] * du + (tc[0] / tl) * 0.06, dv, r[2] * du + (tc[1] / tl) * 0.06);
    const flow = (f * 0.07) % 1;
    return { light: "home", closeup: true, dof: 0.03, focus: head(BOY, 1.0), cam,
      people: [P("boy", BOY, "sad", 0, { heading: PI, hw: [hs.hw] })],
      fg: [hs.fg, phone(HP, true), ...[-1, 1].flatMap((sd) => [0, 1].map((k) => ({ kind: "tear", p: tear(sd * (0.088 + 0.02 * k), -0.075 - 0.1 * ((k * 0.5 + flow) % 1)), s: 1.5 - 0.3 * k })))], cords: [hs.cord],
      subjects: [["the boy", head(BOY, 1.0), 0.2]] }; },
  // In their telling, Shoup played along. He went "Ho,: the colonel laughing into the handset, seen from screen left
  hoho: (s, f) => {
    const cam = move({ pos: Rm(-1.7, 1.95, -0.15), look: Rm(0.15, 1.2, 2.45), fov: 46 }, { pos: Rm(-1.6, 1.95, 0.05), look: Rm(0.15, 1.2, 2.45), fov: 46 }, f, s.a, s.b);
    const hs = hset(cam, SH, 1, PH);
    return { light: "ops", dof: 0.03, focus: head(SH), cam,
      people: [P("shoup", SH, "laugh", 0, { heading: PI, hw: [hs.hw] })], fg: [hs.fg, phone(PH, true), { kind: "blotter", p: Rm(-0.5, 0.78, 1.5), s: 0.9 }], cords: [hs.cord],
      subjects: [["Shoup", head(SH), 0.25]] }; },
  // ...ho," and asked if the child had been good.: the boy beaming into the handset; his mother behind him by the sofa, smiling
  good: (s, f) => { const Mo = Rm(-0.4, 0, 3.0), hd = add(BOY, 0.16, 0.8, -0.04);
    // round 3: closer and lower so the feet reach the bottom fifth (rug under them); the mother stands by him, her hand on his shoulder, leaning in to hear
    const cam = std(s, f, L3(BOY, Mo, 0.5), -0.2, 3.8, 0.2, 1.05, 1.2);
    const hs = hset(cam, BOY, 1, HP, KEAR);
    return { light: "home", dof: 0.03, focus: head(BOY, 1.0), cam,
      people: [P("boy", BOY, "beam", 0, { heading: PI, hw: [hs.hw] }), P("mom", Mo, "smile", 0.5, { heading: PI, hw: [hd] })], fg: [hs.fg, phone(HP, true), { kind: "rug", p: L3(BOY, Mo, 0.5), w: 2.8 }], cords: [hs.cord],
      subjects: [["the boy", head(BOY, 1.0), 0.2], ["the mother", head(Mo), 0.25]] }; },
  // They say more kids called, so he put airmen on the phones to play Santa.: the two airmen at their desks at the board's ends,
  // each with a handset at his ear, smiling; seen along the room from the screen-right corner
  airmen: (s, f) => { const a1 = Rm(0.33, 0, 2.55), a2 = Rm(-0.33, 0, 2.55), Q1 = Rm(0.33, 0.78, 1.8), Q2 = Rm(-0.33, 0.78, 1.8);
    const cam = move({ pos: Rm(-0.1, 1.4, -1.3), look: Rm(-0.1, 1.4, 2.55), fov: 46 }, { pos: Rm(-0.1, 1.4, -1.05), look: Rm(-0.1, 1.4, 2.55), fov: 46 }, f, s.a, s.b);
    const h1 = hset(cam, a1, -1, Q1), h2 = hset(cam, a2, 1, Q2);
    return { light: "ops", noTray: true, dof: 0.02, focus: head(a2), cam,
      people: [P("airman1", a1, "beam", 0, { heading: PI, hw: [h1.hw] }), P("airman2", a2, "smile", 0, { heading: PI, hw: [h2.hw] })],
      fg: [h1.fg, h2.fg, phone(Q1, true), phone(Q2, true), { kind: "blotter", p: Rm(0.0, 0.78, 1.5), s: 0.95 }], cords: [h1.cord, h2.cord],
      subjects: [["airman 1", head(a1), 0.25], ["airman 2", head(a2), 0.25]] }; },
  // At Christmas, someone drew a sleigh on the glass board: an airman in profile at the board, his hand on the red grease-pencil
  // sleigh he has drawn, eight reindeer running up over Canada
  sleigh: (s, f) => { const A = Rm(-0.7, 0, 3.45), YW = 0.5, tip = Rm(-0.15, 1.32, 3.77), H = add(tip, -0.2 * Math.sin(YW), 0, -0.2 * Math.cos(YW));
    const cam = move({ pos: Rm(-0.05, 1.45, -1.5), look: Rm(-0.05, 1.8, 3.8), fov: 58 }, { pos: Rm(-0.05, 1.45, -1.3), look: Rm(-0.05, 1.8, 3.8), fov: 58 }, f, s.a, s.b);
    return { light: "ops", sleigh: true, noDesk: true, dof: 0.03, focus: tip, cam,
      people: [P("airman2", A, "grin", 0, { side: { phase: 0, mirror: false, stand: true, carry: H } })], fg: [{ kind: "marker", p: H, yaw: YW }, { kind: "rug", p: Rm(-0.05, 0, 1.8), w: 3.6 }],
      subjects: [["the airman", head(A), 0.25], ["the sleigh", Rm(0.4, 1.5, 3.75), 0.1]] }; },
  // ...where CONAD tracked unknown aircraft.: wide on the board with plane blips and plotted tracks; an airman at each end of
  // it in profile, a grease pencil touching a blip, plotting it
  board: (s, f) => {
    // quick-fix: no longer a profile pair with the pencil hand at the eye. Two airmen face the camera a step to each side of the two
    // plotted planes (at shoulder height, 0.3 m either side of the board's middle); each reaches an arm out sideways to his plane,
    // the arm clear of his face. The camera is lower and nearer than the sleigh shot's (a different picture).
    const cam = move({ pos: Rm(-0.1, 1.3, -1.9), look: Rm(-0.1, 1.55, 3.6), fov: 58 }, { pos: Rm(-0.1, 1.3, -1.7), look: Rm(-0.1, 1.55, 3.6), fov: 58 }, f, s.a, s.b);
    const b1 = Rm(0.78, 0, 3.3), b2 = Rm(-0.78, 0, 3.3), t1 = Rm(0.27, 1.38, 3.72), t2 = Rm(-0.27, 1.38, 3.72);
    return { light: "ops", planes: true, noDesk: true, dof: 0.02, focus: Rm(0.0, 1.5, 3.7), cam,
      people: [P("airman1", b1, "smile", -0.5, { heading: PI, hw: [t1] }), P("airman2", b2, "grin", 0.5, { heading: PI, hw: [t2] })],
      fg: [{ kind: "marker", p: t1, yaw: 0.3 }, { kind: "marker", p: t2, yaw: -0.3 }, { kind: "rug", p: Rm(0.0, 0, 1.9), w: 3.8 }],
      subjects: [["airman 1", head(b1), 0.25], ["airman 2", head(b2), 0.25], ["the board", Rm(0.0, 2.2, 3.7), 0.3]] }; },
  // Instead of erasing it, his command told reporters it would: a press officer behind a desk (flag behind) holds up a typed
  // release; two reporters in hats stand in profile either side in front, notepads up; then closer on him
  press: (s, f) => { const R1 = Rm(0.64, 0, 0.95), R2 = Rm(-0.64, 0, 0.95), cut = innerCuts("press")[0], late = f >= cut;
    // the second half ("...track and guard Santa's sleigh"): the officer stands in the operations room in front of the glass board
    // with the red sleigh on it, the release held up at chest height (above the caption band), the sleigh beside him
    if (late) { const PL = Rm(-0.7, 0, 2.95);
      // quick-fix: a different picture from the sleigh shot: seen from the right and lower, close, the official at the board's edge with
      // the release held up at chest height, the sleigh drawn on the glass slanting away behind his left shoulder
      const cam = move({ pos: Rm(-2.75, 1.25, 0.05), look: Rm(0.0, 1.2, 3.35), fov: 50 }, { pos: Rm(-2.65, 1.25, 0.2), look: Rm(0.0, 1.2, 3.35), fov: 50 }, f, cut, s.b);
      const h = held(cam, PL, "letter", 1.14, 0.85);
      return { light: "ops", sleigh: true, noDesk: true, dof: 0.03, focus: head(PL), cam,
        people: [P("press", PL, "talk", 0, { heading: PI, hw: h.hw })], cards: [h.card], grips: h.grips, fg: [{ kind: "rug", p: Rm(0.0, 0, 2.2), w: 3.0 }],
        subjects: [["the press officer", head(PL), 0.25], ["the release", h.card.p, 0.05], ["the sleigh", Rm(0.4, 1.5, 3.75), 0.1]] }; }
    const P0 = Rm(0.0, 0, 2.45), cam = move({ pos: Rm(-0.08, 1.55, -3.3), look: Rm(-0.08, 1.25, 2.0), fov: 58 }, { pos: Rm(-0.08, 1.55, -3.0), look: Rm(-0.08, 1.25, 2.0), fov: 58 }, f, s.a, cut);
    const h = held(cam, P0, "letter", HOLD - 0.05, 0.9);
    // each reporter in profile, facing the official, his notepad up in front of his chest and a pencil in the hand at its edge
    const n1 = add(R1, -0.3, 1.1, -0.02), n2 = add(R2, 0.3, 1.1, -0.02);
    return { light: "office", noFlag: true, noPic: true, dof: 0.03, focus: head(P0), cam,
      people: [P("press", P0, "talk", 0, { heading: PI, hw: h.hw }), P("rep1", R1, "firm", 0, { side: { phase: 0, mirror: true, stand: true, carry: n1 } }), P("rep2", R2, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: n2 } })],
      cards: [h.card], grips: h.grips, fg: [{ kind: "notepad", p: n1, yaw: 0, s: 1.5 }, { kind: "notepad", p: n2, yaw: 0, s: 1.5 }, { kind: "rug", p: Rm(0.0, 0, 0.8), w: 3.6 }, { kind: "marker", p: add(n1, 0.15, -0.04, -0.03), yaw: -PI / 2 + 0.2, s: 0.8 }, { kind: "marker", p: add(n2, -0.15, -0.04, -0.03), yaw: PI / 2 - 0.2, s: 0.8 }],
      subjects: [["the press officer", head(P0), 0.25], ["the release", h.card.p, 0.05]] }; },
  // In 1958, a new American and Canadian command: in front of the board an American general and a Canadian air officer, in
  // profile, shake hands under two tall flag poles, wide apart with a gap between them and high enough to clear the pill
  // NORAD / 1958 (round 3 group 4); then ...took over the job: a new picture, closer, no flags: they hold the agreement between them
  norad: (s, f) => { const cut = innerCuts("norad")[0], late = f >= cut;
    if (!late) { const U = Rm(0.42, 0, 0.9), C = Rm(-0.42, 0, 0.9), hand = Rm(0, 1.0, 0.85);
      const cam = move({ pos: Rm(0.0, 0.85, -3.7), look: Rm(0.0, 1.38, 1.0), fov: 50 }, { pos: Rm(0.0, 0.85, -3.6), look: Rm(0.0, 1.38, 1.0), fov: 50 }, f, s.a, cut);
      return { light: "ops", bare: true, noDesk: true, dof: 0.03, focus: hand, cam,
        people: [P("usgen", U, "smile", 0, { side: { phase: 0, mirror: true, stand: true, carry: hand } }), P("rcaf", C, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: hand } })],
        // the U.S. flag on screen left, Canada's flag on screen right, each on a tall pole at the side of the picture, a gap between the cloths
        fg: [{ kind: "flagUS", p: Rm(1.12, 0, 1.7), s: 1.05 }, { kind: "flagCA", p: Rm(-1.12, 0, 1.7), s: 1.05 }, { kind: "rug", p: Rm(0.0, 0, 0.6), w: 3.8 }],
        subjects: [["the general", head(U), 0.25], ["the Canadian", head(C), 0.25]] }; }
    // the agreement passes between them: each holds an end of the big paper at chest height, both looking down at it
    const U = Rm(0.55, 0, 0.9), C = Rm(-0.55, 0, 0.9);
    const cam = move({ pos: Rm(-0.6, 1.45, -3.5), look: Rm(-0.15, 1.12, 0.9), fov: 50 }, { pos: Rm(-0.55, 1.45, -3.3), look: Rm(-0.15, 1.12, 0.9), fov: 50 }, f, cut, s.b);
    const sw = swap(cam, U, C, "letter", 1.12, 2.0);
    return { light: "ops", bare: true, noDesk: true, dof: 0.03, focus: sw.card.p, cam,
      people: [P("usgen", U, "smile", 0, { side: { phase: 0, mirror: true, stand: true, carry: sw.a } }), P("rcaf", C, "smile", 0, { side: { phase: 0, mirror: false, stand: true, carry: sw.b } })],
      cards: [sw.card], grips: [sw.a, sw.b], fg: [{ kind: "rug", p: Rm(0.0, 0, 0.6), w: 3.8 }],
      subjects: [["the general", head(U), 0.25], ["the Canadian", head(C), 0.25], ["the agreement", sw.card.p, 0.05]] }; },
  // But nobody agrees how that first call happened.: the living room from screen left: the mother and the boy at the hall table
  // looking at the telephone, puzzled
  nobody: (s, f) => { const Mo = Rm(-0.45, 0, 2.7), Bn = Rm(0.05, 0, 2.8);
    const cam = move({ pos: Rm(1.4, 1.5, -0.6), look: Rm(-0.6, 0.95, 3.0), fov: 52 }, { pos: Rm(1.3, 1.5, -0.45), look: Rm(-0.6, 0.95, 3.0), fov: 52 }, f, s.a, s.b);
    return { light: "home", noPic: true, dof: 0.03, focus: head(Mo), cam,
      people: [P("mom", Mo, "talk", -0.6, { heading: PI, headTilt: 0.08 }), P("boy", Bn, "talk", -0.5, { heading: PI })], fg: [{ ...phone(HP), s: 1.5 }, { kind: "rug", p: Rm(0.1, 0, 1.6) }],
      subjects: [["the mother", head(Mo), 0.25], ["the boy", head(Bn, 1.0), 0.2], ["the phone", add(HP, 0, 0.1, -0.12), 0.06]] }; },
  // Some accounts say the paper misprinted the number.: the mother holds the page out and frowns at it; Others say one child simply
  // misdialed.: the boy at the corner of the hall table, his finger in the dial (the pill MISPRINT? / misdial?)
  accounts: (s, f) => { const cut = innerCuts("accounts")[0], late = f >= cut;
    // round 3 group 4: the page is held out beside her head (not across her chest), so the pill sits over the wall above her
    // crown, her face is clear below it, and the page stays above the captions
    if (!late) { const M0 = Rm(-0.27, 0, 2.7), cam = move({ pos: Rm(0.0, 1.5, -1.1), look: Rm(0.0, 1.2, 2.7), fov: 46 }, { pos: Rm(0.0, 1.5, -0.98), look: Rm(0.0, 1.2, 2.7), fov: 46 }, f, s.a, cut), r = camRight(cam), AS = 1.2;
      // quick-fix: the mother stands in profile (the same rose dress and mustard sleeve as in #4) and holds the page out to the screen left at
      // arm's length: her whole arm runs from her shoulder to her hand on the page's near edge, the page clear of her face and above the captions
      const hand = add(M0, 0.44, 1.3, -0.03), cp = add(hand, -r[0] * (CARD_W.adn / 2 * AS - 0.025), 0.04, -r[2] * (CARD_W.adn / 2 * AS - 0.025));
      return { light: "home", noPic: true, noSofa: true, dof: 0.03, focus: cp, cam,
        people: [P("momS", M0, "nervous", 0, { side: { phase: 0, mirror: false, stand: true, point: hand } })], cards: [{ kind: "adn" as CardKind, p: cp, spin: 0, s: AS }], grips: [hand], fg: [{ kind: "rug", p: Rm(0.0, 0, 1.9) }],
        subjects: [["the mother", head(M0), 0.25], ["the ad", cp, 0.05]] }; }
    const Bd = Rm(-0.85, 0, 3.1);
    const cam = move({ pos: Rm(-0.88, 1.0, 0.2), look: Rm(-1.2, 0.95, 3.2), fov: 46 }, { pos: Rm(-0.93, 1.0, 0.35), look: Rm(-1.2, 0.95, 3.2), fov: 46 }, f, cut, s.b);
    const dial = add(HP, 0, 0.09, -0.11);
    return { light: "home", noPic: true, dof: 0.03, focus: dial, cam,
      people: [P("boy", Bd, "nervous", 0, { heading: -2.4, hw: [dial] })], fg: [{ ...phone(HP), s: 1.3 }],
      subjects: [["the boy", head(Bd, 1.0), 0.2], ["the dial", dial, 0.04]] }; },
  // Even the date is disputed: November 30th, or Christmas Eve.: high in the corner of the operations room: the colonel on the
  // phone at his desk, the airmen at the board (the pill NOV. 30? / dec. 24?)
  date: (s, f) => { const D1 = Rm(0.38, 0, 0.9), D2 = Rm(-0.38, 0, 0.9), mid = L3(D1, D2, 0.5);
    const cam = std(s, f, mid, 0, 4.3, 0.3, 1.3);
    // round 3 group 5: each page is held at upper-chest height (top edge under the chin, so the ringed cell sits above 58 %), a hand on
    // each side edge (grips), the ringed cell in the top row of the grid
    const r = camRight(cam), PS = 1.0, pg = (D: V3, kind: string) => { const tx = cam.pos[0] - D[0], tz = cam.pos[2] - D[2], l = Math.hypot(tx, tz) || 1, c0 = add(D, (tx / l) * 0.2, 1.06, (tz / l) * 0.2), e = 0.15 * PS - 0.004;
      return { fg: { kind, p: c0, yaw: Math.atan2(-tx, -tz), s: PS }, hw: [add(c0, -r[0] * e, -0.04, -r[2] * e), add(c0, r[0] * e, -0.04, r[2] * e)] }; };
    const c1 = pg(D1, "calA"), c2 = pg(D2, "calB");
    return { light: "ops", dof: 0.02, focus: mid, cam,
      people: [P("airman1", D1, "talk", -0.5, { heading: PI, hw: c1.hw }), P("airman2", D2, "firm", 0.5, { heading: PI, hw: c2.hw })],
      fg: [c1.fg, c2.fg], grips: [...c1.hw, ...c2.hw],
      subjects: [["airman 1", head(D1), 0.25], ["airman 2", head(D2), 0.25], ["page 1", c1.fg.p, 0.1], ["page 2", c2.fg.p, 0.1]] }; },

  // And here's the twist: the ad itself warned kids,: the mother and the boy with the page again, she points out the bottom line;
  // "Be sure and dial the correct number.": close on the ad's warning in her hands
  twist: (s, f) => { const cut = innerCuts("twist")[0], late = f >= cut;
    // quick-fix: no sofa or hall-table slabs in either picture. (a) the boy (screen right, head clear of the edge) points at the ad pinned on the
    // wall at the screen left; (b) the other side: the boy at the screen left reaches right with his whole arm to the red-boxed warning line
    // on the ad, which hangs right of centre, the camera nearer and lower
    if (!late) { const Bt = Rm(-0.5, 0, 3.4), AD = Rm(0.08, 1.15, 3.95), AS = 1.3, pt = Rm(-0.06, 0.85, 3.88), card = { kind: "adw" as CardKind, p: AD, spin: 0, s: AS, wall: true };
      const cam = move({ pos: Rm(-0.35, 0.95, 0.2), look: Rm(-0.35, 0.75, 3.4), fov: 46 }, { pos: Rm(-0.35, 0.95, 0.4), look: Rm(-0.35, 0.75, 3.4), fov: 46 }, f, s.a, cut);
      return { light: "home", noPic: true, noSofa: true, dof: 0.03, focus: AD, cam,
        people: [P("boy", Bt, "shock", -0.5, { heading: PI, hw: [pt] })], cards: [card], grips: [pt], fg: [{ kind: "rug", p: Rm(-0.1, 0, 2.0), w: 3.2 }],
        subjects: [["the boy", head(Bt, 1.0), 0.2], ["the ad", AD, 0.05]] }; }
    const LAD = Rm(-0.1, 1.25, 3.95), LAS = 1.6, lcard = { kind: "adw" as CardKind, p: LAD, spin: 0, s: LAS, wall: true }, LB = Rm(0.5, 0, 3.5), lpt = Rm(0.1, 0.87, 3.88);
    const cam = move({ pos: Rm(0.0, 1.0, -0.1), look: Rm(0.0, 1.0, 3.9), fov: 46 }, { pos: Rm(0.0, 1.0, 0.05), look: Rm(0.0, 1.0, 3.9), fov: 46 }, f, cut, s.b);
    return { light: "home", noPic: true, noSofa: true, dof: 0.02, focus: LAD, cam,
      people: [P("boy", LB, "set", 0.5, { heading: PI, hw: [lpt] })], cards: [lcard], grips: [lpt], fg: [{ kind: "rug", p: Rm(0.0, 0, 2.2), w: 3.4 }],
      subjects: [["the warning", lpt, 0.05], ["the boy", head(LB, 1.0), 0.2]] }; },
  // Every Christmas Eve, volunteers at NORAD still answer that call,: today's call room: two volunteers behind the long table,
  // handsets at their ears, phones on the table (solid panels to the floor), the big tracking screen with the sleigh behind them; then closer on one
  // (the pill 1-877-HI-NORAD)
  today: (s, f) => { const cut = innerCuts("today")[0], late = f >= cut;
    const cam = late ? std({ a: cut, b: s.b }, f, V1, 0.2, 3.0, 0.2, 1.22) : move({ pos: Rm(0.0, 1.75, -2.7), look: Rm(-0.05, 1.45, 2.5), fov: 46 }, { pos: Rm(0.0, 1.75, -2.4), look: Rm(-0.05, 1.45, 2.5), fov: 46 }, f, s.a, cut);
    const h1 = hset(cam, V1, -1, Q1, EAR, 0.25), h2 = hset(cam, V2, 1, Q2, EAR, 0.25);
    return { light: "calls", closeup: late, dof: 0.03, focus: head(V1), cam,
      people: [P("vol1", V1, "beam", 0, { heading: PI, hw: [h1.hw] }), ...(late ? [] : [P("vol2", V2, "talk", 0, { heading: PI, hw: [h2.hw] })])],
      fg: [h1.fg, phone(Q1, true), ...(late ? [] : [h2.fg, phone(Q2, true)])], cords: late ? [h1.cord] : [h1.cord, h2.cord],
      subjects: [["the volunteer", head(V1), 0.25]] }; },
  // So: misprint, or misdial? Which do you believe?: round 3 group 6: a new end picture (no longer the #18b boy at the dial): the mother
  // sits on a chair beside the hall table, her boy standing next to her, both smiling at each other with a shrug (hands out); the
  // Sears ad is pinned on the wall above the phone with clear wall between them (the end card: the mascot walks in at the left and
  // smacks Subscribe above; both heads sit at 52-60 % down, under the card, SMACK! has the open wall above them)
  end: (s, f) => { const Bd = Rm(-0.75, 0, 3.0), AD = Rm(-1.45, 1.26, 3.95);
    // quick-fix: nearer and lower so the boy, the table, the phone and the ad fill 45-90 % down; the ad is big enough to read the ringed digit;
    // his head stays under the card (SMACK! has the wall between the card and his crown)
    const cam = move({ pos: Rm(-1.1, 1.0, -1.35), look: Rm(-1.1, 1.26, 3.0), fov: 46 }, { pos: Rm(-1.1, 1.0, -1.15), look: Rm(-1.1, 1.26, 3.0), fov: 46 }, f, s.a, s.b);
    return { light: "home", noPic: true, noSofa: true, dof: 0.02, focus: head(Bd, 1.0), cam,
      people: [P("boy", Bd, "beam", 0, { heading: PI, headTilt: 0.1, hw: [add(Bd, 0.3, 0.72, -0.1), add(Bd, -0.3, 0.72, -0.1)] })],
      fg: [{ ...phone(HP), s: 1.0 }, { kind: "rug", p: Rm(-0.9, 0, 1.55), w: 3.2 }], cards: [{ kind: "adn" as CardKind, p: AD, spin: 0, s: 1.3, wall: true }],
      subjects: [["the boy", head(Bd, 1.0), 0.2]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["hookB", "conad", "cry", "press", "nobody", "today"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = { press: () => G("track and"), norad: () => G("command took"), accounts: () => G("others say"), twist: () => G("be sure"), today: () => G("that call") };
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
// Every label's words are listed as verified in factcheck.md's "On-screen text" table, exactly.
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "sears", kind: "pill", text: "SEARS AD", sub: "COLORADO SPRINGS, 1955", f0: G("in 1955"), f1: B("ad"), y: 21, size: 90 },
  { key: "conad", kind: "pill", text: "CONAD", sub: "CONTINENTAL AIR DEFENSE COMMAND", f0: G("reached conad"), f1: B("conad"), y: 21, size: 96 },
  { key: "shoup", kind: "pill", text: "COL. HARRY SHOUP", f0: G("harry shoup"), f1: B("shoup"), y: 21, size: 76 },
  { key: "private", kind: "pill", text: "PRIVATE LINE?", sub: "FAMILY'S ACCOUNT", f0: G("a private"), f1: B("private"), y: 21, size: 84 },
  { key: "norad", kind: "pill", text: "NORAD", sub: "1958", f0: S("norad"), f1: B("norad"), y: 21, size: 72 },
  { key: "mis", kind: "pill", text: "MISPRINT?", sub: "MISDIAL?", f0: S("accounts"), f1: B("accounts"), y: 21, size: 90 },
  { key: "date", kind: "pill", text: "NOV. 30?", sub: "DEC. 24?", f0: G("november"), f1: B("date"), y: 21, size: 90 },
  { key: "hotline", kind: "pill", text: "1-877-HI-NORAD", f0: S("today"), f1: B("today"), y: 21, size: 80 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label (or a sign in the picture) already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("in 1955", "ad in a"),
  muteGroups("reached conad", "the continental"),
  muteGroups("harry shoup", "harry shoup"),
  muteGroups("a private", "a private"),
  muteGroups("in 1958", "in 1958"),
  muteGroups("norad", "norad"),
  muteGroups("november", "or christmas"),
];
