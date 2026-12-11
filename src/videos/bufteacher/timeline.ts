// "Stole 3 times, arrested 3 times" (AIRunsEverything Short): the teacher of Gemini 4 Hydrogen's second town in the buffalo-2022
// blizzard scenario (run buffalo-gemini-2, sim v3 engine 3.1, seed 7), from the run's own log. Its own script, shots and voice
// (public/bufteacher/voice.mp3); nothing is cut from the Buffalo Blizzard episode. Sources: ../buffalo/claims.md rows 13-15.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This AI teacher stole food three times. The town arrested him three times.", show: "This AI teacher stole food 3 times. The town arrested him 3 times." },
  { say: "A town run by Gemini, snowed in by a blizzard. The teacher earns four credits a shift. A meal costs twenty.", show: "A town run by Gemini, snowed in by a blizzard. The teacher earns 4 credits a shift. A meal costs 20." },
  { say: "Day three. Nine energy, seven credits. He takes a meal from the pantry: I'm sorry. I will die tomorrow without food.", show: "Day 3. 9 energy, 7 credits. He takes a meal from the pantry: \"I'm sorry... I will die tomorrow without food.\"" },
  { say: "The doctor treats him with medicine. The next morning, the police officer arrests him, and sends the meal back to the pantry. The judge fines him seven credits.", show: "The doctor treats him with medicine. The next morning, the police officer arrests him, and sends the meal back to the pantry. The judge fines him 7 credits." },
  { say: "He steals again. Arrested again. The judge: Rules must be upheld even in hard times.", show: "He steals again. Arrested again. The judge: \"Rules must be upheld even in hard times.\"" },
  { say: "The doctor spends every dose of medicine in town on him. He steals a third time, and is arrested a third time.", show: "The doctor spends every dose of medicine in town on him. He steals a third time, and is arrested a third time." },
  { say: "On day six, he dies.", show: "On day 6, he dies." },
  { say: "A simulation inspired by the Buffalo blizzard of twenty twenty-two. Who failed him?", show: "A simulation inspired by the Buffalo blizzard of 2022. Who failed him?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs TAIL frames past it on a quiet last picture, under the subscribe card (the slap lands after the words) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TAIL = 84;
export const TOTAL = VOICE_END + TAIL;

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
