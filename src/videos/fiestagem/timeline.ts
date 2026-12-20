// "Gemini Went for It 6 Times. Then It Needed an Onside Kick." (AIRunsEverything, Short 2 of the Fiesta Bowl episode)
// From run fiesta-1, game 4 (experiments/runs/fiesta-1/game-4.json): Gemini's Utah went for it on 4th down 6 times
// (made 4), came back from 20-34 to 35-41, tried an onside kick at 1:55, and lost 35-41. Sources: ../fiesta/claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s coached this year's Fiesta Bowl, Utah against Miami. In game four, Gemini coached Utah, and it went for it on fourth down six times.", show: "4 AIs coached this year's Fiesta Bowl, Utah against Miami. In game 4, Gemini coached Utah, and it went for it on 4th down 6 times." },
  { say: "On its first drive, it went for it twice inside Miami's twenty. The second try was stopped.", show: "On its first drive, it went for it twice inside Miami's 20. The second try was stopped." },
  { say: "Down fourteen with six forty left, it faced fourth and ten at Miami's thirty-two. A field goal, it wrote, still leaves us down two scores. It went for it. Twenty yards. Touchdown. Then two points. Good.", show: "Down 14 with 6:40 left, it faced 4th and 10 at Miami's 32. A field goal, it wrote, \"still leaves us down two scores.\" It went for it. 20 yards. Touchdown. Then 2 points. Good." },
  { say: "Claude's Miami answered with a seventy-five yard touchdown. Down thirteen, Gemini went for it on fourth and one, then fourth and six, near the goal line. It made both. Touchdown. Down six, one fifty-five left.", show: "Claude's Miami answered with a 75-yard touchdown. Down 13, Gemini went for it on 4th and 1, then 4th and 6, near the goal line. It made both. Touchdown. Down 6, 1:55 left." },
  { say: "It tried an onside kick, writing that it had a fifteen percent chance. Miami got the ball at Utah's forty-seven, then turned it over. Fifty-eight seconds, sixty-eight yards. The last throw to the end zone missed. Miami, forty-one to thirty-five.", show: "It tried an onside kick, writing that it had a \"15% chance.\" Miami got the ball at Utah's 47, then turned it over. 58 seconds, 68 yards. The last throw to the end zone missed. Miami, 41 to 35." },
  { say: "Gemini lost both of its games. The real game is tonight. Would you have kicked it deep? Tell us in the comments.", show: "Gemini lost both of its games. The real game is tonight. Would you have kicked it deep? Tell us in the comments." },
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
