// The most electrifying college player bracket: the receivers (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen, run electric-1. Sources: claims.md. "Mathew" in `say` is how Mathieu is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Randy Moss scored in every college game he ever played. Tavon Austin had five hundred seventy-two yards in one game. Four A.I. models had to pick the more electrifying receiver. They picked Moss, and Alabama's Heisman winner barely got a vote.", show: "Randy Moss scored in every college game he ever played. Tavon Austin had 572 yards in one game. 4 AI models had to pick the more electrifying receiver. They picked Moss, and Alabama's Heisman winner barely got a vote." },
  { say: "This is a bracket of sixteen college stars, and nothing from the N-F-L counts. Claude, GPT, Grok and Gemini ranked all sixteen to set the seeds. Then they voted one matchup at a time, three ballots each. That makes twelve votes a matchup.", show: "This is a bracket of 16 college stars, and nothing from the NFL counts. Claude, GPT, Grok and Gemini ranked all 16 to set the seeds. Then they voted one matchup at a time, 3 ballots each. That makes 12 votes a matchup." },
  { say: "Start with Alabama. DeVonta Smith won the Heisman in twenty twenty, with one hundred seventeen catches and twenty-three touchdown catches. In the title game, he had two hundred fifteen yards and three touchdowns. Against Moss, he got two ballots out of twelve. Both of them came from GPT.", show: "Start with Alabama. DeVonta Smith won the Heisman in 2020, with 117 catches and 23 touchdown catches. In the title game, he had 215 yards and 3 touchdowns. Against Moss, he got 2 ballots out of 12. Both of them came from GPT." },
  { say: "Moss played twenty-eight games at Marshall. He scored in all twenty-eight. In nineteen ninety-seven he caught twenty-five touchdowns, and that's before the bowl game. Claude called him \"pure vertical terror.\"", show: "Moss played 28 games at Marshall. He scored in all 28. In 1997 he caught 25 touchdowns, and that's before the bowl game. Claude called him \"pure vertical terror.\"" },
  { say: "The knock on Moss is who he played against. Grok brought it up, and said those twenty-five touchdowns came \"at lower level.\" That's wrong. Marshall had just moved up to the top division. It was the year before, when he caught twenty-eight, that was one level down.", show: "The knock on Moss is who he played against. Grok brought it up, and said those 25 touchdowns came \"at lower level.\" That's wrong. Marshall had just moved up to the top division. It was the year before, when he caught 28, that was one level down." },
  { say: "Now the Rocket. Notre Dame's Rocket Ismail took two kickoffs back for touchdowns in one game. Then he did it again in another one. He finished second for the Heisman. And against Tavon Austin, he got two ballots.", show: "Now the Rocket. Notre Dame's Rocket Ismail took 2 kickoffs back for touchdowns in one game. Then he did it again in another one. He finished 2nd for the Heisman. And against Tavon Austin, he got 2 ballots." },
  { say: "Here's what he ran into. In twenty twelve, West Virginia played Oklahoma, and Austin, a wide receiver, ran for three hundred forty-four yards. Add his catches and his kick returns, and it's five hundred seventy-two. In one game. Gemini said he had \"video-game agility.\"", show: "Here's what he ran into. In 2012, West Virginia played Oklahoma, and Austin, a wide receiver, ran for 344 yards. Add his catches and his kick returns, and it's 572. In one game. Gemini said he had \"video-game agility.\"" },
  { say: "So, Moss or Austin. Gemini liked Austin, two ballots out of three, because he did it \"at the highest level.\" GPT and Grok each went two to one for Moss. And Claude never blinked. Moss, all three times. The final count: Moss eight, Austin four.", show: "So, Moss or Austin. Gemini liked Austin, 2 ballots out of 3, because he did it \"at the highest level.\" GPT and Grok each went 2 to 1 for Moss. And Claude never blinked. Moss, all 3 times. The final count: Moss 8, Austin 4." },
  { say: "So what's more electrifying? A touchdown every single week? Or one game that nobody could believe? West Virginia fans, go ahead.", show: "So what's more electrifying? A touchdown every single week? Or one game that nobody could believe? West Virginia fans, go ahead." },
  { say: "Next in the bracket: Deion Sanders against Travis Hunter.", show: "Next in the bracket: Deion Sanders against Travis Hunter." },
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
