// "4 AIs Gave Lamar 2005 USC and Vick 2020 Alabama" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen, run dreamoff-1. Sources: claims.md. "Line-art" in `say` is how Leinart is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We gave Lamar Jackson the two thousand five USC offense, and Michael Vick the twenty twenty Alabama offense. Four A.I. models took Lamar, eight picks to four. Then we swapped the quarterbacks, and they took Lamar again.", show: "We gave Lamar Jackson the 2005 USC offense, and Michael Vick the 2020 Alabama offense. 4 AI models took Lamar, 8 picks to 4. Then we swapped the quarterbacks, and they took Lamar again." },
  { say: "Here's the setup. Both offenses face the same defense, twenty twenty-one Georgia, for a national title. It allowed about ten points a game. This is Lamar's Heisman season, twenty sixteen, and Vick's freshman season, nineteen ninety-nine. Claude, GPT, Grok and Gemini each answered three times, so every matchup gets twelve picks.", show: "Here's the setup. Both offenses face the same defense, 2021 Georgia, for a national title. It allowed about 10 points a game. This is Lamar's Heisman season, 2016, and Vick's freshman season, 1999. Claude, GPT, Grok and Gemini each answered 3 times, so every matchup gets 12 picks." },
  { say: "First, Lamar with Reggie Bush and LenDale White, against Vick with DeVonta Smith and Najee Harris. USC won, eight to four. Gemini picked USC all three times. It called Lamar a far more prolific passer and rusher. The numbers agree. Lamar had fifty-one touchdowns, passing and running. Vick had twenty.", show: "First, Lamar with Reggie Bush and LenDale White, against Vick with DeVonta Smith and Najee Harris. USC won, 8 to 4. Gemini picked USC all 3 times. It called Lamar \"a far more prolific passer and rusher.\" The numbers agree. Lamar had 51 touchdowns, passing and running. Vick had 20." },
  { say: "Only Claude leaned toward Vick's team, two tries out of three. But both times, its reason started with DeVonta Smith, who caught twenty-three touchdowns that year.", show: "Only Claude leaned toward Vick's team, 2 tries out of 3. But both times, its reason started with DeVonta Smith, who caught 23 touchdowns that year." },
  { say: "So is it Lamar, or is it USC? We swapped them. Now Vick hands off to Bush, and Lamar throws to Smith. Alabama won eleven of twelve. Count both rounds, and Lamar's team won nineteen of twenty-four. In the swap, the one vote for Vick came from Grok.", show: "So is it Lamar, or is it USC? We swapped them. Now Vick hands off to Bush, and Lamar throws to Smith. Alabama won 11 of 12. Count both rounds, and Lamar's team won 19 of 24. In the swap, the one vote for Vick came from Grok." },
  { say: "Now, Vick fans, look away. We put the real quarterbacks back, Matt Line-art and Mac Jones. Alabama with Mac Jones won eleven of twelve. Alabama with Vick had won four. On average, the A.I. models gave Alabama three more points with Jones. That's a small gap. Their guesses move more than that from one try to the next.", show: "Now, Vick fans, look away. We put the real quarterbacks back, Matt Leinart and Mac Jones. Alabama with Mac Jones won 11 of 12. Alabama with Vick had won 4. On average, the AI models gave Alabama 3 more points with Jones. That's a small gap. Their guesses move more than that from one try to the next." },
  { say: "But the reasons were clear. Jones completed seventy-seven percent of his passes that season, with four interceptions. Claude wrote that he almost never turns it over.", show: "But the reasons were clear. Jones completed 77% of his passes that season, with 4 interceptions. Claude wrote that he \"almost never turns it over.\"" },
  { say: "USC is the opposite. With Line-art, it won once. With Vick, once. With Lamar, eight times. He's the only quarterback who made USC the favorite.", show: "USC is the opposite. With Leinart, it won once. With Vick, once. With Lamar, 8 times. He's the only quarterback who made USC the favorite." },
  { say: "And dropping fifty on Georgia? Nobody called it. In all thirty-six answers, the highest score was thirty-eight. We also ran the two real teams through our own football simulator, two thousand games each against that defense. They hit fifty less than three percent of the time.", show: "And dropping 50 on Georgia? Nobody called it. In all 36 answers, the highest score was 38. We also ran the 2 real teams through our own football simulator, 2,000 games each against that defense. They hit 50 less than 3% of the time." },
  { say: "So, with the title on the line, who are you trusting, Lamar or Vick? And would you really take Mac Jones over Vick at Alabama? Next, sixteen of college football's most electrifying players, ranked.", show: "So, with the title on the line, who are you trusting, Lamar or Vick? And would you really take Mac Jones over Vick at Alabama? Next, 16 of college football's most electrifying players, ranked." },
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
