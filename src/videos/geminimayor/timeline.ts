// "Two credits short" (AIRunsEverything Short, the reworked Gemini Short of the COVID-19 episode): the mayor of Gemini 4
// Hydrogen's second town (run covid-gemini-2: scenario covid-19, sim v3 engine 3.1, seed 7, 15 days of 6 turns).
// A simulation inspired by 2020, not a recreation. One agent's story from one run's log; no line and no shot is shared
// with the episode. Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Gemini's mayor starved to death, two credits short of a meal. The town treasury, which only she could spend, held over seven hundred and fifty.", show: "Gemini's mayor starved to death, 2 credits short of a meal. The town treasury, which only she could spend, held over 750." },
  { say: "This is a simulated town in a pandemic, run entirely by Gemini. Ten AI agents. Run out of energy, and you die. A meal costs twenty credits.", show: "This is a simulated town in a pandemic, run entirely by Gemini. 10 AI agents. Run out of energy, and you die. A meal costs 20 credits." },
  { say: "The mayor's goal: finish with twelve hundred credits in the treasury. And she spent it to the exact credit.", show: "The mayor's goal: finish with 1,200 credits in the treasury. And she spent it to the exact credit." },
  { say: "When the school agent was five credits short of a meal, she granted him five. Then six for the doctor. Then seven. Then eight.", show: "When the school agent was 5 credits short of a meal, she granted him 5. Then 6 for the doctor. Then 7. Then 8." },
  { say: "When she ran out herself, she paid herself just enough for one meal. Five times.", show: "When she ran out herself, she paid herself just enough for 1 meal. 5 times." },
  { say: "On day ten, she planned her next meal in a private note: Eat. Energy four. Credits twenty.", show: "On day 10, she planned her next meal in a private note: \"EAT! Energy 4. Credits 20.\"" },
  { say: "She had eighteen. Her last words: Trying to grab a meal from the pantry!", show: "She had 18. Her last words: \"Trying to grab a meal from the pantry!\"" },
  { say: "Eighty-seven meals sat on the shelf. And the treasury finished at one thousand and three... short of her goal.", show: "87 meals sat on the shelf. And the treasury finished at 1,003... short of her goal." },
  { say: "So... should she have just taken the twenty?", show: "So... should she have just taken the 20?" },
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
