// "Three AIs, one score" (AIRunsEverything Short): the first game of the 2026-27 playoff, Indiana at BYU, in the twelve
// answers of run cfp-picks-1. Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each picked the winner and
// score of all 11 playoff games from the same season file, three tries each; the first try is the official pick.
// Every line below comes from their saved answers (experiments/runs/cfp-picks-1/<model>/try-N.json), from the season file
// they were given (experiments/cfp/season-2026/data-pack.md) or from the real bracket (experiments/cfp/picks-2026.json);
// the sources, line by line, are in claims.md next to this file. Every score is an AI's pick, not a result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs picked the first game of the College Football Playoff. Indiana at BYU. Three of them wrote down the exact same score. Twenty-seven, twenty-four. But not the same winner.", show: "4 AIs picked the first game of the College Football Playoff. Indiana at BYU. 3 of them wrote down the exact same score. 27-24. But not the same winner." },
  { say: "GPT: BYU, twenty-seven, twenty-four. Grok: BYU, twenty-seven, twenty-four. Claude: Indiana, twenty-seven, twenty-four. And Gemini: BYU, by four.", show: "GPT: BYU, 27-24. Grok: BYU, 27-24. Claude: Indiana, 27-24. And Gemini: BYU, by 4." },
  { say: "We asked each AI three times. Twelve answers. That score came up eight times.", show: "We asked each AI 3 times. 12 answers. That score came up 8 times." },
  { say: "In the official picks, none of them was sure. Not one put more than sixty out of a hundred on this game. Claude and Grok both called it their toughest pick.", show: "In the official picks, none of them was sure. Not 1 put more than 60 out of 100 on this game. Claude and Grok both called it their toughest pick." },
  { say: "The case for BYU: it didn't lose a home game all season. That includes twenty-eight, twenty-four over Notre Dame. Notre Dame's only loss.", show: "The case for BYU: it didn't lose a home game all season. That includes 28-24 over Notre Dame. Notre Dame's only loss." },
  { say: "The case for Indiana: it's the Big Ten champion, and it outscored its opponents by two hundred twenty-eight points. BYU, by one fifty-six. Claude picked Indiana all three times.", show: "The case for Indiana: it's the Big Ten champion, and it outscored its opponents by 228 points. BYU, by 156. Claude picked Indiana all 3 times." },
  { say: "Kickoff is Friday, December eighteenth, in Provo. So who's right? Three AIs... or Claude?", show: "Kickoff is Friday, December 18, in Provo. So who's right? 3 AIs... or Claude?" },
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
