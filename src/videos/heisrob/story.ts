// "4 AIs re-voted the Heisman" (AIRunsEverything): the shots, on the shared football set. The players wear team colours and
// their college numbers with no logos and only loosely resemble the men; the boards hold the AIs' saved ballots (./boards.ts).
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, aside, board, desk, host, coach, coaches, screen, Expr, Item, Spec, Vid, ShotDef } from "../mascotfb/kit";
import { AI_COL } from "../mascotfb/paint";
import * as B from "./boards";

const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** each player in his college colours and number, and the team across from him */
type Man = { who: string; team: string; v: string };
const m = (team: string, num: number, skin: string, v: string): Man => ({ who: `player@${team}:${num}${skin}`, team, v });
const YOUNG = m("Texas", 10, ":brown", "USC"), BUSH = m("USC", 5, ":brown", "Texas"), SUH = m("Nebraska", 93, ":brown", "Alabama"), INGRAM = m("Alabama", 22, ":brown", "Nebraska");
const MANNING = m("Tennessee", 16, "", "Michigan"), WOODSON = m("Michigan", 2, ":brown", "Tennessee"), MCC = m("Stanford", 5, "", "Alabama"), HENRY = m("Alabama", 2, ":dark", "Stanford");
const FITZ = m("Pittsburgh", 1, ":dark", "Oklahoma"), WHITE = m("Oklahoma", 18, "", "Pittsburgh"), FAULK = m("San Diego State", 28, ":brown", "Miami"), GROSS = m("Florida", 8, "", "Nebraska");
const FRAZ: Man = { who: "player:Frazier", team: "Nebraska", v: "Ohio State" };
const vid = (h: string, a: string): Vid => ({ name: "HeisRob", teams: [h, a] });
const VID = vid("Texas", "USC");
const BR = (s: ShotDef, f: number, b: Parameters<ReturnType<typeof board>>[2], side = 1, kAt = -1, v = VID) => board(v)(s, f, b, side, kAt);
const DESK = desk(VID), HOST = host(VID);
const SCREEN = (s: ShotDef, f: number, b: Parameters<ReturnType<typeof screen>>[2], kAt = -1, v = VID) => screen(v)(s, f, b, kAt);
const ONE = (s: ShotDef, f: number, p: Man, expr: Expr, side = 1, kAt = -1) => coach(vid(p.team, p.v))(s, f, p.who, side * 6, expr, side, kAt);
const TWO = (s: ShotDef, f: number, a: Man, ea: Expr, b: Man, eb: Expr, side = 1, kAt = -1) => coaches(vid(a.team, b.team))(s, f, [a.who, ea], [b.who, eb], side, kAt);
const n = (f: number, ...at: number[]) => at.filter((x) => f >= x).length;
const NEB = vid("Nebraska", "Alabama"), TEN = vid("Tennessee", "Michigan"), STA = vid("Stanford", "Alabama"), PIT = vid("Pittsburgh", "Oklahoma");

const CUTS: [string, number][] = [
  // 0: We asked 4 AI models who was robbed of a Heisman. Most of their ballots said Nebraska's Suh. Then we let the bowl games count, and 9 ballots out of 12 said Vince Young. Nobody said Peyton Manning.
  ["hYou", 0], ["hFour", W(0, "ai") - 2], ["hSuh", W(0, "most") - 2], ["hBowl", W(0, "then") - 2], ["hYou2", W(0, "9") - 2], ["hMan", W(0, "nobody") - 2],
  // 1: Claude, GPT, Grok and Gemini voted again on 8 real races, the winner against one player who lost. Real Heisman voters vote before the bowls, so the first round worked that way. In round 2, the bowls counted. Every AI filled out 3 ballots a round.
  ["sDesk", A(1)], ["sRace", W(1, "voted") + 6], ["sOne", W(1, "one") - 2], ["sR1", Wn(1, "real", 2) - 2], ["sHost", W(1, "first") - 4], ["sR2", W(1, "in") - 2], ["sThree", W(1, "every") - 2],
  // 2: Start with 2005, Reggie Bush or Vince Young. Before the bowls, Bush kept his trophy on 7 of 12 ballots. Then Young beat him in the Rose Bowl, with 467 yards and 3 touchdowns. Count that game, and Young won all 12. Grok's reason: "He met the Heisman winner on the biggest stage and outplayed him."
  ["yTwo", A(2)], ["yCnt", W(2, "before") - 2], ["yBush", W(2, "ballots") - 14], ["yYou", W(2, "then") - 2], ["yRose", W(2, "467") - 4], ["yCnt2", W(2, "count") - 2], ["yGrok", W(2, "groks") - 2], ["yQ", W(2, "biggest") - 14],
  // 3: Suh finished 4th in 2009. Alabama's Mark Ingram won it. Before the bowls, 10 of 12 ballots took it from Ingram and gave it to Suh. He had 23 tackles for loss and 12 sacks, as a defensive tackle. Gemini called fourth place "a glaring oversight." Then Ingram scored twice in the title game, and Suh dropped to 7.
  ["uFour", A(3)], ["uIng", W(3, "alabamas") - 2], ["uCnt", W(3, "before") - 2], ["uSuh", W(3, "gave") - 2], ["uStat", W(3, "23") - 4], ["uSuh2", W(3, "as") - 2], ["uGem", W(3, "gemini") - 2], ["uQ", W(3, "glaring") - 6], ["uIng2", W(3, "then") - 2], ["uCnt2", Wn(3, "suh", 3) - 2],
  // 4: Now the one Tennessee fans want. In 1997, Peyton Manning threw 36 touchdowns, and lost to a cornerback, Michigan's Charles Woodson. Woodson kept it on 10 of 12 ballots, before the bowls and after. On the first ballots, only Claude gave it to Manning.
  ["mFan", A(4)], ["mMan", W(4, "in") - 2], ["mTwo", W(4, "lost") - 6], ["mWoo", W(4, "charles") - 4], ["mCnt", W(4, "kept") - 2], ["mFirst", W(4, "first") - 8],
  // 5: Christian McCaffrey got the strangest result. In 2015 he set the all-purpose yards record, and before the bowls, he beat Derrick Henry on 10 of 12 ballots. Then he put up 368 yards in the Rose Bowl, and fell to 4. Henry had scored 5 playoff touchdowns and won the national title.
  ["cMcc", A(5)], ["cMcc2", W(5, "set") - 4], ["cCnt", W(5, "before") - 2], ["cPut", W(5, "then") - 2], ["cCnt2", W(5, "fell") - 14], ["cHen", Wn(5, "henry", 2) - 2], ["cTit", W(5, "playoff") - 2],
  // 6: Larry Fitzgerald lost his bowl game and still gained votes. In 2003, he went from 3 ballots to 10. Oklahoma's Jason White, the winner, had completed 13 of 37 passes in the title game.
  ["fFit", A(6)], ["fCnt", W(6, "in") - 2], ["fWhi", W(6, "oklahomas") - 2], ["fStat", W(6, "13") - 4],
  // 7: Add up all 8 races. With the bowls counting, 6 trophies change hands. Tommie Frazier takes one on all 12 ballots. Marshall Faulk and Rex Grossman get one too. Only Woodson and Henry keep theirs.
  ["aDesk", A(7)], ["aSix", W(7, "with") - 2], ["aFra", W(7, "tommie") - 2], ["aTwo", W(7, "marshall") - 2], ["aKeep", W(7, "only") - 2],
  // 8: So should the Heisman vote wait until after the bowls? Or was Manning robbed, no matter what 4 AI models say?
  ["zYou", A(8)], ["zMan", W(8, "or") - 2],
];

const SPECS: Record<string, Spec> = {
  hYou: (s, f) => ONE(s, f, YOUNG, "stern", 1),
  hFour: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(0, "robbed")),
  hSuh: (s, f) => ONE(s, f, SUH, "stern", -1, W(0, "suh")),
  hBowl: (s, f) => BR(s, f, B.ROUND2, 1, W(0, "count")),
  hYou2: (s, f) => ONE(s, f, YOUNG, "grin", 1, W(0, "young")),
  hMan: (s, f) => ONE(s, f, MANNING, "dazed", -1, W(0, "manning")),

  sDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "gemini")),
  sRace: (s, f) => BR(s, f, B.RACES(4), 1, W(1, "winner")),
  sOne: (s, f) => TWO(s, f, BUSH, "smile", YOUNG, "stern", 1, W(1, "lost")),
  sR1: (s, f) => BR(s, f, B.ROUND1, -1, W(1, "before")),
  sHost: (s, f) => HOST(s, f, "ai:gpt", "set", 1, W(1, "way")),
  sR2: (s, f) => SCREEN(s, f, B.ROUND2, W(1, "counted")),
  sThree: (s, f) => BR(s, f, B.THREE, 1, W(1, "3")),

  yTwo: (s, f) => TWO(s, f, BUSH, "set", YOUNG, "set", 1, W(2, "vince")),
  yCnt: (s, f) => BR(s, f, B.ballots("BUSH", "#990000", 7, null), 1, W(2, "7")),
  yBush: (s, f) => ONE(s, f, BUSH, "smile", -1),
  yYou: (s, f) => ONE(s, f, YOUNG, "grin", 1, W(2, "beat")),
  yRose: (s, f) => SCREEN(s, f, B.ROSEB(f >= W(2, "3") - 2 ? 4 : 1), W(2, "3")),
  yCnt2: (s, f) => BR(s, f, B.ballots("YOUNG", B.ORANGE, 5, f >= Wn(2, "12", 2) - 10 ? 12 : null), 1, Wn(2, "12", 2)),
  yGrok: (s, f) => HOST(s, f, "ai:grok", "smile", 1, W(2, "met")),
  yQ: (s, f) => SCREEN(s, f, B.GROKQ, W(2, "outplayed")),

  uFour: (s, f) => BR(s, f, B.FOURTH, 1, W(3, "4th"), NEB),
  uIng: (s, f) => ONE(s, f, INGRAM, "smile", 1, W(3, "won")),
  uCnt: (s, f) => BR(s, f, B.ballots("SUH", B.RED, 10, null), -1, W(3, "10"), NEB),
  uSuh: (s, f) => ONE(s, f, SUH, "grin", -1, Wn(3, "suh", 2)),
  uStat: (s, f) => SCREEN(s, f, B.SUHS(f >= Wn(3, "12", 2) - 2 ? 3 : 2), Wn(3, "12", 2), NEB),
  uSuh2: (s, f) => ONE(s, f, SUH, "stern", 1, W(3, "defensive")),
  uGem: (s, f) => HOST(s, f, "ai:gemini", "stern", -1, W(3, "fourth")),
  uQ: (s, f) => BR(s, f, B.GEMQ, 1, W(3, "oversight"), NEB),
  uIng2: (s, f) => ONE(s, f, INGRAM, "grin", 1, W(3, "twice")),
  uCnt2: (s, f) => BR(s, f, B.ballots("SUH", B.RED, 10, 7), 1, W(3, "7"), NEB),

  mFan: (s, f) => coaches(TEN)(s, f, ["fan@Tennessee:0", "stern"], ["fan@Tennessee:4", "grin"], 1, W(4, "tennessee")),
  mMan: (s, f) => ONE(s, f, MANNING, "set", 1, W(4, "36")),
  mTwo: (s, f) => TWO(s, f, MANNING, "nervous", WOODSON, "smile", 1, W(4, "cornerback")),
  mWoo: (s, f) => ONE(s, f, WOODSON, "grin", -1, W(4, "charles")),
  mCnt: (s, f) => BR(s, f, B.ballots("WOODSON", "#00274c", 10, f >= W(4, "after") - 4 ? 10 : null), 1, W(4, "after"), TEN),
  mFirst: (s, f) => SCREEN(s, f, B.FIRST, W(4, "claude"), TEN),

  cMcc: (s, f) => ONE(s, f, MCC, "nervous", 1, W(5, "strangest")),
  cMcc2: (s, f) => ONE(s, f, MCC, "grin", -1, W(5, "record")),
  cCnt: (s, f) => BR(s, f, B.ballots("McCAFFREY", B.CARD, 10, null), 1, W(5, "10"), STA),
  cPut: (s, f) => ONE(s, f, MCC, "grin", 1, W(5, "368")),
  cCnt2: (s, f) => BR(s, f, B.ballots("McCAFFREY", B.CARD, 10, 4), -1, W(5, "4"), STA),
  cHen: (s, f) => ONE(s, f, HENRY, "smile", -1),
  cTit: (s, f) => SCREEN(s, f, B.HENRYB(f >= W(5, "won") - 2 ? 4 : 2), W(5, "title"), STA),

  fFit: (s, f) => ONE(s, f, FITZ, "smile", 1, W(6, "gained")),
  fCnt: (s, f) => BR(s, f, B.ballots("FITZGERALD", B.BLUE, 3, f >= W(6, "10") - 8 ? 10 : null), 1, W(6, "10"), PIT),
  fWhi: (s, f) => ONE(s, f, WHITE, "nervous", -1, W(6, "winner")),
  fStat: (s, f) => SCREEN(s, f, B.WHITEB, W(6, "37"), PIT),

  aDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(7, "8")),
  aSix: (s, f) => BR(s, f, B.SIX(5), 1, W(7, "6")),
  aFra: (s, f) => ONE(s, f, FRAZ, "grin", 1, W(7, "12")),
  aTwo: (s, f) => TWO(s, f, FAULK, "smile", GROSS, "smile", 1, W(7, "grossman")),
  aKeep: (s, f) => SCREEN(s, f, B.KEEP, W(7, "henry")),

  zYou: (s, f) => aside(ONE(s, f, YOUNG, "set", 1, W(8, "bowls")), 0.42),
  zMan: (s, f) => aside(ONE(s, f, MANNING, "stern", 1, W(8, "robbed")), 0.42),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const E = (g: string) => sh(g).b, S = (g: string) => sh(g).a;
const pill = (g: string, text: string, sub: string, f0 = S(g) + 2, size = 96, y = 24.5): Item => ({ key: g + text, kind: "pill", text, sub, f0, f1: E(g), y, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", y = 25): Item => ({ key: g + "st", kind: "stamp", text, f0, f1: E(g), y, rot: -4, bg, fg: "#ffffff", size: 150 });
const FOUR = "CLAUDE|GPT|GROK|GEMINI";
const chips = (g: string): Item => ({ key: g + "ch", kind: "chips", text: FOUR, f0: S(g), f1: E(g), y: 33.5 });
export const ITEMS = (): Item[] => ([
  pill("hYou", "ROBBED?", "Vince Young", 0, 104), chips("hFour"),
  pill("hSuh", "7 OF 12", "Ndamukong Suh", W(0, "suh") - 4, 104), pill("hYou2", "9 OF 12", "Vince Young", S("hYou2") + 2, 104), pill("hMan", "0 OF 12", "Peyton Manning", S("hMan") + 2, 104),
  chips("sDesk"), pill("sOne", "WINNER v LOSER", "one race: 2005"),
  { key: "t-gpt", kind: "tag", text: "ROUND 1: NO BOWLS", f0: S("sHost"), f1: E("sHost"), y: 18.2, bg: AI_COL.gpt },
  pill("yTwo", "BUSH v YOUNG", "2005"), pill("yBush", "BUSH", "USC, 12-0 at the vote"), stamp("yYou", "41-38", W(2, "beat"), "#bf5700"),
  { key: "t-grok", kind: "tag", text: "GROK 4.7, BALLOT 1", f0: S("yGrok"), f1: E("yQ"), y: 18.2, bg: AI_COL.grok },
  pill("uIng", "INGRAM", "2009 winner"), pill("uSuh", "SUH", "Nebraska, No. 93"), pill("uSuh2", "D-TACKLE", "Ndamukong Suh"),
  { key: "t-gem", kind: "tag", text: "GEMINI 4 HYDROGEN, BALLOT 1", f0: S("uGem"), f1: E("uQ"), y: 18.2, bg: AI_COL.gemini }, pill("uIng2", "2 TDs", "title game", W(3, "scored"), 104),
  pill("mMan", "36 TDs", "Peyton Manning, 1997", W(4, "peyton"), 104), pill("mWoo", "WOODSON", "cornerback, returner"),
  pill("cMcc", "McCAFFREY", "Stanford, 2015"), pill("cMcc2", "3,496 YARDS", "all-purpose record", W(5, "set"), 84), pill("cPut", "368 YARDS", "Rose Bowl", W(5, "368") - 2), pill("cHen", "HENRY", "2015 winner"),
  pill("fFit", "FITZGERALD", "Pitt, 2003", S("fFit") + 2, 84), pill("fWhi", "WHITE", "2003 winner"),
  chips("aDesk"), pill("aFra", "12 OF 12", "Tommie Frazier, 1995", S("aFra") + 2, 104), pill("aTwo", "8 OF 12 EACH", "Faulk 1992, Grossman 2001", S("aTwo") + 2, 84),
  pill("zYou", "WAIT FOR BOWLS?", "Vince Young", S("zYou") + 2, 70), stamp("zMan", "ROBBED?", W(8, "robbed")),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
