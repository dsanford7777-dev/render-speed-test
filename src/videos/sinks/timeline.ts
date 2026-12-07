// Sinks Canyon (Paradox Town Short #40): the Middle Fork of the Popo Agie vanishes into a cave and comes back up a quarter mile down canyon, hours later, with more water and warmer.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This river runs straight into a cave... and disappears.", show: "This river runs straight into a cave... and disappears." },
  { say: "You see, outside Lander, Wyoming, the Middle Fork of the puh-POE-zha River runs down Sinks Canyon and hits a wall of limestone.", show: "You see, outside Lander, Wyoming, the Middle Fork of the Popo Agie River runs down Sinks Canyon and hits a wall of limestone." },
  { say: "The whole river pours into a cavern called the Sinks.", show: "The whole river pours into a cavern called the Sinks." },
  { say: "And a quarter mile down the canyon, a calm pool wells up out of the ground. It's called the Rise, and it's full of giant trout.", show: "And a quarter mile down the canyon, a calm pool wells up out of the ground. It's called the Rise, and it's full of giant trout." },
  { say: "Same river? In nineteen eighty-three, scientists poured bright red dye into the Sinks... and waited.", show: "Same river? In 1983, scientists poured bright red dye into the Sinks... and waited." },
  { say: "The dye did come up in the Rise. But it took hours to travel a quarter mile... a trip that takes minutes above ground.", show: "The dye did come up in the Rise. But it took hours to travel a quarter mile... a trip that takes minutes above ground." },
  { say: "And that wasn't the strangest part.", show: "And that wasn't the strangest part." },
  { say: "More water comes out of the Rise than ever goes into the Sinks. And it comes out warmer.", show: "More water comes out of the Rise than ever goes into the Sinks. And it comes out warmer." },
  { say: "So where does the extra water come from? Where does the river go for all those hours?", show: "So where does the extra water come from? Where does the river go for all those hours?" },
  { say: "Nobody knows the exact route. Geologists think it winds through cracks in rock over three hundred million years old, where no one can follow.", show: "Nobody knows the exact route. Geologists think it winds through cracks in rock over 300 million years old, where no one can follow." },
  { say: "In spring floods, the cave can't swallow it all, and the river spills down a channel that's dry the rest of the year.", show: "In spring floods, the cave can't swallow it all, and the river spills down a channel that's dry the rest of the year." },
  { say: "Oh, and the river's name? If you say Popo Aggie, locals know you're a tourist. It's puh-POE-zha.", show: "Oh, and the river's name? If you say \"Popo Aggie,\" locals know you're a tourist. It's \"puh-POE-zha.\"" },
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
