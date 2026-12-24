// "4 AIs Rank College Football's Most Dominant Seasons" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen rank the 26 biggest season point differentials since 1936, with names hidden and shown (run dominant-1).
// Each AI's first try is shown; tries 2 and 3 are only used where the line says so. Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models ranked college football's most dominant seasons. With the team names hidden, nobody put nineteen ninety-five Nebraska first. Then we showed the names, and two of the four moved Nebraska to number one.", show: "4 AI models ranked college football's most dominant seasons. With the team names hidden, nobody put 1995 Nebraska first. Then we showed the names, and 2 of the 4 moved Nebraska to number 1." },
  { say: "Claude, GPT, Grok and Gemini each got the twenty-six biggest point differentials since nineteen thirty-six, and picked a top ten. We put the old bowl games back in, because the N-C-A-A left them out of season stats until two thousand two.", show: "Claude, GPT, Grok and Gemini each got the 26 biggest point differentials since 1936, and picked a top 10. We put the old bowl games back in, because the NCAA left them out of season stats until 2002." },
  { say: "Nebraska went twelve and oh, winning by almost thirty-nine points a game. On numbers alone, Gemini had it second and GPT had it fourth. With the name on it, both said first. GPT called it overwhelming from start to finish.", show: "Nebraska went 12-0, winning by almost 39 points a game. On numbers alone, Gemini had it 2nd and GPT had it 4th. With the name on it, both said 1st. GPT called it \"overwhelming from start to finish.\"" },
  { say: "Was it the name? Those are first answers, so we asked twice more. Names hidden, Nebraska was first zero times out of twelve. Names shown, four out of twelve. And three of the four could recognize Nebraska from the numbers. Only Claude couldn't.", show: "Was it the name? Those are first answers, so we asked twice more. Names hidden, Nebraska was first 0 times out of 12. Names shown, 4 out of 12. And 3 of the 4 could recognize Nebraska from the numbers. Only Claude couldn't." },
  { say: "The team GPT dropped was nineteen forty-four Army. Nine and oh, five hundred four points to thirty-five. Claude had Army first too, until it saw the year. Its note: wartime competition is a caveat. Claude's new number one was nineteen fifty-six Oklahoma.", show: "The team GPT dropped was 1944 Army. 9-0, 504 points to 35. Claude had Army first too, until it saw the year. Its note: \"wartime competition is a caveat.\" Claude's new number 1 was 1956 Oklahoma." },
  { say: "Twenty thirteen Florida State has the biggest differential of all, plus five fifty-three. Gemini had it first, until the names went on. Then it fell to third.", show: "2013 Florida State has the biggest differential of all, +553. Gemini had it first, until the names went on. Then it fell to 3rd." },
  { say: "Now, L-S-U fans. The twenty nineteen team scored the most points of all twenty-six. It also gave up the most, so its average margin was the smallest. With names hidden, no A.I. had it in the top ten. With names, only Gemini did. Tenth.", show: "Now, LSU fans. The 2019 team scored the most points of all 26. It also gave up the most, so its average margin was the smallest. With names hidden, no AI had it in the top 10. With names, only Gemini did. 10th." },
  { say: "Grok didn't blink at the names. Same ten teams, same order, sorted by average margin. So nineteen eighty-nine Houston, which lost twice, sits third, ahead of Florida State's perfect season. And two thousand one Miami misses the cut.", show: "Grok didn't blink at the names. Same 10 teams, same order, sorted by average margin. So 1989 Houston, which lost twice, sits 3rd, ahead of Florida State's perfect season. And 2001 Miami misses the cut." },
  { say: "Want to know what one bowl game is worth? Nineteen eighty-seven Oklahoma lost the Orange Bowl. Leave that game out, and all four had Oklahoma in the top ten. Put it back, and only Claude did.", show: "Want to know what one bowl game is worth? 1987 Oklahoma lost the Orange Bowl. Leave that game out, and all 4 had Oklahoma in the top 10. Put it back, and only Claude did." },
  { say: "So we added up the four final ballots. Ten points for first, nine for second. Army wins, with thirty-five. Nebraska is right behind, with thirty-three. Florida State and nineteen fifty-six Oklahoma tie for third.", show: "So we added up the 4 final ballots. 10 points for 1st, 9 for 2nd. Army wins, with 35. Nebraska is right behind, with 33. Florida State and 1956 Oklahoma tie for 3rd." },
  { say: "So is nineteen forty-four Army the most dominant season ever, or does the war put an asterisk on it? Next, nineteen ninety-five Nebraska enters an all-time playoff.", show: "So is 1944 Army the most dominant season ever, or does the war put an asterisk on it? Next, 1995 Nebraska enters an all-time playoff." },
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
