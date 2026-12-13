// "Is Christmas idol worship?": the shots. Same town and format as the playoff and conference episodes (camera travel,
// a dive at the start of each exhibit's part, a skin per AI when an AI's own words are on the board). The board on the
// lawn holds a page of lines; the townsfolk carry plates (an exhibit's name on a plain colour: no pictures, no symbols).
// The pictures illustrate the four AIs' saved answers (experiments/runs/christmas-1) and the evidence sheet they were
// given (experiments/cfp/christmas-2026/data-pack.md); nothing a townsperson does is a claim of its own. A verdict here
// is an AI's opinion on the evidence, not the channel's. Words in quotation marks on the board are word for word from
// the source named in the page's note; "..." marks words left out. The sources, line by line: claims.md.
import { Expr } from "../bridge/toon";
import { V3, FPS, FZ, DEPTS, Dept, AGENT, home, BRD } from "./place";
import { Town, TOWN, BoardSpec } from "./spaint";
import { SEG_TIMES, TOTAL, wordAt, words } from "./timeline";
import { SHAKE, kickWave } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
const A = (seg: number) => (seg === 0 ? 0 : Math.round(SEG_TIMES[seg][0] * FPS) - 2);
const W = (seg: number, w: string) => wordAt(seg, w);
const norm = (s: string) => s.toLowerCase().replace(/[^\w]/g, "");
/** onset of the n-th (1-based) match of w in a segment */
const Wn = (seg: number, w: string, n: number) => { const ws = words().filter((x) => x.seg === seg && norm(x.w) === norm(w)); const hit = ws[n - 1] ?? ws[ws.length - 1]; return hit ? Math.round(hit.s * FPS) : W(seg, w); };
const CUTS: [string, number][] = [
  // 0: Is Christmas idol worship? We gave 4 AIs the Bible passages and the historical records. Nobody was given a side. All 4 reached the same verdict. And all 4 found one thing guilty.
  ["hook", 0], ["hAIs", W(0, "we") - 2], ["hSheet", W(0, "the") - 2], ["hSide", W(0, "nobody") - 2], ["hSame", W(0, "all") - 2], ["hGuilty", Wn(0, "and", 2) - 2],
  // 1: Every AI got the same evidence sheet. 19 records, each checked against its source. 5 exhibits. 2 questions for each. Did it come from pagan worship? And by the Bible's own standard, is it idol worship?
  ["sheet", A(1)], ["exhibits", W(1, "5") - 2], ["qs", W(1, "2") - 2],
  // 2: Exhibit 1: December 25th. A Roman calendar from the year 354 marks that day: birthday of the Unconquered. The same book holds the earliest surviving record of Christ's birth on that day. Who borrowed from who? All 4 AIs: can't tell. But all 4: not idol worship. Claude: a date is not an image or an object of homage.
  ["e1", A(2)], ["cal", W(2, "roman") - 6], ["book", W(2, "same") - 6], ["who", W(2, "who") - 2], ["v1", W(2, "but") - 2], ["cq", W(2, "claude") - 2],
  // 3: Exhibit 2: the tree. Jeremiah 10. One cuts a tree out of the forest. They deck it with silver and with gold. All 4 AIs called that the strongest objection. But the first record of a Christmas tree is from 1605. All 4: not idol worship. GPT said Jeremiah's tree is made into an idol, not a household decoration.
  ["e2", A(3)], ["jer", W(3, "jeremiah") - 2], ["obj", W(3, "all") - 2], ["t1605", W(3, "but") - 2], ["v2", Wn(3, "all", 2) - 2], ["gq", W(3, "gpt") - 2],
  // 4: Exhibit 3: the wreath. Around the year 200, a Christian writer called laurel wreaths on the door an honor to idols. But the first Advent wreath? A Lutheran pastor made it in 1839, to count the days to Christmas. All 4: not idol worship.
  ["e3", A(4)], ["tert", W(4, "around") - 2], ["adv", W(4, "but") - 2], ["v3", W(4, "all") - 2],
  // 5: Exhibit 4: mistletoe. A Roman writer says the Druids held nothing more sacred. The first record of kissing under it? 1784. About 1,700 years later. All 4: not idol worship. Gemini: festive kissing is not worship.
  ["e4", A(5)], ["pliny", W(5, "roman") - 6], ["kiss", W(5, "first") - 6], ["v4", W(5, "all") - 2], ["mq", W(5, "gemini") - 2],
  // 6: Exhibit 5 is the one you haven't heard of. Rome, the 400s. Pope Leo the First says Christians climb the steps of Saint Peter's, turn around, and bow to the rising sun. All 4 AIs: pagan in origin, and idol worship. Leo admits some may have meant to worship the Creator. The AIs convicted it anyway.
  ["e5", A(6)], ["rome", W(6, "rome") - 2], ["bow", W(6, "pope") - 2], ["v5", W(6, "all") - 2], ["some", Wn(6, "leo", 2) - 2], ["anyway", W(6, "convicted") - 10],
  // 7: So where's the line? GPT: a custom becomes idol worship when it gives divine honor to an idol or joins in its worship. Not merely because it resembles, or once accompanied, pagan practice.
  ["line", A(7)], ["gline", W(7, "gpt") - 2], ["gnot", W(7, "not") - 2],
  // 8: They split once. The year 601. Pope Gregory sends word to his missionaries in England: don't destroy the pagan temples. Destroy the idols, and turn the temples into churches. GPT, Grok and Gemini: not idol worship. Claude: idol worship. It brought in a passage that wasn't on our sheet. Deuteronomy 12: destroy the places where the nations served their gods.
  ["split", A(8)], ["greg", W(8, "pope") - 2], ["gv", W(8, "gpt") - 2], ["deut", W(8, "it") - 2],
  // 9: One catch. 2 of Claude's 3 answers broke our format, so you're seeing the one that didn't. And those other 2? They cleared Gregory.
  ["catch", A(9)], ["other", W(9, "and") - 2],
  // 10: So. 4 AIs. Nobody given a side. 9 valid answers. Is Christmas idol worship? All 9 said no. And all 9 said bowing to the sun is. Do you buy it? Where would you draw the line?
  ["endAll", A(10)], ["end9", W(10, "9") - 2], ["endSun", W(10, "and") - 2], ["end", Wn(10, "is", 2) - 2], ["end2", W(10, "where") - 2],
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a], i) => ({ id: i + 1, g, a, b: i === CUTS.length - 1 ? TOTAL : CUTS[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  /** lean: the upper body tipped about the hips (degrees, + = toward canvas right); eyes: 1 = shut */
  lean?: number; eyes?: number; seated?: boolean; air?: boolean;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** walking in profile: step phase 0..1; mirror = moving toward -x; carry = a point both hands hold out to */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3 } };
export type Puff = { p: V3; s: number; c: [number, number, number]; a: number; add?: boolean };
/** what a hand holds: a player's plate ("p:Dampier") or a team's ("p:Ohio State"), the season file, the cup */
export type CardKind = string;
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean };
export type Bar = { p: V3; lv: number; s?: number };
export type NoticeKey = "none";
export const NOTICES: Record<NoticeKey, { title: string; lines: string[] }> = { none: { title: "NOTICE", lines: [""] } };
export type St3 = {
  light: "day" | "storm" | "dusk";
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; puffs?: Puff[]; bars?: Bar[];
  /** whose town this is (the skin, the town-hall banner, the welcome sign) */
  town?: Town; pop?: number; notice?: NoticeKey; hi?: number[];
  pantry?: number; price?: number; closed?: Dept[];
  /** what the bracket board shows */
  board?: BoardSpec;
};



// ---------------- the board's pages ----------------
const NAVY = "#1c2a4a", DARKB = "#16121a", WINE = "#6e1420", PINE = "#1f5a36", MOSS = "#3d5a1e", SAGE = "#3f7a4c", STONE = "#5a5248", SUNC = "#a8540a";
const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** the five exhibits, in the order the question lists them (prompt-christmas.md) */
const EXH = (hi: number[] = []) => page("exh", "THE 5 EXHIBITS", ["DECEMBER 25", "THE TREE", "THE WREATH", "MISTLETOE", "BOWING TO THE SUN"], hi, NAVY, false);
/** christmas_tree, verdict, in each AI's shown answer: not_idol_worship (experiments/runs/christmas-1) */
const VD2 = (hi: number[] = []) => page("vd2", "THE TREE: IDOL WORSHIP?", ["CLAUDE: NO", "GPT: NO", "GROK: NO", "GEMINI: NO"], hi, PINE, false);
/** bowing_to_the_sun, verdict, in each AI's shown answer: idol_worship */
const VD5 = (hi: number[] = []) => page("vd5", "THE BOW: IDOL WORSHIP?", ["CLAUDE: YES", "GPT: YES", "GROK: YES", "GEMINI: YES"], hi, SUNC, false);
/** evidence sheet S1 (Leo, Sermon 27.4): our summary of the passage, not a quotation */
const LEO = (hi: number[] = []) => page("leo", "POPE LEO I, ROME, AD 440-461", ["ON THE STEPS", "OF ST. PETER'S", "CHRISTIANS BOW TO", "THE RISING SUN"], hi, SUNC, false);
/** S1, word for word */
const SOME = (hi: number[] = []) => page("some", "LEO'S OWN WORDS", ["\"SOME OF THEM DO", "PERHAPS WORSHIP", "THE CREATOR OF", "THAT FAIR LIGHT\""], hi, SUNC, false);
/** christmas_tree, strongest_objection, in each AI's shown answer: all four cite Jeremiah 10 */
const OBJ = (hi: number[] = []) => page("obj", "STRONGEST OBJECTION", ["CLAUDE: JEREMIAH 10", "GPT: JEREMIAH 10", "GROK: JEREMIAH 10", "GEMINI: JEREMIAH 10"], hi, PINE, true);
/** evidence sheet T1 (Miles 1912), word for word */
const T1605 = (hi: number[] = []) => page("t1605", "FIRST RECORD: 1605", ["\"AT CHRISTMAS THEY", "SET UP FIR-TREES", "IN THE PARLOURS", "AT STRASBURG\""], hi, PINE, false);
/** gpt-6-1-terra/try-1.json, christmas_tree, why: "Jeremiah's tree is made into an idol, unable to speak or move, not a household decoration." */
const GQ = (hi: number[] = []) => page("gq", "GPT ON JEREMIAH'S TREE", ["\"MADE INTO AN IDOL ...", "NOT A HOUSEHOLD", "DECORATION\""], hi, TOWN.gpt.col, false);
/** christmas-2026/evidence.json: B1 to B3, and 16 other items (Pliny, about AD 77, to the blessing in use today) */
const SHEET = (hi: number[] = []) => page("sheet", "THE EVIDENCE SHEET", ["3 BIBLE PASSAGES", "16 RECORDS FROM", "AD 77 TO TODAY"], hi, DARKB, false);
/** the hook: the verdicts are still to come */
const VERDQ = (hi: number[] = []) => page("verdq", "THE VERDICT", ["CLAUDE: ?", "GPT: ?", "GROK: ?", "GEMINI: ?"], hi, DARKB, false);
/** bowing_to_the_sun: idol_worship in all four shown answers */
const ONE = (hi: number[] = []) => page("one", "ALL 4 AIS", ["1 EXHIBIT IS", "IDOL WORSHIP"], hi, WINE, false);
/** prompt-christmas.md: from_pagan_worship and verdict */
const QS = (hi: number[] = []) => page("qs", "2 QUESTIONS", ["1. DID IT COME FROM", "PAGAN WORSHIP?", "2. BY THE BIBLE'S OWN", "STANDARD: IDOL WORSHIP?"], hi, NAVY, true);
/** evidence sheet D1 (Chronography of 354, part 6) and its note */
const CAL = (hi: number[] = []) => page("cal", "ROMAN CALENDAR, AD 354", ["25 DECEMBER", "N·INVICTI·CM·XXX", "\"BIRTHDAY OF THE", "UNCONQUERED\""], hi, WINE, false);
/** evidence sheet D2 (Depositio martyrum, line 1) and its note */
const BOOK = (hi: number[] = []) => page("book", "SAME BOOK, ANOTHER LIST", ["25 DECEMBER:", "\"CHRIST BORN IN", "BETHLEHEM OF JUDEA\""], hi, WINE, false);
/** december_25, from_pagan_worship, shown answers: cannot_tell x 4 */
const O1 = (hi: number[] = []) => page("o1", "FROM PAGAN WORSHIP?", ["CLAUDE: CAN'T TELL", "GPT: CAN'T TELL", "GROK: CAN'T TELL", "GEMINI: CAN'T TELL"], hi, WINE, true);
/** december_25, verdict, shown answers: not_idol_worship x 4 */
const VD1 = (hi: number[] = []) => page("vd1", "DECEMBER 25: IDOL WORSHIP?", ["CLAUDE: NO", "GPT: NO", "GROK: NO", "GEMINI: NO"], hi, WINE, false);
/** claude-haiku-5-5/try-2.json, december_25, why */
const CQ = (hi: number[] = []) => page("cq", "CLAUDE ON THE DATE", ["\"A DATE IS NOT", "AN IMAGE OR", "AN OBJECT", "OF HOMAGE\""], hi, TOWN.claude.col, false);
/** evidence sheet B1, word for word (World English Bible, British Edition) */
const JER = (hi: number[] = []) => page("jer", "JEREMIAH 10:3-4", ["\"ONE CUTS A TREE", "OUT OF THE FOREST ...", "THEY DECK IT WITH", "SILVER AND WITH GOLD\""], hi, PINE, false);
/** evidence sheet W1 (On Idolatry 15); the quoted words are word for word */
const TERT = (hi: number[] = []) => page("tert", "TERTULLIAN, ABOUT AD 200", ["LAURELS ON THE DOOR:", "\"AN IDOL'S HONOUR", "IS IDOLATRY\""], hi, MOSS, false);
/** evidence sheet W2 */
const ADV = (hi: number[] = []) => page("adv", "THE FIRST ADVENT WREATH", ["HAMBURG, 1839", "J. H. WICHERN,", "LUTHERAN PASTOR"], hi, MOSS, false);
/** wreath, verdict, shown answers: not_idol_worship x 4 */
const VD3 = (hi: number[] = []) => page("vd3", "THE WREATH: IDOL WORSHIP?", ["CLAUDE: NO", "GPT: NO", "GROK: NO", "GEMINI: NO"], hi, MOSS, false);
/** evidence sheet M1 (Natural History 16.95), word for word */
const PLINY = (hi: number[] = []) => page("pliny", "PLINY, ABOUT AD 77", ["THE DRUIDS", "\"HELD NOTHING", "MORE SACRED\""], hi, SAGE, false);
/** evidence sheet M2 */
const KISS = (hi: number[] = []) => page("kiss", "KISSING UNDER IT", ["FIRST RECORD: 1784", "ABOUT 1,700", "YEARS LATER"], hi, SAGE, false);
/** mistletoe, verdict, shown answers: not_idol_worship x 4 */
const VD4 = (hi: number[] = []) => page("vd4", "MISTLETOE: IDOL WORSHIP?", ["CLAUDE: NO", "GPT: NO", "GROK: NO", "GEMINI: NO"], hi, SAGE, false);
/** gemini-4-hydrogen/try-1.json, mistletoe, why */
const MQ = (hi: number[] = []) => page("mq", "GEMINI ON MISTLETOE", ["\"FESTIVE KISSING", "IS NOT WORSHIP\""], hi, TOWN.gemini.col, false);
/** gpt-6-1-terra/try-1.json, the_line */
const GL1 = (hi: number[] = []) => page("gl1", "GPT: IT IS IDOL WORSHIP WHEN", ["\"IT GIVES DIVINE", "HONOR TO AN IDOL", "OR JOINS IN", "ITS WORSHIP\""], hi, TOWN.gpt.col, false);
/** gpt-6-1-terra/try-1.json, the_line */
const GL2 = (hi: number[] = []) => page("gl2", "GPT: NOT MERELY BECAUSE", ["\"IT RESEMBLES OR", "ONCE ACCOMPANIED", "PAGAN PRACTICE\""], hi, TOWN.gpt.col, false);
/** evidence sheet G1 (letter to Mellitus, in Bede 1.30): our summary */
const GREG = (hi: number[] = []) => page("greg", "POPE GREGORY I, AD 601", ["KEEP THE TEMPLES", "DESTROY THE IDOLS", "MAKE THEM CHURCHES"], hi, STONE, false);
/** gregory_plan, verdict, shown answers */
const GV = (hi: number[] = []) => page("gv", "GREGORY'S PLAN: IDOL WORSHIP?", ["GPT: NO", "GROK: NO", "GEMINI: NO", "CLAUDE: YES"], hi, STONE, false);
/** claude-haiku-5-5/try-2.json, other_sources; the verse looked up: christmas-2026/sources/outside-deuteronomy-12-2-4-webbe.json */
const DEUT = (hi: number[] = []) => page("deut", "DEUT. 12:2 (NOT ON THE SHEET)", ["\"DESTROY ALL", "THE PLACES IN WHICH", "THE NATIONS ...", "SERVED THEIR GODS\""], hi, TOWN.claude.col, true);
/** summary.json: claude-haiku-5-5 tries 1 and 3 invalid (six exhibits listed), try 2 valid */
const CATCH = (hi: number[] = []) => page("catch", "CLAUDE'S 3 ANSWERS", ["1: BROKE THE FORMAT", "2: THE ONE YOU SEE", "3: BROKE THE FORMAT"], hi, TOWN.claude.col, true);
/** claude-haiku-5-5/try-1.json, try-2.json, try-3.json, gregory_plan.verdict */
const OTHER = (hi: number[] = []) => page("other", "GREGORY'S PLAN: IDOL WORSHIP?", ["CLAUDE 1: NO", "CLAUDE 2: YES", "CLAUDE 3: NO"], hi, TOWN.claude.col, true);
/** christmas_is_idol_worship: no in all 9 valid answers */
const FINAL = (hi: number[] = []) => page("final", "IS CHRISTMAS IDOL WORSHIP?", ["CLAUDE: NO", "GPT: NO", "GROK: NO", "GEMINI: NO"], hi, NAVY, false);

// ---------------- helpers (the house kit) ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const expo = (u: number) => { const x = clamp01(u); return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = expo, creep = 0.0012): Cam => {
  const c = mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
  const k = 1 - Math.exp(-creep * Math.max(0, f - f1));
  return { ...c, pos: L3(c.pos, c.look, k) };
};
const snap = (pos: V3, look: V3, f: number, f0: number, rest: Partial<Cam> = {}, back = 1.5, n = 5): Cam => {
  const far: V3 = [look[0] + (pos[0] - look[0]) * back, look[1] + (pos[1] - look[1]) * back, look[2] + (pos[2] - look[2]) * back];
  const fov = rest.fov ?? 46;
  return move({ pos: far, look, ...rest, fov: fov * 1.2 }, { pos, look, ...rest, fov }, f, f0, f0 + n, expo, 0.0015);
};
const kick = (c: Cam, f: number, f0: number, k = 1): Cam => {
  if (f < f0 || f >= f0 + 7) return c;
  const e = f - f0, s = kickWave(e, k), d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const a = 0.012 * Math.max(1.2, Math.min(40, d));
  return { ...c, pos: [c.pos[0], c.pos[1] + a * s, c.pos[2] + 0.6 * a * s], roll: c.roll + 0.014 * s };
};
const t = (f: number) => f / FPS;
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const mv = (s: ShotDef, f: number, a: Shot, b: Shot) => move(a, b, f, s.a, s.b, smooth, 0);
/** a standing person's head */
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);

// ---------------- where people stand ----------------
/** each agent's spot at their own door (the gas station's owner stands by the pumps, under the canopy) */
const AT = Object.fromEntries(DEPTS.map((d) => [d, d === "gas" ? ([18.7, 0, 8.7] as V3) : home(d)])) as Record<Dept, V3>;
const DEPT_OF = Object.fromEntries(DEPTS.map((d) => [AGENT[d], d])) as Record<string, Dept>;
const SPOT = (who: string): V3 => AT[DEPT_OF[who]];
const ALL = DEPTS.map((d) => AGENT[d]);
const atHome = (names: string[], expr: Expr = "set", extra = false): Person3[] => names.map((n) => P(n, SPOT(n), expr, 0, extra ? { extra: true } : {}));
/** who carries which plate (the same person every time) */
/** who carries which plate (the same person every time) */
const CARRY: Record<string, string> = { "Idol worship?": "cora", "Your line?": "cora", "Your heart?": "cora", "A loophole?": "cora", "Dec 25": "faye", "The tree": "ash", "The wreath": "hana", "Mistletoe": "ellis", "The sun": "gus", "The temples": "briggs" };
/** in front of the town hall (the AIs' parts) */
const HALL: V3 = [26, 0, 10.0];

// ---------------- the board ----------------
const BX = BRD.x, BZ = BRD.z;
const TOP = BRD.y0 + BRD.h;
const T23 = Math.tan((23 * Math.PI) / 180);
/** a camera that holds a band of the board (from height yb to yt) between the YouTube buttons and the captions:
 *  the band sits between 21 % and 60 % of the frame's height and inside 84 % of its width */
const bandShot = (yb: number, yt: number, side: number, back = 1): Shot => {
  const H = yt - yb, d = Math.max(H / (0.39 * 2 * T23), BRD.w / (0.84 * 2 * T23 * 0.5625)) * 1.02 * back, cy = (yt + yb) / 2;
  const camY = Math.max(1.05, cy - 0.19 * T23 * d), th = Math.atan((cy - camY) / d) - Math.atan(0.19 * T23);
  return { pos: [BX + 0.45 * side, camY, BZ - d], look: [BX, camY + d * Math.tan(th), BZ], fov: 46, roll: 0.02 * side };
};
const bandCam = (s: ShotDef, f: number, yb: number, yt: number, side = 1, kAt = -1): Cam => { const c = mv(s, f, bandShot(yb, yt, side, 1.05), bandShot(yb, yt, -0.3 * side, 1)); return kAt >= 0 ? kick(c, f, kAt, 0.8) : c; };
type X = Partial<St3>;
const CROWD_Z = -3.0;
/** the townsfolk watching the board, seen from behind (they stand well in front of it, low in the frame) */
const crowd = (names: string[]): Person3[] => names.map((n, i) => P(n, [BX + (i - (names.length - 1) / 2) * 0.8, 0, CROWD_Z - 0.3 * (i % 2)], "set", 0, { heading: 0, extra: true }));
const WATCH = ["june", "ellis", "cora"];
/** the whole board */
const boardAll = (s: ShotDef, f: number, b: BoardSpec, x: X = {}, side = 1, kAt = -1, who: string[] = WATCH): St3 => ({ light: "day", dof: 0, focus: [BX, BRD.y0 + BRD.h / 2, BZ], shadowR: 60, board: b, people: crowd(who),
  cam: bandCam(s, f, BRD.y0, TOP, side, kAt), subjects: [["the board", [BX, BRD.y0 + BRD.h / 2, BZ - 0.12], 0.3]], ...x });
// ---------------- cameras for people ----------------
/** head-on and low at an agent on their own doorstep, the department's sign over their head: a snap in */
const deptCam = (s: ShotDef, f: number, d: Dept, side = 1, k = -1, ly = 1.3): Cam => { const p = AT[d], dist = d === "gas" ? 9.6 : 7.2;
  const c = snap(add(p, 0.5 * side, 1.0, -dist), [p[0], ly, FZ], f, s.a, { fov: 46, roll: 0.04 * side }, 1.4, 5); return k >= 0 ? kick(c, f, k, 0.8) : c; };
/** down the main street from one end (end = -1: from past the fire station; +1: from past the streets depot) */
const streetCam = (s: ShotDef, f: number, end = -1, h = 2.3): Cam => mv(s, f, { pos: [end * 55, h, 0.5], look: [end * 14, 0.9, 12.5], fov: 44, roll: 0.03 * end }, { pos: [end * 52.5, h - 0.2, 1.2], look: [end * 14, 0.9, 12.5], fov: 44, roll: -0.02 * end });
/** a plate held in both hands at the chest: the card and where the two hands go */
const plate = (p: V3, team: string, y = 1.08): { card: Card; hw: V3[] } => ({ card: { kind: "p:" + team, p: add(p, 0, y, -0.26), spin: 0, s: 1 }, hw: [add(p, 0.4, y - 0.02, -0.2), add(p, -0.4, y - 0.02, -0.2)] });
/** one person holding a team's plate: a snap in, the plate above the captions */
const holder = (s: ShotDef, f: number, team: string, p: V3, expr: Expr, x: X = {}, side = 1, kAt = -1, dist = 4.4, who = CARRY[team]): St3 => { const pl = plate(p, team);
  const c = snap(add(p, 0.4 * side, 1.35, -dist), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P(who, p, expr, 0, { hw: pl.hw })], cards: [pl.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [[who, head(p), 0.25], [team + " plate", pl.card.p, 0.2]], ...x }; };
/** two people side by side, each with a plate */
const pair = (s: ShotDef, f: number, l: [string, Expr], r: [string, Expr], m: V3, x: X = {}, side = 1, kAt = -1): St3 => { const pa = add(m, 0.72, 0, 0), pb = add(m, -0.72, 0, 0), A1 = plate(pa, l[0]), B1 = plate(pb, r[0]);
  const c = mv(s, f, { pos: add(m, 0.35 * side, 1.35, -6.3), look: add(m, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(m, -0.1 * side, 1.3, -5.8), look: add(m, 0, 1.2, 0), fov: 46, roll: -0.03 * side });
  return { light: "day", dof: 0.5, focus: head(m), people: [P(CARRY[l[0]], pa, l[1], -1, { hw: A1.hw }), P(CARRY[r[0]], pb, r[1], 1, { hw: B1.hw })], cards: [A1.card, B1.card], cam: kAt >= 0 ? kick(c, f, kAt, 0.9) : c,
    subjects: [[CARRY[l[0]], head(pa), 0.25], [CARRY[r[0]], head(pb), 0.25]], ...x }; };
/** the mayor in front of the town hall holding one thing up in both hands (the golden ticket, the cup) */
const mayor = (s: ShotDef, f: number, kind: CardKind, expr: Expr, x: X = {}, side = 1, kAt = -1, y = 0.96, sc = 1.6): St3 => { const p = HALL, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("june", p, expr, 0, { hw: [add(p, 0.24 * sc, y - 0.04, -0.2), add(p, -0.24 * sc, y - 0.04, -0.2)] })], cards: [{ kind, p: add(p, 0, y, -0.26), spin: 0.03, s: sc }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["June", head(p), 0.25], ["what she holds", add(p, 0, y, -0.26), 0.2]], ...x }; };
/** the town hall and its banner: whose town this is */
const hall = (s: ShotDef, f: number, town: Town, x: X = {}): St3 => { const h = AT.hall;
  return { light: "day", town, dof: 0, focus: [h[0], 3, FZ], people: [P("june", h, "set", 0)],
    cam: mv(s, f, { pos: [h[0] + 0.6, 1.2, FZ - 16.5], look: [h[0], 4.3, FZ], fov: 50, roll: 0.03 }, { pos: [h[0] - 0.2, 1.2, FZ - 15.5], look: [h[0], 4.3, FZ], fov: 50, roll: -0.02 }), subjects: [["the banner", [h[0], 4.75, FZ - 0.1], 0.3]], ...x }; };
const CL: X = { town: "claude" }, GP: X = { town: "gpt" }, GK: X = { town: "grok" }, GM: X = { town: "gemini" };
const ORDER: Town[] = ["grok", "claude", "gpt", "gemini"];
/** which of n beats of a shot the frame is in, and the frame that beat starts on */
const beat = (s: ShotDef, f: number, n: number): [number, number] => { const k = Math.min(n - 1, Math.floor(((f - s.a) / Math.max(1, s.b - s.a)) * n)); return [k, s.a + Math.round((k * (s.b - s.a)) / n)]; };
/** the whole street, everyone on their doorstep */
const street = (s: ShotDef, f: number, end: number, expr: Expr = "smile", x: X = {}): St3 => ({ light: "day", dof: 0, focus: [end * 20, 2, 12], shadowR: 160, people: atHome(ALL, expr, true), cam: streetCam(s, f, end, end > 0 ? 2.0 : 2.3), subjects: [["the street", [end * 30, 2.5, 12], 3]], ...x });
/** the same town hall, a new AI's banner on every beat */
const banners = (s: ShotDef, f: number): St3 => { const [n, f0] = beat(s, f, 4), st = hall(s, f, ORDER[n]); return { ...st, cam: kick(st.cam, f, f0, 0.9) }; };
/** a team's plate beside the mayor, who holds the cup */
const champ = (s: ShotDef, f: number, team: string, x: X = {}, side = 1, kAt = -1): St3 => { const st = holder(s, f, team, add(HALL, -0.7, 0, 0), "grin", x, side, -1, 5.0), j = add(HALL, 0.75, 0, 0), y = 0.93;
  return { ...st, people: [...st.people!, P("june", j, "smile", -1, { hw: [add(j, 0.2, y - 0.12, -0.2), add(j, -0.2, y - 0.12, -0.2)] })], cards: [...st.cards!, { kind: "cup", p: add(j, 0, y, -0.26), spin: 0, s: 0.8 }],
    cam: kick(mv(s, f, { pos: add(HALL, 0.4 * side, 1.35, -6.2), look: add(HALL, 0, 1.2, 0), fov: 46, roll: 0.04 * side }, { pos: add(HALL, -0.1 * side, 1.3, -5.7), look: add(HALL, 0, 1.2, 0), fov: 46, roll: -0.03 * side }), f, kAt, 0.9), closeup: false,
    subjects: [[CARRY[team], head(add(HALL, -0.7, 0, 0)), 0.25], ["June", head(j), 0.25]] }; };
/** the librarian with the season file */
const filer = (s: ShotDef, f: number, side = 1, kAt = -1): St3 => { const p = AT.library, y = 1.0, c = snap(add(p, 0.4 * side, 1.35, -4.4), add(p, 0, 1.2, 0), f, s.a, { fov: 44, roll: 0.04 * side }, 1.5, 6);
  return { light: "day", dof: 0.6, focus: head(p), closeup: true, people: [P("dewey", p, "smile", 0, { hw: [add(p, 0.22, y - 0.1, -0.2), add(p, -0.22, y - 0.1, -0.2)] })], cards: [{ kind: "file", p: add(p, 0, y, -0.26), spin: -0.03, s: 0.8 }],
    cam: kAt >= 0 ? kick(c, f, kAt, 0.8) : c, subjects: [["Dewey", head(p), 0.25], ["the file", add(p, 0, y, -0.26), 0.2]] }; };
/** the door of the one who carries a player's plate */
const DOORP = (name: string): V3 => SPOT(CARRY[name]);

/** the town hall, a new AI's banner on each cue */
const bannersAt = (s: ShotDef, f: number, at: number[], order: Town[] = ["claude", "gpt", "grok", "gemini"]): St3 => { const n = Math.max(1, at.filter((x) => f >= x).length) - 1, st = hall(s, f, order[n]); return { ...st, cam: kick(st.cam, f, at[n], 0.9) }; };
/** a shot moved over so its subject stands to the right of the subscribe card */
const aside = (st: St3, dx = 0.5): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, dx, 0, 0), look: add(st.cam.look, dx, 0, 0) } });

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- the hook ----------------
  // Is Christmas idol worship?: the question on a plate
  hook: (s, f) => holder(s, f, "Idol worship?", DOORP("Idol worship?"), "set", {}, 1, W(0, "idol")),
  // We gave 4 AIs: the town hall, each AI's banner in turn
  hAIs: (s, f) => banners(s, f),
  // the Bible passages and the historical records.
  hSheet: (s, f) => boardAll(s, f, SHEET(f >= W(0, "historical") ? [1, 2] : [0]), {}, 1, W(0, "historical"), []),
  // Nobody was given a side.
  hSide: (s, f) => street(s, f, -1, "set"),
  // All 4 reached the same verdict.
  hSame: (s, f) => boardAll(s, f, VERDQ(f >= W(0, "same") ? [0, 1, 2, 3] : []), {}, -1, W(0, "same")),
  // And all 4 found one thing guilty.
  hGuilty: (s, f) => boardAll(s, f, ONE(f >= W(0, "guilty") ? [0, 1] : []), {}, 1, W(0, "guilty"), []),

  // ---------------- the set-up ----------------
  // Every AI got the same evidence sheet. 19 records, each checked against its source.: the librarian with the folder
  sheet: (s, f) => filer(s, f, 1, W(1, "19")),
  // 5 exhibits.
  exhibits: (s, f) => boardAll(s, f, EXH(), {}, -1, W(1, "exhibits")),
  // 2 questions for each. Did it come from pagan worship? And by the Bible's own standard, is it idol worship?
  qs: (s, f) => { const two = f >= W(1, "and"), one = f >= W(1, "did"); return boardAll(s, f, QS(two ? [2, 3] : one ? [0, 1] : []), {}, 1, two ? W(1, "and") : W(1, "did"), []); },

  // ---------------- exhibit 1: 25 December ----------------
  // Exhibit 1: December 25th.
  e1: (s, f) => holder(s, f, "Dec 25", DOORP("Dec 25"), "smile", { board: EXH([0]) }, 1, W(2, "december")),
  // A Roman calendar from the year 354 marks that day: birthday of the Unconquered.
  cal: (s, f) => boardAll(s, f, CAL(f >= W(2, "birthday") ? [2, 3] : [0, 1]), {}, -1, W(2, "birthday"), []),
  // The same book holds the earliest surviving record of Christ's birth on that day.
  book: (s, f) => boardAll(s, f, BOOK(f >= W(2, "earliest") ? [1, 2] : []), {}, 1, W(2, "earliest"), []),
  // Who borrowed from who? All 4 AIs: can't tell.
  who: (s, f) => boardAll(s, f, O1(f >= W(2, "can't") ? [0, 1, 2, 3] : []), {}, -1, W(2, "can't")),
  // But all 4: not idol worship.
  v1: (s, f) => boardAll(s, f, VD1(f >= W(2, "not") ? [0, 1, 2, 3] : []), {}, 1, W(2, "not")),
  // Claude: a date is not an image or an object of homage.
  cq: (s, f) => boardAll(s, f, CQ(f >= W(2, "image") ? [0, 1, 2, 3] : f >= W(2, "date") ? [0] : []), CL, -1, W(2, "date"), []),

  // ---------------- exhibit 2: the tree ----------------
  // Exhibit 2: the tree.
  e2: (s, f) => holder(s, f, "The tree", DOORP("The tree"), "smile", { board: EXH([1]) }, -1, W(3, "tree")),
  // Jeremiah 10. One cuts a tree out of the forest. They deck it with silver and with gold.
  jer: (s, f) => { const b = f >= W(3, "they"), a = f >= W(3, "one"); return boardAll(s, f, JER(b ? [2, 3] : a ? [0, 1] : []), {}, 1, b ? W(3, "they") : W(3, "one"), []); },
  // All 4 AIs called that the strongest objection.
  obj: (s, f) => boardAll(s, f, OBJ(f >= W(3, "strongest") ? [0, 1, 2, 3] : []), {}, -1, W(3, "strongest")),
  // But the first record of a Christmas tree is from 1605.
  t1605: (s, f) => boardAll(s, f, T1605(f >= W(3, "1605") ? [0, 1, 2, 3] : []), {}, 1, W(3, "1605"), []),
  // All 4: not idol worship.
  v2: (s, f) => boardAll(s, f, VD2(f >= W(3, "not") ? [0, 1, 2, 3] : []), {}, -1, W(3, "not")),
  // GPT said Jeremiah's tree is made into an idol, not a household decoration.
  gq: (s, f) => boardAll(s, f, GQ(f >= Wn(3, "not", 2) ? [1, 2] : f >= W(3, "made") ? [0] : []), GP, 1, f >= Wn(3, "not", 2) ? Wn(3, "not", 2) : W(3, "made"), []),

  // ---------------- exhibit 3: the wreath ----------------
  // Exhibit 3: the wreath.
  e3: (s, f) => holder(s, f, "The wreath", DOORP("The wreath"), "smile", { board: EXH([2]) }, 1, W(4, "wreath")),
  // Around the year 200, a Christian writer called laurel wreaths on the door an honor to idols.
  tert: (s, f) => boardAll(s, f, TERT(f >= W(4, "honor") ? [1, 2] : [0]), {}, -1, W(4, "honor"), []),
  // But the first Advent wreath? A Lutheran pastor made it in 1839, to count the days to Christmas.
  adv: (s, f) => { const y = f >= W(4, "1839"), p = f >= W(4, "lutheran"); return boardAll(s, f, ADV(y ? [0] : p ? [1, 2] : []), {}, 1, y ? W(4, "1839") : W(4, "lutheran"), []); },
  // All 4: not idol worship.
  v3: (s, f) => boardAll(s, f, VD3(f >= W(4, "not") ? [0, 1, 2, 3] : []), {}, -1, W(4, "not")),

  // ---------------- exhibit 4: mistletoe ----------------
  // Exhibit 4: mistletoe.
  e4: (s, f) => holder(s, f, "Mistletoe", DOORP("Mistletoe"), "smile", { board: EXH([3]) }, -1, W(5, "mistletoe")),
  // A Roman writer says the Druids held nothing more sacred.
  pliny: (s, f) => boardAll(s, f, PLINY(f >= W(5, "nothing") ? [1, 2] : [0]), {}, 1, W(5, "nothing"), []),
  // The first record of kissing under it? 1784. About 1,700 years later.
  kiss: (s, f) => { const b = f >= W(5, "about"), a = f >= W(5, "1784"); return boardAll(s, f, KISS(b ? [1, 2] : a ? [0] : []), {}, -1, b ? W(5, "about") : W(5, "1784"), []); },
  // All 4: not idol worship.
  v4: (s, f) => boardAll(s, f, VD4(f >= W(5, "not") ? [0, 1, 2, 3] : []), {}, 1, W(5, "not")),
  // Gemini: festive kissing is not worship.
  mq: (s, f) => boardAll(s, f, MQ(f >= W(5, "festive") ? [0, 1] : []), GM, -1, W(5, "festive"), []),

  // ---------------- exhibit 5: bowing to the sun ----------------
  // Exhibit 5 is the one you haven't heard of.
  e5: (s, f) => holder(s, f, "The sun", DOORP("The sun"), "set", { board: EXH([4]) }, 1, W(6, "one")),
  // Rome, the 400s.
  rome: (s, f) => street(s, f, 1, "set"),
  // Pope Leo the First says Christians climb the steps of Saint Peter's, turn around, and bow to the rising sun.
  bow: (s, f) => { const b = f >= W(6, "bow"), a = f >= W(6, "steps"); return boardAll(s, f, LEO(b ? [2, 3] : a ? [0, 1] : []), {}, -1, b ? W(6, "bow") : W(6, "steps"), []); },
  // All 4 AIs: pagan in origin, and idol worship.
  v5: (s, f) => boardAll(s, f, VD5(f >= W(6, "idol") ? [0, 1, 2, 3] : []), {}, 1, W(6, "idol")),
  // Leo admits some may have meant to worship the Creator.
  some: (s, f) => boardAll(s, f, SOME(f >= W(6, "creator") ? [2, 3] : [0, 1]), {}, -1, W(6, "creator"), []),
  // The AIs convicted it anyway.: the sun's plate
  anyway: (s, f) => holder(s, f, "The sun", DOORP("The sun"), "dazed", {}, 1, W(6, "convicted")),

  // ---------------- the line ----------------
  // So where's the line?
  line: (s, f) => street(s, f, -1, "set"),
  // GPT: a custom becomes idol worship when it gives divine honor to an idol or joins in its worship.
  gline: (s, f) => { const b = f >= W(7, "joins"), a = f >= W(7, "gives"); return boardAll(s, f, GL1(b ? [2, 3] : a ? [0, 1] : []), GP, 1, b ? W(7, "joins") : W(7, "gives"), []); },
  // Not merely because it resembles, or once accompanied, pagan practice.
  gnot: (s, f) => boardAll(s, f, GL2(f >= W(7, "once") ? [1, 2] : f >= W(7, "resembles") ? [0] : []), GP, -1, W(7, "resembles"), []),

  // ---------------- the split: Gregory's plan ----------------
  // They split once. The year 601.
  split: (s, f) => holder(s, f, "The temples", DOORP("The temples"), "set", { board: GREG() }, 1, W(8, "601")),
  // Pope Gregory sends word to his missionaries in England: don't destroy the pagan temples. Destroy the idols, and turn the temples into churches.
  greg: (s, f) => { const k = f >= W(8, "turn") ? 2 : f >= Wn(8, "destroy", 2) ? 1 : f >= W(8, "don't") ? 0 : -1; return boardAll(s, f, GREG(k < 0 ? [] : [k]), {}, -1, k < 0 ? -1 : [W(8, "don't"), Wn(8, "destroy", 2), W(8, "turn")][k], []); },
  // GPT, Grok and Gemini: not idol worship. Claude: idol worship.
  gv: (s, f) => { const c = f >= W(8, "claude"), n = f >= W(8, "not"); return boardAll(s, f, GV(c ? [3] : n ? [0, 1, 2] : []), {}, 1, c ? W(8, "claude") : W(8, "not")); },
  // It brought in a passage that wasn't on our sheet. Deuteronomy 12: destroy the places where the nations served their gods.
  deut: (s, f) => boardAll(s, f, DEUT(f >= Wn(8, "destroy", 3) ? [0, 1, 2, 3] : []), CL, -1, Wn(8, "destroy", 3), []),

  // ---------------- the catch ----------------
  // One catch. 2 of Claude's 3 answers broke our format, so you're seeing the one that didn't.
  catch: (s, f) => { const b = f >= W(9, "seeing"), a = f >= W(9, "broke"); return boardAll(s, f, CATCH(b ? [1] : a ? [0, 2] : []), CL, 1, b ? W(9, "seeing") : W(9, "broke"), []); },
  // And those other 2? They cleared Gregory.
  other: (s, f) => boardAll(s, f, OTHER(f >= W(9, "cleared") ? [0, 2] : []), CL, -1, W(9, "cleared"), []),

  // ---------------- the close ----------------
  // So. 4 AIs. Nobody given a side.: each AI's banner in turn
  endAll: (s, f) => banners(s, f),
  // 9 valid answers. Is Christmas idol worship? All 9 said no.
  end9: (s, f) => boardAll(s, f, FINAL(f >= W(10, "no") ? [0, 1, 2, 3] : []), {}, 1, W(10, "no")),
  // And all 9 said bowing to the sun is.: the sun's plate
  endSun: (s, f) => holder(s, f, "The sun", DOORP("The sun"), "dazed", {}, -1, W(10, "sun")),
  // Do you buy it?: the question from the start, to the right of where the subscribe card's character walks in
  end: (s, f) => aside(holder(s, f, "Idol worship?", DOORP("Idol worship?"), "smile", {}, -1, W(10, "buy"), 5.2)),
  // Where would you draw the line?
  end2: (s, f) => aside(holder(s, f, "Your line?", DOORP("Your line?"), "smile", {}, -1, W(10, "line"), 5.2)),
};

/** every shot is hand-held: a slow sway on top of its move; a shot that names no board shows the one of its part */
const swayed = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60);
  const board = st.board ?? EXH();
  return { ...st, board, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
// The camera travels from shot to shot instead of cutting. Over a shot's first TRAVEL frames the camera flies from where
// the shot before it ended to this shot's own move. Each exhibit's part opens with a dive: from high over the lawn, looking
// at the board (the list of exhibits, this one marked), down into the part's first shot.
const TRAVEL = 9, DIVE = 30;
const SECTION = new Set<string>(["e1", "e2", "e3", "e4", "e5", "split"]);
/** shots that open on a hard cut: the first frame of the video */
const HARD = new Set(["hook"]);
const AERIAL: Cam = { pos: [BX - 8, 15, BZ - 46], look: [BX, 4.4, BZ], fov: 40, roll: 0.04 };
export const travelAt = (s: ShotDef, f: number) => { if (HARD.has(s.g)) return 1; const n = SECTION.has(s.g) ? Math.min(DIVE, s.b - s.a - 6) : Math.min(TRAVEL, s.b - s.a - 2); return n <= 0 ? 1 : clamp01((f - s.a + 1) / (n + 1)); };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = swayed(s, f), k = travelAt(s, f);
  if (k >= 1) return st;
  const from: Cam = SECTION.has(s.g) ? AERIAL : swayed(SHOTS[s.id - 2], s.a - 1).cam;
  // the dive holds on the board a moment, then drops; a travel eases out of the old shot and into the new one
  const u = SECTION.has(s.g) ? smooth(clamp01((k - 0.3) / 0.7)) : smooth(k);
  // a long travel arcs up over the heads on the pavement instead of flying through them
  const c = mix(from, st.cam, u), far = Math.hypot(from.pos[0] - st.cam.pos[0], from.pos[2] - st.cam.pos[2]), lift = SECTION.has(s.g) ? 0 : Math.min(3, far * 0.25) * Math.sin(Math.PI * u);
  const pos: V3 = [c.pos[0], c.pos[1] + lift, c.pos[2]];
  // anyone the path passes right over is left out for those few blurred frames (else they fill the lens),
  // and anyone level with or behind the lens (the path swings the view past them)
  const dir = [c.look[0] - pos[0], c.look[1] - pos[1], c.look[2] - pos[2]], dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const clear = (q: Person3) => Math.hypot(q.p[0] - pos[0], q.p[1] + 1.2 - pos[1], q.p[2] - pos[2]) > 2.6
    && ((q.p[0] - pos[0]) * dir[0] + (q.p[1] + 1.5 - pos[1]) * dir[1] + (q.p[2] - pos[2]) * dir[2]) / dl > 1.5;
  return { ...st, cam: { ...c, pos }, subjects: [], people: st.people?.filter(clear).map((q) => ({ ...q, extra: true })), ...(SECTION.has(s.g) && u < 0.6 ? { dof: 0 } : {}) };
};
/** a sideways blur on the cuts that whip */
export const whipAt = (s: ShotDef, f: number) => { const k = travelAt(s, f); if (k >= 1 || SECTION.has(s.g) || s.id < 2) return 0;
  const a = swayed(SHOTS[s.id - 2], s.a - 1).cam.pos, b = swayed(s, f).cam.pos, d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return Math.min(1, d / 30) * Math.sin(Math.PI * k); };
export const rainAt = (_f: number) => 0;

// ---------------- name tags and stamps (Shorts: nothing important above y = 17 %) ----------------
/** stamp / pill / call as in every Short; chips: AI names in their colours, side by side (text split on "|");
 *  tag: a small chip at the top left that says whose bracket is on screen */
export type Item = { key: string; kind: "stamp" | "pill" | "call" | "chips" | "tag"; text: string; sub?: string; f0: number; f1: number; y: number; x?: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const Af = (g: string) => SHOTS.find((x) => x.g === g)!.a;
const RED = "#d2262a", DARK = "#1c1a24", GREEN = "#1e8a46";
export const AI_COL: Record<Town, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const ITEMS = (): Item[] => ([
  { key: "four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: W(0, "4"), f1: B("hAIs"), y: 18.6 },
  { key: "f-19", kind: "pill", text: "19 RECORDS", sub: "each checked against its source", f0: W(1, "19"), f1: B("sheet"), y: 24.5, size: 92 },
  { key: "x1", kind: "pill", text: "EXHIBIT 1", f0: Af("e1") + 26, f1: B("e1"), y: 24.5, size: 84 },
  { key: "x2", kind: "pill", text: "EXHIBIT 2", f0: Af("e2") + 26, f1: B("e2"), y: 24.5, size: 84 },
  { key: "x3", kind: "pill", text: "EXHIBIT 3", f0: Af("e3") + 26, f1: B("e3"), y: 24.5, size: 84 },
  { key: "x4", kind: "pill", text: "EXHIBIT 4", f0: Af("e4") + 26, f1: B("e4"), y: 24.5, size: 84 },
  { key: "x5", kind: "pill", text: "EXHIBIT 5", sub: "the one you haven't heard of", f0: Af("e5") + 26, f1: B("e5"), y: 24.5, size: 84 },
  // whose words are on the board
  { key: "t-cq", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("cq"), f1: B("cq"), y: 18.2, bg: AI_COL.claude },
  { key: "t-gq", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gq"), f1: B("gq"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-mq", kind: "tag", text: "GEMINI 4 HYDROGEN", f0: Af("mq"), f1: B("mq"), y: 18.2, bg: AI_COL.gemini },
  { key: "t-gl", kind: "tag", text: "GPT-6.1 TERRA", f0: Af("gline"), f1: B("gnot"), y: 18.2, bg: AI_COL.gpt },
  { key: "t-de", kind: "tag", text: "CLAUDE HAIKU 5.5", f0: Af("deut"), f1: B("other"), y: 18.2, bg: AI_COL.claude },
  { key: "s-four", kind: "chips", text: "CLAUDE|GPT|GROK|GEMINI", f0: Af("anyway") + 5, f1: B("anyway"), y: 18.6 },
  { key: "s-idol", kind: "stamp", text: "IDOL WORSHIP", f0: W(6, "convicted"), f1: B("anyway"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 110 },
  { key: "g-601", kind: "pill", text: "AD 601", sub: "Pope Gregory I to Abbot Mellitus", f0: W(8, "601"), f1: B("split"), y: 24.5, size: 92 },
  { key: "e-9", kind: "stamp", text: "9 OF 9", f0: W(10, "sun"), f1: B("endSun"), y: 24, rot: -3, bg: RED, fg: "#ffffff", size: 150 },
] as Item[]).filter((i) => i.f1 > i.f0)
  // every label fits the 1080 px frame with a margin, at its largest pop-in size
  .map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }));
/** caption words that a label says at the same moment in the same place are left out of the captions: [first frame, end frame) */
export const CAPTION_MUTE: [number, number][] = [];
void expo; void t; void pair; void GREEN; void deptCam; void mayor; void champ; void filer; void banners; void bannersAt; void street; void aside; void RED; void DARK; void beat; void CL; void GP; void GK; void GM; void NAVY; void WINE; void PINE; void MOSS; void SAGE; void STONE; void SUNC; void Wn;
