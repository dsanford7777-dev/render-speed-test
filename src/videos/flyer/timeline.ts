// The 1903 Wright Flyer spent 20 years in London (1928-1948) because of the Smithsonian feud; it came home for $1 under a contract that still stands.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The Wright brothers' first airplane spent twenty years in exile in London... and Orville Wright sent it there.", show: "The Wright brothers' first airplane spent 20 years in exile in London... and Orville Wright sent it there." },
  { say: "You see, nine days before the Wrights flew at Kitty Hawk, a rival machine crashed into the Potomac.", show: "You see, nine days before the Wrights flew at Kitty Hawk, a rival machine crashed into the Potomac." },
  { say: "It was the Aerodrome, built by Samuel Langley, head of the Smithsonian.", show: "It was the Aerodrome, built by Samuel Langley, head of the Smithsonian." },
  { say: "In nineteen fourteen, the Smithsonian hired Glenn Curtiss, the Wrights' patent rival, to rebuild it.", show: "In 1914, the Smithsonian hired Glenn Curtiss, the Wrights' patent rival, to rebuild it." },
  { say: "Curtiss changed the wings and tail, added floats, and made brief hops off a New York lake.", show: "Curtiss changed the wings and tail, added floats, and made brief hops off a New York lake." },
  { say: "Then the museum labeled it the first man-carrying airplane capable of sustained free flight.", show: "Then the museum labeled it the first man-carrying airplane capable of sustained free flight." },
  { say: "Orville was furious.", show: "Orville was furious." },
  { say: "So in nineteen twenty-eight, he shipped his Flyer to the Science Museum in London.", show: "So in 1928, he shipped his Flyer to the Science Museum in London." },
  { say: "In the war, it hid underground with Britain's national treasures.", show: "In the war, it hid underground with Britain's national treasures." },
  { say: "Only in nineteen forty-two did the Smithsonian publish Curtiss's changes and take back its claims.", show: "Only in 1942 did the Smithsonian publish Curtiss's changes and take back its claims." },
  { say: "Orville agreed to bring the Flyer home, but died in January nineteen forty-eight, before it came back.", show: "Orville agreed to bring the Flyer home, but died in January 1948, before it came back." },
  { say: "On December seventeenth, nineteen forty-eight, forty-five years to the day after it flew, it was unveiled in Washington.", show: "On December 17, 1948, 45 years to the day after it flew, it was unveiled in Washington." },
  { say: "Here's the twist.", show: "Here's the twist." },
  { say: "The United States bought it from Orville's estate for one dollar.", show: "The United States bought it from Orville's estate for $1." },
  { say: "And the contract has a catch: if the Smithsonian ever says an earlier machine could carry a man under its own power in controlled flight, the Flyer can go back to the Wright estate.", show: "And the contract has a catch: if the Smithsonian ever says an earlier machine could carry a man under its own power in controlled flight, the Flyer can go back to the Wright estate." },
  { say: "That deal still stands.", show: "That deal still stands." },
  { say: "Should a contract get to decide who flew first?", show: "Should a contract get to decide who flew first?" },
];
// Word count (say): 238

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
