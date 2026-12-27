// Clint Eastwood's 1951 Navy plane ditching off Point Reyes and his swim to shore (Sept. 30, 1951).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
// "Point Ray-ess" in say = Point Reyes (said RAY-ess); the caption shows the real spelling.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "A Navy bomber ran out of fuel over the Pacific... and crammed in the back was a hitchhiker: Clint Eastwood.", show: "A Navy bomber ran out of fuel over the Pacific... and crammed in the back was a hitchhiker: Clint Eastwood." },
  { say: "The radios went out. His oxygen had run out.", show: "The radios went out. His oxygen had run out." },
  { say: "With fog rolling in over rough water, the pilot put the plane down on the open sea.", show: "With fog rolling in over rough water, the pilot put the plane down on the open sea." },
  { say: "You see, in nineteen fifty-one, a soldier in uniform could ride military planes for free.", show: "You see, in 1951, a soldier in uniform could ride military planes for free." },
  { say: "Eastwood, a twenty-one-year-old Army private, was heading back to Fort Ord from Seattle.", show: "Eastwood, a 21-year-old Army private, was heading back to Fort Ord from Seattle." },
  { say: "The plane came down off Point Ray-ess, north of San Francisco, right side up.", show: "The plane came down off Point Reyes, north of San Francisco, right side up." },
  { say: "Both men got out of the sinking plane and inflated rubber life rafts.", show: "Both men got out of the sinking plane and inflated rubber life rafts." },
  { say: "They paddled together toward shore, until the breakers split them up.", show: "They paddled together toward shore, until the breakers split them up." },
  { say: "The surf threw Eastwood out of his raft.", show: "The surf threw Eastwood out of his raft." },
  { say: "Every time he got close, it dragged him back out.", show: "Every time he got close, it dragged him back out." },
  { say: "He dragged himself ashore and stumbled into an RCA radio station.", show: "He dragged himself ashore and stumbled into an RCA radio station." },
  { say: "The operator said the soaked soldier was dazed and could hardly speak.", show: "The operator said the soaked soldier was dazed and could hardly speak." },
  { say: "The pilot's raft reached a ranch up the coast. The Coast Guard reunited them, both unhurt.", show: "The pilot's raft reached a ranch up the coast. The Coast Guard reunited them, both unhurt." },
  { say: "The next day, it was front-page news.", show: "The next day, it was front-page news." },
  { say: "And the strange part? The soldier who nearly drowned was a swimming instructor.", show: "And the strange part? The soldier who nearly drowned was a swimming instructor." },
  { say: "Sixty-five years later, he directed a film about a pilot landing a jet on a river.", show: "65 years later, he directed a film about a pilot landing a jet on a river." },
  { say: "As for his pilot... sixteen months later, he vanished on a night mission over North Korea.", show: "As for his pilot... 16 months later, he vanished on a night mission over North Korea." },
  { say: "Would you have hitched that ride?", show: "Would you have hitched that ride?" },
];
// Word count (say): 234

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
  // guard: a shot list may name a segment past the end (never throw while the bundle loads)
  if (!(seg >= 0 && seg < SEG_TIMES.length)) return Math.round((seg < 0 ? 0 : SEG_TIMES[SEG_TIMES.length - 1][1]) * FPS);
  const ws = words().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
