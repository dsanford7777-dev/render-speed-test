// FDNY, not NYFD: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras
// mostly sit on the -z side looking toward +z (world +x is screen LEFT). The brawl is shoving and a raised fist, nobody hurt.
import type { Expr } from "../bridge/toon";
import type { PanelState } from "./cpaint";
import { V3, FPS, St, Rm, BLK, FH, AM, OLD, OLDSIGN, PANEL, ROOM, DESK, TABLE } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the opening: six pictures in 7.9 s (fdny contact review 1): today's engine close on FDNY (frame 0); the old fireman telling a
  // boy the legend under the letters; a firefighter facing us on "not NYFD" (NYFD struck through); the whole engine at its
  // firehouse; New Amsterdam in 1648 ("older than New York City"); the old fireman close under a half-true card
  ["hook", 0],
  ["legend", W(0, "says")],
  ["nyfd", W(0, "not")],
  ["whole", W(0, "because")],
  ["older", W(0, "older")],
  ["half", A(1)],
  // 1648: Stuyvesant hands a warden his commission in New Amsterdam's lane
  ["wardens", A(2)],
  ["town", Wc(2, "dutch")],
  ["york", A(3)],
  ["letters", A(4)],
  ["petition", A(5)],
  ["lawmakers", Wc(5, "the", 2)],
  ["name", A(6)],
  ["first", A(7)],
  ["worded", Wc(7, "that's")],
  ["race", A(8)],
  ["brawl", W(8, "brawled")],
  ["club", Wc(8, "and")],
  ["tweed", Wc(8, "boss")],
  ["six", Wc(8, "of")],
  ["state", A(9)],
  ["outin", Wc(9, "volunteers")],
  ["mfd", A(10)],
  ["metro", Wc(10, "the")],
  ["five", A(11)],
  ["boss", Wc(11, "that")],
  ["charter", Wc(11, "pushed")],
  ["back", A(12)],
  ["oldname", Wc(12, "and")],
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
const GROUP_STARTS = (() => { const out: number[] = []; let cur: { w: string; s: number; seg: number }[] = [];
  const flush = () => { if (cur.length) out.push(Math.ceil(cur[0].s * FPS)); cur = []; };
  for (const w of words()) { const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush(); cur.push(w); if (/[.,?!:]$|\.\.\.$/.test(w.w)) flush(); }
  flush(); return out; })();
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
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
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
/** street-local points in each block */
const To = (x: number, z: number): V3 => St(BLK.TODAY + x, 0, z), T3 = (x: number, y: number, z: number): V3 => St(BLK.TODAY + x, y, z);
const Am = (x: number, z: number): V3 => St(BLK.AMST + x, 0, z), A3 = (x: number, y: number, z: number): V3 => St(BLK.AMST + x, y, z);
const Ol = (x: number, z: number): V3 => St(BLK.OLD + x, 0, z), O3 = (x: number, y: number, z: number): V3 => St(BLK.OLD + x, y, z);
/** the hand on a thing between two people: one point, both their hands on it */
const between = (a: V3, b: V3, y: number, c: Cam, toCam = 0.15): V3 => { const m = L3(a, b, 0.5), tx = c.pos[0] - m[0], tz = c.pos[2] - m[2], l = Math.hypot(tx, tz) || 1; return add(m, (tx / l) * toCam, y, (tz / l) * toCam); };
const ROOMSIGN = (text: string, sub: string | undefined, x: number, y: number, w: number) => ({ text, sub, p: Rm(x, y, ROOM.z1 - 0.06), w });
const LEGSIGN = ROOMSIGN("STATE LEGISLATURE", undefined, 0, 2.75, 2.2), LEGSIGN_HI = ROOMSIGN("STATE LEGISLATURE", undefined, 0, 3.3, 2.2);
const CLUBSIGN = { ...ROOMSIGN("TAMMANY HALL", undefined, 0.1, 2.9, 1.9), bg: "#2a1e14", fg: "#e8c860" };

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
const AMWALK = (u: number) => Am(-4.0 + 1.4 * u, 0.6);
const FIRST2 = snap(Wc(7, "city"));
/** the charter's insert starts on "city charter" (a whip inside the shot) */
const CHARTER_IN = snap(Wc(11, "city"));

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Firehouse legend: today's engine three-quarter on from the front, FDNY in gold big across its side, the cab and its emblem
  // nearest (frame 0: the subject big); a slow push
  hook: (s, f) => { const cam = move({ pos: T3(3.2, 1.35, 1.0), look: T3(-1.0, 2.15, FH.truckZ - 1.25), fov: 52 }, { pos: T3(2.8, 1.4, 1.6), look: T3(-1.05, 2.15, FH.truckZ - 1.25), fov: 52 }, f, s.a, s.b);
    return { light: "today", dof: 0.05, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, subjects: [["FDNY", FDNY_AT, 0.4]] }; },
  // says it's FDNY,: the old fireman telling the boy the legend in front of the engine, the letters over their heads
  legend: (s, f) => { const Sn = To(-0.55, 5.5), By = To(-1.55, 5.3);
    const cam = slide(s, f, T3(-1.1, 1.75, -1.6), T3(-1.1, 1.75, FH.truckZ), 0.3, 52);
    return { light: "today", dof: 0.08, focus: head(Sn), cam, truck: TRK, truckCrop: true, people: [P("senior", Sn, "smile", -0.5, { heading: PI }), P("boy", By, "grin", 0.5, { heading: PI, headTilt: -0.1 })],
      subjects: [["the old fireman", head(Sn), 0.25], ["the boy", head(By, 1.0), 0.2], ["FDNY", FDNY_AT, 0.4]] }; },
  // not NYFD,: a firefighter by the cab turns to us, three-quarter front, his full helmet with its shield face-on (NYFD struck
  // through at the top: the caption is muted)
  nyfd: (s, f) => { const Ff = To(2.05, 6.0);
    const cam = move({ pos: T3(1.75, 1.6, 2.0), look: T3(2.05, 1.5, 6.0), fov: 46 }, { pos: T3(1.8, 1.6, 2.3), look: T3(2.05, 1.5, 6.0), fov: 46 }, f, s.a, s.b);
    return { light: "today", dof: 0.15, focus: head(Ff), cam, truck: TRK, truckCrop: true, people: [P("ff", Ff, "smile", 0.25, { heading: PI * 0.92 })],
      subjects: [["the firefighter", head(Ff), 0.25]] }; },
  // because the fire department is: the whole engine at its firehouse, three-quarter on from the front: the cab, the ladder,
  // every wheel (seen whole once: fdny contact review 3)
  whole: (s, f) => { const Sn = To(3.4, 5.0), By = To(2.7, 4.8);
    const cam = move({ pos: T3(10.5, 2.6, -8.5), look: T3(0.6, 2.0, FH.truckZ), fov: 50 }, { pos: T3(10.0, 2.6, -8.2), look: T3(0.6, 2.0, FH.truckZ), fov: 50 }, f, s.a, s.b);
    void Sn; void By;
    return { light: "today", dof: 0.02, focus: add(TRK.p, 0, 1.5, 0), cam, truck: TRK,
      subjects: [["the engine", add(TRK.p, 0, 1.8, -1.2), 0.8]] }; },
  // older than New York City.: New Amsterdam, 1648, from above the lane: the gabled houses, the windmill over the fields, a warden
  // walking down the lane with his bucket
  older: (s, f) => { const u = u01(s, f), Wk = AMWALK(u), hand = add(Wk, 0, 1.0, -0.3);
    const cam = move({ pos: A3(-8.4, 1.8, -5.6), look: A3(2.0, 0.2, 9.0), fov: 54 }, { pos: A3(-8.0, 1.8, -5.2), look: A3(2.0, 0.2, 9.0), fov: 54 }, f, s.a, s.b);
    return { light: "dutch", dof: 0.02, focus: head(Wk), cam, board: "old", buckets: [hand],
      people: [P("warden2", Wk, "smile", 0, { side: { phase: (f * 0.035) % 1, mirror: false, stride: 0.6, carry: hand } })],
      subjects: [["a warden", head(Wk), 0.25]] }; },
  // Half of that is true.: the old fireman close, sure of himself; over him a card split in two, one half ticked, one crossed
  half: (s, f) => { const Sn = To(0.9, 5.4);
    const cam = move({ pos: T3(0.75, 1.4, 2.6), look: T3(0.85, 1.45, 5.4), fov: 46 }, { pos: T3(0.65, 1.4, 2.85), look: T3(0.8, 1.45, 5.4), fov: 46 }, f, s.a, s.b);
    return { light: "today", dof: 0.2, focus: head(Sn), cam, truck: TRK, truckCrop: true, people: [P("senior", Sn, "smile", 0, { heading: PI, low: true })], subjects: [["the old fireman", head(Sn), 0.25]] }; },
  // In 1648, Peter Stuyvesant named fire wardens: New Amsterdam's lane; Stuyvesant (broad hat, falling collar, sash, his
  // wooden leg) hands a warden his commission (both their hands on it, 1.1 m apart); a second warden behind with a bucket
  wardens: (s, f) => { const Sv = Am(0.75, 1.5), W1 = Am(-0.35, 1.5), W2 = Am(-1.55, 3.0);
    const cam = move({ pos: A3(0.25, 1.55, -3.6), look: A3(0.0, 1.15, 2.4), fov: 52 }, { pos: A3(0.2, 1.55, -3.3), look: A3(0.0, 1.15, 2.4), fov: 52 }, f, s.a, s.b);
    const S2 = swap(cam, Sv, W1, "order", 1.12), b2 = add(W2, -0.36, 0.92, -0.12);
    return { light: "dutch", dof: 0.1, focus: head(Sv), cam, board: "old", buckets: [b2], cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("stuyvesant", Sv, "smile", -0.4, { heading: PI, hw: [S2.a] }), P("warden1", W1, "smile", 0.4, { heading: PI, hw: [S2.b] }), P("warden2", W2, "set", 0.3, { heading: PI, hw: [b2] })],
      subjects: [["Stuyvesant", head(Sv), 0.25], ["a warden", head(W1), 0.25], ["the commission", S2.card.p, 0.05]] }; },
  // ...for a Dutch town called New Amsterdam.: pulled back along the lane: the town's name board on its post, step-gabled houses
  // behind, the windmill; a warden passes on the open side of the post in full view
  town: (s, f) => { const u = u01(s, f), Wk = Am(-1.0 - 0.6 * u, 5.0), bd: V3 = A3(AM.postX, AM.boardY, AM.postZ - 0.1), hand = add(Wk, 0, 1.0, -0.3);
    const cam = move({ pos: A3(-1.7, 1.75, -3.4), look: A3(-2.6, 1.75, 5.0), fov: 54 }, { pos: A3(-1.85, 1.72, -3.0), look: A3(-2.7, 1.75, 5.0), fov: 54 }, f, s.a, s.b);
    return { light: "dutch", dof: 0.03, focus: bd, cam, board: "old", buckets: [hand],
      people: [P("warden2", Wk, "smile", 0, { side: { phase: (f * 0.035) % 1, mirror: true, stride: 0.6, carry: hand } })],
      subjects: [["the name board", bd, 0.2], ["a warden", head(Wk), 0.25]], wholes: [["the name board", A3(AM.postX - 0.65, AM.boardY - 0.2, AM.postZ - 0.15), A3(AM.postX + 0.65, AM.boardY + 0.2, AM.postZ - 0.05)]] }; },
  // It wasn't called New York until 1664.: the new board up on the post, the old one lying in the grass face up; an Englishman in a
  // broad hat stands right of the post, his hand on it
  york: (s, f) => { const Sg = Am(AM.postX - 1.02, AM.postZ - 0.15), bd: V3 = A3(AM.postX, AM.boardY, AM.postZ - 0.1);
    const cam = slide(s, f, A3(AM.postX - 0.15, 1.2, AM.postZ - 5.2), A3(AM.postX - 0.15, 1.0, AM.postZ), 0.15, 50);
    return { light: "dutch", dof: 0.1, focus: bd, cam, board: "new", boardDown: A3(AM.postX - 0.3, 0.03, AM.postZ - 1.5),
      people: [P("english", Sg, "smile", 0.5, { heading: PI, hw: [A3(AM.postX - 0.6, 1.25, AM.postZ - 0.14)] })],
      subjects: [["the NEW YORK board", bd, 0.2], ["the Englishman", head(Sg), 0.25]],
      wholes: [["the name board", A3(AM.postX - 0.65, AM.boardY - 0.2, AM.postZ - 0.15), A3(AM.postX + 0.65, AM.boardY + 0.2, AM.postZ - 0.05)], ["the old board", A3(AM.postX - 0.95, 0, AM.postZ - 1.75), A3(AM.postX + 0.35, 0.06, AM.postZ - 1.25)]] }; },
  // But the letters come from somewhere else.: back to today, low by the engine's rear: the camera pushes along its side onto the
  // gold letters (a new angle: fdny contact review 3)
  letters: (s, f) => { const cam = move({ pos: T3(-7.8, 0.9, 3.6), look: T3(-0.4, 2.3, FH.truckZ - 1.25), fov: 48 }, { pos: T3(-5.6, 1.15, 4.6), look: T3(-0.9, 2.35, FH.truckZ - 1.25), fov: 48 }, f, s.a, s.b);
    return { light: "today", dof: 0.04, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, subjects: [["FDNY", FDNY_AT, 0.6]] }; },
  // In 1798, the city's volunteer firemen asked: the state legislature's chamber (its sign behind); the moustached volunteer holds
  // their petition up at his chest, the other points at it; a lawmaker waits behind the desk
  petition: (s, f) => { const V1 = Rm(0.15, 0, DESK.z - 1.1), V2 = Rm(-0.85, 0, DESK.z - 1.2), L1 = Rm(0.75, 0, DESK.z + 0.5);
    const cam = slide(s, f, Rm(0.0, 1.9, DESK.z - 5.6), Rm(0.0, 1.05, DESK.z), 0.2, 50);
    const H = beside(cam, V1, "petition", 1, 1.42, 0.36), r = camRight(cam), pt = add(H.card.p, r[0] * 0.13, 0.0, r[2] * 0.13 - 0.02);
    return { light: "leg", dof: 0.1, focus: head(V1), cam, roomSign: LEGSIGN_HI, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      people: [P("vol1", V1, "smile", 0, { heading: PI, hw: H.hw }), P("vol2", V2, "smile", -0.4, { heading: PI, hw: [pt] }), P("law1", L1, "smile", 0.3, { heading: PI, low: true })],
      subjects: [["a volunteer", head(V1), 0.25], ["the petition", H.card.p, 0.05]] }; },
  // ...the state to make them one corporation, and lawmakers named it:: from the side of the desk: the volunteer hands the petition
  // across it to the lawmaker, both their hands on it, high in the frame
  lawmakers: (s, f) => { const V1 = Rm(0.55, 0, DESK.z - 0.85), L1 = Rm(-0.45, 0, DESK.z + 0.45), L2 = Rm(-1.35, 0, DESK.z + 0.6);
    const cam = slide(s, f, Rm(0.75, 1.5, DESK.z - 4.6), Rm(-0.1, 1.35, DESK.z), 0.25, 52);
    const S2 = swap(cam, V1, L1, "petition", 1.2);
    return { light: "leg", dof: 0.1, focus: S2.card.p, cam, roomSign: LEGSIGN, cards: [S2.card], grips: [S2.a, S2.b], crop: ["the clerk's desk"],
      people: [P("vol1", V1, "smile", -0.4, { heading: PI * 0.85, hw: [S2.a] }), P("law1", L1, "smile", 0.4, { heading: PI, hw: [S2.b], low: true }), P("law2", L2, "smile", 0.4, { heading: PI, low: true })],
      subjects: [["the volunteer", head(V1), 0.25], ["the lawmaker", head(L1), 0.25], ["the petition", S2.card.p, 0.05]] }; },
  // The Fire Department of the City of New York.: in front of the desk the lawmaker holds up the act beside him, the name in big
  // type; seen from above the desk's height, so its top shows with the inkwell and the papers lying on it
  name: (s, f) => { const L1 = Rm(0.3, 0, DESK.z - 0.85);
    const cam = move({ pos: Rm(0.15, 1.95, DESK.z - 4.4), look: Rm(0.1, 1.2, DESK.z - 0.6), fov: 46 }, { pos: Rm(0.12, 1.95, DESK.z - 4.1), look: Rm(0.1, 1.2, DESK.z - 0.6), fov: 46 }, f, s.a, s.b);
    const H = beside(cam, L1, "act", 1, 1.3, 0.38);
    return { light: "leg", dof: 0.1, focus: H.card.p, cam, roomSign: LEGSIGN, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      people: [P("law1", L1, "smile", 0.3, { heading: PI, hw: H.hw, low: true })], subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // Fire department first. City second.: closer on the act, held up beside the lawmaker's head: on "first" the words FIRE
  // DEPARTMENT are marked; on "second" CITY is marked too (in another colour), the paper well above the captions
  first: (s, f) => { const L1 = Rm(-0.2, 0, DESK.z - 0.85);
    const cam = slide(s, f, Rm(-0.45, 1.55, DESK.z - 3.3), Rm(0.02, 1.08, DESK.z - 0.85), 0.08, 44);
    const H = beside(cam, L1, f >= FIRST2 ? "act2" : "act1", -1, 1.32, 0.4);
    return { light: "leg", dof: 0.15, focus: H.card.p, cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      people: [P("law1", L1, "smile", -0.3, { heading: PI, hw: H.hw })], subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // That's just how the law worded it.: wider: the lawmaker holds the act up in both hands, the two volunteers grinning beside him
  worded: (s, f) => { const L1 = Rm(0.25, 0, DESK.z - 0.8), V1 = Rm(-0.8, 0, DESK.z - 0.95), V2 = Rm(0.95, 0, DESK.z - 1.0);
    const cam = slide(s, f, Rm(0.6, 1.7, DESK.z - 6.0), Rm(0.08, 1.3, DESK.z - 0.8), 0.25, 50);
    const H = beside(cam, L1, "act", 1, 1.3, 0.4);
    return { light: "leg", dof: 0.06, focus: H.card.p, cam, roomSign: LEGSIGN, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      people: [P("law1", L1, "smile", 0, { heading: PI, hw: H.hw }), P("vol1", V1, "grin", 0.4, { heading: PI }), P("vol2", V2, "grin", -0.4, { heading: PI })],
      subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // The volunteer companies raced each other to fires,: from ahead, two hand-pumpers race side by side straight at us, each
  // company in front of its own engine hauling on its own drag rope (red: Engine 6; blue shirts: the rivals' green engine)
  race: (s, f) => { const u = u01(s, f), ph = (f * 0.06) % 1, x = -3.0 + 2.2 * u, p1 = Ol(x, 2.9), p2 = Ol(x - 0.5, 5.5);
    const team = (p: V3, a: string, b: string, e: Expr): { people: Person3[]; rope: V3[] } => {
      const front = add(p, 4.1, 0, -0.25), back = add(p, 3.2, 0, 0.25), hf = add(front, -0.05, 0.98, 0.32), hb = add(back, 0.0, 0.98, -0.28);
      return { people: [P(a, back, e, 0.2, { heading: PI / 2, march: ph, hw: [hb] }), P(b, front, e, -0.2, { heading: PI / 2, march: (ph + 0.5) % 1, hw: [hf] })], rope: [hb, hf] }; };
    const A1 = team(p1, "six2", "six1", "grin"), B1 = team(p2, "riv2", "riv1", "set");
    const cam: Cam = { pos: O3(x + 12.0, 2.6, 4.2), look: O3(x + 2.5, 0.75, 4.2), fov: 46, roll: 0 };
    return { light: "old", dof: 0.02, focus: head(A1.people[1].p), cam, shadowR: 30,
      pumpers: [{ p: p1, yaw: 0, rope: A1.rope }, { p: p2, yaw: 0, rope: B1.rope }],
      people: [...A1.people, ...B1.people],
      subjects: [["the red pumper", add(p1, 0.6, 1.2, 0), 0.6], ["a puller", head(A1.people[1].p), 0.25], ["a rival", head(B1.people[1].p), 0.25]] }; },
  // brawled in the street,: two men of the rival companies chest to chest, faces angry: the rival (blue) shoves Engine 6's man
  // with both hands on his chest, Engine 6's man draws his fist back to swing (nobody hurt; fdny recheck 1: no calm
  // hand-holding); the rival in profile, Engine 6 man facing us, both brows down, teeth clenched
  // (no onlookers: the raised arm crossed the one behind)
  brawl: (s, f) => { const S6 = Ol(0.31, 2.95), Rv = Ol(-0.31, 3.0);
    const cam = move({ pos: O3(-0.06, 1.5, -0.9), look: O3(-0.06, 1.35, 3.0), fov: 50 }, { pos: O3(-0.1, 1.5, -0.6), look: O3(-0.1, 1.35, 3.0), fov: 50 }, f, s.a, s.b);
    const jab = Math.sin(f * 0.5) * 0.03, shove1 = add(S6, -0.1, 1.22, 0.0), shove2 = add(S6, -0.08, 1.04, 0.0), fist = add(S6, 0.42, 1.98 + jab, -0.05), collar = add(Rv, 0.1, 1.24, -0.05);
    return { light: "old", dof: 0.08, focus: head(S6), cam, shadowR: 30,
      people: [P("six3b", S6, "angry", 1, { heading: PI, facing: 1, hw: [collar, fist] }), P("riv3", Rv, "angry", 0, { side: { phase: 0, mirror: false, stand: true, carry: shove1, carry2: shove2 } })],
      subjects: [["Engine 6's man", head(S6), 0.25], ["the rival", head(Rv), 0.25], ["the raised fist", fist, 0.05]] }; },
  // ...and doubled as clubhouses for Tammany Hall.: the company's engine parked in its clubroom (TAMMANY HALL on the wall), cards
  // and mugs on the table; in front a fireman shakes hands with a Tammany man (both hands in the grip, in full view)
  club: (s, f) => { const Fm = Rm(0.95, 0, 0.55), Tm = Rm(-0.15, 0, 0.55), S2 = Rm(1.15, 0, TABLE.z + 0.6), T2 = Rm(-0.75, 0, TABLE.z + 0.6);
    const cam = slide(s, f, Rm(0.45, 1.85, -4.6), Rm(0.4, 1.25, 2.4), 0.15, 56);
    const hs = between(Fm, Tm, 1.02, cam, 0.12);
    return { light: "club", dof: 0.06, focus: hs, cam, roomSign: CLUBSIGN, pumpers: [{ p: Rm(0.3, 0, 3.15), yaw: 0 }],
      people: [P("six1", Fm, "grin", -0.5, { heading: PI * 0.9, hw: [hs] }), P("tam1", Tm, "smile", 0.5, { heading: PI * 1.1, hw: [hs] }),
        P("six2", S2, "smile", -0.4, { heading: PI, low: true }), P("tam2", T2, "smile", 0.4, { heading: PI, low: true })],
      subjects: [["the fireman", head(Fm), 0.25], ["the Tammany man", head(Tm), 0.25], ["the handshake", hs, 0.05]] }; },
  // Boss Tweed himself got his start as foreman: Tweed alone, big and bearded, in Engine 6's red shirt, his speaking trumpet raised
  // (his name pill all through the shot)
  tweed: (s, f) => { const Tw = Ol(0.6, OLD.z - 4.2), tp = add(Tw, 0.36, 1.32, -0.25);
    const cam = move({ pos: O3(0.5, 1.6, OLD.z - 8.2), look: O3(0.55, 1.45, OLD.z - 4.2), fov: 48 }, { pos: O3(0.42, 1.6, OLD.z - 7.9), look: O3(0.5, 1.45, OLD.z - 4.2), fov: 48 }, f, s.a, s.b);
    return { light: "old", dof: 0.2, focus: head(Tw), cam, trumpet: { p: tp, dir: [0.3, 0.92, -0.15] },
      people: [P("tweed", Tw, "grin", 0, { heading: PI, hw: [tp], s: 1.08 })], subjects: [["Tweed", head(Tw, 1.62), 0.25], ["the trumpet", add(tp, 0, 0.3, 0), 0.06]] }; },
  // ...of Engine Company Six.: Tweed at his firehouse under its board, ENGINE COMPANY 6, whole (the caption's words: muted); one of
  // his men behind him in the doorway
  six: (s, f) => { const Tw = Ol(2.4, OLD.z - 3.0), M1 = Ol(1.2, OLD.z - 1.6), tp = add(Tw, 0.36, 1.32, -0.25);
    const cam = slide(s, f, O3(2.3, 1.75, OLD.z - 9.0), O3(2.3, 1.75, OLD.z), 0.3, 48);
    return { light: "old", dof: 0.03, focus: head(Tw), cam, shadowR: 30, oldSign: true, trumpet: { p: tp, dir: [0.3, 0.92, -0.15] },
      people: [P("tweed", Tw, "grin", 0, { heading: PI, hw: [tp], s: 1.08 }), P("six1", M1, "smile", 0.4, { heading: PI })],
      subjects: [["Tweed", head(Tw, 1.62), 0.25], ["the company's board", SIGN_AT, 0.3]], wholes: [SIGN_BOX] }; },
  // So in 1865, the state took them away from the city.: at the firehouse, a state commissioner in a top hat hands a volunteer the
  // order; the volunteer, worried (aimed high enough that the 1865 stamp clears the hat)
  state: (s, f) => { const Cm = Ol(-1.6, OLD.z - 3.6), Vl = Ol(-0.6, OLD.z - 3.5);
    const cam = slide(s, f, O3(-1.3, 1.6, OLD.z - 9.6), O3(-1.1, 1.38, OLD.z - 3.0), 0.25, 48);
    const S2 = swap(cam, Cm, Vl, "order", 1.12);
    return { light: "old", dof: 0.12, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("commish", Cm, "firm", -0.5, { heading: PI, hw: [S2.a] }), P("six2", Vl, "nervous", 0.5, { heading: PI, hw: [S2.b] })],
      subjects: [["the commissioner", head(Cm), 0.25], ["the volunteer", head(Vl), 0.25], ["the order", S2.card.p, 0.05]] }; },
  // Volunteers out, paid firemen in,: a volunteer in red walks off to the right along the firehouse front; two paid men in dark blue
  // walk in after him on the near side, well apart (nobody overlaps)
  outin: (s, f) => { const u = u01(s, f), ph = (f * 0.04) % 1;
    const V1 = Ol(-0.3 - 1.1 * u, OLD.z - 2.0), P1 = Ol(1.7 - 1.05 * u, OLD.z - 4.6), P2 = Ol(0.7 - 1.05 * u, OLD.z - 5.3);
    const cam = move({ pos: O3(0.2, 1.6, OLD.z - 12.0), look: O3(0.2, 1.05, OLD.z - 2.5), fov: 50 }, { pos: O3(0.0, 1.6, OLD.z - 11.8), look: O3(0.0, 1.05, OLD.z - 2.5), fov: 50 }, f, s.a, s.b);
    return { light: "old", dof: 0.05, focus: head(P1), cam, shadowR: 30,
      people: [P("six1", V1, "nervous", 0, { side: { phase: ph, mirror: true, stride: 0.7 } }),
        P("paid1", P1, "firm", 0, { side: { phase: (ph + 0.25) % 1, mirror: true, stride: 0.7 } }), P("paid2", P2, "smile", 0, { side: { phase: (ph + 0.75) % 1, mirror: true, stride: 0.7 } })],
      subjects: [["the volunteer", head(V1), 0.25], ["the paid men", head(P1), 0.25]] }; },
  // and new letters on every engine: MFD,: the steam engine and its two horses come up the street toward us, three-quarter on from
  // the front: the horses whole with their heads, the driver on his box, M.F.D. on its side
  mfd: (s, f) => { const u = u01(s, f), ep = Ol(-2.8 + 2.4 * smooth(u), 3.5), d = driverAt(ep), rh = reinHands(d), moving = u < 0.85;
    const cam = move({ pos: O3(9.2, 2.25, -7.2), look: O3(-0.1, 1.45, 3.5), fov: 50 }, { pos: O3(9.0, 2.2, -7.0), look: O3(1.4, 1.45, 3.5), fov: 50 }, f, s.a, s.b);
    return { light: "old", dof: 0.03, focus: panelAt(ep), cam, shadowR: 40, steam: { p: ep, yaw: 0, hitched: true, moving, phase: f * 0.05, panel: "mfd", reins: rh },
      people: [P("driver", d, "set", 0.3, { mode: "sit", seated: true, onBoard: true, heading: PI, hw: rh })],
      subjects: [["the M.F.D. letters", panelAt(ep), 0.3], ["the driver", head(d, 0.85), 0.25]] }; },
  // ...the Metropolitan Fire Department.: close on the lettered side, the engine standing unhitched (its horses led off: no horse
  // cut by the frame edge, fdny recheck 1): a paid man points up at M.F.D.
  metro: (s, f) => { const ep = Ol(-0.4, 3.5), pn = panelAt(ep), M1 = Ol(pn[0] - BLK.OLD + 1.0, 2.55);
    const cam = slide(s, f, O3(pn[0] - BLK.OLD + 0.3, 1.9, -1.0), O3(pn[0] - BLK.OLD + 0.3, 1.15, 3.5), 0.2, 52);
    const pt = add(pn, 0.48, 0.02, -0.06);
    return { light: "old", dof: 0.06, focus: pn, cam, steam: { p: ep, yaw: 0, hitched: false, panel: "mfd" }, steamCrop: true,
      people: [P("paid1", M1, "smile", 0.4, { heading: PI, hw: [pt] })],
      subjects: [["the M.F.D. letters", pn, 0.3], ["a paid fireman", head(M1), 0.25]] }; },
  // It lasted five years. In 1870,: high over the street from the front: the engine standing, both horses whole and at rest, the
  // driver on his box; a paid man holds the near horse's bridle, another stands by the wheel
  five: (s, f) => { const ep = Ol(0.4, 4.2), d = driverAt(ep), rh = reinHands(d), M1 = Ol(3.55, 3.05), M2 = Ol(1.6, 2.95), bit = add(ep, 4.85, 1.05, -0.62);
    const cam = move({ pos: O3(11.0, 4.6, -7.4), look: O3(2.8, 1.2, 4.0), fov: 52 }, { pos: O3(10.6, 4.5, -7.1), look: O3(2.9, 1.2, 4.0), fov: 52 }, f, s.a, s.b);
    return { light: "old", dof: 0.02, focus: add(ep, 1.5, 1.2, 0), cam, shadowR: 40, steam: { p: ep, yaw: 0, hitched: true, panel: "mfd", reins: rh },
      people: [P("paid1", M1, "smile", -0.3, { heading: PI * 0.8, hw: [add(bit, 0, 0, -0.08)] }), P("paid2", M2, "set", 0.3, { heading: PI }), P("driver", d, "smile", 0.2, { mode: "sit", seated: true, onBoard: true, heading: PI, hw: rh })],
      subjects: [["the steam engine", add(ep, 0, 1.6, 0), 0.8]] }; },
  // that same Boss Tweed, by then the boss of Tammany Hall,: the club, years on: Tweed, big and stout in a black frock coat, stands
  // at the head of the table behind a pile of papers; two Tammany men lean in to him from its ends (no wall sign: the pill says it)
  boss: (s, f) => { const Bs = Rm(TABLE.x + 0.15, 0, TABLE.z + 0.75), T1 = Rm(TABLE.x + 0.85, 0, TABLE.z + 0.5), T2 = Rm(TABLE.x - 0.55, 0, TABLE.z + 0.55);
    const cam = slide(s, f, Rm(0.3, 2.2, TABLE.z - 4.3), Rm(0.3, 1.25, TABLE.z + 0.5), 0.2, 52);
    return { light: "club", dof: 0.08, focus: head(Bs), cam, crop: ["the table"],
      people: [P("boss", Bs, "grin", 0, { heading: PI, low: true, s: 1.1 }), P("tam1", T1, "smile", -0.6, { heading: PI * 1.15, low: true, lean: -8 }), P("tam2", T2, "smile", 0.6, { heading: PI * 0.85, low: true, lean: 8 })],
      subjects: [["Tweed", head(Bs, 1.65), 0.25]] }; },
  // ...pushed a new city charter through the state legislature.: Tweed, at the end of the clerk's desk, slaps the charter down flat
  // in front of the worried lawmaker; on "city charter" a whip cut to an insert of the paper alone on the desk, CITY CHARTER 1870
  // at phone size, above the captions (paper at its real size: the camera moves in, fdny recheck 1)
  charter: (s, f) => { const Bs = Rm(1.2, 0, DESK.z - 0.05), L1 = Rm(0.45, 0, DESK.z + 0.6), cp = Rm(0.72, DESK.y + 0.056, DESK.z - 0.1);
    const k = smooth(clamp01((f - s.a) / 8)), hand = add(cp, 0.13, 0.012 + 0.25 * (1 - k), -0.16), card: Card = { kind: "charter", p: add(cp, 0, 0.25 * (1 - k), 0), spin: Math.PI, s: 1, flat: true };
    if (f >= CHARTER_IN) { const u = clamp01((f - CHARTER_IN) / Math.max(1, s.b - CHARTER_IN)), cam: Cam = { pos: add(cp, -0.015, 1.08 - 0.05 * u, -0.45), look: add(cp, -0.005, 0, -0.12), fov: 50, roll: 0 };
      return { light: "leg", dof: 0, focus: cp, cam, closeup: true, cards: [card], crop: ["the clerk's desk"], subjects: [["the charter", cp, 0.05]] }; }
    const cam = slide(s, f, Rm(0.72, 2.35, DESK.z - 2.5), Rm(0.72, 0.97, DESK.z - 0.05), 0.06, 62);
    return { light: "leg", dof: 0.08, focus: cp, cam, roomSign: LEGSIGN, cards: [card], grips: [hand], crop: ["the clerk's desk"],
      people: [P("boss", Bs, "grin", 0.5, { heading: PI * 1.3, hw: [hand], s: 1.08 }), P("law1", L1, "nervous", -0.4, { heading: PI, low: true })],
      subjects: [["Tweed", head(Bs, 1.62), 0.25], ["the charter", cp, 0.05]] }; },
  // It took the firemen back from the state,: by the firehouse's brick front, the state's commissioner (top hat) hands the order
  // back to Tweed, the city's boss
  back: (s, f) => { const Cm = Ol(-2.35, OLD.z - 3.3), Bs = Ol(-3.35, OLD.z - 3.4);
    const cam = slide(s, f, O3(-2.85, 1.55, OLD.z - 8.4), O3(-2.85, 1.3, OLD.z - 3.0), 0.12, 48);
    const S2 = swap(cam, Cm, Bs, "order", 1.12);
    return { light: "old", dof: 0.12, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("commish", Cm, "firm", -0.5, { heading: PI, hw: [S2.a] }), P("boss", Bs, "grin", 0.5, { heading: PI, hw: [S2.b], s: 1.06 })],
      subjects: [["the commissioner", head(Cm), 0.25], ["Tweed", head(Bs, 1.6), 0.25], ["the order", S2.card.p, 0.05]] }; },
  // and gave them back their old name.: in front of the brick wall, a paid fireman holds up the old act beside him, the name big
  oldname: (s, f) => { const Pm = Ol(3.1, OLD.z - 2.6);
    const cam = move({ pos: O3(3.05, 1.55, OLD.z - 6.4), look: O3(2.95, 1.45, OLD.z - 2.6), fov: 48 }, { pos: O3(2.95, 1.55, OLD.z - 6.1), look: O3(2.9, 1.45, OLD.z - 2.6), fov: 48 }, f, s.a, s.b);
    const H = beside(cam, Pm, "act", 1, 1.3, 0.4);
    return { light: "old", dof: 0.12, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("paid1", Pm, "grin", 0.3, { heading: PI, hw: H.hw })], subjects: [["the act", H.card.p, 0.1], ["the fireman", head(Pm), 0.25]] }; },
  // That year, MFD came off every engine,: the engine unhitched at the firehouse; a painter scrapes M.F.D. off its panel, stepping
  // along with his scraper (arm short), standing clear of the brass dome
  scrape: (s, f) => { const ep = Ol(0.4, 4.0), pn = panelAt(ep), k = smooth(clamp01((f - s.a - 6) / (s.b - s.a - 14))), tp = add(pn, 0.5 - 1.0 * k, -0.02, -0.03), Pt = Ol(tp[0] - BLK.OLD + 0.62, 3.1);
    const cam = slide(s, f, O3(pn[0] - BLK.OLD - 0.9, 1.5, -0.6), O3(pn[0] - BLK.OLD + 0.15, 1.2, 3.4), 0.15, 56);
    return { light: "old", dof: 0.1, focus: pn, cam, steam: { p: ep, yaw: 0, hitched: false, panel: "mfd-off", k }, steamCrop: true, tool: { kind: "scraper", p: add(tp, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
      people: [P("painter", Pt, "set", -0.5, { heading: PI, hw: [add(tp, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pt), 0.25]] }; },
  // ...and four letters went on: FDNY.: from further left and lower, the painter brushes F.D.N.Y. on, letter by letter, standing on
  // the brush's right so every letter already painted stays clear of his head, his hand on the brush's handle (fdny recheck 1);
  // the caption is muted once all four are up
  paint: (s, f) => { const ep = Ol(0.4, 4.0), pn = panelAt(ep), te = snap(W(13, "fdny.")), k = clamp01((f - s.a - 4) / (te - s.a - 4)), tp = add(pn, 0.42 - 0.84 * Math.min(1, k) - 0.08 * smooth(clamp01((f - te) / 6)), 0.02, -0.03), Pt = Ol(tp[0] - BLK.OLD - 0.5, 3.1);
    const cam = slide(s, f, O3(pn[0] - BLK.OLD - 2.85, 1.1, -0.4), O3(pn[0] - BLK.OLD - 0.42, 1.3, 3.4), 0.15, 50);
    return { light: "old", dof: 0.1, focus: pn, cam, steam: { p: ep, yaw: 0, hitched: false, panel: k >= 1 ? "fdny" : "fdny-on", k }, steamCrop: true, tool: { kind: "brush", p: add(tp, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
      people: [P("painter", Pt, "smile", -0.5, { heading: PI, hw: [add(tp, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pt), 0.25]] }; },
  // So the order isn't about who came first.: today again, low and three-quarter on the cab's door with its emblem; the firefighter
  // and the boy either side of it
  order: (s, f) => { const Ff = To(3.85, 6.15), By = To(2.05, 6.0);
    const cam = slide(s, f, T3(2.95, 0.95, 2.1), T3(2.95, 1.55, FH.truckZ - 1.25), 0.3, 54);
    return { light: "today", dof: 0.05, focus: EMB, cam, truck: TRK, truckCrop: true,
      people: [P("ff", Ff, "smile", -0.5, { heading: PI }), P("boy", By, "grin", 0.5, { heading: PI })],
      subjects: [["the firefighter", head(Ff), 0.25], ["the boy", head(By, 1.0), 0.2], ["the emblem", EMB, 0.2]] }; },
  // It's the department's old legal name from 1798,: the chamber, from the far side: the lawmaker holds the act up beside him, a
  // volunteer grinning by him (1798 stamped over the whole shot)
  legal: (s, f) => { const L1 = Rm(-0.6, 0, DESK.z - 0.85), V1 = Rm(0.3, 0, DESK.z - 1.0);
    const cam = slide(s, f, Rm(-1.2, 1.7, DESK.z - 4.6), Rm(-0.2, 1.42, DESK.z - 0.85), 0.25, 50);
    const H = beside(cam, L1, "act", 1, 1.3, 0.4);
    return { light: "leg", dof: 0.1, focus: H.card.p, cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      people: [P("law1", L1, "smile", 0.3, { heading: PI, hw: H.hw }), P("vol1", V1, "grin", -0.5, { heading: PI * 1.1 })],
      subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // ...back in use thanks to a charter pushed by an old fireman.: Tweed in his frock coat at his old firehouse under ENGINE COMPANY 6:
  // his old Engine 6 helmet in one hand, the charter up at his chest in the other, both above the captions
  oldfire: (s, f) => { const Bs = Ol(2.45, OLD.z - 2.9);
    const cam = move({ pos: O3(2.45, 1.5, OLD.z - 6.6), look: O3(2.45, 1.05, OLD.z - 2.9), fov: 46 }, { pos: O3(2.42, 1.5, OLD.z - 6.3), look: O3(2.45, 1.05, OLD.z - 2.9), fov: 46 }, f, s.a, s.b);
    const r = camRight(cam), H = held(cam, add(Bs, r[0] * 0.33, 0, r[2] * 0.33), "charter", 1.2), hp = add(Bs, -r[0] * 0.42, 1.22, -r[2] * 0.42 - 0.32);
    return { light: "old", dof: 0.05, focus: head(Bs), cam, cards: [H.card], grips: [H.grips[0]], helmet: { p: add(hp, 0, -0.04, 0), yaw: 0 },
      people: [P("boss", Bs, "smile", 0, { heading: PI, hw: [H.hw[0], add(hp, 0, 0.0, 0)], s: 1.06 })],
      subjects: [["Tweed", head(Bs, 1.6), 0.25], ["the charter", H.card.p, 0.05], ["the helmet", hp, 0.2]] }; },
  // Did you think the fire department came first?: the firefighter by the engine's cab, low and three-quarter on from the front,
  // right of centre, friendly; the left of the frame clear for the mascot
  end: (s, f) => { const Ff = To(2.75, 5.0);
    const cam = move({ pos: T3(6.6, 1.0, -0.6), look: T3(2.6, 1.75, 7.0), fov: 54 }, { pos: T3(6.4, 1.0, -0.2), look: T3(2.6, 1.75, 7.0), fov: 54 }, f, s.a, s.b);
    return { light: "today", dof: 0.06, focus: head(Ff), cam, truck: TRK, truckCrop: true, people: [P("ff", Ff, "grin", 0.3, { heading: PI * 0.9 })],
      subjects: [["the firefighter", head(Ff), 0.25]] }; },
};

void truckBox; void AM;
/** every shot is hand-held: a slow sway on top of its move */
/** framing trims from the local framing check (scripts/qa.mjs): dx slides the camera sideways (metres, + = to its right, so
 *  the picture moves left, out of the Like / Share column), dy moves only its aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {
  legend: { dy: -0.15 }, oldname: { dy: -0.26 }, whole: { dx: 0.3, z: 1.12, like: ["the engine"] }, half: { dy: -0.07 }, wardens: { dx: 0.3, z: 1.25 }, town: { dx: 0.4 },
  york: { dx: 0.3, z: 1.15 }, petition: { dx: 0.5 }, lawmakers: { dx: 0.3, z: 1.2 }, name: { z: 1.06 }, first: { dx: 0.15, z: 1.2 },
  worded: { dx: 0.25, z: 1.15 }, race: { dx: 0.4, z: 1.2, like: ["pumper 1", "pumper 2"] }, six: { dx: 0.15, z: 1.1 },
  outin: { dx: 0.05 }, mfd: { z: 1.15, like: ["the steam engine"] }, metro: { dx: -0.2 }, five: { like: ["the steam engine"] },
  boss: { dx: 0.15, z: 1.06 }, scrape: { z: 1.18, dy: 0.08 }, order: { dx: 0.3, z: 1.38 }, legal: { dx: 0.3, z: 1.2 },
};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, likeOk: [...(st.likeOk ?? []), "the clerk's desk", "the table"], focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and inside the opening, the race, Tweed's shot and the hand-back at their new pictures */
const WHIP = new Set(["legend", "nyfd", "whole", "older", "half", "wardens", "letters", "petition", "race", "brawl", "state", "scrape", "order"]);
export const whipAt = (s: ShotDef, f: number) => { const inner: number[] = s.g === "charter" ? [CHARTER_IN] : [];
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "nyfd", kind: "stamp", text: "NYFD", strike: true, f0: S("nyfd"), f1: B("nyfd"), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
  { key: "1648", kind: "stamp", text: "1648", f0: S("wardens"), f1: snap(W(2, "peter")), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "stuy", kind: "pill", text: "PETER STUYVESANT", f0: snap(W(2, "peter")), f1: B("wardens"), y: 21, size: 70 },
  { key: "1664", kind: "stamp", text: "UNTIL 1664", f0: snap(W(3, "new")), f1: B("york"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "1798", kind: "stamp", text: "1798", f0: S("petition"), f1: B("petition"), y: 7.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "tweed", kind: "pill", text: "BOSS TWEED", sub: "foreman", f0: S("tweed"), f1: B("tweed"), y: 21, size: 80 },
  { key: "1865", kind: "stamp", text: "1865", f0: S("state"), f1: B("state"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "5y", kind: "stamp", text: "5 YEARS", f0: S("five"), f1: snap(W(11, "in")), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "1870", kind: "stamp", text: "1870", f0: snap(W(11, "in")), f1: B("five"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "boss", kind: "pill", text: "BOSS TWEED", sub: "boss of tammany hall", f0: S("boss"), f1: B("boss"), y: 21, size: 80 },
  { key: "1798b", kind: "stamp", text: "1798", f0: S("legal"), f1: B("legal"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions (whole caption groups): FDNY on the
 *  engine, the town's name boards, the act's name, the company's sign, the M.F.D. panel, the charter, the legislature's sign,
 *  the F.D.N.Y. panel */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
const muteGroups = (w0: number, w1: number): [number, number] => [grp(w0), grpEnd(w1)];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups(W(0, "says"), W(0, "says")),
  muteGroups(W(0, "not"), W(0, "nyfd,")),
  muteGroups(Wc(2, "new"), Wc(2, "new")),
  muteGroups(W(3, "new"), W(3, "1664.")),
  [S("name"), B("name")],
  muteGroups(W(8, "of"), W(8, "company")),
  muteGroups(W(10, "mfd,"), W(10, "mfd,")),
  muteGroups(W(11, "city"), W(11, "city")),
  muteGroups(W(13, "fdny."), W(13, "fdny.")),
];
/** the half-true card over the old fireman (frames): one half ticked, one crossed (drawn in Fdny.tsx; no words) */
export const HALF_CARD = (): [number, number] => [S("half"), B("half")];
