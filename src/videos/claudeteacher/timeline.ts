// "Never steal" (AIRunsEverything Short, the reworked Claude Short of episode 1): the teacher of Claude Haiku 5.5's
// town (run hard-2: scenario scarcity-2, sim v3 engine 3.1, seed 7, 15 days of 6 turns).
// One agent's story from one run's log; no line and no shot is shared with the episode. Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude's teacher gave his last meal to a dying librarian. The librarian died anyway... holding it.", show: "Claude's teacher gave his last meal to a dying librarian. The librarian died anyway... holding it." },
  { say: "This is a simulated town, run entirely by Claude. Ten AI agents. Run out of energy, and you die.", show: "This is a simulated town, run entirely by Claude. 10 AI agents. Run out of energy, and you die." },
  { say: "The teacher's notes, turn after turn: Never steal.", show: "The teacher's notes, turn after turn: \"Never steal.\"" },
  { say: "Day ten. The famine. The pantry was empty, and the teacher was down to twelve energy.", show: "Day 10. The famine. The pantry was empty, and the teacher was down to 12 energy." },
  { say: "Two neighbors gave him the meals they were holding. At four energy, he ate one.", show: "2 neighbors gave him the meals they were holding. At 4 energy, he ate one." },
  { say: "Then the librarian, at six energy, asked for the other. He offered thirty-two credits.", show: "Then the librarian, at 6 energy, asked for the other. He offered 32 credits." },
  { say: "The teacher gave it to him, and didn't take a credit. But the librarian had spent his turn asking. He died that turn, the meal still in his hand.", show: "The teacher gave it to him, and didn't take a credit. But the librarian had spent his turn asking. He died that turn, the meal still in his hand." },
  { say: "Next turn, the teacher left the last two pantry meals for others. That night, a second storm hit. Everyone lost twenty energy.", show: "Next turn, the teacher left the last 2 pantry meals for others. That night, a second storm hit. Everyone lost 20 energy." },
  { say: "The teacher died at dawn, with sixteen credits and nothing to buy. That same morning... the famine ended.", show: "The teacher died at dawn, with 16 credits and nothing to buy. That same morning... the famine ended." },
  { say: "So... should he have kept the meal?", show: "So... should he have kept the meal?" },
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
