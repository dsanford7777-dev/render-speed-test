// The Star-Spangled Banner (Fort McHenry flag) was cut up for keepsakes by the family that owned it.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The Star-Spangled Banner, the real one, was cut up for souvenirs by the family that owned it.", show: "The Star-Spangled Banner, the real one, was cut up for souvenirs by the family that owned it." },
  { say: "People wrote letters begging for a piece, and lucky ones got one.", show: "People wrote letters begging for a piece, and lucky ones got one." },
  { say: "One man already had a red scrap and a white one, and wrote asking for blue.", show: "One man already had a red scrap and a white one, and wrote asking for blue." },
  { say: "Another piece went into a grave, buried with a soldier because his widow asked.", show: "Another piece went into a grave, buried with a soldier because his widow asked." },
  { say: "They even cut out a giant star, and nobody knows where it went.", show: "They even cut out a giant star, and nobody knows where it went." },
  { say: "You see, this huge flag rose over Fort McHenry the morning after British ships bombed it.", show: "You see, this huge flag rose over Fort McHenry the morning after British ships bombed it." },
  { say: "Francis Scott Key saw it, and wrote the words Americans still sing.", show: "Francis Scott Key saw it, and wrote the words Americans still sing." },
  { say: "It was thirty feet by forty-two.", show: "It was 30 feet by 42." },
  { say: "The fort's commander, George Armisted, ended up keeping it, and passed it down to his family.", show: "The fort's commander, George Armistead, ended up keeping it, and passed it down to his family." },
  { say: "His daughter Georgiana wrote that if they'd given everyone what they asked for, little would be left to show.", show: "His daughter Georgiana wrote that if they'd given everyone what they asked for, little would be left to show." },
  { say: "Still, the snipping went on for years.", show: "Still, the snipping went on for years." },
  { say: "The star, she wrote, was cut out for \"some official person.\"", show: "The star, she wrote, was cut out for \"some official person.\"" },
  { say: "One legend says that was Abraham Lincoln.", show: "One legend says that was Abraham Lincoln." },
  { say: "Another says it's in a soldier's grave.", show: "Another says it's in a soldier's grave." },
  { say: "There's no proof of either.", show: "There's no proof of either." },
  { say: "In all, over two hundred square feet of flag was given away.", show: "In all, over 200 square feet of flag was given away." },
  { say: "In nineteen twelve, her son gave the rest to the Smithsonian.", show: "In 1912, her son gave the rest to the Smithsonian." },
  { say: "Today it's eight feet shorter than when it was sewn.", show: "Today it's 8 feet shorter than when it was sewn." },
  { say: "Some lost scraps may still sit in drawers, unrecognized.", show: "Some lost scraps may still sit in drawers, unrecognized." },
  { say: "So where do you think that star went?", show: "So where do you think that star went?" },
];
// Word count (say): 230 ("Armisted" is the voice spelling of Armistead)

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
