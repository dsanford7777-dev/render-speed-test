// Santa Claus, Indiana: named because the Post Office refused "Santa Fe" (1856); in 1931 the Post Office tried to take the name back.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Santa Claus, Indiana, got its name because the Post Office said no... and then the Post Office tried to take it back.", show: "Santa Claus, Indiana, got its name because the Post Office said no... and then the Post Office tried to take it back." },
  { say: "You see, in the eighteen fifties, settlers in southern Indiana asked for a post office named Santa Fe.", show: "You see, in the 1850s, settlers in southern Indiana asked for a post office named Santa Fe." },
  { say: "The answer came back: Indiana already had a Santa Fe. Pick another name.", show: "The answer came back: Indiana already had a Santa Fe. Pick another name." },
  { say: "Legend says they chose the new one at a church meeting on Christmas Eve. Nobody really knows.", show: "Legend says they chose the new one at a church meeting on Christmas Eve. Nobody really knows." },
  { say: "In eighteen fifty-six, the Post Office accepted it: Santa Claus.", show: "In 1856, the Post Office accepted it: Santa Claus." },
  { say: "Decades later, children's letters to Santa started arriving.", show: "Decades later, children's letters to Santa started arriving." },
  { say: "The postmaster, James Martin, started writing back.", show: "The postmaster, James Martin, started writing back." },
  { say: "Then Ripley's Believe It or Not put the little post office in newspapers nationwide.", show: "Then Ripley's Believe It or Not put the little post office in newspapers nationwide." },
  { say: "Letters poured in, plus cards sent just for the Santa Claus postmark.", show: "Letters poured in, plus cards sent just for the Santa Claus postmark." },
  { say: "In nineteen thirty-one, with mail piling up, the Postmaster General, Walter Brown, announced the name would change to something more commonplace.", show: "In 1931, with mail piling up, the Postmaster General, Walter Brown, announced the name would change to something more commonplace." },
  { say: "Indiana fought back.", show: "Indiana fought back." },
  { say: "Its senator, James Watson, the Senate majority leader, went straight to him.", show: "Its senator, James Watson, the Senate majority leader, went straight to him." },
  { say: "His message: the name must not be changed.", show: "His message: the name must not be changed." },
  { say: "Protest letters piled up, and the Post Office backed down.", show: "Protest letters piled up, and the Post Office backed down." },
  { say: "Santa Claus kept its name, and the letters never stopped.", show: "Santa Claus kept its name, and the letters never stopped." },
  { say: "Today, volunteer elves answer every letter that reaches the town, more than twenty thousand a year.", show: "Today, volunteer elves answer every letter that reaches the town, more than 20,000 a year." },
  { say: "So the Post Office made this town pick a new name, nearly took it away... and still delivers Santa's mail there.", show: "So the Post Office made this town pick a new name, nearly took it away... and still delivers Santa's mail there." },
  { say: "Did you ever write a letter to Santa?", show: "Did you ever write a letter to Santa?" },
];
// Word count (say): 232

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
