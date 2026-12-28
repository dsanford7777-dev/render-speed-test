// "4 AIs Re-Voted the Heisman. Then the Bowls Counted." (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen vote again on 8 Heisman races (run heisrob-1), as of vote day and then with the bowl games counting.
// Counts are over 12 ballots a round. Sources: claims.md. "Soo" in `say` is how Suh is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four A.I. models who was robbed of a Heisman. Most of their ballots said Nebraska's Soo. Then we let the bowl games count, and nine ballots out of twelve said Vince Young. Nobody said Peyton Manning.", show: "We asked 4 AI models who was robbed of a Heisman. Most of their ballots said Nebraska's Suh. Then we let the bowl games count, and 9 ballots out of 12 said Vince Young. Nobody said Peyton Manning." },
  { say: "Claude, GPT, Grok and Gemini voted again on eight real races, the winner against one player who lost. Real Heisman voters vote before the bowls, so the first round worked that way. In round two, the bowls counted. Every A.I. filled out three ballots a round.", show: "Claude, GPT, Grok and Gemini voted again on 8 real races, the winner against one player who lost. Real Heisman voters vote before the bowls, so the first round worked that way. In round 2, the bowls counted. Every AI filled out 3 ballots a round." },
  { say: "Start with two thousand five, Reggie Bush or Vince Young. Before the bowls, Bush kept his trophy on seven of twelve ballots. Then Young beat him in the Rose Bowl, with four hundred sixty-seven yards and three touchdowns. Count that game, and Young won all twelve. Grok's reason: he met the Heisman winner on the biggest stage and outplayed him.", show: "Start with 2005, Reggie Bush or Vince Young. Before the bowls, Bush kept his trophy on 7 of 12 ballots. Then Young beat him in the Rose Bowl, with 467 yards and 3 touchdowns. Count that game, and Young won all 12. Grok's reason: \"He met the Heisman winner on the biggest stage and outplayed him.\"" },
  { say: "Soo finished fourth in two thousand nine. Alabama's Mark Ingram won it. Before the bowls, ten of twelve ballots took it from Ingram and gave it to Soo. He had twenty-three tackles for loss and twelve sacks, as a defensive tackle. Gemini called fourth place a glaring oversight. Then Ingram scored twice in the title game, and Soo dropped to seven.", show: "Suh finished 4th in 2009. Alabama's Mark Ingram won it. Before the bowls, 10 of 12 ballots took it from Ingram and gave it to Suh. He had 23 tackles for loss and 12 sacks, as a defensive tackle. Gemini called fourth place \"a glaring oversight.\" Then Ingram scored twice in the title game, and Suh dropped to 7." },
  { say: "Now the one Tennessee fans want. In nineteen ninety-seven, Peyton Manning threw thirty-six touchdowns, and lost to a cornerback, Michigan's Charles Woodson. Woodson kept it on ten of twelve ballots, before the bowls and after. On the first ballots, only Claude gave it to Manning.", show: "Now the one Tennessee fans want. In 1997, Peyton Manning threw 36 touchdowns, and lost to a cornerback, Michigan's Charles Woodson. Woodson kept it on 10 of 12 ballots, before the bowls and after. On the first ballots, only Claude gave it to Manning." },
  { say: "Christian McCaffrey got the strangest result. In twenty fifteen he set the all-purpose yards record, and before the bowls, he beat Derrick Henry on ten of twelve ballots. Then he put up three hundred sixty-eight yards in the Rose Bowl, and fell to four. Henry had scored five playoff touchdowns and won the national title.", show: "Christian McCaffrey got the strangest result. In 2015 he set the all-purpose yards record, and before the bowls, he beat Derrick Henry on 10 of 12 ballots. Then he put up 368 yards in the Rose Bowl, and fell to 4. Henry had scored 5 playoff touchdowns and won the national title." },
  { say: "Larry Fitzgerald lost his bowl game and still gained votes. In two thousand three, he went from three ballots to ten. Oklahoma's Jason White, the winner, had completed thirteen of thirty-seven passes in the title game.", show: "Larry Fitzgerald lost his bowl game and still gained votes. In 2003, he went from 3 ballots to 10. Oklahoma's Jason White, the winner, had completed 13 of 37 passes in the title game." },
  { say: "Add up all eight races. With the bowls counting, six trophies change hands. Tommie Frazier takes one on all twelve ballots. Marshall Faulk and Rex Grossman get one too. Only Woodson and Henry keep theirs.", show: "Add up all 8 races. With the bowls counting, 6 trophies change hands. Tommie Frazier takes one on all 12 ballots. Marshall Faulk and Rex Grossman get one too. Only Woodson and Henry keep theirs." },
  { say: "So should the Heisman vote wait until after the bowls? Or was Manning robbed, no matter what four A.I. models say?", show: "So should the Heisman vote wait until after the bowls? Or was Manning robbed, no matter what 4 AI models say?" },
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
