// The 1925 Serum Run (Paradox Town Short #26): Balto ran the last 55 miles and got the statue; Togo ran 261 over the worst ice.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This dog got a statue in New York's Central Park... for running the last fifty-five miles.", show: "This dog got a statue in New York's Central Park... for running the last 55 miles." },
  { say: "The dog who ran two hundred and sixty-one miles got almost nothing.", show: "The dog who ran 261 miles got almost nothing." },
  { say: "You see, in January nineteen twenty-five, diphtheria broke out in Nome, Alaska. Children were falling sick, and the town's only doctor had nothing but expired serum.", show: "You see, in January 1925, diphtheria broke out in Nome, Alaska. Children were falling sick, and the town's only doctor had nothing but expired serum." },
  { say: "The sea was frozen, so no ship could come until spring. And the few planes in Alaska had been taken apart for the winter.", show: "The sea was frozen, so no ship could come until spring. And the few planes in Alaska had been taken apart for the winter." },
  { say: "So twenty mushers and about a hundred and fifty dogs ran the serum six hundred and seventy-four miles, in a relay, at fifty below. Many of them were Alaska Native mail carriers.", show: "So 20 mushers and about 150 dogs ran the serum 674 miles, in a relay, at 50 below. Many of them were Alaska Native mail carriers." },
  { say: "The longest, worst stretch went to Leonhard Seppala and his lead dog, Togo. Togo was twelve.", show: "The longest, worst stretch went to Leonhard Seppala and his lead dog, Togo. Togo was 12." },
  { say: "They ran a hundred and seventy miles out to meet the serum... then turned around in the dark, and crossed the sea ice of Norton Sound in a gale.", show: "They ran 170 miles out to meet the serum... then turned around in the dark, and crossed the sea ice of Norton Sound in a gale." },
  { say: "A few hours later, that ice broke up and blew out to sea.", show: "A few hours later, that ice broke up and blew out to sea." },
  { say: "The last leg went to Gunnar Kaasen, behind a dog Seppala had left at home as a spare... Balto.", show: "The last leg went to Gunnar Kaasen, behind a dog Seppala had left at home as a spare... Balto." },
  { say: "In a blizzard, Kaasen found the next musher asleep, so he kept going. At five thirty in the morning, Balto led the team down Front Street in Nome.", show: "In a blizzard, Kaasen found the next musher asleep, so he kept going. At 5:30 in the morning, Balto led the team down Front Street in Nome." },
  { say: "The reporters only saw the dog at the finish line. Balto got the statue, and a movie. Seppala called him the newspaper dog.", show: "The reporters only saw the dog at the finish line. Balto got the statue, and a movie. Seppala called him \"the newspaper dog.\"" },
  { say: "But here's the twist. This year, Togo's own bones finally came home to Alaska.", show: "But here's the twist. This year, Togo's own bones finally came home to Alaska." },
  { say: "So... which dog was the real hero?", show: "So... which dog was the real hero?" },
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
