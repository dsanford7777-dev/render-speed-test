// Hibbing, Minnesota (backlog #39): the town that moved two miles, 1919-21, and the pit that took the old site anyway.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "In Minnesota, a mining company told a whole town it could stay. Several years later, that town was rolling down the road.", show: "In Minnesota, a mining company told a whole town it could stay. Several years later, that town was rolling down the road." },
  { say: "Hibbing sat on iron ore, and by the nineteen-tens the Oliver Iron Mining Company's open pit surrounded it on three sides.", show: "Hibbing sat on iron ore, and by the 1910s the Oliver Iron Mining Company's open pit surrounded it on three sides." },
  { say: "In nineteen twelve, the company said it had no plans to move the town.", show: "In 1912, the company said it had no plans to move the town." },
  { say: "In nineteen eighteen, it changed its mind. The north end of Hibbing had to go.", show: "In 1918, it changed its mind. The north end of Hibbing had to go." },
  { say: "Mayor Victor Power's village agreed, and the company paid for a new downtown to the south, with a grand new hotel.", show: "Mayor Victor Power's village agreed, and the company paid for a new downtown to the south, with a grand new hotel." },
  { say: "Crews set houses on logs and rolled them south with horses, tractors and a steam crawler.", show: "Crews set houses on logs and rolled them south with horses, tractors and a steam crawler." },
  { say: "About two hundred buildings made the trip. The biggest were cut into two or three pieces and moved separately.", show: "About 200 buildings made the trip. The biggest were cut into two or three pieces and moved separately." },
  { say: "Stories say families rode along inside, and one mother went into labor at the old address and gave birth at the new one. Minnesota's historical society calls those stories legends.", show: "Stories say families rode along inside, and one mother went into labor at the old address and gave birth at the new one. Minnesota's historical society calls those stories legends." },
  { say: "But moving the town didn't save the old one.", show: "But moving the town didn't save the old one." },
  { say: "The company came back for what was left of North Hibbing, bought it up and cleared it.", show: "The company came back for what was left of North Hibbing, bought it up and cleared it." },
  { say: "Today part of old Hibbing lies inside the Hull-Rust mine, a pit people call the Grand Canyon of the North.", show: "Today part of old Hibbing lies inside the Hull-Rust mine, a pit people call the Grand Canyon of the North." },
  { say: "You can stand at the edge and look down at where part of Hibbing used to be. Would you have moved?", show: "You can stand at the edge and look down at where part of Hibbing used to be. Would you have moved?" },
];
// Word count (say): 227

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
