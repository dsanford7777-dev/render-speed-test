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
export const SEG_TIMES: [number, number][] = [[0.0, 8.66], [9.24, 17.98], [18.28, 24.84], [25.38, 30.04], [30.62, 36.62], [37.24, 46.24], [46.8, 54.74]];
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "Indiana", "s": 0.0, "e": 0.42, "seg": 0}, {"w": "won", "s": 0.42, "e": 0.86, "seg": 0}, {"w": "the", "s": 0.86, "e": 1.06, "seg": 0}, {"w": "Big", "s": 1.06, "e": 1.22, "seg": 0}, {"w": "Ten.", "s": 1.22, "e": 1.58, "seg": 0}, {"w": "Texas", "s": 2.24, "e": 2.48, "seg": 0}, {"w": "lost", "s": 2.48, "e": 2.86, "seg": 0}, {"w": "the", "s": 2.86, "e": 3.1, "seg": 0}, {"w": "SEC", "s": 3.1, "e": 3.64, "seg": 0}, {"w": "title", "s": 3.64, "e": 3.9, "seg": 0}, {"w": "game.", "s": 3.9, "e": 4.3, "seg": 0}, {"w": "So", "s": 4.8, "e": 4.88, "seg": 0}, {"w": "we", "s": 4.82, "e": 4.96, "seg": 0}, {"w": "swapped", "s": 4.96, "e": 5.28, "seg": 0}, {"w": "their", "s": 5.28, "e": 5.52, "seg": 0}, {"w": "schedules,", "s": 5.52, "e": 5.9, "seg": 0}, {"w": "and", "s": 6.14, "e": 6.26, "seg": 0}, {"w": "asked", "s": 6.26, "e": 6.48, "seg": 0}, {"w": "4", "s": 6.48, "e": 6.88, "seg": 0}, {"w": "AIs", "s": 6.88, "e": 7.36, "seg": 0}, {"w": "to", "s": 7.36, "e": 7.64, "seg": 0}, {"w": "call", "s": 7.64, "e": 7.88, "seg": 0}, {"w": "every", "s": 7.88, "e": 8.36, "seg": 0}, {"w": "game.", "s": 8.36, "e": 8.66, "seg": 0}, {"w": "Indiana", "s": 9.24, "e": 9.56, "seg": 1}, {"w": "took", "s": 9.56, "e": 9.92, "seg": 1}, {"w": "Texas's", "s": 9.92, "e": 10.54, "seg": 1}, {"w": "12", "s": 10.54, "e": 10.9, "seg": 1}, {"w": "regular-season", "s": 10.9, "e": 11.62, "seg": 1}, {"w": "games.", "s": 11.62, "e": 12.14, "seg": 1}, {"w": "Ohio", "s": 12.72, "e": 12.84, "seg": 1}, {"w": "State.", "s": 12.84, "e": 13.22, "seg": 1}, {"w": "Tennessee.", "s": 13.9, "e": 14.04, "seg": 1}, {"w": "Oklahoma.", "s": 14.64, "e": 15.06, "seg": 1}, {"w": "Florida.", "s": 15.7, "e": 15.88, "seg": 1}, {"w": "Texas", "s": 16.58, "e": 16.86, "seg": 1}, {"w": "took", "s": 16.86, "e": 17.18, "seg": 1}, {"w": "Indiana's.", "s": 17.18, "e": 17.98, "seg": 1}, {"w": "Texas", "s": 18.28, "e": 18.58, "seg": 2}, {"w": "won", "s": 18.58, "e": 18.8, "seg": 2}, {"w": "the", "s": 18.8, "e": 18.94, "seg": 2}, {"w": "Big", "s": 18.94, "e": 19.1, "seg": 2}, {"w": "Ten", "s": 19.1, "e": 19.4, "seg": 2}, {"w": "in", "s": 19.4, "e": 19.68, "seg": 2}, {"w": "all", "s": 19.68, "e": 20.08, "seg": 2}, {"w": "10", "s": 20.08, "e": 20.42, "seg": 2}, {"w": "answers.", "s": 20.42, "e": 20.9, "seg": 2}, {"w": "5", "s": 21.48, "e": 21.74, "seg": 2}, {"w": "had", "s": 21.74, "e": 22.02, "seg": 2}, {"w": "it", "s": 22.02, "e": 22.16, "seg": 2}, {"w": "unbeaten.", "s": 22.16, "e": 22.5, "seg": 2}, {"w": "Grok", "s": 23.26, "e": 23.4, "seg": 2}, {"w": "made", "s": 23.4, "e": 23.62, "seg": 2}, {"w": "it", "s": 23.62, "e": 23.78, "seg": 2}, {"w": "the", "s": 23.78, "e": 23.88, "seg": 2}, {"w": "number", "s": 23.88, "e": 24.16, "seg": 2}, {"w": "1", "s": 24.16, "e": 24.5, "seg": 2}, {"w": "seed.", "s": 24.5, "e": 24.84, "seg": 2}, {"w": "Indiana?", "s": 25.38, "e": 25.76, "seg": 3}, {"w": "It", "s": 28.34, "e": 28.98, "seg": 3}, {"w": "never", "s": 28.98, "e": 29.06, "seg": 3}, {"w": "won", "s": 28.98, "e": 29.06, "seg": 3}, {"w": "the", "s": 28.98, "e": 29.06, "seg": 3}, {"w": "SEC.", "s": 28.98, "e": 29.06, "seg": 3}, {"w": "9", "s": 28.98, "e": 29.06, "seg": 3}, {"w": "answers", "s": 28.98, "e": 29.06, "seg": 3}, {"w": "had", "s": 28.98, "e": 29.08, "seg": 3}, {"w": "it", "s": 29.08, "e": 29.16, "seg": 3}, {"w": "losing", "s": 29.08, "e": 29.38, "seg": 3}, {"w": "at", "s": 29.38, "e": 29.64, "seg": 3}, {"w": "Tennessee.", "s": 29.64, "e": 30.04, "seg": 3}, {"w": "The", "s": 30.62, "e": 30.7, "seg": 4}, {"w": "real", "s": 30.68, "e": 31.04, "seg": 4}, {"w": "Indiana", "s": 31.04, "e": 31.46, "seg": 4}, {"w": "lost", "s": 31.46, "e": 31.88, "seg": 4}, {"w": "to", "s": 31.88, "e": 32.1, "seg": 4}, {"w": "Ohio", "s": 32.1, "e": 32.4, "seg": 4}, {"w": "State,", "s": 32.4, "e": 32.8, "seg": 4}, {"w": "by", "s": 33.08, "e": 33.22, "seg": 4}, {"w": "4.", "s": 33.22, "e": 33.62, "seg": 4}, {"w": "In", "s": 34.04, "e": 34.18, "seg": 4}, {"w": "7", "s": 34.18, "e": 34.52, "seg": 4}, {"w": "answers,", "s": 34.52, "e": 34.92, "seg": 4}, {"w": "it", "s": 35.24, "e": 35.32, "seg": 4}, {"w": "lost", "s": 35.3, "e": 35.5, "seg": 4}, {"w": "to", "s": 35.5, "e": 35.7, "seg": 4}, {"w": "Ohio", "s": 35.7, "e": 35.96, "seg": 4}, {"w": "State", "s": 35.96, "e": 36.28, "seg": 4}, {"w": "again.", "s": 36.28, "e": 36.62, "seg": 4}, {"w": "GPT", "s": 37.24, "e": 37.66, "seg": 5}, {"w": "had", "s": 37.66, "e": 37.96, "seg": 5}, {"w": "Indiana", "s": 37.96, "e": 38.42, "seg": 5}, {"w": "8", "s": 38.42, "e": 38.82, "seg": 5}, {"w": "and", "s": 38.82, "e": 39.0, "seg": 5}, {"w": "4.", "s": 39.0, "e": 39.36, "seg": 5}, {"w": "Its", "s": 39.78, "e": 39.92, "seg": 5}, {"w": "words:", "s": 39.92, "e": 40.2, "seg": 5}, {"w": "\"A", "s": 40.74, "e": 40.82, "seg": 5}, {"w": "demanding", "s": 40.76, "e": 41.32, "seg": 5}, {"w": "SEC", "s": 41.32, "e": 41.94, "seg": 5}, {"w": "schedule", "s": 41.94, "e": 42.38, "seg": 5}, {"w": "turns", "s": 42.38, "e": 42.7, "seg": 5}, {"w": "a", "s": 42.7, "e": 42.96, "seg": 5}, {"w": "conference", "s": 42.96, "e": 43.26, "seg": 5}, {"w": "champion", "s": 43.26, "e": 43.74, "seg": 5}, {"w": "into", "s": 43.74, "e": 44.1, "seg": 5}, {"w": "a", "s": 44.1, "e": 44.28, "seg": 5}, {"w": "4-loss", "s": 44.28, "e": 44.84, "seg": 5}, {"w": "team", "s": 44.84, "e": 45.22, "seg": 5}, {"w": "outside", "s": 45.22, "e": 45.72, "seg": 5}, {"w": "the", "s": 45.72, "e": 45.96, "seg": 5}, {"w": "playoff.\"", "s": 45.96, "e": 46.24, "seg": 5}, {"w": "In", "s": 46.8, "e": 46.92, "seg": 6}, {"w": "6", "s": 46.92, "e": 47.24, "seg": 6}, {"w": "of", "s": 47.24, "e": 47.42, "seg": 6}, {"w": "10", "s": 47.42, "e": 47.64, "seg": 6}, {"w": "answers,", "s": 47.64, "e": 48.04, "seg": 6}, {"w": "the", "s": 48.36, "e": 48.44, "seg": 6}, {"w": "Big", "s": 48.44, "e": 48.6, "seg": 6}, {"w": "Ten", "s": 48.6, "e": 48.84, "seg": 6}, {"w": "champion", "s": 48.84, "e": 49.3, "seg": 6}, {"w": "missed", "s": 49.3, "e": 49.64, "seg": 6}, {"w": "the", "s": 49.64, "e": 49.88, "seg": 6}, {"w": "playoff.", "s": 49.88, "e": 50.26, "seg": 6}, {"w": "Would", "s": 50.8, "e": 50.88, "seg": 6}, {"w": "Indiana", "s": 50.88, "e": 51.34, "seg": 6}, {"w": "survive", "s": 51.34, "e": 51.94, "seg": 6}, {"w": "the", "s": 51.94, "e": 52.2, "seg": 6}, {"w": "SEC?", "s": 52.2, "e": 53.18, "seg": 6}, {"w": "The", "s": 53.18, "e": 53.36, "seg": 6}, {"w": "full", "s": 53.36, "e": 53.58, "seg": 6}, {"w": "test", "s": 53.58, "e": 53.88, "seg": 6}, {"w": "is", "s": 53.88, "e": 54.18, "seg": 6}, {"w": "on", "s": 54.18, "e": 54.36, "seg": 6}, {"w": "the", "s": 54.36, "e": 54.5, "seg": 6}, {"w": "channel.", "s": 54.5, "e": 54.74, "seg": 6}];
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
