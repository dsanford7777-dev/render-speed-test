// The White House gutted: Margaret Truman's piano leg through the floor (1948) to the Trumans' return (1952).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "A piano leg just broke through a floor in the White House.", show: "A piano leg just broke through a floor in the White House." },
  { say: "In the dining room below, plaster came raining down from the ceiling.", show: "In the dining room below, plaster came raining down from the ceiling." },
  { say: "And the piano wasn't the real problem.", show: "And the piano wasn't the real problem." },
  { say: "A giant chandelier had already threatened to fall on a party of guests...", show: "A giant chandelier had already threatened to fall on a party of guests..." },
  { say: "while the president sat in a bathtub upstairs.", show: "while the president sat in a bathtub upstairs." },
  { say: "He joked that he could have dropped through the ceiling, naked.", show: "He joked that he could have dropped through the ceiling, naked." },
  { say: "Some said the house was standing only out of habit.", show: "Some said the house was standing only out of habit." },
  { say: "You see, for generations, workers had cut its old beams for pipes and wires...", show: "You see, for generations, workers had cut its old beams for pipes and wires..." },
  { say: "and then piled a heavy new third floor on top.", show: "and then piled a heavy new third floor on top." },
  { say: "So President Truman moved his family across the street.", show: "So President Truman moved his family across the street." },
  { say: "Workers didn't patch it. They gutted it.", show: "Workers didn't patch it. They gutted it." },
  { say: "Everything inside the outer stone walls came out.", show: "Everything inside the outer stone walls came out." },
  { say: "The most famous house in America became a giant empty box.", show: "The most famous house in America became a giant empty box." },
  { say: "A bulldozer drove around inside.", show: "A bulldozer drove around inside." },
  { say: "To avoid cutting a bigger door, they took it apart and rebuilt it indoors.", show: "To avoid cutting a bigger door, they took it apart and rebuilt it indoors." },
  { say: "They dug new basements and raised a skeleton of steel.", show: "They dug new basements and raised a skeleton of steel." },
  { say: "Old scraps of the house were offered to the public as souvenirs.", show: "Old scraps of the house were offered to the public as souvenirs." },
  { say: "Workers also found charred wood, likely from the night British troops set the place on fire.", show: "Workers also found charred wood, likely from the night British troops set the place on fire." },
  { say: "In nineteen fifty-two, the Trumans finally moved back in.", show: "In 1952, the Trumans finally moved back in." },
  { say: "So the White House you picture is really an old shell... with a much newer house inside.", show: "So the White House you picture is really an old shell... with a much newer house inside." },
  { say: "Would you have saved those walls, or started over?", show: "Would you have saved those walls, or started over?" },
];
// Word count (say): 225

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
