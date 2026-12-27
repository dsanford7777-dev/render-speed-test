// Bank of Vernal, Utah (1916): its pressed-brick front came by parcel post, about 15,000 bricks ten to a crate.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This bank's brick front came through the mail.", show: "This bank's brick front came through the mail." },
  { say: "About fifteen thousand bricks, each one wrapped in paper, packed ten to a wooden crate.", show: "About 15,000 bricks, each one wrapped in paper, packed 10 to a wooden crate." },
  { say: "About fifteen hundred crates. About thirty-seven tons of bricks, sent as parcels.", show: "About 1,500 crates. About 37 tons of bricks, sent as parcels." },
  { say: "And they went the long way around: nearly four hundred miles.", show: "And they went the long way around: nearly 400 miles." },
  { say: "You see, in nineteen sixteen, Vernal, Utah, sat far from any railroad.", show: "You see, in 1916, Vernal, Utah, sat far from any railroad." },
  { say: "A bank director wanted fancy pressed bricks for its new two-story building.", show: "A bank director wanted fancy pressed bricks for its new two-story building." },
  { say: "The nearest were made in Salt Lake City, and freight haulers charged a fortune.", show: "The nearest were made in Salt Lake City, and freight haulers charged a fortune." },
  { say: "So the director, William Colt-harp, turned to the mail.", show: "So the director, William Coltharp, turned to the mail." },
  { say: "Parcel post was only three years old, and mailing cost less than half the freight price.", show: "Parcel post was only 3 years old, and mailing cost less than half the freight price." },
  { say: "The catch: no parcel over fifty pounds. So, ten bricks to a crate.", show: "The catch: no parcel over 50 pounds. So, 10 bricks to a crate." },
  { say: "The crates rode a train into Colorado, then a little narrow-gauge railroad, then trucks.", show: "The crates rode a train into Colorado, then a little narrow-gauge railroad, then trucks." },
  { say: "Vernal's post office was already taking in about two tons of mail a day.", show: "Vernal's post office was already taking in about 2 tons of mail a day." },
  { say: "Now a bank's front was arriving, fifty pounds at a time.", show: "Now a bank's front was arriving, 50 pounds at a time." },
  { say: "Then Washington noticed.", show: "Then Washington noticed." },
  { say: "The Post Office ruled: over two hundred pounds a day, from one sender to one person, needed Washington's say-so first.", show: "The Post Office ruled: over 200 pounds a day, from one sender to one person, needed Washington's say-so first." },
  { say: "Too late. The bricks had already made it to Vernal.", show: "Too late. The bricks had already made it to Vernal." },
  { say: "That bank still stands on Vernal's Main Street, known as the Parcel Post Bank.", show: "That bank still stands on Vernal's Main Street, known as the Parcel Post Bank." },
  { say: "And one of its mailed bricks now sits in the Smithsonian.", show: "And one of its mailed bricks now sits in the Smithsonian." },
  { say: "What's the strangest thing you'd ever send through the mail?", show: "What's the strangest thing you'd ever send through the mail?" },
];
// Word count (say): 229 by whitespace ('Colt-harp' = Coltharp)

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
