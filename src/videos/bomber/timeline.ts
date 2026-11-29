// Bomber Mountain (Paradox Town Short #23): the B-17 lost over Wyoming, June 28, 1943, found by two cowboys Aug 12, 1945.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This bomber was lost on a mountain for two years... because its own paint was hiding it.", show: "This bomber was lost on a mountain for two years... because its own paint was hiding it." },
  { say: "You see, on the night of June twenty-eighth, nineteen forty-three, a brand-new B-seventeen Flying Fortress took off from Oregon with ten young men on board.", show: "You see, on the night of June 28, 1943, a brand-new B-17 Flying Fortress took off from Oregon with 10 young men on board." },
  { say: "They were headed for Nebraska, and then the war in Europe.", show: "They were headed for Nebraska, and then the war in Europe." },
  { say: "Around midnight, the pilot, Billy Ronnahan, radioed in. They were near the Powder River, in Wyoming.", show: "Around midnight, the pilot, Billy Ronaghan, radioed in. They were near the Powder River, in Wyoming." },
  { say: "Nobody ever heard from them again.", show: "Nobody ever heard from them again." },
  { say: "The Army searched for a week. Nothing.", show: "The Army searched for a week. Nothing." },
  { say: "The next summer, they searched three whole mountain ranges, with climbers from Utah helping. They were even told the one spot they'd missed: a ring around Cloud Peak. Still nothing.", show: "The next summer, they searched 3 whole mountain ranges, with climbers from Utah helping. They were even told the one spot they'd missed: a ring around Cloud Peak. Still nothing." },
  { say: "Because that bomber was painted to blend in. Way up above the trees, under snow, it looked just like the rocks.", show: "Because that bomber was painted to blend in. Way up above the trees, under snow, it looked just like the rocks." },
  { say: "Then, on August twelfth, nineteen forty-five, two cowboys, Burl Bayder and Albert Kirkpatrick, were working cattle below the peaks. And something on the skyline flashed.", show: "Then, on August 12, 1945, two cowboys, Berl Bader and Albert Kirkpatrick, were working cattle below the peaks. And something on the skyline flashed." },
  { say: "Two years of sun and snow had worn the paint off. The bare metal was shining. They'd found it.", show: "Two years of sun and snow had worn the paint off. The bare metal was shining. They'd found it." },
  { say: "And here's the twist. The men who rode up to bring the crew home came back down... to find out the war was over. It ended while they were up there.", show: "And here's the twist. The men who rode up to bring the crew home came back down... to find out the war was over. It ended while they were up there." },
  { say: "Today, that ridge is called Bomber Mountain. And when the sun hits it just right, the tail still shines.", show: "Today, that ridge is called Bomber Mountain. And when the sun hits it just right, the tail still shines." },
  { say: "So... what sent them more than a hundred miles off course?", show: "So... what sent them more than 100 miles off course?" },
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
