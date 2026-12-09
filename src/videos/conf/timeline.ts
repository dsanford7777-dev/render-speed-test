// "4 AIs rank the conferences" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were
// each given every game of the 2026 college football season (experiments/cfp/conf-2026/data-pack.md: 901 games, results
// only; no polls, rankings, playoff picks or odds) and asked to rank the ten conferences from toughest to least tough,
// to defend their number 1 and to give the best case against it (experiments/cfp/prompt-conference.md). Three tries
// each: runs conf-toughest-1 (Claude) and conf-toughest-1b (GPT, Grok, Gemini), the same prompt in both. The video
// shows each AI's first answer; the other tries are only counted ("12 answers"). The idea came from a viewer's comment.
// Every line below comes from the saved answers or from the data pack; the sources, line by line, are in claims.md.
// A ranking here is an AI's opinion from the results, not an official standing.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Which conference is the toughest in college football? We gave four AIs every game of the season. No polls. No rankings. All four gave the same answer. Then we made each one argue against it.", show: "Which conference is the toughest in college football? We gave 4 AIs every game of the season. No polls. No rankings. All 4 gave the same answer. Then we made each one argue against it." },
  { say: "Here's the setup. This one came from a viewer. Every AI got the same file: all nine hundred and one games of the season. Who played who, and the score. Just the results. The job: rank all ten conferences, toughest to weakest. We asked three times. You'll see each AI's first answer.", show: "Here's the setup. This one came from a viewer. Every AI got the same file: all 901 games of the season. Who played who, and the score. Just the results. The job: rank all 10 conferences, toughest to weakest. We asked 3 times. You'll see each AI's first answer." },
  { say: "Claude. GPT. Grok. Gemini. Number one on every list: the S-E-C. Twelve answers in all. The S-E-C was first in all twelve.", show: "Claude. GPT. Grok. Gemini. Number 1 on every list: the SEC. 12 answers in all. The SEC was first in all 12." },
  { say: "And all four pointed at the same number. Against top-division teams from other conferences, the S-E-C went thirty-one and three. Eight and one against the A-C-C. Three and one against the Big Twelve. Two and one against the Big Ten.", show: "And all 4 pointed at the same number. Against top-division teams from other conferences, the SEC went 31 and 3. 8 and 1 against the ACC. 3 and 1 against the Big 12. 2 and 1 against the Big Ten." },
  { say: "The next three spots matched too. Big Twelve, second. Big Ten, third. A-C-C, fourth. Four AIs. The same top four, in the same order.", show: "The next 3 spots matched too. Big 12, second. Big Ten, third. ACC, fourth. 4 AIs. The same top 4, in the same order." },
  { say: "But we also made each AI give the best case against its own pick. Claude went after the bottom of the S-E-C. Vanderbilt, Arkansas, and Texas A and M all finished four and eight.", show: "But we also made each AI give the best case against its own pick. Claude went after the bottom of the SEC. Vanderbilt, Arkansas, and Texas A&M all finished 4 and 8." },
  { say: "Grok said the Big Twelve has the only unbeaten champion. Utah. Thirteen and oh. And BYU beat Notre Dame.", show: "Grok said the Big 12 has the only unbeaten champion. Utah. 13 and 0. And BYU beat Notre Dame." },
  { say: "Gemini said fourteen of the S-E-C's wins came against lower-division teams. And when the Big Twelve's champion played an S-E-C team, Utah won forty-three to ten.", show: "Gemini said 14 of the SEC's wins came against lower-division teams. And when the Big 12's champion played an SEC team, Utah won 43 to 10." },
  { say: "And GPT? Asked for the case against the S-E-C, it made the case for the S-E-C. Forty-five and three outside the league.", show: "And GPT? Asked for the case against the SEC, it made the case for the SEC. 45 and 3 outside the league." },
  { say: "So where do they split? Who has the best top three? Claude and Grok said the S-E-C. Georgia, Tennessee, and Texas: thirty-two and six. GPT and Gemini said the Big Twelve. Utah, Texas Tech, and BYU: thirty-four and four.", show: "So where do they split? Who has the best top 3? Claude and Grok said the SEC. Georgia, Tennessee, and Texas: 32 and 6. GPT and Gemini said the Big 12. Utah, Texas Tech, and BYU: 34 and 4." },
  { say: "Who's the deepest, top to bottom? Three different answers. Claude said the Big Twelve. GPT said the Big Ten. Grok and Gemini said the S-E-C. Grok's reason: no S-E-C team finished worse than four and eight. The same record Claude called a weakness.", show: "Who's the deepest, top to bottom? 3 different answers. Claude said the Big 12. GPT said the Big Ten. Grok and Gemini said the SEC. Grok's reason: no SEC team finished worse than 4 and 8. The same record Claude called a weakness." },
  { say: "And last place? Three AIs said the Mac. Seven and thirty against top-division teams from other leagues. Claude said Conference USA. Six and twenty-four.", show: "And last place? 3 AIs said the MAC. 7 and 30 against top-division teams from other leagues. Claude said Conference USA. 6 and 24." },
  { say: "One more split. Eight of the twelve answers had the Big Twelve second. Four had the Big Ten.", show: "One more split. 8 of the 12 answers had the Big 12 second. 4 had the Big Ten." },
  { say: "So... four AIs, twelve answers, one conference on top. Are they right about the S-E-C? And who's your number two?", show: "So... 4 AIs, 12 answers, one conference on top. Are they right about the SEC? And who's your number 2?" },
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
