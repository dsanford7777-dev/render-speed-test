// The 1876 plot to steal Lincoln's body (Springfield, IL), and why his coffin is now in a steel cage under concrete.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Abraham Lincoln's coffin sits in a steel cage, sealed in two tons of concrete... because somebody already tried to steal him.", show: "Abraham Lincoln's coffin sits in a steel cage, sealed in two tons of concrete... because somebody already tried to steal him." },
  { say: "You see, by eighteen seventy-six, Chicago counterfeiters had lost their engraver to prison.", show: "You see, by 1876, Chicago counterfeiters had lost their engraver to prison." },
  { say: "Their plan: steal Lincoln's body from his tomb in Springfield, Illinois, and hold it for ransom.", show: "Their plan: steal Lincoln's body from his tomb in Springfield, Illinois, and hold it for ransom." },
  { say: "The price: two hundred thousand dollars, and the engraver set free.", show: "The price: $200,000, and the engraver set free." },
  { say: "They struck on election night.", show: "They struck on election night." },
  { say: "But one gang member was a Secret Service informer, and detectives were waiting in the dark.", show: "But one gang member was a Secret Service informer, and detectives were waiting in the dark." },
  { say: "The thieves cracked open the marble sarcophagus and started pulling out the coffin.", show: "The thieves cracked open the marble sarcophagus and started pulling out the coffin." },
  { say: "Then a detective's pistol went off by accident, the lawmen fired at each other, and the thieves got away.", show: "Then a detective's pistol went off by accident, the lawmen fired at each other, and the thieves got away." },
  { say: "They were caught ten days later. But they weren't charged with stealing a body.", show: "They were caught 10 days later. But they weren't charged with stealing a body." },
  { say: "They got one year for trying to steal a seventy-five dollar coffin.", show: "They got 1 year for trying to steal a $75 coffin." },
  { say: "Lincoln's friends then hid the coffin inside the tomb, and for years, visitors mourned at an empty sarcophagus.", show: "Lincoln's friends then hid the coffin inside the tomb, and for years, visitors mourned at an empty sarcophagus." },
  { say: "In nineteen oh one, his son Robert insisted on the cage.", show: "In 1901, his son Robert insisted on the cage." },
  { say: "But first, they opened the coffin one last time, to be sure it was him.", show: "But first, they opened the coffin one last time, to be sure it was him." },
  { say: "His face was still recognizable.", show: "His face was still recognizable." },
  { say: "Watching was a teenage boy, Fleetwood Lindley, whose father guarded Lincoln's body.", show: "Watching was a teenage boy, Fleetwood Lindley, whose father guarded Lincoln's body." },
  { say: "He lived until nineteen sixty-three: the last person known to have seen Abraham Lincoln's face.", show: "He lived until 1963: the last person known to have seen Abraham Lincoln's face." },
  { say: "Would you have wanted that last look?", show: "Would you have wanted that last look?" },
];
// Word count (say): 226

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
