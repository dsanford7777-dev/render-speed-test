// "Short: Indiana on Texas's SEC schedule" (AIRunsEverything).
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each answered a conference-swap what-if (experiments/cfp/
// README-swap.md): three trades (Utah and Georgia, Indiana and Texas, Boise State and Alabama), each team playing the other's
// 12 regular-season games; the AIs saw the 2026 season with every ranking taken out (swap-2026/data-pack.md, prompt-swap.md),
// called all 72 games, and rebuilt the 12-team playoff. Runs conf-swap-1 (GPT, Grok, Gemini) and conf-swap-1c (Claude, asked
// again after all three of its tries in conf-swap-1 were cut off at 16,000 tokens); same prompt, sha 315207f1de03de18.
// 10 of the 12 tries are valid (Grok's tries 1 and 3 are not). Every line below comes from those saved answers or the pack;
// sources line by line are in claims.md next to this file. Each AI's first valid try is the one shown.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Indiana won the Big Ten. Texas lost the S-E-C title game. So we swapped their schedules, and asked four AIs to call every game.", show: "Indiana won the Big Ten. Texas lost the SEC title game. So we swapped their schedules, and asked 4 AIs to call every game." },
  { say: "Indiana took Texas's twelve regular-season games. Ohio State. Tennessee. Oklahoma. Florida. Texas took Indiana's.", show: "Indiana took Texas's 12 regular-season games. Ohio State. Tennessee. Oklahoma. Florida. Texas took Indiana's." },
  { say: "Texas won the Big Ten in all ten answers. Five had it unbeaten. Grok made it the number one seed.", show: "Texas won the Big Ten in all 10 answers. 5 had it unbeaten. Grok made it the number 1 seed." },
  { say: "Indiana? It never won the S-E-C. Nine answers had it losing at Tennessee.", show: "Indiana? It never won the SEC. 9 answers had it losing at Tennessee." },
  { say: "The real Indiana lost to Ohio State, by four. In seven answers, it lost to Ohio State again.", show: "The real Indiana lost to Ohio State, by 4. In 7 answers, it lost to Ohio State again." },
  { say: "GPT had Indiana eight and four. Its words: a demanding S-E-C schedule turns a conference champion into a four-loss team outside the playoff.", show: "GPT had Indiana 8 and 4. Its words: \"A demanding SEC schedule turns a conference champion into a 4-loss team outside the playoff.\"" },
  { say: "In six of ten answers, the Big Ten champion missed the playoff. Would Indiana survive the S-E-C? The full test is on the channel.", show: "In 6 of 10 answers, the Big Ten champion missed the playoff. Would Indiana survive the SEC? The full test is on the channel." },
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
