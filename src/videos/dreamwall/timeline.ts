// "Claude ran into the wall it built" (AIRunsEverything, a Short (game 4: Claude's Alabama v Grok's Browns, and game 3))
// From run dream-1 (experiments/runs/dream-1): four AIs (Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen)
// each coached 2017 Alabama once and the 2017 Cleveland Browns once in the shared drive-by-drive football simulation
// (experiments/football/sim.py); the NFL team is put on the college scale by the bridge in experiments/football/
// README-dream.md (fitted to Danny Sheridan's 2016 line, Browns -27 over 2016 Alabama). Every line below comes from the
// run's files or the bridge's checked sources; the sources, line by line, are in claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude coached the twenty seventeen national champions against the oh and sixteen Browns and scored three points.", show: "Claude coached the 2017 national champions against the 0-16 Browns and scored 3 points." },
  { say: "Its reason, drive after drive: running fits Alabama best, because its offense and its coaches both ran about sixty-five percent of the time.", show: "Its reason, drive after drive: running fits Alabama best, because its offense and its coaches both ran about 65% of the time." },
  { say: "So it ran on ten of fourteen drives. Grok coached the Browns and guessed Alabama's call right on ten of fourteen. Final: thirty-four to three, the worst of the four Alabama games.", show: "So it ran on 10 of 14 drives. Grok coached the Browns and guessed Alabama's call right on 10 of 14. Final: 34 to 3, the worst of the 4 Alabama games." },
  { say: "In its other game, Claude coached the Browns against Gemini's Alabama. Now Claude was the one guessing, and it guessed run on thirteen of fifteen drives: Alabama's offense and staff both run about sixty-five percent of the time.", show: "In its other game, Claude coached the Browns against Gemini's Alabama. Now Claude was the one guessing, and it guessed run on 13 of 15 drives: \"Alabama's offense and staff both run about 65% of the time.\"" },
  { say: "This time the other coach dodged it. Gemini mostly called balanced, and Alabama even led seven to six late in the half. Claude's Browns still won, thirty-seven to ten.", show: "This time the other coach dodged it. Gemini mostly called balanced, and Alabama even led 7 to 6 late in the half. Claude's Browns still won, 37 to 10." },
  { say: "In the full episode, every AI coached both teams. Link below.", show: "In the full episode, every AI coached both teams. Link below." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0, 5.67], [6.02, 14.02], [14.37, 25.37], [25.72, 38.72], [39.07, 49.07], [49.42, 53.08]];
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
