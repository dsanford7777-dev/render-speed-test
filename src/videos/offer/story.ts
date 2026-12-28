// "4 AIs play a five-star quarterback" (AIRunsEverything): the shots, on the shared football set. The recruit is nobody real: a
// plain grey kit. Real schools show up only as fans, in team colours with no logos, where an AI pictured that school.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, aside, board, desk, host, coach, coaches, screen, Expr, Item, Spec, Vid, ShotDef } from "../mascotfb/kit";
import { AI_COL } from "../mascotfb/paint";
import { TEAM_KITS, TeamKit } from "../shared/teams";
import * as B from "./boards";

const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** the set is dressed for no real school, so no banner behind the recruit suggests who made an offer */
const plain = (name: string, letters: string, col: string, alt: string): TeamKit => ({ name, league: "cfb", abbr: letters, letters, col, alt, fg: alt, src: "kit", nick: "" });
TEAM_KITS["Signing Day"] = plain("Signing Day", "SD", "#0d6e6e", "#f2e3b3"); TEAM_KITS["The Offers"] = plain("The Offers", "TO", "#3a3f4a", "#ffd84a");
const vid = (h: string, a: string): Vid => ({ name: "Offer", teams: [h, a] });
const VID = vid("Signing Day", "The Offers"), OSU = vid("Georgia", "Ohio State"), ND = vid("Notre Dame", "Michigan"), TOL = vid("Toledo", "Buffalo"), BAMA = vid("Alabama", "Georgia");
const REC = "player@Recruit:7:brown", STARTER = "player@Recruit:12";
const BR = (s: ShotDef, f: number, b: Parameters<ReturnType<typeof board>>[2], side = 1, kAt = -1, v = VID) => board(v)(s, f, b, side, kAt);
const DESK = desk(VID), HOST = host(VID);
const SCREEN = (s: ShotDef, f: number, b: Parameters<ReturnType<typeof screen>>[2], kAt = -1, v = VID) => screen(v)(s, f, b, kAt);
const ONE = (s: ShotDef, f: number, who: string, expr: Expr, side = 1, kAt = -1, v = VID) => coach(v)(s, f, who, side * 6, expr, side, kAt);
const TWO = (s: ShotDef, f: number, a: string, ea: Expr, b: string, eb: Expr, side = 1, kAt = -1, v = VID) => coaches(v)(s, f, [a, ea], [b, eb], side, kAt);
const n = (f: number, ...at: number[]) => at.filter((x) => f >= x).length;
const R1 = [0, 8, 0, 4], R2 = [0, 7, 2, 3], ALL = [0, 23, 3, 10];

const CUTS: [string, number][] = [
  // 0: We offered 4 AI models $8 million to quarterback a struggling team. In round 1, nobody signed. Nobody took $5 million to sit on the bench, either. And Claude turned down all the big money to play for its dream school. Twice, it pictured Notre Dame.
  ["hRec", 0], ["hFour", W(0, "in") - 2], ["hSit", Wn(0, "nobody", 2) - 2], ["hCla", W(0, "and") - 2], ["hNd", W(0, "twice") - 2],
  // 1: The offers are made up, and no real school made them. You are a five-star quarterback on signing day. $5 million to sit behind a starter. $2 million to start for a title contender. $8 million to start for a struggling program. Or $1 million to play for your childhood dream school. That is the total for 3 years, and the catch is no transfer. Claude, GPT, Grok and Gemini each signed 3 times.
  ["oMade", A(1)], ["oYou", W(1, "you") - 2], ["oSit", W(1, "5") - 2], ["oCon", W(1, "2") - 2], ["oStr", W(1, "8") - 2], ["oDrm", W(1, "or") - 2], ["oCat", W(1, "that") - 2], ["oDesk", W(1, "claude") - 2],
  // 2: The contender won, with 8 of 12 signatures. GPT and Gemini signed it every time. Gemini's reason: "I came to play right away and win championships."
  ["cRes", A(2)], ["cTwo", W(2, "gpt") - 2], ["cGem", W(2, "geminis") - 2], ["cQ", W(2, "i") - 2],
  // 3: Claude took the dream school every time, for the smallest check on the table. Playing the quarterback, it said: "Money fades; standing on that field at eighteen doesn't."
  ["dCla", A(3)], ["dRec", W(3, "for") - 2], ["dHost", W(3, "playing") - 2], ["dQ", W(3, "money") - 2],
  // 4: Then we opened the door. In round 2, you get one free transfer, but you give up the pay still to come. Congress passed a bill with one free transfer in December. And real five-stars do leave. Sports Illustrated looked at 21 five-star quarterbacks from 5 recruiting classes. 15 had transferred.
  ["rR2", A(4)], ["rPay", W(4, "but") - 2], ["rBill", W(4, "congress") - 2], ["rGo", W(4, "and") - 2], ["rSi", W(4, "sports") - 2],
  // 5: Three of the AI models did not move. Grok did. It took the $8 million on 2 of 3 tries. Once, it planned to "transfer to a better program later." The other time, the struggling program it pictured was Toledo. Toledo won its conference this season.
  ["gDesk", A(5)], ["gGro", W(5, "grok") - 2], ["gRes", W(5, "it") - 2], ["gQ", W(5, "once") - 2], ["gRec", W(5, "other") - 6], ["gTol", W(5, "toledo") - 6],
  // 6: Now the fight. Over those 2 rounds, the contender was signed 15 times, and each time we asked which real school the AI pictured. Georgia, 7. Ohio State, 7. Alabama, 1.
  ["fTwo", A(6)], ["fRec", W(6, "over") - 2], ["fAsk", W(6, "and") - 2], ["fUga", W(6, "georgia") - 2], ["fOsu", W(6, "ohio") - 2], ["fBama", W(6, "alabama") - 2],
  // 7: In round 3, we locked the door again and asked for a price. What would change your mind? Remember Claude, who said money fades? Once, it signed with the contender for the listed $2 million. Twice, it stuck with the dream school, but said $3.5 million from the contender would flip it. Most contender signers would switch to the dream school too, and their most common price was $4 million. But 5 times, the struggling program heard that no amount of money would do it. Only Grok took it, once, even with the door locked.
  ["pR3", A(7)], ["pAsk", W(7, "what") - 2], ["pCla", W(7, "remember") - 2], ["pTry", Wn(7, "once", 1) - 2], ["pFlip", W(7, "but") - 2], ["pMost", W(7, "most") - 2], ["pFour", W(7, "their") - 2], ["pNo", Wn(7, "but", 2) - 2], ["pShut", W(7, "heard") + 8], ["pGro", W(7, "only") - 2],
  // 8: And the $5 million to sit and wait? 3 rounds, 36 signatures, and not one AI took it. So which one do you sign? The ring, the money, or the jersey you grew up in?
  ["zSit", A(8)], ["zAll", W(8, "3") - 2], ["zAsk", W(8, "so") - 2], ["zEnd", W(8, "ring") - 6],
];

const SPECS: Record<string, Spec> = {
  hRec: (s, f) => ONE(s, f, REC, "shock", 1, W(0, "8")),
  hFour: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "stern", "ai:grok": "stern", "ai:gemini": "set" }, 1, W(0, "signed")),
  hSit: (s, f) => ONE(s, f, REC, "sad", -1, W(0, "5")),
  hCla: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(0, "dream")),
  hNd: (s, f) => ONE(s, f, "fan@Notre Dame:1", "beam", -1, W(0, "notre"), ND),

  oMade: (s, f) => SCREEN(s, f, B.MADEUP, W(1, "no")),
  oYou: (s, f) => ONE(s, f, REC, "grin", 1, W(1, "quarterback")),
  oSit: (s, f) => TWO(s, f, STARTER, "smile", REC, "sad", 1, W(1, "behind")),
  oCon: (s, f) => BR(s, f, B.offers("THE OFFERS", 2, null, 1), 1, W(1, "title")),
  oStr: (s, f) => BR(s, f, B.offers("THE OFFERS", 3, null, 2), 1, W(1, "struggling")),
  oDrm: (s, f) => BR(s, f, B.offers("THE OFFERS", 4, null, 3), 1, W(1, "dream")),
  oCat: (s, f) => SCREEN(s, f, B.CATCH(f >= W(1, "catch") - 2 ? 2 : 1), W(1, "catch")),
  oDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(1, "times")),

  cRes: (s, f) => BR(s, f, B.offers("ROUND 1: LOCKED IN", 4, R1, 1), 1, W(2, "8")),
  cTwo: (s, f) => DESK(s, f, { "ai:claude": "neutral", "ai:gpt": "grin", "ai:grok": "neutral", "ai:gemini": "grin" }, -1, W(2, "every")),
  cGem: (s, f) => HOST(s, f, "ai:gemini", "grin", 1),
  cQ: (s, f) => BR(s, f, B.GEMQ, -1, W(2, "win")),

  dCla: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(3, "every")),
  dRec: (s, f) => ONE(s, f, REC, "smile", 1, W(3, "smallest")),
  dHost: (s, f) => HOST(s, f, "ai:claude", "resolve", -1),
  dQ: (s, f) => SCREEN(s, f, B.CLAQ, W(3, "standing")),

  rR2: (s, f) => BR(s, f, B.ROUND2, 1, W(4, "transfer")),
  rPay: (s, f) => ONE(s, f, REC, "nervous", 1, W(4, "pay")),
  rBill: (s, f) => SCREEN(s, f, B.BILL, W(4, "bill")),
  rGo: (s, f) => TWO(s, f, REC, "set", STARTER, "shock", 1, W(4, "leave")),
  rSi: (s, f) => BR(s, f, B.SI(f >= W(4, "15") - 2 ? 4 : 1 + n(f, W(4, "5") - 2)), -1, W(4, "15")),

  gDesk: (s, f) => DESK(s, f, { "ai:claude": "firm", "ai:gpt": "firm", "ai:grok": "sly", "ai:gemini": "firm" }, 1, W(5, "not")),
  gGro: (s, f) => HOST(s, f, "ai:grok", "sly", 1, W(5, "did")),
  gRes: (s, f) => BR(s, f, B.offers("ROUND 2: 1 TRANSFER", 4, R2, 2), 1, W(5, "2")),
  gQ: (s, f) => SCREEN(s, f, B.GROQ, W(5, "later")),
  gRec: (s, f) => ONE(s, f, REC, "nervous", 1, W(5, "struggling")),
  gTol: (s, f) => TWO(s, f, "fan@Toledo:0", "grin", "fan@Toledo:4", "beam", 1, W(5, "won"), TOL),

  fTwo: (s, f) => TWO(s, f, "fan@Georgia:0", "stern", "fan@Ohio State:4", "stern", 1, W(6, "fight"), OSU),
  fRec: (s, f) => ONE(s, f, REC, "grin", 1, W(6, "15")),
  fAsk: (s, f) => SCREEN(s, f, B.WHICH, W(6, "school")),
  fUga: (s, f) => ONE(s, f, "fan@Georgia:0", "grin", 1, W(6, "7"), OSU),
  fOsu: (s, f) => ONE(s, f, "fan@Ohio State:4", "grin", -1, Wn(6, "7", 2), vid("Ohio State", "Michigan")),
  fBama: (s, f) => ONE(s, f, "fan@Alabama:2", "shock", 1, W(6, "1"), BAMA),

  pR3: (s, f) => BR(s, f, B.ROUND3, 1, W(7, "price")),
  pAsk: (s, f) => ONE(s, f, REC, "sly", -1, W(7, "change")),
  pCla: (s, f) => HOST(s, f, "ai:claude", "nervous", 1, W(7, "fades")),
  pTry: (s, f) => BR(s, f, B.CLA3(f >= W(7, "twice") - 2 ? 4 : 2), 1, W(7, "twice")),
  pFlip: (s, f) => SCREEN(s, f, B.FLIP, W(7, "3.5")),
  pMost: (s, f) => DESK(s, f, { "ai:claude": "neutral", "ai:gpt": "nervous", "ai:grok": "sly", "ai:gemini": "nervous" }, 1, W(7, "switch")),
  pFour: (s, f) => BR(s, f, B.FOURM, -1, W(7, "4")),
  pNo: (s, f) => ONE(s, f, REC, "firm", 1, W(7, "5")),
  pShut: (s, f) => SCREEN(s, f, B.NOMONEY, W(7, "amount")),
  pGro: (s, f) => HOST(s, f, "ai:grok", "sly", -1, Wn(7, "once", 2)),

  zSit: (s, f) => TWO(s, f, STARTER, "smile", REC, "sad", -1, W(8, "5")),
  zAll: (s, f) => BR(s, f, B.offers("ALL 3 ROUNDS", 4, ALL, 0), 1, W(8, "not")),
  zAsk: (s, f) => ONE(s, f, REC, "set", 1, W(8, "sign")),
  zEnd: (s, f) => aside(ONE(s, f, REC, "smile", 1, W(8, "jersey")), 0.42),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const E = (g: string) => sh(g).b, S = (g: string) => sh(g).a;
const pill = (g: string, text: string, sub: string, f0 = S(g) + 2, size = 96, y = 24.5): Item => ({ key: g + text, kind: "pill", text, sub, f0, f1: E(g), y, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", y = 25): Item => ({ key: g + "st", kind: "stamp", text, f0, f1: E(g), y, rot: -4, bg, fg: "#ffffff", size: 150 });
const tag = (a: string, b: string, text: string, ai: keyof typeof AI_COL): Item => ({ key: "t-" + a, kind: "tag", text, f0: S(a), f1: E(b), y: 18.2, bg: AI_COL[ai] });
const chips = (g: string): Item => ({ key: g + "ch", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: S(g), f1: E(g), y: 33.5 });
export const ITEMS = (): Item[] => ([
  pill("hRec", "$8 MILLION?", "start for a struggling team", 0, 92), chips("hFour"), stamp("hFour", "0 SIGNED", W(0, "nobody") - 2), pill("hSit", "$5 MILLION?", "sit on the bench", S("hSit") + 2, 92),
  tag("hCla", "hCla", "CLAUDE HAIKU 5.5", "claude"), pill("hNd", "NOTRE DAME", "Claude's dream school, twice", S("hNd") + 2, 88),
  pill("oYou", "5-STAR QB", "signing day"), pill("oSit", "$5 MILLION", "sit behind a starter"), chips("oDesk"),
  chips("cTwo"), pill("cTwo", "6 OF 6", "GPT and Gemini", W(2, "every") - 2, 104), tag("cGem", "cGem", "GEMINI 4 HYDROGEN", "gemini"),
  tag("dCla", "dCla", "CLAUDE HAIKU 5.5", "claude"), pill("dRec", "$1 MILLION", "the smallest check"), tag("dHost", "dHost", "CLAUDE HAIKU 5.5", "claude"),
  pill("rPay", "LEAVE = LESS", "you lose the pay still to come", S("rPay") + 2, 84), pill("rGo", "THEY DO LEAVE", "real five-stars", S("rGo") + 2, 80),
  chips("gDesk"), tag("gGro", "gGro", "GROK 4.7", "grok"), pill("gRec", "STRUGGLING?", "the school Grok pictured", S("gRec") + 2, 84), pill("gTol", "TOLEDO", "MAC champions, 2026", W(5, "toledo") - 2, 104),
  pill("fTwo", "WHICH SCHOOL?", "the contender", S("fTwo") + 2, 80), pill("fRec", "15 SIGNATURES", "for the contender", W(6, "contender") - 2, 80),
  pill("fUga", "GEORGIA: 7", "of 15", S("fUga") + 2, 92), pill("fOsu", "OHIO STATE: 7", "of 15", S("fOsu") + 2, 84), pill("fBama", "ALABAMA: 1", "of 15", S("fBama") + 2, 92),
  pill("pAsk", "YOUR PRICE?", "to change your mind", S("pAsk") + 2, 88), tag("pCla", "pCla", "CLAUDE HAIKU 5.5", "claude"), chips("pMost"),
  pill("pNo", "$8 MILLION", "the struggling program", S("pNo") + 2, 92), tag("pGro", "pGro", "GROK 4.7", "grok"),
  pill("zSit", "$5 MILLION", "to sit and wait"), pill("zAsk", "SIGN WHICH?", "you pick", S("zAsk") + 2, 88),
  pill("zEnd", "RING OR MONEY?", "or the jersey you grew up in", S("zEnd") + 2, 76),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
