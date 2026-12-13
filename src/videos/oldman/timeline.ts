// The Old Man of the Mountain (Paradox Town Short, Dec 18 2026): New Hampshire held a granite face onto Cannon Mountain for nearly ninety years, put it on the 2000 quarter, and lost it in May 2003.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This stone face was bolted to a mountain for nearly ninety years, and later glued.", show: "This stone face was bolted to a mountain for nearly ninety years, and later glued." },
  { say: "And in two thousand, New Hampshire put it on the quarter.", show: "And in 2000, New Hampshire put it on the quarter." },
  { say: "Surveyors first spotted it in eighteen oh five: five granite ledges on Cannon Mountain that made an old man's profile.", show: "Surveyors first spotted it in 1805: five granite ledges on Cannon Mountain that made an old man's profile." },
  { say: "Forty feet tall, twelve hundred feet up.", show: "40 feet tall, 1,200 feet up." },
  { say: "By nineteen sixteen the forehead was slipping, so a quarry man named Edward Geddes tied it back to the cliff.", show: "By 1916 the forehead was slipping, so a quarry man named Edward Geddes tied it back to the cliff." },
  { say: "In nineteen forty-five it became the state emblem.", show: "In 1945 it became the state emblem." },
  { say: "Then came Neels NEEL-sen, a state bridge man.", show: "Then came Niels Nielsen, a state bridge man." },
  { say: "Every summer for decades he hung over the face on a steel cable, sealed the cracks with epoxy and sprayed off the moss.", show: "Every summer for decades he hung over the face on a steel cable, sealed the cracks with epoxy and sprayed off the moss." },
  { say: "The crew called it the Old Man's shave and a haircut.", show: "The crew called it the Old Man's shave and a haircut." },
  { say: "His son David took over.", show: "His son David took over." },
  { say: "The face rode on license plates, highway signs, and then the quarter.", show: "The face rode on license plates, highway signs, and then the quarter." },
  { say: "Less than three years later, in May two thousand three, clouds hid the cliff for two days.", show: "Less than three years later, in May 2003, clouds hid the cliff for two days." },
  { say: "On Saturday morning, a park trail crew looked up.", show: "On Saturday morning, a park trail crew looked up." },
  { say: "The face was gone.", show: "The face was gone." },
  { say: "Only the cables and epoxy were left.", show: "Only the cables and epoxy were left." },
  { say: "David NEEL-sen said: the oldest person in my family just died.", show: "David Nielsen said: \"The oldest person in my family just died.\"" },
  { say: "The state chose not to rebuild him on the cliff.", show: "The state chose not to rebuild him on the cliff." },
  { say: "Instead, by Profile Lake, seven steel profilers stand.", show: "Instead, by Profile Lake, seven steel profilers stand." },
  { say: "Stand on the right spot, line one up with the cliff, and the Old Man is back.", show: "Stand on the right spot, line one up with the cliff, and the Old Man is back." },
  { say: "Would you have kept gluing him on?", show: "Would you have kept gluing him on?" },
];
// Word count: 230 spoken words (222 caption words), 20 lines; target ~220 wpm.

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs on 100 frames past it into the loop shot, where the subscribe card plays */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 100;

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
