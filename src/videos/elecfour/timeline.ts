// The most electrifying college player bracket: the final four (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen, run electric-1. Sources: claims.md. "Mathew" in `say` is how Mathieu is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Barry Sanders. Johnny Manziel. Randy Moss. Travis Hunter. Four A.I. models voted on the most electrifying college player ever, and one man got every single vote. Then we hid the names, and he did it again. It's Barry Sanders.", show: "Barry Sanders. Johnny Manziel. Randy Moss. Travis Hunter. 4 AI models voted on the most electrifying college player ever, and one man got every single vote. Then we hid the names, and he did it again. It's Barry Sanders." },
  { say: "We started with sixteen college stars, and nothing from the N-F-L counts. Claude, GPT, Grok and Gemini vote one matchup at a time, three ballots each. These four won their groups.", show: "We started with 16 college stars, and nothing from the NFL counts. Claude, GPT, Grok and Gemini vote one matchup at a time, 3 ballots each. These 4 won their groups." },
  { say: "First, Barry against Travis Hunter. Hunter won a Heisman playing receiver and cornerback. On two of its three rankings, Grok had him number one, ahead of Barry and everybody else. Then Grok had to pick between them. Barry, all three times. It was twelve to nothing.", show: "First, Barry against Travis Hunter. Hunter won a Heisman playing receiver and cornerback. On 2 of its 3 rankings, Grok had him number 1, ahead of Barry and everybody else. Then Grok had to pick between them. Barry, all 3 times. It was 12 to nothing." },
  { say: "Manziel against Moss was a real fight. Claude voted for Moss three times. Grok and Gemini voted for Manziel three times. GPT went two to one for Moss. So Manziel got through by two ballots, seven to five.", show: "Manziel against Moss was a real fight. Claude voted for Moss 3 times. Grok and Gemini voted for Manziel 3 times. GPT went 2 to 1 for Moss. So Manziel got through by 2 ballots, 7 to 5." },
  { say: "That makes the final Johnny Manziel against Barry Sanders. Gemini said Manziel \"made every snap unforgettable.\" And then it voted for Barry. So did everybody else, every time. Twelve to nothing, again.", show: "That makes the final Johnny Manziel against Barry Sanders. Gemini said Manziel \"made every snap unforgettable.\" And then it voted for Barry. So did everybody else, every time. 12 to nothing, again." },
  { say: "It comes down to one season. Oklahoma State, nineteen eighty-eight. Eleven games. Two thousand six hundred twenty-eight rushing yards. Thirty-nine touchdowns. That's two hundred thirty-nine yards a game, on the ground.", show: "It comes down to one season. Oklahoma State, 1988. 11 games. 2,628 rushing yards. 39 touchdowns. That's 239 yards a game, on the ground." },
  { say: "But maybe they were just voting for a famous name. So we ran the final four again. No names, no schools, no years. Just the stats. And we asked each A.I. to guess who it was reading about.", show: "But maybe they were just voting for a famous name. So we ran the final four again. No names, no schools, no years. Just the stats. And we asked each AI to guess who it was reading about." },
  { say: "Barry won all twelve against Hunter, and all twelve against Manziel. Now, nineteen times out of twenty-four, they guessed it was him. That's how famous those numbers are. But the five times they had no idea, they picked him anyway.", show: "Barry won all 12 against Hunter, and all 12 against Manziel. Now, 19 times out of 24, they guessed it was him. That's how famous those numbers are. But the 5 times they had no idea, they picked him anyway." },
  { say: "One A.I. did change its mind. With the names, Claude took Moss over Manziel, three times out of three. Without them, it took Manziel, three times out of three.", show: "One AI did change its mind. With the names, Claude took Moss over Manziel, 3 times out of 3. Without them, it took Manziel, 3 times out of 3." },
  { say: "Add up the whole bracket, and that's seventy-two ballots with Barry Sanders on them. He won all seventy-two. So is he the most electrifying college player ever? Or is it somebody we left out?", show: "Add up the whole bracket, and that's 72 ballots with Barry Sanders on them. He won all 72. So is he the most electrifying college player ever? Or is it somebody we left out?" },
  { say: "Coming soon: all sixteen of them, ranked from last to first.", show: "Coming soon: all 16 of them, ranked from last to first." },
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
