// "What was the biggest story of 2026? We asked 4 AIs" (AIRunsEverything, episode for Thu 31 December 2026): Claude
// Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were each given the same fact sheet (32 stories, each named
// by the year-end lists of at least two publishers; experiments/cfp/story-2026/data-pack.md, frozen 20 December) and
// asked for a top five, the story hardest to leave out, the one that matters most in 2036 and the one that least belongs
// (experiments/cfp/prompt-story.md). Three tries each: run story-2026-1, 12 of 12 valid. Points and quotes are from each
// AI's first answer (try 1); counts over the three tries say so. Sources, line by line: claims.md.
// Names the voice could trip on are shown, never spoken (Khamenei); Panettiere is respelled in `say`.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s. Thirty-two stories. One question: what was the biggest story of twenty twenty-six? We asked each A.I. three times. Twelve answers. All twelve picked the same number one.", show: "4 AIs. 32 stories. One question: what was the biggest story of 2026? We asked each AI 3 times. 12 answers. All 12 picked the same number one." },
  { say: "Every A.I. got the same fact sheet. Thirty-two stories, each one named on the year-end lists of at least two different publishers. Every fact checked against its source. No favorite given. Each A.I. ranked its top five, and named the story it hated to leave out.", show: "Every AI got the same fact sheet. 32 stories, each one named on the year-end lists of at least 2 different publishers. Every fact checked against its source. No favorite given. Each AI ranked its top 5, and named the story it hated to leave out." },
  { say: "We added up their first answers. Five points for a number one, down to one point for a number five. Just off the podium, a three-way tie. The capture of Venezuela's president. The Democrats taking both houses of Congress. And A.I. itself. More on that one later.", show: "We added up their first answers. 5 points for a number one, down to 1 point for a number 5. Just off the podium, a 3-way tie. The capture of Venezuela's president. The Democrats taking both houses of Congress. And AI itself. More on that one later." },
  { say: "Third place: the Ebola epidemic in central Africa. Over thirteen thousand confirmed cases and over sixty-seven hundred confirmed deaths by mid-December. GPT ranked it second: it spread across borders, and it's a strain with no existing vaccines or treatments.", show: "Third place: the Ebola epidemic in central Africa. Over 13,000 confirmed cases and over 6,700 confirmed deaths by mid-December. GPT ranked it second: it spread across borders, and it's a strain with no existing vaccines or treatments." },
  { say: "Second place: Iran crushing its own protests. More than two hundred cities. All thirty-one provinces. Iran's government counted three thousand one hundred seventeen deaths. One rights group estimated at least forty-three thousand. Claude and Gemini both ranked it second.", show: "Second place: Iran crushing its own protests. More than 200 cities. All 31 provinces. Iran's government counted 3,117 deaths. One rights group estimated at least 43,000. Claude and Gemini both ranked it second." },
  { say: "And number one, for all four A.I.s, in all twelve answers: the war on Iran. February twenty-eighth. The United States and Israel strike. Iran's supreme leader is killed. Iran blocks the Strait of Hormuz, which carried a quarter of the world's seaborne oil. Oil hits a hundred twenty-six dollars a barrel. Grok: it disrupted global oil, killed a supreme leader, and reshaped power in the Middle East.", show: "And number one, for all 4 AIs, in all 12 answers: the war on Iran. February 28th. The United States and Israel strike. Iran's supreme leader is killed. Iran blocks the Strait of Hormuz, which carried a quarter of the world's seaborne oil. Oil hits $126 a barrel. Grok: it disrupted global oil, killed a supreme leader, and reshaped power in the Middle East." },
  { say: "But each A.I. also had to argue against its own pick. Gemini: the war stayed largely regional, while Ebola or the A.I. revolution could claim more lives or change daily life more permanently. Claude: the protest crackdown may have killed far more people in a few days.", show: "But each AI also had to argue against its own pick. Gemini: the war stayed largely regional, while Ebola or the AI revolution could claim more lives or change daily life more permanently. Claude: the protest crackdown may have killed far more people in a few days." },
  { say: "The story they hated to cut? Claude and Gemini both named the midterms. Democrats won both houses of Congress, the first time both changed hands since two thousand six. Gemini called it a direct rebuke of the tariffs and the Iran war.", show: "The story they hated to cut? Claude and Gemini both named the midterms. Democrats won both houses of Congress, the first time both changed hands since 2006. Gemini called it a direct rebuke of the tariffs and the Iran war." },
  { say: "Then we asked which story will matter most in twenty thirty-six. In ten of twelve answers, the A.I.s picked A.I. Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story. And Claude wrote the fact sheet.", show: "Then we asked which story will matter most in 2036. In 10 of 12 answers, the AIs picked AI. Full disclosure: one of the judges is Claude. Its maker, Anthropic, is part of that story. And Claude wrote the fact sheet." },
  { say: "So. Four A.I.s. Twelve answers. One number one. Did they get it right? What was the biggest story of your year?", show: "So. 4 AIs. 12 answers. One number one. Did they get it right? What was the biggest story of your year?" },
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
