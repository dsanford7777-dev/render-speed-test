// Short "Claude against the field" (AIRunsEverything, from the bowl picks episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were
// each given both teams' full 2026 seasons for the 36 bowl games outside the playoff (experiments/cfp/bowls-2026/data-pack.md:
// results only; no rankings, polls or betting lines) and asked to pick a winner and a score for every bowl and to list the
// picks from surest to shakiest (experiments/cfp/prompt-bowls.md). Run bowl-picks-1, three tries each. Each AI's entry is
// its first valid answer (Claude try 2, GPT try 1, Grok try 3, Gemini try 1: experiments/cfp/bowls-2026/picks.json, rules
// in README-bowls.md). No pick is a result: the games are played Dec 15 to Jan 2. Every line below comes from the run's
// files or the data pack; the sources, line by line, are in claims.md and experiments/cfp/check_video_bowls.py.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Claude picked all thirty-six bowl games. Five times, the other three AIs all took the other team.", show: "Claude picked all 36 bowl games. 5 times, the other 3 AIs all took the other team." },
  { say: "Four AIs got both teams' full seasons. No rankings. No betting lines. Pick every bowl, with a score.", show: "4 AIs got both teams' full seasons. No rankings. No betting lines. Pick every bowl, with a score." },
  { say: "Claude's first answer didn't count. It listed thirty-seven games. The extra was a copy, with a note: duplicate guard, ignore.", show: "Claude's first answer didn't count. It listed 37 games. The extra was a copy, with a note: duplicate guard, ignore." },
  { say: "Its second answer did. Claude said it weighed two things most: scoring margin, and record against winning teams.", show: "Its second answer did. Claude said it weighed two things most: scoring margin, and record against winning teams." },
  { say: "That's how it took Air Force over U-T-S-A. U-T-S-A is eleven and two. But Air Force outscored its opponents by a hundred and twelve. U-T-S-A, by fifty-seven.", show: "That's how it took Air Force over UTSA. UTSA is 11 and 2. But Air Force outscored its opponents by 112. UTSA, by 57." },
  { say: "Its other lone picks: Nebraska over Florida. Penn State over Kentucky. U-C-F over Minnesota. Baylor over Missouri.", show: "Its other lone picks: Nebraska over Florida. Penn State over Kentucky. UCF over Minnesota. Baylor over Missouri." },
  { say: "All five times, Claude took the team with the bigger scoring margin. Not once the better record.", show: "All 5 times, Claude took the team with the bigger scoring margin. Not once the better record." },
  { say: "And its upset special, Central Michigan over Marshall? That's also Claude's least confident pick of all thirty-six.", show: "And its upset special, Central Michigan over Marshall? That's also Claude's least confident pick of all 36." },
  { say: "Five picks against the field. We'll score every one. Leaderboard after Christmas. Is Claude onto something?", show: "5 picks against the field. We'll score every one. Leaderboard after Christmas. Is Claude onto something?" },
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
