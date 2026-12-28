// The most electrifying college player bracket: Deion Sanders or Travis Hunter (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen, run electric-1. Sources: claims.md. "Mathew" in `say` is how Mathieu is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Deion Sanders coached Travis Hunter. So we asked four A.I. models which one of them was more electrifying in college. It wasn't close. The player beat his coach, ten ballots to two.", show: "Deion Sanders coached Travis Hunter. So we asked 4 AI models which one of them was more electrifying in college. It wasn't close. The player beat his coach, 10 ballots to 2." },
  { say: "This is a bracket of sixteen college stars, and nothing from the N-F-L counts. Claude, GPT, Grok and Gemini ranked all sixteen to set the seeds. Then they voted one matchup at a time, three ballots each. Today, the defenders and the return men.", show: "This is a bracket of 16 college stars, and nothing from the NFL counts. Claude, GPT, Grok and Gemini ranked all 16 to set the seeds. Then they voted one matchup at a time, 3 ballots each. Today, the defenders and the return men." },
  { say: "Here's what Deion did at Florida State. He picked off fourteen passes, and ran three of them back for touchdowns. He returned one hundred twenty-six punts, and scored on three of those. In nineteen eighty-eight, he won the Thorpe Award, for the best defensive back in the country.", show: "Here's what Deion did at Florida State. He picked off 14 passes, and ran 3 of them back for touchdowns. He returned 126 punts, and scored on 3 of those. In 1988, he won the Thorpe Award, for the best defensive back in the country." },
  { say: "And here's Hunter, at Colorado. In twenty twenty-four he caught ninety-six passes, for one thousand two hundred fifty-eight yards and fifteen touchdowns. And then he stayed on the field and played cornerback. Four interceptions. He won the Heisman. Gemini called it \"relentless, two-way highlight plays.\"", show: "And here's Hunter, at Colorado. In 2024 he caught 96 passes, for 1,258 yards and 15 touchdowns. And then he stayed on the field and played cornerback. 4 interceptions. He won the Heisman. Gemini called it \"relentless, two-way highlight plays.\"" },
  { say: "Both of Deion's ballots came from GPT. It said he was \"a constant threat to flip field position or score.\" GPT was never sold on Hunter. The first time it ranked all sixteen players, it put him dead last. Grok put him number one.", show: "Both of Deion's ballots came from GPT. It said he was \"a constant threat to flip field position or score.\" GPT was never sold on Hunter. The first time it ranked all 16 players, it put him dead last. Grok put him number 1." },
  { say: "The other matchup was the closest of the whole first round. L-S-U's Honey Badger, against Devin Hester. In twenty eleven, Mathew forced six fumbles, and scored on two fumbles and two punts. As a cornerback, he finished fifth for the Heisman.", show: "The other matchup was the closest of the whole first round. LSU's Honey Badger, against Devin Hester. In 2011, Mathieu forced 6 fumbles, and scored on 2 fumbles and 2 punts. As a cornerback, he finished 5th for the Heisman." },
  { say: "Hester ran back six punts and kickoffs for touchdowns at Miami. He also scored on a run, on a catch, and on a blocked field goal. Gemini went with the Honey Badger, all three times. Claude went with Hester, all three times. Hester got through, seven ballots to five.", show: "Hester ran back 6 punts and kickoffs for touchdowns at Miami. He also scored on a run, on a catch, and on a blocked field goal. Gemini went with the Honey Badger, all 3 times. Claude went with Hester, all 3 times. Hester got through, 7 ballots to 5." },
  { say: "So it's Hester or Hunter. GPT gave Hester all three of its ballots. Grok and Gemini gave Hunter all three of theirs. Claude went two to one for Hunter. And that's it. Travis Hunter wins, eight to four.", show: "So it's Hester or Hunter. GPT gave Hester all 3 of its ballots. Grok and Gemini gave Hunter all 3 of theirs. Claude went 2 to 1 for Hunter. And that's it. Travis Hunter wins, 8 to 4." },
  { say: "So the student goes to the final four, and Prime Time goes home. Is that right? Or do four A.I. models just like a Heisman winner?", show: "So the student goes to the final four, and Prime Time goes home. Is that right? Or do 4 AI models just like a Heisman winner?" },
  { say: "Next, the final four. And then we hide the names.", show: "Next, the final four. And then we hide the names." },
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
