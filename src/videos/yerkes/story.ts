// The Charles Tyson Yerkes Short: every shot's camera, cast and props, frame by frame (house moving camera: nothing is still).
// Cuts come from the narration (timeline.ts), so re-timing the voice re-times the shots. Sets are in place.ts; in each, cameras
// mostly sit on the -z side looking toward +z (world +x is screen LEFT). Yerkes is never shown dead or ill: his death is the
// hotel's front at night with its doorman, solemn, and the empty unfinished platform.
import { Expr } from "../bridge/toon";
import { V3, FPS, St, Rm, Tb, BLK, PRISON, CHI, QUAY, LOTS, WAL, ROOM, EASEL, TABLE, CELLBED, BENCH, TUN, STA } from "./place";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.ceil(SEG_TIMES[seg][0] * FPS));
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** the exact frame of the n-th (1-based) match of w in a segment */
const Wc = (seg: number, w: string, n = 1) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.ceil(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // the opening: three pictures in the first 3.5 s (a tube train at a London platform; Yerkes, the American, in his top hat;
  // him in a prison cell), joined by whips at caption-group starts inside one shot (no cut under 45 frames)
  ["hook", 0],
  ["name", A(1)],
  ["broker", A(2)], ["sell", Wc(2, "broker")],
  ["fire", A(3)], ["owe", Wc(3, "and")],
  ["court", A(4)], ["gate", Wc(4, "months")],
  ["pardon", A(5)],
  ["chicago", A(6)], ["loop", Wc(6, "ringing")],
  ["protest", A(7)], ["ship", Wc(7, "and")],
  ["tunnel", Wc(8, "he")], ["schemes", Wc(8, "baker")],
  ["district", A(9)], ["lots", Wc(9, "and")], ["big", Wc(9, "for")],
  ["debt", A(10)],
  ["waldorf", A(11)], ["died", Wc(11, "he")],
  ["empty", A(12)],
  ["auction", A(13)],
  ["bakerloo", A(14)], ["lines", Wc(14, "then")],
  // the end card: the guard on the Hampstead platform, a train in, friendly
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
const SH = (g: string) => SHOTS.find((x) => x.g === g)!;

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  sling?: string; bandage?: "l" | "r"; ride?: { mirror: boolean };
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean } };
export type CardKind = "bond" | "news" | "ledger" | "sentence" | "pardon" | "plan" | "placard" | "deed" | "money";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type St3 = {
  light: "philly" | "chicago" | "london" | "night" | "broker" | "court" | "cell" | "office" | "auction" | "hotel" | "dig" | "bakerloo" | "picc" | "hamp" | "district" | "empty";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; key?: V3; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[];
  /** hands on a held card: ink dots at these points (the holder's hands end there too) */
  grips?: V3[];
  /** a sign on the room's back wall (its middle, its width) that says where the room is */
  roomSign?: { text: string; sub?: string; p: V3; w: number; bg?: string; fg?: string };
  /** the elevated car on the Loop (its middle x, street-local); elCrop = it runs past the frame on purpose */
  el?: { x: number }; elCrop?: boolean;
  /** the street-railway car (its middle x, street-local) */
  scar?: { x: number };
  /** the tube train's first car's back end (z, tube-local) */
  train?: { z: number };
  /** the London office's piles of papers, 0 (a few sheets) .. 1 (tall) */
  stack?: number;
  gavel?: { p: V3; tilt?: number };
  /** an oil lamp (its base) */
  lamp?: V3;
  /** the Underground roundel hung from the station's vault (its middle) */
  roundel?: V3;
  /** the District steam engine on the station's track (its front buffer beam's z, tube-local) */
  loco?: { z: number };
  /** the new conductor rails laid from z0 to z1 (tube-local) */
  crail?: [number, number];
  /** the prison gate's leaves open (the dark passage and the yard's light show) */
  gateOpen?: boolean;
  /** things that must be whole in frame or fully out (name, min corner, max corner) */
  wholes?: [string, V3, V3][];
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
/** a paper held up in front of a standing figure at p: centred at y, 0.22 m toward the camera; both hands on its side edges,
 *  drawn as ink dots, the arms ending there (a paper's top stays under the chin: Clark recheck 3) */
const CARD_W: Record<CardKind, number> = { bond: 0.3, news: 0.36, ledger: 0.3, sentence: 0.3, pardon: 0.3, plan: 0.62, placard: 0.9, deed: 0.3, money: 0.26 };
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
const Pr = (x: number, z: number): V3 => St(BLK.PRISON + x, 0, z), Ch = (x: number, z: number): V3 => St(BLK.CHI + x, 0, z), Qy = (x: number, z: number): V3 => St(BLK.QUAY + x, 0, z);
const Lt = (x: number, z: number): V3 => St(BLK.LOTS + x, 0, z), Wa = (x: number, z: number): V3 => St(BLK.WALDORF + x, 0, z);
/** a point on the station's platform (x from the platform edge inward, z along it) */
const Pf = (x: number, z: number): V3 => Tb(STA.x + STA.edge + x, STA.py, z);
const TRK = (y: number, z: number): V3 => Tb(STA.x - 1.0, y, z);
/** the hand on a thing at his side (front view): out to his right or left at waist height */
const handTo = (p: V3, c: Cam, side: 1 | -1, y = 1.0, out = 0.42): V3 => { const r = camRight(c); return add(p, r[0] * out * side, y, r[2] * out * side); };
const ROOMSIGN = (text: string, sub: string | undefined, x: number, y: number, w: number) => ({ text, sub, p: Rm(x, y, ROOM.z1 - 0.06), w });

/** the opening's three pictures (whips at the caption-group starts 44 and 105) */
const HOOK_WHIPS = [44, 105];

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // Three of London's Tube lines / were financed by an American who'd done time / in a Philadelphia prison.
  // A: a tube train standing at a London platform, its name board, a passenger stepping toward it; B: Yerkes in his top hat on
  // the embankment, front on; C: him in the prison cell, sitting on the iron bed, worried
  hook: (s, f) => {
    if (f < HOOK_WHIPS[0]) { const Pa = Pf(1.0, 23.2);
      const cam = move({ pos: Pf(1.1, 19.4), look: Pf(-0.4, 32) }, { pos: Pf(0.95, 19.7), look: Pf(-0.5, 32) }, f, 0, 43);
      const c2: Cam = { pos: add(cam.pos, 0, 1.1, 0), look: add(cam.look, 0, 1.15, 0), fov: 50, roll: 0 };
      return { light: "bakerloo", dof: 0.1, focus: head(Pa), cam: c2, train: { z: 22 }, people: [P("pass1", Pa, "smile", -0.4, { heading: PI })],
        subjects: [["the train", Tb(STA.x + 0.4, 2.0, 38), 0.6], ["the name board", Tb(STA.x + 3.2, 2.7, 44), 0.3], ["a passenger", head(Pa), 0.25]] }; }
    if (f < HOOK_WHIPS[1]) { const C = Lt(2, 2.2);
      const cam = move({ pos: add(C, 0.35, 1.6, -3.4), look: add(C, 0.1, 1.4, 0), fov: 44 }, { pos: add(C, -0.1, 1.6, -3.4), look: add(C, 0.0, 1.4, 0), fov: 44 }, f, 44, 104);
      return { light: "london", dof: 0.25, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { heading: PI })], subjects: [["Yerkes", head(C), 0.25]] }; }
    const C = Rm(CELLBED.x - 0.3, CELLBED.y + 0.08, CELLBED.z - CELLBED.w / 2 - 0.02);
    const cam = move({ pos: Rm(0.9, 1.5, -1.9), look: Rm(0.5, 0.95, 3.3), fov: 46 }, { pos: Rm(0.55, 1.5, -1.9), look: Rm(0.45, 0.95, 3.3), fov: 46 }, f, 105, s.b);
    return { light: "cell", dof: 0.15, focus: add(C, 0, 0.9, 0), cam, people: [P("convict", C, "nervous", 0.2, { mode: "sit", seated: true, onBoard: true, heading: PI })],
      subjects: [["Yerkes", add(C, 0, 0.9, 0), 0.25]] };
  },
  // His name was Charles Tyson Yerkes.: by the Thames, front on, a calm sure face, the top hat; a slow slide
  name: (s, f) => { const C = Lt(-6, 1.6);
    const cam = slide(s, f, add(C, 0.1, 1.5, -3.2), add(C, 0.0, 1.45, 0.5), 0.5, 46);
    return { light: "london", dof: 0.25, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { heading: PI })], subjects: [["Yerkes", head(C), 0.25]] }; },
  // In 1871, he was a Philadelphia broker: the broker's office (its sign), young Yerkes holding up a city bond
  broker: (s, f) => { const C = Rm(-0.4, 0, 1.8);
    const cam = slide(s, f, Rm(-0.9, 1.32, -2.8), Rm(-0.5, 1.2, 1.8), 0.3, 46);
    const H = held(cam, C, "bond", 1.0);
    return { light: "broker", dof: 0.2, focus: head(C), cam, people: [P("yerkes", C, "smile", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      roomSign: ROOMSIGN("BANKER & BROKER", "PHILADELPHIA", 0.3, 2.45, 1.4), subjects: [["young Yerkes", head(C), 0.25], ["the bond", H.card.p, 0.05]] }; },
  // ...broker selling the city's bonds.: he hands a bond to a client, both men's hands on it, the window behind (another side)
  sell: (s, f) => { const Y = Rm(1.3, 0, 1.9), Cl = Rm(2.4, 0, 2.0);
    const cam = slide(s, f, Rm(3.5, 1.45, -3.0), Rm(1.75, 1.25, 2.0), 0.2, 50);
    const S2 = swap(cam, Y, Cl, "bond", 1.12, 0.9);
    return { light: "broker", dof: 0.2, focus: head(L3(Y, Cl, 0.5)), cam, people: [P("yerkes", Y, "smile", -0.4, { hw: [S2.a], heading: PI }), P("client", Cl, "smile", 0.4, { hw: [S2.b], heading: PI })], cards: [S2.card], grips: [S2.a, S2.b],
      subjects: [["young Yerkes", head(Y), 0.25], ["the buyer", head(Cl), 0.25], ["the bond", S2.card.p, 0.05]] }; },
  // Then the Great Chicago Fire set off a panic,: a clerk holds up the evening paper (CHICAGO IN FLAMES), Yerkes beside him
  // worried, looking at it
  fire: (s, f) => { const K = Rm(-0.2, 0, 1.7), Y = Rm(-1.15, 0, 2.0);
    const cam = slide(s, f, Rm(-0.6, 1.3, -2.9), Rm(-0.75, 1.18, 1.8), 0.2, 52);
    const H = held(cam, K, "news", 1.0);
    return { light: "broker", dof: 0.2, focus: H.card.p, cam, people: [P("clerk", K, "nervous", 0, { hw: H.hw, heading: PI }), P("yerkes", Y, "nervous", -0.6, { heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the paper", H.card.p, 0.06], ["young Yerkes", head(Y), 0.25]] }; },
  // ...and he couldn't pay the city what he owed.: the city's treasury man holds the ledger out to him; Yerkes, empty-handed, worried
  owe: (s, f) => { const O = Rm(0.5, 0, 1.6), Y = Rm(1.55, 0, 1.75);
    const cam = slide(s, f, Rm(2.1, 1.0, -2.6), Rm(0.95, 1.25, 1.7), 0.2, 54, 0.1);
    const H = held(cam, O, "ledger", 1.0);
    return { light: "broker", dof: 0.2, focus: head(Y), cam, people: [P("official", O, "firm", -0.3, { hw: H.hw, heading: PI }), P("yerkes", Y, "nervous", 0.5, { heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the treasury man", head(O), 0.25], ["young Yerkes", head(Y), 0.25], ["the ledger", H.card.p, 0.05]] }; },
  // He was convicted of larceny and sentenced to 33: the courtroom: the judge standing at his bench holding up the sentence;
  // Yerkes before the bench, worried (three-quarter, his face to us)
  court: (s, f) => { const J = Rm(0.15, 1.3, BENCH.z + 0.45), Y = Rm(-0.45, 0, 2.05);
    const cam = slide(s, f, Rm(-0.3, 1.7, -2.1), Rm(-0.05, 1.68, 2.4), 0.12, 60);
    const H = held(cam, J, "sentence", 0.95);
    return { light: "court", dof: 0.15, focus: head(J), cam, people: [P("judge", J, "firm", 0, { hw: H.hw, heading: PI, y0: 1.3 }), P("yerkes", Y, "nervous", 0.6, { heading: PI })], cards: [H.card], grips: H.grips,
      roomSign: ROOMSIGN("COURT", "PHILADELPHIA", 0.9, 2.75, 1.1), subjects: [["the judge", head(J), 0.25], ["the sentence", H.card.p, 0.05], ["Yerkes", head(Y), 0.25]] }; },
  // ...months in Eastern State Penitentiary.: the prison's front: the stone wall, the gatehouse, its name over the gate; a slow
  // rise (the name says the caption's words)
  gate: (s, f) => { const g = Pr(0, PRISON.z);
    const cam = move({ pos: add(g, 8, 1.6, -26), look: add(g, 0.8, 5.4, 0), fov: 46 }, { pos: add(g, 6, 2.6, -26), look: add(g, 0.6, 5.6, 0), fov: 46 }, f, s.a, s.b);
    return { light: "philly", dof: 0, focus: add(g, 0, 6, 0), cam, shadowR: 60, subjects: [["the gate", add(g, 0, 4.4, -1.8), 0.6], ["the prison's name", add(g, 0, 8.4, -1.6), 0.5]] }; },
  // He walked out after seven, with a pardon.: outside the gate, Yerkes in his own coat again, holding up the pardon, relieved;
  // the gate and wall behind him
  pardon: (s, f) => { const C = Pr(-1.2, PRISON.z - 7);
    const cam = slide(s, f, add(C, 0.7, 1.15, -4.2), add(C, -0.35, 1.5, 2.0), 0.35, 50, 0.15);
    const H = held(cam, C, "pardon", 1.08);
    return { light: "philly", dof: 0.15, focus: head(C), cam, people: [P("yerkes", C, "relief", 0, { hw: H.hw, heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["Yerkes", head(C), 0.25], ["the pardon", H.card.p, 0.05]] }; },
  // So he started over in Chicago, buying up street railways: on a Chicago street, Yerkes in his top hat with his hand on a
  // street-railway car standing at his side; the elevated's columns and brick blocks behind
  chicago: (s, f) => { const C = Ch(2.6, 2.95);
    const cam = slide(s, f, Ch(11.5, 3.6) as V3, Ch(0, 4.15) as V3, 0.3, 50);
    const c2: Cam = { ...cam, pos: [cam.pos[0], 1.6, cam.pos[2]], look: [cam.look[0], 1.75, cam.look[2]] };
    const hand: V3 = add(C, -0.1, 1.05, 0.3);
    return { light: "chicago", dof: 0.1, focus: head(C), cam: c2, scar: { x: -2.6 }, people: [P("yerkes", C, "smile", -0.3, { hw: [hand], heading: PI / 2 - 0.25 })],
      subjects: [["Yerkes", head(C), 0.25], ["the street car", St(BLK.CHI + 2.3, 1.8, CHI.carZ), 0.3]] }; },
  // ...and ringing downtown with the elevated Loop.: low under the elevated, looking up along it: a train of the Loop running
  // overhead on its steel, Yerkes in the street beside a column, looking up at it
  loop: (s, f) => { const C = Ch(0.15, -12.6), u = u01(s, f);
    const cam = slide(s, f, Ch(0, -16) as V3, Ch(0, 14) as V3, 0.3, 50);
    const c2: Cam = { ...cam, pos: [cam.pos[0], 1.0, cam.pos[2]], look: [cam.look[0], 4.0, cam.look[2]] };
    return { light: "chicago", dof: 0, focus: St(BLK.CHI, CHI.elY + 1.5, CHI.elZ), cam: c2, el: { x: 6 - 10 * u }, elCrop: true, people: [P("yerkes", C, "smile", 0.4, { heading: PI })],
      subjects: [["the elevated car", St(BLK.CHI + 6 - 10 * u, CHI.elY + 1.8, CHI.elZ - 1.3), 1.0], ["Yerkes", head(C), 0.25]] }; },
  // When Chicago turned against him, he sold out: two Chicagoans with a placard against his fifty-year franchise, angry-worried;
  // the elevated behind them
  protest: (s, f) => { const A1 = Ch(-20.6, 2.0), A2 = Ch(-19.5, 2.2);
    const cam = slide(s, f, Ch(-20.1, -2.4) as V3, Ch(-20.1, 2.0) as V3, 0.25, 56);
    const c2: Cam = { ...cam, pos: [cam.pos[0], 1.25, cam.pos[2]], look: [cam.look[0], 1.32, cam.look[2]] };
    const H = held(c2, L3(A1, A2, 0.5), "placard", 1.05);
    return { light: "chicago", dof: 0.15, focus: H.card.p, cam: c2, people: [P("worker1", A1, "set", 0.2, { hw: [H.hw[0]], heading: PI }), P("worker2", A2, "set", -0.2, { hw: [H.hw[1]], heading: PI })], cards: [H.card], grips: H.grips,
      subjects: [["the placard", H.card.p, 0.08], ["a protester", head(A1), 0.25], ["a protester", head(A2), 0.25]] }; },
  // ...and sailed for London.: on the quay beside a steamship, Yerkes in his top hat walking in profile to the gangway
  ship: (s, f) => { const u = u01(s, f), C = Qy(3.4 + 1.6 * u, 3.2);
    const c2: Cam = { pos: [C[0] - 0.9, 1.0, Qy(0, -2.6)[2]], look: [C[0] + 0.6, 1.1, Qy(0, 9)[2]], fov: 62, roll: 0 };
    return { light: "philly", dof: 0, focus: head(C), cam: c2, shadowR: 50, people: [P("yerkes", C, "smile", 0, { side: { phase: (f * 0.035) % 1, mirror: false, stride: 0.8 } })],
      subjects: [["Yerkes", head(C), 0.25], ["the ship", St(BLK.QUAY + 3, 3, 8.6), 2]] }; },
  // From 1900, he took over stalled tube schemes:: in a half-dug tube tunnel at its stopped shield, Yerkes and the engineer
  // looking over the tunnel plan held between them, a lamp on the tip wagon
  tunnel: (s, f) => { const Y = Tb(TUN.x - 0.32, 0, TUN.face - 8.2), E = Tb(TUN.x + 0.45, 0, TUN.face - 8.0);
    const cam = slide(s, f, Tb(TUN.x + 0.1, 1.45, TUN.face - 11.6), Tb(TUN.x - 0.05, 1.28, TUN.face - 7.6), 0.15, 58);
    const S2 = swap(cam, Y, E, "plan", 1.05, 0.62);
    return { light: "dig", dof: 0.15, focus: head(L3(Y, E, 0.5)), cam, people: [P("yerkes", Y, "smile", -0.3, { hw: [S2.a], heading: PI }), P("engineer", E, "smile", 0.3, { hw: [S2.b], heading: PI })], cards: [S2.card], grips: [S2.a, S2.b],
      subjects: [["Yerkes", head(Y), 0.25], ["the engineer", head(E), 0.25], ["the plan", S2.card.p, 0.08]] }; },
  // Baker Street and Waterloo, / Piccadilly, / Hampstead.: the dig going on again: two navvies at the shield's face, one with a
  // spade into the clay, one holding the lamp up; the camera moves along the tunnel toward them
  schemes: (s, f) => { const N1 = Tb(TUN.x - 0.3, 0, TUN.face - 1.4), N2 = Tb(TUN.x + 0.42, 0, TUN.face - 2.0), lampP: V3 = add(N2, 0.18, 0.8, -0.24);
    const cam = move({ pos: Tb(TUN.x + 0.15, 1.5, TUN.face - 6.8), look: Tb(TUN.x, 1.3, TUN.face) }, { pos: Tb(TUN.x - 0.05, 1.45, TUN.face - 5.7), look: Tb(TUN.x, 1.3, TUN.face) }, f, s.a, s.b);
    cam.fov = 54;
    return { light: "dig", dof: 0.1, focus: head(N1), cam, lamp: lampP, people: [P("navvy1", N1, "set", 0.3, { heading: PI, hw: [add(N1, 0.2, 1.0, 0.25), add(N1, -0.2, 1.0, 0.25)] }), P("navvy2", N2, "smile", -0.3, { heading: PI, hw: [add(lampP, 0, 0.18, 0)] })],
      subjects: [["a navvy", head(N1), 0.25], ["the shield", Tb(TUN.x, 1.0, TUN.face - 0.2), 0.5]] }; },
  // He electrified the steam-hauled District Railway,: a District platform (its name boards say the line), an electric train in,
  // Yerkes in his top hat on the platform, his hand on the car's side
  district: (s, f) => { const C = Pf(0.55, 34);
    const cam = slide(s, f, Pf(1.3, 29.8), Pf(0.0, 34.5), 0.4, 50);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.6, 0), look: add(cam.look, 0, 1.35, 0) };
    return { light: "district", dof: 0.1, focus: head(C), cam: c2, train: { z: 20 }, people: [P("yerkes", C, "smile", -0.4, { heading: PI, hw: [add(C, -0.42, 1.05, 0)] })],
      subjects: [["Yerkes", head(C), 0.25], ["the train", Tb(STA.x + 0.4, 2.0, 46), 0.6]] }; },
  // ...and beside the Thames he built Lots Road,: from the embankment across the river to the power station and its chimneys,
  // Yerkes at the parapet looking over at it
  lots: (s, f) => { const C = Lt(4.5, 4.4);
    const cam = slide(s, f, Lt(6.5, -3.5) as V3, Lt(-2, 140) as V3, 3, 40);
    const c2: Cam = { ...cam, pos: [cam.pos[0], 2.3, cam.pos[2]], look: [cam.look[0], 26, cam.look[2]] };
    void C;
    return { light: "london", dof: 0, focus: Lt(0, 140), cam: c2, shadowR: 70,
      subjects: [["the power station", St(BLK.LOTS, 20, LOTS.st), 6]] }; },
  // ...for a short time the biggest power station in Europe.: on the station's own forecourt, low, looking up past a workman at
  // its door to the brick front and the chimneys (a size cue)
  big: (s, f) => { const Wk = Lt(-12, LOTS.st - 3.0);
    const low = { pos: add(Lt(-12.5, LOTS.st - 8.5), 0, 0.9, 0), look: add(Lt(-12.1, LOTS.st + 20), 0, 5.2, 0), fov: 62 };
    const c2 = move({ ...low, pos: add(low.pos, 0.15, 0, -1.0) }, low, f, s.a, s.b);
    return { light: "london", dof: 0, focus: head(Wk), cam: c2, shadowR: 60, people: [P("engineer", Wk, "smile", 0.3, { heading: PI })],
      subjects: [["the workman", head(Wk), 0.25]] }; },
  // But the borrowing piled up.: the London office: the piles of papers growing on the table, Yerkes behind it, worried
  debt: (s, f) => { const C = Rm(TABLE.x + 0.1, 0, TABLE.z + 0.75), u = u01(s, f);
    const cam = slide(s, f, Rm(-0.35, 1.55, -1.9), Rm(-0.12, 1.15, TABLE.z), 0.12, 58);
    return { light: "office", dof: 0.15, focus: Rm(TABLE.x, TABLE.y + 0.2, TABLE.z), cam, stack: 0.15 + 0.85 * smooth(u * 1.2), people: [P("yerkes", C, "nervous", 0, { heading: PI })],
      roomSign: ROOMSIGN("UNDERGROUND ELECTRIC", "RAILWAYS OF LONDON", 0.95, 2.22, 1.4),
      subjects: [["Yerkes", head(C), 0.25], ["the papers", Rm(TABLE.x, TABLE.y + 0.25, TABLE.z), 0.2]] }; },
  // On December 29, 1905,: the Waldorf-Astoria's front at night, its windows lit, its name over the entrance; a slow, still rise
  waldorf: (s, f) => { const e = Wa(0, WAL.z);
    const cam = move({ pos: add(e, -8, 1.8, -34), look: add(e, -1, 6.2, 0), fov: 46 }, { pos: add(e, -7, 2.4, -34), look: add(e, -1, 6.8, 0), fov: 46 }, f, s.a, s.b);
    return { light: "night", dof: 0, focus: add(e, 0, 8, 0), cam, sun: [0.3, 0.7, -0.6], subjects: [["the hotel", add(e, 0, 10, -0.2), 2], ["its name", add(e, 0, 5.6, -0.4), 0.4]] }; },
  // ...he died at the Waldorf-Astoria in New York.: the entrance under its name, the doorman standing by it with his cap in his
  // hands, solemn (no one else; nothing of the death itself)
  died: (s, f) => { const D2 = Wa(1.4, WAL.z - 2.6);
    const cam = slide(s, f, Wa(2.4, WAL.z - 8.0) as V3, Wa(0.9, WAL.z) as V3, 0.4, 48);
    const c2: Cam = { ...cam, pos: [cam.pos[0], 1.45, cam.pos[2]], look: [cam.look[0], 1.7, cam.look[2]] };
    return { light: "night", dof: 0.05, focus: head(D2), cam: c2, sun: [0.3, 0.7, -0.6], people: [P("doorman", D2, "firm", 0, { heading: PI, hw: [add(D2, -0.15, 0.86, -0.2), add(D2, 0.15, 0.86, -0.2)] })],
      subjects: [["the doorman", head(D2), 0.25]] }; },
  // Not one of his tube lines had opened.: an unfinished station, its walls tiled but no boards, no train, no passengers:
  // one navvy with his lamp looking along the empty platform
  empty: (s, f) => { const N = Pf(1.2, 40), lampP: V3 = add(N, -0.05, 0.75, -0.25);
    const cam = slide(s, f, Pf(1.0, 35), Pf(1.0, 41), 0.25, 50);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.55, 0), look: add(cam.look, -0.4, 1.3, 0) };
    return { light: "empty", dof: 0.1, focus: head(N), cam: c2, lamp: lampP, people: [P("navvy1", N, "firm", -0.3, { heading: PI, hw: [add(lampP, 0, 0.18, 0)] })],
      subjects: [["the navvy", head(N), 0.25], ["the empty track", TRK(0.6, 58), 0.5]] }; },
  // His estate was sold off to pay his debts.: an auction room: the auctioneer at his rostrum with the gavel raised, a painting on
  // the easel, two bidders, one with her hand up
  auction: (s, f) => { const Au = Rm(-0.3, 0, 2.3), B2 = Rm(0.55, 0, 0.9), u = u01(s, f), gp: V3 = add(Au, -0.42, 1.35 + 0.12 * Math.sin(u * PI * 3), -0.25);
    const cam = slide(s, f, Rm(0.3, 1.55, -2.4), Rm(0.3, 1.3, 2.2), 0.08, 58);
    return { light: "auction", dof: 0.15, focus: head(Au), cam, gavel: { p: gp, tilt: 0.3 }, roomSign: ROOMSIGN("AUCTION", "TODAY", 0.35, 2.6, 1.1),
      people: [P("auctioneer", Au, "smile", 0.3, { heading: PI, hw: [add(gp, 0, 0.0, 0)] }), P("bidder2", B2, "smile", -0.6, { heading: PI * 0.75, wave: 1 })],
      subjects: [["the auctioneer", head(Au), 0.25], ["the painting", Rm(EASEL.x, 1.35, EASEL.z - 0.1), 0.2]] }; },
  // Ten weeks later, the Bakerloo opened.: the Baker Street platform, the train in, passengers boarding, the guard by the door
  bakerloo: (s, f) => { const Gd = Pf(0.5, 33), P1 = Pf(1.05, 35.5);
    const cam = slide(s, f, Pf(1.3, 29.0), Pf(-0.1, 36), 0.35, 50);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.75, 0), look: add(cam.look, 0, 1.25, 0) };
    return { light: "bakerloo", dof: 0.1, focus: head(Gd), cam: c2, train: { z: 20 }, people: [P("guard", Gd, "smile", -0.3, { heading: PI }), P("pass1", P1, "smile", -0.6, { heading: PI })],
      subjects: [["the guard", head(Gd), 0.25], ["the train", Tb(STA.x + 0.4, 2.0, 46), 0.6]] }; },
  // Then the Piccadilly. / Then the Hampstead line, now part of the Northern.: a Piccadilly Circus platform (blue band, its
  // board) with a train in; a whip to a Hampstead platform (dark band, its board), passengers stepping off
  lines: (s, f) => { const wf = W(14, "hampstead") - 10, wfs = snap(wf);
    if (f < wfs) { const P1 = Pf(0.9, 39.5);
      const cam = slide({ a: s.a, b: wfs }, f, Pf(0.3, 35), Pf(2.3, 44), 0.25, 50);
      const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.6, 0), look: add(cam.look, 0, 1.5, 0) };
      return { light: "picc", dof: 0.1, focus: head(P1), cam: c2, train: { z: 30 }, people: [P("pass2", P1, "smile", 0.3, { heading: PI })], subjects: [["a passenger", head(P1), 0.25], ["the name board", Tb(STA.x + 3.2, 2.7, 44), 0.3]], wholes: [["the name board", Tb(STA.x + 3.1, 2.4, 42.5), Tb(STA.x + 3.3, 3.0, 45.5)]] }; }
    const P1 = Pf(0.8, 56), P2 = Pf(1.15, 60.5);
    const cam = slide({ a: wfs, b: s.b }, f, Pf(1.4, 50.5), Pf(-0.1, 58), 0.3, 50);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.6, 0), look: add(cam.look, 0, 1.5, 0) };
    return { light: "hamp", dof: 0.1, focus: head(P1), cam: c2, train: { z: 44 }, people: [P("pass1", P1, "smile", -0.3, { heading: PI }), P("pass2", P2, "smile", -0.5, { heading: PI })],
      subjects: [["a passenger", head(P1), 0.25]] }; },
  // Would you have trusted him with your money?: the guard on the Hampstead platform, right of centre, a friendly face, the
  // train behind; the quiet card high above
  end: (s, f) => { const Gd = Pf(1.4, 70);
    const cam = slide(s, f, Pf(0.9, 66.3), Pf(1.7, 70.5), 0.25, 50);
    const c2: Cam = { ...cam, pos: add(cam.pos, 0, 1.45, 0), look: add(cam.look, 0, 1.25, 0) };
    return { light: "hamp", dof: 0.05, focus: head(Gd), cam: c2, train: { z: 52 }, people: [P("guard", Gd, "smile", 0, { heading: PI })], subjects: [["the guard", head(Gd), 0.25]] }; },
};
void QUAY; void EASEL; void SH;
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip (none over the death), and inside the opening and the lines shot at their new pictures */
const WHIP = new Set(["name", "broker", "chicago", "tunnel", "district", "bakerloo"]);
export const whipAt = (s: ShotDef, f: number) => { const inner = s.g === "hook" ? HOOK_WHIPS : s.g === "lines" ? [snap(W(14, "hampstead") - 10)] : [];
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };

// ---------------- name tags and stamps (Shorts: nothing important above y = 19.6 %) ----------------
export type Item = { tail?: boolean; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const DARK = "#2f2a3a", RED = "#c0402a";
/** a pill's red second line: big enough to read on a phone */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "name", kind: "pill", text: "CHARLES TYSON YERKES", sub: "financier", f0: W(1, "charles"), f1: B("name"), y: 21, size: 70, tail: true },
  { key: "1871", kind: "stamp", text: "1871", f0: S("broker"), f1: B("broker"), x: 74, y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "33", kind: "stamp", text: "33 MONTHS", f0: S("gate"), f1: B("gate"), y: 21.5, rot: 3, bg: RED, fg: "#ffffff", size: 130 },
  { key: "7", kind: "stamp", text: "OUT AFTER 7", f0: W(5, "seven,"), f1: B("pardon"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 120 },
  { key: "loop", kind: "pill", text: "THE UNION LOOP", sub: "chicago, 1897", f0: W(6, "elevated"), f1: B("loop"), y: 21, size: 76 },
  { key: "1900", kind: "stamp", text: "1900", f0: S("tunnel"), f1: B("tunnel"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "bsw", kind: "pill", text: "BAKER STREET & WATERLOO", f0: S("schemes"), f1: W(8, "piccadilly,"), y: 21, size: 62 },
  { key: "picc", kind: "pill", text: "PICCADILLY", f0: W(8, "piccadilly,"), f1: W(8, "hampstead."), y: 21, size: 76 },
  { key: "hamp", kind: "pill", text: "HAMPSTEAD", f0: W(8, "hampstead."), f1: B("schemes"), y: 21, size: 76 },
  { key: "lots", kind: "pill", text: "LOTS ROAD", sub: "power station", f0: W(9, "lots"), f1: B("lots"), y: 21, size: 80 },
  { key: "died", kind: "stamp", text: "DEC. 29, 1905", f0: S("waldorf"), f1: B("waldorf"), y: 21.5, rot: -3, bg: DARK, fg: "#ffffff", size: 110 },
  { key: "1906", kind: "stamp", text: "MARCH 1906", f0: W(14, "bakerloo"), f1: B("bakerloo"), y: 21.5, rot: 3, bg: DARK, fg: "#ffffff", size: 120 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = i.text.length, fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption words that something on screen already says are left out of the captions: the prison's name over its gate, the
 *  District's name boards, */
export const CAPTION_MUTE: [number, number][] = [[Wc(4, "eastern"), B("gate")], [Wc(9, "district"), B("district")]];
void CHI; void head;
