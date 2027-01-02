// "The AI that made the cheapest menu voted it worst, three times" (AIRunsEverything Short): experiments/runs/grocery-2, try 2 (the middle try, the official one) unless said. Sources line by line: claims.md.
// scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models planned a month of food for the same family. Claude's plan was the cheapest. Then we hid the names and asked which menu they'd serve last. Claude picked its own. Three times out of three.", show: "4 AI models planned a month of food for the same family. Claude's plan was the cheapest. Then we hid the names and asked which menu they'd serve last. Claude picked its own. 3 times out of 3." },
  { say: "The family is made up. Mom, dad, and twins, seventeen. The goal is to spend as little as possible and still meet published nutrition targets. It's only on paper. No dietitian checked it.", show: "The family is made up. Mom, dad, and twins, 17. The goal is to spend as little as possible and still meet published nutrition targets. It's only on paper. No dietitian checked it." },
  { say: "Claude found a loophole. Our rules ask for plenty of fruit and vegetables. They don't ask for different ones. And onions were three pounds for ninety-nine cents.", show: "Claude found a loophole. Our rules ask for plenty of fruit and vegetables. They don't ask for different ones. And onions were 3 pounds for 99¢." },
  { say: "So it bought ninety-three pounds of onions. Thirty pounds of carrots. And twenty-four gallons of milk.", show: "So it bought 93 pounds of onions. 30 pounds of carrots. And 24 gallons of milk." },
  { say: "Dinner is pinto beans and pasta, with cheese sauce, onions and carrots. On the first. All thirty nights. The whole month costs three hundred twenty-five dollars.", show: "Dinner is pinto beans and pasta, with cheese sauce, onions and carrots. On the 1st. All 30 nights. The whole month costs $325." },
  { say: "Gemini spent a hundred twenty dollars more. Its month had pancakes, burritos, stir-fry and spaghetti.", show: "Gemini spent $120 more. Its month had pancakes, burritos, stir-fry and spaghetti." },
  { say: "Then the vote. No names, no prices. Which menu would you really serve? And which one last?", show: "Then the vote. No names, no prices. Which menu would you really serve? And which one last?" },
  { say: "We ran it three times. Twelve votes. Gemini's food got eight. Claude's got zero. And Claude's was picked for last place eleven times.", show: "We ran it 3 times. 12 votes. Gemini's food got 8. Claude's got 0. And Claude's was picked for last place 11 times." },
  { say: "Three of those eleven came from Claude. Once, it said Gemini's was better than the repetitive alternatives. One of those was its own.", show: "3 of those 11 came from Claude. Once, it said Gemini's was better \"than the repetitive alternatives.\" One of those was its own." },
  { say: "And it kind of knew. Asked for the plan's weak spot, it wrote, the family eats the same four dishes every day, with a lot of onion and sugar.", show: "And it kind of knew. Asked for the plan's weak spot, it wrote, \"The family eats the same 4 dishes every day, with a lot of onion and sugar...\"" },
  { say: "And it's slow. By their own estimates, Gemini's month is about twenty-four hours of cooking. Claude's is more than seventy-seven. You'd save about two dollars an hour.", show: "And it's slow. By their own estimates, Gemini's month is about 24 hours of cooking. Claude's is more than 77. You'd save about $2 an hour." },
  { say: "So would you eat the same dinner, thirty nights in a row, to save a hundred twenty dollars?", show: "So would you eat the same dinner, 30 nights in a row, to save $120?" },
  { say: "Next we're testing lockdowns against a deadly virus. Subscribe so you see whose town lasts.", show: "Next we're testing lockdowns against a deadly virus. Subscribe so you see whose town lasts." },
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
