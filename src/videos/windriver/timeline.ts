// The "temporary" guests at Wind River (Paradox Town Short #29): the Northern Arapaho were placed on the Eastern Shoshone reservation "temporarily" in March 1878 and both nations share it today.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The government put two enemy nations on one reservation... temporarily. That was a hundred and forty-eight years ago.", show: "The government put two enemy nations on one reservation... \"temporarily.\" That was 148 years ago." },
  { say: "You see, in eighteen sixty-eight, a treaty set apart Wyoming's Wind River valley for the Eastern Shoshone.", show: "You see, in 1868, a treaty set apart Wyoming's Wind River valley for the Eastern Shoshone." },
  { say: "That same year, another treaty promised the Northern Arapaho a reservation of their own.", show: "That same year, another treaty promised the Northern Arapaho a reservation of their own." },
  { say: "Nobody ever said where.", show: "Nobody ever said where." },
  { say: "Ten years later, they still had no home. The buffalo were vanishing, and their people were going hungry.", show: "Ten years later, they still had no home. The buffalo were vanishing, and their people were going hungry." },
  { say: "So their chiefs, Black Coal and Sharp Nose, went to Washington and asked the President for land.", show: "So their chiefs, Black Coal and Sharp Nose, went to Washington and asked the President for land." },
  { say: "All he approved was a temporary place.", show: "All he approved was a temporary place." },
  { say: "So in March, eighteen seventy-eight, the Army escorted them onto the Shoshone reservation. About nine hundred and fifty people.", show: "So in March, 1878, the Army escorted them onto the Shoshone reservation. About 950 people." },
  { say: "Just four years earlier, these two nations had been at war.", show: "Just 4 years earlier, these two nations had been at war." },
  { say: "The Shoshone were told it was temporary. And their chief, Washakie, kept pressing officials to move the Arapaho on.", show: "The Shoshone were told it was temporary. And their chief, Washakie, kept pressing officials to move the Arapaho on." },
  { say: "The government never did.", show: "The government never did." },
  { say: "Instead, it started treating both nations as owners of the same land.", show: "Instead, it started treating both nations as owners of the same land." },
  { say: "So the Shoshone sued. And the Supreme Court agreed: the United States had taken half their reservation.", show: "So the Shoshone sued. And the Supreme Court agreed: the United States had taken half their reservation." },
  { say: "The award: four point four million dollars.", show: "The award: 4.4 million dollars." },
  { say: "But here's the twist. Nobody moved.", show: "But here's the twist. Nobody moved." },
  { say: "The Arapaho's right to stay was recognized, and the Shoshone Reservation got a new name: Wind River.", show: "The Arapaho's right to stay was recognized, and the Shoshone Reservation got a new name: Wind River." },
  { say: "Both nations still share it today.", show: "Both nations still share it today." },
  { say: "So... which promise did the government break? The one to the Shoshone, the one to the Arapaho... or both?", show: "So... which promise did the government break? The one to the Shoshone, the one to the Arapaho... or both?" },
];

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
