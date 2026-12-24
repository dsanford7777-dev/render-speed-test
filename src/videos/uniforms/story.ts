// "AI ranked college football uniforms, then we covered the logos" (AIRunsEverything): the shots. A uniform is always a real photo
// (../mascotfb/Photo.tsx): r_ = the photo, c_ = the covered one the AIs were shown. A covered photo has a name plate only where the
// AIs had the name too. The boards hold the saved answers. Sources: claims.md.
import { FPS, SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { makeStory, cuesFor, bracket, desk, host, screen, Item, Spec, Vid } from "../mascotfb/kit";
import { asBoard as SB } from "../mascotfb/bracket";
import { page, aiPage, NAVY, RED, GREEN } from "../mascotfb/boards";
import type { PhotoShot } from "../mascotfb/Photo";

const VID: Vid = { name: "Uniforms", teams: ["Penn State", "LSU"] };
const { A, W, Wn } = cuesFor(SEG_TIMES, FPS, wordAt, words);
const BR = bracket(VID), DESK = desk(VID), HOST = host(VID), SCREEN = screen(VID);

const CUTS: [string, number][] = [
  // 0: We asked 4 AI models to rank college football's most iconic uniforms. By name, Penn State finished 5th. Then we covered the logos and showed them the pictures. Penn State finished last. And GPT got caught ranking the school, not the uniform.
  ["p_hMich", 0], ["p_hLsu", W(0, "rank") - 2], ["p_hTex", W(0, "most") - 2], ["p_hPsu", W(0, "by") - 2], ["p_hCov", W(0, "then") - 2], ["p_hLast", Wn(0, "penn", 2) - 2], ["hGpt", Wn(0, "and", 2) - 2],
  // 1: The field is the 12 programs with the most wins ever. Claude, GPT, Grok and Gemini ranked them 3 ways. First, by name only. Then from real photos, with the logos, names and numbers covered. Then the same photos, with the school names back.
  ["p_fGrid", A(1)], ["fFour", W(1, "claude") - 2], ["fName", W(1, "first") - 2], ["p_fCov", W(1, "then") - 2], ["p_fNamed", Wn(1, "then", 2) - 2],
  // 2: Start with Penn State. By name, Gemini had it second, and called it "minimalist perfection." Shown the picture, Gemini put it last. Its reason? "Overly bare." Claude and GPT had it last too. Grok had it 11th.
  ["p_sPsu", A(2)], ["sGem", W(2, "by") - 2], ["p_sLast", W(2, "shown") - 2], ["p_sBare", W(2, "reason") - 6], ["sBoard", W(2, "claude") - 2],
  // 3: LSU went the other way. By name, GPT ranked it 12th out of 12. From the picture, GPT put it first, for "a vivid classic palette." All 4 had it in their top 4.
  ["p_lLsu", A(3)], ["lGpt", W(3, "by") - 2], ["p_lCov", W(3, "from") - 2], ["lBoard", W(3, "all") - 2],
  // 4: Then there's Notre Dame. By name, it was Grok's number one. From the picture, 10th. Grok's note: "strong but busy." Claude and GPT dropped it too. Only Gemini kept it third.
  ["p_nNd", A(4)], ["nGrok", W(4, "by") - 2], ["p_nCov", W(4, "from") - 2], ["nBoard", W(4, "claude") - 2],
  // 5: Michigan has the best case of all. Counting repeat tries, Gemini ranked these uniforms 9 times, and Michigan came first all 9. The winged helmet, it said, "needs no logo to command attention."
  ["p_mMich", A(5)], ["mGem", W(5, "counting") - 2], ["mBoard", Wn(5, "michigan", 2) - 2], ["p_mWing", W(5, "winged") - 4],
  // 6: But were they really judging blind? We asked them to name each school from the covered photos. Gemini got all 12. The other 3 missed one each. GPT and Grok took Nebraska for Wisconsin. Claude took Oklahoma for Arkansas. So they mostly knew, and they still changed their lists.
  ["qDesk", A(6)], ["p_qCov", W(6, "we") - 2], ["qBoard", W(6, "gemini") - 2], ["p_qNeb", W(6, "gpt") - 2], ["p_qOu", W(6, "claude") - 2], ["qKnew", W(6, "so") - 2],
  // 7: Now the part that gave GPT away. Same covered photos, but we told them the schools. Gemini's top 3 didn't move. GPT tore up its list. LSU fell from first to 10th. Notre Dame jumped from 9th to second. Penn State climbed from last to 5th.
  ["gGpt", A(7)], ["p_gPair", W(7, "same") - 2], ["gGem", W(7, "geminis") - 2], ["gTear", Wn(7, "gpt", 2) - 2], ["p_gLsu", W(7, "lsu") - 2], ["p_gNd", W(7, "notre") - 2], ["p_gPsu", W(7, "penn") - 2],
  // 8: That's close to the list GPT made before it saw a single uniform. We ran it all twice more, and GPT did it again both times. Tell it the school, and the school wins. Gemini stuck closer to the picture every time.
  ["bNow", A(8)], ["bOld", W(8, "before") - 2], ["bTry", W(8, "we") - 2], ["bGpt", W(8, "tell") - 2], ["bGem", W(8, "gemini") - 2],
  // 9: Penn State fans will say plain is the whole point. And GPT agrees, once it has the name. From the photo alone, that uniform was "comparatively generic." With the name attached, the same photo was "unusually pure and memorable."
  ["p_zPsu", A(9)], ["zGpt", W(9, "and") - 2], ["p_zCov", W(9, "from") - 2], ["p_zName", W(9, "with") - 2],
  // 10: If nobody told you the school, is that uniform iconic, or just plain? Next, we ask which college has the best NFL receivers.
  ["p_eCov", A(10)], ["p_eBoth", W(10, "iconic") - 4], ["next", W(10, "next") - 2],
];

type PH = Omit<PhotoShot, "key" | "f0" | "f1">;
const COL: Record<string, string> = { michigan: "#0b2545", ohio_state: "#ba0c2f", alabama: "#8a1230", notre_dame: "#0c2340", texas: "#b35408", oklahoma: "#841617", penn_state: "#0a2247", nebraska: "#c8102e", georgia: "#ba0c2f", usc: "#8c1220", tennessee: "#d9700a", lsu: "#461d7c" };
const NAME = (t: string) => (t === "lsu" || t === "usc" ? t.toUpperCase() : t.replace("_", " ").toUpperCase());
/** a team in its real uniform, name on the plate */
const real = (t: string, at: [number, number] = [0.5, 0.3], zoom: [number, number] = [1, 1.1]): PH => ({ ids: ["r_" + t], names: [NAME(t)], at, zoom, col: COL[t] });
/** the covered photo, whole; `named`: the AIs had the name as well */
const cov = (t: string, named = false, zoom: [number, number] = [1, 1.06], at: [number, number] = [0.5, 0.4]): PH => ({ ids: ["c_" + t], names: named ? [NAME(t)] : undefined, at, zoom, col: COL[t], minW: 600 });
const ALL = ["michigan", "notre_dame", "alabama", "ohio_state", "penn_state", "usc", "texas", "nebraska", "oklahoma", "georgia", "lsu", "tennessee"];
const mid = (n: number, y: number): [number, number][] => Array.from({ length: n }, () => [0.5, y]);
const PH: Record<string, PH> = {
  p_hMich: real("michigan"), p_hLsu: real("lsu"), p_hTex: real("texas"), p_hPsu: real("penn_state"),
  p_hCov: { ids: ["c_michigan", "c_alabama"], ats: mid(2, 0.4), zoom: [1, 1.05] }, p_hLast: cov("penn_state"),
  p_fGrid: { ids: ALL.map((t) => "r_" + t), grid: 4, ats: mid(12, 0.28) }, p_fCov: { ids: ALL.map((t) => "c_" + t), grid: 4, ats: mid(12, 0.3) },
  p_fNamed: { ids: ["c_usc", "c_tennessee"], names: ["USC", "TENNESSEE"], ats: mid(2, 0.4), zoom: [1, 1.05], col: NAVY },
  p_sPsu: real("penn_state", [0.5, 0.3], [1.05, 1.15]), p_sLast: cov("penn_state"), p_sBare: cov("penn_state", false, [1.45, 1.6], [0.5, 0.3]),
  p_lLsu: real("lsu"), p_lCov: cov("lsu"), p_nNd: real("notre_dame"), p_nCov: cov("notre_dame"),
  p_mMich: real("michigan", [0.5, 0.3], [1.05, 1.15]), p_mWing: cov("michigan", false, [1.5, 1.75], [0.5, 0.12]),
  p_qCov: { ids: ["c_georgia", "c_texas"], ats: mid(2, 0.4), zoom: [1, 1.05] }, p_qNeb: cov("nebraska"), p_qOu: cov("oklahoma"),
  p_gPair: { ids: ["c_ohio_state", "c_alabama"], names: ["OHIO STATE", "ALABAMA"], ats: mid(2, 0.4), zoom: [1, 1.05], col: NAVY },
  p_gLsu: cov("lsu", true), p_gNd: cov("notre_dame", true), p_gPsu: cov("penn_state", true),
  p_zPsu: real("penn_state"), p_zCov: cov("penn_state"), p_zName: cov("penn_state", true), p_eCov: cov("penn_state", false, [1, 1.12]),
  p_eBoth: { ids: ["c_penn_state", "r_penn_state"], names: ["COVERED", "PENN STATE"], ats: [[0.5, 0.4], [0.5, 0.35]], zoom: [1, 1.05], col: COL.penn_state },
};
/** what stands behind a photo (never seen): the empty desk */
const BACK: Spec = (s, f) => ({ ...DESK(s, f), people: [], subjects: [] });
const T4 = (a: string, b: string, c: string, d: string) => ["CLAUDE: " + a, "GPT: " + b, "GROK: " + c, "GEMINI: " + d];

const SPECS: Record<string, Spec> = {
  ...Object.fromEntries(CUTS.filter(([k]) => k.startsWith("p_")).map(([k]) => [k, BACK])),
  hGpt: (s, f) => HOST(s, f, "ai:gpt", "shock", 1, W(0, "caught")),
  fFour: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin" }, 1, W(1, "ranked")),
  fName: (s, f) => SCREEN(s, f, SB(page("r1", "ROUND 1", ["NAMES ONLY", "NO PICTURES"], [0], NAVY)), W(1, "name")),
  sGem: (s, f) => HOST(s, f, "ai:gemini", "smile", 1, W(2, "second")),
  sBoard: (s, f) => BR(s, f, page("psu", "PENN STATE, BY PHOTO", T4("12TH", "12TH", "11TH", "12TH"), f >= W(2, "grok") - 2 ? [2] : [0, 1], COL.penn_state), 1, W(2, "grok")),
  lGpt: (s, f) => HOST(s, f, "ai:gpt", "stern", -1, W(3, "12th")),
  lBoard: (s, f) => BR(s, f, page("lsu", "LSU, BY PHOTO", T4("2ND", "1ST", "3RD", "4TH"), [0, 1, 2, 3], COL.lsu), -1, W(3, "top")),
  nGrok: (s, f) => HOST(s, f, "ai:grok", "grin", 1, W(4, "number")),
  nBoard: (s, f) => BR(s, f, page("nd", "NOTRE DAME", T4("2ND TO 10TH", "3RD TO 9TH", "1ST TO 10TH", "STAYED 3RD"), f >= W(4, "only") - 2 ? [3] : [0, 1], COL.notre_dame), 1, W(4, "only")),
  mGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, W(5, "9")),
  mBoard: (s, f) => SCREEN(s, f, SB(aiPage("gemini", "mich", "MICHIGAN FIRST", ["BY NAME: 3 OF 3", "BY PHOTO: 3 OF 3", "WITH BOTH: 3 OF 3"], [0, 1, 2])), W(5, "first")),
  qDesk: (s, f) => DESK(s, f, { "ai:claude": "set", "ai:gpt": "dazed", "ai:grok": "set", "ai:gemini": "smile" }, 1, W(6, "blind")),
  qBoard: (s, f) => BR(s, f, page("guess", "SCHOOLS NAMED", T4("11 OF 12", "11 OF 12", "11 OF 12", "12 OF 12"), f >= W(6, "other") - 2 ? [0, 1, 2] : [3], NAVY), 1, W(6, "other")),
  qKnew: (s, f) => DESK(s, f, { "ai:claude": "smile", "ai:gpt": "grin", "ai:grok": "smile", "ai:gemini": "grin" }, -1, W(6, "still")),
  gGpt: (s, f) => HOST(s, f, "ai:gpt", "dazed", 1, W(7, "away")),
  gGem: (s, f) => BR(s, f, aiPage("gemini", "same3", "SAME TOP 3", ["1. MICHIGAN", "2. OHIO STATE", "3. NOTRE DAME"], [0, 1, 2]), 1, W(7, "move")),
  gTear: (s, f) => HOST(s, f, "ai:gpt", "shock", -1, W(7, "tore")),
  bNow: (s, f) => SCREEN(s, f, SB(aiPage("gpt", "now", "PHOTO AND NAME", ["1. MICHIGAN", "2. NOTRE DAME", "3. ALABAMA", "4. USC", "5. PENN STATE"], [])), W(8, "close")),
  bOld: (s, f) => SCREEN(s, f, SB(aiPage("gpt", "old", "NAME ONLY", ["1. MICHIGAN", "2. ALABAMA", "3. NOTRE DAME", "4. PENN STATE", "5. USC"], [])), W(8, "single")),
  bTry: (s, f) => BR(s, f, page("tries", "ALL 3 TRIES", ["GPT", "FOLLOWED THE NAME", "GEMINI", "FOLLOWED THE PHOTO"], [0, 1], NAVY), 1, W(8, "again")),
  bGpt: (s, f) => HOST(s, f, "ai:gpt", "set", 1, W(8, "wins")),
  bGem: (s, f) => HOST(s, f, "ai:gemini", "grin", -1, W(8, "closer")),
  zGpt: (s, f) => HOST(s, f, "ai:gpt", "smile", 1, W(9, "agrees")),
  next: (s, f) => DESK(s, f, { "ai:claude": "grin", "ai:gpt": "smile", "ai:grok": "grin", "ai:gemini": "smile" }, -1, W(10, "best")),
};

export const STORY = makeStory(CUTS, TOTAL, SPECS, CUTS.map(([k]) => k).filter((k, i) => k.startsWith("p_") || CUTS[i - 1]?.[0].startsWith("p_")));
const sh = (g: string) => STORY.SHOTS.find((x) => x.g === g)!;
const B = (g: string) => sh(g).b, Af = (g: string) => sh(g).a;
export const PHOTO_SHOTS = (): PhotoShot[] => STORY.SHOTS.filter((s) => PH[s.g]).map((s) => ({ key: s.g, f0: s.a, f1: s.b, ...PH[s.g] }));

/** a place over a shot, and whose it is */
const pill = (key: string, shot: string, text: string, sub: string, f0 = Af(shot) + 3, size = 82): Item => ({ key, kind: "pill", text, sub, f0, f1: B(shot), y: shot.startsWith("p_") ? 15.8 : 20, size });
const stamp = (key: string, shot: string, text: string, f0: number, bg = RED, y = 16, size = 110): Item => ({ key, kind: "stamp", text, f0, f1: B(shot), y, rot: -3, bg, fg: "#ffffff", size });
export const ITEMS = (): Item[] => ([
  pill("h-5", "p_hPsu", "5TH OF 12", "by name", W(0, "5th") - 4),
  stamp("h-c", "p_hCov", "LOGOS COVERED", W(0, "covered"), NAVY, 16, 88),
  stamp("h-l", "p_hLast", "DEAD LAST", W(0, "last") - 3),
  pill("h-g", "hGpt", "CAUGHT", "ranking the school", W(0, "caught") - 3),
  pill("f-g", "p_fGrid", "THE 12", "most wins ever"),
  { key: "f-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("fFour"), f1: B("fFour"), y: 26 },
  pill("f-c", "p_fCov", "ROUND 2", "covered photos"),
  pill("f-n", "p_fNamed", "ROUND 3", "covered photos + names"),
  { ...pill("s-2", "sGem", "2ND OF 12", "Penn State, by name", W(2, "second") - 3), f1: W(2, "minimalist") - 2 },
  pill("s-m", "sGem", "MINIMALIST PERFECTION", "Penn State, by name", W(2, "minimalist") - 2, 58),
  pill("s-l", "p_sLast", "12TH OF 12", "Gemini, by photo", W(2, "last") - 3),
  stamp("s-b", "p_sBare", "OVERLY BARE", W(2, "overly"), RED, 16, 96),
  pill("l-12", "lGpt", "12TH OF 12", "LSU, by name", W(3, "12th") - 3),
  pill("l-1", "p_lCov", "1ST OF 12", "GPT, by photo", W(3, "first") - 3),
  pill("n-1", "nGrok", "1ST OF 12", "Notre Dame, by name", W(4, "number") - 3),
  pill("n-10", "p_nCov", "10TH OF 12", "Grok, by photo", W(4, "10th") - 3),
  pill("m-9", "mGem", "9 RANKINGS", "3 rounds, 3 tries each", W(5, "9") - 3),
  stamp("m-w", "p_mWing", "NEEDS NO LOGO", W(5, "needs"), NAVY, 16, 88),
  stamp("q-w", "p_qCov", "WHICH SCHOOL?", W(6, "school") - 3, NAVY, 16, 88),
  stamp("q-n", "p_qNeb", "WISCONSIN?", W(6, "wisconsin") - 3),
  pill("q-ns", "p_qNeb", "NEBRASKA", "GPT and Grok's miss", W(6, "nebraska") - 6),
  pill("q-os", "p_qOu", "OKLAHOMA", "Claude's miss", W(6, "oklahoma") - 6),
  stamp("q-o", "p_qOu", "ARKANSAS?", W(6, "arkansas") - 3),
  pill("g-l", "p_gLsu", "1ST TO 10TH", "GPT, told the school"),
  pill("g-n", "p_gNd", "9TH TO 2ND", "GPT, told the school"),
  pill("g-p", "p_gPsu", "12TH TO 5TH", "GPT, told the school"),
  stamp("z-g", "p_zCov", "GENERIC", W(9, "comparatively"), RED),
  stamp("z-p", "p_zName", "PURE", W(9, "pure"), GREEN),
  { key: "nx", kind: "pill", text: "BEST NFL RECEIVERS?", sub: "which college", f0: W(10, "college") - 3, f1: B("next"), y: 29, size: 60 },
  stamp("e-q", "p_eBoth", "ICONIC OR PLAIN?", W(10, "iconic"), NAVY, 16, 80),
] as Item[]).map((i, _, a) => { const nx = a.find((j) => j !== i && j.f1 === i.f1 && j.y > 14 && i.y < 17 && j.y < 17 && j.f0 > i.f0); return nx ? { ...i, f1: nx.f0 } : i; }).filter((i) => i.f1 > i.f0);
export const CAPTION_MUTE: [number, number][] = [];
