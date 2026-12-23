// "We Erased Every Easy Win" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen pick the
// 2026 12-team playoff from a season where every win over a team without a winning record (or from the FCS) is deleted and
// every loss stays (run cfp-easywins-1), against the same models' brackets on the full record (run cfp-norank-1).
// Brackets shown are each AI's first try (all 24 answers were valid). Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Fans keep telling us that winning doesn't count if you play terrible teams. So we erased every easy win, and asked four A.I. models to pick the playoff again. Last time, all four had unbeaten Utah first. This time, none of them did.", show: "Fans keep telling us that winning doesn't count if you play terrible teams. So we erased every easy win, and asked 4 AI models to pick the playoff again. Last time, all 4 had unbeaten Utah first. This time, none of them did." },
  { say: "Here's the rule. Beat a team without a winning record, or a team from a lower division, and that win is gone. Every loss stays. No rankings. No polls. Claude, GPT, Grok and Gemini got three tries each, the same as in our no-rankings bracket.", show: "Here's the rule. Beat a team without a winning record, or a team from a lower division, and that win is gone. Every loss stays. No rankings. No polls. Claude, GPT, Grok and Gemini got 3 tries each, the same as in our no-rankings bracket." },
  { say: "So, Utah. Thirteen and oh becomes four and oh. Nine wins, gone. Before, Utah was the one seed in all twelve brackets. Now, in none.", show: "So, Utah. 13 and 0 becomes 4 and 0. 9 wins, gone. Before, Utah was the 1 seed in all 12 brackets. Now, in none." },
  { say: "Georgia moved up. Twelve and one becomes six and one, and that was good for the top seed in eleven of twelve. And the title? Before, Utah and Georgia split it, six and six. Now, every A.I. picks Georgia, every time.", show: "Georgia moved up. 12 and 1 becomes 6 and 1, and that was good for the top seed in 11 of 12. And the title? Before, Utah and Georgia split it, 6 and 6. Now, every AI picks Georgia, every time." },
  { say: "Grok's closest call was Texas, with three losses, or Utah, with none. It gave Texas the two seed. The reason: seven high-end wins outweighed Utah's perfect, shorter Big Twelve slate.", show: "Grok's closest call was Texas, with 3 losses, or Utah, with none. It gave Texas the 2 seed. The reason: \"seven high-end wins outweighed Utah's perfect, shorter Big 12 slate.\"" },
  { say: "Claude went further. On its first try, unbeaten Utah fell to sixth, behind Notre Dame. No week off.", show: "Claude went further. On its first try, unbeaten Utah fell to sixth, behind Notre Dame. No week off." },
  { say: "But the biggest loser is BYU. Ten and two becomes two and two. It was in nine of twelve brackets. Now, zero. And one of the two wins it kept was over Notre Dame, who made all twelve.", show: "But the biggest loser is BYU. 10 and 2 becomes 2 and 2. It was in 9 of 12 brackets. Now, zero. And one of the 2 wins it kept was over Notre Dame, who made all 12." },
  { say: "The small conferences got hit too. Grok's old bracket had five of their teams in a row, seeds six through ten. Liberty was the six seed, at eleven and two. Take out the easy wins, and Liberty is one and two. Grok cut all five.", show: "The small conferences got hit too. Grok's old bracket had 5 of their teams in a row, seeds 6 through 10. Liberty was the 6 seed, at 11 and 2. Take out the easy wins, and Liberty is 1 and 2. Grok cut all 5." },
  { say: "So who got in? Oklahoma. Four losses, and not one bracket before. Now, seven of twelve. It still had wins over Texas, Florida and Ole Miss.", show: "So who got in? Oklahoma. 4 losses, and not one bracket before. Now, 7 of 12. It still had wins over Texas, Florida and Ole Miss." },
  { say: "Oregon has four losses too. It went from two brackets to eight. U-S-C went from one to eight.", show: "Oregon has 4 losses too. It went from 2 brackets to 8. USC went from 1 to 8." },
  { say: "And Alabama? Nine and three becomes three and three. One bracket before. One bracket now.", show: "And Alabama? 9 and 3 becomes 3 and 3. One bracket before. One bracket now." },
  { say: "So, were the fans right? Half right. Easy wins were holding up Utah's one seed. But even with nine wins erased, Utah still made all twelve brackets.", show: "So, were the fans right? Half right. Easy wins were holding up Utah's 1 seed. But even with 9 wins erased, Utah still made all 12 brackets." },
  { say: "So who earned the one seed: the team that never lost, or the team that beat better teams? Next, we grade all four on their quarterfinal picks.", show: "So who earned the 1 seed: the team that never lost, or the team that beat better teams? Next, we grade all 4 on their quarterfinal picks." },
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
