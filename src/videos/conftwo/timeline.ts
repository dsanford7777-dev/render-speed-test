// "Who's number 2?" (AIRunsEverything, a Short of its own from the toughest-conference runs): all twelve answers rank the
// SEC first; second place is the Big 12 in eight and the Big Ten in four, and three of the four AIs gave both answers
// across their three tries (runs conf-toughest-1 and conf-toughest-1b; experiments/cfp/prompt-conference.md,
// conf-2026/data-pack.md). Sources, line by line: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs agree the S-E-C was the toughest conference in college football. So we asked: who's number two? Three of the four changed their answer when we asked again.", show: "4 AIs agree the SEC was the toughest conference in college football. So we asked: who's number 2? 3 of the 4 changed their answer when we asked again." },
  { say: "Each AI got all nine hundred and one games of the season, and no rankings. Three tries each.", show: "Each AI got all 901 games of the season, and no rankings. 3 tries each." },
  { say: "First try: all four said the Big Twelve. It went twenty-four and eight against top-division teams from other conferences. And it has Utah. Thirteen and oh.", show: "First try: all 4 said the Big 12. It went 24 and 8 against top-division teams from other conferences. And it has Utah. 13 and 0." },
  { say: "Then we asked two more times. GPT switched to the Big Ten once. So did Grok. Gemini switched both times.", show: "Then we asked 2 more times. GPT switched to the Big Ten once. So did Grok. Gemini switched both times." },
  { say: "The case for the Big Ten: thirty-one and eleven by that same measure. Fourteen of its eighteen teams finished five hundred or better. And when the two leagues met, the Big Ten won two of three.", show: "The case for the Big Ten: 31 and 11 by that same measure. 14 of its 18 teams finished .500 or better. And when the 2 leagues met, the Big Ten won 2 of 3." },
  { say: "Only Claude never moved. Big Twelve, three for three. It said one number pads the Big Ten's record: eleven and one against the Mac.", show: "Only Claude never moved. Big 12, 3 for 3. It said one number pads the Big Ten's record: 11 and 1 against the MAC." },
  { say: "Final count: Big Twelve, eight. Big Ten, four. So... who's your number two?", show: "Final count: Big 12, 8. Big Ten, 4. So... who's your number 2?" },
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
