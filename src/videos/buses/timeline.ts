// Why school buses are yellow (Paradox Town Short #31): a 1939 conference at Columbia picked the color; no federal law requires it.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "School buses are yellow... because of fifty paint strips hung on one wall in New York.", show: "School buses are yellow... because of 50 paint strips hung on one wall in New York." },
  { say: "You see, in the nineteen thirties, there was no standard school bus color.", show: "You see, in the 1930s, there was no standard school bus color." },
  { say: "Kids rode to school in farm trucks, in buses of every color... and in one Kansas district, in horse-drawn wheat wagons.", show: "Kids rode to school in farm trucks, in buses of every color... and in one Kansas district, in horse-drawn wheat wagons." },
  { say: "Some states painted their buses red, white and blue, to make the kids patriotic.", show: "Some states painted their buses red, white and blue, to make the kids patriotic." },
  { say: "So a Columbia professor named Frank Cyr, born in a sod house in Nebraska, got a five thousand dollar Rockefeller grant to fix it.", show: "So a Columbia professor named Frank Cyr, born in a sod house in Nebraska, got a $5,000 Rockefeller grant to fix it." },
  { say: "In April, nineteen thirty-nine, he brought officials from all forty-eight states to New York.", show: "In April, 1939, he brought officials from all 48 states to New York." },
  { say: "For a week, they argued over aisle widths, ceiling heights and doors.", show: "For a week, they argued over aisle widths, ceiling heights and doors." },
  { say: "Then Cyr hung up fifty shades, from lemon yellow to deep orange-red.", show: "Then Cyr hung up 50 shades, from lemon yellow to deep orange-red." },
  { say: "Safety came first. They picked the one that was easiest to see in the early morning and at dusk, with black letters on it.", show: "Safety came first. They picked the one that was easiest to see in the early morning and at dusk, with black letters on it." },
  { say: "\"It wasn't because we thought it was beautiful,\" Cyr said. And the red, white and blue buses? He called them \"just camouflage.\"", show: "\"It wasn't because we thought it was beautiful,\" Cyr said. And the red, white and blue buses? He called them \"just camouflage.\"" },
  { say: "But here's the twist. No federal law says a school bus has to be yellow. Washington only recommends it.", show: "But here's the twist. No federal law says a school bus has to be yellow. Washington only recommends it." },
  { say: "And yet, almost ninety years later, about half a million buses still wear the color picked in that one room.", show: "And yet, almost 90 years later, about half a million buses still wear the color picked in that one room." },
  { say: "And Cyr himself? He always said it looked more orange.", show: "And Cyr himself? He always said it looked more orange." },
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
