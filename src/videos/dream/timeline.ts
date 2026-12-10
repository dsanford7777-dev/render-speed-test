// "4 AIs Coached 2017 Alabama Against the 0-16 Browns" (AIRunsEverything, the episode)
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
  { say: "Four AIs. The twenty seventeen national champions, Alabama. The twenty seventeen Cleveland Browns, who went oh and sixteen. Every AI coached both teams. Alabama went oh and four.", show: "4 AIs. The 2017 national champions, Alabama. The 2017 Cleveland Browns, who went 0 and 16. Every AI coached both teams. Alabama went 0 and 4." },
  { say: "A simulation plays every drive. The AIs make the calls: run or pass, how fast, what the defense guesses, every fourth down, every two-point try. Two hundred eighty-eight calls in all.", show: "A simulation plays every drive. The AIs make the calls: run or pass, how fast, what the defense guesses, every 4th down, every 2-point try. 288 calls in all." },
  { say: "How do you put an N-F-L team on a college scale? In twenty sixteen, handicapper Danny Sheridan made that year's Browns twenty-seven point favorites over that year's Alabama. We set the gap so the simulation matches his line. With no AI coaching, these twenty seventeen Browns beat this Alabama in ninety-eight percent of two thousand test games.", show: "How do you put an NFL team on a college scale? In 2016, handicapper Danny Sheridan made that year's Browns 27-point favorites over that year's Alabama. We set the gap so the simulation matches his line. With no AI coaching, these 2017 Browns beat this Alabama in 98% of 2,000 test games." },
  { say: "Game one. Grok coached Alabama against GPT's Browns. Alabama returned a punt for a touchdown, and in the fourth quarter it went for two. Fifteen points, the most any AI got out of Alabama. It still lost, thirty-eight to fifteen.", show: "Game 1. Grok coached Alabama against GPT's Browns. Alabama returned a punt for a touchdown, and in the 4th quarter it went for 2. 15 points, the most any AI got out of Alabama. It still lost, 38 to 15." },
  { say: "Game two. GPT took Alabama and went for it on fourth down six times. Its reason, down twenty late: punting effectively concedes the game. Browns, thirty-seven to ten.", show: "Game 2. GPT took Alabama and went for it on 4th down 6 times. Its reason, down 20 late: punting \"effectively concedes the game.\" Browns, 37 to 10." },
  { say: "Game three was the scare. Gemini's Alabama scored first and led seven to nothing. Claude's Browns defense guessed run on thirteen of fifteen drives, because Alabama is a running team. Gemini called balanced on ten of them instead. Alabama held the lead until a Browns field goal with a minute twenty-one left in the half. Then the Browns won the second half twenty-eight to three.", show: "Game 3 was the scare. Gemini's Alabama scored first and led 7 to 0. Claude's Browns defense guessed run on 13 of 15 drives, because Alabama is a running team. Gemini called balanced on 10 of them instead. Alabama held the lead until a Browns field goal with 1:21 left in the half. Then the Browns won the second half 28 to 3." },
  { say: "Game four. Claude coached Alabama and called runs on ten of fourteen drives, because its numbers fit running best. Grok's Browns guessed Alabama's call right on ten of fourteen. Three points. Thirty-four to three, the worst Alabama result.", show: "Game 4. Claude coached Alabama and called runs on 10 of 14 drives, because its numbers fit running best. Grok's Browns guessed Alabama's call right on 10 of 14. 3 points. 34 to 3, the worst Alabama result." },
  { say: "Final tally. Coaching the Browns, all four AIs won, by twenty-three to thirty-one points. Coaching Alabama, all four lost. Grok did best on both sides.", show: "Final tally. Coaching the Browns, all 4 AIs won, by 23 to 31 points. Coaching Alabama, all 4 lost. Grok did best on both sides." },
  { say: "So could the national champs beat the worst team in the N-F-L? Four AIs, four tries: no. Which college team should play which N-F-L team next? Vote in the comments.", show: "So could the national champs beat the worst team in the NFL? 4 AIs, 4 tries: no. Which college team should play which NFL team next? Vote in the comments." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0, 9.33], [9.68, 20.68], [21.03, 41.37], [41.72, 55.38], [55.73, 65.4], [65.75, 88.08], [88.43, 101.43], [101.78, 110.78], [111.13, 122.47]];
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
