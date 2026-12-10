// "Four AIs pick every game of the playoff" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen each got the same file on the 2026 college football season (all 901 games, the committee's final ranking and
// its 12 seeds) and the same instructions (experiments/cfp/prompt-picks.md): pick the winner, the score and a 50 to 100
// confidence for all 11 games of the real 2026-27 playoff, before any is played. Three tries each; each AI's first try
// is its official set of picks (README-picks.md, written before the run); all twelve tries were valid.
// Every line below comes from their saved answers (experiments/runs/cfp-picks-1/<model>/try-N.json), from the season file
// they were given (experiments/cfp/season-2026/data-pack.md) or from the real bracket (experiments/cfp/picks-2026.json);
// the sources, line by line, are in claims.md next to this file. Every score is an AI's pick, not a result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs just picked every game of the College Football Playoff, before a single one is played. Three of them picked the exact same score for the first game. And only one of them picked against Georgia.", show: "4 AIs just picked every game of the College Football Playoff, before a single one is played. 3 of them picked the exact same score for the first game. And only 1 of them picked against Georgia." },
  { say: "Here's the setup. Every AI got the same file as in our first playoff video. All nine hundred and one games of the season, the committee's rankings, and the real twelve-team bracket.", show: "Here's the setup. Every AI got the same file as in our first playoff video. All 901 games of the season, the committee's rankings, and the real 12-team bracket." },
  { say: "The job: pick the winner and the score of all eleven games, and say how sure you are. Three tries each. The first try is the official pick, and we'll score it, round by round, as the real games are played.", show: "The job: pick the winner and the score of all 11 games, and say how sure you are. 3 tries each. The first try is the official pick, and we'll score it, round by round, as the real games are played." },
  { say: "Round one. Three games, no argument. All four AIs take Tennessee over Iowa, Texas over Boise State, and Miami over Texas Tech. The home team, every time.", show: "Round 1. 3 games, no argument. All 4 AIs take Tennessee over Iowa, Texas over Boise State, and Miami over Texas Tech. The home team, every time." },
  { say: "The other game opens the playoff: Indiana at BYU. GPT, Grok and Gemini take BYU. Claude takes Indiana, in all three of its tries.", show: "The other game opens the playoff: Indiana at BYU. GPT, Grok and Gemini take BYU. Claude takes Indiana, in all 3 of its tries." },
  { say: "BYU didn't lose a home game all season, and one of those wins was over Notre Dame. Claude's case for Indiana: it outscored its opponents by two hundred twenty-eight points. BYU, by one fifty-six.", show: "BYU didn't lose a home game all season, and one of those wins was over Notre Dame. Claude's case for Indiana: it outscored its opponents by 228 points. BYU, by 156." },
  { say: "And the score? Claude, GPT and Grok all wrote twenty-seven, twenty-four. Across all twelve tries, that score came up eight times.", show: "And the score? Claude, GPT and Grok all wrote 27-24. Across all 12 tries, that score came up 8 times." },
  { say: "Quarterfinals. Utah, Notre Dame and Georgia win, in every bracket and every try. The one split is the Rose Bowl. Three AIs keep Wake Forest. GPT takes Texas, thirty to twenty-seven.", show: "Quarterfinals. Utah, Notre Dame and Georgia win, in every bracket and every try. The one split is the Rose Bowl. 3 AIs keep Wake Forest. GPT takes Texas, 30-27." },
  { say: "Semifinals. Georgia wins the Orange Bowl, twelve tries out of twelve. The Sugar Bowl splits two and two. Claude and Grok take unbeaten Utah. GPT and Gemini take Notre Dame.", show: "Semifinals. Georgia wins the Orange Bowl, 12 tries out of 12. The Sugar Bowl splits 2 and 2. Claude and Grok take unbeaten Utah. GPT and Gemini take Notre Dame." },
  { say: "Gemini called that game nearly a coin flip. Then it wrote that it picked no upsets. Notre Dame is the three seed. Utah is the two.", show: "Gemini called that game nearly a coin flip. Then it wrote that it picked no upsets. Notre Dame is the 3 seed. Utah is the 2." },
  { say: "The title game, in Las Vegas. Claude, GPT and Gemini all crown Georgia. Grok is the only one that doesn't. Its champion: Utah, twenty-eight to twenty-four over Georgia.", show: "The title game, in Las Vegas. Claude, GPT and Gemini all crown Georgia. Grok is the only one that doesn't. Its champion: Utah, 28-24 over Georgia." },
  { say: "Its whole reason: Utah best record. And across all twelve tries, that's the only time Utah won it. Georgia won the other eleven.", show: "Its whole reason: “Utah best record.” And across all 12 tries, that's the only time Utah won it. Georgia won the other 11." },
  { say: "How sure are they? Not very. No official pick goes above eighty-five out of a hundred. The title game? Fifty-five to sixty-five.", show: "How sure are they? Not very. No official pick goes above 85 out of 100. The title game? 55 to 65." },
  { say: "The first game is Indiana at BYU, Friday, December eighteenth. After every round, we'll score all four. So... who's your champion?", show: "The first game is Indiana at BYU, Friday, December 18. After every round, we'll score all 4. So... who's your champion?" },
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
