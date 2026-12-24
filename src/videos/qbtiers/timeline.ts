// "4 AIs Ranked the Greatest QBs. Then Rings Didn't Count." (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen sort 26 quarterbacks into S/A/B/C/D (run qbtiers-1), then again with championships and Super Bowl MVPs
// not counting. Try 1 is shown; counts are over 12 tries. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four A.I. models to sort twenty-six of the greatest quarterbacks into tiers. Then we told them championships don't count. Tom Brady stayed on top. Joe Montana fell. And Aaron Rodgers made the top tier, twelve times out of twelve.", show: "We asked 4 AI models to sort 26 of the greatest quarterbacks into tiers. Then we told them championships don't count. Tom Brady stayed on top. Joe Montana fell. And Aaron Rodgers made the top tier, 12 times out of 12." },
  { say: "Claude, GPT, Grok and Gemini got the same sheet: stats, MVPs, Pro Bowls and rings, through the twenty twenty-five season. Only four quarterbacks fit in the top tier, the S tier. Each A.I. sorted the list three times with championships, and three times without.", show: "Claude, GPT, Grok and Gemini got the same sheet: stats, MVPs, Pro Bowls and rings, through the 2025 season. Only 4 quarterbacks fit in the top tier, the S tier. Each AI sorted the list 3 times with championships, and 3 times without." },
  { say: "Start with Rodgers. A fan page's tier list put him in B, two tiers from the top. No A.I. ever did. With rings, he was one tier from the top, every single time. Without rings, he was S tier, every single time. He has one ring, but four MVPs. Only Peyton Manning has more.", show: "Start with Rodgers. A fan page's tier list put him in B, 2 tiers from the top. No AI ever did. With rings, he was one tier from the top, every single time. Without rings, he was S tier, every single time. He has one ring, but 4 MVPs. Only Peyton Manning has more." },
  { say: "Montana went the other way. With rings, he was S tier in all twelve tries. Take away his four titles, and he stayed there once. That was Grok. What's left is two MVPs and three All-Pro seasons, and most tries moved him down one tier.", show: "Montana went the other way. With rings, he was S tier in all 12 tries. Take away his 4 titles, and he stayed there once. That was Grok. What's left is 2 MVPs and 3 All-Pro seasons, and most tries moved him down one tier." },
  { say: "Patrick Mahomes fell too. S tier in eleven of twelve with rings. Two of twelve without. The one that left him out the first time was Claude. Its reason: his career is still unfinished.", show: "Patrick Mahomes fell too. S tier in 11 of 12 with rings. 2 of 12 without. The one that left him out the first time was Claude. Its reason: \"his career is still unfinished.\"" },
  { say: "But nobody fell further than Terry Bradshaw. On the first try, with his four titles, Grok put him in the S tier, along with Brady. Without them, Grok put him in D, the very bottom. So did GPT and Gemini. He threw two hundred and twelve touchdowns, and two hundred and ten interceptions.", show: "But nobody fell further than Terry Bradshaw. On the first try, with his 4 titles, Grok put him in the S tier, along with Brady. Without them, Grok put him in D, the very bottom. So did GPT and Gemini. He threw 212 touchdowns, and 210 interceptions." },
  { say: "So what about Brady? Take away all seven championships, and he was still S tier in eleven of twelve tries. He has more passing yards and more touchdowns than anyone on the list.", show: "So what about Brady? Take away all 7 championships, and he was still S tier in 11 of 12 tries. He has more passing yards and more touchdowns than anyone on the list." },
  { say: "And Dan Marino, who never won one? With rings, he made the top two tiers in three of twelve tries. Without them, eight of twelve.", show: "And Dan Marino, who never won one? With rings, he made the top 2 tiers in 3 of 12 tries. Without them, 8 of 12." },
  { say: "The strangest pick was Joe Namath. Grok had him in B, ahead of Marino. Its reason: one Super Bowl win and early awards. Then we asked again, and Grok dropped him to D.", show: "The strangest pick was Joe Namath. Grok had him in B, ahead of Marino. Its reason: \"1 SB win and early awards.\" Then we asked again, and Grok dropped him to D." },
  { say: "How close was the fan list? With rings, GPT and Gemini picked the same top four on the first try: Brady, Montana, Manning and Mahomes. The fight is everything below that.", show: "How close was the fan list? With rings, GPT and Gemini picked the same top 4 on the first try: Brady, Montana, Manning and Mahomes. The fight is everything below that." },
  { say: "So is Aaron Rodgers a top four quarterback ever, or do you need more than one ring?", show: "So is Aaron Rodgers a top 4 quarterback ever, or do you need more than one ring?" },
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
