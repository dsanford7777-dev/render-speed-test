// "4 AIs Ran the All-Time Playoff. Then We Hid the Names." (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen pick a four-team playoff of 1995 Nebraska, 2001 Miami, 2019 LSU and 2020 Alabama (run alltime-1), with
// the names on, then with the names, years and players hidden. Try 1 is shown; counts are over 12 tries. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We put four of the best college football teams ever in one playoff, and asked four A.I. models who wins. Not one picked Nebraska. Then we hid the team names. The winner, eight times out of twelve? Nebraska.", show: "We put 4 of the best college football teams ever in one playoff, and asked 4 AI models who wins. Not one picked Nebraska. Then we hid the team names. The winner, 8 times out of 12? Nebraska." },
  { say: "The field: nineteen ninety-five Nebraska, two thousand one Miami, twenty nineteen LSU and twenty twenty Alabama. All undefeated. All national champions. Claude, GPT, Grok and Gemini read the same season stats and scores, and got three tries each. Today's rules, neutral field. We seeded it by average winning margin, so Nebraska is the one seed, against LSU.", show: "The field: 1995 Nebraska, 2001 Miami, 2019 LSU and 2020 Alabama. All undefeated. All national champions. Claude, GPT, Grok and Gemini read the same season stats and scores, and got 3 tries each. Today's rules, neutral field. We seeded it by average winning margin, so Nebraska is the 1 seed, against LSU." },
  { say: "On the first try, with the names on, all four sent Nebraska home in the first round. Grok had LSU by three touchdowns, forty-two to twenty-one. Its reason: modern athleticism and S-E-C strength.", show: "On the first try, with the names on, all 4 sent Nebraska home in the first round. Grok had LSU by 3 touchdowns, 42-21. Its reason: \"modern athleticism and SEC strength.\"" },
  { say: "The title? They split. GPT took LSU and Joe Burrow. Gemini took Miami, for a secondary led by Ed Reed and Sean Taylor. Claude and Grok took Alabama.", show: "The title? They split. GPT took LSU and Joe Burrow. Gemini took Miami, for a secondary led by Ed Reed and Sean Taylor. Claude and Grok took Alabama." },
  { say: "But look at Claude's reason. Alabama beat LSU, fifty-five to seventeen, that season. True. Except that was the next LSU team, after Burrow left. That one finished five and five.", show: "But look at Claude's reason. \"Alabama beat LSU 55-17 that season.\" True. Except that was the next LSU team, after Burrow left. That one finished 5 and 5." },
  { say: "So we took off the names and the years. Same stats, same scores. Judge only the numbers.", show: "So we took off the names and the years. Same stats, same scores. Judge only the numbers." },
  { say: "With names, LSU beat Nebraska in eleven of twelve tries. Without them, Nebraska beat LSU in ten of twelve.", show: "With names, LSU beat Nebraska in 11 of 12 tries. Without them, Nebraska beat LSU in 10 of 12." },
  { say: "And GPT and Grok both switched their champion to Nebraska, and stayed there on every try. What they saw was a team that won by almost thirty-nine points a game, and ran for four hundred and ten yards a game. Grok's reason: a relentless rush.", show: "And GPT and Grok both switched their champion to Nebraska, and stayed there on every try. What they saw was a team that won by almost 39 points a game, and ran for 410 yards a game. Grok's reason: a \"relentless rush.\"" },
  { say: "Not everyone did. Claude moved to Miami, for a defense that gave up under ten points a game. Gemini left Miami for LSU.", show: "Not everyone did. Claude moved to Miami, for a defense that gave up under 10 points a game. Gemini left Miami for LSU." },
  { say: "And Alabama? Five titles in twelve tries with the name on. Without it, zero. Grok said Miami's defense would smother it.", show: "And Alabama? 5 titles in 12 tries with the name on. Without it, 0. Grok said Miami's defense would \"smother\" it." },
  { say: "Now, did hiding the names fool them? No. We asked separately who these teams were, and on the first try, every A.I. got all four right. They could tell. But told to stick to the numbers, they picked differently.", show: "Now, did hiding the names fool them? No. We asked separately who these teams were, and on the first try, every AI got all 4 right. They could tell. But told to stick to the numbers, they picked differently." },
  { say: "The case against Nebraska came from Gemini. Today's rules favor the pass. LSU threw for four hundred yards a game. Nebraska threw for a hundred and fifty-two.", show: "The case against Nebraska came from Gemini. Today's rules favor the pass. LSU threw for 400 yards a game. Nebraska threw for 152." },
  { say: "So who wins it: Burrow and LSU, or the Nebraska team that no A.I. picked by name?", show: "So who wins it: Burrow and LSU, or the Nebraska team that no AI picked by name?" },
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
