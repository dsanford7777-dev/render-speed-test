// "4 AIs each design a $100,000 house" (16:9): one row per cut, [name, first frame, picture]. The pictures show the houses of
// the saved run (experiments/runs/house-1) at their real sizes and room plans (data.ts); the family, the truck, the weather
// and the lot are illustration. Boards, piles and thermometers repeat numbers from the run: claims.md, check_claims.py.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, smooth, H, HERO, TOP, TOPL, ROW, LEAD, BOARDS, CLOSE, TWO, LINE, FOUR, THERMO, THING, WORK, MENU, TRUCK, CASH, P, Item, ShotDef, Spec, Board, Hs } from "./kit";
import { page, bars, plan, clash } from "./paint";
import { AI, AI_COL, AI_NAME } from "./looks";
import { HOUSES, BAD_PLAN, HouseId } from "./data";

const { A, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the frame a word is said on (it must be in the line, spelled as in `show`) */
const W = (seg: number, s: string, n = 1) => Wn(seg, s, n);
const w = (seg: number, s: string, n = 1) => W(seg, s, n) - 2;
const lit = (f: number, ws: number[]) => ws.map((x, i) => (f >= x ? i : -1)).filter((i) => i >= 0).slice(-1);
const pg = (key: string, title: string, lines: string[], ws: number[] = [], col?: string) => (f: number): Board => page(key, title, lines, lit(f, ws), col);
const open = (f: number, ws: number[]) => ws.filter((x) => f >= x).length;
type Row = [AI | "con" | "all", number, string];
const CON = "#8a6a4a", ALLC = "#7a4fa8", nm = (a: Row[0]) => (a === "con" ? "CONTRACTOR" : a === "all" ? "AGREED" : AI_NAME[a]), cl = (a: Row[0]) => (a === "con" ? CON : a === "all" ? ALLC : AI_COL[a]);
const by = (key: string, title: string, rows: Row[], max: number, n: number, min = 0): Board => bars(key, title, rows.map(([a, v, t]) => [nm(a), t, (v - min) / (max - min), cl(a)]), n);
const PL = (id: HouseId, title: string) => plan(id, title, HOUSES[id].l, HOUSES[id].w, HOUSES[id].rooms, cl(id as Row[0]));
const R4: Hs[] = ["claude", "gpt", "grok", "gemini"], D4: Hs[] = ["claude1", "gpt1", "grok1", "gemini1"];
const NIGHT = { light: "night" as const, snow: true }, SNOW = { light: "snow" as const, snow: true }, HOT = { light: "hot" as const };

type Cut = [string, number, Spec];
const one = (name: string, at: number, fn: (s: ShotDef, f: number) => ReturnType<Spec>): Cut => [name, at, fn];
const C: Cut[] = [
  // 0 hook
  one("hook", 0, (s, f) => ROW(D4, s, f)),
  one("hookW", w(0, "oklahoma"), (s, f) => HERO("grok", s, f, [["grok", "beam"]])),
  one("hookA", w(0, "then"), (s, f) => FOUR("all", s, f, "smile")),
  one("hookS", w(0, "and"), (s, f) => HERO("all", s, f, [["mark", "nervous"], ["dana", "nervous"]], -1, { light: "storm", tornado: true })),
  // 1 what the money covers
  one("pay", A(1), (s, f) => THING("pegs", null, s, f, [["dana", "neutral"], ["mark", "neutral"]], 1, {}, -3.2)),
  one("payB", w(1, "septic") - 14, (s, f) => THING("tank", null, s, f, [["mark", "neutral"]], -1, { props: [{ p: "tank", x: -1.3, z: 18.4 }, { p: "pegs", x: 0, z: 23 }], cam: { pos: [-3.4 + 0.8 * smooth((f - s.a) / 60), 4.6, 9.4], look: [-0.1, 1.1, 18.2], fov: 38, roll: 0 } })),
  one("payC", w(1, "the", 2), (s, f) => LINE(["mark", "dana"], null, s, f, "nervous", -1, 1, { props: [{ p: "pegs", x: 0, z: 22 }] })),
  // 2 the honest part
  one("hon", A(2), (s, f) => LEAD("claude", null, s, f, PL("claude", "ON PAPER"), "set")),
  one("honB", w(2, "no"), (s, f) => TWO("gpt", "gemini", null, s, f, "set", "neutral", -1, 1, { props: [{ p: "pegs", x: 0, z: 22 }] })),
  one("honC", w(2, "the", 2), (s, f) => CLOSE("grok", "grok", s, f, "neutral", -1, -1)),
  // 3 the family
  one("fam", A(3), (s, f) => TWO("mark", "dana", "all", s, f, "smile", "smile")),
  one("famB", w(3, "their"), (s, f) => LINE(["mark", "dana", "maya", "luke"], "all", s, f, { mark: "smile", dana: "smile", maya: "beam", luke: "grin" })),
  // 4 the lot
  one("lot", A(4), (s, f) => ({ ...LINE(["mark", "dana"], null, s, f, "neutral", -1, -1), props: [{ p: "pegs", x: 0, z: 21 }] })),
  one("lotB", w(4, "before"), (s, f) => LEAD("boss", null, s, f, pg("lot", "BEFORE ANY WALLS", ["HOOKUPS", "SEPTIC", "PERMITS", "PLANS", "INSURANCE", "DIRT WORK"], [W(4, "hookups"), W(4, "septic"), W(4, "permits"), W(4, "plans"), W(4, "insurance"), W(4, "dirt")])(f), "neutral")),
  // 5 the question
  one("q", A(5), (s, f) => CLOSE("boss", "con", s, f, "neutral")),
  one("qB", w(5, "what"), (s, f) => LINE(["boss", "crew"], "con", s, f, "smile")),
  // 6 the guesses
  one("gs", A(6), (s, f) => BOARDS(["claude", "gpt"], s, f, by("gs", "SQUARE FEET FOR $100,000", [["claude", 400, "400"], ["gemini", 500, "500"], ["grok", 600, "600"], ["gpt", 0, "0"]], 650, open(f, [W(6, "claude"), W(6, "gemini"), W(6, "grok"), W(6, "0")])))),
  // 7 GPT's zero
  one("g0", A(7), (s, f) => CLOSE("gpt", null, s, f, "stern", -1, 1, { props: [{ p: "pegs", x: -2, z: 22 }] })),
  one("g0B", w(7, "we"), (s, f) => TWO("gpt", "boss", "con", s, f, "set", "sad", -1, -1)),
  // 8 375
  one("m375", A(8), (s, f) => ({ light: "day", dof: 0, shadowR: 44, focus: [0, 0, 22], props: [{ p: "garage", x: 0, z: 20 }], people: [P("mark", -2.5, 22.6, "nervous"), P("dana", -4.1, 23.2, "sad")], cam: { pos: [1.2 - 1.2 * smooth((f - s.a) / (s.b - s.a)), 8.6, 7.6], look: [0, 0.4, 21.8], fov: 44, roll: 0 } })),
  // 9 the contractor's house
  one("con", A(9), (s, f) => HERO("con", s, f, [["boss", "neutral"]], -1)),
  one("conB", w(9, "1"), (s, f) => TOP("con", s, f, [["boss", "neutral"], ["crew", "neutral"]], -1)),
  one("conC", w(9, "101939"), (s, f) => TWO("boss", "dana", "con", s, f, "nervous", "sad")),
  // 10
  one("beat", A(10), (s, f) => HERO("con", s, f, [["boss", "set"], ["crew", "set"]])),
  one("beatB", w(10, "and"), (s, f) => LINE(["claude", "gpt", "mark", "dana", "grok"], null, s, f, "smile", -1, 1, { props: [{ p: "frame", x: 0, z: 20.5 }] })),
  // 11 what the owners do
  one("job", A(11), (s, f) => WORK("paint", s, f, [["mark", "smile"], ["dana", "smile"]])),
  one("jobB", w(11, "hang"), (s, f) => WORK("frame", s, f, [["dana", "set"], ["mark", "set"]], -1, { cam: { pos: [4.6 - 0.8 * smooth((f - s.a) / 60), 2.3, 11.4], look: [0, 1.3, 18], fov: 38, roll: 0 } })),
  one("jobC", w(11, "up"), (s, f) => LINE(["mark", "dana"], null, s, f, "nervous", -1, 1, { props: [{ p: "frame", x: 0, z: 19.5 }] })),
  one("jobD", w(11, "the"), (s, f) => LEAD("boss", "con", s, f, pg("job", "PROS ONLY", ["FOUNDATION", "MAIN WIRING", "PIPES", "ROOF"], [W(11, "foundation"), W(11, "wiring"), W(11, "pipes"), W(11, "roof")])(f), "set")),
  // 12 the menu of walls
  one("men", A(12), (s, f) => MENU(s, f, 0, 0.8, [["claude", 0.5, "neutral"]])),
  one("menB", w(12, "shipping"), (s, f) => MENU(s, f, 2, 3.4, [["gpt", 2.35, "neutral"], ["gemini", 2.65, "smile"]])),
  one("menC", w(12, "mud"), (s, f) => MENU(s, f, 4.2, 5.7, [["grok", 4.38, "grin"], ["claude", 4.66, "smile"]])),
  // 13 how it is judged
  one("sco", A(13), (s, f) => LINE(["claude", "gpt", "grok", "gemini"], null, s, f, "set", -1, -1, { props: [{ p: "menu", x: 0, z: 22 }] })),
  one("scoB", w(13, "a"), (s, f) => HERO("claude1", s, f, [["claude", "neutral"]], -1, { light: "storm" })),
  one("scoC", w(13, "and"), (s, f) => BOARDS(["gemini", "grok"], s, f, bars("sco", "THE SCORE, OUT OF 100", [["COST", "20", 1, "#3f7a4c"], ["UPKEEP", "20", 1, "#3f7a4c"], ["LASTS", "20", 1, "#3f7a4c"], ["ENERGY", "15", 0.75, "#c98a2a"], ["HAZARDS", "10", 0.5, "#6a7690"], ["COMFORT", "10", 0.5, "#6a7690"], ["EASE", "5", 0.25, "#6a7690"]], 7))),
  // 14 none
  one("non", A(14), (s, f) => MENU(s, f, 5, 3.6, [["mark", 4.4, "neutral"], ["dana", 3.66, "neutral"]])),
  // 15 the factory house
  one("fac", A(15), (s, f) => TRUCK(s, f, [["crew", "smile"]])),
  one("facB", w(15, "gemini"), (s, f) => WORK("frame", s, f, [["gemini", "smile"], ["mark", "smile"]], 1)),
  // 16
  one("fc", A(16), (s, f) => MENU(s, f, 4.1, 2.7, [["crew", 3.36, "sad"], ["luke", 3.66, "sad"]], { light: "dusk" })),
  one("fcB", w(16, "on"), (s, f) => TOP("gpt1", s, f, [["gpt", "smile"]])),
  one("fcC", w(16, "it's"), (s, f) => LINE(["claude", "gpt", "grok"], "gpt1", s, f, "grin")),
  // 17 GPT's first draft
  one("d1", A(17), (s, f) => HERO("gpt1", s, f, [["gpt", "smile"]], -1)),
  one("d1B", w(17, "400"), (s, f) => TOPL("gpt1", s, f, [["gpt", "smile"]], -1)),
  // 18 Claude's
  one("d2", A(18), (s, f) => HERO("claude1", s, f, [["claude", "smile"]])),
  one("d2B", w(18, "480"), (s, f) => TOPL("claude1", s, f, [["claude", "smile"]])),
  one("d2C", w(18, "and"), (s, f) => THING("stove", "claude1", s, f, [["claude", "smile"]])),
  // 19 Grok's
  one("d3", A(19), (s, f) => HERO("grok1", s, f, [["grok", "grin"]], -1, { cam: { pos: [5.4 - 1.2 * smooth((f - s.a) / 90), 6.6, 11.4], look: [-0.8, 2.0, 24.5], fov: 38, roll: 0 } })),
  one("d3B", w(19, "400"), (s, f) => THING("panels", "grok1", s, f, [["grok", "beam"]])),
  // 20 Gemini's
  one("d4", A(20), (s, f) => CLOSE("gemini", "gemini1", s, f, "beam")),
  one("d4B", w(20, "its"), (s, f) => TWO("gemini", "boss", "gemini1", s, f, "nervous", "stern")),
  one("d4C", w(20, "both"), (s, f) => CLOSE("gemini", null, s, f, "sad", -1, -1, { props: [{ p: "pegs", x: 2, z: 22 }] })),
  // 21
  one("d5", A(21), (s, f) => HERO("gemini1", s, f, [["gemini", "beam"]])),
  one("d5B", w(21, "because"), (s, f) => WORK("frame", s, f, [["mark", "set"], ["dana", "set"]])),
  one("d5C", w(21, "700"), (s, f) => TOPL("gemini1", s, f, [["gemini", "smile"], ["mark", "nervous"]], -1)),
  one("d5D", w(21, "that's"), (s, f) => WORK("paint", s, f, [["dana", "sad"], ["mark", "sad"]], -1, { light: "dusk" })),
  // 22 the heat
  one("t1", A(22), (s, f) => ROW(D4, s, f, -1, HOT)),
  one("t1B", w(22, "30"), (s, f) => THERMO("gpt1", s, f, 72 + 33 * smooth((f - W(22, "30")) / 40), [["mark", "nervous"], ["dana", "nervous"]], 1, HOT)),
  one("t1C", w(22, "with"), (s, f) => THING("ac", "grok1", s, f, [["dana", "relief"], ["mark", "relief"]], -1, HOT)),
  // 23 the cold
  one("t2", A(23), (s, f) => THERMO("gemini1", s, f, 40 - 52 * smooth((f - W(23, "12") + 20) / 34), [["mark", "nervous"], ["dana", "nervous"]], -1, SNOW)),
  one("t2B", w(23, "gemini's"), (s, f) => TWO("gemini", "dana", "gemini1", s, f, "nervous", "sad", -1, 1, SNOW)),
  // 24 the blackout
  one("t3", A(24), (s, f) => ({ ...ROW(D4, s, f, 1, NIGHT), houses: D4.map((h, i) => H(h, { x: 15.6 - i * 10.4, lit: f < W(24, "power") ? "lamp" : "dark" })) })),
  one("t3B", w(24, "claude's"), (s, f) => HERO(H("claude1", { lit: "fire" }), s, f, [["claude", "smile"]], 1, NIGHT)),
  one("t3C", w(24, "as"), (s, f) => THING("stove", H("claude1", { lit: "fire" }), s, f, [["dana", "relief"], ["mark", "smile"]], 1, NIGHT)),
  one("t3D", w(24, "the", 3), (s, f) => BOARDS(["gpt", "gemini"], s, f, by("t3", "INSIDE, NO POWER (°F)", [["claude", 66.3, "66.3"], ["grok", 35.4, "35.4"], ["gpt", 32.5, "32.5"], ["gemini", 27.5, "27.5"]], 80, 4), "nervous", -1, 1, NIGHT)),
  // 25 the attacks
  one("a1", A(25), (s, f) => FOUR(null, s, f, { claude: "stern", gpt: "nervous", grok: "sly", gemini: "nervous" }, -1, 1, { houses: R4.map((h, i) => H(`${h}1` as Hs, { x: 15 - i * 10, z: 30 })) })),
  one("a1B", w(25, "claude"), (s, f) => TWO("claude", "gpt", "gpt1", s, f, "stern", "nervous", W(25, "failure"))),
  // 26
  one("a2", A(26), (s, f) => THING("panels", "grok1", s, f, [["claude", "stern"], ["grok", "nervous"]], -1)),
  one("a2B", w(26, "but"), (s, f) => HERO("grok1", s, f, [["grok", "nervous"], ["claude", "stern"]], -1, { cam: { pos: [4.6, 6.4, 11.8], look: [-1.2 - 0.4 * smooth((f - s.a) / 90), 1.9, 24.5], fov: 38, roll: 0 } })),
  // 27 the corrections
  one("f1", A(27), (s, f) => LINE(["claude", "gpt", "grok", "gemini"], null, s, f, "set", -1, -1, { houses: R4.map((h, i) => H(`${h}1` as Hs, { x: 15 - i * 10, z: 30 })) })),
  one("f1B", w(27, "grok"), (s, f) => HERO("grok", s, f, [["grok", "set"]], -1, { cam: { pos: [5.0 - 1.0 * smooth((f - s.a) / 90), 6.4, 11.4], look: [-0.8, 2.0, 24.5], fov: 38, roll: 0 } })),
  one("f1C", w(27, "and"), (s, f) => THING("stove", "gpt", s, f, [["gpt", "smile"], ["grok", "smile"]], -1)),
  // 28
  one("f2", A(28), (s, f) => TWO("gpt", "gemini", "gemini1", s, f, "sly", "neutral", -1, 1)),
  one("f2B", w(28, "but"), (s, f) => THING("ac", "gemini1", s, f, [["gemini", "stern"], ["gpt", "nervous"]], 1, HOT)),
  one("f2C", w(28, "gemini", 2), (s, f) => THING("ac", "gemini", s, f, [["gemini", "beam"]], -1, { props: [{ p: "ac", x: -1.5, z: 18, s: 1.25 }] })),
  // 29
  one("f3", A(29), (s, f) => HERO("gemini", s, f, [["gemini", "nervous"]], 1, SNOW)),
  one("f3B", w(29, "with"), (s, f) => THERMO(H("gemini", { lit: "dark" }), s, f, 66 - 38.5 * smooth((f - s.a) / 60), [["gemini", "sad"]], 1, NIGHT)),
  // 30
  one("f4", A(30), (s, f) => HERO("claude", s, f, [["claude", "set"]], -1, { light: "storm" })),
  one("f4B", w(30, "then"), (s, f) => THING("shelter", "claude", s, f, [["claude", "nervous"]], 1, { light: "storm" })),
  // 31
  one("h1", A(31), (s, f) => HERO(H("gpt", { lit: "dark" }), s, f, [["mark", "nervous"], ["dana", "dazed"]], 1, HOT)),
  one("h1B", w(31, "every"), (s, f) => BOARDS(["mark", "dana"], s, f, by("h1", "HEAT INDEX 90+: HOURS", [["gemini", 117, "117"], ["claude", 122, "122"], ["grok", 127, "127"], ["gpt", 133, "133"]], 168, 4), "nervous", -1, -1, HOT)),
  one("h1C", w(31, "nobody"), (s, f) => FOUR("claude", s, f, "sad", -1, 1, HOT)),
  // 32 subscribe
  one("sub", A(32), (s, f) => LINE(["claude", "gpt", "grok", "gemini"], "all", s, f, { claude: "smile", gpt: "smile", grok: "grin", gemini: "beam" }, -1, -1)),
  one("subB", w(32, "subscribe"), (s, f) => TWO("grok", "claude", "grok", s, f, "grin", "smile", -1, 1)),
  // 33 the scores
  one("s1", A(33), (s, f) => BOARDS(["boss", "gemini"], s, f, by("s1", "FINAL SCORES", [["con", 58.3, "58.3"], ["gemini", 63.3, "63.3"], ["gpt", 64.3, "64.3"], ["claude", 64.9, "64.9"], ["grok", 65.7, "?"]], 70, open(f, [W(33, "58"), W(33, "63"), W(33, "64"), W(33, "65")])))),
  // 34 the winner
  one("s2", A(34), (s, f) => CLOSE("grok", "grok", s, f, "beam", W(34, "66"))),
  one("s2B", w(34, "20"), (s, f) => TOP("grok", s, f, [["grok", "beam"]], -1)),
  one("s2C", w(34, "a", 5), (s, f) => HERO("grok", s, f, [["grok", "beam"], ["mark", "smile"], ["dana", "smile"]], 1)),
  // 35 luck
  one("l1", A(35), (s, f) => BOARDS(["claude", "grok"], s, f, pg("l1", "WHO WON EACH RUN", ["RUN 1: GROK", "RUN 2: GPT", "RUN 3: CLAUDE"], [A(35), W(35, "gpt"), W(35, "claude")])(f))),
  one("l1B", w(35, "so"), (s, f) => LINE(["mark", "dana"], "grok", s, f, "neutral")),
  // 36
  one("l2", A(36), (s, f) => LEAD("grok", null, s, f, clash("bad", "RUN 2: GROK'S PLAN", BAD_PLAN.rooms, "KITCHEN", "BATH", AI_COL.grok, f >= W(36, "couldn't")), "nervous")),
  one("l2B", w(36, "4"), (s, f) => CLOSE("grok", null, s, f, "sad", W(36, "disqualified"), 1, { props: [{ p: "pegs", x: -2, z: 22 }] })),
  // 37 the catch
  one("c1", A(37), (s, f) => ROW(R4, s, f)),
  one("c1B", w(37, "they"), (s, f) => LINE(["mark", "dana", "crew"], null, s, f, { mark: "nervous", dana: "stern", crew: "neutral" }, -1, 1, { props: [{ p: "frame", x: 0, z: 19.5 }] })),
  one("c1C", w(37, "we"), (s, f) => TWO("dana", "mark", "grok", s, f, "sad", "nervous", -1, -1, { light: "dusk" })),
  // 38
  one("c2", A(38), (s, f) => TWO("boss", "grok", "grok", s, f, "smile", "sad")),
  one("c2B", w(38, "all"), (s, f) => BOARDS(["boss", "gpt"], s, f, by("c2", "IF A CONTRACTOR DOES IT ALL", [["gpt", 107449, "$107K"], ["grok", 108657, "$109K"], ["claude", 111094, "$111K"], ["gemini", 131654, "$132K"]], 135000, 4))),
  // 39 fifty years
  one("y1", A(39), (s, f) => HERO("con", s, f, [["boss", "neutral"]], 1, { light: "dusk" })),
  one("y1B", w(39, "new"), (s, f) => THING("ac", "con", s, f, [["crew", "smile"], ["dana", "nervous"]], 1, { props: [{ p: "ac", x: -0.9, z: 18.2 }, { p: "heater", x: -3.0, z: 18 }] })),
  one("y1C", w(39, "the"), (s, f) => CASH(s, f, [2.24, "$224K"], null, [["boss", "neutral"], ["dana", "nervous"]])),
  // 40
  one("y2", A(40), (s, f) => CASH(s, f, [2.24, "$224K"], [2.1, "$210K"], [["boss", "neutral"], ["grok", "smile"]], -1)),
  one("y2B", w(40, "that"), (s, f) => HERO("grok", s, f, [["grok", "neutral"]], -1, { light: "dusk" })),
  // 41
  one("y3", A(41), (s, f) => ROW(D4, s, f, -1, { light: "dusk" })),
  one("y3B", w(41, "gpt's"), (s, f) => HERO("gpt1", s, f, [["gpt", "smile"]])),
  one("y3C", w(41, "then"), (s, f) => THING("stove", "gpt", s, f, [["gpt", "nervous"]])),
  // 42
  one("y4", A(42), (s, f) => TWO("gpt", "mark", "gpt", s, f, "sad", "neutral", -1, -1)),
  one("y4B", w(42, "that's"), (s, f) => HERO(H("gpt", { lit: "fire" }), s, f, [["mark", "relief"], ["dana", "relief"]], 1, NIGHT)),
  one("y4C", w(42, "you"), (s, f) => CLOSE("dana", "gpt", s, f, "neutral")),
  // 43 one house together
  one("v0", A(43), (s, f) => FOUR(null, s, f, "smile", -1, 1, { props: [{ p: "pegs", x: 0, z: 21 }] })),
  one("v0B", w(43, "each"), (s, f) => ROW(R4, s, f, -1)),
  one("v0C", w(43, "then"), (s, f) => THING("ballot", null, s, f, [["gemini", "set"], ["claude", "set"]], 1, { props: [{ p: "ballot", x: -1.3, z: 18 }, { p: "pegs", x: 0, z: 24 }] })),
  // 44
  one("v1", A(44), (s, f) => LINE(["claude", "gpt", "grok"], "grok", s, f, "smile", -1, -1)),
  one("v1B", w(44, "a"), (s, f) => ({ ...HERO("grok", s, f, [["claude", "smile"], ["gpt", "smile"]], -1) })),
  // 45
  one("v2", A(45), (s, f) => CLOSE("gemini", "all", s, f, "sly")),
  one("v2B", w(45, "it"), (s, f) => TOP("all", s, f, [["gemini", "smile"]], 1)),
  one("v2C", w(45, "and"), (s, f) => LEAD("gemini", "all", s, f, pg("v2", "GEMINI'S TRADE", ["+80 SQUARE FEET", "NO STORM SHELTER"], [W(45, "pay"), W(45, "shelter")], AI_COL.gemini)(f), "set")),
  // 46 the vote
  one("v3", A(46), (s, f) => THING("ballot", "all", s, f, [["claude", "smile"]], -1)),
  one("v3B", w(46, "gpt"), (s, f) => THING("ballot", "all", s, f, [["gpt", "smile"]], 1)),
  one("v3C", w(46, "grok"), (s, f) => THING("ballot", "all", s, f, [["grok", "smile"]], -1)),
  // 47
  one("v4", A(47), (s, f) => THING("ballot", null, s, f, [["gemini", "smile"]], 1, { houses: [H("claude2", { x: -0.2, z: 27 })], props: [{ p: "ballot", x: 3.4, z: 18 }] })),
  one("v4B", w(47, "its", 2), (s, f) => TWO("gemini", "claude", null, s, f, "nervous", "smile", -1, 1, { houses: [H("claude2", { x: 0.1, z: 25.5 })] })),
  // 48
  one("v5", A(48), (s, f) => FOUR("all", s, f, "smile", -1, 1)),
  // 49 the tour
  one("x1", A(49), (s, f) => HERO("all", s, f, [["mark", "beam"], ["dana", "beam"]])),
  one("x1B", w(49, "the"), (s, f) => TOP("all", s, f, [["dana", "smile"]], -1)),
  // 50
  one("x2", A(50), (s, f) => TRUCK(s, f, [["mark", "smile"], ["dana", "smile"]])),
  one("x2B", w(50, "and"), (s, f) => HERO("all", s, f, [], -1, { people: [P("mark", -1.1, 21.5, "smile", 1)], cam: { pos: [2.4 - 1.0 * smooth((f - s.a) / 90), 1.5, 15.6], look: [0.6, 1.0, 24], fov: 38, roll: 0 } })),
  one("x2C", w(50, "there's"), (s, f) => THING("stove", "all", s, f, [["dana", "smile"], ["mark", "smile"]])),
  // 51
  one("x3", A(51), (s, f) => CLOSE("dana", "all", s, f, "smile", W(51, "719"), -1)),
  one("x3B", w(51, "and"), (s, f) => BOARDS(["grok", "gemini"], s, f, by("x3", "SCORE", [["all", 66.2, "66.2"], ["grok", 65.7, "65.7"], ["claude", 64.9, "64.9"], ["gpt", 64.3, "64.3"], ["gemini", 63.3, "63.3"]], 70, 5), "smile")),
  // 52
  one("x4", A(52), (s, f) => HERO("all", s, f, [["dana", "smile"]], 1, { light: "dusk" })),
  one("x4B", w(52, "the"), (s, f) => HERO("con", s, f, [["boss", "nervous"]], -1, { light: "dusk" })),
  // 53
  one("x5", A(53), (s, f) => CASH(s, f, [2.24, "$224K"], [2.23, "$223K"], [["boss", "smile"], ["mark", "neutral"]])),
  // 54
  one("x6", A(54), (s, f) => ({ ...ROW(["con", "all"], s, f), cam: { pos: [3 - 2 * smooth((f - s.a) / 150), 7.4, 4.5], look: [0, 1.2, 25], fov: 42, roll: 0 }, people: [P("boss", 9.2, 20.8, "neutral"), P("mark", -1.6, 20.8, "smile"), P("dana", -8.1, 20.8, "smile")] })),
  one("x6B", w(54, "and"), (s, f) => HERO(H("all", { lit: "fire" }), s, f, [["mark", "smile"], ["dana", "relief"]], -1, NIGHT)),
  one("x6C", w(54, "instead"), (s, f) => HERO(H("con", { lit: "dark" }), s, f, [["boss", "nervous"]], 1, NIGHT)),
  // 55 no shelter
  one("z1", A(55), (s, f) => LINE(["mark", "dana"], "all", s, f, "nervous", -1, 1, { light: "storm" })),
  one("z1B", w(55, "its"), (s, f) => HERO("all", s, f, [["mark", "nervous"]], 1, { light: "storm" })),
  one("z1C", w(55, "in"), (s, f) => ({ light: "storm", tornado: true, dof: 0, shadowR: 40, focus: [0, 2, 20], houses: [H("all", { x: 6.4, z: 26 })], people: [P("dana", 2.4, 18.6, "shock"), P("mark", 1.0, 18.9, "nervous")], cam: { pos: [0.6, 2.2, 7.8 + 0.8 * smooth((f - s.a) / 150)], look: [-1.0, 3.1, 19], fov: 44, roll: 0 } })),
  // 56
  one("z2", A(56), (s, f) => CASH(s, f, [2.3, "$3,900"], [0.42, "$719"], [["mark", "sad"], ["dana", "sad"]], -1, { light: "storm", houses: [H("all", { x: 7.5, z: 29 })] })),
  // 57
  one("z3", A(57), (s, f) => FOUR("all", s, f, "set", -1, -1, { light: "storm" })),
  one("z3B", w(57, "and", 2), (s, f) => THING("shelter", null, s, f, [["dana", "stern"], ["mark", "sad"]], -1, { light: "storm" })),
  // 58
  one("e1", A(58), (s, f) => LINE(["mark", "dana", "maya", "luke"], "all", s, f, "neutral", -1, 1)),
  one("e1B", w(58, "the"), (s, f) => TOP("all", s, f, [["mark", "neutral"], ["dana", "neutral"]], 1)),
  one("e1C", w(58, "they"), (s, f) => MENU(s, f, 1.2, 2.7, [["claude", 1.42, "sad"], ["gemini", 1.62, "sad"]])),
  one("e1D", w(58, "they", 2), (s, f) => TRUCK(s, f, [["mark", "set"], ["dana", "smile"]])),
  // 59 the question
  one("ask", A(59), (s, f) => CLOSE("mark", "all", s, f, "neutral")),
  one("askB", w(59, "do"), (s, f) => TOPL("all", s, f, [["dana", "smile"]], -1)),
  one("askC", w(59, "or"), (s, f) => THING("shelter", "grok", s, f, [["mark", "neutral"], ["dana", "neutral"]], 1)),
  // 60 next
  one("next", A(60), (s, f) => LINE(["mark", "dana", "maya", "luke"], "all", s, f, { mark: "smile", dana: "smile", maya: "grin", luke: "beam" }, -1, -1, { light: "dusk", cam: { pos: [-2.6 + 0.7 * smooth((f - s.a) / 120), 2.0, 7.4], look: [-2.1, 1.75, 16.5], fov: 42, roll: 0 } })),
];
export const STORY = makeStory(C.map(([n, a]) => [n, a] as [string, number]), TOTAL, Object.fromEntries(C.map(([n, , s]) => [n, s])));
export const { SHOTS, shotAt, specAt, whipAt } = STORY;
const sh = (g: string) => { const s = SHOTS.find((x) => x.g === g); if (!s) throw new Error("no shot " + g); return s; };
const NAME: Record<AI, string> = { claude: "CLAUDE HAIKU 5.5", gpt: "GPT-6.1 TERRA", grok: "GROK 4.7", gemini: "GEMINI 4 HYDROGEN" };
const RED = "#d2262a", GRN = "#1f8a4c", BLK = "#22222a";
const tag = (t: AI, a: string, b = a): Item => ({ key: `t-${a}`, kind: "tag", text: NAME[t], f0: sh(a).a, f1: sh(b).b, y: 7, bg: AI_COL[t] });
const pill = (g: string, text: string, sub: string, f0: number, size = 90, x = 74): Item => ({ key: `p-${g}`, kind: "pill", text, sub, f0, f1: sh(g).b, y: 19, x, size });
/** shots with a model-name tag at the top left: their stamp sits right of it */
const TAGGED = ["d1B", "d2B", "d3B", "d4C"];
const stamp = (g: string, text: string, f0: number, bg = RED, size = 110): Item => ({ key: `s-${g}`, kind: "stamp", text, f0, f1: sh(g).b, y: 13, x: g === "d4C" ? 69 : TAGGED.includes(g) ? 64 : 50, rot: -3, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  stamp("hookW", "WINNER: GROK", W(0, "won"), BLK), stamp("payC", "$100,000 LIMIT", W(1, "barely"), BLK), stamp("honB", "NOT BUILDING PLANS", W(2, "engineer"), RED, 100),
  { key: "c-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: sh("g0").a, f1: sh("g0").b, y: 7, bg: AI_COL.gpt }, pill("fam", "THE BENNETTS", "two adults, 44 and 43", W(3, "mark"), 70, 50),
  stamp("conC", "$1,939 OVER", W(9, "over"), RED), stamp("jobC", "1,000 HOURS MAX", W(11, "1000"), BLK, 100),
  stamp("fac", "MODULAR HOUSE", W(15, "factory"), "#7a4fa8", 100),
  tag("gpt", "d1", "d1B"), tag("claude", "d2", "d2C"), tag("grok", "d3", "d3B"), tag("gemini", "d4", "d4C"), tag("gemini", "d5"),
  stamp("d1B", "$87,659", W(17, "87700"), AI_COL.gpt), stamp("d2B", "$93,033", W(18, "93000"), AI_COL.claude), stamp("d3B", "$372 A YEAR", W(19, "lowest"), AI_COL.grok, 100), stamp("d4C", "REJECTED TWICE", W(20, "sent"), RED, 84), stamp("d5C", "701 OWNER HOURS", W(21, "700"), AI_COL.gemini, 90),
  stamp("t1C", "HOTTEST INSIDE: 79°F", W(22, "80"), GRN, 90), stamp("t2B", "INSIDE: 61.6°F", W(23, "62"), "#1f56b8", 100), stamp("t3C", "NO POWER NEEDED", W(24, "lit"), GRN, 90),
  stamp("a2B", "$7,680 OF PANELS", W(26, "price"), RED, 90), stamp("f1B", "NO MORE SOLAR", W(27, "pulls"), AI_COL.grok, 100), stamp("f2C", "18,000 BTU", W(28, "bigger"), AI_COL.gemini, 110), stamp("f4B", "NO SHELTER", W(30, "down", 2), RED),
  stamp("s2", "65.7", W(34, "66"), GRN, 160), stamp("s2C", "$94,484", W(34, "94484"), GRN), stamp("l2B", "DISQUALIFIED", W(36, "disqualified"), RED),
  stamp("c1C", "200 HOURS", W(37, "200"), RED), stamp("y2", "SAVES $13,900", W(40, "saves"), GRN, 100), stamp("y3B", "$199,497", W(41, "199000"), AI_COL.gpt), stamp("y4", "+$12,100", W(42, "12000"), RED),
  stamp("v0C", "SECRET VOTE", W(43, "names"), BLK, 100), stamp("v4", "PICKS CLAUDE'S", W(47, "claude's"), AI_COL.gemini, 100), stamp("v5", "4 OUT OF 4", W(48, "accept"), GRN, 130),
  stamp("x2B", "FLOOR: 18 INCHES UP", W(50, "18"), "#7a4fa8", 90), stamp("x3", "$99,281", W(51, "99281"), "#7a4fa8", 120), stamp("x4", "$659 A YEAR", W(52, "659"), GRN, 100), stamp("x4B", "$1,006 A YEAR", W(52, "1000"), RED, 100), stamp("x5", "$1,349 APART", W(53, "1300"), "#7a4fa8", 100),
  stamp("x6B", "66.5°F INSIDE", W(54, "66"), GRN, 100), stamp("x6C", "23.5°F INSIDE", W(54, "24") - 14, "#1f56b8", 100), stamp("z1B", "TIES: 135 MPH", W(55, "135"), BLK, 100), stamp("z1C", "MOORE, MAY 20, 2013", W(55, "moore"), RED, 90),
  stamp("z3B", "3 AGREED HOUSES, 0 SHELTERS", W(57, "no"), RED, 90), stamp("askB", "480 SQUARE FEET", W(59, "80"), "#7a4fa8", 90),
] as Item[]).filter((i) => i.f1 - i.f0 > 8);
export const CAPTION_MUTE: [number, number][] = [];
