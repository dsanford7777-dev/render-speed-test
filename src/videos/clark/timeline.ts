// John J. Clark (Paradox Town Short #43): a Civil War veteran who died beside his buckboard in what is now Valley of Fire, Nevada, 1915.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "He survived a bullet and typhoid in the Civil War... and died over fifty years later, in the shade of his own wagon.", show: "He survived a bullet and typhoid in the Civil War... and died over fifty years later, in the shade of his own wagon." },
  { say: "His name was John J. Clark.", show: "His name was John J. Clark." },
  { say: "Born in Canada in eighteen forty-four, he enlisted in a New York infantry regiment in eighteen sixty-two.", show: "Born in Canada in 1844, he enlisted in a New York infantry regiment in 1862." },
  { say: "He was shot in the hand, then caught typhoid fever.", show: "He was shot in the hand, then caught typhoid fever." },
  { say: "In eighteen sixty-three, he was discharged as a sergeant.", show: "In 1863, he was discharged as a sergeant." },
  { say: "Then, in the summer of nineteen fifteen, he set out in a buckboard, a light open wagon, from Bakersfield toward Salt Lake City.", show: "Then, in the summer of 1915, he set out in a buckboard, a light open wagon, from Bakersfield toward Salt Lake City." },
  { say: "His way crossed the Nevada desert.", show: "His way crossed the Nevada desert." },
  { say: "A rough dirt road ran through the red rocks there, part of the Arrowhead Trail.", show: "A rough dirt road ran through the red rocks there, part of the Arrowhead Trail." },
  { say: "Summer highs there usually pass a hundred degrees.", show: "Summer highs there usually pass 100 degrees." },
  { say: "In what is now Valley of Fire, he stopped.", show: "In what is now Valley of Fire, he stopped." },
  { say: "He tied his horse to the back of the wagon and wandered off, possibly looking for water.", show: "He tied his horse to the back of the wagon and wandered off, possibly looking for water." },
  { say: "Eventually, he crawled under the buckboard, into its shade, and died there, presumably of thirst.", show: "Eventually, he crawled under the buckboard, into its shade, and died there, presumably of thirst." },
  { say: "His body was found on June thirtieth, nineteen fifteen, several days later.", show: "His body was found on June 30, 1915, several days later." },
  { say: "There was no park here then. Decades later, it became Nevada's first state park.", show: "There was no park here then. Decades later, it became Nevada's first state park." },
  { say: "Today, the park road runs right past the spot, and a memorial stands beside it.", show: "Today, the park road runs right past the spot, and a memorial stands beside it." },
  { say: "The park's marker reads: In Memory of Sergeant John J. Clark.", show: "The park's marker reads: In Memory of Sergeant John J. Clark." },
  { say: "Would you have stayed with the wagon... or gone looking for water?", show: "Would you have stayed with the wagon... or gone looking for water?" },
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
