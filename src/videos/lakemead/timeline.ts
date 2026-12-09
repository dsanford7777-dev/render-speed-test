// Lake Mead B-29 (Paradox Town Short #35): a B-29 skimmed into glassy Lake Mead in 1948; all five crew lived; found 2001; the falling lake brings it (and St. Thomas) back.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "There's a B twenty-nine bomber at the bottom of Lake Mead... and everyone on board walked away.", show: "There's a B-29 bomber at the bottom of Lake Mead... and everyone on board walked away." },
  { say: "You see, on July twenty-first, nineteen forty-eight, this Superfortress was flying a secret navigation test.", show: "You see, on July 21, 1948, this Superfortress was flying a secret navigation test." },
  { say: "Then the pilots dropped low over the lake.", show: "Then the pilots dropped low over the lake." },
  { say: "They thought they were hundreds of feet up. But the lake was smooth as glass, and with the glare, they couldn't tell where the water was.", show: "They thought they were hundreds of feet up. But the lake was smooth as glass, and with the glare, they couldn't tell where the water was." },
  { say: "Their altimeter may have been off, too. The official verdict was pilot error.", show: "Their altimeter may have been off, too. The official verdict was pilot error." },
  { say: "At about two hundred thirty miles an hour, the bomber hit the lake.", show: "At about 230 miles an hour, the bomber hit the lake." },
  { say: "It skipped across the water, tore off three engines, and slid to a stop.", show: "It skipped across the water, tore off three engines, and slid to a stop." },
  { say: "All five men got into two life rafts and watched their plane sink. They were rescued hours later. The worst injury? One broken arm.", show: "All 5 men got into 2 life rafts and watched their plane sink. They were rescued hours later. The worst injury? One broken arm." },
  { say: "Then it was gone for over fifty years.", show: "Then it was gone for over 50 years." },
  { say: "In two thousand one, a private team searching with sonar found it, almost in one piece, about two hundred eighty feet down.", show: "In 2001, a private team searching with sonar found it, almost in one piece, about 280 feet down." },
  { say: "And now, the lake is giving it back. Drought has dropped Lake Mead so far that the bomber sits only about a hundred feet down, depending on the water.", show: "And now, the lake is giving it back. Drought has dropped Lake Mead so far that the bomber sits only about 100 feet down, depending on the water." },
  { say: "Tons of invasive mussels cover it, and its tail fin has already broken off.", show: "Tons of invasive mussels cover it, and its tail fin has already broken off." },
  { say: "The same shrinking lake has even brought back a drowned town, Saint Thomas.", show: "The same shrinking lake has even brought back a drowned town, St. Thomas." },
  { say: "So... should they raise the bomber, or leave it where it fell?", show: "So... should they raise the bomber, or leave it where it fell?" },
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
