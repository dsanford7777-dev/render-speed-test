// The most electrifying college player bracket: Reggie Bush or Barry Sanders (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen, run electric-1. Sources: claims.md. "Mathew" in `say` is how Mathieu is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Reggie Bush or Barry Sanders. Who was the more electrifying college running back? We gave four A.I. models twelve ballots. Reggie Bush didn't get a single one.", show: "Reggie Bush or Barry Sanders. Who was the more electrifying college running back? We gave 4 AI models 12 ballots. Reggie Bush didn't get a single one." },
  { say: "This is a bracket of sixteen college stars, and nothing from the N-F-L counts. Claude, GPT, Grok and Gemini ranked all sixteen to set the seeds. Then they voted one matchup at a time, three ballots each. Today, the running backs.", show: "This is a bracket of 16 college stars, and nothing from the NFL counts. Claude, GPT, Grok and Gemini ranked all 16 to set the seeds. Then they voted one matchup at a time, 3 ballots each. Today, the running backs." },
  { say: "Start with the one Auburn fans will hate. Bush against Bo Jackson. Both of them won the Heisman. Bo ran for four thousand three hundred three yards in college. And he lost, eleven ballots to one. Gemini said Bush \"made every touch a potential highlight-reel touchdown.\"", show: "Start with the one Auburn fans will hate. Bush against Bo Jackson. Both of them won the Heisman. Bo ran for 4,303 yards in college. And he lost, 11 ballots to 1. Gemini said Bush \"made every touch a potential highlight-reel touchdown.\"" },
  { say: "Bo's one ballot came from Grok. It said his power and speed \"made every play electric.\" Then we asked Grok again, and it went back to Bush.", show: "Bo's 1 ballot came from Grok. It said his power and speed \"made every play electric.\" Then we asked Grok again, and it went back to Bush." },
  { say: "Arkansas fans, it gets worse. Darren McFadden finished second for the Heisman twice. He ran for four thousand five hundred ninety yards, and he threw seven touchdown passes. He drew Barry Sanders, and he lost all twelve ballots. On nine of the twelve rankings, he was dead last.", show: "Arkansas fans, it gets worse. Darren McFadden finished 2nd for the Heisman twice. He ran for 4,590 yards, and he threw 7 touchdown passes. He drew Barry Sanders, and he lost all 12 ballots. On 9 of the 12 rankings, he was dead last." },
  { say: "So who was Barry Sanders in college? At Oklahoma State, he sat behind Thurman Thomas for two seasons. Then came nineteen eighty-eight. Eleven games. Two thousand six hundred twenty-eight rushing yards. Thirty-seven rushing touchdowns. And he took a kickoff and a punt all the way back, too.", show: "So who was Barry Sanders in college? At Oklahoma State, he sat behind Thurman Thomas for 2 seasons. Then came 1988. 11 games. 2,628 rushing yards. 37 rushing touchdowns. And he took a kickoff and a punt all the way back, too." },
  { say: "But Bush had a real case. In two thousand five he averaged eight point seven yards a carry. Barry's big year was seven point six. Bush caught passes. He returned punts. And on two of its three rankings, GPT had Bush number one. Not just of the running backs. Of all sixteen players.", show: "But Bush had a real case. In 2005 he averaged 8.7 yards a carry. Barry's big year was 7.6. Bush caught passes. He returned punts. And on 2 of its 3 rankings, GPT had Bush number 1. Not just of the running backs. Of all 16 players." },
  { say: "Then GPT had to choose between them. It took Barry, three ballots out of three. So did Claude, Grok and Gemini. Grok even admitted that Bush's highlights were \"flashier per touch.\" It voted for Barry anyway.", show: "Then GPT had to choose between them. It took Barry, 3 ballots out of 3. So did Claude, Grok and Gemini. Grok even admitted that Bush's highlights were \"flashier per touch.\" It voted for Barry anyway." },
  { say: "Twelve to nothing. Barry Sanders goes to the final four. So did they get it right? Or did four A.I. models read a stat sheet, and forget what Reggie Bush looked like?", show: "12 to nothing. Barry Sanders goes to the final four. So did they get it right? Or did 4 AI models read a stat sheet, and forget what Reggie Bush looked like?" },
  { say: "Next in the bracket: Manziel, Vick, Lamar and Vince Young.", show: "Next in the bracket: Manziel, Vick, Lamar and Vince Young." },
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
