// "4 AIs pick the NFL's dumbest mascot" (AIRunsEverything): the shots. A mascot is always shown by its real photo
// (../mascotfb/Photo.tsx); the four AIs sit at the desk of the football set; the boards hold their saved answers. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, screen, Item, Spec, Vid } from "../mascotfb/kit";
import { asBoard as SB } from "../mascotfb/bracket";
import { page, NAVY, RED, GREEN } from "../mascotfb/boards";
import type { PhotoShot } from "../mascotfb/Photo";

const VID: Vid = { name: "MascotNfl", teams: ["AIRunsEverything", "NFL Mascots"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID);

const CUTS: [string, number][] = [
  // 0: We asked 4 AI models to find the dumbest mascot in the NFL. On paper, it was Miami's dolphin with legs. Then they saw the photos, and Kansas City's wolf took over, hips first.
  ["p_hTuddy", 0], ["p_hSteely", W(0, "find") - 2], ["p_hFalcon", W(0, "in") - 2], ["p_hDolphin", W(0, "on") - 2], ["hShow", W(0, "then") - 2], ["p_hWolf", W(0, "kansas") - 2], ["p_hHips", W(0, "hips") - 4],
  // 1: Claude, GPT, Grok and Gemini each wrote their own rulebook for dumb. 40 points, no pictures. Grok scored how stale the joke is. Gemini scored intimidation failure. Then they read about all 28 team mascots.
  ["rFour", A(1)], ["rRules", W(1, "40") - 2], ["rGrok", Wn(1, "grok", 2) - 2], ["rGem", Wn(1, "gemini", 2) - 2], ["p_rAll", W(1, "then") - 2],
  // 2: Claude put Miami's dolphin first. He's 7 feet tall, with legs. Claude called him "a self-contradictory species." The other 3 all had him second. On points, that made him the dumbest.
  ["mClaude", A(2)], ["p_mTD", W(2, "dolphin") - 4], ["p_mLegs", Wn(2, "claude", 2) - 2], ["mBoard", W(2, "other") - 4], ["p_mTop", W(2, "points") - 8],
  // 3: GPT went with Pittsburgh's Steely McBeam, a steelworker with a giant chin. Fans sent in about 70,000 names, and that one won.
  ["sGpt", A(3)], ["p_sSteely", W(3, "pittsburghs") - 2], ["p_sChin", W(3, "giant") - 4],
  // 4: Grok and Gemini both picked Raider Rusher, who came from a kids' cartoon. Gemini called him "a clumsy, manufactured gimmick."
  ["vGrok", A(4)], ["p_vRusher", W(4, "raider") - 2], ["vGem", Wn(4, "gemini", 2) - 2], ["p_vGim", W(4, "clumsy") - 3],
  // 5: Next, we made them trade rulebooks. The dolphin was first for Claude, and first for GPT. Gemini, using Grok's rules, switched to the Saints' dog. His name is Gumbo.
  ["tBoard", A(5)], ["p_tTD", W(5, "dolphin") - 4], ["tGem", W(5, "gemini") - 2], ["p_tGumbo", W(5, "saints") - 2],
  // 6: Then came the photos. Claude and Gemini both moved the Chiefs' wolf to first. Gemini said he looks like "someone's uncle wandering into a tailgate in his pajamas."
  ["wDesk", A(6)], ["p_wWolf", W(6, "chiefs") - 2], ["wGem", Wn(6, "gemini", 2) - 2], ["p_wUncle", W(6, "uncle") - 2],
  // 7: Grok had the wolf 26th on paper. With the photo, 3rd. Its reason: "The hips and party pants overwhelm any wolf or Chiefs idea." That put the wolf on top.
  ["kGrok", A(7)], ["kBoard", W(7, "26th") + 4], ["p_kHips", W(7, "hips") - 4], ["kTop", W(7, "that") - 2],
  // 8: Grok's new number 1 was Washington's pig in a helmet. It said "a livestock pep rally somehow joined the military." GPT jumped to Atlanta's falcon, for looking "bewildered" and "shaggy."
  ["p_pTuddy", A(8)], ["pGrok", W(8, "it") - 2], ["p_pRally", W(8, "pep") - 2], ["pGpt", W(8, "gpt") - 2], ["p_pFalcon", W(8, "atlantas") - 2],
  // 9: Tennessee's raccoon got this from Gemini: "Nothing says 'mythological Titan' quite like a giant, vacant-eyed raccoon." And the dolphin's legs? "A biological crime."
  ["p_cRac", A(9)], ["cGem", W(9, "gemini") - 2], ["p_cEyes", W(9, "quite") - 2], ["p_cCrime", W(9, "dolphins") - 4],
  // 10: Is the wolf a lock? No. We asked everyone twice more, and across every valid answer, the wolf and the dolphin finished almost even.
  ["lDesk", A(10)], ["p_lPair", W(10, "across") - 2],
  // 11: The least dumb, with photos, was Detroit's Roary. He's a lion. They're the Lions.
  ["dGrok", A(11)], ["p_dRoary", W(11, "detroits") - 2],
  // 12: Now, Chiefs fans have a defense. The wolf is named for the Wolfpack, a group of their own fans. Even Gemini called that "a genuine local connection."
  ["p_xWolf", A(12)], ["xBoard", W(12, "wolfpack") - 6], ["xGem", W(12, "gemini") - 2],
  // 13: And the Packers, Giants, Jets and Chargers have no mascot at all. Is that smarter? Claude, GPT and Gemini said yes. Grok said dumber.
  ["nBoard", A(13)], ["nVote", W(13, "is") - 2], ["nGrok", W(13, "grok") - 2],
  // 14: So who's dumber: the wolf in party pants, or the dolphin with legs?
  ["p_zPair", A(14)], ["zDesk", W(14, "or") - 2],
];

type PH = Omit<PhotoShot, "key" | "f0" | "f1">;
const KC = "nfl_kansas_city", MIA = "nfl_miami", PIT = "nfl_pittsburgh", LV = "nfl_las_vegas", WSH = "nfl_washington", ATL = "nfl_atlanta", TEN = "nfl_tennessee";
const ph = (id: string, name: string, col: string) => (at: [number, number], zoom: [number, number]): PH => ({ ids: [id], names: [name], at, zoom, col });
const wolf = ph(KC, "K.C. WOLF", "#b3132b"), td = ph(MIA, "T.D., MIAMI", "#00737a"), tdf = ph("nfl_miami_face", "T.D., MIAMI", "#00737a"), steely = ph(PIT, "STEELY McBEAM", "#16121a"), rusher = ph(LV, "RAIDER RUSHER", "#16121a"),
  tuddy = ph(WSH, "MAJOR TUDDY", "#5a1414"), falcon = ph(ATL, "FREDDIE FALCON", "#a71930"), rac = ph(TEN, "T-RAC", "#0c2340"), gumbo = ph("nfl_new_orleans", "GUMBO", "#16121a"), roary = ph("nfl_detroit", "ROARY", "#0070a8");
const ALL = ["kansas_city", "miami", "pittsburgh", "las_vegas", "washington", "atlanta", "tennessee", "new_orleans", "indianapolis", "dallas", "detroit", "cleveland"].map((k) => "nfl_" + k);
const PAIR: PH = { ids: [KC, MIA], names: ["K.C. WOLF", "T.D."], ats: [[0.5, 0.5], [0.62, 0.45]], zoom: [1.02, 1.12], col: NAVY };
const PH: Record<string, PH> = {
  p_hTuddy: tuddy([0.5, 0.25], [1.05, 1.15]), p_hSteely: steely([0.5, 0.4], [1.02, 1.14]), p_hFalcon: falcon([0.5, 0.45], [1.02, 1.12]),
  p_hDolphin: tdf([0.42, 0.4], [1, 1.1]), p_hWolf: wolf([0.55, 0.42], [1, 1.1]), p_hHips: wolf([0.55, 0.72], [1.35, 1.5]),
  p_rAll: { ids: ALL, grid: 4, ats: [[0.5, 0.36], [0.5, 0.35], [0.5, 0.4], [0.5, 0.25], [0.5, 0.2], [0.5, 0.45], [0.5, 0.15], [0.6, 0.15], [0.5, 0.15], [0.55, 0.22], [0.5, 0.25], [0.5, 0.2]] },
  p_mTD: tdf([0.42, 0.45], [1, 1.1]), p_mLegs: td([0.62, 0.55], [1.05, 1.2]), p_mTop: tdf([0.42, 0.35], [1.25, 1.12]),
  p_sSteely: steely([0.5, 0.45], [1, 1.12]), p_sChin: steely([0.52, 0.62], [1.45, 1.65]),
  p_vRusher: rusher([0.5, 0.35], [1.02, 1.12]), p_vGim: rusher([0.36, 0.42], [1.25, 1.4]),
  p_tTD: tdf([0.42, 0.38], [1.1, 1.22]), p_tGumbo: gumbo([0.62, 0.2], [1.02, 1.15]),
  p_wWolf: wolf([0.55, 0.5], [1, 1.12]), p_wUncle: wolf([0.55, 0.44], [1.04, 1.16]), p_kHips: wolf([0.55, 0.78], [1.4, 1.55]),
  p_pTuddy: tuddy([0.5, 0.22], [1.02, 1.14]), p_pRally: tuddy([0.5, 0.18], [1.3, 1.45]), p_pFalcon: falcon([0.5, 0.45], [1, 1.12]),
  p_cRac: rac([0.55, 0.25], [1, 1.1]), p_cEyes: rac([0.5, 0.17], [1.4, 1.6]), p_cCrime: td([0.62, 0.55], [1, 1.14]),
  p_lPair: PAIR, p_dRoary: roary([0.5, 0.32], [1.25, 1.36]), p_xWolf: wolf([0.5, 0.36], [1.2, 1.32]), p_zPair: PAIR,
};
/** what stands behind a photo (never seen): the empty desk */
const BACK: Spec = (s, f) => ({ ...DESK(s, f), people: [], subjects: [] });

const SPECS: Record<string, Spec> = {
  ...Object.fromEntries(CUTS.filter(([k]) => k.startsWith("p_")).map(([k]) => [k, BACK])),
  hShow: (s, f) => DESK(s, f, { "ai:claude": "shock", "ai:gpt": "shock", "ai:grok": "shock", "ai:gemini": "shock" }, 1, W(0, "photos")),
  rFour: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin" }, 1, W(1, "rulebook")),
  rRules: (s, f) => BR(s, f, page("rules", "A RULEBOOK FOR DUMB", ["4 CATEGORIES", "40 POINTS", "NO PHOTOS"], f >= W(1, "no") - 4 ? [2] : [1], NAVY), 1, W(1, "pictures")),
  rGrok: (s, f) => HOST(s, f, "ai:grok", "stern", -1, W(1, "stale")),
  rGem: (s, f) => HOST(s, f, "ai:gemini", "stern", 1, W(1, "intimidation")),
  mClaude: (s, f) => HOST(s, f, "ai:claude", "grin", 1, W(2, "put")),
  mBoard: (s, f) => BR(s, f, page("dolphin", "THE DOLPHIN, NO PHOTOS", ["CLAUDE: 1ST", "GPT: 2ND", "GROK: 2ND", "GEMINI: 2ND"], f >= W(2, "second") - 6 ? [1, 2, 3] : [0], "#00737a"), 1, W(2, "second")),
  sGpt: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(3, "went")),
  vGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(4, "grok")),
  vGem: (s, f) => HOST(s, f, "ai:gemini", "stern", -1, W(4, "called")),
  tBoard: (s, f) => SCREEN(s, f, SB(page("trade", "RULEBOOKS TRADED", ["CLAUDE USES GEMINI'S", "GEMINI USES GROK'S", "GROK USES GPT'S", "GPT USES CLAUDE'S"], [], NAVY)), W(5, "trade")),
  tGem: (s, f) => HOST(s, f, "ai:gemini", "smile", 1, W(5, "groks")),
  wDesk: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "smile", "ai:gemini": "grin" }, 1, W(6, "photos")),
  wGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, Wn(6, "gemini", 2)),
  kGrok: (s, f) => HOST(s, f, "ai:grok", "set", 1, W(7, "had")),
  kBoard: (s, f) => BR(s, f, page("grokwolf", "GROK: THE WOLF", ["ON PAPER: 26TH", f >= W(7, "3rd") - 4 ? "WITH PHOTO: 3RD" : ""], f >= W(7, "3rd") - 4 ? [1] : [0], "#b3132b"), 1, W(7, "3rd")),
  kTop: (s, f) => SCREEN(s, f, SB(page("top", "THE WOLF, WITH PHOTOS", ["CLAUDE: 1ST", "GEMINI: 1ST", "GPT: 2ND", "GROK: 3RD"], [0, 1], "#b3132b")), W(7, "top")),
  pGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(8, "said")),
  pGpt: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(8, "gpt")),
  cGem: (s, f) => HOST(s, f, "ai:gemini", "grin", 1, W(9, "mythological")),
  lDesk: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "smile", "ai:gemini": "set" }, -1, W(10, "no")),
  dGrok: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "smile", "ai:grok": "smile", "ai:gemini": "smile" }, 1, W(11, "least")),
  xBoard: (s, f) => BR(s, f, page("defense", "THE DEFENSE", ["NAMED FOR", "THE WOLFPACK", "A FAN GROUP"], [1], "#b3132b"), 1, W(12, "own")),
  xGem: (s, f) => HOST(s, f, "ai:gemini", "smile", -1, W(12, "called")),
  nBoard: (s, f) => SCREEN(s, f, SB(page("none", "NO MASCOT", ["PACKERS", "GIANTS", "JETS", "CHARGERS"], f >= W(13, "chargers") ? [0, 1, 2, 3] : f >= W(13, "jets") ? [2] : f >= W(13, "giants") ? [1] : [0], NAVY)), W(13, "no")),
  nVote: (s, f) => BR(s, f, page("vote", "NO MASCOT IS...", [f >= W(13, "claude") - 3 ? "CLAUDE: SMARTER" : "", f >= W(13, "gpt") - 3 ? "GPT: SMARTER" : "", f >= W(13, "gemini") - 3 ? "GEMINI: SMARTER" : ""], f >= W(13, "yes") - 3 ? [0, 1, 2] : [], NAVY), -1, W(13, "yes")),
  nGrok: (s, f) => HOST(s, f, "ai:grok", "stern", 1, W(13, "dumber")),
  zDesk: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, -1, W(14, "dolphin")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS, CUTS.map(([k]) => k).filter((k, i) => k.startsWith("p_") || CUTS[i - 1]?.[0].startsWith("p_")));
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const PHOTO_SHOTS = (): PhotoShot[] => STORY.SHOTS.filter((s) => PH[s.g]).map((s) => ({ key: s.g, f0: s.a, f1: s.b, ...PH[s.g] }));

/** a score over a photo: what an AI gave, and which AI */
const score = (key: string, shot: string, text: string, sub: string, f0 = Af(shot) + 3): Item => ({ key, kind: "pill", text, sub, f0, f1: B(shot), y: 15.8, size: 82 });
const stamp = (key: string, shot: string, text: string, f0: number, bg = RED, size = 100): Item => ({ key, kind: "stamp", text, f0, f1: B(shot), y: 16, rot: -3, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  score("h-d", "p_hDolphin", "ON PAPER", "no photos"),
  stamp("h-w", "p_hHips", "TOOK OVER", Af("p_hHips") + 2),
  { key: "r-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("rFour"), f1: B("rFour"), y: 26 },
  { key: "r-grok", kind: "pill", text: "JOKE FRESHNESS", sub: "Grok's category", f0: W(1, "stale") - 6, f1: B("rGrok"), y: 20, size: 72 },
  { key: "r-gem", kind: "pill", text: "INTIMIDATION FAILURE", sub: "Gemini's category", f0: W(1, "intimidation"), f1: B("rGem"), y: 20, size: 60 },
  score("r-all", "p_rAll", "28 MASCOTS", "12 of them here", W(1, "28") - 4),
  score("m-1", "p_mTD", "27 OF 40", "Claude, no photos"),
  stamp("m-l", "p_mLegs", "SELF-CONTRADICTORY", W(2, "self") - 2, "#00737a", 72),
  stamp("m-t", "p_mTop", "DUMBEST ON PAPER", W(2, "that") , RED, 76),
  score("s-1", "p_sSteely", "35 OF 40", "GPT, no photos"),
  score("s-2", "p_sChin", "70,000 NAMES", "sent in by fans", W(3, "70000") - 4),
  score("v-1", "p_vRusher", "FIRST FOR 2", "Grok (a tie) and Gemini, no photos"),
  score("t-1", "p_tTD", "FIRST FOR 2", "Claude and GPT, traded rules"),
  score("t-2", "p_tGumbo", "1ST OF 28", "Gemini, Grok's rulebook"),
  score("w-1", "p_wWolf", "FIRST FOR 2", "Claude and Gemini, with photos"),
  score("w-2", "p_wUncle", "27 OF 40", "Gemini, with photos"),
  score("k-1", "p_kHips", "21 OF 40", "Grok, with photos"),
  score("p-1", "p_pTuddy", "1ST OF 28", "Grok, with photos"),
  score("p-3", "p_pFalcon", "23 OF 40", "GPT, level with the wolf"),
  score("c-1", "p_cRac", "2ND OF 28", "Gemini, with photos"),
  stamp("c-2", "p_cCrime", "BIOLOGICAL CRIME", W(9, "biological") - 2, RED, 78),
  { key: "l-l", kind: "pill", text: "25.7", sub: "avg points", f0: W(10, "wolf") > Af("p_lPair") ? W(10, "wolf") : Wn(10, "wolf", 2) - 4, f1: B("p_lPair"), y: 15.8, x: 26, size: 70 },
  { key: "l-r", kind: "pill", text: "25.6", sub: "avg points", f0: W(10, "dolphin") - 4, f1: B("p_lPair"), y: 15.8, x: 72, size: 70 },
  stamp("d-l", "p_dRoary", "LEAST DUMB", W(11, "detroits") + 4, GREEN),
  stamp("z-d", "p_zPair", "WHO'S DUMBER?", Af("p_zPair") + 4, RED, 88),
] as Item[]).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
