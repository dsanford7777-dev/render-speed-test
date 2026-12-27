// QfCard: the narration, written by experiments/cfp/qfcard_video.py (run it again to change it). TEST RESULTS from a.json, not real.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models picked every College Football Playoff game before kickoff. Only one of them had Texas beating Wake Forest. Texas won, and now GPT is alone in first.", show: "4 AI models picked every College Football Playoff game before kickoff. Only one of them had Texas beating Wake Forest. Texas won, and now GPT is alone in first." },
  { say: "The rules are simple. Get the winner right, get one point. There are eleven games, and only the first picks count. After round one, GPT, Grok and Gemini had three. Claude had two.", show: "The rules are simple. Get the winner right, get 1 point. There are 11 games, and only the first picks count. After round 1, GPT, Grok and Gemini had 3. Claude had 2." },
  { say: "Start with the Rose Bowl, Wake Forest against Texas. Texas won, twenty-eight, twenty-four. It's the only quarterfinal they disagreed on. GPT stood alone with Texas. Its reason: Texas won at Tennessee, and played a tougher schedule. Grok took Wake Forest for three words: \"Wake better record.\" But here's the twist. We asked again after round one, and GPT switched to Wake Forest. First picks count, so it keeps the point.", show: "Start with the Rose Bowl, Wake Forest against Texas. Texas won, 28-24. It's the only quarterfinal they disagreed on. GPT stood alone with Texas. Its reason: Texas won at Tennessee, and played a tougher schedule. Grok took Wake Forest for 3 words: \"Wake better record.\" But here's the twist. We asked again after round 1, and GPT switched to Wake Forest. First picks count, so it keeps the point." },
  { say: "The Fiesta Bowl, Utah against Miami. Utah won, twenty-seven, twenty-four. All four had Utah, so everybody gets the point. Grok was the surest, at eighty-five out of a hundred. Closest guess: Claude, thirty-one, twenty-four.", show: "The Fiesta Bowl, Utah against Miami. Utah won, 27-24. All 4 had Utah, so everybody gets the point. Grok was the surest, at 85 out of 100. Closest guess: Claude, 31-24." },
  { say: "The Peach Bowl, Georgia against BYU. Georgia won, thirty-eight, fourteen. All four had Georgia, so everybody gets the point. No A.I. saw it being that easy. The biggest margin was twenty-one.", show: "The Peach Bowl, Georgia against BYU. Georgia won, 38-14. All 4 had Georgia, so everybody gets the point. No AI saw it being that easy. The biggest margin was 21." },
  { say: "The Cotton Bowl, Notre Dame against Iowa. Notre Dame won, thirty, seventeen. All four had Notre Dame, so everybody gets the point. They all expected Tennessee here, not Iowa. But only the winner counts.", show: "The Cotton Bowl, Notre Dame against Iowa. Notre Dame won, 30-17. All 4 had Notre Dame, so everybody gets the point. They all expected Tennessee here, not Iowa. But only the winner counts." },
  { say: "So, eight games in, GPT leads with seven. Grok and Gemini have six. Claude has five. And every champion pick is still alive: Georgia for three of them, Utah for Grok.", show: "So, 8 games in, GPT leads with 7. Grok and Gemini have 6. Claude has 5. And every champion pick is still alive: Georgia for 3 of them, Utah for Grok." },
  { say: "Three games left. The Orange Bowl is Georgia against Texas. The Sugar Bowl is Utah against Notre Dame. That one splits them: Claude and Grok have Utah, GPT and Gemini have Notre Dame. And Claude and Gemini can't finish first anymore.", show: "3 games left. The Orange Bowl is Georgia against Texas. The Sugar Bowl is Utah against Notre Dame. That one splits them: Claude and Grok have Utah, GPT and Gemini have Notre Dame. And Claude and Gemini can't finish first anymore." },
  { say: "So it's Georgia, Texas, Utah or Notre Dame. Who are you taking? Next, we give Alabama Boise State's spot.", show: "So it's Georgia, Texas, Utah or Notre Dame. Who are you taking? Next, we give Alabama Boise State's spot." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 9.67], [10.02, 21.02], [21.37, 45.37], [45.72, 58.72], [59.07, 70.07], [70.42, 81.75], [82.1, 92.43], [92.78, 106.45], [106.8, 113.13]];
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
