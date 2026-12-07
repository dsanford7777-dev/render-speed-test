// "Four AIs pick the playoff" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each got the
// same file on the 2026 college football season (experiments/cfp/season-2026/data-pack.md: all 901 games, the final
// rankings, the real committee's bracket) and the same instructions (experiments/cfp/prompt.md), three tries each.
// Every line below comes from their saved answers (experiments/runs/cfp-bracket-1) or from the data pack; the sources,
// line by line, are in claims.md next to this file. The video shows each AI's first complete answer.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We gave four AIs the entire college football season, and told each one: pick your own playoff. None of them picked Alabama. And one threw out a team the rules say has to be in.", show: "We gave 4 AIs the entire college football season, and told each one: pick your own playoff. None of them picked Alabama. And one threw out a team the rules say has to be in." },
  { say: "Here's the setup. Every AI got the same file. All nine hundred and one games of the twenty twenty-six season, the final rankings, and the committee's real bracket.", show: "Here's the setup. Every AI got the same file. All 901 games of the 2026 season, the final rankings, and the committee's real bracket." },
  { say: "Then, one job. You are the selection committee now. Build your own twelve-team bracket. Agree with the committee... or break its rules.", show: "Then, one job. You are the selection committee now. Build your own 12-team bracket. Agree with the committee... or break its rules." },
  { say: "Same question, three times each. You'll see each AI's first complete answer.", show: "Same question, 3 times each. You'll see each AI's first complete answer." },
  { say: "First, the real bracket. Georgia, Utah, Notre Dame and Wake Forest get a week off. Texas, with three losses, is the five seed.", show: "First, the real bracket. Georgia, Utah, Notre Dame and Wake Forest get a week off. Texas, with 3 losses, is the 5 seed." },
  { say: "Indiana won the Big Ten... and still has to play on the road, at BYU. And the first two teams left out: USC, and Alabama.", show: "Indiana won the Big Ten... and still has to play on the road, at BYU. And the first 2 teams left out: USC, and Alabama." },
  { say: "GPT went after the rulebook. One spot is reserved for the highest-ranked team from the six smaller conferences. This year, that's Boise State.", show: "GPT went after the rulebook. One spot is reserved for the highest-ranked team from the 6 smaller conferences. This year, that's Boise State." },
  { say: "GPT cut them, and gave the last spot to USC. Its reason: USC beat UCLA, Ohio State and Washington. Boise State lost at home to San Diego State.", show: "GPT cut them, and gave the last spot to USC. Its reason: USC beat UCLA, Ohio State and Washington. Boise State lost at home to San Diego State." },
  { say: "It also moved Indiana from ninth, up to fifth. And it made that Boise State swap in two of its three tries.", show: "It also moved Indiana from ninth, up to fifth. And it made that Boise State swap in 2 of its 3 tries." },
  { say: "Grok kept the committee's twelve teams... and tore up the order. Texas, the committee's five seed, fell to twelfth. Dead last.", show: "Grok kept the committee's 12 teams... and tore up the order. Texas, the committee's 5 seed, fell to twelfth. Dead last." },
  { say: "Its whole explanation: ten and three, solid, but lost conference title. Tennessee fell from sixth to eleventh. Texas Tech jumped from tenth to fifth.", show: "Its whole explanation: \"10-3, solid but lost conference title.\" Tennessee fell from sixth to eleventh. Texas Tech jumped from tenth to fifth." },
  { say: "So in Grok's bracket, round one is Texas... at Texas Tech. And on its next two tries, Grok dropped Boise State for USC, too.", show: "So in Grok's bracket, round 1 is Texas... at Texas Tech. And on its next 2 tries, Grok dropped Boise State for USC, too." },
  { say: "Gemini called its own bracket chalky. Same twelve teams. Same top four. But it dropped Texas from fifth to tenth.", show: "Gemini called its own bracket \"chalky.\" Same 12 teams. Same top 4. But it dropped Texas from fifth to tenth." },
  { say: "Quote: A ten and three team that lost its conference title game by seventeen should not be seeded ahead of an eleven and two power conference champion.", show: "Quote: \"A 10-3 team that lost its conference title game by 17 should not be seeded ahead of a 11-2 power conference champion.\"" },
  { say: "That champion is Indiana. Gemini moved it up to sixth, with a home game.", show: "That champion is Indiana. Gemini moved it up to sixth, with a home game." },
  { say: "Claude's first answer hit its length limit and stopped mid-sentence. So this is its second.", show: "Claude's first answer hit its length limit and stopped mid-sentence. So this is its second." },
  { say: "Same twelve teams. But it put unbeaten Utah at number one, ahead of Georgia. And it flipped one game: Indiana hosts BYU.", show: "Same 12 teams. But it put unbeaten Utah at number 1, ahead of Georgia. And it flipped one game: Indiana hosts BYU." },
  { say: "In that answer, Claude picked Utah to win it all. The other three picked Georgia.", show: "In that answer, Claude picked Utah to win it all. The other 3 picked Georgia." },
  { say: "Now, the part all four agreed on. Twelve answers. Alabama made the playoff in zero of them.", show: "Now, the part all 4 agreed on. 12 answers. Alabama made the playoff in 0 of them." },
  { say: "All four gave Indiana a home game. None seeded Texas higher than the committee did. And not one answer matched the committee's order.", show: "All 4 gave Indiana a home game. None seeded Texas higher than the committee did. And not one answer matched the committee's order." },
  { say: "The real games start December eighteenth. So... who got it right? The committee... or one of these four?", show: "The real games start December 18. So... who got it right? The committee... or one of these 4?" },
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
