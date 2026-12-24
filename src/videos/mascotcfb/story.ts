// "All 4 AIs picked the same dumbest mascot" (AIRunsEverything): the shots. A mascot is always shown by its real photo
// (../mascotfb/Photo.tsx); the four AIs sit at the desk of the football set; the boards hold their saved answers. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, screen, Item, Spec, Vid } from "../mascotfb/kit";
import { asBoard as SB } from "../mascotfb/bracket";
import { page, aiPage, NAVY, RED, GREEN } from "../mascotfb/boards";
import type { PhotoShot } from "../mascotfb/Photo";

const VID: Vid = { name: "MascotCfb", teams: ["Stanford", "Western Kentucky"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID);

const CUTS: [string, number][] = [
  // 0: We asked 4 AI models to find the dumbest mascot in college football. Without photos, they split, 2 against 2. Then we showed them the pictures, and all 4 picked the Stanford Tree.
  ["p_hOtto", 0], ["p_hPete", W(0, "find") - 2], ["p_hCy", W(0, "in") - 2], ["p_hSplit", W(0, "without") - 2], ["hShow", W(0, "then") - 2], ["p_hTree", W(0, "all") - 2],
  // 1: First, Claude, GPT, Grok and Gemini each wrote their own rulebook for dumb. 4 categories, 40 points, before they saw a single mascot. Gemini scored intimidation failure. GPT scored unintended silliness. Then they read a list of 127 mascots, and their top picks became 12 finalists.
  ["rFour", A(1)], ["rRules", W(1, "4") - 2], ["rGem", Wn(1, "gemini", 2) - 2], ["rGpt", Wn(1, "gpt", 2) - 2], ["rList", W(1, "then") - 2], ["p_rFinal", W(1, "top") - 4],
  // 2: Without photos, GPT and Grok put Western Kentucky's Big Red on top. The team is the Hilltoppers. The mascot is, in Claude's words, "a generic red blob that is not any animal."
  ["wBoard", A(2)], ["p_wRed", W(2, "western") - 2], ["wClaude", W(2, "in") - 2], ["p_wBlob", W(2, "generic") - 4],
  // 3: GPT also went after Iowa State. The team is the Cyclones. The mascot is a cardinal. GPT's note: "a bird has little connection to a cyclone."
  ["iGpt", A(3)], ["p_iCy", W(3, "iowa") - 2], ["p_iNote", W(3, "gpts") - 2],
  // 4: Next, we made them trade rulebooks. Using Gemini's, Claude gave first place to Wake Forest's Demon Deacon, and called him "a pathetic symbol of athletic dominance." Gemini, using Grok's, had the same Deacon dead last. Its word for him? "Sophisticated."
  ["sBoard", A(4)], ["sClaude", W(4, "using") - 2], ["p_sWake", W(4, "wake") - 2], ["sGem", Wn(4, "gemini", 1) - 2], ["p_sLast", W(4, "same") - 2],
  // 5: Then came the photos. Grok had the Tree first out of all 127, then 10th among the finalists. With the pictures, first again. Grok called it "a craft project that escaped the band."
  ["gDesk", A(5)], ["gRanks", W(5, "grok") - 2], ["p_gTree", W(5, "with") - 2], ["gHost", Wn(5, "grok", 2) - 2], ["p_gCraft", W(5, "craft") - 4],
  // 6: Claude said it "wandered off a parade float." Gemini saw "a tropical piñata" that "gained sentience." GPT saw "a collapsing tropical costume." 4 judges, 4 first places.
  ["cHost", A(6)], ["p_cFloat", W(6, "parade") - 4], ["mHost", W(6, "gemini") - 2], ["p_mPinata", W(6, "tropical") - 3], ["tHost", W(6, "gpt") - 2], ["p_tCost", W(6, "collapsing") - 3], ["fBoard", W(6, "4") - 2],
  // 7: Is that solid? We asked everyone twice more. Claude, GPT and Gemini said the Tree every time. Grok changed its mind twice, to Indiana's bison, then to Big Red.
  ["qDesk", A(7)], ["qBoard", W(7, "claude") - 2], ["qGrok", W(7, "grok") - 2], ["p_qBison", W(7, "indianas") - 2], ["p_qRed", W(7, "then") - 2],
  // 8: Behind the Tree, they argued about Syracuse, a giant orange with legs. Gemini had it second: "Nothing strikes fear into an opponent quite like a cheerful piece of citrus fruit." GPT disagreed. A team called the Orange, with an orange? That makes sense. 11th.
  ["oDesk", A(8)], ["p_oOtto", W(8, "syracuse") - 2], ["oGem", W(8, "gemini") - 2], ["p_oFear", W(8, "strikes") - 2], ["oGpt", W(8, "gpt") - 2], ["p_oSense", W(8, "called") - 2],
  // 9: GPT's own target was Purdue Pete, the railroad worker with the giant plastic head. It called him "accidental nightmare comedy."
  ["p_pPete", A(9)], ["p_pHead", W(9, "giant") - 2],
  // 10: And the least dumb of the 12? Toledo. They're the Rockets, and the mascots are rockets.
  ["dDesk", A(10)], ["p_dToledo", W(10, "toledo") - 2],
  // 11: Now, Stanford fans have a defense. The Tree isn't an official mascot. It belongs to the band, and a student builds a new one every year. Gemini's own argument against its pick: the Tree is a "self-aware joke."
  ["p_xTree", A(11)], ["xBoard", W(11, "it") - 2], ["xGem", W(11, "geminis") - 2], ["p_xJoke", Wn(11, "tree", 2) - 4],
  // 12: So is it the dumbest mascot in college football, or the only one in on the joke? Next, they judge the NFL's mascots.
  ["p_zTree", A(12)], ["next", W(12, "next") - 2],
];

type PH = Omit<PhotoShot, "key" | "f0" | "f1">;
const TREE = "stanford", RED1 = "western_kentucky", CARD = "#8c1515";
const tree = (at: [number, number], zoom: [number, number]): PH => ({ ids: [TREE], names: ["THE STANFORD TREE"], at, zoom, col: CARD });
const PH: Record<string, PH> = {
  p_hOtto: { ids: ["syracuse"], names: ["SYRACUSE"], at: [0.5, 0.33], zoom: [1.1, 1.2], col: "#d44500" },
  p_hPete: { ids: ["purdue"], names: ["PURDUE"], at: [0.52, 0.42], zoom: [1.1, 1.25], col: "#16121a" },
  p_hCy: { ids: ["iowa_state"], names: ["IOWA STATE"], at: [0.55, 0.45], zoom: [1.02, 1.14], col: "#9e1b32" },
  p_hSplit: { ids: [TREE, RED1], names: ["STANFORD", "W. KENTUCKY"], ats: [[0.42, 0.5], [0.5, 0.4]], zoom: [1.02, 1.1], col: NAVY },
  p_hTree: tree([0.45, 0.5], [1, 1.16]),
  p_rFinal: { ids: [TREE, RED1, "syracuse", "wake_forest", "iowa_state", "purdue", "ohio_state", "tulane", "akron", "indiana", "toledo"], grid: 4, extra: "HOKIEBIRD, VIRGINIA TECH", ats: [[0.42, 0.5], [0.5, 0.25], [0.5, 0.33], [0.55, 0.28], [0.6, 0.38], [0.52, 0.35], [0.5, 0.4], [0.5, 0.25], [0.5, 0.2], [0.45, 0.45], [0.5, 0.18]] },
  p_wRed: { ids: [RED1], names: ["BIG RED"], at: [0.47, 0.42], zoom: [1, 1.12], col: "#b01e24" },
  p_wBlob: { ids: [RED1], names: ["BIG RED"], at: [0.47, 0.3], zoom: [1.45, 1.6], col: "#b01e24" },
  p_iCy: { ids: ["iowa_state"], names: ["IOWA STATE"], at: [0.55, 0.45], zoom: [1, 1.12], col: "#9e1b32" },
  p_iNote: { ids: ["iowa_state"], names: ["IOWA STATE"], at: [0.6, 0.42], zoom: [1.4, 1.55], col: "#9e1b32" },
  p_sWake: { ids: ["wake_forest"], names: ["DEMON DEACON"], at: [0.52, 0.4], zoom: [1, 1.14], col: "#8a6a1c" },
  p_sLast: { ids: ["wake_forest"], names: ["DEMON DEACON"], at: [0.55, 0.3], zoom: [1.35, 1.5], col: "#8a6a1c" },
  p_gTree: tree([0.45, 0.45], [1, 1.1]), p_gCraft: tree([0.5, 0.52], [1.5, 1.65]),
  p_cFloat: tree([0.4, 0.75], [1.3, 1.4]), p_mPinata: tree([0.5, 0.4], [1.12, 1.24]), p_tCost: tree([0.45, 0.48], [1.05, 1.2]),
  p_qBison: { ids: ["indiana"], names: ["INDIANA'S BISON"], at: [0.45, 0.48], zoom: [1, 1.12], col: "#990000" },
  p_qRed: { ids: [RED1], names: ["BIG RED"], at: [0.47, 0.35], zoom: [1.1, 1.2], col: "#b01e24" },
  p_oOtto: { ids: ["syracuse"], names: ["OTTO THE ORANGE"], at: [0.5, 0.5], zoom: [1, 1.08], col: "#d44500" },
  p_oFear: { ids: ["syracuse"], names: ["OTTO THE ORANGE"], at: [0.48, 0.33], zoom: [1.25, 1.45], col: "#d44500" },
  p_oSense: { ids: ["syracuse"], names: ["OTTO THE ORANGE"], at: [0.5, 0.35], zoom: [1.02, 1.14], col: "#d44500" },
  p_pPete: { ids: ["purdue"], names: ["PURDUE PETE"], at: [0.55, 0.5], zoom: [1, 1.1], col: "#16121a" },
  p_pHead: { ids: ["purdue"], names: ["PURDUE PETE"], at: [0.51, 0.36], zoom: [1.45, 1.7], col: "#16121a" },
  p_dToledo: { ids: ["toledo"], names: ["ROCKY AND ROCKSY"], at: [0.5, 0.2], zoom: [1.02, 1.16], col: "#15397f" },
  p_xTree: tree([0.45, 0.5], [1.2, 1.05]), p_xJoke: tree([0.46, 0.55], [1.7, 1.85]), p_zTree: tree([0.45, 0.5], [1, 1.2]),
};
/** what stands behind a photo (never seen): the empty desk */
const BACK: Spec = (s, f) => ({ ...DESK(s, f), people: [], subjects: [] });

const SPECS: Record<string, Spec> = {
  ...Object.fromEntries(CUTS.filter(([k]) => k.startsWith("p_")).map(([k]) => [k, BACK])),
  hShow: (s, f) => DESK(s, f, { "ai:claude": "shock", "ai:gpt": "shock", "ai:grok": "shock", "ai:gemini": "shock" }, 1, W(0, "pictures")),
  rFour: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin" }, 1, W(1, "rulebook")),
  rRules: (s, f) => BR(s, f, page("rules", "A RULEBOOK FOR DUMB", ["4 CATEGORIES", "0 TO 10 EACH", "40 = DUMBEST"], f >= W(1, "40") ? [2] : [0], NAVY), 1, W(1, "40")),
  rGem: (s, f) => HOST(s, f, "ai:gemini", "stern", 1, W(1, "intimidation")),
  rGpt: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(1, "silliness")),
  rList: (s, f) => SCREEN(s, f, SB(page("list", "THE LIST", ["127 MASCOTS", "NO PHOTOS"], f >= W(1, "127") ? [0] : [], NAVY)), W(1, "127")),
  wBoard: (s, f) => BR(s, f, page("nophoto", "FIRST PLACE, NO PHOTOS", ["GPT: BIG RED", "GROK: BIG RED", "CLAUDE: THE TREE", "GEMINI: THE TREE"], f >= W(2, "grok") ? [0, 1] : f >= W(2, "gpt") ? [0] : [], NAVY), -1, W(2, "grok")),
  wClaude: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(2, "words")),
  iGpt: (s, f) => HOST(s, f, "ai:gpt", "stern", -1, W(3, "after")),
  sBoard: (s, f) => SCREEN(s, f, SB(page("trade", "RULEBOOKS TRADED", ["CLAUDE USES GEMINI'S", "GEMINI USES GROK'S", "GROK USES GPT'S", "GPT USES CLAUDE'S"], [], NAVY)), W(4, "trade")),
  sClaude: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(4, "claude")),
  sGem: (s, f) => HOST(s, f, "ai:gemini", "smile", -1, W(4, "groks")),
  gDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "set", "ai:grok": "smile", "ai:gemini": "set" }, 1, W(5, "photos")),
  gRanks: (s, f) => BR(s, f, aiPage("grok", "ranks", "THE TREE", ["OF 127: 1ST", f >= W(5, "10th") ? "OF 12: 10TH" : ""], f >= W(5, "10th") ? [1] : [0]), 1, W(5, "10th")),
  gHost: (s, f) => HOST(s, f, "ai:grok", "grin", 1, Wn(5, "grok", 2)),
  cHost: (s, f) => HOST(s, f, "ai:claude", "grin", -1, W(6, "claude")),
  mHost: (s, f) => HOST(s, f, "ai:gemini", "grin", 1, W(6, "gemini")),
  tHost: (s, f) => HOST(s, f, "ai:gpt", "grin", -1, W(6, "gpt")),
  fBoard: (s, f) => BR(s, f, page("photo", "FIRST PLACE, PHOTOS", ["CLAUDE: THE TREE", "GPT: THE TREE", "GROK: THE TREE", "GEMINI: THE TREE"], [0, 1, 2, 3], "#8c1515"), 1, Wn(6, "4", 2)),
  qDesk: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "dazed", "ai:gemini": "smile" }, -1, W(7, "twice")),
  qBoard: (s, f) => SCREEN(s, f, SB(page("tries", "TREE FIRST, PHOTOS", ["CLAUDE: 3 OF 3", "GPT: 3 OF 3", "GEMINI: 3 OF 3", "GROK: 1 OF 3"], [0, 1, 2], "#8c1515")), W(7, "every")),
  qGrok: (s, f) => HOST(s, f, "ai:grok", "dazed", 1, W(7, "twice")),
  oDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "stern", "ai:grok": "smile", "ai:gemini": "stern" }, 1, W(8, "argued")),
  oGem: (s, f) => HOST(s, f, "ai:gemini", "grin", 1, W(8, "second")),
  oGpt: (s, f) => HOST(s, f, "ai:gpt", "stern", -1, W(8, "disagreed")),
  dDesk: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "smile", "ai:grok": "smile", "ai:gemini": "smile" }, -1, W(10, "least")),
  xBoard: (s, f) => BR(s, f, page("defense", "THE DEFENSE", ["NOT OFFICIAL", f >= W(11, "band") - 4 ? "THE BAND'S TREE" : "", f >= W(11, "student") ? "NEW ONE EVERY YEAR" : ""], f >= W(11, "student") ? [2] : f >= W(11, "band") - 4 ? [1] : [0], "#8c1515"), 1, W(11, "new")),
  xGem: (s, f) => HOST(s, f, "ai:gemini", "set", 1, W(11, "against")),
  next: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, -1, W(12, "nfls")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS, CUTS.map(([k]) => k).filter((k, i) => k.startsWith("p_") || CUTS[i - 1]?.[0].startsWith("p_")));
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const PHOTO_SHOTS = (): PhotoShot[] => STORY.SHOTS.filter((s) => PH[s.g]).map((s) => ({ key: s.g, f0: s.a, f1: s.b, ...PH[s.g] }));

/** a score over a photo: what an AI gave, and which AI */
const score = (key: string, shot: string, text: string, sub: string, f0 = Af(shot) + 3): Item => ({ key, kind: "pill", text, sub, f0, f1: B(shot), y: 15.8, size: 82 });
const stamp = (key: string, shot: string, text: string, f0: number, bg = RED, y = 16, size = 110): Item => ({ key, kind: "stamp", text, f0, f1: B(shot), y, rot: -3, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  { key: "h-l", kind: "pill", text: "2 AIs", sub: "Claude, Gemini", f0: W(0, "split"), f1: B("p_hSplit"), y: 15.8, x: 26, size: 64 },
  { key: "h-r", kind: "pill", text: "2 AIs", sub: "GPT, Grok", f0: W(0, "split") + 4, f1: B("p_hSplit"), y: 15.8, x: 72, size: 64 },
  stamp("h-all", "p_hTree", "4 OF 4", W(0, "all"), RED, 16, 140),
  { key: "r-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("rFour"), f1: B("rFour"), y: 26 },
  { key: "r-gem", kind: "pill", text: "INTIMIDATION FAILURE", sub: "Gemini's category", f0: W(1, "intimidation"), f1: B("rGem"), y: 20, size: 60 },
  { key: "r-gpt", kind: "pill", text: "UNINTENDED SILLINESS", sub: "GPT's category", f0: W(1, "unintended"), f1: B("rGpt"), y: 20, size: 60 },
  score("r-fin", "p_rFinal", "12 FINALISTS", "from 127", W(1, "12")),
  score("w-s", "p_wRed", "THE HILLTOPPERS", "Western Kentucky", W(2, "team")),
  stamp("w-b", "p_wBlob", "NOT ANY ANIMAL", W(2, "not"), RED, 16, 88),
  score("i-c", "p_iCy", "THE CYCLONES", "their mascot: a cardinal", W(3, "team")),
  score("i-n", "p_iNote", "3RD OF 12", "GPT, no photos"),
  score("s-c", "p_sWake", "1ST OF 12", "Claude, Gemini's rulebook"),
  score("s-g", "p_sLast", "12TH OF 12", "Gemini, Grok's rulebook"),
  score("g-t", "p_gTree", "10TH TO 1ST", "Grok, with photos", W(5, "first") > Af("p_gTree") ? W(5, "first") : Af("p_gTree") + 8),
  score("g-c", "p_gCraft", "35 OF 40", "Grok's score"),
  score("c-f", "p_cFloat", "31 OF 40", "Claude's score"),
  score("m-p", "p_mPinata", "37 OF 40", "Gemini's score"),
  score("t-c", "p_tCost", "33 OF 40", "GPT's score"),
  score("q-b", "p_qBison", "TRY 2", "Grok, with photos"),
  score("q-r", "p_qRed", "TRY 3", "Grok, with photos"),
  score("o-g", "p_oFear", "2ND OF 12", "Gemini, with photos"),
  score("o-t", "p_oSense", "11TH OF 12", "GPT, with photos", W(8, "11th")),
  score("p-h", "p_pHead", "4TH OF 12", "GPT, highest of the 4", W(9, "it")),
  stamp("d-l", "p_dToledo", "LEAST DUMB", W(10, "toledo") + 4, GREEN),
  stamp("x-n", "p_xTree", "NOT OFFICIAL", W(11, "official") - 6, RED, 16, 88),
  stamp("x-j", "p_xJoke", "IN ON IT?", Af("p_xJoke") + 8, NAVY),
  stamp("z-d", "p_zTree", "DUMBEST?", W(12, "dumbest")),
] as Item[]).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
