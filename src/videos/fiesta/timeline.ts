// "4 AIs Coached Tonight's Fiesta Bowl Before It Happened" (AIRunsEverything, the episode)
// From run fiesta-1 (experiments/runs/fiesta-1): four AIs (Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen)
// each coached 2026 Utah once and 2026 Miami once in the shared drive-by-drive football simulation
// (experiments/football/sim.py), before the real Fiesta Bowl (Dec 30 2026). Ratings: experiments/football/season2026.py,
// games through Dec 5 2026; the opponent was set after Miami beat Texas Tech on Dec 19 (experiments/cfp/README-fiesta.md).
// Every line below comes from the run's files or those checked sources; the sources, line by line, are in claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Tonight, Utah plays Miami in the Fiesta Bowl, a playoff quarterfinal. Four A.I.s coached the game first. Each one coached Utah once and Miami once. Miami won three of four.", show: "Tonight, Utah plays Miami in the Fiesta Bowl, a playoff quarterfinal. 4 AIs coached the game first. Each one coached Utah once and Miami once. Miami won 3 of 4." },
  { say: "Utah is thirteen and oh, the last unbeaten team in major college football. Miami got here by beating Texas Tech thirty-five to thirty-three in double overtime. Both teams are rated on this season's real numbers through the conference title games, not adjusted for schedule.", show: "Utah is 13 and 0, the last unbeaten team in major college football. Miami got here by beating Texas Tech 35 to 33 in double overtime. Both teams are rated on this season's real numbers through the conference title games, not adjusted for schedule." },
  { say: "A simulation plays every drive. The A.I.s make the calls: run or pass, how fast, what the defense guesses, every fourth down, every two-point try. With no A.I. coaching, Miami won sixty-two percent of two thousand test games.", show: "A simulation plays every drive. The AIs make the calls: run or pass, how fast, what the defense guesses, every 4th down, every 2-point try. With no AI coaching, Miami won 62% of 2,000 test games." },
  { say: "Game one. Claude coached Utah against GPT's Miami. Utah scored first. Then Miami scored the next three touchdowns. Down fourteen, Claude went for it on fourth down three times on one drive, made all three, and got a field goal. Miami, thirty-eight to eighteen.", show: "Game 1. Claude coached Utah against GPT's Miami. Utah scored first. Then Miami scored the next 3 touchdowns. Down 14, Claude went for it on 4th down 3 times on one drive, made all 3, and got a field goal. Miami, 38 to 18." },
  { say: "Game two. GPT took Utah, Grok took Miami. Utah took the lead three times, and Miami took it back every time. Down three in the fourth, GPT went for it on fourth and one at Miami's one-yard line. Stopped.", show: "Game 2. GPT took Utah, Grok took Miami. Utah took the lead 3 times, and Miami took it back every time. Down 3 in the 4th, GPT went for it on 4th and 1 at Miami's 1-yard line. Stopped." },
  { say: "Utah still went ahead, thirty-seven to thirty-three. Miami got the ball back with one fifty-five left, seventy-two yards from the end zone. Grok called pass and hurry-up, and scored with thirty-four seconds left. Miami, forty-one to thirty-seven.", show: "Utah still went ahead, 37 to 33. Miami got the ball back with 1:55 left, 72 yards from the end zone. Grok called pass and hurry-up, and scored with 34 seconds left. Miami, 41 to 37." },
  { say: "Game three. Grok coached Utah against Gemini's Miami. Miami led twenty-one to seven. Then Utah scored on six straight possessions. Gemini went for it on fourth down twice in Utah territory and was stopped both times. Utah, forty-five to twenty-eight, the only Utah win.", show: "Game 3. Grok coached Utah against Gemini's Miami. Miami led 21 to 7. Then Utah scored on 6 straight possessions. Gemini went for it on 4th down twice in Utah territory and was stopped both times. Utah, 45 to 28, the only Utah win." },
  { say: "Game four. Gemini coached Utah against Claude's Miami. Down fourteen with six forty left, Gemini converted fourth and ten, scored, and made a two-point try. It scored again with one fifty-five left, down six, and tried an onside kick. Miami got the ball, then turned it over. Utah's last throw missed. Miami, forty-one to thirty-five.", show: "Game 4. Gemini coached Utah against Claude's Miami. Down 14 with 6:40 left, Gemini converted 4th and 10, scored, and made a 2-point try. It scored again with 1:55 left, down 6, and tried an onside kick. Miami got the ball, then turned it over. Utah's last throw missed. Miami, 41 to 35." },
  { say: "Final tally. The A.I. coaching Miami won three of four. Grok won both of its games, the only A.I. that won with Utah. Gemini lost both.", show: "Final tally. The AI coaching Miami won 3 of 4. Grok won both of its games, the only AI that won with Utah. Gemini lost both." },
  { say: "The real game kicks off tonight at six thirty Central. Utah or Miami? Tell us in the comments.", show: "The real game kicks off tonight at 6:30 Central. Utah or Miami? Tell us in the comments." },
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
