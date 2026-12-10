// "Short: the blind bracket (names hidden)" (AIRunsEverything).
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built their own 12-team College Football Playoff
// bracket for 2026, three tries each, from the season with every ranking taken out, three ways (experiments/cfp/README-secbias.md):
// fair (run cfp-norank-1: season-2026-norank/data-pack.md, prompt-norank.md), SEC-biased (run cfp-secbias-1: the same file,
// prompt-secbias.md: "a loss by a Southeastern Conference (SEC) team counts as 60% of a normal loss") and blind (run
// cfp-blind-1: season-2026-blind/data-pack.md, every team and conference name replaced by a code; prompt-blind.md).
// Every line below comes from those saved answers or those files; the sources, line by line, are in claims.md next to
// this file. Brackets shown are each AI's first try (all 36 answers were valid).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We hid every name in college football. Georgia became Team one twenty. The S-E-C became Conference E. Then four AIs built a twelve-team playoff, three times each.", show: "We hid every name in college football. Georgia became Team 120. The SEC became Conference E. Then 4 AIs built a 12-team playoff, 3 times each." },
  { say: "With the names showing, S-E-C teams took thirty-five playoff spots in twelve brackets. With the names hidden: twenty-nine.", show: "With the names showing, SEC teams took 35 playoff spots in 12 brackets. With the names hidden: 29." },
  { say: "Tennessee fell from eleven brackets to eight. Texas, from eleven to nine.", show: "Tennessee fell from 11 brackets to 8. Texas, from 11 to 9." },
  { say: "But Team one twenty made all twelve. Gemini couldn't see the name. It still said Team one twenty dominated the strongest conference. That's Georgia, in the S-E-C.", show: "But Team 120 made all 12. Gemini couldn't see the name. It still said Team 120 \"dominated the strongest conference.\" That's Georgia, in the SEC." },
  { say: "And Utah was number one in all twelve. Names or not.", show: "And Utah was number 1 in all 12. Names or not." },
  { say: "With no names, Grok went its own way. Its first bracket had Toledo at six, and Notre Dame at ten.", show: "With no names, Grok went its own way. Its first bracket had Toledo at 6, and Notre Dame at 10." },
  { say: "Six fewer S-E-C spots, once the names were gone. Is that the name on the jersey? The full test is on the channel.", show: "6 fewer SEC spots, once the names were gone. Is that the name on the jersey? The full test is on the channel." },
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
