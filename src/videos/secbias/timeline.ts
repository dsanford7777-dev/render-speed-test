// "SEC bias: three brackets (fair, SEC-biased, blind)" (AIRunsEverything).
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built their own 12-team College Football Playoff
// bracket for 2026, three tries each, from the season with every ranking taken out, three ways (experiments/cfp/README-secbias.md):
// fair (run cfp-norank-1: season-2026-norank/data-pack.md, prompt-norank.md), SEC-biased (run cfp-secbias-1: the same file,
// prompt-secbias.md: "a loss by a Southeastern Conference (SEC) team counts as 60% of a normal loss") and blind (run
// cfp-blind-1: season-2026-blind/data-pack.md, every team and conference name replaced by a code; prompt-blind.md).
// Every line below comes from those saved answers or those files; the sources, line by line, are in claims.md next to
// this file. Brackets shown are each AI's first try (all 36 answers were valid).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Everyone says the playoff committee favors the S-E-C. So we tested it. Four AIs. One season. Three brackets. One fair. One where we told them to favor the S-E-C. And one where they couldn't see a single team's name.", show: "Everyone says the playoff committee favors the SEC. So we tested it. 4 AIs. 1 season. 3 brackets. 1 fair. 1 where we told them to favor the SEC. And 1 where they couldn't see a single team's name." },
  { say: "Here's the setup. The same nine hundred and one games. No rankings. No polls. Bracket one: judge it straight. Bracket two: one rule. A loss by an S-E-C team counts as only sixty percent of a loss. Bracket three: every team, and every conference, hidden behind a code.", show: "Here's the setup. The same 901 games. No rankings. No polls. Bracket 1: judge it straight. Bracket 2: one rule. A loss by an SEC team counts as only 60% of a loss. Bracket 3: every team, and every conference, hidden behind a code." },
  { say: "Bracket one is our no-rankings run. Three tries per AI, every time. You'll see each AI's first.", show: "Bracket 1 is our no-rankings run. 3 tries per AI, every time. You'll see each AI's first." },
  { say: "The fair bracket first. Across all twelve answers, S-E-C teams took thirty-five playoff spots. Georgia made all twelve. Alabama made one.", show: "The fair bracket first. Across all 12 answers, SEC teams took 35 playoff spots. Georgia made all 12. Alabama made 1." },
  { say: "Now, the S-E-C rule. Thirty-five became forty-three. The biggest winner: Alabama. Nine and three. Its three losses now counted as one point eight. In once before. Now, in ten of twelve.", show: "Now, the SEC rule. 35 became 43. The biggest winner: Alabama. 9 and 3. Its 3 losses now counted as 1.8. In once before. Now, in 10 of 12." },
  { say: "GPT said it plainly: without the rule, Alabama would be outside its twelve. Its closest call was Alabama, or Boise State, the Pac-Twelve champion. Alabama got the spot.", show: "GPT said it plainly: without the rule, Alabama would be outside its 12. Its closest call was Alabama, or Boise State, the Pac-12 champion. Alabama got the spot." },
  { say: "Tennessee moved too. In the fair bracket, the AIs had it ninth, tenth, or out. With the rule, three of the four made it the five seed. That's a home playoff game.", show: "Tennessee moved too. In the fair bracket, the AIs had it ninth, tenth, or out. With the rule, 3 of the 4 made it the 5 seed. That's a home playoff game." },
  { say: "Grok changed the most. Its fair bracket had five teams from the smaller conferences. With the rule, it cut all five. In came three S-E-C teams: Tennessee, Texas, and Alabama.", show: "Grok changed the most. Its fair bracket had 5 teams from the smaller conferences. With the rule, it cut all 5. In came 3 SEC teams: Tennessee, Texas, and Alabama." },
  { say: "Claude went the other way. With the rule on, it dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama.", show: "Claude went the other way. With the rule on, it dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama." },
  { say: "But the rule couldn't move Utah. Unbeaten Utah stayed number one in eleven of twelve. Grok's reason: a true zero still beat a discounted point six loss.", show: "But the rule couldn't move Utah. Unbeaten Utah stayed number 1 in 11 of 12. Grok's reason: \"a true zero still beat a discounted 0.6 loss.\"" },
  { say: "Now, the blind bracket. No names. Georgia became Team one twenty. The S-E-C became Conference E. And the AIs were told not to guess.", show: "Now, the blind bracket. No names. Georgia became Team 120. The SEC became Conference E. And the AIs were told not to guess." },
  { say: "With the names gone, S-E-C teams took twenty-nine spots. Six fewer than the fair bracket. Tennessee went from eleven brackets to eight. Texas, eleven to nine. Alabama, zero.", show: "With the names gone, SEC teams took 29 spots. 6 fewer than the fair bracket. Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0." },
  { say: "Georgia still made all twelve. Gemini never knew it was Georgia. It still said Team one twenty dominated the strongest conference.", show: "Georgia still made all 12. Gemini never knew it was Georgia. It still said Team 120 \"dominated the strongest conference.\"" },
  { say: "And the champion? Fair: Utah six, Georgia six. With the rule: Georgia seven. Blind: six and six, again.", show: "And the champion? Fair: Utah 6, Georgia 6. With the rule: Georgia 7. Blind: 6 and 6, again." },
  { say: "So, a sixty percent discount bought the S-E-C eight more spots. Hiding the names left it with six fewer. The real playoff starts December eighteenth. Which bracket looks most like the committee's?", show: "So, a 60% discount bought the SEC 8 more spots. Hiding the names left it with 6 fewer. The real playoff starts December 18. Which bracket looks most like the committee's?" },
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
