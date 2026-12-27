// BowlBoard: the narration, written by experiments/cfp/bowlboard_video.py (run it again to change it).
// Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models picked every bowl game outside the playoff, before the first kickoff. Twenty-one are done. And Grok is losing to a rule a ten-year-old could use: take the team with the better record.", show: "4 AI models picked every bowl game outside the playoff, before the first kickoff. 21 are done. And Grok is losing to a rule a 10-year-old could use: take the team with the better record." },
  { say: "Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines. One point for every winner. Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins.", show: "Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines. 1 point for every winner. Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins." },
  { say: "The rule has twelve right. Grok has nine. Here's the strange part. Grok said it weighed team records most heavily. In eighteen of the twenty-one games, it made the exact pick the rule made. Three times, it broke away. Liberty. Central Michigan. Minnesota. All three lost. Stick to the rule, and Grok has twelve too.", show: "The rule has 12 right. Grok has 9. Here's the strange part. Grok said it weighed team records most heavily. In 18 of the 21 games, it made the exact pick the rule made. 3 times, it broke away. Liberty. Central Michigan. Minnesota. All 3 lost. Stick to the rule, and Grok has 12 too." },
  { say: "Each A.I. also ranked its picks, surest first. Grok's top two were Toledo and U-T-S-A, both eleven and two. Toledo lost to Georgia Southern, twenty-one to thirteen. U-T-S-A lost to Air Force, thirty-one to seven.", show: "Each AI also ranked its picks, surest first. Grok's top 2 were Toledo and UTSA, both 11-2. Toledo lost to Georgia Southern, 21-13. UTSA lost to Air Force, 31-7." },
  { say: "The others saw those coming. Georgia Southern was the upset special for GPT and Gemini. Gemini's reason: it played a much tougher schedule. And only Claude had Air Force. It looked past the records, at the scoring margin.", show: "The others saw those coming. Georgia Southern was the upset special for GPT and Gemini. Gemini's reason: it played a much tougher schedule. And only Claude had Air Force. It looked past the records, at the scoring margin." },
  { say: "But five games fooled all four A.I. models, and the rule too. North Carolina and Illinois were both six and six, and they played in Charlotte. Every A.I. took North Carolina. Illinois won by twenty-one. They all had South Alabama, too. Fresno State won by thirty-one.", show: "But 5 games fooled all 4 AI models, and the rule too. North Carolina and Illinois were both 6-6, and they played in Charlotte. Every AI took North Carolina. Illinois won by 21. They all had South Alabama, too. Fresno State won by 31." },
  { say: "So here's the board. Grok, nine. GPT, twelve, tied with the rule. Claude and Gemini, thirteen. One game better than the ten-year-old. Claude is first on the tiebreaker, because on Saturday night it was the only one that had U-C-F over Minnesota.", show: "So here's the board. Grok, 9. GPT, 12, tied with the rule. Claude and Gemini, 13. 1 game better than the 10-year-old. Claude is first on the tiebreaker, because on Saturday night it was the only one that had UCF over Minnesota." },
  { say: "Fifteen bowls are left, through January second. Would you trust an A.I., or just take the better record? Next, four A.I. models build the same country.", show: "15 bowls are left, through Jan. 2. Would you trust an AI, or just take the better record? Next, 4 AI models build the same country." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 12.67], [13.02, 25.68], [26.03, 44.7], [45.05, 59.38], [59.73, 72.4], [72.75, 88.75], [89.1, 104.43], [104.78, 113.45]];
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
