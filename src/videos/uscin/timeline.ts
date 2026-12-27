// "We Gave USC Boise State's Playoff Spot" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen
// pick all 11 playoff games with USC as the 12 seed (run cfp-swapin-usc-1), against the same models' picks of the real bracket
// (cfp-picks-1) and of the bracket with Alabama in that spot (cfp-swapin-alabama-1). Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The first team left out of the playoff was U-S-C. So we took Boise State out, put the Trojans in, and had four A.I. models pick every game, three times each. U-S-C didn't win once. Alabama, ranked behind them, did.", show: "The first team left out of the playoff was USC. So we took Boise State out, put the Trojans in, and had 4 AI models pick every game, 3 times each. USC didn't win once. Alabama, ranked behind them, did." },
  { say: "The committee had U-S-C twelfth. But one place is saved for the top team from the smaller conferences, and that was Boise State. We changed that one place and kept the other eleven teams. Claude, GPT, Grok and Gemini saw every game of the season, up to the bracket.", show: "The committee had USC 12th. But one place is saved for the top team from the smaller conferences, and that was Boise State. We changed that one place and kept the other 11 teams. Claude, GPT, Grok and Gemini saw every game of the season, up to the bracket." },
  { say: "First game: U-S-C at Texas. On the first try, Claude and GPT both said Texas, thirty-one to twenty-four. Grok and Gemini both said Texas, thirty-one to twenty. Twelve brackets, twelve losses for U-S-C.", show: "First game: USC at Texas. On the first try, Claude and GPT both said Texas, 31 to 24. Grok and Gemini both said Texas, 31 to 20. 12 brackets, 12 losses for USC." },
  { say: "Why? Who U-S-C lost to. Claude brought up Oregon and Wisconsin. GPT brought up Indiana and Wisconsin. And Gemini said U-S-C struggled on the road against top defenses. It scored seven points at Wisconsin, and thirteen at Indiana.", show: "Why? Who USC lost to. Claude brought up Oregon and Wisconsin. GPT brought up Indiana and Wisconsin. And Gemini said USC \"struggled on the road against top defenses.\" It scored 7 points at Wisconsin, and 13 at Indiana." },
  { say: "But here's one for U-S-C fans. On one try, Gemini gave Texas credit for beating Ohio State. U-S-C beat Ohio State too. Texas won by one. U-S-C won by twelve. None of the four brought that up.", show: "But here's one for USC fans. On one try, Gemini gave Texas credit for beating Ohio State. USC beat Ohio State too. Texas won by 1. USC won by 12. None of the 4 brought that up." },
  { say: "So was U-S-C any better than Boise State? Yes. Against Boise State, these A.I. models had Texas winning by thirteen on average. Against U-S-C, by nine. And on its first try, GPT went from eighty-three percent sure of Texas, down to sixty-four.", show: "So was USC any better than Boise State? Yes. Against Boise State, these AI models had Texas winning by 13 on average. Against USC, by 9. And on its first try, GPT went from 83 percent sure of Texas, down to 64." },
  { say: "Then there's Alabama. We gave it the same spot, against the same Texas team. Alabama was ranked thirteenth, one place behind U-S-C. And it beat Texas in three of twelve brackets.", show: "Then there's Alabama. We gave it the same spot, against the same Texas team. Alabama was ranked 13th, one place behind USC. And it beat Texas in 3 of 12 brackets." },
  { say: "All three were GPT's. With Alabama, GPT picked the upset every time. With U-S-C, it never did. Why Alabama? On its first try, GPT pointed to four hundred twenty-eight points scored. U-S-C scored three hundred eighty-five.", show: "All 3 were GPT's. With Alabama, GPT picked the upset every time. With USC, it never did. Why Alabama? On its first try, GPT pointed to 428 points scored. USC scored 385." },
  { say: "With U-S-C gone in round one, the rest went the same way almost every time. Wake Forest beat Texas in all twelve. Georgia beat Wake Forest in all twelve. And Georgia won the title in eleven. Grok gave the other one to unbeaten Utah.", show: "With USC gone in round 1, the rest went the same way almost every time. Wake Forest beat Texas in all 12. Georgia beat Wake Forest in all 12. And Georgia won the title in 11. Grok gave the other one to unbeaten Utah." },
  { say: "So, did Boise State take U-S-C's spot? By the rankings, yes. But not one of these brackets had U-S-C doing anything with it.", show: "So, did Boise State take USC's spot? By the rankings, yes. But not one of these brackets had USC doing anything with it." },
  { say: "Who should have been in: U-S-C, Alabama, or Boise State? Next, we kick the two worst teams out of the NFL.", show: "Who should have been in: USC, Alabama, or Boise State? Next, we kick the 2 worst teams out of the NFL." },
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
