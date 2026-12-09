// "Georgia was number one zero times" (AIRunsEverything Short): the one seed in the twelve answers of run cfp-norank-1.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each got the 2026 college football season with every
// ranking taken out (experiments/cfp/season-2026-norank/data-pack.md) and built their own 12-team playoff bracket
// (experiments/cfp/prompt-norank.md), three tries each. Every line below comes from the twelve saved answers
// (experiments/runs/cfp-norank-1), from that file, or from the real committee's ranking, which the AIs did not see;
// sources: claims.md. Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The committee says Georgia is the number one team in college football. We asked four AIs, twelve times, with every ranking deleted. Georgia was number one... zero times.", show: "The committee says Georgia is the number 1 team in college football. We asked 4 AIs, 12 times, with every ranking deleted. Georgia was number 1... 0 times." },
  { say: "Each AI got all nine hundred and one games of the season. No polls. No committee ranking. Just scores, and strength of schedule. The job: build your own playoff.", show: "Each AI got all 901 games of the season. No polls. No committee ranking. Just scores, and strength of schedule. The job: build your own playoff." },
  { say: "Claude. GPT. Grok. Gemini. Three tries each. All twelve answers have the same one seed. Utah. Thirteen and oh. The only unbeaten team in the country.", show: "Claude. GPT. Grok. Gemini. 3 tries each. All 12 answers have the same 1 seed. Utah. 13 and 0. The only unbeaten team in the country." },
  { say: "And all twelve have Georgia at two. In the file, Utah's opponents went seventy-nine and fifty-four. Georgia's, seventy-eight and fifty-five. Almost identical. The difference is the loss. Georgia has one. Utah has none.", show: "And all 12 have Georgia at 2. In the file, Utah's opponents went 79 and 54. Georgia's, 78 and 55. Almost identical. The difference is the loss. Georgia has 1. Utah has none." },
  { say: "But here's the twist. We also asked each AI who wins it all. Six answers said Utah. Six said Georgia.", show: "But here's the twist. We also asked each AI who wins it all. 6 answers said Utah. 6 said Georgia." },
  { say: "Gemini ranked Utah first all three times... and picked Georgia to win it, all three times. Its reason: Georgia outscored its opponents, five forty-nine to one seventy.", show: "Gemini ranked Utah first all 3 times... and picked Georgia to win it, all 3 times. Its reason: Georgia outscored its opponents, 549 to 170." },
  { say: "So who's the real number one? Utah... or Georgia?", show: "So who's the real number 1? Utah... or Georgia?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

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
