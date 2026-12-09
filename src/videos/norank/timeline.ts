// "Four AIs pick the playoff with no rankings" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen each got the same file on the 2026 college football season with every ranking taken out
// (experiments/cfp/season-2026-norank/data-pack.md: all 901 games, each team's schedule strength and each conference's
// record against the others, counted from the scores; no committee ranking, no poll, no real bracket) and the same
// instructions (experiments/cfp/prompt-norank.md): build your own 12-team playoff bracket. Three tries each.
// Every line below comes from their saved answers (experiments/runs/cfp-norank-1), from that file, or from the real
// committee's bracket and the first video's run (cfp-bracket-1), which the AIs did not see; the sources, line by line,
// are in claims.md next to this file. The video shows each AI's first try (all four were valid).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Last time, we gave four AIs the whole college football season, and the committee's rankings. Some of you said the rankings gave them the answer. So we deleted every ranking, and ran it again. This time, all four put the same team at number one. And it isn't Georgia.", show: "Last time, we gave 4 AIs the whole college football season, and the committee's rankings. Some of you said the rankings gave them the answer. So we deleted every ranking, and ran it again. This time, all 4 put the same team at number 1. And it isn't Georgia." },
  { say: "Here's the setup. Same four AIs. Same nine hundred and one games. No committee ranking. No polls. No real bracket. In their place: every team's strength of schedule, and how each conference did against the others, counted straight from the scores.", show: "Here's the setup. Same 4 AIs. Same 901 games. No committee ranking. No polls. No real bracket. In their place: every team's strength of schedule, and how each conference did against the others, counted straight from the scores." },
  { say: "Same job: build your own twelve-team playoff. Three tries each. You'll see each AI's first.", show: "Same job: build your own 12-team playoff. 3 tries each. You'll see each AI's first." },
  { say: "Start at the top. The committee has Georgia at one, and unbeaten Utah at two. All four AIs flipped them. In twelve answers out of twelve, Utah is the one seed, and Georgia is two.", show: "Start at the top. The committee has Georgia at 1, and unbeaten Utah at 2. All 4 AIs flipped them. In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2." },
  { say: "Claude's reason: an undefeated record is the tiebreaker. And in the file, Utah's opponents won a little more often than Georgia's did.", show: "Claude's reason: an undefeated record is the tiebreaker. And in the file, Utah's opponents won a little more often than Georgia's did." },
  { say: "Next, Indiana. The Big Ten champion. The committee made it the nine seed, on the road. Without the rankings, every AI moved it up. All twelve answers give Indiana a home game, or a week off.", show: "Next, Indiana. The Big Ten champion. The committee made it the 9 seed, on the road. Without the rankings, every AI moved it up. All 12 answers give Indiana a home game, or a week off." },
  { say: "And Texas. The committee's five seed, with three losses. No AI had Texas higher than sixth. Gemini put it tenth, all three times.", show: "And Texas. The committee's 5 seed, with 3 losses. No AI had Texas higher than sixth. Gemini put it tenth, all 3 times." },
  { say: "Now the last spots, where they split. One place is saved for the best team from the smaller conferences. The committee gave it to Boise State. Gemini gave it to New Mexico instead. Its reason: a stronger schedule.", show: "Now the last spots, where they split. One place is saved for the best team from the smaller conferences. The committee gave it to Boise State. Gemini gave it to New Mexico instead. Its reason: a stronger schedule." },
  { say: "GPT took both, New Mexico and Boise State, and cut Iowa. It called that its closest decision.", show: "GPT took both, New Mexico and Boise State, and cut Iowa. It called that its closest decision." },
  { say: "Claude kept Boise State, added U-T-S-A, and gave its last spot to Oregon. A team that went eight and four. Its reason: five wins over teams with winning records. That left out BYU, and Iowa.", show: "Claude kept Boise State, added UTSA, and gave its last spot to Oregon. A team that went 8 and 4. Its reason: 5 wins over teams with winning records. That left out BYU, and Iowa." },
  { say: "Then, Grok. Grok put in five teams from the smaller conferences. Liberty is its six seed. To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech.", show: "Then, Grok. Grok put in 5 teams from the smaller conferences. Liberty is its 6 seed. To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech." },
  { say: "It said Liberty had a good strength of schedule. The file says Liberty's opponents went sixty and seventy-three. And on its next two tries, Grok picked zero teams from the smaller conferences.", show: "It said Liberty had a good strength of schedule. The file says Liberty's opponents went 60 and 73. And on its next 2 tries, Grok picked 0 teams from the smaller conferences." },
  { say: "Now, all twelve answers. Not one has the committee's twelve teams. Alabama got in once. And the champion? Last time, nine of eleven answers picked Georgia. This time, it's a split. Utah six, Georgia six.", show: "Now, all 12 answers. Not one has the committee's 12 teams. Alabama got in once. And the champion? Last time, 9 of 11 answers picked Georgia. This time, it's a split. Utah 6, Georgia 6." },
  { say: "The real playoff starts December eighteenth. So... who built the better bracket? The committee... or four AIs that never saw its rankings?", show: "The real playoff starts December 18. So... who built the better bracket? The committee... or 4 AIs that never saw its rankings?" },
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
