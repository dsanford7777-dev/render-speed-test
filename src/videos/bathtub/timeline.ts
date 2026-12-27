// Bathtub: H. L. Mencken's 1917 fake history of the first American bathtub, believed for over a century.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This bathtub weighed seventeen hundred and fifty pounds... and it never existed.", show: "This bathtub weighed 1,750 pounds... and it never existed." },
  { say: "The story said it was carved from mahogany, nearly seven feet long, and lined with sheet lead.", show: "The story said it was carved from mahogany, nearly seven feet long, and lined with sheet lead." },
  { say: "The floor beneath it had to be reinforced.", show: "The floor beneath it had to be reinforced." },
  { say: "Its hot water came through a pipe coiled inside the kitchen chimney.", show: "Its hot water came through a pipe coiled inside the kitchen chimney." },
  { say: "Doctors warned it caused rheumatic fevers, and Boston banned bathing without a doctor's advice.", show: "Doctors warned it caused rheumatic fevers, and Boston banned bathing without a doctor's advice." },
  { say: "You see, a newspaper writer, H. L. Mencken, made it all up in nineteen seventeen.", show: "You see, a newspaper writer, H. L. Mencken, made it all up in 1917." },
  { say: "He wrote that America's first bathtub was filled in Cincinnati, seventy-five years before.", show: "He wrote that America's first bathtub was filled in Cincinnati, 75 years before." },
  { say: "He invented a Virginia tax of thirty dollars a year on every tub.", show: "He invented a Virginia tax of $30 a year on every tub." },
  { say: "And a hero: President Millard Fillmore, who supposedly put the first bathtub in the White House.", show: "And a hero: President Millard Fillmore, who supposedly put the first bathtub in the White House." },
  { say: "Mencken said he just wanted some harmless fun in war days.", show: "Mencken said he just wanted some harmless fun in war days." },
  { say: "But newspapers reprinted it as fact. Mencken found it in medical journals, in Congress, and in reference books.", show: "But newspapers reprinted it as fact. Mencken found it in medical journals, in Congress, and in reference books." },
  { say: "In nineteen twenty-six, he confessed.", show: "In 1926, he confessed." },
  { say: "He wrote that one paper printed his confession, then three weeks later reprinted the fake as news.", show: "He wrote that one paper printed his confession, then three weeks later reprinted the fake as news." },
  { say: "And in nineteen fifty-two, President Truman told the Fillmore bathtub story in a speech, and gave the credit to Mrs. Fillmore.", show: "And in 1952, President Truman told the Fillmore bathtub story in a speech, and gave the credit to Mrs. Fillmore." },
  { say: "The mahogany tub was never built. But it's been floating around for over a century.", show: "The mahogany tub was never built. But it's been floating around for over a century." },
  { say: "What \"fact\" did you believe for years, until you found out it was made up?", show: "What \"fact\" did you believe for years, until you found out it was made up?" },
];
// Word count (say): 225 ('Mencken' said MENG-ken)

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
