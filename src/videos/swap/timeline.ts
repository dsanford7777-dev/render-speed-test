// "Conference swap: three trades, four AIs call every game" (AIRunsEverything).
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
  { say: "What if Alabama played in the Pac-Twelve? What if Georgia played Utah's Big Twelve schedule? We made three trades, and asked four AIs to call every single game.", show: "What if Alabama played in the Pac-12? What if Georgia played Utah's Big 12 schedule? We made 3 trades, and asked 4 AIs to call every single game." },
  { say: "Here's the setup. Two teams swap schedules. Same twelve opponents. Same dates. Same home and away. The AIs saw every real result, and no rankings. They called seventy-two games, and rebuilt the playoff.", show: "Here's the setup. 2 teams swap schedules. Same 12 opponents. Same dates. Same home and away. The AIs saw every real result, and no rankings. They called 72 games, and rebuilt the playoff." },
  { say: "Three tries each. You'll see each AI's first good answer. Grok's first try mixed up two schedules. Claude's first run hit our length limit, so Claude ran again.", show: "3 tries each. You'll see each AI's first good answer. Grok's first try mixed up 2 schedules. Claude's first run hit our length limit, so Claude ran again." },
  { say: "Trade one. Georgia, the S-E-C champion, takes unbeaten Utah's Big Twelve schedule. GPT, Grok and Gemini: Georgia goes twelve and oh. Every time.", show: "Trade 1. Georgia, the SEC champion, takes unbeaten Utah's Big 12 schedule. GPT, Grok and Gemini: Georgia goes 12 and 0. Every time." },
  { say: "Claude disagreed. In all three of its answers, Georgia lost at Arizona. The real Utah won that game by one point.", show: "Claude disagreed. In all 3 of its answers, Georgia lost at Arizona. The real Utah won that game by 1 point." },
  { say: "And Utah in the S-E-C? It lost at least once in all ten answers. Eight had it losing at Alabama. The real Georgia won there by three.", show: "And Utah in the SEC? It lost at least once in all 10 answers. 8 had it losing at Alabama. The real Georgia won there by 3." },
  { say: "Trade two. Indiana, the Big Ten champion, takes Texas's S-E-C schedule. Texas takes Indiana's. Texas won the Big Ten in all ten answers. Grok made it the number one seed.", show: "Trade 2. Indiana, the Big Ten champion, takes Texas's SEC schedule. Texas takes Indiana's. Texas won the Big Ten in all 10 answers. Grok made it the number 1 seed." },
  { say: "Indiana never won the S-E-C. Seven answers had Ohio State beat it again, just like the real game. In six of ten, Indiana fell out of the playoff.", show: "Indiana never won the SEC. 7 answers had Ohio State beat it again, just like the real game. In 6 of 10, Indiana fell out of the playoff." },
  { say: "Trade three. Alabama, nine and three, takes the Pac-Twelve champion's schedule. Boise State takes Alabama's. Alabama won the Pac-Twelve in all ten answers, and made the playoff in all ten.", show: "Trade 3. Alabama, 9 and 3, takes the Pac-12 champion's schedule. Boise State takes Alabama's. Alabama won the Pac-12 in all 10 answers, and made the playoff in all 10." },
  { say: "Gemini had Alabama outside its bracket. After the trade, the five seed. GPT moved it from twelfth to third. Its words: a first-round bye.", show: "Gemini had Alabama outside its bracket. After the trade, the 5 seed. GPT moved it from 12th to 3rd. Its words: \"a first-round bye.\"" },
  { say: "Boise State got the opposite. It never reached the S-E-C title game. Six answers had it seven and five. And in all ten, it lost to Georgia, Tennessee and Auburn. The same three teams that really beat Alabama.", show: "Boise State got the opposite. It never reached the SEC title game. 6 answers had it 7 and 5. And in all 10, it lost to Georgia, Tennessee and Auburn. The same 3 teams that really beat Alabama." },
  { say: "Claude was the softest grader. It had Boise State nine and three, every time. Still no title game.", show: "Claude was the softest grader. It had Boise State 9 and 3, every time. Still no title game." },
  { say: "So which team gained the most? Nine of ten answers said Alabama. Lost the most? Boise State, in six.", show: "So which team gained the most? 9 of 10 answers said Alabama. Lost the most? Boise State, in 6." },
  { say: "Then each AI named a trade of its own. GPT, Grok and Gemini did the same thing every time: they sent a big name to a small conference. Georgia to Toledo's schedule. Alabama to Liberty's. Claude never did. Its first pick: Utah and Indiana.", show: "Then each AI named a trade of its own. GPT, Grok and Gemini did the same thing every time: they sent a big name to a small conference. Georgia to Toledo's schedule. Alabama to Liberty's. Claude never did. Its first pick: Utah and Indiana." },
  { say: "None of these trades happened. The AIs only had the real results. The real playoff starts tomorrow. Which trade should we test next?", show: "None of these trades happened. The AIs only had the real results. The real playoff starts tomorrow. Which trade should we test next?" },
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
