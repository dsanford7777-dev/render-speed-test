// The most electrifying college player bracket: the quarterbacks (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen, run electric-1. Sources: claims.md. "Mathew" in `say` is how Mathieu is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Michael Vick got zero votes. Four A.I. models picked the most electrifying college quarterback, and Vick, Lamar Jackson and Vince Young all went home. They picked Johnny Manziel.", show: "Michael Vick got 0 votes. 4 AI models picked the most electrifying college quarterback, and Vick, Lamar Jackson and Vince Young all went home. They picked Johnny Manziel." },
  { say: "This is a bracket of sixteen college stars, and nothing from the N-F-L counts. Claude, GPT, Grok and Gemini ranked all sixteen to set the seeds. Then they voted one matchup at a time, three ballots each. That makes twelve votes a matchup.", show: "This is a bracket of 16 college stars, and nothing from the NFL counts. Claude, GPT, Grok and Gemini ranked all 16 to set the seeds. Then they voted one matchup at a time, 3 ballots each. That makes 12 votes a matchup." },
  { say: "Here's the strange part. In those rankings, Vick was fourth out of all sixteen players. Manziel was fifth. Then we put them side by side, and Manziel took all twelve ballots.", show: "Here's the strange part. In those rankings, Vick was 4th out of all 16 players. Manziel was 5th. Then we put them side by side, and Manziel took all 12 ballots." },
  { say: "Vick's case is nineteen ninety-nine. As a freshman, he led the country with a one hundred eighty point four passer rating, and finished third for the Heisman. Gemini remembered him \"outrunning entire defenses.\" It still voted for Manziel, three times out of three.", show: "Vick's case is 1999. As a freshman, he led the country with a 180.4 passer rating, and finished 3rd for the Heisman. Gemini remembered him \"outrunning entire defenses.\" It still voted for Manziel, 3 times out of 3." },
  { say: "So why Manziel? In twenty twelve he threw for three thousand seven hundred six yards, ran for one thousand four hundred ten, and beat Alabama when it was number one. He was the first freshman ever to win the Heisman. Gemini said he \"made every snap pure chaos.\"", show: "So why Manziel? In 2012 he threw for 3,706 yards, ran for 1,410, and beat Alabama when it was number 1. He was the first freshman ever to win the Heisman. Gemini said he \"made every snap pure chaos.\"" },
  { say: "Now, Lamar Jackson against Vince Young. This one split the room. Young had four hundred sixty-seven yards and three rushing touchdowns when Texas beat U-S-C for the national title. Claude voted for him three times out of three. GPT and Gemini never did.", show: "Now, Lamar Jackson against Vince Young. This one split the room. Young had 467 yards and 3 rushing touchdowns when Texas beat USC for the national title. Claude voted for him 3 times out of 3. GPT and Gemini never did." },
  { say: "They went with Lamar. At Louisville, he ran for fifty touchdowns, as a quarterback. Gemini talked about \"impossible hurdles\" and \"ankle-breaking cuts.\" Lamar moved on, eight ballots to four.", show: "They went with Lamar. At Louisville, he ran for 50 touchdowns, as a quarterback. Gemini talked about \"impossible hurdles\" and \"ankle-breaking cuts.\" Lamar moved on, 8 ballots to 4." },
  { say: "So it's Lamar or Manziel. And once again, the rankings liked the other guy. Lamar was third, two spots higher. He had more yards, more touchdowns, and one more season. Grok's first ballot made that exact point. But Manziel won it, eight to four. Claude called him \"pure improvisation.\"", show: "So it's Lamar or Manziel. And once again, the rankings liked the other guy. Lamar was 3rd, 2 spots higher. He had more yards, more touchdowns, and one more season. Grok's first ballot made that exact point. But Manziel won it, 8 to 4. Claude called him \"pure improvisation.\"" },
  { say: "Manziel played twenty-six college games. Lamar played thirty-eight. So what's more electrifying? The better career, or the wildest two years? And how does Vick get zero?", show: "Manziel played 26 college games. Lamar played 38. So what's more electrifying? The better career, or the wildest 2 years? And how does Vick get 0?" },
  { say: "Next in the bracket: Randy Moss, Tavon Austin and the Rocket.", show: "Next in the bracket: Randy Moss, Tavon Austin and the Rocket." },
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
