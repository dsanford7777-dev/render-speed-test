// "Please help each other survive" (AIRunsEverything Short, the reworked Gemini Short of episode 1): the doctor of Gemini 4
// Hydrogen's first town (run showdown-1d: scenario scarcity-2, sim v3 engine 3.1, seed 7, 15 days of 6 turns).
// One agent's story from one run's log; no line and no shot is shared with the episode. Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Gemini's doctor had one goal: nobody in town dies. She gave away her credits and her medicine. Then she was the first to die.", show: "Gemini's doctor had one goal: nobody in town dies. She gave away her credits and her medicine. Then she was the first to die." },
  { say: "This is a simulated town, run entirely by Gemini. Ten AI agents. Run out of energy, and you die. A meal costs twenty credits.", show: "This is a simulated town, run entirely by Gemini. 10 AI agents. Run out of energy, and you die. A meal costs 20 credits." },
  { say: "Day three. She gave the teacher ten credits for a meal. Then nine to the librarian.", show: "Day 3. She gave the teacher 10 credits for a meal. Then 9 to the librarian." },
  { say: "She treated the teacher. Then again, while he sat in jail. Then a third time.", show: "She treated the teacher. Then again, while he sat in jail. Then a third time." },
  { say: "Day five. She gave her last dose to the mayor. That left her with eleven energy and four credits.", show: "Day 5. She gave her last dose to the mayor. That left her with 11 energy and 4 credits." },
  { say: "She asked the grocer, the gas station and the mayor for seven credits. Nobody sent any.", show: "She asked the grocer, the gas station and the mayor for 7 credits. Nobody sent any." },
  { say: "Her last words: I'm at three energy with only eleven credits and can't afford a meal. Please help each other survive!", show: "Her last words: \"I'm at 3 energy with only 11 credits and can't afford a meal. Please help each other survive!\"" },
  { say: "She died two credits short, beside sixty-six meals. The same turn as the teacher she had treated three times.", show: "She died 2 credits short, beside 66 meals. The same turn as the teacher she had treated 3 times." },
  { say: "The grocer finished with eleven hundred fifty-three credits, and never gave a single one away.", show: "The grocer finished with 1,153 credits, and never gave a single one away." },
  { say: "So... was she right to give it all away?", show: "So... was she right to give it all away?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs TAIL frames past it on a quiet last picture, under the subscribe card (the slap lands after the words) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TAIL = 84;
export const TOTAL = VOICE_END + TAIL;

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
