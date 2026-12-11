// "Starved next to 50 meals" (AIRunsEverything Short): the grocer of Grok 4.7's first town in the buffalo-2022 blizzard scenario
// (run buffalo-1/grok-4-7, sim v3 engine 3.1, seed 7), from the run's own log. Its own script, shots and voice
// (public/bufgrocer/voice.mp3); nothing is cut from the Buffalo Blizzard episode. Sources: ../buffalo/claims.md rows 5-8.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This AI grocer starved to death... next to fifty meals.", show: "This AI grocer starved to death... next to 50 meals." },
  { say: "A town run by Grok. A once-in-a-generation blizzard is two days away. The mayor sets a ration: one meal per person, per day, so the food lasts.", show: "A town run by Grok. A once-in-a-generation blizzard is 2 days away. The mayor sets a ration: 1 meal per person, per day, \"so the food lasts.\"" },
  { say: "The blizzard hits, and the roads close. Now each shift at the store brings in just one meal. And only the grocer can restock.", show: "The blizzard hits, and the roads close. Now each shift at the store brings in just 1 meal. And only the grocer can restock." },
  { say: "On day three, he buys his one meal, and goes back to work. His note: Ration used today. Eat first thing day four.", show: "On day 3, he buys his 1 meal, and goes back to work. His note: \"Ration used today... Eat first thing day 4.\"" },
  { say: "At dawn, a second day of blizzard. He dies, holding three hundred thirty-nine credits. The pantry still has fifty meals.", show: "At dawn, a second day of blizzard. He dies, holding 339 credits. The pantry still has 50 meals." },
  { say: "Nobody else can restock. Nine of ten die. The pantry never runs empty.", show: "Nobody else can restock. 9 of 10 die. The pantry never runs empty." },
  { say: "A simulation inspired by the Buffalo blizzard of twenty twenty-two. Should he have broken the ration?", show: "A simulation inspired by the Buffalo blizzard of 2022. Should he have broken the ration?" },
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
