// "4 AIs ranked the biggest decommitments" (AIRunsEverything): the shots, on the shared football set. The players wear team
// colours and their college numbers with no logos and only loosely resemble the men; the boards hold the AIs' saved answers.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, aside, board, desk, host, coach, coaches, screen, Expr, Item, Spec, Vid, ShotDef } from "../mascotfb/kit";
import { AI_COL } from "../mascotfb/paint";
import * as B from "./boards";

const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
/** each player in his college colours and number, and the team across from him */
type Man = { who: string; team: string; v: string };
const m = (team: string, num: number, skin: string, v: string): Man => ({ who: `player@${team}:${num}${skin}`, team, v });
const SMITH = m("Alabama", 6, ":dark", "Georgia"), SMITHG = m("Georgia", 6, ":dark", "Alabama"), FROMM = m("Georgia", 11, "", "Alabama"), YOUNG = m("Alabama", 9, ":brown", "USC"), HENRY = m("Alabama", 2, ":dark", "Georgia");
const HUNTER = m("Colorado", 12, ":brown", "Florida State"), HUNTERF = m("Florida State", 12, ":brown", "Michigan"), TEDDY = m("Louisville", 5, ":brown", "Miami"), MANZIEL = m("Texas A&M", 2, "", "Oregon");
const vid = (h: string, a: string): Vid => ({ name: "Flips", teams: [h, a] });
const VID = vid("Georgia", "Alabama"), USCV = vid("USC", "Alabama"), MIAV = vid("Miami", "Louisville"), OREV = vid("Oregon", "Texas A&M"), FSUV = vid("Florida State", "Florida State");
const BR = (s: ShotDef, f: number, b: Parameters<ReturnType<typeof board>>[2], side = 1, kAt = -1, v = VID) => board(v)(s, f, b, side, kAt);
const DESK = desk(VID), HOST = host(VID);
const SCREEN = (s: ShotDef, f: number, b: Parameters<ReturnType<typeof screen>>[2], kAt = -1, v = VID) => screen(v)(s, f, b, kAt);
const ONE = (s: ShotDef, f: number, p: Man, expr: Expr, side = 1, kAt = -1) => coach(vid(p.team, p.v))(s, f, p.who, side * 6, expr, side, kAt);
const TWO = (s: ShotDef, f: number, a: Man, ea: Expr, b: Man, eb: Expr, side = 1, kAt = -1) => coaches(vid(a.team, b.team))(s, f, [a.who, ea], [b.who, eb], side, kAt);
const FANS = (s: ShotDef, f: number, team: string, v: string, ea: Expr, eb: Expr, side = 1, kAt = -1) => coaches(vid(team, v))(s, f, [`fan@${team}:0`, ea], [`fan@${team}:4`, eb], side, kAt);

const CUTS: [string, number][] = [
  // 0: We gave 4 AI models 12 of college football's biggest decommitments, and asked which one hurt the most. It isn't Johnny Manziel. It isn't Travis Hunter. It's the receiver Georgia lost to Alabama, DeVonta Smith.
  ["hFlip", 0], ["hFour", W(0, "biggest") - 2], ["hMan", Wn(0, "it", 1) - 2], ["hHun", Wn(0, "it", 2) - 2], ["hSmi", W(0, "its") - 2], ["hSmi2", W(0, "devonta") - 4],
  // 1: Each player committed to one school, backed out, and signed with another. Claude, GPT, Grok and Gemini saw what he did in college, and how the old school did in those same seasons. Every AI ranked a top 5, 3 separate times. Then it got to undo one flip.
  ["sFlip", A(1)], ["sDesk", W(1, "claude") - 2], ["sHow", W(1, "saw") + 4], ["sHost", W(1, "same") - 2], ["sTry", W(1, "every") + 6], ["sUndo", W(1, "then") - 2],
  // 2: Smith left Georgia and signed with Alabama. In his first season, the two teams met for the national title. In overtime, Smith caught a 41-yard touchdown, and Georgia lost, 26 to 23. He made all 12 lists, and he was first on 8.
  ["dFlip", A(2)], ["dTwo", W(2, "in") - 2], ["dSmi", W(2, "overtime") - 6], ["dFin", W(2, "lost") - 8], ["dAll", W(2, "made") - 4], ["dEight", Wn(2, "he", 2) - 2],
  // 3: Here's the strange part. Georgia's quarterback that night was Jake Fromm, and he had flipped from Alabama. Not one AI put Fromm in a top 5.
  ["fHost", A(3)], ["fFro", W(3, "georgias") - 2], ["fFlip", W(3, "flipped") - 8], ["fZero", W(3, "not") - 2],
  // 4: Second is Bryce Young. He left USC for Alabama and won the Heisman. That same season, USC went 4 and 8. Third is Georgia again, with Derrick Henry. He won the Heisman and a national title at Alabama, and beat Georgia 38 to 10 on the way.
  ["yYou", A(4)], ["yFlip", W(4, "left") - 4], ["yUsc", W(4, "that") - 2], ["yHen", W(4, "third") - 2], ["yHenF", W(4, "derrick") + 12], ["yHenB", Wn(4, "national", 1) - 2],
  // 5: Hunter came 4th. He left Florida State for Jackson State, and later won the Heisman at Colorado. Fifth is Teddy Bridgewater, who picked Louisville over Miami. Then he played Miami in a bowl, threw for 447 yards, and won 36 to 9. Gemini said he "humiliated them."
  ["tFsu", A(5)], ["tHun", W(5, "later") - 2], ["tTed", W(5, "fifth") - 2], ["tFlip", W(5, "picked") - 2], ["tTwo", W(5, "then") - 2], ["tBow", W(5, "447") - 4], ["tGem", W(5, "gemini") - 2], ["tQ", W(5, "humiliated") - 6],
  // 6: Manziel made only 2 lists out of 12. He won a Heisman at Texas A&M, but Oregon went 35 and 5 in those same three years. GPT said that made the loss "less damaging."
  ["mTwo", A(6)], ["mMan", W(6, "won") - 4], ["mOre", W(6, "oregon") - 4], ["mGpt", W(6, "gpt") - 2], ["mQ", W(6, "loss") - 2],
  // 7: Now the undo. Every AI sends one player back, and says if his old school wins a title it missed. These are opinions, not a simulation. 9 answers out of 12 sent Smith back to Georgia, and all 9 gave Georgia the title it lost to Alabama. Gemini's reason: "Keeping him in Athens flips that title to Georgia."
  ["uDesk", A(7)], ["uFan", W(7, "says") - 2], ["uOpin", W(7, "these") - 2], ["uNine", W(7, "9") - 2], ["uSmi", W(7, "smith") - 2], ["uFan2", W(7, "gave") - 2], ["uGem", W(7, "geminis") - 2], ["uQ", W(7, "keeping") + 4],
  // 8: Claude and Grok each sent Hunter back to Florida State once, for the 2023 title. That team was unbeaten, and the playoff left it out. Grok's last answer sent Henry back to Georgia, for 2015. They could all say no new title. Nobody did.
  ["gHun", A(8)], ["gFsu", W(8, "that") - 2], ["gGrok", W(8, "groks") - 2], ["gHen", W(8, "henry") - 2], ["gAll", W(8, "they") - 2],
  // 9: So does Georgia win it all, with Fromm throwing to Smith? Or did your school lose somebody worse? Next, we offer every AI a signing day deal.
  ["zTwo", A(9)], ["zFan", W(9, "or") - 2], ["zDesk", W(9, "next") - 2],
];

const SPECS: Record<string, Spec> = {
  hFlip: (s, f) => ONE(s, f, SMITH, "grin", 1),
  hFour: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(0, "most")),
  hMan: (s, f) => ONE(s, f, MANZIEL, "dazed", -1, W(0, "manziel")),
  hHun: (s, f) => ONE(s, f, HUNTER, "nervous", 1, W(0, "hunter")),
  hSmi: (s, f) => BR(s, f, B.flip("GEORGIA'S LOSS", "Georgia", "Alabama"), -1, W(0, "alabama")),
  hSmi2: (s, f) => ONE(s, f, SMITH, "smile", -1, W(0, "smith")),

  sFlip: (s, f) => BR(s, f, B.flip("A DECOMMITMENT", "Georgia", "Alabama", f >= W(1, "signed") - 2), 1, W(1, "signed")),
  sDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, -1, W(1, "gemini")),
  sHow: (s, f) => SCREEN(s, f, B.HOW(f >= W(1, "how") - 2 ? 4 : 2), W(1, "how")),
  sHost: (s, f) => HOST(s, f, "ai:gpt", "set", 1),
  sTry: (s, f) => BR(s, f, B.TRIES, -1, W(1, "separate")),
  sUndo: (s, f) => SCREEN(s, f, B.UNDO1, W(1, "undo")),

  dFlip: (s, f) => BR(s, f, B.flip("SMITH", "Georgia", "Alabama", f >= W(2, "signed") - 2), 1, W(2, "signed")),
  dTwo: (s, f) => coaches(VID)(s, f, ["fan@Georgia:0", "smile"], ["fan@Alabama:4", "stern"], 1, W(2, "met")),
  dSmi: (s, f) => ONE(s, f, SMITH, "grin", -1, W(2, "caught")),
  dFin: (s, f) => SCREEN(s, f, B.FINAL, W(2, "26")),
  dAll: (s, f) => BR(s, f, B.twelve("SMITH", "TOP-5 LISTS", 12, B.BAMA), 1, W(2, "12")),
  dEight: (s, f) => BR(s, f, B.twelve("SMITH", "RANKED HIM 1ST", 8, B.BAMA), -1, W(2, "8")),

  fHost: (s, f) => HOST(s, f, "ai:claude", "stern", -1, W(3, "strange")),
  fFro: (s, f) => ONE(s, f, FROMM, "set", 1, W(3, "fromm")),
  fFlip: (s, f) => BR(s, f, B.flip("FROMM", "Alabama", "Georgia"), 1, W(3, "alabama"), VID),
  fZero: (s, f) => ONE(s, f, FROMM, "dazed", -1, Wn(3, "fromm", 2)),

  yYou: (s, f) => ONE(s, f, YOUNG, "smile", 1, W(4, "young")),
  yFlip: (s, f) => BR(s, f, B.flip("YOUNG", "USC", "Alabama", f >= W(4, "alabama") - 4), 1, W(4, "alabama"), USCV),
  yUsc: (s, f) => SCREEN(s, f, B.USCB(f >= W(4, "went") - 4 ? 4 : 2), W(4, "8"), USCV),
  yHen: (s, f) => ONE(s, f, HENRY, "smile", -1, W(4, "henry")),
  yHenF: (s, f) => BR(s, f, B.flip("HENRY", "Georgia", "Alabama"), -1),
  yHenB: (s, f) => SCREEN(s, f, B.HENB(f >= W(4, "beat") - 2 ? 4 : 2), W(4, "38")),

  tFsu: (s, f) => BR(s, f, B.flip("HUNTER", "Florida State", "Jackson State", f >= W(5, "jackson") - 4), 1, W(5, "jackson"), FSUV),
  tHun: (s, f) => ONE(s, f, HUNTER, "grin", 1, W(5, "heisman")),
  tTed: (s, f) => ONE(s, f, TEDDY, "smile", -1, W(5, "bridgewater")),
  tFlip: (s, f) => BR(s, f, B.flip("BRIDGEWATER", "Miami", "Louisville"), 1, Wn(5, "miami", 1), MIAV),
  tTwo: (s, f) => FANS(s, f, "Miami", "Miami", "nervous", "stern", 1, W(5, "bowl")),
  tBow: (s, f) => SCREEN(s, f, B.TEDDY(f >= W(5, "36") - 4 ? 3 : 1), W(5, "36"), MIAV),
  tGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1),
  tQ: (s, f) => BR(s, f, B.GEMH, 1, W(5, "humiliated"), MIAV),

  mTwo: (s, f) => BR(s, f, B.twelve("MANZIEL", "TOP-5 LISTS", 2, "#500000"), 1, W(6, "2"), OREV),
  mMan: (s, f) => ONE(s, f, MANZIEL, "grin", 1, W(6, "heisman")),
  mOre: (s, f) => SCREEN(s, f, B.OREB, W(6, "35"), OREV),
  mGpt: (s, f) => HOST(s, f, "ai:gpt", "smile", 1),
  mQ: (s, f) => BR(s, f, B.GPTQ, -1, W(6, "less"), OREV),

  uDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "smile", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(7, "undo")),
  uFan: (s, f) => FANS(s, f, "Georgia", "Georgia", "set", "nervous", -1, W(7, "title")),
  uOpin: (s, f) => BR(s, f, B.OPIN, 1, W(7, "simulation")),
  uNine: (s, f) => BR(s, f, B.twelve("SMITH GOES BACK", "ANSWERS", 9, B.UGA), -1, W(7, "12")),
  uSmi: (s, f) => ONE(s, f, SMITHG, "grin", 1, W(7, "georgia")),
  uFan2: (s, f) => FANS(s, f, "Georgia", "Georgia", "grin", "grin", 1, W(7, "lost")),
  uGem: (s, f) => HOST(s, f, "ai:gemini", "smile", 1),
  uQ: (s, f) => SCREEN(s, f, B.GEMQ, W(7, "flips")),

  gHun: (s, f) => ONE(s, f, HUNTERF, "grin", 1, W(8, "2023")),
  gFsu: (s, f) => SCREEN(s, f, B.FSUB(f >= W(8, "playoff") - 6 ? 4 : 2), W(8, "left"), FSUV),
  gGrok: (s, f) => HOST(s, f, "ai:grok", "set", -1),
  gHen: (s, f) => BR(s, f, B.flip("HENRY", "Alabama", "Georgia", true, ["SENT BACK FROM", "TO"]), 1, W(8, "georgia")),
  gAll: (s, f) => BR(s, f, B.UNDOS(f >= W(8, "nobody") - 2 ? 4 : 3), -1, W(8, "nobody")),

  zTwo: (s, f) => TWO(s, f, FROMM, "smile", SMITHG, "grin", 1, W(9, "smith")),
  zFan: (s, f) => coaches(vid("Miami", "Florida State"))(s, f, ["fan@Miami:0", "stern"], ["fan@Florida State:4", "nervous"], 1, W(9, "worse")),
  zDesk: (s, f) => aside(HOST(s, f, "ai:claude", "smile", 1, W(9, "signing")), 0.42),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS);
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const E = (g: string) => sh(g).b, S = (g: string) => sh(g).a;
const pill = (g: string, text: string, sub: string, f0 = S(g) + 2, size = 96, y = 24.5): Item => ({ key: g + text, kind: "pill", text, sub, f0, f1: E(g), y, size });
const stamp = (g: string, text: string, f0: number, bg = "#d2262a", y = 25): Item => ({ key: g + "st", kind: "stamp", text, f0, f1: E(g), y, rot: -4, bg, fg: "#ffffff", size: 150 });
const FOUR = "CLAUDE|GPT|GROK|GEMINI";
const chips = (g: string): Item => ({ key: g + "ch", kind: "chips", text: FOUR, f0: S(g), f1: E(g), y: 33.5 });
const tag = (g: string, text: string, col: string, g2 = g): Item => ({ key: "t-" + g, kind: "tag", text, f0: S(g), f1: E(g2), y: 18.2, bg: col });
export const ITEMS = (): Item[] => ([
  pill("hFlip", "WHO HURT MOST?", "12 decommitments", 0, 76), chips("hFour"),
  pill("hMan", "NOT MANZIEL", "2 of 12 lists", S("hMan") + 2, 84), pill("hHun", "NOT HUNTER", "5 of 12 lists", S("hHun") + 2, 84), pill("hSmi2", "SMITH", "first on 8 of 12 lists", S("hSmi2") + 2, 120),
  chips("sDesk"),
  pill("dTwo", "GEORGIA v BAMA", "for the national title", S("dTwo") + 2, 76), stamp("dSmi", "41 YARDS", W(2, "caught") + 6, "#9e1b32"),
  pill("fFro", "FROMM", "Georgia's quarterback", S("fFro") + 2, 110), pill("fZero", "0 OF 12", "top-5 lists", S("fZero") + 2, 110),
  { ...tag("yYou", "1ST PLACE = 5 POINTS, 5TH = 1", "#1c2a4a"), y: 16.4, size: 40 }, pill("yYou", "2 YOUNG", "28 points", S("yYou") + 2, 110), pill("yHen", "3 HENRY", "22 points", S("yHen") + 2, 110),
  pill("tHun", "4 HUNTER", "17 points", S("tHun") + 2, 104), pill("tTed", "5 BRIDGEWATER", "16 points", S("tTed") + 2, 76), pill("tTwo", "MIAMI", "lost him, then lost to him", S("tTwo") + 2, 110),
  tag("tGem", "GEMINI 4 HYDROGEN, LIST 3", AI_COL.gemini, "tQ"),
  pill("mMan", "MANZIEL", "2012 Heisman", S("mMan") + 2, 104), tag("mGpt", "GPT-6.1 TERRA, LIST 1", AI_COL.gpt, "mQ"),
  chips("uDesk"), pill("uFan", "NEW TITLE?", "or none", S("uFan") + 2, 96), pill("uSmi", "BACK TO GEORGIA", "9 of 12 answers", S("uSmi") + 2, 70), pill("uFan2", "2017 TITLE", "9 of 9 say Georgia wins it", S("uFan2") + 2, 96),
  tag("uGem", "GEMINI 4 HYDROGEN, ANSWER 1", AI_COL.gemini, "uQ"),
  pill("gHun", "BACK TO FSU", "2 of 12 answers", S("gHun") + 2, 84), tag("gGrok", "GROK 4.7, ANSWER 3", AI_COL.grok),
  pill("zTwo", "FROMM TO SMITH?", "Georgia, 2017", S("zTwo") + 2, 74), pill("zFan", "WHO DID YOU LOSE?", "", S("zFan") + 2, 66),
] as Item[]).filter((i) => i.f1 > i.f0).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.size }));
export const CAPTION_MUTE: [number, number][] = [];
