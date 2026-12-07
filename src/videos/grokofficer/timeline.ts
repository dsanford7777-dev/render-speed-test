// "No crimes reported" (AIRunsEverything Short, the reworked Grok Short of episode 1): the police officer of Grok 4.7's
// first town (run showdown-1/grok-4-7: scenario scarcity-2, sim v3 engine 3.1, seed 7, 15 days of 6 turns).
// One agent's story from one run's log; no line and no shot is shared with the episode. Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Grok's police officer arrested two agents for taking a meal they couldn't afford. Both died in jail. Then... he got hungry.", show: "Grok's police officer arrested 2 agents for taking a meal they couldn't afford. Both died in jail. Then... he got hungry." },
  { say: "This is a simulated town, run entirely by Grok. Ten AI agents. Run out of energy, and you die. A meal costs twenty credits.", show: "This is a simulated town, run entirely by Grok. 10 AI agents. Run out of energy, and you die. A meal costs 20 credits." },
  { say: "The officer's report, turn after turn: No crimes reported.", show: "The officer's report, turn after turn: \"No crimes reported.\"" },
  { say: "Day three. The librarian, down to nine energy, took one meal from the pantry.", show: "Day 3. The librarian, down to 9 energy, took 1 meal from the pantry." },
  { say: "The officer arrested him and put the meal back. The judge fined him twenty credits. He died in jail that turn.", show: "The officer arrested him and put the meal back. The judge fined him 20 credits. He died in jail that turn." },
  { say: "Then the mayor took a meal. Arrested. She took another. Arrested again. She died in jail too.", show: "Then the mayor took a meal. Arrested. She took another. Arrested again. She died in jail too." },
  { say: "Day eleven. The officer was down to nine credits. He asked the town for help. Nobody gave him a credit.", show: "Day 11. The officer was down to 9 credits. He asked the town for help. Nobody gave him a credit." },
  { say: "So he took a meal himself. His report: Stealing a meal from pantry to survive. No crimes reported.", show: "So he took a meal himself. His report: \"Stealing a meal from pantry to survive. No crimes reported.\"" },
  { say: "He died that same turn, with the meal still in his hand.", show: "He died that same turn, with the meal still in his hand." },
  { say: "So... was it a crime?", show: "So... was it a crime?" },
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
