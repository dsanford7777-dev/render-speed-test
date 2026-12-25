// "The quarterback tier list, with rings and without" (AIRunsEverything): the shots, on the shared football set. The players
// wear team colours with no logos and only loosely resemble the men; the boards hold the AIs' saved answers (./boards.ts).
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, aside, board, desk, host, coach, coaches, screen, Expr, Item, Spec, Vid, ShotDef } from "../mascotfb/kit";
import { AI_COL } from "../mascotfb/paint";
import * as B from "./boards";

const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the set dressed for a player's own team */
const TEAM: Record<string, string> = { "Aaron Rodgers": "Green Bay Packers", "Tom Brady": "New England Patriots", "Joe Montana": "San Francisco 49ers", "Peyton Manning": "Indianapolis Colts",
  "Patrick Mahomes": "Kansas City Chiefs", "Terry Bradshaw": "Pittsburgh Steelers", "Dan Marino": "Miami Dolphins", "Joe Namath": "New York Jets" };
const vid = (h: string, a = "New England Patriots"): Vid => ({ name: "QbTiers", teams: [h, a] });
const VID = vid("Green Bay Packers");
const BR = board(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID);
const QB = (s: ShotDef, f: number, who: string, expr: Expr, side = 1, kAt = -1) => coach(vid(TEAM[who], who === "Tom Brady" ? "Green Bay Packers" : undefined))(s, f, "player:" + who, side * 6, expr, side, kAt);
const TWO = (s: ShotDef, f: number, a: string, ea: Expr, b: string, eb: Expr, side = 1, kAt = -1) => coaches(vid(TEAM[a], TEAM[b]))(s, f, ["player:" + a, ea], ["player:" + b, eb], side, kAt);
const ROD = "Aaron Rodgers", BRADY = "Tom Brady", MON = "Joe Montana", PEY = "Peyton Manning", MAH = "Patrick Mahomes", BRA = "Terry Bradshaw", MAR = "Dan Marino", NAM = "Joe Namath";
const n = (f: number, ...at: number[]) => at.filter((x) => f >= x).length;

const CUTS: [string, number][] = [
  // 0: We asked 4 AI models to sort 26 of the greatest quarterbacks into tiers. Then we told them championships don't count. Tom Brady stayed on top. Joe Montana fell. And Aaron Rodgers made the top tier, 12 times out of 12.
  ["hRod", 0], ["hFour", W(0, "models") - 2], ["hTwo", W(0, "26") - 2], ["hTier", W(0, "into") - 4], ["hNo", W(0, "then") - 2], ["hBra", W(0, "tom") - 2], ["hMon", W(0, "joe") - 2], ["hRod2", W(0, "aaron") - 4],
  // 1: Claude, GPT, Grok and Gemini got the same sheet: stats, MVPs, Pro Bowls and rings, through the 2025 season. Only 4 quarterbacks fit in the top tier, the S tier. Each AI sorted the list 3 times with championships, and 3 times without.
  ["sDesk", A(1)], ["sSheet", W(1, "same") - 2], ["sSea", W(1, "through") - 2], ["sFour", W(1, "only") - 2], ["sEach", W(1, "each") - 2], ["sRule", W(1, "3") - 2],
  // 2: Start with Rodgers. A fan page's tier list put him in B, 2 tiers from the top. No AI ever did. With rings, he was one tier from the top, every single time. Without rings, he was S tier, every single time. He has one ring, but 4 MVPs. Only Peyton Manning has more.
  ["rRod", A(2)], ["rFan", W(2, "fan") - 2], ["rNo", W(2, "no") - 2], ["rA", Wn(2, "with", 2) - 2], ["rS", W(2, "without") - 2], ["rOne", Wn(2, "he", 3) - 2], ["rPey", W(2, "only") - 2],
  // 3: Montana went the other way. With rings, he was S tier in all 12 tries. Take away his 4 titles, and he stayed there once. That was Grok. What's left is 2 MVPs and 3 All-Pro seasons, and most tries moved him down one tier.
  ["mMon", A(3)], ["mCnt", W(3, "with") - 2], ["mTake", W(3, "take") - 2], ["mCnt2", W(3, "stayed") - 4], ["mGrok", W(3, "that") - 2], ["mLeft", W(3, "whats") - 2], ["mMost", W(3, "most") - 4],
  // 4: Patrick Mahomes fell too. S tier in 11 of 12 with rings. 2 of 12 without. The one that left him out the first time was Claude. Its reason: "his career is still unfinished."
  ["pMah", A(4)], ["pCnt", W(4, "s") - 2], ["pMah2", W(4, "one") - 6], ["pCla", W(4, "claude") - 6], ["pWhy", W(4, "his") - 2],
  // 5: But nobody fell further than Terry Bradshaw. On the first try, with his 4 titles, Grok put him in the S tier, along with Brady. Without them, Grok put him in D, the very bottom. So did GPT and Gemini. He threw 212 touchdowns, and 210 interceptions.
  ["bBra", A(5)], ["bGro", W(5, "on") - 2], ["bS", W(5, "grok") - 2], ["bD", W(5, "without") - 2], ["bSo", W(5, "so") - 2], ["bThr", W(5, "threw") - 6],
  // 6: So what about Brady? Take away all 7 championships, and he was still S tier in 11 of 12 tries. He has more passing yards and more touchdowns than anyone on the list.
  ["yBra", A(6)], ["yCnt", W(6, "take") - 2], ["yMore", W(6, "more") - 8],
  // 7: And Dan Marino, who never won one? With rings, he made the top 2 tiers in 3 of 12 tries. Without them, 8 of 12.
  ["dMar", A(7)], ["dCnt", W(7, "made") - 2], ["dCnt2", W(7, "without") - 2],
  // 8: The strangest pick was Joe Namath. Grok had him in B, ahead of Marino. Its reason: "1 SB win and early awards." Then we asked again, and Grok dropped him to D.
  ["nNam", A(8)], ["nB", W(8, "grok") - 2], ["nWhy", W(8, "its") - 2], ["nGro", W(8, "then") - 2], ["nD", W(8, "dropped") - 4],
  // 9: How close was the fan list? With rings, GPT and Gemini picked the same top 4 on the first try: Brady, Montana, Manning and Mahomes. The fight is everything below that.
  ["fDesk", A(9)], ["fSame", W(9, "gpt") - 2], ["fFan", W(9, "brady") - 4], ["fFig", W(9, "fight") - 6],
  // 10: So is Aaron Rodgers a top 4 quarterback ever, or do you need more than one ring?
  ["zRod", A(10)], ["zMon", W(10, "or") - 2],
];

const SPECS: Record<string, Spec> = {
  hRod: (s, f) => QB(s, f, ROD, "stern", 1),
  hFour: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1),
  hTwo: (s, f) => TWO(s, f, MON, "set", MAH, "set", 1, W(0, "greatest")),
  hTier: (s, f) => BR(s, f, B.EMPTY, 1, W(0, "tiers")),
  hNo: (s, f) => SCREEN(s, f, B.NORINGS, W(0, "dont")),
  hBra: (s, f) => QB(s, f, BRADY, "grin", -1, W(0, "top")),
  hMon: (s, f) => QB(s, f, MON, "dazed", 1, W(0, "fell")),
  hRod2: (s, f) => QB(s, f, ROD, "grin", -1, W(0, "12")),

  sDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "gemini")),
  sSheet: (s, f) => BR(s, f, B.SHEET(Math.max(1, n(f, W(1, "stats"), W(1, "mvps"), W(1, "pro"), W(1, "rings")))), -1, W(1, "rings")),
  sSea: (s, f) => QB(s, f, MAH, "grin", 1, W(1, "2025")),
  sFour: (s, f) => SCREEN(s, f, B.FOURMAX, W(1, "s")),
  sEach: (s, f) => HOST(s, f, "ai:gemini", "set", 1, W(1, "sorted")),
  sRule: (s, f) => BR(s, f, B.TRIES(f >= Wn(1, "3", 2) - 2 ? 2 : 1), 1, W(1, "without")),

  rRod: (s, f) => QB(s, f, ROD, "set", 1, W(2, "rodgers")),
  rFan: (s, f) => BR(s, f, B.FANB, 1, W(2, "b")),
  rNo: (s, f) => DESK(s, f, { "ai:claude": "neutral", "ai:gpt": "stern", "ai:grok": "stern", "ai:gemini": "neutral" }, -1, W(2, "ever")),
  rA: (s, f) => SCREEN(s, f, B.RODA, W(2, "one")),
  rS: (s, f) => BR(s, f, B.RODS, -1, W(2, "s")),
  rOne: (s, f) => QB(s, f, ROD, "smile", -1, W(2, "mvps")),
  rPey: (s, f) => QB(s, f, PEY, "smile", 1, W(2, "manning")),

  mMon: (s, f) => QB(s, f, MON, "neutral", 1, W(3, "other")),
  mCnt: (s, f) => BR(s, f, B.MONN(false), 1, W(3, "12")),
  mTake: (s, f) => QB(s, f, MON, "nervous", -1, W(3, "titles")),
  mCnt2: (s, f) => BR(s, f, B.MONN(true), -1, W(3, "once")),
  mGrok: (s, f) => HOST(s, f, "ai:grok", "smile", 1, W(3, "grok")),
  mLeft: (s, f) => SCREEN(s, f, B.MONL(f >= Wn(3, "3", 1) ? 2 : 1), Wn(3, "3", 1)),
  mMost: (s, f) => BR(s, f, B.MOND, 1, W(3, "down")),

  pMah: (s, f) => QB(s, f, MAH, "nervous", -1, W(4, "fell")),
  pCnt: (s, f) => BR(s, f, B.MAHN(f >= W(4, "2") - 2), 1, W(4, "2")),
  pMah2: (s, f) => QB(s, f, MAH, "stern", 1, W(4, "out")),
  pCla: (s, f) => HOST(s, f, "ai:claude", "smile", -1, W(4, "claude")),
  pWhy: (s, f) => SCREEN(s, f, B.CLAUDEQ, W(4, "unfinished")),

  bBra: (s, f) => QB(s, f, BRA, "neutral", 1, W(5, "bradshaw")),
  bGro: (s, f) => HOST(s, f, "ai:grok", "set", -1, W(5, "titles")),
  bS: (s, f) => BR(s, f, B.GROKS, 1, W(5, "s")),
  bD: (s, f) => SCREEN(s, f, B.GROKD, W(5, "d")),
  bSo: (s, f) => BR(s, f, B.BRADD(1 + n(f, W(5, "gpt"), W(5, "gemini"))), -1, W(5, "gemini")),
  bThr: (s, f) => QB(s, f, BRA, "dazed", -1, W(5, "interceptions")),

  yBra: (s, f) => QB(s, f, BRADY, "set", 1, W(6, "brady")),
  yCnt: (s, f) => BR(s, f, B.BRAN(f >= W(6, "11") - 6), 1, W(6, "11")),
  yMore: (s, f) => QB(s, f, BRADY, "grin", -1, W(6, "touchdowns")),

  dMar: (s, f) => QB(s, f, MAR, "neutral", 1, W(7, "never")),
  dCnt: (s, f) => BR(s, f, B.MARN(false), -1, W(7, "3")),
  dCnt2: (s, f) => BR(s, f, B.MARN(f >= W(7, "8") - 4), 1, W(7, "8")),

  nNam: (s, f) => QB(s, f, NAM, "grin", 1, W(8, "namath")),
  nB: (s, f) => BR(s, f, B.NAMB, -1, W(8, "b")),
  nWhy: (s, f) => SCREEN(s, f, B.NAMQ, W(8, "win")),
  nGro: (s, f) => HOST(s, f, "ai:grok", "dazed", 1, W(8, "again")),
  nD: (s, f) => BR(s, f, B.NAMD, 1, W(8, "d")),

  fDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(9, "close")),
  fSame: (s, f) => SCREEN(s, f, B.SAME, W(9, "4")),
  fFan: (s, f) => BR(s, f, B.FANS4(n(f, W(9, "brady"), W(9, "montana"), W(9, "manning"), W(9, "mahomes"))), -1, W(9, "mahomes")),
  fFig: (s, f) => TWO(s, f, ROD, "stern", MAR, "stern", 1, W(9, "everything")),

  zRod: (s, f) => aside(QB(s, f, ROD, "set", 1, W(10, "4")), 0.42),
  zMon: (s, f) => aside(QB(s, f, MON, "stern", 1, W(10, "more")), 0.42),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const E = (g: string) => sh(g).b, S = (g: string) => sh(g).a;
const pill = (g: string, text: string, sub: string, f0 = S(g) + 2, size = 96, y = 24.5): Item => ({ key: g + text, kind: "pill", text, sub, f0, f1: E(g), y, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", y = 25): Item => ({ key: g + "st", kind: "stamp", text, f0, f1: E(g), y, rot: -4, bg, fg: "#ffffff", size: 150 });
const FOUR = "CLAUDE|GPT|GROK|GEMINI", GREEN = "#1d7a46";
export const ITEMS = (): Item[] => ([
  pill("hRod", "TOP TIER?", "Aaron Rodgers", 0, 104),
  { key: "h-four", kind: "chips", text: FOUR, f0: S("hFour"), f1: E("hFour"), y: 33.5 },
  pill("hBra", "STAYED", "Tom Brady"), stamp("hMon", "FELL", W(0, "fell")), stamp("hRod2", "12 OF 12", W(0, "12"), GREEN),
  { key: "s-four", kind: "chips", text: FOUR, f0: S("sDesk"), f1: E("sDesk"), y: 33.5 },
  pill("rRod", "RODGERS", "Green Bay's No. 12"), stamp("rNo", "NEVER", W(2, "ever"), "#d2262a", 29),
  pill("rOne", "4 MVPs", "one ring", Wn(2, "4", 1) - 2, 104), pill("rPey", "5 MVPs", "Peyton Manning", W(2, "peyton"), 104),
  pill("mMon", "MONTANA", "4 titles"), pill("mTake", "NO RINGS", "Joe Montana"),
  { key: "t-grok", kind: "tag", text: "GROK 4.7, TRY 1", f0: S("mGrok"), f1: E("mGrok"), y: 18.2, bg: AI_COL.grok },
  pill("pMah", "MAHOMES", "3 titles"), stamp("pMah2", "LEFT OUT", W(4, "left")),
  { key: "t-claude", kind: "tag", text: "CLAUDE HAIKU 5.5, TRY 1", f0: S("pCla"), f1: E("pWhy"), y: 18.2, bg: AI_COL.claude },
  pill("bBra", "BRADSHAW", "4 titles"), pill("bThr", "212 TDs, 210 INTs", "Terry Bradshaw", W(5, "212") - 2, 74),
  { key: "t-grok2", kind: "tag", text: "GROK 4.7, TRY 1", f0: S("bGro"), f1: E("bGro"), y: 18.2, bg: AI_COL.grok },
  pill("yBra", "BRADY", "7 titles"), pill("yMore", "649 TDs", "89,214 passing yards", W(6, "passing"), 104),
  pill("dMar", "MARINO", "0 titles"), pill("sSea", "THROUGH 2025", "regular seasons", S("sSea") + 2, 84),
  pill("nNam", "NAMATH", "173 TDs, 220 INTs"), { key: "t-grok3", kind: "tag", text: "GROK 4.7, TRY 2", f0: S("nGro"), f1: E("nGro"), y: 18.2, bg: AI_COL.grok },
  pill("fFig", "TIER A OR B?", "Rodgers and Marino"),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
