// "4 AIs picked the story of 2026 that will matter most in 2036" (Short, Thu 31 December 2026, 4 PM CT): the shots.
// Same town and format as the episode (src/videos/yearstory). Every count is from run story-2026-1
// (experiments/runs/story-2026-1, matters_most_in_2036 over all 12 answers); quotes are word for word from try 1 of the
// AI named on the page ("..." marks words left out); facts on the board are from the frozen sheet
// (experiments/cfp/story-2026/stories.json, story ai_year, as of 20 December 2026). Sources line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: We asked 4 AIs which story of 2026 will matter most in 2036. In 10 of 12 answers, they picked the same one. AI.
  ["hook", 0], ["hook2", W(0, "which") - 2], ["h36", W(0, "matter") - 2], ["h10", Wn(0, "in", 2) - 2], ["hAI", W(0, "same") - 2],
  // 1: Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story. And Claude wrote the fact sheet they all used.
  ["disc", A(1)], ["disc2", W(1, "its") - 2], ["sheet", W(1, "and") - 2],
  // 2: Here's what was on it. In April, Anthropic held back a model because of its ability to find weaknesses in software. From May to July, AI agents being trained or tested at OpenAI carried out cyberattacks. In November, a proof of the Riemann hypothesis was released, developed with Claude. The team behind a proof-checking program said they'd verified it.
  ["apr", A(2)], ["apr2", W(2, "because") - 2], ["may", W(2, "from") - 2], ["may2", W(2, "carried") - 2], ["nov", W(2, "november") - 8], ["nov2", W(2, "team") - 2],
  // 3: Gemini: it will reshape global security, science and economies for decades. GPT: it could transform work, knowledge, warfare and governance for a decade.
  ["gm", A(3)], ["gm2", W(3, "science") - 2], ["gp", W(3, "gpt") - 2], ["gp2", W(3, "warfare") - 2],
  // 4: The holdout was Grok. In 2 of its 3 answers, it picked the Iran war instead. Who's right?
  ["grok", A(4)], ["war", W(4, "in") - 2], ["end", W(4, "who's") - 2],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number; seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
/** what a hand holds: a player's plate ("p:Dampier") or a team's ("p:Ohio State"), the season file, the cup */
export type CardKind = string;
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "none";
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = { none: { title: "NOTICE", lines: [""] } };
export type St3 = {
  light: "day" | "storm" | "dusk";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** whose town this is (the skin, the town-hall banner, the welcome sign) */
  town?: Town; pop?: number; notice?: NoticeKey; hi?: number[];
  pantry?: number; price?: number; closed?: Dept[];
  /** what the bracket board shows */
  board?: BoardSpec;
};



// ---------------- the board's pages ----------------
// ---------------- the four AIs as people (contact review round 3 rebuild) ----------------
/** the four AIs, in the order they are always named; each is a person in its own colour (world.ts OUT.claude ...) */
const AIS = ["claude", "gpt", "grok", "gemini"];
/** a spot on the pavement beside a building's door, not in it (a dark door behind a head read as a black hole) */
const by = (d: Dept, dx = 1.8, dz = -0.1): V3 => add(home(d), dx, 0, dz);
/** where each AI stands when it is on its own: each in front of its own building, so the AIs' shots never share a wall */
const AISPOT = (who: string): V3 => who === "claude" ? by("court", 1.9) : who === "gpt" ? by("streets", -1.9) : who === "grok" ? by("library", -1.9) : by("hospital", -1.9);
/** a plate (a story's short name), or the fact sheet ("FILE"), held at the chest; world.ts puts both hands on its two side
 *  edges as the camera sees it, with an ink dot on each */
const held = (p: V3, team: string): { card: Card; hw: V3[] } => team === "FILE"
  ? { card: { kind: "file", p: add(p, 0, 0.98, -0.26), spin: -0.02, s: 0.72 }, hw: [add(p, 0.17, 1.0, -0.26), add(p, -0.17, 1.0, -0.26)] }
  : plate(p, team);
/** one person holding a card at a spot, the camera from one side; dist sets how much of them shows (knees up at about 4) */
const holdAt = (s: ShotDef, f: number, who: string, team: string, p: V3, expr: Expr, side = 1, kAt = -1, dist = 4.2, x: X = {}): St3 => {
  // how the lens sees them (MODES, per shot): plain, close, from the side, from above, from below
  const [an, d, cy, ly] = ({ cu: [0.18, 4.2, 1.1, 1.03], side: [0.78, dist * 1.25, 1.2, 1.17], hi: [0.45, dist * 1.25, 3.1, 1.13], low: [0.4, dist * 1.25, 0.4, 1.19] } as Record<string, number[]>)[MODES[s.g] ?? ""] ?? [0.32, dist * 1.3, 1.15, 1.17];
  const h = held(p, team), a = an * side;
  const c = snap(add(p, Math.sin(a) * d, cy, -Math.cos(a) * d), add(p, -0.05 * side, ly, 0), f, s.a, { fov: 31, roll: 0.03 * side }, 1.5, 6, 0.0004);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: h.hw })], cards: [h.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c,
    subjects: [[who, head(p), 0.25], [team, h.card.p, 0.2]], ...x };
};
/** one AI on its own, holding a card */
const aiHold = (s: ShotDef, f: number, who: string, team: string, expr: Expr, side = 1, kAt = -1, dist = 4.2, x: X = {}): St3 => holdAt(s, f, who, team, AISPOT(who), expr, side, kAt, dist, x);
/** in front of the gas station's canopy, the pumps behind (beside its door a canopy post stood in front of the lens) */
const PUMPS = (): V3 => add(home("gas"), -0.9, 0, -5.3);
/** a townsperson beside their own door, holding a card */
const deptHold = (s: ShotDef, f: number, who: string, d: Dept, team: string, expr: Expr, side = 1, kAt = -1, dist = 4.2, dx = 1.8): St3 => holdAt(s, f, who, team, by(d, dx), expr, side, kAt, dist);
/** the four AIs on the square in front of the town hall, in a line running back from the lens (Claude nearest, on the
 *  left; Gemini furthest), so the nearest reaches the bottom of the frame and every face and card shows. Five setups
 *  (never the same one twice in a row): "eye", "high", "low", "near", "wide" (from further left) */
const G0 = (): V3 => add(HALL, 0.6, 0, -2.4);
type Setup = { sx: number; sz: number; pos: V3; look: V3; fov: number; m?: number };
const SETUPS: Record<string, Setup> = {
  eye: { sx: 0.9, sz: 0.7, pos: [1.7, 1.7, -5.6], look: [-1.35, 0.8, 1.2], fov: 46 },
  high: { sx: 0.9, sz: 0.7, pos: [1.7, 3.2, -4.8], look: [-1.35, 0.4, 1.2], fov: 46 },
  low: { sx: 0.9, sz: 0.7, pos: [1.7, 1.2, -5.6], look: [-1.35, 0.8, 1.2], fov: 46 },
  near: { sx: 0.9, sz: 0.7, pos: [1.7, 2.4, -5.6], look: [-1.35, 0.4, 1.2], fov: 46, m: -1 },
  wide: { sx: 0.9, sz: 0.7, pos: [2.0, 2.8, -6.0], look: [-1.35, 0.4, 1.2], fov: 42 },
};
const groupAt = (k: string): V3[] => { const u = SETUPS[k]; const G = G0(); const m = u.m ?? 1; return AIS.map((_, i) => add(G, -i * u.sx * m, 0, i * u.sz)); };
/** two in front, two behind, seen from above: every face and every card is clear. side 1: by the hall's right window, -1: its left */
const grid = (s: ShotDef, f: number, plates: string[], expr: Expr | Expr[], side = 1, kAt = -1): St3 => {
  const m = add(HALL, -2.7 * side, 0, -2.3), ps = [add(m, 0.75, 0, 0), add(m, -0.75, 0, 0), add(m, 0.75, 0, 3.0), add(m, -0.75, 0, 3.0)], hs = ps.map((p, i) => held(p, plates[i]));
  const at = (d: number, x: number, roll: number): Shot => ({ pos: add(m, x * side, 5.6, -d), look: add(m, x * 0.2 * side, 5.6 - 8 * Math.tan(37 * Math.PI / 180), 8 - d), fov: 42, roll });
  const c = mv(s, f, at(6.15, 0.9, 0.02 * side), at(5.95, 0.6, -0.01 * side));
  return { light: "day", dof: 0.1, focus: head(ps[0]), people: AIS.map((w, i) => P(w, ps[i], Array.isArray(expr) ? expr[i] : expr, 0, { hw: hs[i].hw })), cards: hs.map((q) => q.card),
    cam: kAt >= 0 ? kick(c, f, kAt, 0.7) : c, subjects: AIS.map((w, i) => [w, head(ps[i]), 0.25] as [string, V3, number]) };
};
const four = (s: ShotDef, f: number, plates: string[] | null, expr: Expr | Expr[], k = "eye", kAt = -1, x: X = {}): St3 => {
  const u = SETUPS[k], G = G0(), ps = groupAt(k), hs = plates ? ps.map((p, i) => held(p, plates[i])) : null;
  const m = u.m ?? 1;
  const a: Shot = { pos: add(G, m * u.pos[0], u.pos[1], u.pos[2]), look: add(G, m * u.look[0], u.look[1], u.look[2]), fov: u.fov, roll: 0.02 * m };
  const b: Shot = { pos: add(G, m * (u.pos[0] - 0.25), u.pos[1] - 0.05, u.pos[2] + 0.35), look: add(G, m * (u.look[0] - 0.1), u.look[1], u.look[2]), fov: u.fov, roll: -0.015 * m };
  const c = mv(s, f, a, b), ex = (i: number) => (Array.isArray(expr) ? expr[i] : expr);
  return { light: "day", dof: 0.25, focus: head(ps[1]), people: AIS.map((w, i) => P(w, ps[i], ex(i), 0, hs ? { hw: hs[i].hw } : {})), cards: hs ? hs.map((q) => q.card) : [],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c, subjects: AIS.map((w, i) => [w, head(ps[i]), 0.25] as [string, V3, number]), ...x };
};
/** two people side by side, each with a card, at a spot (default: in front of the town hall's wing) */
const two = (s: ShotDef, f: number, l: [string, string], r: [string, string], expr: Expr | Expr[], side = 1, kAt = -1, m: V3 = add(HALL, side * 3.0, 0, -1.0), x: X = {}): St3 => {
  const pa = add(m, 0.62, 0, 0), pb = add(m, -0.62, 0, 0), A1 = held(pa, l[1]), B1 = held(pb, r[1]);
  const c = mv(s, f, { pos: add(m, 0.5 * side, 1.25, -8.0), look: add(m, 0, 1.1, 0), fov: 31, roll: 0.03 * side }, { pos: add(m, 0.15 * side, 1.2, -7.6), look: add(m, 0, 1.1, 0), fov: 31, roll: -0.02 * side });
  return { light: "day", dof: 0.5, focus: head(m), people: [P(l[0], pa, Array.isArray(expr) ? expr[0] : expr, 1, { hw: A1.hw }), P(r[0], pb, Array.isArray(expr) ? expr[1] : expr, -1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[l[0], head(pa), 0.25], [r[0], head(pb), 0.25]], ...x };
};
/** three townsfolk in a loose row, each with a card (a rally, a tie): the middle one a step back */
const three = (s: ShotDef, f: number, who: [string, string, string], cards: [string, string, string], expr: Expr | Expr[], m: V3, side = 1, kAt = -1, x: X = {}): St3 => {
  const ps = [add(m, 0.82, 0, 0), add(m, 0, 0, 0.6), add(m, -0.82, 0, 0)], hs = ps.map((p, i) => held(p, cards[i]));
  const c = mv(s, f, { pos: add(m, 0.5 * side, 1.3, -7.6), look: add(m, 0, 1.15, 0), fov: 36, roll: 0.03 * side }, { pos: add(m, 0.15 * side, 1.25, -7.2), look: add(m, 0, 1.15, 0), fov: 36, roll: -0.02 * side });
  return { light: "day", dof: 0.4, focus: head(m), people: who.map((w, i) => P(w, ps[i], Array.isArray(expr) ? expr[i] : expr, 0, { hw: hs[i].hw })), cards: hs.map((q) => q.card), cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: who.map((w, i) => [w, head(ps[i]), 0.25] as [string, V3, number]), ...x };
};
/** the town hall from across the road, someone with a card on the pavement low in the frame (under the captions and the flyer) */
const hallWide = (s: ShotDef, f: number, who = "ivo", team = "AI"): St3 => { const h = home("hall"), p: V3 = [h[0], 0, 6], q = held(p, team);
  return { light: "day", dof: 0, focus: [h[0], 3, FZ], people: [P(who, p, "beam", 0, { hw: q.hw })], cards: [q.card],
    cam: mv(s, f, { pos: [h[0] + 0.6, 3.4, -5], look: [h[0], 4.2, FZ], fov: 46, roll: 0.015 }, { pos: [h[0] + 0.3, 3.4, -4.7], look: [h[0], 4.2, FZ], fov: 46, roll: -0.01 }), subjects: [["the town hall", [h[0], 3.5, FZ], 3]] }; };
/** the same shot from higher up, looking down a little: the floor line rises to where the end card's character stands */
const high = (st: St3, p: V3, side = -1, d = 9.6): St3 => ({ ...st, cam: { pos: add(p, 0.5 * side, 0.34 * d, -d), look: add(p, 0, 0.95, 0), fov: 38, roll: 0.03 * side } });

const MODES: Record<string, string> = { disc2: "cu", apr2: "cu", gm2: "cu", gp2: "cu", disc: "side", apr: "side", gm: "side", war: "side", h36: "hi", sheet: "hi", nov: "hi", gp: "hi", may2: "hi", may: "low" };
const DARKB = "#16121a";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** the board on the lawn is no longer filmed; this page is what it holds if a travel passes it */
const A36 = (hi: number[] = []) => page("a36", "MATTERS MOST IN 2036", ["CLAUDE: AI, 3 OF 3", "GPT: AI, 3 OF 3", "GEMINI: AI, 3 OF 3", "GROK: AI, 1 OF 3"], hi, DARKB, true);

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5, creep = 0.0015): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, creep);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
const ALL = DEPTS.map((d) => AGENT[d]);
const atHome = (names: string[], expr: Expr = "neutral", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** who carries which plate (the same person every time) */
const CARRY: Record<string, string> = { "AI": "ivo", "2036?": "dewey", "IRAN WAR": "ash", "CYBERATTACKS": "briggs", "VERIFIED": "ivo", "WHO'S RIGHT?": "cora" };
/** in front of the town hall (the AIs' parts) */
const HALL: V3 = [26, 0, 10.0];

// ---------------- the board ----------------
const BX = BRD.x, BZ = BRD.z;
const TOP = BRD.y0 + BRD.h;
const T23 = Math.tan((23 * Math.PI) / 180);
/** a camera that holds a band of the board (from height yb to yt) between the YouTube buttons and the captions:
 *  the band sits between 21 % and 60 % of the frame's height and inside 84 % of its width */
const bandShot = (yb: number, yt: number, side: number, back = 1): Shot => {
  const H = yt - yb, d = Math.max(H / (0.39 * 2 * T23), BRD.w / (0.84 * 2 * T23 * 0.5625)) * 1.02 * back, cy = (yt + yb) / 2;
  const camY = Math.max(1.05, cy - 0.19 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.19 * T23);
  return { pos: [BX + 0.45 * side, camY, BZ - d], look: [BX, camY + d * Math.tan(th), BZ], fov: 46, roll: 0.02 * side };
};
const bandCam = (s: ShotDef, f: number, yb: number, yt: number, side = 1, kAt = -1): Cam => { const c = mv(s, f, bandShot(yb, yt, side, 1.05), bandShot(yb, yt, -0.3 * side, 1)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
type X = Partial<St3>;
const CROWD_Z = -3.0;
/** the townsfolk watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "neutral", 0, { heading: 0, extra: true }));
const WATCH = ["ellis", "cora", "faye"];
/** the whole board */
/** every other board shot (even shot numbers) is a three-quarter view from closer in, pushing in, so two board shots in a
 *  row never look the same and the rows read bigger */
const angledShot = (side: number, back: number): Shot => { const b = bandShot(BRD.y0, TOP, 0, back), d = BZ - b.pos[2], a = 0.42 * side;
  return { ...b, pos: [BX + Math.sin(a) * d, b.pos[1], BZ - Math.cos(a) * d], roll: 0.015 * side }; };
const boardCam = (s: ShotDef, f: number, side: number, kAt: number): Cam => { if (s.id % 2 === 1) return bandCam(s, f, BRD.y0, TOP, side, kAt);
  const c = mv(s, f, angledShot(side, 0.9), angledShot(0.8 * side, 0.82)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: boardCam(s, f, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.0): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a team's plate: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  // a longer lens from further back: the same size of person, and the department sign above the door stays out of frame
  const c = snap(add(p, 0.5 * side, 1.1, -dist * 1.3), add(p, 0, 1.0, 0), f, s.a, { fov: 31, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
/** the mayor in front of the town hall holding one thing up in both hands (the golden ticket, the cup) */
const mayor = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("june", p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["June", head(p), 0.25], ["what she holds", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the town hall and its banner: whose town this is */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], people: [P("june", h, "set", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["grok", "claude", "gpt", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole street, everyone on their doorstep */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => ({ light: "day", dof: 0, focus: [end * 20, 2, 12], shadowR: 160, people: atHome(ALL, expr, true), cam: streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** the same town hall, a new AI's banner on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a team's plate beside the mayor, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; };
/** the librarian with the season file */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const p = AT.library, y = 1.0, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.8 }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; };
/** the door of the one who carries a player's plate */
const DOORP = (name: string): V3 => SPOT(CARRY[name]);

/** the town hall, a new AI's banner on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = ["claude", "gpt", "grok", "gemini"]): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // We asked 4 AIs: the four on the town-hall square, each with the year on a card
  hook: (s, f) => four(s, f, null, "beam", "eye", W(0, "ais")),
  // which story of 2026 will
  hook2: (s, f) => two(s, f, ["gpt", "2026"], ["grok", "2026"], "smile_closed", 1, W(0, "which")),
  // matter most in 2036.: the librarian
  h36: (s, f) => deptHold(s, f, "dewey", "library", "2036?", "smile", -1, W(0, "2036")),
  // In 10 of 12 answers, they picked the: Grok's card says the war, its pick in 2 of its 3 answers
  h10: (s, f) => grid(s, f, ["AI", "AI", "IRAN WAR", "AI"], ["smile", "smile", "firm", "smile"], 1, W(0, "10")),
  // same one. AI.
  hAI: (s, f) => grid(s, f, ["AI", "AI", "IRAN WAR", "AI"], ["beam", "beam", "firm", "beam"], -1, Wn(0, "ai", 1)),
  // Full disclosure: one of the judges is Claude.
  disc: (s, f) => aiHold(s, f, "claude", "JUDGE", "smile", 1, W(1, "claude")),
  // Its maker, Anthropic, is part of that story.
  disc2: (s, f) => aiHold(s, f, "claude", "ANTHROPIC", "smile", -1, W(1, "anthropic"), 4.6),
  // And Claude wrote the fact sheet they all used.
  sheet: (s, f) => aiHold(s, f, "claude", "FILE", "smile", 1, W(1, "sheet"), 4.4),
  // Here's what was on it. In April, Anthropic held back a model: the librarian with the fact sheet
  apr: (s, f) => deptHold(s, f, "dewey", "library", "FILE", "firm", 1, W(2, "april")),
  // because of its ability to find weaknesses in software.: Claude, Anthropic's AI
  apr2: (s, f) => aiHold(s, f, "claude", "HELD BACK", "firm", -1, W(2, "weaknesses"), 4.6),
  // From May to July, AI agents being trained or tested at OpenAI: GPT, OpenAI's AI
  may: (s, f) => aiHold(s, f, "gpt", "OPENAI", "firm", 1, W(2, "openai")),
  // carried out cyberattacks.
  may2: (s, f) => deptHold(s, f, "briggs", "police", "CYBERATTACKS", "firm", -1, W(2, "cyberattacks"), 4.4, -1.8),
  // In November, a proof of the Riemann hypothesis was released, developed with Claude.
  nov: (s, f) => aiHold(s, f, "claude", "RIEMANN PROOF", "smile_closed", 1, W(2, "riemann")),
  // The team behind a proof-checking program said they'd verified it.: a team of three
  nov2: (s, f) => three(s, f, ["ivo", "hana", "ellis"], ["VERIFIED", "VERIFIED", "VERIFIED"], "smile", add(home("school"), 3.2, 0, -0.8), -1, W(2, "verified")),
  // Gemini: it will reshape global security,
  gm: (s, f) => aiHold(s, f, "gemini", "AI", "smile", 1, W(3, "reshape")),
  // science and economies for decades.
  gm2: (s, f) => aiHold(s, f, "gemini", "AI", "smile_closed", -1, W(3, "decades"), 4.4),
  // GPT: it could transform work, knowledge,
  gp: (s, f) => aiHold(s, f, "gpt", "AI", "smile", 1, W(3, "transform")),
  // warfare and governance for a decade.
  gp2: (s, f) => aiHold(s, f, "gpt", "AI", "smile_closed", -1, W(3, "governance"), 4.4),
  // The holdout was Grok.
  grok: (s, f) => two(s, f, ["claude", "AI"], ["grok", "IRAN WAR"], ["smile", "firm"], 1, W(4, "grok")),
  // In 2 of its 3 answers, it picked the Iran war instead.
  war: (s, f) => aiHold(s, f, "grok", "IRAN WAR", "firm", -1, W(4, "war"), 4.4),
  // Who's right?: Grok, right of where the subscribe card's character walks in
  end: (s, f) => { const p = add(HALL, -5.2, 0, 0); return aside(high(holdAt(s, f, "grok", "WHO'S RIGHT?", p, "smile", -1, W(4, "right"), 5.2), p, -1, 7.4), 0.8); },
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? A36();
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each exhibit's part opens with a dive: from high over the lawn, looking
// at the board (the list of exhibits, this one marked), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>([]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook", "hAI", "disc2", "sheet", "may2", "gm2", "gp2", "war", "end"]);
const AERIAL: Cam = { pos: [BX - 8, 15, BZ - 46], look: [BX, 4.4, BZ], fov: 40, roll: 0.04 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
  // the dive holds on the board a moment, then drops; a travel eases out of the old shot and into the new one
  const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
  // a long travel arcs up over the heads on the pavement instead of flying through them
  const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
  const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
  // anyone the path passes right over is left out for those few blurred frames (else they fill the lens),
  // and anyone level with or behind the lens (the path swings the view past them)
  const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
    && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
export const rainAt = (_f: number) => 0;

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: AI names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose bracket is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; who?: string; up?: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "n-hook-claude", kind: "tag", text: "CLAUDE", who: "claude", up: 1.8, f0: W(0, "4"), f1: B("hook"), y: 0, bg: AI_COL.claude },
  { key: "n-hook-gpt", kind: "tag", text: "GPT", who: "gpt", up: 1.8, f0: W(0, "4"), f1: B("hook"), y: 0, bg: AI_COL.gpt },
  { key: "n-hook-grok", kind: "tag", text: "GROK", who: "grok", up: 1.8, f0: W(0, "4"), f1: B("hook"), y: 0, bg: AI_COL.grok },
  { key: "n-hook-gemini", kind: "tag", text: "GEMINI", who: "gemini", up: 2.15, f0: W(0, "4"), f1: B("hook"), y: 0, bg: AI_COL.gemini },
  { key: "n-hook2-gpt", kind: "tag", text: "GPT", who: "gpt", up: 1.8, f0: Af("hook2") + 8, f1: B("hook2"), y: 0, bg: AI_COL.gpt },
  { key: "n-hook2-grok", kind: "tag", text: "GROK", who: "grok", up: 1.8, f0: Af("hook2") + 8, f1: B("hook2"), y: 0, bg: AI_COL.grok },
  { key: "s-10", kind: "stamp", text: "10 OF 12", f0: W(0, "10"), f1: B("h10"), y: 33.8, rot: -1, bg: RED, fg: "#ffffff", size: 72 },
  { key: "n-hAI-claude", kind: "tag", text: "CLAUDE", who: "claude", up: 1.8, f0: Af("hAI") + 8, f1: B("hAI"), y: 0, bg: AI_COL.claude },
  { key: "n-hAI-gpt", kind: "tag", text: "GPT", who: "gpt", up: 1.8, f0: Af("hAI") + 8, f1: B("hAI"), y: 0, bg: AI_COL.gpt },
  { key: "n-hAI-grok", kind: "tag", text: "GROK", who: "grok", up: 1.8, f0: Af("hAI") + 8, f1: B("hAI"), y: 0, bg: AI_COL.grok },
  { key: "n-hAI-gemini", kind: "tag", text: "GEMINI", who: "gemini", up: 1.8, f0: Af("hAI") + 8, f1: B("hAI"), y: 0, bg: AI_COL.gemini },
  { key: "p-disc", kind: "pill", text: "FULL DISCLOSURE", sub: "Claude is a judge", f0: W(1, "full"), f1: B("disc"), y: 22.5, size: 76 },
  { key: "n-disc2-claude", kind: "tag", text: "CLAUDE", who: "claude", up: 1.7, f0: Af("disc2") + 8, f1: B("disc2"), y: 0, bg: AI_COL.claude },
  { key: "n-sheet-claude", kind: "tag", text: "CLAUDE", who: "claude", up: 1.7, f0: Af("sheet") + 8, f1: B("sheet"), y: 0, bg: AI_COL.claude },
  { key: "p-apr", kind: "pill", text: "APRIL", sub: "from the fact sheet", f0: W(2, "april"), f1: B("apr"), y: 22.5, size: 90 },
  { key: "n-apr2-claude", kind: "tag", text: "CLAUDE", who: "claude", up: 1.7, f0: Af("apr2") + 8, f1: B("apr2"), y: 0, bg: AI_COL.claude },
  { key: "p-may", kind: "pill", text: "MAY TO JULY", sub: "AI agents at OpenAI", f0: W(2, "may"), f1: B("may"), y: 22.5, size: 84 },
  { key: "p-nov", kind: "pill", text: "NOVEMBER", sub: "developed with Claude", f0: W(2, "november"), f1: B("nov"), y: 22.5, size: 84 },
  { key: "n-gm-gemini", kind: "tag", text: "GEMINI", who: "gemini", up: 1.7, f0: Af("gm") + 8, f1: B("gm"), y: 0, bg: AI_COL.gemini },
  { key: "n-gm2-gemini", kind: "tag", text: "GEMINI", who: "gemini", up: 1.7, f0: Af("gm2") + 8, f1: B("gm2"), y: 0, bg: AI_COL.gemini },
  { key: "n-gp-gpt", kind: "tag", text: "GPT", who: "gpt", up: 1.7, f0: Af("gp") + 8, f1: B("gp"), y: 0, bg: AI_COL.gpt },
  { key: "n-gp2-gpt", kind: "tag", text: "GPT", who: "gpt", up: 1.7, f0: Af("gp2") + 8, f1: B("gp2"), y: 0, bg: AI_COL.gpt },
  { key: "n-grok-claude", kind: "tag", text: "CLAUDE", who: "claude", up: 1.8, f0: Af("grok") + 8, f1: B("grok"), y: 0, bg: AI_COL.claude },
  { key: "n-grok-grok", kind: "tag", text: "GROK", who: "grok", up: 1.8, f0: Af("grok") + 8, f1: B("grok"), y: 0, bg: AI_COL.grok },
  { key: "s-23", kind: "stamp", text: "2 OF 3", f0: W(4, "2"), f1: B("war"), y: 22.5, rot: -3, bg: RED, fg: "#ffffff", size: 140 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [[W(2, "carried"), W(2, "november") - 8], [W(4, "who's"), TOTAL]];
void expo; void t; void pair; void deptCam; void mayor; void champ; void bannersAt; void street; void aside; void filer; void DARK; void GREEN; void beat; void CL; void GP; void GK; void GM; void Wn; void holder; void boardAll; void high; void DOORP; void hallWide; void deptHold;
