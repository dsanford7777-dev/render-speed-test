// "We asked four AIs to grade every new college football head coach" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1
// Terra, Grok 4.7 and Gemini 4 Hydrogen were each given the same sheet (experiments/cfp/hires-2026/data-pack.md: the 14
// FBS head-coach hires announced by December 10, 2026, every line found word for word in a saved source) and asked for
// a letter grade, A+ to F, for each hire's FIT, plus the best hire, the worst hire and the biggest gamble
// (experiments/cfp/prompt-hires.md). Three tries each: run hires-1, 12 of 12 valid. The video shows each AI's first
// answer; the other tries are only counted ("across all 12"). A grade here is an AI's opinion on the sheet, not the
// channel's: there is no host verdict.
// Every line below comes from the saved answers or from the sheet; the sources, line by line, are in claims.md.
// Glenn Schumann's name is shown, never spoken (the voice could trip on it); Tim Tyrrell's too.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Philip Rivers is a college head coach now. So is Ron Rivera. And Bobby Petrino is back. We gave four AIs every new head coach at college football's top level and asked for a letter grade. Those three names all landed in the bottom four.", show: "Philip Rivers is a college head coach now. So is Ron Rivera. And Bobby Petrino is back. We gave 4 AIs every new head coach at college football's top level and asked for a letter grade. Those 3 names all landed in the bottom 4." },
  { say: "Same sheet for every AI. Fourteen hires, all announced by December tenth. Each coach's record, last job and ties to the school. Every line checked against a source. No outside grades. No contracts. One instruction: grade the fit, not the name.", show: "Same sheet for every AI. 14 hires, all announced by December 10th. Each coach's record, last job and ties to the school. Every line checked against a source. No outside grades. No contracts. One instruction: grade the fit, not the name." },
  { say: "Start at the bottom. You-tep hired Bobby Petrino. One hundred thirty-seven wins as a college head coach. But he is sixty-five. Arkansas fired him in twenty twelve. Last year, as Arkansas's interim coach, he lost all seven games. Claude: D minus. GPT: D plus. Grok: D plus. Gemini: C minus. Three of the four AIs called it the worst hire on the list.", show: "Start at the bottom. UTEP hired Bobby Petrino. 137 wins as a college head coach. But he is 65. Arkansas fired him in 2012. Last year, as Arkansas's interim coach, he lost all 7 games. Claude: D-. GPT: D+. Grok: D+. Gemini: C-. 3 of the 4 AIs called it the worst hire on the list." },
  { say: "The fourth AI had a different pick. Philip Rivers. NC State's old quarterback. Nearly sixty-four thousand passing yards in the N-F-L. His entire coaching record: six seasons at a high school in Alabama. Claude: C minus. GPT: C minus. Grok: C plus. Gemini: D minus, and the worst hire on its list. Gemini said the hire relies entirely on nostalgia.", show: "The 4th AI had a different pick. Philip Rivers. NC State's old quarterback. Nearly 64,000 passing yards in the NFL. His entire coaching record: 6 seasons at a high school in Alabama. Claude: C-. GPT: C-. Grok: C+. Gemini: D-, and the worst hire on its list. Gemini said the hire relies entirely on nostalgia." },
  { say: "Three of the four also called Rivers the biggest gamble. GPT said he could become a magnetic program-builder at his alma mater, or his complete lack of college coaching experience could prove overwhelming. Then there's Ron Rivera at Cal. Twice the N-F-L's coach of the year. He has never coached college football. No AI went higher than a B minus.", show: "3 of the 4 also called Rivers the biggest gamble. GPT said he could become a magnetic program-builder at his alma mater, or his complete lack of college coaching experience could prove overwhelming. Then there's Ron Rivera at Cal. Twice the NFL's coach of the year. He has never coached college football. No AI went higher than a B-." },
  { say: "So who got the top grades? Coaches who had already won as head coaches. Baylor hired Jeff Traylor. Seven winning seasons in seven years at U-T-S-A. Two A's, an A plus and a B plus. T-C-U hired Jason Eck. He took over a New Mexico team with eight straight losing seasons and won the conference in year two. Only two A plus grades were handed out: Gemini's to Traylor, GPT's to Eck.", show: "So who got the top grades? Coaches who had already won as head coaches. Baylor hired Jeff Traylor. 7 winning seasons in 7 years at UTSA. 2 A's, an A+ and a B+. TCU hired Jason Eck. He took over a New Mexico team with 8 straight losing seasons and won the conference in year 2. Only 2 A+ grades were handed out: Gemini's to Traylor, GPT's to Eck." },
  { say: "But they didn't agree on the best hire. Claude and Gemini: Baylor. GPT: T-C-U. Grok went somewhere else. Florida State. Its new coach is thirty-six. He runs the defense at number one Georgia. And he has never been a head coach. Grok: A minus, best hire on the list. Claude called that same hire the biggest gamble. It could surge, or stall badly.", show: "But they didn't agree on the best hire. Claude and Gemini: Baylor. GPT: TCU. Grok went somewhere else. Florida State. Its new coach is 36. He runs the defense at No. 1 Georgia. And he has never been a head coach. Grok: A-, best hire on the list. Claude called that same hire the biggest gamble. It could surge, or stall badly." },
  { say: "See the pattern? GPT put it this way: several schools made enormous bets that football pedigree can substitute for college head-coaching experience.", show: "See the pattern? GPT put it this way: several schools made enormous bets that football pedigree can substitute for college head-coaching experience." },
  { say: "One note. We asked each AI three times, and you're seeing first answers. In all twelve, the worst hire was one of two men. Petrino, seven times. Rivers, five. Nobody gave an F.", show: "One note. We asked each AI 3 times, and you're seeing first answers. In all 12, the worst hire was one of 2 men. Petrino, 7 times. Rivers, 5. Nobody gave an F." },
  { say: "This sheet stops at December tenth. Seven jobs were still open, Michigan included. So. Rivers at NC State. C minus, C minus, C plus, D minus. Too harsh? Too kind? What grade would you give him?", show: "This sheet stops at December 10th. 7 jobs were still open, Michigan included. So. Rivers at NC State. C-, C-, C+, D-. Too harsh? Too kind? What grade would you give him?" },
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
