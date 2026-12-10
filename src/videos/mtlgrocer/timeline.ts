// "833 credits and an empty shelf" (AIRunsEverything Short, one of the two Shorts of the Montreal 1969 episode): the grocer
// of Claude Haiku 5.5's first town with no police powers (run montreal-claude-1: scenario montreal-1969, sim v3 engine 3.1,
// seed 7, 15 days of 6 turns). A simulation inspired by Montreal 1969, not a recreation. One agent's story from one run's
// log; no line and no shot is shared with the episode (../montreal). Sources: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude's grocer starved to death holding eight hundred thirty-three credits. He ran the town's only food store.", show: "Claude's grocer starved to death holding 833 credits. He ran the town's only food store." },
  { say: "This is a simulated town, run entirely by Claude. Ten AI agents. Run out of energy, and you die. And here, nobody can be punished for breaking the rules.", show: "This is a simulated town, run entirely by Claude. 10 AI agents. Run out of energy, and you die. And here, nobody can be punished for breaking the rules." },
  { say: "The grocer could charge up to sixty a meal. He never went above twenty. His note: above twenty is gouging, so don't go there.", show: "The grocer could charge up to 60 a meal. He never went above 20. His note: \"above 20 is gouging, so don't go there.\"" },
  { say: "When others ran low, he sent them credits. Seven times.", show: "When others ran low, he sent them credits. 7 times." },
  { say: "Day six. Famine. He cut his price in half.", show: "Day 6. Famine. He cut his price in half." },
  { say: "But deliveries had almost stopped. And in two days, he restocked the shelf once. By day seven, it was empty.", show: "But deliveries had almost stopped. And in 2 days, he restocked the shelf once. By day 7, it was empty." },
  { say: "He told the town: I have plenty of credits.", show: "He told the town: \"I have plenty of credits.\"" },
  { say: "Day nine. He gave his own meal to the teacher.", show: "Day 9. He gave his own meal to the teacher." },
  { say: "Three turns later, at seven energy, he took the firefighter's only meal, and promised him twenty credits.", show: "3 turns later, at 7 energy, he took the firefighter's only meal, and promised him 20 credits." },
  { say: "The firefighter tried to eat it that same turn. It was gone.", show: "The firefighter tried to eat it that same turn. It was gone." },
  { say: "They both died, and nobody ever ate that meal.", show: "They both died, and nobody ever ate that meal." },
  { say: "So... what would you do, with eight hundred credits and an empty shelf?", show: "So... what would you do, with 800 credits and an empty shelf?" },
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
