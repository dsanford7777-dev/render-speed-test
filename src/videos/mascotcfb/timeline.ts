// "All Four AIs Picked the Same Dumbest Mascot" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen write their own rulebooks for "dumb" and score college football mascots: 127 without photos (run
// mascots-college-1), then 12 finalists without photos, with a swapped rulebook, and with photos (run mascots-college-2).
// Each AI's first try is shown; tries 2 and 3 are only used where the line says so. Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four A.I. models to find the dumbest mascot in college football. Without photos, they split, two against two. Then we showed them the pictures, and all four picked the Stanford Tree.", show: "We asked 4 AI models to find the dumbest mascot in college football. Without photos, they split, 2 against 2. Then we showed them the pictures, and all 4 picked the Stanford Tree." },
  { say: "First, Claude, GPT, Grok and Gemini each wrote their own rulebook for dumb. Four categories, forty points, before they saw a single mascot. Gemini scored intimidation failure. GPT scored unintended silliness. Then they read a list of a hundred and twenty-seven mascots, and their top picks became twelve finalists.", show: "First, Claude, GPT, Grok and Gemini each wrote their own rulebook for dumb. 4 categories, 40 points, before they saw a single mascot. Gemini scored intimidation failure. GPT scored unintended silliness. Then they read a list of 127 mascots, and their top picks became 12 finalists." },
  { say: "Without photos, GPT and Grok put Western Kentucky's Big Red on top. The team is the Hilltoppers. The mascot is, in Claude's words, a generic red blob that is not any animal.", show: "Without photos, GPT and Grok put Western Kentucky's Big Red on top. The team is the Hilltoppers. The mascot is, in Claude's words, \"a generic red blob that is not any animal.\"" },
  { say: "GPT also went after Iowa State. The team is the Cyclones. The mascot is a cardinal. GPT's note: a bird has little connection to a cyclone.", show: "GPT also went after Iowa State. The team is the Cyclones. The mascot is a cardinal. GPT's note: \"a bird has little connection to a cyclone.\"" },
  { say: "Next, we made them trade rulebooks. Using Gemini's, Claude gave first place to Wake Forest's Demon Deacon, and called him a pathetic symbol of athletic dominance. Gemini, using Grok's, had the same Deacon dead last. Its word for him? Sophisticated.", show: "Next, we made them trade rulebooks. Using Gemini's, Claude gave first place to Wake Forest's Demon Deacon, and called him \"a pathetic symbol of athletic dominance.\" Gemini, using Grok's, had the same Deacon dead last. Its word for him? \"Sophisticated.\"" },
  { say: "Then came the photos. Grok had the Tree first out of all hundred and twenty-seven, then tenth among the finalists. With the pictures, first again. Grok called it a craft project that escaped the band.", show: "Then came the photos. Grok had the Tree first out of all 127, then 10th among the finalists. With the pictures, first again. Grok called it \"a craft project that escaped the band.\"" },
  { say: "Claude said it wandered off a parade float. Gemini saw a tropical piñata that gained sentience. GPT saw a collapsing tropical costume. Four judges, four first places.", show: "Claude said it \"wandered off a parade float.\" Gemini saw \"a tropical piñata\" that \"gained sentience.\" GPT saw \"a collapsing tropical costume.\" 4 judges, 4 first places." },
  { say: "Is that solid? We asked everyone twice more. Claude, GPT and Gemini said the Tree every time. Grok changed its mind twice, to Indiana's bison, then to Big Red.", show: "Is that solid? We asked everyone twice more. Claude, GPT and Gemini said the Tree every time. Grok changed its mind twice, to Indiana's bison, then to Big Red." },
  { say: "Behind the Tree, they argued about Syracuse, a giant orange with legs. Gemini had it second: nothing strikes fear into an opponent quite like a cheerful piece of citrus fruit. GPT disagreed. A team called the Orange, with an orange? That makes sense. Eleventh.", show: "Behind the Tree, they argued about Syracuse, a giant orange with legs. Gemini had it second: \"Nothing strikes fear into an opponent quite like a cheerful piece of citrus fruit.\" GPT disagreed. A team called the Orange, with an orange? That makes sense. 11th." },
  { say: "GPT's own target was Purdue Pete, the railroad worker with the giant plastic head. It called him accidental nightmare comedy.", show: "GPT's own target was Purdue Pete, the railroad worker with the giant plastic head. It called him \"accidental nightmare comedy.\"" },
  { say: "And the least dumb of the twelve? Toledo. They're the Rockets, and the mascots are rockets.", show: "And the least dumb of the 12? Toledo. They're the Rockets, and the mascots are rockets." },
  { say: "Now, Stanford fans have a defense. The Tree isn't an official mascot. It belongs to the band, and a student builds a new one every year. Gemini's own argument against its pick: the Tree is a self-aware joke.", show: "Now, Stanford fans have a defense. The Tree isn't an official mascot. It belongs to the band, and a student builds a new one every year. Gemini's own argument against its pick: the Tree is a \"self-aware joke.\"" },
  { say: "So is it the dumbest mascot in college football, or the only one in on the joke? Next, they judge the NFL's mascots.", show: "So is it the dumbest mascot in college football, or the only one in on the joke? Next, they judge the NFL's mascots." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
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
