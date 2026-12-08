// "The Heisman favorite finished last" (AIRunsEverything, a Short from run heisman-1): question 2 of the Heisman episode,
// told as Jeremiah Smith's story. Four AIs were shown the four real finalists' 2026 seasons, game by game
// (experiments/cfp/prompt-heisman-finalists.md + heisman-2026/finalists-pack.md), three tries each. Every line comes
// from the saved answers (experiments/runs/heisman-1/<model>/finalists-try-N.json) or the season files; sources line by
// line: claims.md. Its own story and its own narration, not a cut of the episode. No pick here is a real result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Jeremiah Smith is the betting favorite to win the Heisman. So we showed four AIs the four finalists. Every stat. Every game. Three of them ranked him last.", show: "Jeremiah Smith is the betting favorite to win the Heisman. So we showed 4 AIs the 4 finalists. Every stat. Every game. 3 of them ranked him last." },
  { say: "His numbers are not the problem. Ninety-four catches. Fifteen seventy-two yards. Twenty touchdowns.", show: "His numbers are not the problem. 94 catches. 1,572 yards. 20 touchdowns." },
  { say: "The problem is his team. Ohio State went eight and four. Claude, Grok and Gemini all gave that as their reason.", show: "The problem is his team. Ohio State went 8 and 4. Claude, Grok and Gemini all gave that as their reason." },
  { say: "GPT went easier on him. It ranked him third, and pointed to one game: two hundred seventeen yards and four touchdowns against Illinois.", show: "GPT went easier on him. It ranked him third, and pointed to one game: 217 yards and 4 touchdowns against Illinois." },
  { say: "We asked every AI three times. Twelve answers. Smith won zero. He was last in eleven.", show: "We asked every AI three times. 12 answers. Smith won 0. He was last in 11." },
  { say: "Their pick instead: Utah quarterback Devon Dampier, in ten of the twelve. He passed or ran for forty-five touchdowns, on a team that never lost.", show: "Their pick instead: Utah quarterback Devon Dampier, in 10 of the 12. He passed or ran for 45 touchdowns, on a team that never lost." },
  { say: "The real winner is announced Saturday. So who's right? The AIs... or the oddsmakers?", show: "The real winner is announced Saturday. So who's right? The AIs... or the oddsmakers?" },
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
