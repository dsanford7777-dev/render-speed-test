// "Who's number 2?": the shots. Same town and format as the toughest-conference episode. The board holds a ranking or a
// page of lines; the townsfolk carry plates (a conference's or a team's name on a plain colour: no logos). The pictures
// illustrate the twelve saved answers (experiments/runs/conf-toughest-1 and conf-toughest-1b, field ranking) and the
// data pack (experiments/cfp/conf-2026/data-pack.md); nothing a townsperson does is a claim of its own. A ranking here
// is an AI's opinion from the results, not an official standing. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS } from "./place";
import { FB, onField } from "../shared/footballSet";
import { HOME } from "./world";
import type { Dept } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: 4 AIs agree the SEC was the toughest conference in college football. So we asked: who's number 2? 3 of the 4 changed their answer when we asked again.
  ["hook", 0], ["hQ", W(0, "so") - 2], ["hChg", W(0, "3") - 2],
  // 1: Each AI got all 901 games of the season, and no rankings. 3 tries each.
  ["file", A(1)], ["no", W(1, "and") - 2],
  // 2: First try: all 4 said the Big 12. It went 24 and 8 against top-division teams from other conferences. And it has Utah. 13 and 0.
  ["first", A(2)], ["b12", W(2, "it") - 2], ["utah", Wn(2, "and", 2) - 2],
  // 3: Then we asked 2 more times. GPT switched to the Big Ten once. So did Grok. Gemini switched both times.
  ["again", A(3)], ["again2", W(3, "so") - 2],
  // 4: The case for the Big Ten: 31 and 11 by that same measure. 14 of its 18 teams finished .500 or better. And when the 2 leagues met, the Big Ten won 2 of 3.
  ["case", A(4)], ["c14", W(4, "14") - 2], ["cMet", Wn(4, "and", 2) - 2],
  // 5: Only Claude never moved. Big 12, 3 for 3. It said one number pads the Big Ten's record: 11 and 1 against the MAC.
  ["cl", A(5)], ["clPad", W(5, "it") - 2],
  // 6: Final count: Big 12, 8. Big Ten, 4. So... who's your number 2?
  ["fin", A(6)], ["end", W(6, "so") - 2],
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
  /** the two teams on the set: [home, away] (end zones, banners, the crowd); left out: world.ts HOME */
  teams?: [string, string];
};


// ---------------- the board: rankings and pages ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", TENC = "#0088ce";
/** the open question: the SEC first in all twelve answers, place 2 open */
const TOPQ = (hi: number[] = []): BoardSpec => ({ kind: "rank", key: "topq", title: "TOUGHEST TO WEAKEST", col: NAVY, rows: ["SEC", "?", "", "", "", "", "", "", "", ""], hi, focus: [1, 3] });
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** the set-up (prompt-conference.md; README-conference.md: three tries) */
const HOW = (hi: number[] = []) => page("how", "THE SET-UP", ["901 GAMES", "NO RANKINGS", "3 TRIES EACH"], hi);
/** place 2 in each AI's first answer (<model>/try-1.json, field ranking) */
const FIRST = (hi: number[] = []) => page("first", "FIRST TRY: NUMBER 2", ["CLAUDE: BIG 12", "GPT: BIG 12", "GROK: BIG 12", "GEMINI: BIG 12"], hi);
/** place 2 over each AI's three answers (try-1.json to try-3.json): GPT's try 2, Grok's try 3 and Gemini's tries 2 and 3
 *  have the Big Ten; n lines are filled in */
const TR_LINES = ["GPT: ONCE", "GROK: ONCE", "GEMINI: TWICE", "CLAUDE: NEVER"];
const TR = (n: number, hi: number[] = []) => page("tr-" + n, "SWITCHED TO BIG TEN?", TR_LINES.map((l, i) => (i < n ? l : l.split(":")[0] + ":")), hi);
/** the Big Ten's side (data-pack.md, section 2: 31-11 against FBS teams of other conferences, 2-1 against the Big 12; teams.csv: 14 of 18 at .500 or better) */
const CASE10 = (hi: number[] = []) => page("case10", "THE CASE FOR THE BIG TEN", ["31-11 OUTSIDE", "14 OF 18 AT .500+", "2-1 VS BIG 12"], hi, TENC);
/** Claude on the Big Ten (claude-haiku-5-5/try-1.json, ranking[2].why: "Outside record 43-11 but 11-1 vs MAC pads it") */
const PAD = (hi: number[] = []) => page("pad", "CLAUDE ON THE BIG TEN", ["11-1 VS THE MAC", "\"PADS IT\""], hi, TOWN.claude.col);
/** place 2 over all twelve answers */
const FINAL = (hi: number[] = []) => page("final", "NUMBER 2: 12 ANSWERS", ["BIG 12: 8", "BIG TEN: 4"], hi);
const BLANK: BoardSpec = TOPQ();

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
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = (e % 2 ? -1 : 1) * k * (1 - e / 7), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);

// ---------------- where people stand: the football set (shared/footballSet.ts) ----------------
// The far sideline, in front of the home bench: the people who carry plates stand here, the field behind the camera,
// the far stand and its wall boards behind them. Two of the wall boards carry brand spots (world.ts BRAND_KEY); a
// carrier stands in front of a plain stretch of wall unless a shot asks for a branded one (BRANDP), so a brand is seen
// in the background a few times a video, never as the subject. Cameras stand on the field looking at the stand.
const SIDE_Z = FB.coach.far[2];
const SIDE = (x: number): V3 => [x, 0, SIDE_Z];
/** a spot in front of a branded wall board, the board showing to one side of whoever stands there */
const BRANDP: V3[] = [SIDE(-12.2), SIDE(20.8)];
/** who carries which plate (the same person every time) and where they stand */
const CARRY: Record<string, string> = { "SEC": "conf:SEC", "Big 12": "conf:Big 12", "Big Ten": "conf:Big Ten", "Utah": "coach:Scalley", "Number 2?": "viewer" };
const SLOT: Record<string, number> = { "SEC": 0.5, "Big 12": -8, "Big Ten": 26, "Utah": -32, "Number 2?": -33.5 };
/** the two teams on the set while a team's plate is up (end zones, banners, the crowd): a game from the season file */
const TEAMS_OF: Record<string, [string, string]> = { "Utah": ["Utah", "Arkansas"], "Arkansas": ["Utah", "Arkansas"], "BYU": ["BYU", "Notre Dame"], "Texas": ["Texas", "Georgia"], "Purdue": ["Purdue", "Indiana"] };
/** two people side by side (and the champion's coach with the cup) */
const HALL: V3 = SIDE(-23);
/** the analyst desk: the four AIs behind it, in the order of their spots (screen left to right) */
const CUP_WHO = "coach:Smart";
const DK = FB.desk, HOSTS = ["claude", "gpt", "grok", "gemini"] as Town[];

// ---------------- the board ----------------
const BRD = FB.board, BX = BRD.x, BZ = BRD.z;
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
const CROWD_Z = BZ - 8;
/** fans watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
const WATCH = ["fan@Georgia:1", "fan@Utah:2", "fan@Texas:4"];
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** the stadium from high behind the near sideline (end = -1 / +1: from the right / left end), the stand full */
const streetCam = (s: ShotDef, f: number, end = -1): Cam => end > 0 ? mv(s, f, { pos: [30, 9.5, -36], look: [6, 4, 20], fov: 44, roll: 0.02 }, { pos: [27, 9, -34], look: [6, 4, 20], fov: 44, roll: -0.015 })
  : mv(s, f, { pos: [-8, 10.5, -38], look: [-20, 4, 20], fov: 44, roll: -0.02 }, { pos: [-6, 10, -36], look: [-20, 4, 20], fov: 44, roll: 0.015 });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.08): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a plate on the far sideline: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, teams: TEAMS_OF[team], people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), teams: TEAMS_OF[l[0]] ?? TEAMS_OF[r[0]], people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
/** one person on the far sideline holding one thing up in both hands (the golden ticket, the cup) */
const mayor = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(CUP_WHO, p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[CUP_WHO, head(p), 0.25], ["what is held", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the analyst desk: the four AIs behind it; `town` (whose answer this is) names the desk's plate and gets the smile */
const deskCam = (s: ShotDef, f: number, tx = 0): Cam => mv(s, f, { pos: [DK.x + tx + 0.3, 2.0, DK.z - 14.4], look: [DK.x + tx, 1.75, DK.z], fov: 40, roll: 0.02 }, { pos: [DK.x + tx - 0.15, 1.95, DK.z - 13.8], look: [DK.x + tx, 1.75, DK.z], fov: 40, roll: -0.015 });
const hosts = (town?: Town, hold?: CardKind): { people: Person3[]; cards: Card[] } => { const people: Person3[] = [], cards: Card[] = [];
  HOSTS.forEach((h, i) => { const p = DK.spots[i], y = DK.y + 1.0;
    people.push(P("ai:" + h, p, town === h ? "grin" : town ? "set" : "smile", 0, hold ? { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] } : {}));
    if (hold) cards.push({ kind: hold, p: add(p, 0, y, -0.26), spin: (i % 2 ? 0.03 : -0.03), s: 0.7 }); });
  return { people, cards }; };
/** close on one AI behind the desk (its plate on the desk's front): the other three stand out of frame and are left out */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const i = HOSTS.indexOf(town), p = DK.spots[i], hs = hosts(town);
  const c = mv(s, f, { pos: [p[0] + 0.12, DK.y + 1.8, DK.z - 4.6], look: [p[0], DK.y + 1.3, DK.z], fov: 38, roll: 0.02 }, { pos: [p[0] - 0.08, DK.y + 1.75, DK.z - 4.2], look: [p[0], DK.y + 1.3, DK.z], fov: 38, roll: -0.015 });
  return { light: "day", town, dof: 0.5, focus: head(p), closeup: true, people: [hs.people[i]], cam: c, subjects: [["ai:" + town, head(p), 0.25]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["grok", "claude", "gpt", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole stadium, players warming up on the field */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => { const tm = x.teams ?? HOME;
  const pl: Person3[] = [[20, 0.35, 0], [32, 0.5, 1], [44, 0.62, 0], [56, 0.4, 1], [68, 0.55, 0], [80, 0.45, 1]].map(([yd, ac, k], i) => P(`player@${tm[k]}:${[4, 22, 11, 7, 15, 81][i]}:helmet`, onField(yd, ac), expr, 0, { extra: true }));
  return { light: "day", dof: 0, focus: end > 0 ? [6, 4, 20] : [-20, 4, 20], shadowR: 160, people: pl, cam: streetCam(s, f, end), subjects: [["the stand", end > 0 ? [6, 6, 30] : [-20, 6, 30], 3]], ...x }; };
/** the same desk, a new AI's plate on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a plate beside the champion's coach, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P(CUP_WHO, j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], [CUP_WHO, head(j), 0.25]] }; };
/** the four AIs at the desk, each holding the season file */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const hs = hosts(undefined, "file"), c = deskCam(s, f, -0.3);
  return { light: "day", dof: 0.004, focus: [DK.x, DK.y + 1.3, DK.z], people: hs.people, cards: hs.cards, cam: kAt >= 0 ? kick({ ...c, roll: c.roll * side }, f, kAt, 0.8) : c, subjects: [["the files", [DK.x, DK.y + 1.0, DK.z - 0.26], 0.2]] }; };
/** where the one who carries a plate stands */
const DOORP = (name: string): V3 => SIDE(SLOT[name] ?? 0);

/** the desk, a new AI's plate on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = ["claude", "gpt", "grok", "gemini"]): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // 4 AIs agree the SEC was the toughest conference in college football.: the SEC's plate
  hook: (s, f) => { const st = holder(s, f, "SEC", DOORP("SEC"), "grin", {}, 1, W(0, "sec")), p = DOORP("SEC"); return { ...st, cam: kick(move({ pos: add(p, 0.6, 1.4, -5.6), look: add(p, 0, 1.2, 0), fov: 46, roll: 0.04 }, { pos: add(p, 0.3, 1.35, -4.4), look: add(p, 0, 1.2, 0), fov: 44, roll: 0.03 }, f, 0, 40, smooth, 0), f, W(0, "sec"), 0.8) }; },
  // So we asked: who's number 2?: the ranking, place 2 open
  hQ: (s, f) => boardAll(s, f, TOPQ(f >= W(0, "number") ? [2] : []), {}, 1, W(0, "number")),
  // 3 of the 4 changed their answer when we asked again.: the two plates side by side
  hChg: (s, f) => pair(s, f, ["Big 12", "smile"], ["Big Ten", "smile"], HALL, {}, -1, W(0, "changed")),

  // ---------------- the set-up ----------------
  // Each AI got all 901 games of the season,: the librarian with the season file
  file: (s, f) => filer(s, f, 1, W(1, "901")),
  // ...and no rankings. 3 tries each.
  no: (s, f) => boardAll(s, f, HOW(f >= W(1, "3") ? [2] : [1]), {}, -1, W(1, "3"), []),

  // ---------------- the first try: the Big 12 ----------------
  // First try: all 4 said the Big 12.
  first: (s, f) => boardAll(s, f, FIRST(f >= W(2, "big") ? [0, 1, 2, 3] : []), {}, 1, W(2, "big"), []),
  // It went 24 and 8 against top-division teams from other conferences.: the Big 12's plate
  b12: (s, f) => holder(s, f, "Big 12", DOORP("Big 12"), "grin", {}, -1, W(2, "24")),
  // And it has Utah. 13 and 0.: Utah's plate
  utah: (s, f) => holder(s, f, "Utah", BRANDP[0], "grin", {}, 1, W(2, "13")),

  // ---------------- asked again ----------------
  // Then we asked 2 more times. GPT switched to the Big Ten once.
  again: (s, f) => { const n = f >= W(3, "gpt") ? 1 : 0; return boardAll(s, f, TR(n, n ? [0] : []), {}, 1, n ? W(3, "gpt") : -1, []); },
  // So did Grok. Gemini switched both times.
  again2: (s, f) => { const n = f >= W(3, "gemini") ? 3 : 2; return boardAll(s, f, TR(n, [n - 1]), {}, -1, n > 2 ? W(3, "gemini") : W(3, "grok"), []); },

  // ---------------- the case for the Big Ten ----------------
  // The case for the Big Ten: 31 and 11 by that same measure.: the Big Ten's plate
  case: (s, f) => holder(s, f, "Big Ten", BRANDP[1], "grin", {}, 1, W(4, "31")),
  // 14 of its 18 teams finished .500 or better.
  c14: (s, f) => boardAll(s, f, CASE10(f >= W(4, "14") + 2 ? [1] : [0]), {}, -1, W(4, "14") + 2, []),
  // And when the 2 leagues met, the Big Ten won 2 of 3.: the two plates side by side
  cMet: (s, f) => pair(s, f, ["Big Ten", f >= W(4, "won") ? "grin" : "smile"], ["Big 12", f >= W(4, "won") ? "dazed" : "set"], HALL, {}, 1, Wn(4, "2", 2)),

  // ---------------- Claude Haiku 5.5 ----------------
  // Only Claude never moved. Big 12, 3 for 3.
  cl: (s, f) => boardAll(s, f, TR(4, f >= W(5, "claude") ? [3] : []), CL, 1, W(5, "3"), []),
  // It said one number pads the Big Ten's record: 11 and 1 against the MAC.
  clPad: (s, f) => boardAll(s, f, PAD(f >= W(5, "11") ? [0, 1] : []), CL, -1, W(5, "11"), []),

  // ---------------- the count and the close ----------------
  // Final count: Big 12, 8. Big Ten, 4.
  fin: (s, f) => boardAll(s, f, FINAL(f >= W(6, "ten") ? [1] : f >= W(6, "8") ? [0] : []), {}, 1, f >= W(6, "ten") ? W(6, "ten") : W(6, "8"), []),
  // So... who's your number 2?: the question on a plate, to the right of where the subscribe card's character walks in
  end: (s, f) => aside(holder(s, f, "Number 2?", DOORP("Number 2?"), "smile", {}, -1, W(6, "number"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = 0.0032 * Math.min(d, 60);
  const board = st.board ?? BLANK;
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each AI's part opens with a dive: from high over the lawn, looking
// at the board (whose header names the AI), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set(["gpt", "claude", "gemini", "grok"]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook"]);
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
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: W(0, "toughest"), y: 18.6 },
  { key: "h-12", kind: "stamp", text: "12 OF 12", f0: W(0, "toughest"), f1: B("hook"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 124 },
  { key: "h-chg", kind: "stamp", text: "3 OF 4 SWITCHED", f0: W(0, "changed"), f1: B("hChg"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 84 },
  { key: "f-901", kind: "pill", text: "901 GAMES", sub: "every result of the season", f0: W(1, "901"), f1: B("file"), y: 24.5, size: 92 },
  { key: "b-248", kind: "stamp", text: "24-8", f0: W(2, "24"), f1: B("b12"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 160 },
  { key: "u-130", kind: "stamp", text: "13-0", f0: W(2, "utah") + 8, f1: B("utah"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 150 },
  { key: "c-3111", kind: "stamp", text: "31-11", f0: W(4, "31"), f1: B("case"), y: 24, rot: -3, bg: DARK, fg: "#ffffff", size: 150 },
  { key: "c-23", kind: "stamp", text: "2 OF 3", f0: Wn(4, "2", 2), f1: B("cMet"), y: 24, rot: -3, bg: GREEN, fg: "#ffffff", size: 130 },
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("cl"), f1: B("clPad"), y: 18.2, bg: AI_COL.claude },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void GREEN; void champ; void mayor; void GP; void GK; void GM; void bannersAt; void street; void banners;
