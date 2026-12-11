// Charles Tyson Yerkes (Paradox Town Short #50): the Philadelphia ex-convict who financed three London Tube lines and died before they opened.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Three of London's Tube lines were financed by an American who'd done time in a Philadelphia prison.", show: "Three of London's Tube lines were financed by an American who'd done time in a Philadelphia prison." },
  { say: "His name was Charles Tyson Yerkes.", show: "His name was Charles Tyson Yerkes." },
  { say: "In eighteen seventy-one, he was a Philadelphia broker selling the city's bonds.", show: "In 1871, he was a Philadelphia broker selling the city's bonds." },
  { say: "Then the Great Chicago Fire set off a panic, and he couldn't pay the city what he owed.", show: "Then the Great Chicago Fire set off a panic, and he couldn't pay the city what he owed." },
  { say: "He was convicted of larceny and sentenced to thirty-three months in Eastern State Penitentiary.", show: "He was convicted of larceny and sentenced to 33 months in Eastern State Penitentiary." },
  { say: "He walked out after seven, with a pardon.", show: "He walked out after seven, with a pardon." },
  { say: "So he started over in Chicago, buying up street railways and ringing downtown with the elevated Loop.", show: "So he started over in Chicago, buying up street railways and ringing downtown with the elevated Loop." },
  { say: "When Chicago turned against him, he sold out and sailed for London.", show: "When Chicago turned against him, he sold out and sailed for London." },
  { say: "From nineteen hundred, he took over stalled tube schemes: Baker Street and Waterloo, Piccadilly, Hampstead.", show: "From 1900, he took over stalled tube schemes: Baker Street and Waterloo, Piccadilly, Hampstead." },
  { say: "He electrified the steam-hauled District Railway, and beside the Thames he built Lots Road, for a short time the biggest power station in Europe.", show: "He electrified the steam-hauled District Railway, and beside the Thames he built Lots Road, for a short time the biggest power station in Europe." },
  { say: "But the borrowing piled up.", show: "But the borrowing piled up." },
  { say: "On December twenty-ninth, nineteen oh five, he died at the Waldorf-Astoria in New York.", show: "On December 29, 1905, he died at the Waldorf-Astoria in New York." },
  { say: "Not one of his tube lines had opened.", show: "Not one of his tube lines had opened." },
  { say: "His estate was sold off to pay his debts.", show: "His estate was sold off to pay his debts." },
  { say: "Ten weeks later, the Bakerloo opened. Then the Piccadilly. Then the Hampstead line, now part of the Northern.", show: "Ten weeks later, the Bakerloo opened. Then the Piccadilly. Then the Hampstead line, now part of the Northern." },
  { say: "Would you have trusted him with your money?", show: "Would you have trusted him with your money?" },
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
