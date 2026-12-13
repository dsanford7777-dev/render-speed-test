// FDNY, not NYFD: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras
// mostly sit on the -z side looking toward +z (world +x is screen LEFT). The brawl is shoving and a raised fist, nobody hurt.
import type { Expr } from "../bridge/toon";
import type { PanelState } from "./cpaint";
import { V3, FPS, St, Rm, BLK, FH, AM, OLD, OLDSIGN, PANEL, ROOM, DESK, TABLE, RACE } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
// (guard added by the Lake Mead fix 10 thread so the shared render bundle loads: this skeleton's cuts still name the fdny
// segments past the 12 Hibbing has, and SEG_TIMES[seg] was undefined at import, which broke every render on main)
const SEG_LAST = SEG_TIMES.length - 1, segC = (seg: number) => Math.min(seg, SEG_LAST);
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[segC(seg)][0] * FPS));
const W = (seg: number, w: string) => wordAt(segC(seg), w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the opening (fdny review 1: no shot under 45 frames): one hook shot that whips at "says" from today's engine at its firehouse
  // to the old fireman pointing up at FDNY for the boy; "not NYFD, because the fire department is" on the firefighter (NYFD
  // struck through); "older than New York City. Half of that is true." on New Amsterdam in 1648 (the half card over it)
  ["hook", 0],
  ["nyfd", W(0, "not")],
  ["older", W(0, "older")],
  // 1648: Stuyvesant hands a warden his commission in New Amsterdam's lane
  ["wardens", A(2)],
  ["town", Wc(2, "for")],
  ["york", A(3)],
  ["letters", A(4)],
  ["petition", A(5)],
  ["lawmakers", Wc(5, "the", 2)],
  ["name", A(6)],
  ["first", A(7)],
  ["worded", Wc(7, "that's")],
  // the race runs on into the brawl (one shot: the two lead men square off when the engines stop)
  ["race", A(8)],
  ["club", Wc(8, "and")],
  // Tweed as foreman, then (the camera pulling back) his company's engine in the bay under ENGINE COMPANY 6
  ["tweed", Wc(8, "boss")],
  ["state", A(9)],
  // (fdny review 4: 91 frames held) the hand-over, then on "took them away" the commissioner holds the order up at the door
  ["state2", Wc(9, "took")],
  ["outin", Wc(9, "volunteers")],
  ["mfd", A(10)],
  ["metro", Wc(10, "the")],
  ["five", A(11)],
  ["boss", Wc(11, "that")],
  ["charter", Wc(11, "pushed")],
  // the hand-back with the firemen in it, then the old name held up by one of them (one shot)
  ["back", A(12)],
  ["scrape", A(13)],
  ["paint", Wc(13, "and")],
  ["order", A(14)],
  ["legal", Wc(14, "it's")],
  ["oldfire", Wc(14, "back")],
  // the end card: the firefighter by the engine's cab, right of centre, friendly; the mascot's spot on the left kept clear
  ["end", A(15)],
];
/** the frames where a caption group starts (the same grouping as shared/Captions.tsx). Every cut is snapped onto the
 *  nearest one, so no caption is ever carried across a cut onto the next picture (Lake Mead review) */
/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split (fdny recheck 2) */
export const CAP_TIDY = { size: 55, width: 690, keep: [
  // names (fdny recheck 3: "THE METROPOLITAN / FIRE DEPARTMENT", "THE FIRE / DEPARTMENT CAME" split across groups)
  "fire department", "fire department | of the city | of new york", "metropolitan | fire department", "new york city", "tammany hall",
  "engine | company six", "boss tweed", "peter stuyvesant", "new amsterdam", "it wasn't called", "old legal name",
  "pushed | a new city charter", "thanks to | a charter", "by an old fireman"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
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
export type CardKind = "act" | "act1" | "act2" | "petition" | "order" | "charter";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; /** hung flat on a wall facing -z */ wall?: boolean; /** in a wooden frame */ frame?: boolean };
export type St3 = {
  light: "today" | "dutch" | "old" | "leg" | "club";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** a sign on the room's back wall (its middle, its width) that says where the room is */
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
  /** today's engine (its middle on the ground, its yaw: 0 = cab toward +x, screen left); truckCrop = it runs past the frame on purpose */
  truck?: { p: V3; yaw: number }; truckCrop?: boolean;
  /** the hand-pumpers (red: Engine Company 6, green: the rivals); rope = the pullers' hands along the drag rope, front to back */
  pumpers?: { p: V3; yaw: number; rope?: V3[] }[]; pumpCrop?: boolean;
  /** the steam engine (yaw 0 = forward toward +x); panel = its lettering, k = how far a change has got */
  steam?: { p: V3; yaw: number; hitched?: boolean; moving?: boolean; phase?: number; panel?: PanelState; k?: number; reins?: V3[] }; steamCrop?: boolean;
  /** leather buckets (each at its bail's top, where the hand is) */
  buckets?: V3[];
  trumpet?: { p: V3; dir: V3 };
  tool?: { kind: "brush" | "scraper"; p: V3; dir: V3 };
  /** New Amsterdam's name board: the old one up, or the new one (and the old one on the ground) */
  board?: "old" | "new"; boardAt?: V3;
  /** where the old board lies face up on the ground once the new one is up */
  boardDown?: V3;
  /** a fireman's old helmet held in the hand (its dome's middle, its yaw) */
  helmet?: { p: V3; yaw: number };
  /** ENGINE COMPANY 6 over the old firehouse's door */
  oldSign?: boolean;
  /** leave the clubroom's table out of the shot */
  noTable?: boolean;
  /** the burning building down the old street (the race) */
  fire?: boolean;
  /** foreground things (props.ts): a bench, the chamber's rail, barrels, a hydrant, a hose reel... (yaw turns it; w its length) */
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number }[];
  /** things allowed in the Like / Share column */
  likeOk?: string[];
  /** background furniture allowed to run past the frame edge (a medium shot in front of it) */
  crop?: string[];
};

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
/** the camera's right (horizontal) */
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** papers at their real size: the 1798 act is a printed broadside, the rest letter sheets */
export const CARD_W: Record<CardKind, number> = { act: 0.44, act1: 0.44, act2: 0.44, petition: 0.216, order: 0.216, charter: 0.31 };
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges,
 *  drawn as ink dots, the arms ending there (a paper's top stays under the chin: Clark recheck 3) */
const held = (c: Cam, p: V3, kind: CardKind, y = 0.95, s = 1): { card: Card; hw: V3[]; grips: V3[] } => {
  const tx = c.pos[0] - p[0], tz = c.pos[2] - p[2], l = Math.hypot(tx, tz) || 1, cp = add(p, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] / 2 - 0.002) * s;
  const L = add(cp, -r[0] * e, -0.04, -r[2] * e), Rr = add(cp, r[0] * e, -0.04, r[2] * e);
  return { card: { kind, p: cp, spin: 0, s }, hw: [L, Rr], grips: [L, Rr] }; };
/** a thing changing hands between two people standing side by side (a and b), at height y: each one's hand on its near edge */
const swap = (c: Cam, a: V3, b: V3, kind: CardKind, y: number, s = 1): { card: Card; a: V3; b: V3 } => {
  const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1, cp = add(m, (tx / l) * 0.22, y, (tz / l) * 0.22), r = camRight(c), e = (CARD_W[kind] * s) / 2;
  const sa = Math.sign((a[0] - m[0]) * r[0] + (a[2] - m[2]) * r[2]) || 1;
  return { card: { kind, p: cp, spin: 0, s }, a: add(cp, r[0] * e * sa, -0.01, r[2] * e * sa), b: add(cp, -r[0] * e * sa, -0.01, -r[2] * e * sa) }; };
/** a lateral move: the camera slides along its own right by dx over the shot, looking at the same point (no push-in) */
const slide = (s: { a: number; b: number }, f: number, pos: V3, look: V3, dx: number, fov = 44, dy = 0): Cam => { const c0: Cam = { pos, look, fov, roll: 0 }, r = camRight(c0), u = smooth(u01(s, f)) - 0.5;
  return { pos: add(pos, r[0] * dx * u, dy * u, r[2] * dx * u), look: add(look, r[0] * dx * u * 0.6, 0, r[2] * dx * u * 0.6), fov, roll: 0 }; };
/** a real move (fdny review 4: holds over ~2 s with only a creep): the camera swings round the point `c` at distance r from
 *  angle a0 to a1 (degrees; 0 = on the -z side looking +z, + = round toward +x, screen left) and from height y0 to y1, always
 *  looking at c (lifted by ly) */
const orbit = (s: { a: number; b: number }, f: number, c: V3, r: number, a0: number, a1: number, y0: number, y1: number, fov = 46, ly = 0): Cam => {
  const k = smooth(u01(s, f)), a = ((a0 + (a1 - a0) * k) * PI) / 180;
  return { pos: [c[0] + Math.sin(a) * r, y0 + (y1 - y0) * k, c[2] - Math.cos(a) * r], look: add(c, 0, ly, 0), fov, roll: 0 }; };
/** a foreground thing standing on the floor d metres in front of camera c and `side` metres to its right (+ = screen right),
 *  turned to face the camera (fdny review 5: no dead ground). Pass the camera of the setup's middle frame, so it stays put */
const fgAt = (c: Cam, kind: string, d: number, side: number, yaw = 0, w?: number, y0 = 0) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, r = camRight(c);
  return { kind, p: [c.pos[0] + (fx / l) * d + r[0] * side, y0, c.pos[2] + (fz / l) * d + r[2] * side] as V3, yaw: Math.atan2(fx / l, fz / l) + yaw, w }; };
const midOf = (a: number, b: number) => Math.round((a + b) / 2);
/** street-local points in each block */
const To = (x: number, z: number): V3 => St(BLK.TODAY + x, 0, z), T3 = (x: number, y: number, z: number): V3 => St(BLK.TODAY + x, y, z);
const Am = (x: number, z: number): V3 => St(BLK.AMST + x, 0, z), A3 = (x: number, y: number, z: number): V3 => St(BLK.AMST + x, y, z);
const Ol = (x: number, z: number): V3 => St(BLK.OLD + x, 0, z), O3 = (x: number, y: number, z: number): V3 => St(BLK.OLD + x, y, z);
/** the hand on a thing between two people: one point, both their hands on it */
const between = (a: V3, b: V3, y: number, c: Cam, toCam = 0.15): V3 => { const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1; return add(m, (tx / l) * toCam, y, (tz / l) * toCam); };
const ROOMSIGN = (text: string, sub: string | undefined, x: number, y: number, w: number) => ({ text, sub, p: Rm(x, y, ROOM.z1 - 0.06), w });
const LEGSIGN = ROOMSIGN("STATE LEGISLATURE", undefined, 0, 2.75, 2.2), LEGSIGN_HI = ROOMSIGN("STATE LEGISLATURE", undefined, 0, 3.3, 2.2);
/** under the 1798 stamp (the petition) */
const LEGSIGN_LO = ROOMSIGN("STATE LEGISLATURE", undefined, 0, 2.42, 2.2);
/** narrower, for the close charter shot (fdny review 4: the wide one was cut by the frame's edges) */
const LEGSIGN_NARROW = ROOMSIGN("STATE LEGISLATURE", undefined, 0.05, 2.6, 1.5);
/** the clubroom's sign: a small board on the back wall (the caption says TAMMANY HALL: fdny recheck 2, no sign and caption both big) */
const CLUBSIGN = { ...ROOMSIGN("TAMMANY HALL", undefined, 0.1, 2.85, 1.75), bg: "#2a1e14", fg: "#e8c860" };

// ---- today: the engine parked on the apron in front of the firehouse, cab toward +x (screen left) ----
const TRK = { p: To(FH.truckX, FH.truckZ), yaw: 0 };
/** the FDNY on the engine's near side (its middle) */
const FDNY_AT = T3(FH.truckX - 1.15, 2.38, FH.truckZ - 1.27);
const truckBox = (): [string, V3, V3] => ["the engine", T3(-4.9, 0, FH.truckZ - 1.3), T3(5.1, 3.25, FH.truckZ + 1.3)];
// ---- the old street: the firehouse's arched door at x 0 ----
const SIGN_AT = O3(OLDSIGN.x, OLDSIGN.y, OLD.z - 0.03);
const SIGN_BOX: [string, V3, V3] = ["the company's board", O3(OLDSIGN.x - OLDSIGN.w / 2 - 0.06, OLDSIGN.y - OLDSIGN.h / 2 - 0.06, OLD.z - 0.05), O3(OLDSIGN.x + OLDSIGN.w / 2 + 0.06, OLDSIGN.y + OLDSIGN.h / 2 + 0.06, OLD.z)];
/** the steam engine's near lettering panel (its middle) for an engine at p, yaw 0 */
const panelAt = (p: V3): V3 => add(p, PANEL.x, PANEL.y, -0.62);
/** the driver on the steam engine's box seat (yaw 0), and his two hands on the reins */
const driverAt = (p: V3): V3 => add(p, 1.15, 2.04, 0);
const reinHands = (d: V3): V3[] => [add(d, 0.2, 0.32, -0.25), add(d, -0.05, 0.32, -0.25)];

/** a paper held up beside a standing figure's head (to his `side`: +1 = screen right), so the camera can keep it above the
 *  captions without the paper covering his face (Noons: centre the shot between the two); both hands on its side edges */
const beside = (c: Cam, p: V3, kind: CardKind, side: 1 | -1, y = 1.32, off = 0.4): { card: Card; hw: V3[]; grips: V3[] } => {
  const r = camRight(c), q = add(p, r[0] * off * side, 0, r[2] * off * side); return held(c, q, kind, y); };
/** the cab door's emblem on today's engine (its near side) */
const EMB = T3(2.95, 1.49, FH.truckZ - 1.27);
/** the second picture of "older than New York City": on "Half" */
const HALF = snap(A(1));
const FIRST2 = snap(Wc(7, "city"));
/** the chamber's members: two lawmakers seated behind the clerk's long desk (their legs hidden by it), turned toward `look` */
const SEATED = (look: number): Person3[] => [P("law2", Rm(0.6, 0.42, DESK.z + 0.5), "smile", -look - 0.3, { heading: PI, mode: "sit", seated: true, onBoard: true }),
  P("law4", Rm(-0.75, 0.42, DESK.z + 0.5), "smile", look + 0.3, { heading: PI, mode: "sit", seated: true, onBoard: true })];
/** the lawmakers' second picture: the act held up ("and lawmakers named it") */
const LAW2 = snap(Wc(5, "and"));
/** whips inside a shot, each on a caption group's start: the hook's second picture ("says"), the brawl ("brawled"); Tweed's
 *  pull-back ("of Engine Company Six"), Stuyvesant's push-in (his name), the old name held up ("and gave them") */
/** the paid men's half of "Volunteers out, paid firemen in" (a whip inside the shot) */
const OUT2 = snap(Wc(9, "paid"));
/** the M.F.D. panel's own picture ("MFD,", its caption muted) */
const MFD2 = snap(W(10, "mfd"));
/** "In 1870,": the second picture of the five years */
const FIVE2 = snap(W(11, "in"));
/** "by then the boss of Tammany Hall": Tweed's second picture at the club */
const BOSS2 = snap(W(11, "by"));
/** "FDNY.": the finished letters' own picture */
const PAINT2 = snap(W(13, "fdny."));
/** "from 1798," and "by an old fireman.": the second pictures of the last two lines */
const LEGAL2 = snap(Wc(14, "from")), OLD2 = snap(Wc(14, "by"));
const HOOK2 = snap(W(0, "says")), BRAWL = snap(W(8, "brawled")), TW2 = snap(W(8, "of")), STUY = snap(W(2, "peter")), BACK2 = snap(Wc(12, "and"));

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Firehouse legend: today's engine at its firehouse, from high on the front quarter: FDNY in gold big across its side, the
  // firehouse's open bays over it (fdny review 1: the set says firehouse); on "says" a whip to the old fireman pointing up at
  // the letters for the boy, who looks up at them (one shot: no cut under 45 frames)
  hook: (s, f) => {
    // close and low on the engine's side, aimed up: FDNY big across the frame, the firehouse's bays over it, almost no pavement
    // under it (fdny recheck 2: the bottom third was bare asphalt)
    if (f < HOOK2) { const cam = move({ pos: T3(-1.0, 1.1, -0.2), look: T3(-1.1, 3.4, 12.0), fov: 50 }, { pos: T3(-1.0, 1.1, 0.4), look: T3(-1.1, 3.4, 12.0), fov: 50 }, f, s.a, HOOK2);
      return { light: "today", dof: 0.03, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, subjects: [["FDNY", FDNY_AT, 0.4]] }; }
    // (fdny review 4: his raised arm, drawn behind the helmet, read as an antenna) the old fireman's hand rests on the boy's
    // shoulder, the boy half a step from him; both look up at the letters
    const Sn = To(-0.62, 5.7), By = To(-1.12, 5.5), hp = add(By, 0.13, 0.8, -0.06);
    const cam = slide({ a: HOOK2, b: s.b }, f, T3(-1.1, 1.2, 1.4), T3(-1.1, 1.45, FH.truckZ), 0.25, 50);
    return { light: "today", dof: 0.08, focus: head(Sn), cam, truck: TRK, truckCrop: true,
      people: [P("senior", Sn, "smile", -0.6, { heading: PI }), P("boy", By, "smile", 0.4, { heading: PI })],
      subjects: [["the old fireman", head(Sn), 0.25], ["the boy", head(By, 1.0), 0.2], ["FDNY", FDNY_AT, 0.4]] }; },
  // not NYFD,: a firefighter by the cab turns to us, three-quarter front, his full helmet with its shield face-on (NYFD struck
  // through at the top: the caption is muted)
  nyfd: (s, f) => { const Ff = To(2.05, 6.0);
    const cam = move({ pos: T3(1.75, 1.6, 2.0), look: T3(2.05, 1.5, 6.0), fov: 46 }, { pos: T3(2.45, 1.6, 2.15), look: T3(2.05, 1.5, 6.0), fov: 46 }, f, s.a, s.b);
    return { light: "today", dof: 0.15, focus: head(Ff), cam, truck: TRK, truckCrop: true, people: [P("ff", Ff, "smile", 0.25, { heading: PI * 0.92 })],
      subjects: [["the firefighter", head(Ff), 0.25]] }; },
  // older than New York City. Half of that is true.: (fdny review 5: the picture must say "older than New York City") New
  // Amsterdam in 1648: two of its fire wardens hurry along the lane with their leather buckets toward the town's NEW AMSTERDAM
  // board (no New York yet), the camera drifting after them more slowly so they really cross the frame; on "Half" a whip to
  // the two of them standing at a house with the buckets, the half card dropping in over the town
  older: (s, f) => {
    if (f < HALF) { const u = clamp01((f - s.a) / Math.max(1, HALF - s.a)), ph = (f * 0.07) % 1, W1 = Am(-4.3 + 1.05 * u, 0.25), W2 = Am(-5.0 + 1.05 * u, 1.1), h1 = add(W1, 0.05, 1.0, -0.3), h2 = add(W2, 0.05, 1.0, -0.3);
      const cam = slide({ a: s.a, b: HALF }, f, A3(-4.1, 1.35, -3.6), A3(-4.1, 1.55, 3.0), -0.4, 58);
      return { light: "dutch", dof: 0.04, focus: head(W1), cam, board: "old", buckets: [h1, h2],
        people: [P("warden1", W1, "set", 0, { side: { phase: ph, mirror: false, stride: 0.8, carry: h1 } }), P("warden2", W2, "set", 0, { side: { phase: (ph + 0.5) % 1, mirror: false, stride: 0.8, carry: h2 } })],
        subjects: [["a warden", head(W1), 0.25], ["the other warden", head(W2), 0.25], ["the name board", A3(AM.postX, AM.boardY, AM.postZ - 0.1), 0.2]],
        wholes: [["the name board", A3(AM.postX - AM.boardW / 2, AM.boardY - AM.boardH / 2, AM.postZ - 0.15), A3(AM.postX + AM.boardW / 2, AM.boardY + AM.boardH / 2, AM.postZ - 0.05)]] }; }
    const W1 = Am(1.1, 1.0), W2 = Am(0.25, 1.75), b1 = add(W1, -0.38, 1.02, -0.12), b2 = add(W2, 0.38, 1.02, -0.12);
    const cam = orbit({ a: HALF, b: s.b }, f, Am(0.6, 1.3), 4.3, 8, -6, 1.3, 1.35, 50, 1.3);
    return { light: "dutch", dof: 0.06, focus: head(W1), cam, board: "old", buckets: [b1, b2],
      people: [P("warden1", W1, "smile", -0.3, { heading: PI, hw: [b1] }), P("warden2", W2, "smile", 0.3, { heading: PI, hw: [b2] })],
      subjects: [["a warden", head(W1), 0.25], ["the other warden", head(W2), 0.25]] }; },
  // In 1648, Peter Stuyvesant named fire wardens for a: New Amsterdam's lane; Stuyvesant (broad hat, falling collar, sash, his
  // wooden leg) alone in front, the wardens' commission up at his chest in both hands; behind him, either side, the two wardens
  // he named, buckets in hand, turned to him. The camera moves in on him by his name, so he stands centred under his pill
  wardens: (s, f) => { const Sv = Am(0.6, 1.5), W1 = Am(1.55, 3.8), W2 = Am(0.0, 4.2), k = smooth(clamp01((f - s.a) / Math.max(1, STUY - s.a)));
    // (fdny review 5: his boots at 81 %, bare lane under them) aimed a little higher, so the boots sit in the bottom fifth
    const cam = mix(full({ pos: A3(0.6, 1.45, -3.6), look: A3(0.6, 1.3, 3.0), fov: 50 }), full({ pos: A3(0.6, 1.3, -2.3), look: A3(0.6, 1.2, 3.0), fov: 50 }), k);
    const H = held(cam, Sv, "order", 1.08), b1 = add(W1, -0.36, 0.92, -0.12), b2 = add(W2, 0.36, 0.92, -0.12);
    return { light: "dutch", dof: 0.1, focus: head(Sv), cam, board: "old", buckets: [b1, b2], cards: [H.card], grips: H.grips,
      people: [P("stuyvesant", Sv, "smile", 0, { heading: PI, hw: H.hw }), P("warden1", W1, "smile", -0.5, { heading: PI, hw: [b1] }), P("warden2", W2, "smile", 0.5, { heading: PI, hw: [b2] })],
      subjects: [["Stuyvesant", head(Sv), 0.25], ["the commission", H.card.p, 0.05]] }; },
  // ...Dutch town called New Amsterdam.: the town's name board high on its post, big enough to read (the caption's words are muted
  // onto it); the warden walks along the lane under it, in full view
  // (fdny review 5: the post ran up out of his hat) he walks to screen right, never crossing the post's line, the camera
  // tracking after him
  town: (s, f) => { const u = u01(s, f), Wk = Am(AM.postX - 0.55 - 0.3 * u, AM.postZ - 1.8), bd: V3 = A3(AM.postX, AM.boardY, AM.postZ - 0.1), hand = add(Wk, 0, 1.0, -0.3);
    const cam = slide(s, f, A3(AM.postX - 0.3, 1.4, AM.postZ - 5.2), A3(AM.postX - 0.3, 1.38, AM.postZ), 0.3, 56);
    return { light: "dutch", dof: 0.03, focus: bd, cam, board: "old", buckets: [hand],
      people: [P("warden2", Wk, "smile", 0, { side: { phase: (f * 0.05) % 1, mirror: true, stride: 0.75, carry: hand } })],
      subjects: [["the name board", bd, 0.2], ["a warden", head(Wk), 0.25]], wholes: [["the name board", A3(AM.postX - AM.boardW / 2, AM.boardY - AM.boardH / 2, AM.postZ - 0.15), A3(AM.postX + AM.boardW / 2, AM.boardY + AM.boardH / 2, AM.postZ - 0.05)]] }; },
  // It wasn't called New York until 1664.: the new board up on the post, the old one lying in the grass face up; an Englishman in a
  // broad hat stands right of the post, his hand on it
  york: (s, f) => { const Sg = Am(AM.postX - 1.05, AM.postZ - 0.15), bd: V3 = A3(AM.postX, AM.boardY, AM.postZ - 0.1);
    // (fdny review 5: the UNTIL 1664 stamp sat on the board's corner) aimed higher, the board under the stamp's bottom edge; the
    // camera drifts in and across (a real move)
    const cam = move({ pos: A3(AM.postX - 0.75, 1.5, AM.postZ - 7.6), look: A3(AM.postX - 0.5, 1.82, AM.postZ), fov: 50 }, { pos: A3(AM.postX - 0.55, 1.4, AM.postZ - 7.0), look: A3(AM.postX - 0.6, 1.78, AM.postZ), fov: 50 }, f, s.a, s.b);
    return { light: "dutch", dof: 0.1, focus: bd, cam, board: "new", boardDown: A3(AM.postX - 0.45, 0.03, AM.postZ - 1.5),
      people: [P("english", Sg, "smile", 0.5, { heading: PI, hw: [A3(AM.postX - 0.12, 1.25, AM.postZ - 0.14)] })],
      subjects: [["the NEW YORK board", bd, 0.2], ["the Englishman", head(Sg), 0.25]],
      wholes: [["the name board", A3(AM.postX - AM.boardW / 2, AM.boardY - AM.boardH / 2, AM.postZ - 0.15), A3(AM.postX + AM.boardW / 2, AM.boardY + AM.boardH / 2, AM.postZ - 0.05)], ["the old board", A3(AM.postX - 1.4, 0, AM.postZ - 1.75), A3(AM.postX + 0.5, 0.06, AM.postZ - 1.25)]] }; },
  // But the letters come from somewhere else.: back to today, low by the engine's rear: the camera pushes along its side onto the
  // gold letters (a new angle: fdny contact review 3)
  letters: (s, f) => { const cam = move({ pos: T3(-7.8, 0.9, 3.6), look: T3(-0.4, 2.3, FH.truckZ - 1.25), fov: 48 }, { pos: T3(-5.6, 1.15, 4.6), look: T3(-0.9, 2.35, FH.truckZ - 1.25), fov: 48 }, f, s.a, s.b);
    return { light: "today", dof: 0.04, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, subjects: [["FDNY", FDNY_AT, 0.6]] }; },
  // In 1798, the city's volunteer firemen: the chamber, two lawmakers seated behind the clerk's long desk; in front of it the
  // two volunteers walk up with their petition to the grey-haired lawmaker, who stands to meet them (fdny review 5: the room
  // reads as a legislature by its members, not by a sign; figures big, the near man's boots in the bottom fifth; the heads
  // under the 1798 stamp). The camera dollies in and round.
  petition: (s, f) => { const V1 = Rm(0.62, 0, 0.75), V2 = Rm(0.95, 0, 1.8), L1 = Rm(-0.45, 0, 1.05);
    const cam = orbit(s, f, Rm(0.1, 0.0, 1.1), 4.0, 10, -4, 1.05, 1.15, 50, 1.22);
    const S2 = swap(cam, V1, L1, "petition", 1.15);
    return { light: "leg", dof: 0.1, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b], crop: ["the clerk's desk"],
      people: [P("vol1", V1, "smile", -0.6, { heading: PI, hw: [S2.a] }), P("vol2", V2, "beam", -0.5, { heading: PI, lean: -6 }), P("law1", L1, "smile", 0.6, { heading: PI, hw: [S2.b] }),
        ...SEATED(0.4)],
      subjects: [["a volunteer", head(V1), 0.25], ["the lawmaker", head(L1), 0.25], ["the petition", S2.card.p, 0.05]] }; },
  // ...asked the state to make them one corporation,: from high on the chamber's left, craning down: the petition goes across
  // to the grey-haired lawmaker at the desk's end, the two seated members turned to it; then, on "and lawmakers named it", a
  // whip to a low front angle: he holds up the act that names the department, the members either side of him behind the desk
  // (fdny review 5: lawmakers plural, nobody idle, no three in a row)
  lawmakers: (s, f) => { const V1 = Rm(0.55, 0, 1.05), L1 = Rm(-0.2, 0, 1.5);
    if (f < LAW2) { const ca = (g: number) => orbit({ a: s.a, b: LAW2 }, g, Rm(-0.05, 0.0, 1.25), 3.5, -38, -24, 2.0, 1.6, 50, 1.12), cam = ca(f);
      const S2 = swap(cam, V1, L1, "petition", 1.15);
      return { light: "leg", dof: 0.1, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b], crop: ["the clerk's desk"], fg: [fgAt(ca(midOf(s.a, LAW2)), "chair", 2.3, -0.6, 0.5)],
        people: [P("vol1", V1, "smile", -0.5, { heading: PI, hw: [S2.a] }), P("law1", L1, "smile", 0.5, { heading: PI, hw: [S2.b] }), P("law2", Rm(0.95, 0.42, DESK.z + 0.5), "smile", -0.5, { heading: PI, mode: "sit", seated: true, onBoard: true })],
        subjects: [["the volunteer", head(V1), 0.25], ["the lawmaker", head(L1), 0.25], ["the petition", S2.card.p, 0.05]] }; }
    const Lb = Rm(0.0, 0, 1.6), cs = (g: number) => slide({ a: LAW2, b: s.b }, g, Rm(-0.4, 1.45, -2.0), Rm(-0.25, 0.84, 2.0), -0.3, 50), cam = cs(f), H = held(cam, Lb, "act", 0.92);
    return { light: "leg", dof: 0.1, focus: H.card.p, cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"], fg: [fgAt(cs(midOf(LAW2, s.b)), "desk", 2.4, 0.9, 0.4, 1.4)],
      people: [P("law1", Lb, "beam", 0, { heading: PI, hw: H.hw }), ...SEATED(0)],
      subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(Lb), 0.25]] }; },
  // The Fire Department of the City of New York.: the lawmaker alone, front-on, holds the act at his chest (its top under his
  // chin), the camera sliding across him over the chamber's rail (the rail fills the bottom of the frame); the caption is muted
  // onto the act
  name: (s, f) => { const L1 = Rm(0.3, 0, 1.0);
    const cs = (g: number) => slide(s, g, Rm(0.3, 1.45, -2.85), Rm(0.3, 0.88, 1.0), 0.9, 44), cam = cs(f), c0 = cs(midOf(s.a, s.b));
    const H = held(cam, L1, "act", 0.92);
    return { light: "leg", dof: 0.1, focus: H.card.p, cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"], fg: [fgAt(c0, "chair", 2.3, -0.75, 0.5), fgAt(c0, "desk", 2.6, 1.05, -0.3, 1.2)],
      people: [P("law1", L1, "smile", 0, { heading: PI, hw: H.hw })], subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // Fire department first. City second.: a new picture (fdny review 5: not the name's setup again): low on the chamber's right,
  // three-quarter, a members' desk in the near foreground; the volunteer stands at the lawmaker's side reading the act and
  // points at it; FIRE DEPARTMENT lights on "first", CITY on "second"
  first: (s, f) => { const L1 = Rm(-0.9, 0, 0.6), V1 = Rm(-0.15, 0, 0.75);
    const cs = (g: number) => orbit(s, g, Rm(-0.55, 0.0, 0.65), 3.8, -34, -20, 1.25, 1.35, 48, 0.86), cam = cs(f);
    const H = held(cam, L1, f >= FIRST2 ? "act2" : "act1", 0.92), r = camRight(cam), pt = add(H.card.p, r[0] * 0.12, 0.12, r[2] * 0.12 - 0.02);
    return { light: "leg", dof: 0.1, focus: H.card.p, cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      fg: [fgAt(cs(midOf(s.a, s.b)), "desk", 2.3, -0.85, 0.5, 1.4)],
      people: [P("law1", L1, "smile", -0.3, { heading: PI, hw: H.hw }), P("vol1", V1, "beam", 0.6, { heading: PI * 1.1, hw: [pt], lean: 4 })],
      subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25], ["the volunteer", head(V1), 0.25]] }; },
  // That's just how the law worded it.: from high on the left, the lawmaker hands the act over to the volunteer, a hand each on
  // its edges, the second volunteer grinning beside him, the two members at the desk behind them
  worded: (s, f) => { const L1 = Rm(-0.35, 0, 1.4), V1 = Rm(0.75, 0, 1.25), V2 = Rm(0.45, 0, 2.05);
    const cs = (g: number) => orbit(s, g, Rm(0.35, 0.0, 1.3), 4.1, 30, 20, 1.55, 1.3, 50, 0.95), cam = cs(f);
    const S2 = swap(cam, L1, V1, "act", 1.12);
    return { light: "leg", dof: 0.08, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b], crop: ["the clerk's desk"], fg: [fgAt(cs(midOf(s.a, s.b)), "desk", 2.4, 0.95, 0.4, 1.4)],
      people: [P("law1", L1, "smile", 0.5, { heading: PI, hw: [S2.a] }), P("vol1", V1, "beam", -0.5, { heading: PI, hw: [S2.b] }), P("vol2", V2, "smile", -0.6, { heading: PI * 0.9 }), ...SEATED(0.3)],
      subjects: [["the act", S2.card.p, 0.1], ["the lawmaker", head(L1), 0.25], ["the volunteer", head(V1), 0.25]] }; },
  // The volunteer companies raced each other to fires, brawled in the street,: two companies run their hand-pumpers side by side
  // down the street on their drag ropes toward the smoke over the roofs (Engine 6 red, the rivals green), the camera running
  // with them; on "brawled" a whip to their two lead men squaring off by the stopped engines (the rival shoving, Engine 6's man
  // drawing back his fist; nobody hurt), a clear gap between their heads
  race: (s, f) => { const fe = Math.min(f, BRAWL), u = clamp01((fe - s.a) / Math.max(1, BRAWL - s.a)), ph = (fe * 0.13) % 1, x = RACE.x - 10 + 8.5 * u;
    // (fdny review 4: one file at a walk, one cart, a rope through a man who did not hold it, flat flame cards) two companies
    // run side by side, each on its own engine and its own drag rope, both hands of every puller on his own rope, Engine 8
    // (red) on the near lane, the rivals (green) a lane further, neck and neck; the camera runs with them, looking down the
    // street ahead to the burning row they race toward (flames out of the windows, smoke over the roof)
    // the rivals' lane is the far one and they are a few steps ahead (so the near team's engine never hides their pullers);
    // the near team's engine runs off the frame's right edge, its rope coming in to the pullers' hands
    const p1 = Ol(x, RACE.near), p2 = Ol(x + RACE.lead + 0.15 * Math.sin(u * 3.0), RACE.far);
    const team = (p: V3, a: string, b: string, e: Expr, o: number, b0 = 3.4, gap = 0.9): { people: Person3[]; rope: V3[] } => {
      const back = add(p, b0, 0, 0.32), front = add(p, b0 + gap, 0, 0.32), hy = RACE.handY;
      const hb = [add(back, 0.22, hy, -0.32), add(back, -0.1, hy - 0.04, -0.32)], hf = [add(front, 0.22, hy, -0.32), add(front, -0.1, hy - 0.04, -0.32)];
      return { people: [P(a, back, e, 0, { side: { phase: (ph + o) % 1, mirror: false, stride: 1.15, carry: hb[0], carry2: hb[1] } }), P(b, front, e, 0, { side: { phase: (ph + o + 0.5) % 1, mirror: false, stride: 1.15, carry: hf[0], carry2: hf[1] } })],
        rope: [hb[1], hb[0], hf[1], hf[0]] }; };
    if (f >= BRAWL) { const m = Ol(x + 4.4, 4.4), S6 = add(m, 0.42, 0, -0.05), Rv = add(m, -0.42, 0, 0.05);
      const jab = Math.sin(f * 0.5) * 0.03, shove1 = add(S6, -0.1, 1.22, 0.0), shove2 = add(S6, -0.08, 1.04, 0.0), fist = add(S6, 0.42, 1.98 + jab, -0.05), collar = add(Rv, 0.12, 1.24, -0.05);
      const cam = move({ pos: add(m, 0.0, 1.5, -4.3), look: add(m, 0.0, 1.32, 0) }, { pos: add(m, 0.0, 1.5, -4.0), look: add(m, 0.0, 1.32, 0) }, f, BRAWL, s.b);
      return { light: "old", dof: 0.08, focus: head(S6), cam: { ...cam, fov: 50 }, shadowR: 30, fire: true, pumpers: [{ p: p1, yaw: 0 }, { p: p2, yaw: 0 }], pumpCrop: true,
        people: [P("six3b", S6, "angry", 1, { heading: PI, facing: 1, hw: [collar, fist] }), P("riv3", Rv, "angry", 0, { side: { phase: 0, mirror: false, stand: true, carry: shove1, carry2: shove2 } })],
        subjects: [["Engine 8's man", head(S6), 0.25], ["the rival", head(Rv), 0.25], ["the raised fist", fist, 0.05]] }; }
    const A1 = team(p1, "six2", "six1", "set", 0, 2.1), B1 = team(p2, "riv2", "riv1", "set", 0.25, 1.85, 0.78), mid = add(p1, 2.55, 0, 0);
    const cam: Cam = { pos: add(mid, RACE.camX, RACE.camY, RACE.camZ), look: add(mid, RACE.lookX, RACE.lookY, RACE.lookZ), fov: RACE.fov, roll: 0 };
    // (fdny review 5: the race ran inside the caption band, small, over a third of empty street) low and close, the two teams
    // a lane apart so both are big, the rigs ending above the captions; the near kerb, a dropped pair of buckets and a hitching
    // post stream past under them
    const kz = cam.pos[2] + 1.6, kx = RACE.x + 2, fg = [{ kind: "kerb", p: Ol(kx, kz), w: 40, s: 1.15 }, ...[-6.5, -3.5, -0.5, 2.5, 5.5].map((dx, i) => ({ kind: "buckets", p: Ol(kx + dx, kz + 0.42), yaw: i % 2 ? -0.3 : 0.4 }))];
    return { light: "old", dof: 0.02, focus: head(A1.people[1].p), cam, shadowR: 30, pumpCrop: true, fire: true, fg,
      pumpers: [{ p: p1, yaw: 0, rope: A1.rope }, { p: p2, yaw: 0, rope: B1.rope }],
      people: [...A1.people, ...B1.people],
      subjects: [["a puller", head(A1.people[1].p), 0.25], ["a rival", head(B1.people[1].p), 0.25]] }; },
  // ...and doubled as clubhouses for Tammany Hall.: the firehouse's clubroom: a bar with its bottles and mugs, bunting along the
  // walls, the Tammany tiger over the mantel; in front, Tweed in his company's red shirt and helmet shakes hands with a
  // Tammany man, the clasp above the captions (fdny review 5: no TAMMANY HALL plaque over a TAMMANY HALL caption; the room
  // reads as a club by its bar). The camera swings round them.
  club: (s, f) => { const Fm = Rm(0.42, 0, 1.2), Tm = Rm(-0.36, 0, 1.25);
    const cam = orbit(s, f, Rm(0.03, 0.0, 1.25), 3.7, -14, 6, 1.35, 1.25, 50, 1.12);
    const hs = between(Fm, Tm, 1.05, cam, 0.12);
    return { light: "club", dof: 0.06, focus: hs, cam, noTable: true,
      people: [P("tweed", Fm, "beam", -0.5, { heading: PI * 0.9, hw: [hs], s: 1.08 }), P("tam1", Tm, "smile", 0.5, { heading: PI * 1.1, hw: [hs] })],
      subjects: [["the fireman", head(Fm, 1.62), 0.25], ["the Tammany man", head(Tm), 0.25], ["the handshake", hs, 0.05]] }; },
  // Boss Tweed himself got his start as foreman of Engine Company Six.: Tweed in Engine 6's red shirt, his speaking trumpet raised,
  // centred under his name pill; on "of Engine Company Six" a whip back and low to the firehouse: the company's engine in the
  // lit bay behind him, ENGINE COMPANY 6 big on the board hung across the arch (the caption's words are muted onto it)
  tweed: (s, f) => { const Tw = Ol(1.3, OLD.z - 0.45), tp = add(Tw, -0.36, 1.32, -0.25), k = f >= TW2 ? 1 : 0;
    // Tweed stands at his firehouse's door, beside the company's engine in the bay; on "of Engine Company Six" the whip goes
    // wide and level so the engine, nose out with its big 6, stands clear of him in the middle of the frame (fdny recheck 2)
    // (fdny review 5: a hold with a creep, then bare floor under the wide) the first picture swings round him; the wide is lower
    // and closer, his company's buckets and hose reel by the door in front
    const cam = k ? slide({ a: TW2, b: s.b }, f, O3(0.15, 1.0, OLD.z - 5.0), O3(0.65, 1.55, OLD.z + 1.0), -0.35, 50)
      : orbit({ a: s.a, b: TW2 }, f, O3(1.3, 0, OLD.z - 0.45), 3.9, -16, 8, 1.65, 1.45, 48, 1.36);
    const six = O3(0, 0.98, OLD.z + OLD.bayD / 2 + 0.35 - 1.2);
    return { light: "old", dof: 0.05, focus: k ? six : head(Tw), cam, shadowR: 30, trumpet: { p: tp, dir: [-0.3, 0.92, -0.15] },
      fg: k ? [{ kind: "reel", p: Ol(-1.05, OLD.z - 2.25), yaw: 0.35 }, { kind: "buckets", p: Ol(2.2, OLD.z - 1.9), yaw: 0.2 }] : undefined,
      people: [P("tweed", Tw, "sly", k ? -0.4 : 0, { heading: PI, hw: [tp], s: 1.08 })], subjects: [["Tweed", head(Tw, 1.62), 0.25], ["the trumpet", add(tp, 0, 0.3, 0), 0.06], ...(k ? [["the engine's 6", six, 0.1] as [string, V3, number]] : [])] }; },
  // So in 1865, the state took them away from the city.: at the firehouse, a state commissioner in a top hat hands a volunteer the
  // order; the volunteer, worried (aimed high enough that the 1865 stamp clears the hat)
  state: (s, f) => { const Cm = Ol(-1.6, OLD.z - 3.6), Vl = Ol(-0.6, OLD.z - 3.5);
    // (fdny review 4: the 1865 stamp sat on the top hat) further back, so the hat's crown sits a clear gap under the stamp and
    // the order still ends above the captions
    // (fdny review 5: bare pavement under them) closer, the boots in the bottom fifth, the hat's crown still under the stamp; the
    // camera swings round them
    const cam = orbit(s, f, Ol(-1.1, OLD.z - 3.55), 4.4, -10, 6, 1.45, 1.4, 48, 1.36);
    const S2 = swap(cam, Cm, Vl, "order", 1.24);
    return { light: "old", dof: 0.12, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("commish", Cm, "firm", -0.5, { heading: PI, hw: [S2.a] }), P("six2", Vl, "weary", 0.5, { heading: PI, hw: [S2.b] })],
      subjects: [["the commissioner", head(Cm), 0.25], ["the volunteer", head(Vl), 0.25], ["the order", S2.card.p, 0.05]] }; },
  // ...took them away from the city.: (fdny review 4: one setup held 3 s) a new setup, low on the commissioner's other side,
  // swinging round: he holds the order up at his chest, the volunteer beside him, his hands empty, worried
  state2: (s, f) => { const Cm = Ol(-1.6, OLD.z - 3.6), Vl = Ol(-0.75, OLD.z - 3.35);
    const cam = orbit(s, f, Ol(-1.33, OLD.z - 3.5), 3.6, 24, 8, 1.0, 1.25, 46, 1.02);
    const H = held(cam, Cm, "order", 0.98);
    return { light: "old", dof: 0.1, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("commish", Cm, "firm", -0.4, { heading: PI, hw: H.hw }), P("six2", Vl, "weary", 0.6, { heading: PI })],
      subjects: [["the commissioner", head(Cm), 0.25], ["the volunteer", head(Vl), 0.25], ["the order", H.card.p, 0.05]] }; },
  // Volunteers out, paid firemen in,: two volunteers in red walk out of the bay and off to the right; two paid men in the new dark
  // blue uniform walk in past them from the left, on the near side (opposite ways, never overlapping)
  outin: (s, f) => { const ph = (f * 0.06) % 1;
    // (fdny review 4: everyone walked the same way in one file, small, over a third of empty pavement) two pictures, a whip
    // between them on "paid firemen in": the two volunteers walking out of the firehouse's arch and away to screen left, big,
    // sad; then the two paid men in their blue walking the other way, in through the arch
    if (f < OUT2) { const u = clamp01((f - s.a) / Math.max(1, OUT2 - s.a)), dx = 1.0 * u, V1 = Ol(2.25 + dx, OLD.z - 1.15), V2 = Ol(1.4 + dx, OLD.z - 1.05);
      const cam: Cam = { pos: O3(1.75 + 0.6 * u, 1.45, OLD.z - 6.6), look: O3(2.05 + 0.6 * u, 1.42, OLD.z - 1.1), fov: 46, roll: 0 };
      return { light: "old", dof: 0.05, focus: head(V1), cam, shadowR: 30,
        people: [P("six1", V1, "weary", 0, { side: { phase: ph, mirror: false, stride: 0.7 } }), P("six2", V2, "weary", 0, { side: { phase: (ph + 0.5) % 1, mirror: false, stride: 0.7 } })],
        subjects: [["the volunteer", head(V1), 0.25], ["the volunteer 2", head(V2), 0.25]] }; }
    const u = clamp01((f - OUT2) / Math.max(1, s.b - OUT2)), dx = -1.0 * u, P1 = Ol(1.2 + dx, OLD.z - 1.3), P2 = Ol(2.05 + dx, OLD.z - 1.4);
    const cam: Cam = { pos: O3(3.3 - 0.5 * u, 1.2, OLD.z - 6.4), look: O3(1.35 - 0.6 * u, 1.45, OLD.z - 1.3), fov: 46, roll: 0 };
    return { light: "old", dof: 0.05, focus: head(P1), cam, shadowR: 30,
      people: [P("paid1", P1, "firm", 0, { side: { phase: ph, mirror: true, stride: 0.7 } }), P("paid2", P2, "smile", 0, { side: { phase: (ph + 0.5) % 1, mirror: true, stride: 0.7 } })],
      subjects: [["the paid man", head(P1), 0.25], ["the paid man 2", head(P2), 0.25]] }; },
  // and new letters on every engine: MFD,: the steam engine and its two horses come up the street and stop, three-quarter on from
  // the front and low: the horses whole with their heads, the driver on his box, M.F.D. on its side
  // (fdny review 5: a 2.8 s hold, and the caption MFD under the M.F.D. panel) two pictures: the rig rolling up on "and new
  // letters on every engine"; on "MFD," a whip to a low side close on the stopped engine's panel, the caption muted onto it
  mfd: (s, f) => {
    if (f >= MFD2) { const ep = Ol(-0.6, 3.5), d = driverAt(ep), rh = reinHands(d), pn = panelAt(ep);
      const cam = orbit({ a: MFD2, b: s.b }, f, add(pn, 0.1, -PANEL.y, 0), 3.8, 10, -6, 1.25, 1.1, 56, 1.56);
      return { light: "old", dof: 0.03, focus: pn, cam, shadowR: 40, steam: { p: ep, yaw: 0, hitched: true, moving: false, panel: "mfd", reins: rh }, steamCrop: true,
        people: [P("driver", d, "smile", 0, { onBoard: true, side: { phase: 0, mirror: false, sit: true, carry: rh[0], carry2: rh[1] } })],
        subjects: [["the M.F.D. letters", pn, 0.3], ["the driver", head(d, 0.85), 0.25]] }; }
    const u = clamp01((f - s.a) / Math.max(1, MFD2 - s.a)), ep = Ol(-4.2 + 3.0 * u, 3.5), d = driverAt(ep), rh = reinHands(d), pn = panelAt(ep);
    // (fdny review 4: a tiny front-facing driver on a side-on rig, a 30 px plate over empty road) the camera runs beside the
    // rolling engine from its front quarter, close: the driver in profile on his box with the reins in both hands, M.F.D. big
    // on the panel under him, the rig filling the frame (its horses run on out of the frame's left edge)
    const a = (32 - 10 * smooth(u)) * PI / 180, r = 5.9, cam: Cam = { pos: add(pn, Math.sin(a) * r, 0.25, -Math.cos(a) * r), look: [pn[0], 1.5, pn[2]], fov: 46, roll: 0 };
    return { light: "old", dof: 0.03, focus: pn, cam, shadowR: 40, steam: { p: ep, yaw: 0, hitched: true, moving: true, phase: f * 0.05, panel: "mfd", reins: rh }, steamCrop: true,
      people: [P("driver", d, "set", 0, { onBoard: true, side: { phase: 0, mirror: false, sit: true, carry: rh[0], carry2: rh[1] } })],
      subjects: [["the M.F.D. letters", pn, 0.3], ["the driver", head(d, 0.85), 0.25]] }; },
  // ...the Metropolitan Fire Department.: close on the lettered side, the engine standing unhitched (its horses led off): a paid man
  // points up at M.F.D.; the camera's slow move ends with him whole, right of the frame's left edge
  metro: (s, f) => { const ep = Ol(-0.4, 3.5), pn = panelAt(ep), M1 = Ol(pn[0] - BLK.OLD + 0.95, 2.55);
    const cam = slide(s, f, O3(pn[0] - BLK.OLD + 0.55, 1.75, -1.6), O3(pn[0] - BLK.OLD + 0.55, 1.15, 3.5), 0.2, 52);
    const pt = add(pn, 0.48, 0.02, -0.06);
    return { light: "old", dof: 0.06, focus: pn, cam, steam: { p: ep, yaw: 0, hitched: false, panel: "mfd" }, steamCrop: true,
      people: [P("paid1", M1, "smile", 0.4, { heading: PI, hw: [pt] })],
      subjects: [["the M.F.D. letters", pn, 0.3], ["a paid fireman", head(M1), 0.25]] }; },
  // It lasted five years. In 1870,: a new side: low and nearly head-on to the team, the horses' heads toward us, the engine behind
  // them, a paid man at the near horse's bridle; the driver low enough that the stamps clear his helmet
  // (fdny review 5: the crew small, the caption across them, half the frame empty street) closer, three-quarter on the rig and
  // its crew: a paid man at the near horse's head, another by the front wheel (the box empty, so no head runs into the stamps),
  // the boots and wheels low
  // in the frame, every head under the stamps; on "In 1870," a whip to a low close on the first man at the horses' heads
  five: (s, f) => { const ep = Ol(0.4, 4.2), bit = add(ep, 4.85, 1.05, -0.62), M1 = Ol(4.75, 3.05), M2 = Ol(2.3, 2.95);
    const people = [P("paid1", M1, "smile", -0.3, { heading: PI * 0.6, hw: [add(bit, 0, 0, -0.08)] }), P("paid2", M2, "smile", 0.3, { heading: PI })] as Person3[];
    // (fdny recheck 6, note: bare pavement in the bottom fifth) aimed about 3 % higher in the frame's terms, so the boots sit lower
    if (f < FIVE2) { const cam = move({ pos: O3(7.4, 1.3, -1.3), look: O3(3.2, 1.65, 3.4), fov: 50 }, { pos: O3(7.15, 1.28, -1.15), look: O3(3.1, 1.62, 3.4), fov: 50 }, f, s.a, FIVE2);
      return { light: "old", dof: 0.03, focus: head(M1), cam, shadowR: 40, steam: { p: ep, yaw: 0, hitched: true, panel: "mfd" }, steamCrop: true, people,
        subjects: [["a paid fireman", head(M1), 0.25], ["the other paid fireman", head(M2), 0.25]] }; }
    const cam = orbit({ a: FIVE2, b: s.b }, f, Ol(4.6, 3.1), 3.9, 30, 44, 0.95, 1.05, 50, 1.22);
    return { light: "old", dof: 0.03, focus: head(M1), cam, shadowR: 40, steam: { p: ep, yaw: 0, hitched: true, panel: "mfd" }, steamCrop: true, people: [people[0]],
      subjects: [["a paid fireman", head(M1), 0.25]] }; },
  // that same Boss Tweed, by then the boss of Tammany Hall,: the club, years on: Tweed, big and stout in a black frock coat, stands
  // alone in front, centred under his name pill; behind him two Tammany men stand at the table, their hands on its top among
  // the mugs and cards, turned to him (fdny review 4: they sat on nothing, so now they stand)
  boss: (s, f) => { const Bs = Rm(0.0, 0, 0.4), T1 = Rm(TABLE.x + 0.75, 0, TABLE.z + 0.72), T2 = Rm(TABLE.x - 0.75, 0, TABLE.z + 0.72);
    // (fdny review 5: a 2.5 s hold) two pictures: Tweed alone in front of the bar, the camera swinging round him; on "by then the
    // boss of Tammany Hall" a whip to him in front of the Tammany men at their table, the camera pushing in
    if (f < BOSS2) { const cam = orbit({ a: s.a, b: BOSS2 }, f, Rm(0.0, 0, 0.4), 3.9, -42, -30, 1.45, 1.35, 50, 1.5);
      return { light: "club", dof: 0.06, focus: head(Bs), cam, noTable: true, people: [P("boss", Bs, "sly", 0.3, { heading: PI, s: 1.1 })], subjects: [["Tweed", head(Bs, 1.65), 0.25]] }; }
    const cam = move({ pos: Rm(0.1, 1.5, -3.7), look: Rm(-0.05, 1.42, 0.6), fov: 50 }, { pos: Rm(0.0, 1.45, -3.2), look: Rm(-0.05, 1.42, 0.6), fov: 50 }, f, BOSS2, s.b);
    return { light: "club", dof: 0.08, focus: head(Bs), cam, crop: ["the table"],
      people: [P("boss", Bs, "sly", 0, { heading: PI, s: 1.1 }), P("tam1", T1, "smile", -0.6, { heading: PI }), P("tam2", T2, "smile", 0.6, { heading: PI })],
      subjects: [["Tweed", head(Bs, 1.65), 0.25]] }; },
  // ...pushed a new city charter through the state legislature.: in the chamber, Tweed holds the CITY CHARTER 1870 up at his
  // chest in both hands, the lettering to us, while the 1870 lawmaker (his own face: brown hair, moustache, green suit, not the
  // 1798 man) looks at it, worried; the camera close and swinging round them (fdny review 4: the charter lay flat, unreadable)
  charter: (s, f) => { const Bs = Rm(0.3, 0, DESK.z - 0.75), L3 = Rm(-0.22, 0, DESK.z - 0.35);
    // (fdny review 5: the charter covered his chin and beard; the sign sat in the top band) the charter at its real size, held at
    // his chest (its top under the beard's tip), no sign (the caption says where); the camera close and low over the rail
    const cs = (g: number) => orbit(s, g, Rm(0.02, 0.0, DESK.z - 0.65), 4.1, -16, 8, 1.45, 1.35, 46, 0.98), cam = cs(f);
    const H = held(cam, Bs, "charter", 0.9);
    return { light: "leg", dof: 0.06, focus: H.card.p, cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"], fg: [fgAt(cs(midOf(s.a, s.b)), "desk", 2.5, 0.95, 0.4, 1.3)],
      people: [P("boss", Bs, "sly", 0.2, { heading: PI, hw: H.hw, s: 1.08 }), P("law3", L3, "nervous", 0.6, { heading: PI * 1.1 })],
      subjects: [["Tweed", head(Bs, 1.62), 0.25], ["the charter", H.card.p, 0.1], ["the lawmaker", head(L3), 0.25]] }; },
  // It took the firemen back from the state, and gave them back their old name.: by the firehouse's brick front, the state's
  // commissioner (top hat) hands the order back to Tweed, two paid firemen at Tweed's side; on "and gave them" a whip to the near
  // fireman, who holds the old act up at his chest, the name big on it
  back: (s, f) => { const Cm = Ol(-4.75, OLD.z - 3.35), Bs = Ol(-5.45, OLD.z - 3.4), F1 = Ol(-6.15, OLD.z - 2.85), F2 = Ol(-6.48, OLD.z - 2.5);
    // (fdny review 4: the commissioner's arm was at the left edge and the four stood in a row) the commissioner and Tweed face
    // each other over the order, the two paid firemen a step behind Tweed; the camera swings round them
    // (fdny review 5: bare sidewalk under both pictures) closer and lower in both, a barrel and the company's buckets by the wall
    if (f < BACK2) { const cam = orbit({ a: s.a, b: BACK2 }, f, Ol(-5.6, OLD.z - 3.2), 4.4, 22, 8, 1.45, 1.35, 48, 1.32), S2 = swap(cam, Cm, Bs, "order", 1.2);
      return { light: "old", dof: 0.1, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
        people: [P("commish", Cm, "firm", -0.8, { heading: PI, hw: [S2.a] }), P("boss", Bs, "sly", 0.8, { heading: PI, hw: [S2.b], s: 1.06 }),
          P("paid1", F1, "beam", 0.5, { heading: PI }), P("paid2", F2, "smile", 0.5, { heading: PI })],
        subjects: [["the commissioner", head(Cm), 0.25], ["Tweed", head(Bs, 1.6), 0.25], ["a fireman", head(F1), 0.25], ["the order", S2.card.p, 0.05]] }; }
    // then the near fireman holds the old act up, the camera far enough back that the paper ends above the captions
    const cs = (g: number) => orbit({ a: BACK2, b: s.b }, g, Ol(-6.15, OLD.z - 2.85), 3.85, -12, 4, 1.3, 1.2, 48, 0.86), cam = cs(f), c0 = cs(midOf(BACK2, s.b)), H = held(cam, F1, "act", 0.92);
    return { light: "old", dof: 0.1, focus: H.card.p, cam, cards: [H.card], grips: H.grips, fg: [fgAt(c0, "barrel", 2.2, 0.75, 0.3), fgAt(c0, "buckets", 2.0, -0.7, -0.3)],
      people: [P("paid1", F1, "beam", 0.3, { heading: PI, hw: H.hw })],
      subjects: [["a fireman", head(F1), 0.25], ["the act", H.card.p, 0.1]] }; },
  // That year, MFD came off every engine,: the engine unhitched at the firehouse; a painter scrapes M.F.D. off its panel, stepping
  // along with his scraper (arm short), standing clear of the brass dome
  scrape: (s, f) => { const ep = Ol(0.4, 4.0), pn = panelAt(ep), k = smooth(clamp01((f - s.a - 6) / (s.b - s.a - 14))), tp = add(pn, 0.5 - 1.0 * k, -0.02, -0.03), Pt = Ol(tp[0] - BLK.OLD + 0.62, 2.8);
    // (fdny review 5: bare street under him, a creep) closer and lower, the camera tracking across with his scraper
    const cam: Cam = { pos: add(Pt, -0.75 + 0.5 * k, 1.3, -3.3), look: add(Pt, -0.55, 1.22, 0.6), fov: 56, roll: 0 };
    return { light: "old", dof: 0.1, focus: pn, cam, steam: { p: ep, yaw: 0, hitched: false, panel: "mfd-off", k }, steamCrop: true, tool: { kind: "scraper", p: add(tp, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
      people: [P("painter", Pt, "smile", -0.5, { heading: PI, hw: [add(tp, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pt), 0.25]] }; },
  // ...and four letters went on: FDNY.: from further left and lower, the painter brushes F.D.N.Y. on, letter by letter, standing on
  // the brush's right so every letter already painted stays clear of his head, his hand on the brush's handle (fdny recheck 1);
  // the caption is muted once all four are up
  paint: (s, f) => { const ep = Ol(0.4, 4.0), pn = panelAt(ep), te = snap(W(13, "fdny.")), k = clamp01((f - s.a - 4) / (te - s.a - 4)), tp = add(pn, 0.42 - 0.84 * Math.min(1, k) - 0.08 * smooth(clamp01((f - te) / 6)), 0.02, -0.03), Pt = Ol(tp[0] - BLK.OLD - 0.95, 2.75);
    // (fdny review 4: he stood inside the front wheel, and the camera only crept) he stands out in front, between the wheels, and
    // the camera swings round the panel, low
    // (fdny review 5: a 2.8 s hold over bare street) closer, swinging round him while he paints; on "FDNY." a whip to a low
    // front quarter on the finished letters, the painter stepped back to look at them, smiling
    // (fdny recheck 6: the F cut by the left edge, his brush on the rear wheel's hub) the whole panel in frame, the painter
    // between the wheels just past its Y end, his brush on the Y
    if (f >= PAINT2) { const ty = add(pn, -0.36, 0.02, -0.03), Pb = Ol(ty[0] - BLK.OLD - 0.6, 3.1), cs2 = (g: number) => orbit({ a: PAINT2, b: s.b }, g, O3(pn[0] - BLK.OLD - 0.45, 0, 2.9), 5.0, -22, -32, 0.95, 1.05, 50, 1.25), cam2 = cs2(f);
      return { light: "old", dof: 0.1, focus: pn, cam: cam2, fg: [fgAt(cs2(midOf(PAINT2, s.b)), "buckets", 2.3, 0.3, 0.3)], steam: { p: ep, yaw: 0, hitched: false, panel: "fdny", k: 1 }, steamCrop: true, tool: { kind: "brush", p: add(ty, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
        people: [P("painter", Pb, "beam", 0.6, { heading: PI, hw: [add(ty, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pb), 0.25]] }; }
    // (fdny recheck 6, note: the AND FOUR caption grazed his free hand) aimed a little higher, so the hand sits under the caption
    const cam = orbit(s, f, O3(pn[0] - BLK.OLD - 0.65, 0, 3.0), 4.3, -8, -24, 1.05, 1.15, 50, 1.42);
    return { light: "old", dof: 0.1, focus: pn, cam, steam: { p: ep, yaw: 0, hitched: false, panel: k >= 1 ? "fdny" : "fdny-on", k }, steamCrop: true, tool: { kind: "brush", p: add(tp, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
      people: [P("painter", Pt, "smile", -0.5, { heading: PI, hw: [add(tp, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pt), 0.25]] }; },
  // So the order isn't about who came first.: today again, low and three-quarter on the cab's door with its emblem; the chief
  // from the opening (the same man, fdny review 4) and the boy either side of it
  order: (s, f) => { const Ff = To(3.55, 6.0), By = To(2.35, 5.85);
    // (fdny review 5: bare street under them) closer, the camera crossing in front of them, a hydrant at the kerb in the corner
    const cam = move({ pos: T3(3.35, 1.05, 2.3), look: T3(3.0, 1.38, FH.truckZ - 1.25), fov: 58 }, { pos: T3(2.6, 1.05, 2.6), look: T3(2.9, 1.38, FH.truckZ - 1.25), fov: 58 }, f, s.a, s.b);
    return { light: "today", dof: 0.05, focus: EMB, cam, truck: TRK, truckCrop: true, fg: [fgAt(move({ pos: T3(3.35, 1.05, 2.3), look: T3(3.0, 1.38, FH.truckZ - 1.25), fov: 58 }, { pos: T3(2.6, 1.05, 2.6), look: T3(2.9, 1.38, FH.truckZ - 1.25), fov: 58 }, midOf(s.a, s.b), s.a, s.b), "hydrant", 1.9, -0.45, 0.3)],
      people: [P("senior", Ff, "smile", -0.5, { heading: PI }), P("boy", By, "smile", 0.5, { heading: PI })],
      subjects: [["the firefighter", head(Ff), 0.25], ["the boy", head(By, 1.0), 0.2], ["the emblem", EMB, 0.2]] }; },
  // It's the department's old legal name from 1798,: (fdny review 5: the 1798 lawmaker front-on again, a third time) a new
  // place: today's firehouse, the 1798 act framed on the stone pier between its two bays; the chief from the opening points
  // up at it for the boy; on "from 1798," a whip to a low angle up at the framed act over the boy's shoulder line, the 1798
  // stamp landing over the brick above it
  legal: (s, f) => { const Ff = To(0.82, FH.z - 0.95), By = To(-0.12, FH.z - 1.2), ap = T3(0, 1.62, FH.z - 0.29), card: Card = { kind: "act", p: ap, spin: 0, s: 1, wall: true, frame: true };
    const pt = T3(0.3, 1.5, FH.z - 0.33);
    if (f < LEGAL2) { const cs = (g: number) => move({ pos: T3(0.75, 1.3, FH.z - 5.4), look: T3(0.15, 0.85, FH.z), fov: 50 }, { pos: T3(-0.1, 1.3, FH.z - 5.0), look: T3(0.1, 0.85, FH.z), fov: 50 }, g, s.a, LEGAL2), cam = cs(f);
      return { light: "today", dof: 0.05, focus: ap, cam, cards: [card], fg: [fgAt(cs(midOf(s.a, LEGAL2)), "hydrant", 2.0, 0.5, 0.3)],
        people: [P("senior", Ff, "smile", -0.6, { heading: PI, hw: [pt] }), P("boy", By, "beam", 0.5, { heading: PI })],
        subjects: [["the act", ap, 0.1], ["the chief", head(Ff), 0.25], ["the boy", head(By, 1.0), 0.2]] }; }
    const cam = orbit({ a: LEGAL2, b: s.b }, f, T3(-0.25, 0, FH.z - 0.75), 3.9, -14, -10.5, 0.75, 0.8, 50, 1.3);
    return { light: "today", dof: 0.05, focus: ap, cam, cards: [card],
      people: [P("boy", add(By, -0.04, 0, -0.8), "beam", 0.9, { heading: PI })],
      subjects: [["the act", ap, 0.1], ["the boy", head(By, 1.0), 0.2]] }; },
  // ...back in use thanks to a charter pushed by an old fireman.: (fdny review 5: one look for Tweed) Tweed as the boss (black
  // frock coat, bare head, the same face and beard) at his old firehouse, the charter at its real size at his chest, under his
  // beard; on "by an old fireman" a whip to him holding his old Engine 6 helmet up in both hands, smiling at it
  oldfire: (s, f) => { const Bs = Ol(-2.9, OLD.z - 2.9);
    if (f < OLD2) { const cs = (g: number) => orbit({ a: s.a, b: OLD2 }, g, O3(-2.9, 0, OLD.z - 2.9), 4.1, 14, -2, 1.45, 1.35, 46, 1.0), cam = cs(f), c0 = cs(midOf(s.a, OLD2));
      const H = held(cam, Bs, "charter", 0.9);
      return { light: "old", dof: 0.05, focus: H.card.p, cam, cards: [H.card], grips: H.grips, fg: [fgAt(c0, "buckets", 2.6, -0.75, 0.3), fgAt(c0, "hydrantOld", 2.3, 0.85)],
        people: [P("boss", Bs, "sly", 0, { heading: PI, hw: H.hw, s: 1.08 })],
        subjects: [["Tweed", head(Bs, 1.6), 0.25], ["the charter", H.card.p, 0.05]] }; }
    const cam = orbit({ a: OLD2, b: s.b }, f, O3(-3.1, 0, OLD.z - 2.9), 2.6, -18, -6, 1.3, 1.35, 46, 1.48), r = camRight(cam);
    const hp = add(Bs, r[0] * 0.52 + (cam.pos[0] - Bs[0]) * 0.06, 1.42, r[2] * 0.52 + (cam.pos[2] - Bs[2]) * 0.06), hw: V3[] = [add(hp, -r[0] * 0.13, -0.05, -r[2] * 0.13)];
    return { light: "old", dof: 0.05, focus: hp, cam, closeup: true, helmet: { p: hp, yaw: Math.atan2(Bs[0] - cam.pos[0], Bs[2] - cam.pos[2]) }, grips: hw,
      people: [P("boss", Bs, "beam", -0.6, { heading: PI, hw, s: 1.08 })],
      subjects: [["Tweed", head(Bs, 1.6), 0.25], ["the helmet", (() => { const d = [cam.pos[0] - hp[0], cam.pos[1] - hp[1], cam.pos[2] - hp[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; return add(hp, d[0] / l * 0.3, 0.1 + d[1] / l * 0.3, d[2] / l * 0.3); })(), 0.05]] }; },
  // Did you think the fire department came first?: today's engine further off, FDNY whole on its side; the firefighter right of
  // centre in front of it, friendly; the engine parked right of the bays, so the open apron on the left is where the mascot stands (his feet on the ground)
  end: (s, f) => { const Ff = To(-1.25, -8.6), tk = { p: To(FH.truckX + 1.42, FH.truckZ), yaw: 0 }, fd = T3(FH.truckX + 1.42 - 1.15, 2.38, FH.truckZ - 1.27);
    // the engine whole with FDNY on its side, the apron on the left under the mascot's feet; the firefighter brought right up
    // to us, whole, left of centre in front of the engine's middle (clear of FDNY and the cab), so the street under the engine
    // is his, not bare asphalt (fdny recheck 2)
    const cam = move({ pos: T3(-0.9, 1.4, -13.5), look: T3(-0.9, 1.2, FH.truckZ), fov: 50 }, { pos: T3(-0.9, 1.4, -13.2), look: T3(-0.9, 1.2, FH.truckZ), fov: 50 }, f, s.a, s.b);
    return { light: "today", dof: 0.04, focus: head(Ff), cam, truck: tk, truckCrop: true, people: [P("ff", Ff, "smile", 0.3, { heading: PI * 0.95 })],
      subjects: [["the firefighter", head(Ff), 0.25], ["FDNY", fd, 0.4], ["FDNY-bottom", add(fd, 0, -0.3, 0), 0.1]] }; },
};

void truckBox; void AM;
/** every shot is hand-held: a slow sway on top of its move */
/** framing trims from the local framing check (scripts/qa.mjs): dx slides the camera sideways (metres, + = to its right, so
 *  the picture moves left, out of the Like / Share column), dy moves only its aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  // fix 5: the local framing check (people clear of the Like / Share column and whole in frame)
  petition: { dx: 0.1, z: 1.12 }, worded: { dx: 0.1, z: 1.06 }, race: { dx: 0.15, z: 1.12 }, state: { dx: 0.2, z: 1.15, dy: 0.1 }, state2: { z: 1.06 },
  five: { dx: 0.05, z: 1.12 }, back: { dx: 0.1, z: 1.12 }, paint: { dx: 0.2 }, order: { dx: 0.2, z: 1.12 }, town: { dx: 0.1 },

};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, likeOk: [...(st.likeOk ?? []), "the clerk's desk", "the table"], focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and inside the opening, the race, Tweed's shot and the hand-back at their new pictures */
const WHIP = new Set(["nyfd", "older", "wardens", "letters", "petition", "race", "state", "scrape", "order"]);
/** the new pictures inside a shot (each a whip on a caption group's start) */
export const innerCuts = (g: string): number[] => ({ hook: [HOOK2], race: [BRAWL], back: [BACK2], tweed: [TW2], outin: [OUT2], lawmakers: [LAW2], older: [HALF], mfd: [MFD2], five: [FIVE2], boss: [BOSS2], paint: [PAINT2], legal: [LEGAL2], oldfire: [OLD2] } as Record<string, number[]>)[g] ?? [];
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; /** the tail's length (px), so its tip reaches the head */ tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "nyfd", kind: "stamp", text: "NYFD", strike: true, f0: S("nyfd"), f1: B("nyfd"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "1648", kind: "stamp", text: "1648", f0: S("wardens"), f1: snap(W(2, "peter")), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "stuy", kind: "pill", text: "PETER STUYVESANT", f0: snap(W(2, "peter")), f1: B("wardens"), y: 21, size: 70, tail: true, tailPx: 60 },
  { key: "1664", kind: "stamp", text: "UNTIL 1664", f0: snap(W(3, "new")), f1: B("york"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "1798", kind: "stamp", text: "1798", f0: S("petition"), f1: B("petition"), y: 7.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "tweed", kind: "pill", text: "BOSS TWEED", sub: "foreman", f0: S("tweed"), f1: snap(W(8, "of")), y: 21, size: 80, tail: true, tailPx: 60 },
  { key: "1865", kind: "stamp", text: "1865", f0: S("state"), f1: B("state"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "5y", kind: "stamp", text: "5 YEARS", f0: S("five"), f1: snap(W(11, "in")), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "1870", kind: "stamp", text: "1870", f0: snap(W(11, "in")), f1: B("five"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "boss", kind: "pill", text: "BOSS TWEED", sub: "boss of tammany hall", f0: S("boss"), f1: B("boss"), y: 21, size: 80, tail: true, tailPx: 60 },
  { key: "1798b", kind: "stamp", text: "1798", f0: LEGAL2, f1: B("legal"), x: 67, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions (whole caption groups): FDNY on the
 *  engine, the town's name boards, the act's name, the clubroom's sign, the company's board, the F.D.N.Y. panel (the M.F.D. plate
 *  and the charter are too small to read on a phone, so their captions stay: fdny review 1) */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends: the captions drop a word by its rounded start frame, a group starts at its word's rounded-up
 *  frame, so a word starting in the frame's first half slipped past the mute ("THE" left alone over the act, fdny recheck 2) */
const muteGroups = (w0: number, w1: number): [number, number] => [grp(w0) - 1, grpEnd(w1) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups(W(0, "says"), W(0, "says")),
  muteGroups(W(0, "not"), W(0, "nyfd,")),
  muteGroups(Wc(2, "new"), Wc(2, "new")),
  muteGroups(W(3, "new"), W(3, "1664.")),
  muteGroups(W(10, "mfd"), W(10, "mfd")),
  [S("name") - 1, B("name") - 1],
  muteGroups(W(13, "fdny."), W(13, "fdny.")),
];
/** the half-true card over the old fireman (frames): one half ticked, one crossed (drawn in Fdny.tsx; no words) */
export const HALF_CARD = (): [number, number] => [snap(A(1)), B("older")];
