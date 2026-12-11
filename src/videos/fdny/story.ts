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
  // the opening: today's engine with FDNY on its side at frame 0; the old fireman telling the boy the legend in front of it;
  // the boy pointing up at the letters; the old fireman close (whips inside one shot at caption-group starts)
  ["hook", 0],
  // 1648: Stuyvesant hands a warden a leather bucket in New Amsterdam's lane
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
  ["club", Wc(8, "and")],
  ["tweed", Wc(8, "boss")],
  ["state", A(9)],
  ["outin", Wc(9, "volunteers")],
  ["mfd", A(10)],
  ["metro", Wc(10, "the")],
  ["five", A(11)],
  ["boss", Wc(11, "that")],
  ["charter", Wc(11, "pushed")],
  ["back", A(12)],
  ["scrape", A(13)],
  ["paint", Wc(13, "and")],
  ["order", A(14)],
  ["legal", Wc(14, "it's")],
  ["oldfire", Wc(14, "back")],
  // the end card: the firefighter beside today's engine, FDNY on its side (the opening's picture, closer), friendly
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
export type CardKind = "act" | "petition" | "order" | "charter";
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
export const CARD_W: Record<CardKind, number> = { act: 0.44, petition: 0.216, order: 0.216, charter: 0.216 };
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
const LEGSIGN = ROOMSIGN("STATE LEGISLATURE", undefined, 0, 2.75, 2.2);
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

/** the opening's four pictures (whips at the caption-group starts) */
const HOOK_WHIPS = [snap(W(0, "says")), snap(W(0, "not")), snap(W(0, "older"))];
const RACE_WHIP = snap(W(8, "brawled")), TWEED_WHIP = snap(W(8, "start")), BACK_WHIP = snap(Wc(12, "and"));

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Firehouse legend says it's FDNY, not NYFD, because the fire department is older than New York City.
  // A: today's red engine three-quarter on, FDNY in gold on its side (frame 0); B: the old fireman telling the boy, the
  // letters over their heads; C: the boy pointing up at them; D: the old fireman closer, sure of himself
  hook: (s, f) => {
    const [w1, w2, w3] = HOOK_WHIPS;
    if (f < w1) { const cam = move({ pos: T3(5.6, 1.25, 1.2), look: T3(-0.6, 2.0, 7.6), fov: 54 }, { pos: T3(5.2, 1.3, 1.5), look: T3(-0.7, 2.0, 7.6), fov: 54 }, f, 0, w1);
      return { light: "today", dof: 0.05, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, subjects: [["FDNY", FDNY_AT, 0.4]] }; }
    if (f < w2) { const Sn = To(-0.25, 5.3), By = To(-1.35, 5.1);
      const cam = move({ pos: T3(-1.05, 1.5, 0.5), look: T3(-1.05, 1.2, 7.0), fov: 50 }, { pos: T3(-1.2, 1.5, 0.85), look: T3(-1.1, 1.2, 7.0), fov: 50 }, f, w1, w2);
      return { light: "today", dof: 0.1, focus: head(Sn), cam, truck: TRK, truckCrop: true, people: [P("senior", Sn, "smile", -0.5, { heading: PI }), P("boy", By, "grin", 0.5, { heading: PI })],
        subjects: [["the old fireman", head(Sn), 0.25], ["the boy", head(By, 1.0), 0.2], ["FDNY", FDNY_AT, 0.4]] }; }
    if (f < w3) { const Ff = To(-1.6, 5.3);
      const cam = move({ pos: T3(-1.35, 1.45, 0.3), look: T3(-1.45, 1.2, 7.2), fov: 56 }, { pos: T3(-1.2, 1.45, 0.5), look: T3(-1.35, 1.22, 7.2), fov: 56 }, f, w2, w3);
      return { light: "today", dof: 0.08, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, people: [P("ff", Ff, "grin", 0, { side: { phase: 0, mirror: false, stand: true, point: add(FDNY_AT, 0.9, 0.1, 0) } })],
        subjects: [["the firefighter", head(Ff), 0.25], ["FDNY", FDNY_AT, 0.4]] }; }
    const Sn = To(0.9, 5.4);
    const cam = move({ pos: T3(0.75, 1.55, 2.5), look: T3(0.85, 1.22, 6.5), fov: 46 }, { pos: T3(0.6, 1.55, 2.8), look: T3(0.8, 1.22, 6.5), fov: 46 }, f, w3, s.b);
    return { light: "today", dof: 0.2, focus: head(Sn), cam, truck: TRK, truckCrop: true, people: [P("senior", Sn, "smile", 0, { heading: PI, low: true })], subjects: [["the old fireman", head(Sn), 0.25]] };
  },
  // In 1648, Peter Stuyvesant named fire wardens: New Amsterdam's lane, the gabled houses with their wooden chimneys behind;
  // Stuyvesant hands a warden a leather bucket (both their hands on its bail), a second warden with his bucket
  wardens: (s, f) => { const Sv = Am(-0.78, 1.4), W1 = Am(0.0, 1.5), W2 = Am(0.9, 1.9);
    const cam = move({ pos: A3(0.0, 1.6, -5.2), look: A3(0.0, 1.05, 3.0), fov: 52 }, { pos: A3(0.05, 1.6, -4.8), look: A3(0.05, 1.05, 3.0), fov: 52 }, f, s.a, s.b);
    const bk = between(Sv, W1, 1.02, cam), b2 = add(W2, -0.36, 0.92, -0.12);
    return { light: "dutch", dof: 0.1, focus: head(Sv), cam, board: "old", buckets: [bk, b2],
      people: [P("stuyvesant", Sv, "firm", -0.4, { heading: PI, hw: [add(bk, 0.04, 0, 0)] }), P("warden1", W1, "smile", 0.4, { heading: PI, hw: [add(bk, -0.04, 0, 0)] }), P("warden2", W2, "smile", 0.3, { heading: PI, hw: [b2] })],
      subjects: [["Stuyvesant", head(Sv), 0.25], ["a warden", head(W1), 0.25], ["the bucket", add(bk, 0, -0.3, -0.16), 0.06]] }; },
  // ...for a Dutch town called New Amsterdam.: the town's name board on its post by the lane, a warden walking past with his
  // bucket, the gabled houses behind; the camera drifts in on the board
  town: (s, f) => { const u = u01(s, f), Wk = Am(-2.3 - 0.9 * u, 5.2), bd: V3 = A3(AM.postX, AM.boardY, AM.postZ - 0.1);
    const cam = move({ pos: A3(-2.0, 1.45, -1.6), look: A3(-3.0, 1.2, 3.2), fov: 52 }, { pos: A3(-2.3, 1.4, -0.9), look: A3(-3.1, 1.2, 3.2), fov: 52 }, f, s.a, s.b);
    const hand = add(Wk, 0, 1.0, -0.3);
    return { light: "dutch", dof: 0.05, focus: bd, cam, board: "old", buckets: [hand],
      people: [P("warden2", Wk, "smile", 0, { side: { phase: (f * 0.035) % 1, mirror: true, stride: 0.6, carry: hand } })],
      subjects: [["the name board", bd, 0.2], ["a warden", head(Wk), 0.25]], wholes: [["the name board", A3(AM.postX - 0.65, AM.boardY - 0.2, AM.postZ - 0.15), A3(AM.postX + 0.65, AM.boardY + 0.2, AM.postZ - 0.05)]] }; },
  // It wasn't called New York until 1664.: an English sergeant has hung the new board on the post, the old one lies in the
  // grass; he stands beside it, a hand on the post
  york: (s, f) => { const Sg = Am(AM.postX - 0.7, AM.postZ - 0.2), bd: V3 = A3(AM.postX, AM.boardY, AM.postZ - 0.1);
    const cam = slide(s, f, A3(AM.postX - 0.25, 1.45, AM.postZ - 4.6), A3(AM.postX - 0.25, 1.1, AM.postZ), 0.15, 50);
    return { light: "dutch", dof: 0.1, focus: bd, cam, board: "new",
      people: [P("english", Sg, "firm", -0.5, { heading: PI, hw: [A3(AM.postX - 0.12, 1.0, AM.postZ - 0.1)] })],
      subjects: [["the NEW YORK board", bd, 0.2], ["the sergeant", head(Sg), 0.25]], wholes: [["the name board", A3(AM.postX - 0.65, AM.boardY - 0.2, AM.postZ - 0.15), A3(AM.postX + 0.65, AM.boardY + 0.2, AM.postZ - 0.05)]] }; },
  // But the letters come from somewhere else.: back to today: the firefighter by the engine's side, his hand on it, FDNY
  // above; the camera glides along the letters
  letters: (s, f) => { const Ff = To(-2.15, 6.2);
    const cam = slide(s, f, T3(-1.45, 1.5, 0.2), T3(-1.45, 1.5, 7.2), 0.5, 58);
    return { light: "today", dof: 0.05, focus: FDNY_AT, cam, truck: TRK, truckCrop: true, people: [P("ff", Ff, "smile", 0.4, { heading: PI, hw: [T3(-1.65, 1.3, FH.truckZ - 1.28)] })],
      subjects: [["FDNY", FDNY_AT, 0.4], ["the firefighter", head(Ff), 0.25]] }; },
  // In 1798, the city's volunteer firemen asked: the state legislature's chamber; two volunteers in red shirts and leather
  // helmets, one holding up their petition
  petition: (s, f) => { const V1 = Rm(-0.05, 0, 0.6), V2 = Rm(0.85, 0, 0.75);
    const cam = slide(s, f, Rm(0.25, 1.55, -3.2), Rm(0.25, 1.15, 1.6), 0.2, 50);
    const H = held(cam, V1, "petition", 0.95);
    return { light: "leg", dof: 0.15, focus: head(V1), cam, cards: [H.card], grips: H.grips, crop: ["the clerk's desk"],
      people: [P("vol1", V1, "smile", 0, { heading: PI, hw: H.hw }), P("vol2", V2, "smile", -0.4, { heading: PI })],
      subjects: [["a volunteer", head(V1), 0.25], ["the petition", H.card.p, 0.05]] }; },
  // ...the state to make them one corporation, and lawmakers named it:: from the front left, the volunteer hands the petition
  // across the clerk's desk to a lawmaker standing behind it, a second lawmaker beside him
  lawmakers: (s, f) => { const L1 = Rm(0.3, 0, DESK.z + 0.55), V1 = Rm(-0.45, 0, DESK.z - 0.55), L2 = Rm(0.95, 0, DESK.z + 0.6);
    const cam = slide(s, f, Rm(0.05, 1.65, -2.3), Rm(0.05, 1.1, 2.6), 0.25, 56);
    const S2 = swap(cam, V1, L1, "petition", 1.15);
    return { light: "leg", dof: 0.12, focus: S2.card.p, cam, roomSign: LEGSIGN, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("vol1", V1, "smile", 0.4, { heading: PI * 0.8, hw: [S2.a] }), P("law1", L1, "firm", -0.4, { heading: PI, hw: [S2.b], low: true }), P("law2", L2, "smile", -0.3, { heading: PI, low: true })],
      subjects: [["the volunteer", head(V1), 0.25], ["the lawmaker", head(L1), 0.25], ["the petition", S2.card.p, 0.05]] }; },
  // The Fire Department of the City of New York.: in front of the desk the lawmaker holds up the act, a printed broadside with the
  // name in big type (its words are the caption: the caption is muted)
  name: (s, f) => { const L1 = Rm(0.1, 0, DESK.z - 0.7);
    const cam = move({ pos: Rm(0.15, 1.25, DESK.z - 4.3), look: Rm(0.1, 1.0, DESK.z - 0.7), fov: 46 }, { pos: Rm(0.1, 1.25, DESK.z - 4.0), look: Rm(0.1, 1.0, DESK.z - 0.7), fov: 46 }, f, s.a, s.b);
    const H = held(cam, L1, "act", 0.86);
    return { light: "leg", dof: 0.12, focus: H.card.p, cam, roomSign: LEGSIGN, cards: [H.card], grips: H.grips,
      people: [P("law1", L1, "smile", 0, { heading: PI, hw: H.hw, low: true })], subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // Fire department first. City second.: lower and from the right: the second lawmaker points at the act's first line
  first: (s, f) => { const L1 = Rm(-0.1, 0, DESK.z - 0.7), L2 = Rm(0.55, 0, DESK.z - 0.55);
    const cam = slide(s, f, Rm(0.9, 1.3, -1.5), Rm(0.05, 0.95, DESK.z - 0.6), 0.1, 52);
    const H = held(cam, L1, "act", 0.86), r = camRight(cam);
    const pt = add(H.card.p, -r[0] * 0.12, 0.2, -r[2] * 0.12 - 0.01);
    return { light: "leg", dof: 0.12, focus: H.card.p, cam, crop: ["the clerk's desk"], cards: [H.card], grips: H.grips,
      people: [P("law1", L1, "smile", 0.3, { heading: PI, hw: H.hw }), P("law2", L2, "grin", -0.5, { heading: PI, hw: [pt] })],
      subjects: [["the act", H.card.p, 0.1], ["the second lawmaker", head(L2), 0.25]] }; },
  // That's just how the law worded it.: wide from the room's corner: the lawmaker hands the act to the two volunteers
  worded: (s, f) => { const L1 = Rm(0.6, 0, DESK.z + 0.55), V1 = Rm(0.05, 0, DESK.z - 0.8), V2 = Rm(-0.7, 0, DESK.z - 1.0);
    const cam = slide(s, f, Rm(2.6, 2.2, -2.6), Rm(-0.2, 0.8, 2.2), 0.4, 54);
    const S2 = swap(cam, L1, V1, "act", 1.0);
    return { light: "leg", dof: 0.08, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("law1", L1, "smile", 0.4, { heading: PI, hw: [S2.a] }), P("vol1", V1, "grin", -0.4, { heading: PI * 0.8, hw: [S2.b] }), P("vol2", V2, "grin", -0.3, { heading: PI * 0.8 })],
      subjects: [["the act", S2.card.p, 0.1], ["the volunteers", head(V1), 0.25]] }; },
  // The volunteer companies raced each other to fires, / brawled in the street,: A: down the cobbled street two hand-pumpers race
  // toward us, their men hauling on the drag ropes; B: two of the rival men shoving, one with a fist raised (nobody hurt)
  race: (s, f) => {
    if (f < RACE_WHIP) { const u = clamp01((f - s.a) / (RACE_WHIP - s.a)), ph = (f * 0.05) % 1, x1 = -4.5 + 4.0 * u, x2 = x1 - 1.3;
      const p1 = Ol(x1, 3.2), p2 = Ol(x2, 6.4);
      // side on, tracking: the pumpers race toward screen left (+x), the pullers ahead of the tongue, each hand on the rope at
      // waist height just behind him
      const pull = (p: V3, k: number): V3 => add(p, 2.7 + 0.7 * k, 0, 0.0);
      const a1 = pull(p1, 0), a2 = pull(p1, 1), b1 = pull(p2, 0), b2 = pull(p2, 1);
      const hand = (q: V3): V3 => add(q, -0.22, 0.95, -0.12);
      const cam: Cam = { pos: O3(x1 + 1.5, 1.55, -5.6), look: O3(x1 + 1.5, 1.0, 4.0), fov: 50, roll: 0 };
      return { light: "old", dof: 0.03, focus: head(a1), cam, shadowR: 30, pumpCrop: true,
        pumpers: [{ p: p1, yaw: 0, rope: [hand(a1), hand(a2)] }, { p: p2, yaw: 0, rope: [hand(b1), hand(b2)] }],
        people: [P("six1", a1, "grin", 0, { side: { phase: ph, mirror: false, stride: 0.9, carry: hand(a1) } }), P("six2", a2, "grin", 0, { side: { phase: (ph + 0.5) % 1, mirror: false, stride: 0.9, carry: hand(a2) } }),
          P("riv1", b1, "set", 0, { side: { phase: (ph + 0.25) % 1, mirror: false, stride: 0.9, carry: hand(b1) } }), P("riv2", b2, "set", 0, { side: { phase: (ph + 0.75) % 1, mirror: false, stride: 0.9, carry: hand(b2) } })],
        subjects: [["the red pumper", add(p1, 0.6, 1.2, -0.5), 0.6], ["a puller", head(a1), 0.25]] }; }
    const S6 = Ol(-0.05, 3.0), Rv = Ol(0.75, 3.1), S3 = Ol(-0.35, 4.0), R2 = Ol(1.2, 4.0);
    const cam = move({ pos: O3(0.3, 1.6, -1.2), look: O3(0.3, 1.05, 3.4), fov: 58 }, { pos: O3(0.35, 1.6, -0.9), look: O3(0.35, 1.05, 3.4), fov: 58 }, f, RACE_WHIP, s.b);
    const push = between(S6, Rv, 1.25, cam, 0.05);
    return { light: "old", dof: 0.08, focus: head(S6), cam, shadowR: 30, oldSign: true,
      people: [P("six3", S6, "stern", -0.7, { heading: PI, hw: [add(push, -0.08, 0, 0)], wave: 1 }), P("riv3", Rv, "stern", 0.7, { heading: PI, hw: [add(push, 0.08, 0.05, 0)] }),
        P("six1", S3, "nervous", -0.5, { heading: PI }), P("riv1", R2, "nervous", 0.5, { heading: PI })],
      subjects: [["the shoving pair", head(S6), 0.25], ["the rival", head(Rv), 0.25]] }; },
  // ...and doubled as clubhouses for Tammany Hall.: the club's green room, its name over the table, the tiger over the mantel;
  // a fireman in his red shirt shakes hands with a Tammany man across the table
  club: (s, f) => { const Fm = Rm(TABLE.x - 0.3, 0, TABLE.z - 0.75), Tm = Rm(TABLE.x + 0.45, 0, TABLE.z + 0.65), T2 = Rm(TABLE.x + 0.9, 0, TABLE.z + 0.55);
    const cam = slide(s, f, Rm(0.15, 1.6, -2.4), Rm(0.15, 1.0, 2.6), 0.1, 52);
    const hs = between(Fm, Tm, 1.05, cam, 0.05);
    return { light: "club", dof: 0.1, focus: hs, cam, roomSign: CLUBSIGN,
      people: [P("six1", Fm, "grin", -0.5, { heading: PI * 0.75, hw: [hs] }), P("tam1", Tm, "smile", 0.5, { heading: PI, hw: [hs], low: true }), P("tam2", T2, "smile", 0.3, { heading: PI, low: true })],
      subjects: [["the fireman", head(Fm), 0.25], ["the Tammany man", head(Tm), 0.25]] }; },
  // Boss Tweed himself / got his start as foreman of Engine Company Six.: A: Tweed in the company's red shirt, its speaking
  // trumpet in his hand; B: wider: him and one of his men at their firehouse beside its board, ENGINE COMPANY 6 (the caption's
  // words: muted), the red pumper in the door
  tweed: (s, f) => {
    if (f < TWEED_WHIP) { const Tw = Ol(0.7, OLD.z - 4.2), tp = add(Tw, 0.42, 1.12, -0.25);
      const cam = move({ pos: O3(0.55, 1.6, OLD.z - 8.0), look: O3(0.65, 1.15, OLD.z - 4.0), fov: 46 }, { pos: O3(0.45, 1.6, OLD.z - 7.8), look: O3(0.6, 1.15, OLD.z - 4.0), fov: 46 }, f, s.a, TWEED_WHIP);
      return { light: "old", dof: 0.2, focus: head(Tw), cam, trumpet: { p: tp, dir: [0.25, 0.9, -0.1] }, pumpers: [{ p: Ol(0, OLD.z - 2.0), yaw: PI }], pumpCrop: true,
        people: [P("tweed", Tw, "grin", 0, { heading: PI, hw: [tp], low: true })], subjects: [["Tweed", head(Tw), 0.25], ["the trumpet", add(tp, 0, 0.3, 0), 0.06]] }; }
    const Tw = Ol(2.25, OLD.z - 3.4), M1 = Ol(3.45, OLD.z - 3.0), tp = add(Tw, 0.42, 1.12, -0.25);
    const cam = slide(s, f, O3(2.65, 1.6, OLD.z - 9.0), O3(2.65, 1.3, OLD.z - 1.0), 0.3, 50);
    return { light: "old", dof: 0.03, focus: head(Tw), cam, shadowR: 30, oldSign: true, trumpet: { p: tp, dir: [0.25, 0.9, -0.1] }, pumpers: [{ p: Ol(0, OLD.z - 2.0), yaw: PI }], pumpCrop: true,
      people: [P("tweed", Tw, "grin", 0, { heading: PI, hw: [tp] }), P("six1", M1, "smile", 0.4, { heading: PI })],
      subjects: [["Tweed", head(Tw), 0.25], ["the company's board", SIGN_AT, 0.3]], wholes: [SIGN_BOX] }; },
  // So in 1865, the state took them away from the city.: at the firehouse door, a state commissioner in a top hat hands a
  // volunteer the order; the volunteer, worried
  state: (s, f) => { const Cm = Ol(-1.6, OLD.z - 3.6), Vl = Ol(-0.6, OLD.z - 3.5);
    const cam = slide(s, f, O3(-1.5, 1.55, OLD.z - 8.8), O3(-1.1, 1.05, OLD.z - 3.0), 0.25, 48);
    const S2 = swap(cam, Cm, Vl, "order", 1.12);
    return { light: "old", dof: 0.12, focus: S2.card.p, cam, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("commish", Cm, "firm", -0.5, { heading: PI, hw: [S2.a] }), P("six2", Vl, "nervous", 0.5, { heading: PI, hw: [S2.b] })],
      subjects: [["the commissioner", head(Cm), 0.25], ["the volunteer", head(Vl), 0.25], ["the order", S2.card.p, 0.05]] }; },
  // Volunteers out, paid firemen in,: the volunteers in red walk off to the right on the far side; the paid men in dark blue
  // walk in on the near side, toward the firehouse
  outin: (s, f) => { const u = u01(s, f), ph = (f * 0.04) % 1;
    const V1 = Ol(-0.3 - 1.0 * u, OLD.z - 2.2), V2 = Ol(0.6 - 1.0 * u, OLD.z - 2.3), P1 = Ol(-1.4 + 1.0 * u, OLD.z - 4.2), P2 = Ol(-2.2 + 1.0 * u, OLD.z - 4.3);
    const cam = move({ pos: O3(-1.2, 1.6, OLD.z - 12.0), look: O3(-1.2, 1.05, OLD.z - 2.5), fov: 50 }, { pos: O3(-0.9, 1.6, OLD.z - 11.7), look: O3(-0.9, 1.05, OLD.z - 2.5), fov: 50 }, f, s.a, s.b);
    return { light: "old", dof: 0.05, focus: head(P1), cam, shadowR: 30,
      people: [P("six1", V1, "nervous", 0, { side: { phase: ph, mirror: true, stride: 0.7 } }), P("six2", V2, "nervous", 0, { side: { phase: (ph + 0.5) % 1, mirror: true, stride: 0.7 } }),
        P("paid1", P1, "firm", 0, { side: { phase: (ph + 0.25) % 1, mirror: false, stride: 0.7 } }), P("paid2", P2, "firm", 0, { side: { phase: (ph + 0.75) % 1, mirror: false, stride: 0.7 } })],
      subjects: [["the volunteers", head(V1), 0.25], ["the paid men", head(P1), 0.25]] }; },
  // and new letters on every engine: MFD,: a steam engine and its two horses come along the street, M.F.D. on its side; the
  // camera drifts in to the letters
  mfd: (s, f) => { const u = u01(s, f), ep = Ol(4.0 - 3.6 * smooth(u), 3.5), d = driverAt(ep), rh = reinHands(d), moving = u < 0.85;
    const cam = move({ pos: O3(-4.5, 1.5, -6.0), look: O3(1.8, 1.8, 3.5), fov: 52 }, { pos: O3(-1.4, 1.4, -1.2), look: O3(0.9, 1.4, 3.5), fov: 48 }, f, s.a, s.b);
    return { light: "old", dof: 0.05, focus: panelAt(ep), cam, shadowR: 40, oldSign: true, steam: { p: ep, yaw: 0, hitched: true, moving, phase: f * 0.05, panel: "mfd", reins: rh }, steamCrop: true,
      people: [P("driver", d, "firm", 0.3, { mode: "sit", seated: true, onBoard: true, heading: PI, hw: rh })],
      subjects: [["the M.F.D. letters", panelAt(ep), 0.3], ["the driver", head(d, 0.85), 0.25]] }; },
  // ...the Metropolitan Fire Department.: the engine standing at the firehouse; two paid men beside its lettered side
  metro: (s, f) => { const ep = Ol(-0.4, 3.5), d = driverAt(ep), rh = reinHands(d), M1 = Ol(-0.15, 2.2), M2 = Ol(1.35, 2.3);
    const cam = slide(s, f, O3(0.6, 1.5, -2.8), O3(0.5, 1.25, 3.4), 0.25, 54);
    return { light: "old", dof: 0.08, focus: panelAt(ep), cam, oldSign: true, steam: { p: ep, yaw: 0, hitched: true, panel: "mfd", reins: rh }, steamCrop: true,
      people: [P("paid1", M1, "firm", -0.3, { heading: PI }), P("paid2", M2, "smile", 0.3, { heading: PI }), P("driver", d, "firm", 0, { mode: "sit", seated: true, onBoard: true, heading: PI, hw: rh })],
      subjects: [["the M.F.D. letters", panelAt(ep), 0.3], ["a paid fireman", head(M1), 0.25]] }; },
  // It lasted five years. In 1870,: high over the street: the engine stands, its horses at rest, the paid men waiting
  five: (s, f) => { const ep = Ol(0.6, 4.2), M1 = Ol(3.0, 3.0), M2 = Ol(2.0, 2.4);
    const cam = move({ pos: O3(-1.5, 5.4, -6.5), look: O3(0.8, 0.9, 5.0), fov: 54 }, { pos: O3(-0.7, 5.2, -6.2), look: O3(1.0, 0.9, 5.0), fov: 54 }, f, s.a, s.b);
    return { light: "old", dof: 0.02, focus: add(ep, 0, 1.2, 0), cam, shadowR: 40, oldSign: true, steam: { p: ep, yaw: 0, hitched: true, panel: "mfd" }, steamCrop: true,
      people: [P("paid1", M1, "neutral", -0.3, { heading: PI }), P("paid2", M2, "neutral", 0.3, { heading: PI })],
      subjects: [["the steam engine", add(ep, 0, 1.6, 0), 0.8]] }; },
  // that same Boss Tweed, by then the boss of Tammany Hall,: the club again, years on: Tweed, heavier, in a black frock coat at
  // the head of the table, two Tammany men with him
  boss: (s, f) => { const Bs = Rm(TABLE.x + 0.15, 0, TABLE.z + 0.8), T1 = Rm(TABLE.x - 0.45, 0, TABLE.z + 0.55), T2 = Rm(TABLE.x + 0.75, 0, TABLE.z + 0.5);
    const cam = slide(s, f, Rm(0.35, 1.6, -2.0), Rm(0.35, 1.05, 2.9), 0.2, 54);
    return { light: "club", dof: 0.12, focus: head(Bs), cam, roomSign: CLUBSIGN, crop: ["the table"],
      people: [P("boss", Bs, "grin", 0, { heading: PI, low: true }), P("tam1", T1, "smile", 0.5, { heading: PI, low: true }), P("tam2", T2, "smile", -0.5, { heading: PI, low: true })],
      subjects: [["Tweed", head(Bs), 0.25]] }; },
  // ...pushed a new city charter through the state legislature.: the chamber: Tweed hands the charter across the desk to a
  // lawmaker
  charter: (s, f) => { const Bs = Rm(-0.15, 0, DESK.z - 0.75), L1 = Rm(0.6, 0, DESK.z + 0.55);
    const cam = slide(s, f, Rm(0.6, 1.6, -2.3), Rm(0.15, 1.1, 2.4), 0.25, 54);
    const S2 = swap(cam, Bs, L1, "charter", 1.15);
    return { light: "leg", dof: 0.12, focus: S2.card.p, cam, roomSign: LEGSIGN, cards: [S2.card], grips: [S2.a, S2.b],
      people: [P("boss", Bs, "grin", 0.4, { heading: PI * 1.2, hw: [S2.a] }), P("law1", L1, "firm", -0.4, { heading: PI, hw: [S2.b], low: true })],
      subjects: [["Tweed", head(Bs), 0.25], ["the charter", S2.card.p, 0.05]] }; },
  // It took the firemen back from the state, / and gave them back their old name.: A: at the firehouse the commissioner hands
  // the order back to Tweed; B: a paid fireman holds up the old act, the name in big type
  back: (s, f) => {
    if (f < BACK_WHIP) { const Cm = Ol(0.95, OLD.z - 3.4), Bs = Ol(0.05, OLD.z - 3.5);
      const cam = slide(s, f, O3(0.7, 1.55, OLD.z - 7.8), O3(0.45, 1.05, OLD.z - 3.0), 0.1, 48);
      const S2 = swap(cam, Cm, Bs, "order", 1.12);
      return { light: "old", dof: 0.12, focus: S2.card.p, cam, oldSign: true, cards: [S2.card], grips: [S2.a, S2.b],
        people: [P("commish", Cm, "neutral", -0.5, { heading: PI, hw: [S2.a] }), P("boss", Bs, "grin", 0.5, { heading: PI, hw: [S2.b] })],
        subjects: [["the commissioner", head(Cm), 0.25], ["Tweed", head(Bs), 0.25], ["the order", S2.card.p, 0.05]] }; }
    const Pm = Ol(-0.6, OLD.z - 3.2);
    const cam = move({ pos: O3(-0.4, 1.5, OLD.z - 7.6), look: O3(-0.55, 0.95, OLD.z - 3.2), fov: 50 }, { pos: O3(-0.6, 1.5, OLD.z - 7.3), look: O3(-0.6, 0.95, OLD.z - 3.2), fov: 50 }, f, BACK_WHIP, s.b);
    const H = held(cam, Pm, "act", 0.86);
    return { light: "old", dof: 0.15, focus: H.card.p, cam, oldSign: true, cards: [H.card], grips: H.grips,
      people: [P("paid1", Pm, "grin", 0, { heading: PI, hw: H.hw })], subjects: [["the act", H.card.p, 0.1], ["the fireman", head(Pm), 0.25]] }; },
  // That year, MFD came off every engine,: the engine unhitched at the firehouse, its pole down; a painter, standing to its
  // right, scrapes the M.F.D. off its panel, left to right
  scrape: (s, f) => { const ep = Ol(0.4, 4.0), pn = panelAt(ep), k = smooth(clamp01((f - s.a - 6) / (s.b - s.a - 14))), Pt = Ol(pn[0] - BLK.OLD - 0.95, 2.9), cx = pn[0] - BLK.OLD - 0.55;
    const tp = add(pn, 0.5 - 1.0 * k, -0.02, -0.03);
    const cam = slide(s, f, O3(cx + 0.2, 1.45, -1.2), O3(cx, 1.1, 3.4), 0.2, 56);
    return { light: "old", dof: 0.1, focus: pn, cam, oldSign: true, steam: { p: ep, yaw: 0, hitched: false, panel: "mfd-off", k }, steamCrop: true, tool: { kind: "scraper", p: add(tp, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
      people: [P("painter", Pt, "set", 0.6, { heading: PI, hw: [add(tp, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pt), 0.25]] }; },
  // ...and four letters went on: FDNY.: the painter brushes F.D.N.Y. on, letter by letter, from the other side (the caption is
  // muted once all four are up)
  paint: (s, f) => { const ep = Ol(0.4, 4.0), pn = panelAt(ep), te = snap(W(13, "fdny.")), k = clamp01((f - s.a - 4) / (te - s.a - 4)), Pt = Ol(pn[0] - BLK.OLD - 0.95, 2.9), cx = pn[0] - BLK.OLD - 0.52;
    const tp = add(pn, 0.42 - 0.84 * Math.min(1, k), 0.02, -0.03);
    const cam = slide(s, f, O3(cx + 1.3, 1.4, -1.4), O3(cx, 1.1, 3.4), 0.2, 56);
    return { light: "old", dof: 0.1, focus: pn, cam, oldSign: true, steam: { p: ep, yaw: 0, hitched: false, panel: k >= 1 ? "fdny" : "fdny-on", k }, steamCrop: true, tool: { kind: "brush", p: add(tp, 0, -0.2, -0.02), dir: [0, 1, 0.15] },
      people: [P("painter", Pt, "smile", 0.6, { heading: PI, hw: [add(tp, 0, -0.17, -0.02)] })], subjects: [["the panel", pn, 0.3], ["the painter", head(Pt), 0.25]] }; },
  // So the order isn't about who came first.: today again: the firefighter and the boy by the engine, FDNY behind them
  order: (s, f) => { const Ff = To(-1.75, 5.4), By = To(-0.75, 5.2);
    const cam = slide(s, f, T3(-1.35, 1.45, 0.6), T3(-1.35, 1.2, 7.2), 0.4, 54);
    return { light: "today", dof: 0.05, focus: head(Ff), cam, truck: TRK, truckCrop: true,
      people: [P("ff", Ff, "smile", 0.5, { heading: PI }), P("boy", By, "grin", -0.5, { heading: PI })],
      subjects: [["the firefighter", head(Ff), 0.25], ["the boy", head(By, 1.0), 0.2], ["FDNY", FDNY_AT, 0.4]] }; },
  // It's the department's old legal name from 1798,: the chamber, from the far side: the lawmaker holding the act, a volunteer
  // beside him
  legal: (s, f) => { const L1 = Rm(-0.5, 0, DESK.z - 0.7), V1 = Rm(0.45, 0, DESK.z - 0.85);
    const cam = slide(s, f, Rm(-1.4, 1.5, -2.2), Rm(-0.1, 1.1, DESK.z - 0.6), 0.3, 50);
    const H = held(cam, L1, "act", 0.86);
    return { light: "leg", dof: 0.12, focus: H.card.p, cam, cards: [H.card], grips: H.grips,
      people: [P("law1", L1, "smile", 0.3, { heading: PI, hw: H.hw }), P("vol1", V1, "grin", -0.5, { heading: PI * 1.2 })],
      subjects: [["the act", H.card.p, 0.1], ["the lawmaker", head(L1), 0.25]] }; },
  // ...back in use thanks to a charter pushed by an old fireman.: Tweed, in his frock coat, at his old firehouse beside its
  // board, ENGINE COMPANY 6, the charter in his hands
  oldfire: (s, f) => { const Bs = Ol(2.35, OLD.z - 3.0);
    const cam = move({ pos: O3(2.6, 1.55, OLD.z - 7.6), look: O3(2.6, 1.3, OLD.z - 1.0), fov: 50 }, { pos: O3(2.55, 1.55, OLD.z - 7.2), look: O3(2.6, 1.3, OLD.z - 1.0), fov: 50 }, f, s.a, s.b);
    const H = held(cam, Bs, "charter", 1.0);
    return { light: "old", dof: 0.05, focus: head(Bs), cam, oldSign: true, cards: [H.card], grips: H.grips,
      people: [P("boss", Bs, "smile", 0, { heading: PI, hw: H.hw })],
      subjects: [["Tweed", head(Bs), 0.25], ["the company's board", SIGN_AT, 0.3]], wholes: [SIGN_BOX] }; },
  // Did you think the fire department came first?: the firefighter beside the engine, FDNY on its side (the opening's
  // engine), right of centre under the subscribe card; a slow push
  end: (s, f) => { const Ff = To(-0.55, 3.4);
    const cam = move({ pos: T3(0.7, 1.55, -2.4), look: T3(-0.6, 1.2, 7.2), fov: 54 }, { pos: T3(0.6, 1.55, -1.8), look: T3(-0.65, 1.2, 7.2), fov: 54 }, f, s.a, s.b);
    return { light: "today", dof: 0.08, focus: head(Ff), cam, truck: TRK, truckCrop: true, people: [P("ff", Ff, "grin", 0, { heading: PI })],
      subjects: [["the firefighter", head(Ff), 0.25], ["FDNY", FDNY_AT, 0.4]] }; },
};
void truckBox; void AM;
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, likeOk: [...(st.likeOk ?? []), "the clerk's desk", "the table"], focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and inside the opening, the race, Tweed's shot and the hand-back at their new pictures */
const WHIP = new Set(["wardens", "letters", "petition", "race", "state", "scrape", "order"]);
export const whipAt = (s: ShotDef, f: number) => { const inner = s.g === "hook" ? HOOK_WHIPS : s.g === "race" ? [RACE_WHIP] : s.g === "tweed" ? [TWEED_WHIP] : s.g === "back" ? [BACK_WHIP] : [];
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { noPop?: boolean; tail?: boolean; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** the pill's second line size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "1648", kind: "stamp", text: "1648", f0: S("wardens"), f1: snap(W(2, "peter")), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "stuy", kind: "pill", text: "PETER STUYVESANT", f0: snap(W(2, "peter")), f1: B("wardens"), y: 21, size: 70 },
  { key: "1664", kind: "stamp", text: "UNTIL 1664", f0: snap(W(3, "new")), f1: B("york"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "1798", kind: "stamp", text: "1798", f0: S("petition"), f1: B("petition"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "tweed", kind: "pill", text: "BOSS TWEED", sub: "foreman", f0: S("tweed"), f1: TWEED_WHIP, y: 21, size: 80 },
  { key: "1865", kind: "stamp", text: "1865", f0: S("state"), f1: B("state"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "5y", kind: "stamp", text: "5 YEARS", f0: S("five"), f1: snap(W(11, "in")), y: 21.5, rot: -3, bg: RED, fg: "#ffffff", size: 140 },
  { key: "1870", kind: "stamp", text: "1870", f0: snap(W(11, "in")), f1: B("five"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "boss", kind: "pill", text: "BOSS TWEED", sub: "boss of tammany hall", f0: S("boss"), f1: B("boss"), y: 21, size: 80 },
  { key: "1798b", kind: "stamp", text: "1798", f0: snap(W(14, "1798,")), f1: B("legal"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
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
  muteGroups(Wc(2, "new"), Wc(2, "new")),
  muteGroups(W(3, "new"), W(3, "1664.")),
  [S("name"), B("name")],
  muteGroups(W(8, "of"), W(8, "company")),
  muteGroups(W(10, "mfd,"), W(10, "mfd,")),
  muteGroups(W(11, "city"), W(11, "city")),
  muteGroups(W(11, "state"), W(11, "legislature.")),
  muteGroups(W(13, "fdny."), W(13, "fdny.")),
];
