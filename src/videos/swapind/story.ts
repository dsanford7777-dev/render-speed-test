// "Indiana on Texas's SEC schedule" (conference swap Short): the shots, on the shared football set (../swapfb). The
// pictures illustrate the AIs' saved answers (experiments/runs/conf-swap-1, conf-swap-1c) and the counts from
// experiments/cfp/swap_report.py; coaches in their teams' colours stand for the teams named, and nothing a coach or a host
// does is a claim of its own. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, rows, host, coach, coaches, screen, aside, hostsInTurn, Item, Spec, Vid } from "../swapfb/kit";
import { asBoard } from "../swapfb/bracket";
import { AI_COL } from "../swapfb/paint";
import { bk, TEXB10, IUSEC, IULOSS, OSU, GPTIU } from "../swapfb/boards";

const VID: Vid = { name: "SwapInd", teams: ["Indiana", "Texas"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), ROWS = rows(VID), HOST = host(VID), COACH = coach(VID), COACHES = coaches(VID), SCREEN = screen(VID), TURN = hostsInTurn(VID);
const CIGNETTI = "coach:Cignetti:headset", SARK = "coach:Sarkisian:headset", DAY = "coach:Day:headset", HEUPEL = "coach:Heupel:headset";
const OU = "coach@Oklahoma:headset", UF = "coach@Florida:headset";
const SB = asBoard;

const CUTS: [string, number][] = [
  // 0: Indiana won the Big Ten. Texas lost the SEC title game. So we swapped their schedules, and asked 4 AIs to call every game.
  ["hook", 0], ["tex", W(0, "texas") - 2], ["ai4", W(0, "asked") - 2],
  // 1: Indiana took Texas's 12 regular-season games. Ohio State. Tennessee. Oklahoma. Florida. Texas took Indiana's.
  ["took", A(1)], ["osu", W(1, "ohio") - 2], ["ouf", W(1, "oklahoma") - 2], ["texi", W(1, "texas") - 2],
  // 2: Texas won the Big Ten in all 10 answers. 5 had it unbeaten. Grok made it the number 1 seed.
  ["won", A(2)], ["grok", W(2, "grok") - 2],
  // 3: Indiana? It never won the SEC. 9 answers had it losing at Tennessee.
  ["iu", A(3)], ["tenn", W(3, "9") - 2],
  // 4: The real Indiana lost to Ohio State, by 4. In 7 answers, it lost to Ohio State again.
  ["real", A(4)], ["again", W(4, "in") - 2],
  // 5: GPT had Indiana 8 and 4. Its words: "A demanding SEC schedule turns a conference champion into a 4-loss team outside the playoff."
  ["gpt", A(5)], ["gq", W(5, "its") - 2],
  // 6: In 6 of 10 answers, the Big Ten champion missed the playoff. Would Indiana survive the SEC? The full test is on the channel.
  ["out", A(6)], ["endQ", W(6, "would") - 2],
];

const SPECS: Record<string, Spec> = {
  // Indiana won the Big Ten.: Indiana's coach
  hook: (s, f) => COACH(s, f, CIGNETTI, -6, "grin", 1, W(0, "ten")),
  // Texas lost the SEC title game. So we swapped their schedules,: Texas's coach
  tex: (s, f) => COACH(s, f, SARK, 6, "dazed", -1, W(0, "lost")),
  // and asked 4 AIs to call every game.: the four AIs at the desk, one by one
  ai4: (s, f) => TURN(s, f),
  // Indiana took Texas's 12 regular-season games.: the two coaches
  took: (s, f) => COACHES(s, f, [CIGNETTI, "set"], [SARK, "smile"], 1, W(1, "12")),
  // Ohio State. Tennessee.
  osu: (s, f) => COACHES(s, f, [DAY, "stern"], [HEUPEL, "stern"], -1, W(1, "tennessee")),
  // Oklahoma. Florida.
  ouf: (s, f) => COACHES(s, f, [OU, "stern"], [UF, "stern"], 1, W(1, "florida")),
  // Texas took Indiana's.: Texas's coach
  texi: (s, f) => COACH(s, f, SARK, 6, "grin", -1, W(1, "texas")),
  // Texas won the Big Ten in all 10 answers. 5 had it unbeaten.
  won: (s, f) => BR(s, f, TEXB10(f >= W(2, "5") ? [1] : [0]), 1, W(2, "10")),
  // Grok made it the number 1 seed.: Grok's bracket after trade 2
  grok: (s, f) => ROWS(s, f, bk("grok", 1, [1]), 1, 6, -1, W(2, "1")),
  // Indiana? It never won the SEC.
  iu: (s, f) => BR(s, f, IUSEC([0], 2), 1, W(3, "never")),
  // 9 answers had it losing at Tennessee.
  tenn: (s, f) => BR(s, f, IULOSS([0]), -1, W(3, "tennessee")),
  // The real Indiana lost to Ohio State, by 4.: the big screen
  real: (s, f) => SCREEN(s, f, SB(OSU([0])), W(4, "4")),
  // In 7 answers, it lost to Ohio State again.
  again: (s, f) => BR(s, f, IULOSS([1]), 1, W(4, "7")),
  // GPT had Indiana 8 and 4.: GPT at the desk
  gpt: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(5, "8")),
  // Its words: ...: GPT's own words
  gq: (s, f) => BR(s, f, GPTIU([0, 1, 2, 3]), -1, W(5, "demanding")),
  // In 6 of 10 answers, the Big Ten champion missed the playoff.
  out: (s, f) => BR(s, f, IUSEC([2], 3), 1, W(6, "6")),
  // Would Indiana survive the SEC? The full test is on the channel.: Indiana's coach (right of the end card)
  endQ: (s, f) => aside(COACH(s, f, CIGNETTI, -6, "dazed", -1, W(6, "survive")), 0.2),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const ITEMS = (): Item[] => ([
  { key: "i-112", kind: "pill", text: "11-2", sub: "Indiana", f0: W(0, "won"), f1: B("hook"), y: 24.5, size: 104 },
  { key: "t-103", kind: "pill", text: "10-3", sub: "Texas", f0: W(0, "lost"), f1: B("tex"), y: 24.5, size: 104 },
  { key: "a-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("ai4"), f1: B("ai4"), y: 18.6 },
  { key: "t-grok", kind: "tag", text: "GROK 4.7", f0: Af("grok"), f1: B("grok"), y: 18.2, bg: AI_COL.grok },
  { key: "t-gpt", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gpt"), f1: B("gq"), y: 18.2, bg: AI_COL.gpt },
  { key: "g-84", kind: "pill", text: "8-4", sub: "Indiana, GPT", f0: W(5, "8"), f1: B("gpt"), y: 24.5, size: 104 },
] as Item[]).filter((i) => i.f1 > i.f0)
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
