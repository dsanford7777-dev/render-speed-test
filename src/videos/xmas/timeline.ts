// "Is Christmas idol worship? We asked four AIs to make the case" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra,
// Grok 4.7 and Gemini 4 Hydrogen were each given the same evidence sheet (experiments/cfp/christmas-2026/data-pack.md:
// 19 records, every quoted passage checked word for word against its source) and asked, for five exhibits (25 December,
// the tree, the wreath, mistletoe, bowing to the sun), whether the custom came from pagan worship and whether, by the
// Bible's own standard, it is idol worship; then the same for Pope Gregory's plan and for Christmas as a whole
// (experiments/cfp/prompt-christmas.md). Nobody was given a side. Three tries each: run christmas-1, 9 of 12 valid.
// The video shows each AI's first valid answer (Claude's second: its first and third listed six exhibits); the other
// tries are only counted ("9 valid answers"). There is no host verdict: the ending is the AIs' verdicts.
// Every line below comes from the saved answers or from the evidence sheet; the sources, line by line, are in claims.md.
// Names the voice could trip on (Tertullian, Pliny, Wichern, Mellitus, Strasbourg, Dannhauer) are shown, never spoken.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Is Christmas idol worship? We gave four AIs the Bible passages and the historical records. Nobody was given a side. All four reached the same verdict. And all four found one thing guilty.", show: "Is Christmas idol worship? We gave 4 AIs the Bible passages and the historical records. Nobody was given a side. All 4 reached the same verdict. And all 4 found one thing guilty." },
  { say: "Every AI got the same evidence sheet. Nineteen records, each checked against its source. Five exhibits. Two questions for each. Did it come from pagan worship? And by the Bible's own standard, is it idol worship?", show: "Every AI got the same evidence sheet. 19 records, each checked against its source. 5 exhibits. 2 questions for each. Did it come from pagan worship? And by the Bible's own standard, is it idol worship?" },
  { say: "Exhibit one: December twenty-fifth. A Roman calendar from the year three fifty-four marks that day: birthday of the Unconquered. The same book holds the earliest surviving record of Christ's birth on that day. Who borrowed from who? All four AIs: can't tell. But all four: not idol worship. Claude: a date is not an image or an object of homage.", show: "Exhibit 1: December 25th. A Roman calendar from the year 354 marks that day: birthday of the Unconquered. The same book holds the earliest surviving record of Christ's birth on that day. Who borrowed from who? All 4 AIs: can't tell. But all 4: not idol worship. Claude: a date is not an image or an object of homage." },
  { say: "Exhibit two: the tree. Jeremiah ten. One cuts a tree out of the forest. They deck it with silver and with gold. All four AIs called that the strongest objection. But the first record of a Christmas tree is from sixteen oh five. All four: not idol worship. GPT said Jeremiah's tree is made into an idol, not a household decoration.", show: "Exhibit 2: the tree. Jeremiah 10. One cuts a tree out of the forest. They deck it with silver and with gold. All 4 AIs called that the strongest objection. But the first record of a Christmas tree is from 1605. All 4: not idol worship. GPT said Jeremiah's tree is made into an idol, not a household decoration." },
  { say: "Exhibit three: the wreath. Around the year two hundred, a Christian writer called laurel wreaths on the door an honor to idols. But the first Advent wreath? A Lutheran pastor made it in eighteen thirty-nine, to count the days to Christmas. All four: not idol worship.", show: "Exhibit 3: the wreath. Around the year 200, a Christian writer called laurel wreaths on the door an honor to idols. But the first Advent wreath? A Lutheran pastor made it in 1839, to count the days to Christmas. All 4: not idol worship." },
  { say: "Exhibit four: mistletoe. A Roman writer says the Druids held nothing more sacred. The first record of kissing under it? Seventeen eighty-four. About seventeen hundred years later. All four: not idol worship. Gemini: festive kissing is not worship.", show: "Exhibit 4: mistletoe. A Roman writer says the Druids held nothing more sacred. The first record of kissing under it? 1784. About 1,700 years later. All 4: not idol worship. Gemini: festive kissing is not worship." },
  { say: "Exhibit five is the one you haven't heard of. Rome, the four hundreds. Pope Leo the First says Christians climb the steps of Saint Peter's, turn around, and bow to the rising sun. All four AIs: pagan in origin, and idol worship. Leo admits some may have meant to worship the Creator. The AIs convicted it anyway.", show: "Exhibit 5 is the one you haven't heard of. Rome, the 400s. Pope Leo the First says Christians climb the steps of Saint Peter's, turn around, and bow to the rising sun. All 4 AIs: pagan in origin, and idol worship. Leo admits some may have meant to worship the Creator. The AIs convicted it anyway." },
  { say: "So where's the line? GPT: a custom becomes idol worship when it gives divine honor to an idol or joins in its worship. Not merely because it resembles, or once accompanied, pagan practice.", show: "So where's the line? GPT: a custom becomes idol worship when it gives divine honor to an idol or joins in its worship. Not merely because it resembles, or once accompanied, pagan practice." },
  { say: "They split once. The year six oh one. Pope Gregory sends word to his missionaries in England: don't destroy the pagan temples. Destroy the idols, and turn the temples into churches. GPT, Grok and Gemini: not idol worship. Claude: idol worship. It brought in a passage that wasn't on our sheet. Deuteronomy twelve: destroy the places where the nations served their gods.", show: "They split once. The year 601. Pope Gregory sends word to his missionaries in England: don't destroy the pagan temples. Destroy the idols, and turn the temples into churches. GPT, Grok and Gemini: not idol worship. Claude: idol worship. It brought in a passage that wasn't on our sheet. Deuteronomy 12: destroy the places where the nations served their gods." },
  { say: "One catch. Two of Claude's three answers broke our format, so you're seeing the one that didn't. And those other two? They cleared Gregory.", show: "One catch. 2 of Claude's 3 answers broke our format, so you're seeing the one that didn't. And those other 2? They cleared Gregory." },
  { say: "So. Four AIs. Nobody given a side. Nine valid answers. Is Christmas idol worship? All nine said no. And all nine said bowing to the sun is. Do you buy it? Where would you draw the line?", show: "So. 4 AIs. Nobody given a side. 9 valid answers. Is Christmas idol worship? All 9 said no. And all 9 said bowing to the sun is. Do you buy it? Where would you draw the line?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = null;
// __END_WORDS__
export const words = (): Word[] => {
  if (WORDS) return WORDS;
  const out: Word[] = [];
  SEGMENTS.forEach((sg, i) => {
    const [a, b] = SEG_TIMES[i], ws = sg.show.split(/\s+/).filter(Boolean);
    const wt = ws.map((w) => 1.2 + w.replace(/[^\w]/g, "").length * (/^\d/.test(w) ? 0.9 : 0.35) + (/[.,?!:]$/.test(w) ? 0.8 : 0));
    const sum = wt.reduce((x, y) => x + y, 0);
    let t = a;
    ws.forEach((w, k) => { const d = ((b - a) * wt[k]) / sum; out.push({ w, s: t, e: t + d, seg: i }); t += d; });
  });
  return out;
};
/** frame of a word's onset inside a segment (first match of `w`, case-insensitive), for cuts and reaction timing */
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
export const wordAt = (seg: number, w: string, fallbackU = 0.5) => {
  const ws = words().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
