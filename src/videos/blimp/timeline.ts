// The ghost blimp L-8 (Paradox Town Short, backlog #36): the Navy blimp that came down in a Daly City street on Aug 16, 1942,
// with its two-man crew gone. Lt. Ernest Cody and Ensign Charles Adams were never found; the mystery is unsolved.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
// "Daly" is spelled "Daily" in `say` (pronounced DAY-lee); "L-8" is read "L eight".
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "A Navy blimp came down on a street in Daily City, California... and there was nobody inside.", show: "A Navy blimp came down on a street in Daly City, California... and there was nobody inside." },
  { say: "That morning in August nineteen forty-two, the L eight had lifted off from Treasure Island, in San Francisco Bay, to hunt for Japanese submarines.", show: "That morning in August 1942, the L-8 had lifted off from Treasure Island, in San Francisco Bay, to hunt for Japanese submarines." },
  { say: "Aboard were two officers: Lieutenant Ernest Cody and Ensign Charles Adams.", show: "Aboard were two officers: Lieutenant Ernest Cody and Ensign Charles Adams." },
  { say: "Off the coast, they radioed that they were investigating an oil slick.", show: "Off the coast, they radioed that they were investigating an oil slick." },
  { say: "It was the last anyone heard from them.", show: "It was the last anyone heard from them." },
  { say: "Hours later, the blimp drifted in and bumped down on a beach.", show: "Hours later, the blimp drifted in and bumped down on a beach." },
  { say: "Two fishermen grabbed its lines, but it tore free, dropped one of its depth charges, and rose again.", show: "Two fishermen grabbed its lines, but it tore free, dropped one of its depth charges, and rose again." },
  { say: "Sagging as it lost helium, it scraped over rooftops and settled into a Daily City street.", show: "Sagging as it lost helium, it scraped over rooftops and settled into a Daly City street." },
  { say: "Firemen ran to the control car. Its door was standing open.", show: "Firemen ran to the control car. Its door was standing open." },
  { say: "The parachutes were still aboard. So was the life raft. The radio worked.", show: "The parachutes were still aboard. So was the life raft. The radio worked." },
  { say: "The only things missing were the two men, and their life jackets.", show: "The only things missing were the two men, and their life jackets." },
  { say: "The Navy searched the sea and the coast.", show: "The Navy searched the sea and the coast." },
  { say: "Neither man was ever found.", show: "Neither man was ever found." },
  { say: "The Navy's best guess: one slipped from the open door, and the other fell trying to save him. Even the Navy called that conjecture.", show: "The Navy's best guess: one slipped from the open door, and the other fell trying to save him. Even the Navy called that conjecture." },
  { say: "And the blimp? It was repaired, and it flew for the Navy again.", show: "And the blimp? It was repaired, and it flew for the Navy again." },
  { say: "Today its empty control car sits in the National Naval Aviation Museum in Pensacola, Florida.", show: "Today its empty control car sits in the National Naval Aviation Museum in Pensacola, Florida." },
  { say: "What do you think happened out there?", show: "What do you think happened out there?" },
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
