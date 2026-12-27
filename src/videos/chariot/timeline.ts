// The Rose Bowl chariot races: after the 1902 49-0 blowout, Pasadena dropped football for Roman chariot races until 1916.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The first Rose Bowl was such a blowout that its hosts dropped football... and turned to Roman chariot races instead.", show: "The first Rose Bowl was such a blowout that its hosts dropped football... and turned to Roman chariot races instead." },
  { say: "The losing team gave up with eight minutes on the clock.", show: "The losing team gave up with 8 minutes on the clock." },
  { say: "The field had about a thousand seats, and more than seven thousand fans stampeded for them.", show: "The field had about 1,000 seats, and more than 7,000 fans stampeded for them." },
  { say: "And football didn't come back for fourteen years.", show: "And football didn't come back for 14 years." },
  { say: "You see, Pasadena started its Tournament of Roses to show off winter sunshine to snowed-in Easterners.", show: "You see, Pasadena started its Tournament of Roses to show off winter sunshine to snowed-in Easterners." },
  { say: "\"In New York, people are buried in snow,\" a founder said. \"Here our flowers are blooming.\"", show: "\"In New York, people are buried in snow,\" a founder said. \"Here our flowers are blooming.\"" },
  { say: "Then, in nineteen-oh-two, the organizers tried something bigger: college football.", show: "Then, in 1902, the organizers tried something bigger: college football." },
  { say: "Michigan's team came from the snow... and crushed Stanford, forty-nine to nothing.", show: "Michigan's team came from the snow... and crushed Stanford, 49 to nothing." },
  { say: "With eight minutes left, Stanford's captain offered to quit. Michigan agreed.", show: "With 8 minutes left, Stanford's captain offered to quit. Michigan agreed." },
  { say: "Organizers feared blowouts would keep crowds away.", show: "Organizers feared blowouts would keep crowds away." },
  { say: "So football was out, and soon the big show was Roman chariot racing.", show: "So football was out, and soon the big show was Roman chariot racing." },
  { say: "Four horses to a chariot, thundering around a dirt track, before crowds of more than twenty thousand.", show: "4 horses to a chariot, thundering around a dirt track, before crowds of more than 20,000." },
  { say: "Other years brought an ostrich race, where a bird threw its rider,", show: "Other years brought an ostrich race, where a bird threw its rider," },
  { say: "and an elephant racing a camel. The elephant won.", show: "and an elephant racing a camel. The elephant won." },
  { say: "But chariot teams were expensive, and dangerous.", show: "But chariot teams were expensive, and dangerous." },
  { say: "So in nineteen sixteen, football came back to stay.", show: "So in 1916, football came back to stay." },
  { say: "Washington State beat Brown, fourteen to nothing.", show: "Washington State beat Brown, 14 to nothing." },
  { say: "Another shutout.", show: "Another shutout." },
  { say: "So when the Rose Bowl kicks off, remember: for years, its big show was a chariot race.", show: "So when the Rose Bowl kicks off, remember: for years, its big show was a chariot race." },
  { say: "Which would you rather watch: the game, or the chariots?", show: "Which would you rather watch: the game, or the chariots?" },
];
// Word count (say): 230 (no phonetic respellings)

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
