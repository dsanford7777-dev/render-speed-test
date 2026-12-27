// Liberty Bell: the famous wide crack is the 1846 repair; the crack that silenced it is the thin one above it.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The famous crack in the Liberty Bell isn't the crack.", show: "The famous crack in the Liberty Bell isn't the crack." },
  { say: "It's the repair.", show: "It's the repair." },
  { say: "Workers made that wide gap on purpose, with a drill.", show: "Workers made that wide gap on purpose, with a drill." },
  { say: "Look closely, and you can still see the drill marks running down it.", show: "Look closely, and you can still see the drill marks running down it." },
  { say: "The crack that really silenced the bell is one most people miss.", show: "The crack that really silenced the bell is one most people miss." },
  { say: "You see, nobody wrote down when, but most likely, after about ninety years of hard ringing, the bell split.", show: "You see, nobody wrote down when, but most likely, after about 90 years of hard ringing, the bell split." },
  { say: "A thin crack like that rattles every time the bell rings.", show: "A thin crack like that rattles every time the bell rings." },
  { say: "So in eighteen forty-six, the city wanted it ringing again for Washington's birthday.", show: "So in 1846, the city wanted it ringing again for Washington's birthday." },
  { say: "Metal workers drilled along the crack, widening it so the two edges couldn't touch.", show: "Metal workers drilled along the crack, widening it so the two edges couldn't touch." },
  { say: "On the holiday, the bell rang out, loud and clear.", show: "On the holiday, the bell rang out, loud and clear." },
  { say: "Until noon.", show: "Until noon." },
  { say: "Then a brand-new crack zigzagged up through its side.", show: "Then a brand-new crack zigzagged up through its side." },
  { say: "It runs from the bell's short spelling of Philadelphia up through the word Liberty.", show: "It runs from the bell's short spelling of Philadelphia up through the word Liberty." },
  { say: "A newspaper said the old bell now hung \"irreparably cracked.\"", show: "A newspaper said the old bell now hung \"irreparably cracked.\"" },
  { say: "It never rang freely again. On special days, it is only gently tapped, like with a mallet on D-Day.", show: "It never rang freely again. On special days, it is only gently tapped, like with a mallet on D-Day." },
  { say: "It wasn't even its first crack: the bell first shipped from London cracked on its very first test ring.", show: "It wasn't even its first crack: the bell first shipped from London cracked on its very first test ring." },
  { say: "Two local workmen melted it down and cast it again.", show: "Two local workmen melted it down and cast it again." },
  { say: "So this bell was born from a crack, and silenced by one.", show: "So this bell was born from a crack, and silenced by one." },
  { say: "And the crack everyone photographs was supposed to save it.", show: "And the crack everyone photographs was supposed to save it." },
  { say: "Should they have left that first crack alone? What do you think?", show: "Should they have left that first crack alone? What do you think?" },
];
// Word count (say): 235 (no phonetic respellings)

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
