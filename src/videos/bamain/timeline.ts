// "We Put Alabama in Boise State's Playoff Spot" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen pick all 11 playoff games with Alabama as the 12 seed (run cfp-swapin-alabama-1), against the same models' picks
// of the real bracket (run cfp-picks-1). All 24 answers were valid. Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We took Boise State out of the playoff and put Alabama in. Then four A.I. models picked the whole thing again. Three of them still had Alabama losing its first game. GPT gave Alabama one win, and nothing more.", show: "We took Boise State out of the playoff and put Alabama in. Then 4 AI models picked the whole thing again. 3 of them still had Alabama losing its first game. GPT gave Alabama 1 win, and nothing more." },
  { say: "Here's the setup. Boise State got in automatically, as the top team from the smaller conferences. We gave that twelve seed to Alabama and kept the other eleven teams. Claude, GPT, Grok and Gemini saw every game of the season, up to the bracket, and picked all eleven playoff games. Three tries each.", show: "Here's the setup. Boise State got in automatically, as the top team from the smaller conferences. We gave that 12 seed to Alabama and kept the other 11 teams. Claude, GPT, Grok and Gemini saw every game of the season, up to the bracket, and picked all 11 playoff games. 3 tries each." },
  { say: "First game: Alabama at Texas. With Boise State in that spot, Texas won in all twelve brackets. With Alabama, Texas still won nine.", show: "First game: Alabama at Texas. With Boise State in that spot, Texas won in all 12 brackets. With Alabama, Texas still won 9." },
  { say: "Claude took Texas every time. It kept bringing up who beat Alabama: Georgia, Tennessee and Auburn.", show: "Claude took Texas every time. It kept bringing up who beat Alabama: Georgia, Tennessee and Auburn." },
  { say: "Gemini took Texas every time too. On its first try, it called Alabama a team that stumbled late. Alabama lost its last game to Auburn, thirty to twenty-three.", show: "Gemini took Texas every time too. On its first try, it called Alabama a team that \"stumbled late.\" Alabama lost its last game to Auburn, 30 to 23." },
  { say: "So did Grok. But on its first try, the reason was a Texas win over Alabama. That game never happened. They didn't play each other this season.", show: "So did Grok. But on its first try, the reason was a Texas win over Alabama. That game never happened. They didn't play each other this season." },
  { say: "GPT is the one that believed. Alabama twenty-seven, Texas twenty-four. It picked that exact score three times in a row. On its first try, it pointed to Alabama's scoring, and to Texas having three losses. Alabama has three losses too.", show: "GPT is the one that believed. Alabama 27, Texas 24. It picked that exact score 3 times in a row. On its first try, it pointed to Alabama's scoring, and to Texas having 3 losses. Alabama has 3 losses too." },
  { say: "But how sure was it? Fifty-four percent. Then fifty-three. Then fifty-two. That's a coin flip.", show: "But how sure was it? 54 percent. Then 53. Then 52. That's a coin flip." },
  { say: "So GPT sends Alabama to the Rose Bowl, against Wake Forest. And that's where it ends. Wake Forest by three. Wake Forest by three. Wake Forest by three.", show: "So GPT sends Alabama to the Rose Bowl, against Wake Forest. And that's where it ends. Wake Forest by 3. Wake Forest by 3. Wake Forest by 3." },
  { say: "Twelve brackets, and Alabama never makes a semifinal.", show: "12 brackets, and Alabama never makes a semifinal." },
  { say: "It does make a closer game, though. When these A.I. models had Texas beating Boise State, it was by thirteen points on average. Beating Alabama, about seven. In the real game, Texas beat Boise State by twenty-six.", show: "It does make a closer game, though. When these AI models had Texas beating Boise State, it was by 13 points on average. Beating Alabama, about 7. In the real game, Texas beat Boise State by 26." },
  { say: "And the champion? Georgia, in all twelve. The same Georgia that already beat Alabama in October.", show: "And the champion? Georgia, in all 12. The same Georgia that already beat Alabama in October." },
  { say: "So, did Boise State take Alabama's spot? Not exactly. U-S-C was ranked one place higher, so Alabama wasn't even next in line.", show: "So, did Boise State take Alabama's spot? Not exactly. USC was ranked one place higher, so Alabama wasn't even next in line." },
  { say: "Who would you rather see in that game: Alabama, or Boise State? Next, we give the spot to U-S-C.", show: "Who would you rather see in that game: Alabama, or Boise State? Next, we give the spot to USC." },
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
