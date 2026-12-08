// Claudette Colvin (Paradox Town Short): arrested at 15 in Montgomery in 1955; the law fell in 1956, her record stood until 2021.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This fifteen-year-old helped end bus segregation... and her arrest stayed on her record for sixty-six years.", show: "This 15-year-old helped end bus segregation... and her arrest stayed on her record for 66 years." },
  { say: "March second, nineteen fifty-five. Montgomery, Alabama. Claudette Colvin is riding the city bus home from school.", show: "March 2, 1955. Montgomery, Alabama. Claudette Colvin is riding the city bus home from school." },
  { say: "The front seats were for white riders. When they filled, Black riders had to give theirs up.", show: "The front seats were for white riders. When they filled, Black riders had to give theirs up." },
  { say: "That afternoon, the driver told her to get up for a white passenger. She stayed put.", show: "That afternoon, the driver told her to get up for a white passenger. She stayed put." },
  { say: "She said she'd paid her fare, and sitting there was her constitutional right.", show: "She said she'd paid her fare, and sitting there was her constitutional right." },
  { say: "She'd been studying Black history. She later said it felt like Harriet Tubman and Sojourner Truth were holding her down in that seat.", show: "She'd been studying Black history. She later said it felt like Harriet Tubman and Sojourner Truth were holding her down in that seat." },
  { say: "Two officers came aboard. Her books went flying. They handcuffed her, dragged her off, and locked her in a cell.", show: "Two officers came aboard. Her books went flying. They handcuffed her, dragged her off, and locked her in a cell." },
  { say: "She was charged with breaking the segregation law, disturbing the peace, and assaulting an officer.", show: "She was charged with breaking the segregation law, disturbing the peace, and assaulting an officer." },
  { say: "A court dropped the first two, kept the third, and put her on probation as a ward of the state.", show: "A court dropped the first two, kept the third, and put her on probation as a ward of the state." },
  { say: "Nine months later, Rosa Parks refused too, and the boycott began. Leaders felt a teenager was the wrong face for it.", show: "Nine months later, Rosa Parks refused too, and the boycott began. Leaders felt a teenager was the wrong face for it." },
  { say: "But in nineteen fifty-six, Claudette joined three other women suing the city, and testified in court.", show: "But in 1956, Claudette joined 3 other women suing the city, and testified in court." },
  { say: "The judges struck down bus segregation, and the Supreme Court agreed.", show: "The judges struck down bus segregation, and the Supreme Court agreed." },
  { say: "The law was gone. Her record wasn't.", show: "The law was gone. Her record wasn't." },
  { say: "In twenty twenty-one, at eighty-two, she asked a judge to clear it... and he did.", show: "In 2021, at 82, she asked a judge to clear it... and he did." },
];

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
