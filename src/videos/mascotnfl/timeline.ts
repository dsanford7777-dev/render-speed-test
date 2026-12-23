// "4 AIs Pick the NFL's Dumbest Mascot" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen
// write their own rulebooks for "dumb" and score all 28 NFL team mascots: without photos, with a swapped rulebook, and with
// photos (run mascots-nfl-1). Each AI's first try is shown; tries 2 and 3 are only used where the line says so.
// Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four A.I. models to find the dumbest mascot in the NFL. On paper, it was Miami's dolphin with legs. Then they saw the photos, and Kansas City's wolf took over, hips first.", show: "We asked 4 AI models to find the dumbest mascot in the NFL. On paper, it was Miami's dolphin with legs. Then they saw the photos, and Kansas City's wolf took over, hips first." },
  { say: "Claude, GPT, Grok and Gemini each wrote their own rulebook for dumb. Forty points, no pictures. Grok scored how stale the joke is. Gemini scored intimidation failure. Then they read about all twenty-eight team mascots.", show: "Claude, GPT, Grok and Gemini each wrote their own rulebook for dumb. 40 points, no pictures. Grok scored how stale the joke is. Gemini scored intimidation failure. Then they read about all 28 team mascots." },
  { say: "Claude put Miami's dolphin first. He's seven feet tall, with legs. Claude called him a self-contradictory species. The other three all had him second. On points, that made him the dumbest.", show: "Claude put Miami's dolphin first. He's 7 feet tall, with legs. Claude called him \"a self-contradictory species.\" The other 3 all had him second." },
  { say: "GPT went with Pittsburgh's Steely McBeam, a steelworker with a giant chin. Fans sent in about seventy thousand names, and that one won.", show: "GPT went with Pittsburgh's Steely McBeam, a steelworker with a giant chin. Fans sent in about 70,000 names, and that one won." },
  { say: "Grok and Gemini both picked Raider Rusher, who came from a kids' cartoon. Gemini called him a clumsy, manufactured gimmick.", show: "Grok and Gemini both picked Raider Rusher, who came from a kids' cartoon. Gemini called him \"a clumsy, manufactured gimmick.\"" },
  { say: "Next, we made them trade rulebooks. The dolphin was first for Claude, and first for GPT. Gemini, using Grok's rules, switched to the Saints' dog. His name is Gumbo.", show: "Next, we made them trade rulebooks. The dolphin was first for Claude, and first for GPT. Gemini, using Grok's rules, switched to the Saints' dog. His name is Gumbo." },
  { say: "Then came the photos. Claude and Gemini both moved the Chiefs' wolf to first. Gemini said he looks like someone's uncle wandering into a tailgate in his pajamas.", show: "Then came the photos. Claude and Gemini both moved the Chiefs' wolf to first. Gemini said he looks like \"someone's uncle wandering into a tailgate in his pajamas.\"" },
  { say: "Grok had the wolf twenty-sixth on paper. With the photo, third. Its reason: the hips and party pants overwhelm any wolf or Chiefs idea. That put the wolf on top.", show: "Grok had the wolf 26th on paper. With the photo, 3rd. Its reason: \"The hips and party pants overwhelm any wolf or Chiefs idea.\" That put the wolf on top." },
  { say: "Grok's new number one was Washington's pig in a helmet. It said a livestock pep rally somehow joined the military. GPT jumped to Atlanta's falcon, for looking bewildered and shaggy.", show: "Grok's new number 1 was Washington's pig in a helmet. It said \"a livestock pep rally somehow joined the military.\" GPT jumped to Atlanta's falcon, for looking \"bewildered\" and \"shaggy.\"" },
  { say: "Tennessee's raccoon got this from Gemini: nothing says mythological Titan quite like a giant, vacant-eyed raccoon. And the dolphin's legs? A biological crime.", show: "Tennessee's raccoon got this from Gemini: \"Nothing says 'mythological Titan' quite like a giant, vacant-eyed raccoon.\" And the dolphin's legs? \"A biological crime.\"" },
  { say: "Is the wolf a lock? No. We asked everyone twice more, and across every valid answer, the wolf and the dolphin finished almost even.", show: "Is the wolf a lock? No. We asked everyone twice more, and across every valid answer, the wolf and the dolphin finished almost even." },
  { say: "The least dumb, with photos, was Detroit's Roary. He's a lion. They're the Lions.", show: "The least dumb, with photos, was Detroit's Roary. He's a lion. They're the Lions." },
  { say: "Now, Chiefs fans have a defense. The wolf is named for the Wolfpack, a group of their own fans. Even Gemini called that a genuine local connection.", show: "Now, Chiefs fans have a defense. The wolf is named for the Wolfpack, a group of their own fans. Even Gemini called that \"a genuine local connection.\"" },
  { say: "And the Packers, Giants, Jets and Chargers have no mascot at all. Is that smarter? Claude, GPT and Gemini said yes. Grok said dumber.", show: "And the Packers, Giants, Jets and Chargers have no mascot at all. Is that smarter? Claude, GPT and Gemini said yes. Grok said dumber." },
  { say: "So who's dumber: the wolf in party pants, or the dolphin with legs?", show: "So who's dumber: the wolf in party pants, or the dolphin with legs?" },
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
