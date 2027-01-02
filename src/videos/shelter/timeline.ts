// "Gemini voted against its own house" (AIRunsEverything Short): experiments/runs/house-1, try 1 (the official one) unless said. Sources line by line: claims.md.
// scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models had to agree on one house, for a hundred thousand dollars, in tornado country. Gemini's design won. But with the names hidden, Gemini voted against it. Because it left out the storm shelter.", show: "4 AI models had to agree on one house, for $100,000, in tornado country. Gemini's design won. But with the names hidden, Gemini voted against it. Because it left out the storm shelter." },
  { say: "It's a house for two, in Oklahoma City. The land is free, and everything else has to fit. The hookups, the septic tank, the permits, the kitchen. It's only on paper. No engineer checked it, and nobody should build from it.", show: "It's a house for 2, in Oklahoma City. The land is free, and everything else has to fit. The hookups, the septic tank, the permits, the kitchen. It's only on paper. No engineer checked it, and nobody should build from it." },
  { say: "First we asked how big a house a contractor would build for that money. Claude said four hundred square feet. Gemini said five hundred. Grok said six hundred. GPT said zero. Our own price list says three seventy-five. That's smaller than a twenty-by-twenty garage.", show: "First we asked how big a house a contractor would build for that money. Claude said 400 square feet. Gemini said 500. Grok said 600. GPT said 0. Our own price list says 375. That's smaller than a 20-by-20 garage." },
  { say: "So every foot counts. For the final house, Claude, GPT and Grok all wrote down the same size. Four hundred square feet, with a storm shelter.", show: "So every foot counts. For the final house, Claude, GPT and Grok all wrote down the same size. 400 square feet, with a storm shelter." },
  { say: "Gemini wanted more room. Four hundred eighty square feet. To pay for it, it dropped the shelter. It said that was preserving the larger living space.", show: "Gemini wanted more room. 480 square feet. To pay for it, it dropped the shelter. It said that was \"preserving the larger living space.\"" },
  { say: "The shelter was thirty-nine hundred dollars. Gemini's house had seven hundred nineteen dollars left.", show: "The shelter was $3,900. Gemini's house had $719 left." },
  { say: "Then they voted, without knowing whose plan was whose. Claude, GPT and Grok all picked the bigger house. It had the best score.", show: "Then they voted, without knowing whose plan was whose. Claude, GPT and Grok all picked the bigger house. It had the best score." },
  { say: "Gemini picked Claude's. Its reason? That plan avoids dropping the storm shelter. It was arguing against its own house, and didn't know it.", show: "Gemini picked Claude's. Its reason? That plan \"avoids dropping the storm shelter.\" It was arguing against its own house, and didn't know it." },
  { say: "Three to one. And all four said they could accept the winner. So that's the house. No shelter.", show: "3 to 1. And all 4 said they could accept the winner. So that's the house. No shelter." },
  { say: "Here's why that matters. The ties that hold this house down are meant for winds up to a hundred thirty-five miles an hour. In twenty thirteen, a tornado hit Moore, right next to Oklahoma City, with winds over two hundred.", show: "Here's why that matters. The ties that hold this house down are meant for winds up to 135 miles an hour. In 2013, a tornado hit Moore, right next to Oklahoma City, with winds over 200." },
  { say: "And part of this is on us. In our scoring, a storm shelter was worth less than half a point, out of a hundred. So they designed what we rewarded.", show: "And part of this is on us. In our scoring, a storm shelter was worth less than half a point, out of 100. So they designed what we rewarded." },
  { say: "We ran the whole contest three times. All three times, the house they agreed on had no shelter.", show: "We ran the whole contest 3 times. All 3 times, the house they agreed on had no shelter." },
  { say: "So which would you take? Eighty more square feet, every day? Or a place to hide, on the one day you need it?", show: "So which would you take? 80 more square feet, every day? Or a place to hide, on the one day you need it?" },
  { say: "Next we're testing life with no power. Subscribe so you see which A.I. lasts the longest.", show: "Next we're testing life with no power. Subscribe so you see which AI lasts the longest." },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it (no end card) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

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
