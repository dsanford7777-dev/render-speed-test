// BowlBoard: the narration, written by experiments/cfp/bowlboard_video.py (run it again to change it).
// TEST RESULTS from /tmp/test-results.json. Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Twenty-one bowl games are done. Four A.I.s picked all thirty-six before the first kickoff. Four games fooled all four. And Grok is on top.", show: "21 bowl games are done. 4 AIs picked all 36 before the first kickoff. 4 games fooled all 4. And Grok is on top." },
  { say: "The rules: one point for every winner it got right. Each A.I. also ranked its picks from most sure to least. That breaks ties. And we score one more player: just take the team with the better record.", show: "The rules: 1 point for every winner it got right. Each AI also ranked its picks from most sure to least. That breaks ties. And we score one more player: just take the team with the better record." },
  { say: "First, the games nobody saw coming. Fresno State beat South Alabama, thirty-eight, seven. Then Middle Tennessee beat App State, forty-one, twelve. And U-Conn beat Florida Atlantic, forty-two, seventeen. All four A.I.s had the other team, every time. Plus one more on the board.", show: "First, the games nobody saw coming. Fresno State beat South Alabama, 38-7. Then Middle Tennessee beat App State, 41-12. And UConn beat Florida Atlantic, 42-17. All 4 AIs had the other team, every time. Plus 1 more on the board." },
  { say: "Each A.I. also called one upset special. Claude: Central Michigan over Marshall. Marshall won. GPT: Georgia Southern over Toledo. Toledo won. Grok: Jacksonville State over Louisiana. It happened, thirty-nine, sixteen. Gemini: Georgia Southern over Toledo. Toledo won.", show: "Each AI also called one upset special. Claude: Central Michigan over Marshall. Marshall won. GPT: Georgia Southern over Toledo. Toledo won. Grok: Jacksonville State over Louisiana. It happened, 39-16. Gemini: Georgia Southern over Toledo. Toledo won." },
  { say: "So, after twenty-one bowls: Grok and Gemini are tied at fourteen right out of twenty-one. The tiebreaker is confidence points, and Grok has more, so it's in first. GPT has thirteen. Claude has twelve. And just picking the team with the better record? fifteen. That beats all four A.I.s.", show: "So, after 21 bowls: Grok and Gemini are tied at 14 right out of 21. The tiebreaker is confidence points, and Grok has more, so it's in first. GPT has 13. Claude has 12. And just picking the team with the better record? 15. That beats all 4 AIs." },
  { say: "Fifteen bowls to go, starting with the Military Bowl, December twenty-eighth. We'll post the final leaderboard after the last one, January second. Who do you think finishes first?", show: "15 bowls to go, starting with the Military Bowl, Dec. 28. We'll post the final leaderboard after the last one, Jan. 2. Who do you think finishes first?" },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 8.67], [9.02, 21.68], [22.03, 37.7], [38.05, 50.72], [51.07, 68.07], [68.42, 78.08]];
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
