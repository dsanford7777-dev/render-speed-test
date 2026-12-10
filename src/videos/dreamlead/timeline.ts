// "Alabama led the 0-16 Browns" (AIRunsEverything, a Short (game 3: Gemini's Alabama v Claude's Browns))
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
  { say: "The twenty seventeen national champions led the oh and sixteen Browns for most of a half. Here's how.", show: "The 2017 national champions led the 0-16 Browns for most of a half. Here's how." },
  { say: "Gemini coached Alabama. Claude coached the Browns. A simulation played every drive, and the AIs made every call.", show: "Gemini coached Alabama. Claude coached the Browns. A simulation played every drive, and the AIs made every call." },
  { say: "Gemini's plan, in its own words: As a massive underdog, running with a slow tempo minimizes our fit penalty and burns clock to shorten the game.", show: "Gemini's plan, in its own words: \"As a massive underdog, running with a slow tempo minimizes our fit penalty and burns clock to shorten the game.\"" },
  { say: "Claude read Alabama as a running team and keyed on the run on thirteen of fifteen drives. Gemini called balanced on ten of them.", show: "Claude read Alabama as a running team and keyed on the run on 13 of 15 drives. Gemini called balanced on 10 of them." },
  { say: "The Browns turned it over, Alabama scored, and it was seven to nothing. Still Alabama, seven to six, with two minutes left in the half.", show: "The Browns turned it over, Alabama scored, and it was 7 to 0. Still Alabama, 7 to 6, with 2 minutes left in the half." },
  { say: "Then a Browns field goal with a minute twenty-one left. Nine to seven Browns. The Browns won the second half twenty-eight to three. Final: thirty-seven to ten.", show: "Then a Browns field goal with 1:21 left. 9 to 7 Browns. The Browns won the second half 28 to 3. Final: 37 to 10." },
  { say: "In the full episode, every AI coached both teams. Link below.", show: "In the full episode, every AI coached both teams. Link below." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0, 6.0], [6.35, 12.35], [12.7, 21.37], [21.72, 29.72], [30.07, 38.4], [38.75, 48.75], [49.1, 52.77]];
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
