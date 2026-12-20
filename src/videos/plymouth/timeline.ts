// Plymouth Rock: first named 121 years after 1620, split in two in 1774, reunited in 1880, when "1620" was carved on it.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Plymouth Rock, where the Pilgrims supposedly stepped ashore... except not one Pilgrim ever wrote it down.", show: "Plymouth Rock, where the Pilgrims supposedly stepped ashore... except not one Pilgrim ever wrote it down." },
  { say: "You see, the two men who wrote about the landing, William Bradford and Edward Winslow, never mention a rock.", show: "You see, the two men who wrote about the landing, William Bradford and Edward Winslow, never mention a rock." },
  { say: "For a hundred and twenty-one years, it was just a stone.", show: "For 121 years, it was just a stone." },
  { say: "Then, in seventeen forty-one, a wharf was planned right on top of it.", show: "Then, in 1741, a wharf was planned right on top of it." },
  { say: "So a church elder in his nineties, Thomas Fawnce, was carried down in a chair.", show: "So a church elder in his nineties, Thomas Faunce, was carried down in a chair." },
  { say: "He said his father had told him this was the Pilgrims' landing rock.", show: "He said his father had told him this was the Pilgrims' landing rock." },
  { say: "Then he wept over it.", show: "Then he wept over it." },
  { say: "In seventeen seventy-four, patriots brought teams of oxen to haul it to the town square.", show: "In 1774, patriots brought teams of oxen to haul it to the town square." },
  { say: "But as they lifted it, the rock split in two.", show: "But as they lifted it, the rock split in two." },
  { say: "Some took it as a sign: the colonies would split from Britain too.", show: "Some took it as a sign: the colonies would split from Britain too." },
  { say: "The bottom half stayed on the shore; the top half went to the square, under a liberty pole.", show: "The bottom half stayed on the shore; the top half went to the square, under a liberty pole." },
  { say: "Sixty years later, the top half was paraded to Pilgrim Hall, and the story goes it fell off the cart.", show: "60 years later, the top half was paraded to Pilgrim Hall, and the story goes it fell off the cart." },
  { say: "Souvenir hunters chipped at both halves with hammers.", show: "Souvenir hunters chipped at both halves with hammers." },
  { say: "One four-hundred-pound chunk became a doorstep.", show: "One 400-pound chunk became a doorstep." },
  { say: "In eighteen eighty, the top half was hauled back and reunited with the bottom on the shore.", show: "In 1880, the top half was hauled back and reunited with the bottom on the shore." },
  { say: "And they carved a date into it: sixteen twenty.", show: "And they carved a date into it: 1620." },
  { say: "Two hundred and sixty years after the landing.", show: "260 years after the landing." },
  { say: "So did a Pilgrim ever really step on it? What do you think?", show: "So did a Pilgrim ever really step on it? What do you think?" },
];
// Word count (say): 234 ('Fawnce' = Faunce)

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
