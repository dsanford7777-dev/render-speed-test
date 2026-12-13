// "We gave 4 AIs everything" (AIRunsEverything): the full-data bracket, run cfp-fulldata-1.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built a 12-team 2026 playoff bracket, 3 tries each,
// from season-2026-full/data-pack.md (every game by quarter, team stats, ten past seasons, awards; no rankings), compared
// with run cfp-norank-1 (results only) and the committee's real field. Rules fixed before the run (README-full.md): try 1
// shown; an invalid try 1 is called invalid and the first valid try is shown. Every line is checked by
// experiments/cfp/check_video_full.py; sources line by line in claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "A viewer told us our AI brackets were missing something. To get it right, they said, an AI needs everything. So we gave four AIs everything.", show: "A viewer told us our AI brackets were missing something. To get it right, they said, an AI needs everything. So we gave 4 AIs everything." },
  { say: "All nine hundred and one games so far, quarter by quarter. Every team's stats. Ten past seasons. The award winners. The Walter Camp All-Americans. And not one ranking.", show: "All 901 games so far, quarter by quarter. Every team's stats. 10 past seasons. The award winners. The Walter Camp All-Americans. And not 1 ranking." },
  { say: "Same job as our no-rankings bracket: build the twelve-team playoff. Three tries each. You see each AI's first.", show: "Same job as our no-rankings bracket: build the 12-team playoff. 3 tries each. You see each AI's first." },
  { say: "First, the champion. With results only, the AIs split. Utah six, Georgia six. With everything, seven of the eight usable answers picked Georgia.", show: "First, the champion. With results only, the AIs split. Utah 6, Georgia 6. With everything, 7 of the 8 usable answers picked Georgia." },
  { say: "Eight, because GPT never handed in a usable bracket. All three times, it put a team in its twelve, then listed that same team as left out.", show: "8, because GPT never handed in a usable bracket. All 3 times, it put a team in its 12, then listed that same team as left out." },
  { say: "With results only, GPT went three for three. With everything, it wrote that Oregon State went eleven and two. Oregon State went seven and five.", show: "With results only, GPT went 3 for 3. With everything, it wrote that Oregon State went 11 and 2. Oregon State went 7 and 5." },
  { say: "Claude got closer to the real thing. With results only, it matched ten of the committee's twelve. With everything, eleven. And its champion flipped, from Utah to Georgia.", show: "Claude got closer to the real thing. With results only, it matched 10 of the committee's 12. With everything, 11. And its champion flipped, from Utah to Georgia." },
  { say: "The awards counted, too. Claude said Texas's four national awards helped it past Alabama, for the nine seed.", show: "The awards counted, too. Claude said Texas's 4 national awards helped it past Alabama, for the 9 seed." },
  { say: "Gemini barely moved. The same twelve teams as before. It said the awards changed nothing. Its closest call: New Mexico over Boise State, on defense. Fourteen points allowed a game, to twenty-five point eight.", show: "Gemini barely moved. The same 12 teams as before. It said the awards changed nothing. Its closest call: New Mexico over Boise State, on defense. 14 points allowed a game, to 25.8." },
  { say: "Then there's Grok. Its first try broke the same way GPT's did. Its second put in Ohio State and Clemson, both eight and four. The reason it gave: their historical success.", show: "Then there's Grok. Its first try broke the same way GPT's did. Its second put in Ohio State and Clemson, both 8 and 4. The reason it gave: their \"historical success.\"" },
  { say: "It took six and five Army, too. And it left out Texas, Tennessee, B-Y-U, Iowa, and Boise State. All five made the committee's field.", show: "It took 6 and 5 Army, too. And it left out Texas, Tennessee, BYU, Iowa, and Boise State. All 5 made the committee's field." },
  { say: "So, did more data make better brackets? Claude and Gemini each matched eleven of the committee's twelve. Grok, seven. GPT never finished one. The real playoff starts December eighteenth. Which AI would you trust with the data?", show: "So, did more data make better brackets? Claude and Gemini each matched 11 of the committee's 12. Grok, 7. GPT never finished 1. The real playoff starts December 18. Which AI would you trust with the data?" },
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
