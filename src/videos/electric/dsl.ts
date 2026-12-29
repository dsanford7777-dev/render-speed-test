// One row per shot for the electrifying bracket's six videos: [segment, the word it starts on (0 = the segment's start), the
// picture, its labels]. The five Shorts use the 9:16 kit (../mascotfb), the long-form the 16:9 one (../seclongfb).
import type * as Kit from "../mascotfb/kit";
import type { Item, Spec, Vid, Expr, Story } from "../mascotfb/kit";
import type { BoardSpec, Town } from "../mascotfb/bracket";
import type { Board } from "../mascotfb/paint";
import { TOWN } from "../mascotfb/bracket";
import { AI_COL } from "../mascotfb/paint";
import { rows as table, vote } from "./boards";
import { MEN, Name, who, colOf } from "./players";

export type Cue = 0 | string | [string, number];
export type Pic = (seg: number) => Spec;
export type Lab = { kind: Item["kind"]; text: string; sub?: string; cue?: Cue; y: number; x?: number; size?: number; bg?: string };
export type Row = [number, Cue, Pic, ...Lab[]];
type TL = { FPS: number; SEG_TIMES: [number, number][]; SEGMENTS: { show: string }[]; TOTAL: number; wordAt: (s: number, w: string) => number; words: () => { w: string; s: number; e: number; seg: number }[] };
export const NAVY = "#1c2a4a", DARKB = "#16121a", GOLD = "#7a5a10", RED = "#d2262a", GREEN = "#1d7a46", GREY = "#6c675c";
export const AIC = { claude: TOWN.claude.col, gpt: TOWN.gpt.col, grok: TOWN.grok.col, gemini: TOWN.gemini.col };

export const makeDsl = (name: string, kit: typeof Kit, asBoard: (b: BoardSpec) => Board, tl: TL, long: boolean) => {
  const VID = { name, teams: ["Oklahoma State", "USC"], plain: true } as Vid;
  const at = (a: string, b?: string): Vid => ({ ...VID, teams: [a, b && b !== a ? b : a === "USC" ? "Oklahoma State" : "USC"] });
  const { A, W, Wn } = kit.cuesFor(tl.SEG_TIMES, tl.FPS, tl.wordAt, tl.words);
  const MISSING = new Set<string>(), norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
  /** the frame of a cue; a word that is not in the line is a mistake here, not a silent fallback */
  const q = (seg: number, c: Cue): number => {
    if (c === 0) return A(seg);
    const [w, n] = Array.isArray(c) ? c : [c, 1], ws = tl.SEGMENTS[seg].show.split(/\s+/).map(norm);
    if (ws.filter((x) => (n > 1 ? x === norm(w) : x.startsWith(norm(w)))).length < n) { MISSING.add(`"${w}" ${n} in ${seg}`); return A(seg); }
    return Array.isArray(c) ? Wn(seg, w, n) : W(seg, w);
  };
  const count = (seg: number, f: number, cues: Cue[]) => cues.filter((c) => f >= q(seg, c) - 2).length;
  const last = (seg: number, cues: Cue[]) => (cues.length ? q(seg, cues[cues.length - 1]) : -1), k1 = (seg: number, c: Cue) => (c ? q(seg, c) : -1);
  let side = 1; const flip = () => (side = -side);
  const pg = (title: string, c: string, ls: string[], n: number, hi: boolean, small: boolean): Board => asBoard({ kind: "page", key: `el-${title}-${ls.join("/")}-${n}`, title, col: c, lines: ls.map((l, i) => (i < n ? l : "")), hi: hi && n ? [n - 1] : [], small });
  /** a page of big lines; lines with a cue come up on it, the newest one marked */
  const PG = (title: string, c: string, ls: string[], cues: Cue[] = [], small = false): Pic => { const d = flip(); return (seg) => (s, f) => kit.board(VID)(s, f, pg(title, c, ls, ls.length - cues.length + count(seg, f, cues), cues.length > 0, small), d, last(seg, cues)); };
  /** the same page on the stadium's big screen */
  const SC = (title: string, c: string, ls: string[], cues: Cue[] = [], small = false): Pic => (seg) => (s, f) => kit.screen(VID)(s, f, pg(title, c, ls, ls.length - cues.length + count(seg, f, cues), cues.length > 0, small), last(seg, cues));
  /** an AI model's own words */
  const Q = (t: Town, sub: string, ls: string[]): Pic => PG(`${TOWN[t].name} ON ${sub}`, TOWN[t].col, ls, [], true);
  const TB = (title: string, rs: [string, string, string][], cues: Cue[] = [], c = DARKB, hi?: number[]): Pic => { const d = flip(); return (seg) => (s, f) => { const n = rs.length - cues.length + count(seg, f, cues); return kit.board(VID)(s, f, table(title + rs.map((r) => r[0] + r[1]).join(), title, rs, n, hi ?? (cues.length ? [n - 1] : []), c), d, last(seg, cues)); }; };
  /** a matchup's ballots; the count comes up on its cue */
  const V = (a: Name, na: number, b: Name, nb: number, cue: Cue = 0, title?: string): Pic => { const d = flip(); return (seg) => (s, f) => kit.board(at(MEN[a].team, MEN[b].team))(s, f, vote(a, na, b, nb, cue && f < q(seg, cue) - 4 ? 0 : 1, title), d, k1(seg, cue)); };
  const P = (n: Name, e: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => kit.coach(at(MEN[n].team))(s, f, who(n), d * 6, e, d, k1(seg, kick)); };
  const PP = (a: Name, ea: Expr, b: Name, eb: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => kit.coaches(at(MEN[a].team, MEN[b].team))(s, f, [who(a), ea], [who(b), eb], d, k1(seg, kick)); };
  const FAN = (team: string, a: Expr, b: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => kit.coaches(at(team))(s, f, [`fan@${team}:0`, a], [`fan@${team}:4`, b], d, k1(seg, kick)); };
  const H = (t: Town, e: Expr, kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => kit.host(VID)(s, f, "ai:" + t, e, d, k1(seg, kick)); };
  const D = (e: [Expr, Expr, Expr, Expr], kick: Cue = 0): Pic => { const d = flip(); return (seg) => (s, f) => kit.desk(VID)(s, f, { "ai:claude": e[0], "ai:gpt": e[1], "ai:grok": e[2], "ai:gemini": e[3] }, d, k1(seg, kick)); };
  const TURN: Pic = () => (s, f) => kit.hostsInTurn(VID)(s, f, "set");
  const ST = (a: string, b?: string): Pic => () => (s, f) => kit.stadium(at(a, b))(s, f);
  const asideOf = (p: Pic, dx: number): Pic => (seg) => { const sp = p(seg); return (s, f) => kit.aside(sp(s, f), dx); };

  // the labels
  const pill = (text: string, sub = "", cue: Cue = 0, size = 96): Lab => ({ kind: "pill", text, sub, cue, y: long ? 40 : 24.5, x: long ? 73 : undefined, size: Math.min(size, (long ? 760 : 980) / Math.max(1, text.length)) });
  /** a pill over two people (the long-form's side space is taken) */
  const over = (text: string, sub = "", cue: Cue = 0, size = 76): Lab => (long ? { kind: "pill", text, sub, cue, y: 20, x: 73, size } : pill(text, sub, cue, size));
  const stamp = (text: string, cue: Cue, bg = RED, size = 130): Lab => ({ kind: "stamp", text, cue, y: long ? 18 : 25, size, bg });
  const tag = (t: Town, extra = ""): Lab => ({ kind: "tag", text: TOWN[t].name + extra, y: long ? 7 : 18.2, bg: AI_COL[t] });
  const FOUR: Lab = { kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", y: long ? 10 : 33.5 };
  /** a row of a table for a player, in his school's color */
  const r = (n: Name, v: string): [string, string, string] => [MEN[n].label, v, colOf(n)];

  const finish = (ROWS: Row[]) => {
    const N: Record<number, number> = {};
    const NAMED = ROWS.map(([seg, c, pic, ...labs]) => { const g = `s${seg}_${(N[seg] = (N[seg] ?? 0) + 1)}`; return { g, seg, f0: seg === 0 && c === 0 ? 0 : q(seg, c) - (c === 0 ? 0 : 2), spec: pic(seg), labs }; });
    const LATE = NAMED.filter((x, i) => i && x.f0 <= NAMED[i - 1].f0).map((x) => x.g);
    if (LATE.length) throw new Error(name + ": shots start before the one in front of them: " + LATE.join(" "));
    const STORY: Story = kit.makeStory(NAMED.map((x) => [x.g, x.f0]), tl.TOTAL, Object.fromEntries(NAMED.map((x) => [x.g, x.spec])));
    const ITEMS = (): Item[] => NAMED.flatMap((x, i) => { const end = NAMED[i + 1]?.f0 ?? tl.TOTAL;
      return x.labs.map((l, k): Item => { const f0 = l.cue ? q(x.seg, l.cue) : x.f0 + (l.kind === "pill" ? 2 : 0);
        // a pill is up for at least 1.3 s where its shot is long enough (it may come up just before its word)
        return { key: `${x.g}-${k}`, kind: l.kind, text: l.text, sub: l.sub || undefined, f0: Math.max(x.f0, l.kind === "pill" ? Math.min(f0, Math.max(x.f0 + 2, end - 40)) : f0), f1: end, y: l.y, x: l.x, rot: l.kind === "stamp" ? -4 : 0, bg: l.bg, fg: "#ffffff",
          size: l.kind === "stamp" ? Math.min(l.size ?? 130, (long ? 1300 : 900) / l.text.length) : l.size }; }); }).filter((i) => i.f1 > i.f0);
    STORY.SHOTS.forEach((s) => STORY.specAt(s, s.b - 1)); ITEMS();
    if (MISSING.size) throw new Error(name + ": cue words not in their lines: " + [...MISSING].join(", "));
    return { STORY, ITEMS };
  };
  return { PG, SC, Q, TB, V, P, PP, FAN, H, D, TURN, ST, asideOf, pill, over, stamp, tag, FOUR, r, finish };
};
/** the bracket's four groups, today's marked */
export const GROUPS: [string, string, string][] = [["BACKS", "4", "#990000"], ["PASSERS", "4", "#500000"], ["RECEIVERS", "4", "#0c2340"], ["D + RETURNS", "4", "#461d76"]];
