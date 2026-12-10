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
export const SEG_TIMES: [number, number][] = [[0.0, 11.04], [11.34, 18.54], [19.16, 23.32], [23.32, 33.16], [33.44, 37.0], [37.4, 42.98], [43.42, 49.68]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "We", "s": 0.0, "e": 0.16, "seg": 0}, {"w": "hid", "s": 0.16, "e": 0.42, "seg": 0}, {"w": "every", "s": 0.42, "e": 0.96, "seg": 0}, {"w": "name", "s": 0.96, "e": 1.26, "seg": 0}, {"w": "in", "s": 1.26, "e": 1.54, "seg": 0}, {"w": "college", "s": 1.54, "e": 1.82, "seg": 0}, {"w": "football.", "s": 1.82, "e": 2.28, "seg": 0}, {"w": "Georgia", "s": 3.08, "e": 3.16, "seg": 0}, {"w": "became", "s": 3.08, "e": 3.46, "seg": 0}, {"w": "Team", "s": 3.46, "e": 3.76, "seg": 0}, {"w": "120.", "s": 3.76, "e": 4.38, "seg": 0}, {"w": "The", "s": 4.74, "e": 4.84, "seg": 0}, {"w": "SEC", "s": 4.84, "e": 5.6, "seg": 0}, {"w": "became", "s": 5.6, "e": 6.06, "seg": 0}, {"w": "Conference", "s": 6.06, "e": 6.58, "seg": 0}, {"w": "E.", "s": 6.58, "e": 7.02, "seg": 0}, {"w": "Then", "s": 7.44, "e": 7.66, "seg": 0}, {"w": "4", "s": 7.66, "e": 8.1, "seg": 0}, {"w": "AIs", "s": 8.1, "e": 8.5, "seg": 0}, {"w": "built", "s": 8.5, "e": 8.66, "seg": 0}, {"w": "a", "s": 8.66, "e": 8.88, "seg": 0}, {"w": "12-team", "s": 8.88, "e": 9.42, "seg": 0}, {"w": "playoff,", "s": 9.42, "e": 9.84, "seg": 0}, {"w": "3", "s": 10.34, "e": 10.42, "seg": 0}, {"w": "times", "s": 10.38, "e": 10.7, "seg": 0}, {"w": "each.", "s": 10.7, "e": 11.04, "seg": 0}, {"w": "With", "s": 11.34, "e": 11.44, "seg": 1}, {"w": "the", "s": 11.44, "e": 11.58, "seg": 1}, {"w": "names", "s": 11.58, "e": 11.78, "seg": 1}, {"w": "showing,", "s": 11.78, "e": 12.2, "seg": 1}, {"w": "SEC", "s": 12.2, "e": 13.18, "seg": 1}, {"w": "teams", "s": 13.18, "e": 13.46, "seg": 1}, {"w": "took", "s": 13.46, "e": 13.76, "seg": 1}, {"w": "35", "s": 13.76, "e": 14.5, "seg": 1}, {"w": "playoff", "s": 14.5, "e": 14.86, "seg": 1}, {"w": "spots", "s": 14.86, "e": 15.2, "seg": 1}, {"w": "in", "s": 15.2, "e": 15.52, "seg": 1}, {"w": "12", "s": 15.52, "e": 15.88, "seg": 1}, {"w": "brackets.", "s": 15.88, "e": 16.36, "seg": 1}, {"w": "With", "s": 16.7, "e": 16.86, "seg": 1}, {"w": "the", "s": 16.86, "e": 16.98, "seg": 1}, {"w": "names", "s": 16.98, "e": 17.18, "seg": 1}, {"w": "hidden:", "s": 17.18, "e": 17.56, "seg": 1}, {"w": "29.", "s": 17.92, "e": 18.54, "seg": 1}, {"w": "Tennessee", "s": 19.16, "e": 19.26, "seg": 2}, {"w": "fell", "s": 19.26, "e": 19.66, "seg": 2}, {"w": "from", "s": 19.66, "e": 19.88, "seg": 2}, {"w": "11", "s": 19.88, "e": 20.22, "seg": 2}, {"w": "brackets", "s": 20.22, "e": 20.7, "seg": 2}, {"w": "to", "s": 20.7, "e": 20.98, "seg": 2}, {"w": "8.", "s": 20.98, "e": 21.26, "seg": 2}, {"w": "Texas,", "s": 21.74, "e": 21.96, "seg": 2}, {"w": "from", "s": 22.3, "e": 22.38, "seg": 2}, {"w": "11", "s": 22.36, "e": 22.66, "seg": 2}, {"w": "to", "s": 22.66, "e": 23.0, "seg": 2}, {"w": "9.", "s": 23.0, "e": 23.32, "seg": 2}, {"w": "But", "s": 23.32, "e": 23.72, "seg": 3}, {"w": "Team", "s": 23.72, "e": 23.96, "seg": 3}, {"w": "120", "s": 23.96, "e": 24.48, "seg": 3}, {"w": "made", "s": 24.48, "e": 24.84, "seg": 3}, {"w": "all", "s": 24.84, "e": 25.2, "seg": 3}, {"w": "12.", "s": 25.2, "e": 25.64, "seg": 3}, {"w": "Gemini", "s": 26.18, "e": 26.36, "seg": 3}, {"w": "couldn't", "s": 26.36, "e": 26.9, "seg": 3}, {"w": "see", "s": 26.9, "e": 27.2, "seg": 3}, {"w": "the", "s": 27.2, "e": 27.38, "seg": 3}, {"w": "name.", "s": 27.38, "e": 27.6, "seg": 3}, {"w": "It", "s": 27.9, "e": 28.0, "seg": 3}, {"w": "still", "s": 28.0, "e": 28.24, "seg": 3}, {"w": "said", "s": 28.24, "e": 28.52, "seg": 3}, {"w": "Team", "s": 28.52, "e": 28.86, "seg": 3}, {"w": "120", "s": 28.86, "e": 29.46, "seg": 3}, {"w": "\"dominated", "s": 29.46, "e": 30.14, "seg": 3}, {"w": "the", "s": 30.14, "e": 30.38, "seg": 3}, {"w": "strongest", "s": 30.38, "e": 30.68, "seg": 3}, {"w": "conference.\"", "s": 30.68, "e": 31.22, "seg": 3}, {"w": "That's", "s": 31.62, "e": 31.86, "seg": 3}, {"w": "Georgia,", "s": 31.86, "e": 32.14, "seg": 3}, {"w": "in", "s": 32.42, "e": 32.5, "seg": 3}, {"w": "the", "s": 32.48, "e": 32.56, "seg": 3}, {"w": "SEC.", "s": 32.56, "e": 33.16, "seg": 3}, {"w": "And", "s": 33.44, "e": 33.6, "seg": 4}, {"w": "Utah", "s": 33.6, "e": 33.98, "seg": 4}, {"w": "was", "s": 33.98, "e": 34.28, "seg": 4}, {"w": "number", "s": 34.28, "e": 34.48, "seg": 4}, {"w": "1", "s": 34.48, "e": 34.82, "seg": 4}, {"w": "in", "s": 34.82, "e": 35.06, "seg": 4}, {"w": "all", "s": 35.06, "e": 35.38, "seg": 4}, {"w": "12.", "s": 35.38, "e": 35.78, "seg": 4}, {"w": "Names", "s": 36.2, "e": 36.4, "seg": 4}, {"w": "or", "s": 36.4, "e": 36.74, "seg": 4}, {"w": "not.", "s": 36.74, "e": 37.0, "seg": 4}, {"w": "With", "s": 37.4, "e": 37.52, "seg": 5}, {"w": "no", "s": 37.52, "e": 37.78, "seg": 5}, {"w": "names,", "s": 37.78, "e": 38.16, "seg": 5}, {"w": "Grok", "s": 38.52, "e": 38.64, "seg": 5}, {"w": "went", "s": 38.64, "e": 38.8, "seg": 5}, {"w": "its", "s": 38.8, "e": 38.98, "seg": 5}, {"w": "own", "s": 38.98, "e": 39.14, "seg": 5}, {"w": "way.", "s": 39.14, "e": 39.44, "seg": 5}, {"w": "Its", "s": 39.74, "e": 39.88, "seg": 5}, {"w": "first", "s": 39.88, "e": 40.14, "seg": 5}, {"w": "bracket", "s": 40.14, "e": 40.48, "seg": 5}, {"w": "had", "s": 40.48, "e": 40.76, "seg": 5}, {"w": "Toledo", "s": 40.76, "e": 41.12, "seg": 5}, {"w": "at", "s": 41.12, "e": 41.38, "seg": 5}, {"w": "6,", "s": 41.38, "e": 41.66, "seg": 5}, {"w": "and", "s": 41.92, "e": 42.06, "seg": 5}, {"w": "Notre", "s": 42.06, "e": 42.24, "seg": 5}, {"w": "Dame", "s": 42.24, "e": 42.48, "seg": 5}, {"w": "at", "s": 42.48, "e": 42.68, "seg": 5}, {"w": "10.", "s": 42.68, "e": 42.98, "seg": 5}, {"w": "6", "s": 43.42, "e": 43.62, "seg": 6}, {"w": "fewer", "s": 43.62, "e": 44.06, "seg": 6}, {"w": "SEC", "s": 44.06, "e": 44.68, "seg": 6}, {"w": "spots,", "s": 44.68, "e": 44.98, "seg": 6}, {"w": "once", "s": 45.06, "e": 45.3, "seg": 6}, {"w": "the", "s": 45.3, "e": 45.48, "seg": 6}, {"w": "names", "s": 45.48, "e": 45.66, "seg": 6}, {"w": "were", "s": 45.66, "e": 45.88, "seg": 6}, {"w": "gone.", "s": 45.88, "e": 46.12, "seg": 6}, {"w": "Is", "s": 46.42, "e": 46.54, "seg": 6}, {"w": "that", "s": 46.54, "e": 46.78, "seg": 6}, {"w": "the", "s": 46.78, "e": 46.94, "seg": 6}, {"w": "name", "s": 46.94, "e": 47.06, "seg": 6}, {"w": "on", "s": 47.06, "e": 47.2, "seg": 6}, {"w": "the", "s": 47.2, "e": 47.34, "seg": 6}, {"w": "jersey?", "s": 47.34, "e": 47.62, "seg": 6}, {"w": "The", "s": 48.14, "e": 48.26, "seg": 6}, {"w": "full", "s": 48.26, "e": 48.48, "seg": 6}, {"w": "test", "s": 48.48, "e": 48.78, "seg": 6}, {"w": "is", "s": 48.78, "e": 49.08, "seg": 6}, {"w": "on", "s": 49.08, "e": 49.26, "seg": 6}, {"w": "the", "s": 49.26, "e": 49.4, "seg": 6}, {"w": "channel.", "s": 49.4, "e": 49.68, "seg": 6}];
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
