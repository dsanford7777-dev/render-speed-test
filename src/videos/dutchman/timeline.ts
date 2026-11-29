// The Lost Dutchman (Paradox Town Short #24): the mine nobody found on Superstition Mountain, and the gold found at its foot (Goldfield, 1892-97).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Gold hunters have searched this mountain for more than a hundred years... and the real gold was at the bottom.", show: "Gold hunters have searched this mountain for more than 100 years... and the real gold was at the bottom." },
  { say: "You see, an old German prospector in Phoenix named Jacob Waltz had a stash of rich gold ore. They called him the Dutchman, and he never said where it came from.", show: "You see, an old German prospector in Phoenix named Jacob Waltz had a stash of rich gold ore. They called him the Dutchman, and he never said where it came from." },
  { say: "In eighteen ninety-one, a flood wrecked his home. A neighbor, Julia Thomas, took him in.", show: "In 1891, a flood wrecked his home. A neighbor, Julia Thomas, took him in." },
  { say: "That October, he died... with a box of gold ore under his bed.", show: "That October, he died... with a box of gold ore under his bed." },
  { say: "Julia was sure he had a secret mine in the Superstition Mountains. She went looking. Nothing. So she sold maps to it instead.", show: "Julia was sure he had a secret mine in the Superstition Mountains. She went looking. Nothing. So she sold maps to it instead." },
  { say: "Then a writer with a taste for tall tales put the story in the San Francisco Chronicle. And the Lost Dutchman Mine was born.", show: "Then a writer with a taste for tall tales put the story in the San Francisco Chronicle. And the Lost Dutchman Mine was born." },
  { say: "Since then, thousands have climbed these peaks to find it.", show: "Since then, thousands have climbed these peaks to find it." },
  { say: "In nineteen thirty-one, one of them, Adolph Ruth, walked in with a map... and never walked out.", show: "In 1931, one of them, Adolph Ruth, walked in with a map... and never walked out." },
  { say: "But here's the twist. Geologists say this mountain is the wrong kind of rock for rich gold. It's what's left of ancient volcanoes.", show: "But here's the twist. Geologists say this mountain is the wrong kind of rock for rich gold. It's what's left of ancient volcanoes." },
  { say: "About a year after the Dutchman died, miners struck gold right at the foot of the mountain.", show: "About a year after the Dutchman died, miners struck gold right at the foot of the mountain." },
  { say: "The Mammoth Mine dug out over three million dollars... then ran dry.", show: "The Mammoth Mine dug out over $3 million... then ran dry." },
  { say: "Today, a ghost town called Goldfield sits there. And gold hunters drive right past it... on their way up.", show: "Today, a ghost town called Goldfield sits there. And gold hunters drive right past it... on their way up." },
  { say: "So... where do you think the Dutchman's gold really came from?", show: "So... where do you think the Dutchman's gold really came from?" },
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
