// "Damn the torpedoes" (Paradox Town Short #25): Mobile Bay, Aug 5, 1864. Farragut took the Hartford across the minefield; the famous words first appear in print in 1878.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Damn the torpedoes! It's one of the most famous orders in Navy history... and the admiral may never have said it.", show: "Damn the torpedoes! It's one of the most famous orders in Navy history... and the admiral may never have said it." },
  { say: "You see, in eighteen sixty-four, Admiral David Farragut had to force eighteen ships into Mobile Bay, Alabama... right under the guns of Fort Morgan.", show: "You see, in 1864, Admiral David Farragut had to force 18 ships into Mobile Bay, Alabama... right under the guns of Fort Morgan." },
  { say: "And the channel was full of torpedoes. That's what they called mines.", show: "And the channel was full of torpedoes. That's what they called mines." },
  { say: "His lead ironclad, the Tecumseh, hit one... and sank in about half a minute.", show: "His lead ironclad, the Tecumseh, hit one... and sank in about half a minute." },
  { say: "The ship in front stopped dead. And the whole fleet piled up under the fort's guns.", show: "The ship in front stopped dead. And the whole fleet piled up under the fort's guns." },
  { say: "Farragut was sixty-three, tied high in the rigging of his flagship so he could see over the smoke.", show: "Farragut was 63, tied high in the rigging of his flagship so he could see over the smoke." },
  { say: "He swung the Hartford out of line... and steamed straight into the minefield.", show: "He swung the Hartford out of line... and steamed straight into the minefield." },
  { say: "Sailors said they heard torpedoes knocking along the hull... and the triggers snapping. Not one went off. Salt water had most likely ruined them.", show: "Sailors said they heard torpedoes knocking along the hull... and the triggers snapping. Not one went off. Salt water had most likely ruined them." },
  { say: "By ten that morning, he had won the bay.", show: "By 10 that morning, he had won the bay." },
  { say: "But here's the twist. Two weeks later, a newspaper printed what he shouted. Give her one bell! Two bells! Eight bells! That's engine room talk for go faster. No damn. No torpedoes.", show: "But here's the twist. Two weeks later, a newspaper printed what he shouted. Give her one bell! Two bells! Eight bells! That's engine room talk for go faster. No damn. No torpedoes." },
  { say: "The famous line doesn't turn up in print until fourteen years later... after Farragut was dead.", show: "The famous line doesn't turn up in print until 14 years later... after Farragut was dead." },
  { say: "And an officer on that deck said the battle was so loud, no other ship could have heard him shout.", show: "And an officer on that deck said the battle was so loud, no other ship could have heard him shout." },
  { say: "So... did he really say it?", show: "So... did he really say it?" },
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
