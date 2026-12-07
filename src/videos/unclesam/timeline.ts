// Uncle Sam (Paradox Town Short): Sam Wilson of Troy, his "U.S." barrels, the 1961 resolution, and the older uses of the name.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Uncle Sam was a real man... and he sold meat.", show: "Uncle Sam was a real man... and he sold meat." },
  { say: "His name was Samuel Wilson, a meat packer in Troy, New York, and the whole town called him Uncle Sam.", show: "His name was Samuel Wilson, a meat packer in Troy, New York, and the whole town called him Uncle Sam." },
  { say: "In the War of eighteen twelve, his company packed beef and pork for the army. Five thousand barrels.", show: "In the War of 1812, his company packed beef and pork for the army. 5,000 barrels." },
  { say: "Every barrel was stamped E. A., U. S., for the contractor, Elbert Anderson, and the United States.", show: "Every barrel was stamped E.A.-U.S., for the contractor, Elbert Anderson, and the United States." },
  { say: "Most of it went to an army camp nearby, with about six thousand soldiers.", show: "Most of it went to an army camp nearby, with about 6,000 soldiers." },
  { say: "And as the story goes, someone asked what U. S. stood for... and a worker joked, \"Uncle Sam.\"", show: "And as the story goes, someone asked what U.S. stood for... and a worker joked, \"Uncle Sam.\"" },
  { say: "The soldiers knew Sam. The joke spread. Soon, anything stamped U. S. belonged to Uncle Sam.", show: "The soldiers knew Sam. The joke spread. Soon, anything stamped U.S. belonged to Uncle Sam." },
  { say: "A century later, an artist painted Uncle Sam pointing right at you... and used his own face.", show: "A century later, an artist painted Uncle Sam pointing right at you... and used his own face." },
  { say: "And in nineteen sixty-one, Congress made it official, and saluted Sam Wilson as the original Uncle Sam.", show: "And in 1961, Congress made it official, and saluted Sam Wilson as the original Uncle Sam." },
  { say: "But here's the twist. The Wilson story first showed up in print in eighteen thirty, almost twenty years later.", show: "But here's the twist. The Wilson story first showed up in print in 1830, almost 20 years later." },
  { say: "And historians found \"Uncle Sam\" in a navy midshipman's diary from eighteen ten, two years before the war even started.", show: "And historians found \"Uncle Sam\" in a navy midshipman's diary from 1810, 2 years before the war even started." },
  { say: "So Sam Wilson may not have started the name at all. He may just be the man it stuck to.", show: "So Sam Wilson may not have started the name at all. He may just be the man it stuck to." },
  { say: "So was the real Uncle Sam a meat packer... or a joke on a barrel?", show: "So was the real Uncle Sam a meat packer... or a joke on a barrel?" },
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
