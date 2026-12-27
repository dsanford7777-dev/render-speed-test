// Washington Monument: why it changes color a third of the way up (stalled stump, cattle yard, mismatched marble, aluminum tip).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The Washington Monument changes color about a third of the way up.", show: "The Washington Monument changes color about a third of the way up." },
  { say: "One marble below, another above, and a brownish stripe of a third in between.", show: "One marble below, another above, and a brownish stripe of a third in between." },
  { say: "That stripe marks where it stood, unfinished, for more than twenty years.", show: "That stripe marks where it stood, unfinished, for more than twenty years." },
  { say: "During the Civil War, cattle were penned and slaughtered at its foot.", show: "During the Civil War, cattle were penned and slaughtered at its foot." },
  { say: "A newspaper called it the Beef Depot Monument.", show: "A newspaper called it the Beef Depot Monument." },
  { say: "A novel co-written by Mark Twain called it a factory chimney with the top broken off.", show: "A novel co-written by Mark Twain called it a factory chimney with the top broken off." },
  { say: "You see, private donors were paying for it, and in eighteen fifty-four, the money ran out.", show: "You see, private donors were paying for it, and in 1854, the money ran out." },
  { say: "That year, men said to be Know-Nothings, a secret anti-Catholic party, stole a marble block sent by the Pope, and reportedly dumped it in the Potomac.", show: "That year, men said to be Know-Nothings, a secret anti-Catholic party, stole a marble block sent by the Pope, and reportedly dumped it in the Potomac." },
  { say: "Men aligned with that party won control of the society running it, and donors walked away.", show: "Men aligned with that party won control of the society running it, and donors walked away." },
  { say: "In eighteen seventy-six, Congress took over, and Army engineer Thomas Casey shored up the foundation.", show: "In 1876, Congress took over, and Army engineer Thomas Casey shored up the foundation." },
  { say: "The old quarry's stone was gone, so he tried Massachusetts marble.", show: "The old quarry's stone was gone, so he tried Massachusetts marble." },
  { say: "It came late and off-color, so he switched to a quarry near Baltimore.", show: "It came late and off-color, so he switched to a quarry near Baltimore." },
  { say: "The stones never matched.", show: "The stones never matched." },
  { say: "And the very tip? A small pyramid of aluminum, then considered a precious metal.", show: "And the very tip? A small pyramid of aluminum, then considered a precious metal." },
  { say: "It was the biggest aluminum casting yet, and its maker showed it off at Tiffany's first.", show: "It was the biggest aluminum casting yet, and its maker showed it off at Tiffany's first." },
  { say: "Less than two years later, a young chemist found how to make aluminum cheap.", show: "Less than two years later, a young chemist found how to make aluminum cheap." },
  { say: "So the monument's crown jewel is soda-can metal.", show: "So the monument's crown jewel is soda-can metal." },
  { say: "Would you have torn it down and started over?", show: "Would you have torn it down and started over?" },
];
// Word count (say): 236 (no phonetic respellings)

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs on 100 frames past it into the loop shot, where the subscribe card plays */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 100;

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
