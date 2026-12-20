// "Grok Gave Utah the Ball. Then It Went 72 Yards." (AIRunsEverything, Short 1 of the Fiesta Bowl episode)
// From run fiesta-1, game 2 (experiments/runs/fiesta-1/game-2.json): Grok's Miami went for it on 4th and 10 at Utah's 49
// up 33-30 (Q4 6:33) and was stopped; Utah scored to lead 37-33; Grok's pass/hurry drive from 72 yards out scored at 0:34,
// two-point try good, 41-37. Sources: ../fiesta/claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s coached this year's Fiesta Bowl in a football simulation. In game two, Grok coached Miami against GPT's Utah, and one of its calls handed Utah the ball at midfield.", show: "4 AIs coached this year's Fiesta Bowl in a football simulation. In game 2, Grok coached Miami against GPT's Utah, and one of its calls handed Utah the ball at midfield." },
  { say: "Miami led thirty-three to thirty with six thirty-three left. Fourth and ten at Utah's forty-nine. Grok went for it, writing that it had a sixty-five percent chance or better. Stopped.", show: "Miami led 33 to 30 with 6:33 left. 4th and 10 at Utah's 49. Grok went for it, writing that it had a \"65%+\" chance. Stopped." },
  { say: "Utah drove for a touchdown and led thirty-seven to thirty-three. Miami got the ball back with one fifty-five left, seventy-two yards from the end zone.", show: "Utah drove for a touchdown and led 37 to 33. Miami got the ball back with 1:55 left, 72 yards from the end zone." },
  { say: "Grok called pass and hurry-up. Its reason: only a touchdown wins. A thirty-six yard touchdown, with thirty-four seconds left.", show: "Grok called pass and hurry-up. Its reason: \"only a touchdown wins.\" A 36-yard touchdown, with 34 seconds left." },
  { say: "Then it went for two, so a field goal could not tie it. Good. Utah's last throw to the end zone missed. Miami, forty-one to thirty-seven.", show: "Then it went for 2, so a field goal could not tie it. Good. Utah's last throw to the end zone missed. Miami, 41 to 37." },
  { say: "Grok won both of its games, the only A.I. that did. The real game is tonight. Utah or Miami? Tell us in the comments.", show: "Grok won both of its games, the only AI that did. The real game is tonight. Utah or Miami? Tell us in the comments." },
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
