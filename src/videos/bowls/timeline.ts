// "4 AIs pick every bowl game" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were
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
  { say: "Four AIs just picked every bowl game. All thirty-six. They agree on exactly half. And one AI's surest pick is the game two others called the upset.", show: "4 AIs just picked every bowl game. All 36. They agree on exactly half. And one AI's surest pick is the game 2 others called the upset." },
  { say: "Here's how it worked. Each AI got both teams' full seasons. Every game, every score. No rankings. No betting lines. The job: pick a winner and a score for all thirty-six, then list them from surest to shakiest. We asked three times. Each AI's first answer that followed the rules is its entry.", show: "Here's how it worked. Each AI got both teams' full seasons. Every game, every score. No rankings. No betting lines. The job: pick a winner and a score for all 36, then list them from surest to shakiest. We asked 3 times. Each AI's first answer that followed the rules is its entry." },
  { say: "Two of them needed more than one try. Claude's first answer had thirty-seven games. The extra one was a copy, with a note: duplicate guard, ignore. Grok's first answer skipped a bowl. Its second picked both teams to win the Armed Forces Bowl.", show: "2 of them needed more than one try. Claude's first answer had 37 games. The extra one was a copy, with a note: duplicate guard, ignore. Grok's first answer skipped a bowl. Its second picked both teams to win the Armed Forces Bowl." },
  { say: "Now the picks. Claude, GPT and Gemini all named the same sure thing. Alabama over Cincinnati. Alabama outscored its opponents by two hundred and nine points. Cincinnati went oh and five on the road.", show: "Now the picks. Claude, GPT and Gemini all named the same sure thing. Alabama over Cincinnati. Alabama outscored its opponents by 209 points. Cincinnati went 0 and 5 on the road." },
  { say: "Grok's sure thing was different. Toledo over Georgia Southern, in the Cure Bowl. Toledo is eleven and two.", show: "Grok's sure thing was different. Toledo over Georgia Southern, in the Cure Bowl. Toledo is 11 and 2." },
  { say: "And that's the exact game GPT and Gemini picked as their upset special. Georgia Southern is nine and four. But both of them said it played the tougher schedule.", show: "And that's the exact game GPT and Gemini picked as their upset special. Georgia Southern is 9 and 4. But both of them said it played the tougher schedule." },
  { say: "Both teams won their conference. Both have won seven straight. And Claude took Toledo. Two AIs against two.", show: "Both teams won their conference. Both have won 7 straight. And Claude took Toledo. 2 AIs against 2." },
  { say: "Then there's how Grok picked. For thirty-four of its thirty-six games, it predicted one of two scores. Twenty-eight to twenty-four. Or twenty-four to twenty-one.", show: "Then there's how Grok picked. For 34 of its 36 games, it predicted one of 2 scores. 28 to 24. Or 24 to 21." },
  { say: "And after its top eight, Grok's list from surest to shakiest is just the bowl schedule. First game to last. So its shakiest pick is the last game of all. L-S-U over Iowa State. GPT and Gemini had that as their second surest.", show: "And after its top 8, Grok's list from surest to shakiest is just the bowl schedule. First game to last. So its shakiest pick is the last game of all. LSU over Iowa State. GPT and Gemini had that as their second surest." },
  { say: "We also added a fifth entry that isn't an AI. It just takes the better record. Ties go to scoring margin. Grok matched it on thirty-three of thirty-six games.", show: "We also added a fifth entry that isn't an AI. It just takes the better record. Ties go to scoring margin. Grok matched it on 33 of 36 games." },
  { say: "Eighteen games split the AIs. Who went it alone the most? Claude. Five times, the other three all took the other team. Grok, four. GPT, two. Gemini, just one.", show: "18 games split the AIs. Who went it alone the most? Claude. 5 times, the other 3 all took the other team. Grok, 4. GPT, 2. Gemini, just one." },
  { say: "Grok's lone picks come with short reasons. Liberty over New Mexico? Its reason: an eleven and two record. Over an eleven and two New Mexico.", show: "Grok's lone picks come with short reasons. Liberty over New Mexico? Its reason: an 11 and 2 record. Over an 11 and 2 New Mexico." },
  { say: "The first game is Tuesday. Kennesaw State against Tulsa. All four AIs took Tulsa. We'll score every game, and post the leaderboard after Christmas. So who are you taking in the Cure Bowl?", show: "The first game is Tuesday. Kennesaw State against Tulsa. All 4 AIs took Tulsa. We'll score every game, and post the leaderboard after Christmas. So who are you taking in the Cure Bowl?" },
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
