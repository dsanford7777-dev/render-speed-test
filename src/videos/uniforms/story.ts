// "4 AIs rank college football's most iconic uniforms" (AIRunsEverything): the shots. A uniform is always a real photo
// (../mascotfb/Photo.tsx) with nothing covered. The boards hold the saved answers. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, screen, Item, Spec, Vid } from "../mascotfb/kit";
import { asBoard as SB } from "../mascotfb/bracket";
import { page, aiPage, NAVY, RED, GREEN } from "../mascotfb/boards";
import type { PhotoShot } from "../mascotfb/Photo";

const VID: Vid = { name: "Uniforms", teams: ["Michigan", "Ohio State"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID);

const CUTS: [string, number][] = [
  // 0: 4 AI models ranked college football's most iconic uniforms, first by name, then from real photos. Michigan finished first both times. Ohio State finished 4th both times. And 2 of the 4 called Alabama overrated.
  ["p_hGrid", 0], ["p_hTex", W(0, "first") - 2], ["p_hUsc", W(0, "real") - 2], ["p_hMich", W(0, "michigan") - 2], ["p_hOsu", W(0, "ohio") - 2], ["p_hBama", W(0, "and") - 2],
  // 1: The field is the 12 programs with the most wins ever. Claude, GPT, Grok and Gemini had to judge the uniform, not the team. 12 points for a first place, 1 point for last.
  ["p_fGrid", A(1)], ["fFour", W(1, "claude") - 2], ["p_fTwo", W(1, "not") - 14], ["fPts", Wn(1, "12", 2) - 2],
  // 2: Start with Alabama, third overall both times. From the photos, Grok put the Tide first: "bold and timeless." Claude and Gemini named that same uniform the most overrated of the 12. Claude said much of its reputation comes from the program's fame, not the design.
  ["p_aBama", A(2)], ["aGrok", W(2, "grok") - 2], ["p_aBold", W(2, "bold") - 2], ["aOver", W(2, "claude") - 2], ["p_aFame", Wn(2, "claude", 2) - 2], ["aGem", W(2, "design") - 14],
  // 3: Then there's Penn State. By name, Gemini called it the most overrated of all, a "generic navy-and-white template." Then it saw the photo, called it "pure minimalism," and moved it from 10th to 5th. Claude moved it from 11th to 5th. GPT went the other way, 5th to 10th.
  ["p_sPsu", A(3)], ["sGem", W(3, "by") - 2], ["p_sGen", W(3, "generic") - 4], ["p_sPure", Wn(3, "then", 2) - 2], ["sBoard", Wn(3, "claude", 1) - 2], ["sGpt", W(3, "gpt") - 2],
  // 4: Now LSU. From the photo, Grok put it dead last, because the white jersey isn't the classic purple home look. One problem. White at home is the LSU tradition, and it goes back to the 1950s. Claude had it last too. "Busy and mismatched," it said.
  ["p_lLsu", A(4)], ["lGrok", W(4, "dead") - 8], ["p_lWhite", W(4, "white") - 6], ["lOne", W(4, "one") - 2], ["p_lHome", Wn(4, "white", 2) - 2], ["lClaude", W(4, "claude") - 2], ["p_lBusy", W(4, "busy") - 2],
  // 5: Grok slipped on Notre Dame too. By name, it had the Irish first, for a "simple green jersey." Their standard home jersey has been navy since 1984. Shown the photo, Grok wrote down navy, and moved them to second.
  ["p_nNd", A(5)], ["nGrok", W(5, "by") - 2], ["p_nNavy", W(5, "their") - 2], ["nBoard", W(5, "shown") - 2],
  // 6: So is Michigan really that good? Gemini called the winged helmet one of the most recognizable designs in all of sports. Claude praised the block M on the helmet. There is no M on that helmet. From the photos, only Grok held out, with Michigan 6th: "solid and straightforward."
  ["p_mMich", A(6)], ["mGem", W(6, "gemini") - 2], ["p_mWing", W(6, "one") - 2], ["mClaude", W(6, "claude") - 2], ["p_mNoM", W(6, "there") - 2], ["mBoard", W(6, "from") - 2], ["mGrok", W(6, "solid") - 2],
  // 7: We asked for the photo list 3 times. Grok changed its number one every time, and once had Michigan last. One of Claude's lists had Oklahoma first. But Michigan still topped 9 of the 12 photo lists.
  ["tDesk", A(7)], ["tGrok", W(7, "grok") - 2], ["p_tOu", Wn(7, "one", 2) - 2], ["tBoard", W(7, "but") - 2],
  // 8: At the bottom, Tennessee finished last both times. GPT called the orange memorable, but the layout plain. Nebraska slid from 7th to 10th, and Gemini had it last both times.
  ["p_bTenn", A(8)], ["bGpt", W(8, "gpt") - 2], ["p_bNeb", W(8, "nebraska") - 2], ["bGem", W(8, "gemini") - 2],
  // 9: So who got robbed: LSU, Tennessee, or Ohio State? Next, we ask which college has the best NFL receivers.
  ["p_eLsu", A(9)], ["p_eTenn", W(9, "tennessee") - 2], ["p_eOsu", W(9, "ohio") - 2], ["next", W(9, "next") - 2],
];

type PH = Omit<PhotoShot, "key" | "f0" | "f1">;
const COL: Record<string, string> = { michigan: "#0b2545", ohio_state: "#ba0c2f", alabama: "#8a1230", notre_dame: "#0c2340", texas: "#b35408", oklahoma: "#841617", penn_state: "#0a2247", nebraska: "#c8102e", georgia: "#ba0c2f", usc: "#8c1220", tennessee: "#d9700a", lsu: "#461d7c" };
const NAME = (t: string) => (t === "lsu" || t === "usc" ? t.toUpperCase() : t.replace("_", " ").toUpperCase());
/** a team in its real uniform, name on the plate */
const real = (t: string, at: [number, number] = [0.5, 0.3], zoom: [number, number] = [1, 1.1]): PH => ({ ids: ["r_" + t], names: [NAME(t)], at, zoom, col: COL[t] });
const ALL = ["michigan", "notre_dame", "alabama", "ohio_state", "penn_state", "usc", "texas", "nebraska", "oklahoma", "georgia", "lsu", "tennessee"];
const mid = (n: number, y: number): [number, number][] => Array.from({ length: n }, () => [0.5, y]);
const wide = { minW: 600 };
const PH: Record<string, PH> = {
  p_hGrid: { ids: ALL.map((t) => "r_" + t), grid: 4, ats: mid(12, 0.28) }, p_hTex: real("texas"), p_hUsc: real("usc"), p_hMich: real("michigan"), p_hOsu: real("ohio_state"), p_hBama: real("alabama"),
  p_fGrid: { ids: [...ALL].reverse().map((t) => "r_" + t), grid: 4, ats: mid(12, 0.28) },
  p_fTwo: { ids: ["r_georgia", "r_oklahoma"], names: ["GEORGIA", "OKLAHOMA"], ats: mid(2, 0.35), zoom: [1, 1.05], col: COL.oklahoma },
  p_aBama: real("alabama"), p_aBold: real("alabama", [0.4, 0.2], [1.2, 1.32]), p_aFame: real("alabama", [0.5, 0.5], [1.15, 1.05]),
  p_sPsu: real("penn_state", [0.5, 0.35]), p_sGen: real("penn_state", [0.5, 0.25], [1.25, 1.35]), p_sPure: { ...real("penn_state", [0.5, 0.4], [1, 1.06]), ...wide },
  p_lLsu: real("lsu"), p_lWhite: real("lsu", [0.5, 0.4], [1.12, 1.22]), p_lHome: { ...real("lsu", [0.5, 0.45], [1, 1.08]), ...wide }, p_lBusy: real("lsu", [0.55, 0.4], [1.08, 1.18]),
  p_nNd: real("notre_dame"), p_nNavy: real("notre_dame", [0.5, 0.45], [1.12, 1.22]),
  p_mMich: real("michigan"), p_mWing: real("michigan", [0.42, 0.18], [1.9, 2.1]), p_mNoM: real("michigan", [0.42, 0.18], [2.2, 2.4]),
  p_tOu: real("oklahoma", [0.6, 0.2]), p_bTenn: real("tennessee"), p_bNeb: real("nebraska", [0.5, 0.4]),
  p_eLsu: real("lsu", [0.35, 0.25], [1.1, 1.2]), p_eTenn: real("tennessee", [0.6, 0.25], [1.1, 1.2]), p_eOsu: real("ohio_state", [0.5, 0.25], [1.05, 1.15]),
};
/** what stands behind a photo (never seen): the empty desk */
const BACK: Spec = (s, f) => ({ ...DESK(s, f), people: [], subjects: [] });
const T4 = (a: string, b: string, c: string, d: string) => ["CLAUDE: " + a, "GPT: " + b, "GROK: " + c, "GEMINI: " + d];

const SPECS: Record<string, Spec> = {
  ...Object.fromEntries(CUTS.filter(([k]) => k.startsWith("p_")).map(([k]) => [k, BACK])),
  fFour: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin" }, 1, W(1, "judge")),
  fPts: (s, f) => SCREEN(s, f, SB(page("pts", "THE POINTS", ["1ST PLACE: 12", "2ND PLACE: 11", "LAST PLACE: 1"], f >= Wn(1, "1", 1) - 3 ? [2] : [0], NAVY)), Wn(1, "1", 1)),
  aGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(2, "tide")),
  aOver: (s, f) => BR(s, f, page("over", "MOST OVERRATED", T4("ALABAMA", "GEORGIA", "OKLAHOMA", "ALABAMA"), [0, 3], COL.alabama), 1, W(2, "overrated")),
  aGem: (s, f) => HOST(s, f, "ai:claude", "smile", -1, W(2, "design")),
  sGem: (s, f) => HOST(s, f, "ai:gemini", "stern", 1, W(3, "overrated")),
  sBoard: (s, f) => BR(s, f, page("psu", "PENN STATE", T4("11TH TO 5TH", "5TH TO 10TH", "7TH TO 3RD", "10TH TO 5TH"), [0], COL.penn_state), 1, W(3, "11th")),
  sGpt: (s, f) => BR(s, f, page("psu", "PENN STATE", T4("11TH TO 5TH", "5TH TO 10TH", "7TH TO 3RD", "10TH TO 5TH"), [1], COL.penn_state), -1, W(3, "other")),
  lGrok: (s, f) => HOST(s, f, "ai:grok", "stern", 1, W(4, "last")),
  lOne: (s, f) => HOST(s, f, "ai:grok", "shock", -1, W(4, "problem")),
  lClaude: (s, f) => HOST(s, f, "ai:claude", "stern", 1, W(4, "too")),
  nGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(5, "green")),
  nBoard: (s, f) => SCREEN(s, f, SB(aiPage("grok", "nd", "NOTRE DAME", ["NAME: GREEN", "PHOTO: NAVY", "1ST TO 2ND"], f >= W(5, "second") - 3 ? [2] : [1])), W(5, "second")),
  mGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, W(6, "called")),
  mClaude: (s, f) => HOST(s, f, "ai:claude", "smile", 1, W(6, "block")),
  mBoard: (s, f) => BR(s, f, page("mich", "MICHIGAN, BY PHOTO", T4("1ST", "1ST", "6TH", "1ST"), f >= W(6, "grok") - 3 ? [2] : [0, 1, 3], COL.michigan), 1, W(6, "6th")),
  mGrok: (s, f) => HOST(s, f, "ai:grok", "set", -1, W(6, "straightforward")),
  tDesk: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "smile", "ai:grok": "dazed", "ai:gemini": "smile" }, 1, W(7, "3")),
  tGrok: (s, f) => BR(s, f, aiPage("grok", "ones", "NUMBER ONE", ["TRY 1: ALABAMA", "TRY 2: MICHIGAN", "TRY 3: NOTRE DAME"], [0, 1, 2]), 1, W(7, "last")),
  tBoard: (s, f) => SCREEN(s, f, SB(page("nine", "MICHIGAN FIRST", T4("2 OF 3", "3 OF 3", "1 OF 3", "3 OF 3"), [0, 1, 2, 3], COL.michigan)), W(7, "9")),
  bGpt: (s, f) => HOST(s, f, "ai:gpt", "stern", 1, W(8, "plain")),
  bGem: (s, f) => HOST(s, f, "ai:gemini", "stern", -1, Wn(8, "last", 2)),
  next: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, -1, W(9, "best")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS, CUTS.map(([k]) => k).filter((k, i) => k.startsWith("p_") || CUTS[i - 1]?.[0].startsWith("p_")));
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const PHOTO_SHOTS = (): PhotoShot[] => STORY.SHOTS.filter((s) => PH[s.g]).map((s) => ({ key: s.g, f0: s.a, f1: s.b, ...PH[s.g] }));

/** a place over a shot, and whose it is */
const pill = (key: string, shot: string, text: string, sub: string, f0 = Af(shot) + 3, size = 82): Item => ({ key, kind: "pill", text, sub, f0, f1: B(shot), y: shot.startsWith("p_") ? 15.8 : 20, size });
const stamp = (key: string, shot: string, text: string, f0: number, bg = RED, y = 16, size = 110): Item => ({ key, kind: "stamp", text, f0, f1: B(shot), y, rot: -3, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  pill("h-m", "p_hMich", "1ST AND 1ST", "by name, by photo", W(0, "michigan") + 2),
  pill("h-o", "p_hOsu", "4TH AND 4TH", "by name, by photo", W(0, "ohio") + 2),
  stamp("h-a", "p_hBama", "OVERRATED?", W(0, "overrated") - 3),
  pill("f-g", "p_fGrid", "THE 12", "most wins ever"),
  { key: "f-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("fFour"), f1: B("fFour"), y: 26 },
  pill("a-3", "p_aBama", "3RD OF 12", "combined, both rounds", W(2, "third") - 3),
  pill("a-g", "aGrok", "1ST OF 12", "Alabama, by photo", W(2, "tide") - 3),
  stamp("a-b", "p_aBold", "BOLD AND TIMELESS", W(2, "bold"), GREEN, 16, 80),
  stamp("a-f", "p_aFame", "FAME, NOT DESIGN?", W(2, "reputation"), RED, 16, 80),
  pill("s-o", "sGem", "MOST OVERRATED", "Penn State, by name", W(3, "most") - 3, 72),
  stamp("s-g", "p_sGen", "GENERIC", W(3, "generic")),
  stamp("s-p", "p_sPure", "PURE MINIMALISM", W(3, "pure"), GREEN, 16, 84),
  pill("l-12", "lGrok", "12TH OF 12", "LSU, by photo", W(4, "last") - 3),
  stamp("l-w", "p_lWhite", "NOT PURPLE?", W(4, "purple") - 6),
  pill("l-h", "p_lHome", "WHITE AT HOME", "since the 1950s", Wn(4, "home", 2) - 3, 72),
  pill("l-c", "lClaude", "12TH OF 12", "LSU, by photo", Wn(4, "last", 2) - 3),
  stamp("l-b", "p_lBusy", "MISMATCHED", W(4, "mismatched") - 2),
  pill("n-1", "nGrok", "1ST OF 12", "Notre Dame, by name", W(5, "first") - 3),
  pill("n-n", "p_nNavy", "NAVY AT HOME", "since 1984", W(5, "navy") - 3, 72),
  pill("m-m", "mClaude", "BLOCK M?", "Claude on the helmet", W(6, "block") - 3),
  stamp("m-n", "p_mNoM", "NO M HERE", Wn(6, "no", 1), NAVY, 16, 100),
  pill("t-o", "p_tOu", "1ST OF 12", "Claude, third list", W(7, "oklahoma") - 3),
  pill("b-t", "p_bTenn", "LAST AND LAST", "by name, by photo", W(8, "last") - 3, 72),
  pill("b-n", "p_bNeb", "7TH TO 10TH", "all 4 lists combined", W(8, "7th") - 3),
  pill("b-g", "bGem", "12TH OF 12", "Nebraska, both rounds", Wn(8, "last", 2) - 3),
  pill("e-l", "p_eLsu", "11TH", "both rounds", W(9, "lsu") - 3),
  pill("e-t", "p_eTenn", "12TH", "both rounds"),
  pill("e-o", "p_eOsu", "4TH", "both rounds"),
] as Item[]).map((i, _, a) => { const nx = a.find((j) => j !== i && j.f1 === i.f1 && j.y > 14 && i.y < 17 && j.y < 17 && j.f0 > i.f0); return nx ? { ...i, f1: nx.f0 } : i; }).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
