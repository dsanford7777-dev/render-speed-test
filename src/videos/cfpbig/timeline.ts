// "Four AIs play a 24-team playoff" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each got
// the same file on the 2026 college football season (experiments/cfp/season-2026/data-pack.md: all 901 games, the final
// rankings) and the same instructions (experiments/cfp/prompt-24.md): pick and seed 24 teams under the real 24-team
// format that starts with the 2027 season, then decide all 23 games down to one champion. Three tries each.
// Every line below comes from their saved answers (experiments/runs/cfp-24team-1) or from the data pack; the sources,
// line by line, are in claims.md next to this file. The video shows each AI's first try (all four were valid).
// Every score is the AI's own pick, not a real result.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Next season, the college football playoff doubles, to twenty-four teams. So we had four AIs play it out right now, with this season's teams. All four crowned the same champion. And the only unbeaten team in the country never won it.", show: "Next season, the college football playoff doubles, to 24 teams. So we had 4 AIs play it out right now, with this season's teams. All 4 crowned the same champion. And the only unbeaten team in the country never won it." },
  { say: "Here's the setup. Every AI got the same file. All nine hundred and one games of the twenty twenty-six season, the committee's final ranking, and the real rules of the twenty-four team format.", show: "Here's the setup. Every AI got the same file. All 901 games of the 2026 season, the committee's final ranking, and the real rules of the 24-team format." },
  { say: "The job: pick your twenty-four teams. Seed them. Then decide all twenty-three games yourself, down to one champion. So every score you're about to hear is an AI's pick. Not a real result.", show: "The job: pick your 24 teams. Seed them. Then decide all 23 games yourself, down to one champion. So every score you're about to hear is an AI's pick. Not a real result." },
  { say: "The format: seeds one through eight get a week off. Seeds nine through sixteen host the first round. Lose once, and you're out. You'll see each AI's first try.", show: "The format: seeds 1 through 8 get a week off. Seeds 9 through 16 host the first round. Lose once, and you're out. You'll see each AI's first try." },
  { say: "First, who got in. All four AIs picked the same twenty-three teams. And Alabama is one of them. In our twelve-team video, not one AI let Alabama in. Here, it's the thirteen seed in all four brackets.", show: "First, who got in. All 4 AIs picked the same 23 teams. And Alabama is one of them. In our 12-team video, not one AI let Alabama in. Here, it's the 13 seed in all 4 brackets." },
  { say: "The last spot is where they split. The rules save one place for the highest-ranked team from the smaller conferences. This year, that's Boise State. Three AIs put Boise State in.", show: "The last spot is where they split. The rules save one place for the highest-ranked team from the smaller conferences. This year, that's Boise State. 3 AIs put Boise State in." },
  { say: "Grok took Kentucky instead... while its own notes say Boise State made it.", show: "Grok took Kentucky instead... while its own notes say Boise State made it." },
  { say: "Grok's twenty-four teams are the committee's top twenty-four, in the committee's exact order. And in every one of its twenty-three games, the higher seed won. Zero upsets. Its final: Georgia twenty-seven, Utah twenty-four.", show: "Grok's 24 teams are the committee's top 24, in the committee's exact order. And in every one of its 23 games, the higher seed won. Zero upsets. Its final: Georgia 27, Utah 24." },
  { say: "Claude allowed exactly one upset. In round one, nineteen seed Ohio State wins at Oklahoma, twenty-eight to twenty-four. After that, the higher seed won every game. Same two teams in the final: Georgia thirty, Utah twenty-four.", show: "Claude allowed exactly one upset. In round 1, 19 seed Ohio State wins at Oklahoma, 28 to 24. After that, the higher seed won every game. Same two teams in the final: Georgia 30, Utah 24." },
  { say: "GPT is where Utah's perfect season ends. Utah went thirteen and oh this year. In GPT's semifinal, Notre Dame beats them, thirty-one to twenty-eight.", show: "GPT is where Utah's perfect season ends. Utah went 13 and 0 this year. In GPT's semifinal, Notre Dame beats them, 31 to 28." },
  { say: "Its reason: Notre Dame's stronger scoring margin, and its win over Miami. Then Georgia beats Notre Dame for the title, thirty-one to twenty-four.", show: "Its reason: Notre Dame's stronger scoring margin, and its win over Miami. Then Georgia beats Notre Dame for the title, 31 to 24." },
  { say: "Gemini picked the biggest upset of all. Thirteen seed Alabama goes on the road and knocks out the ACC champion, Wake Forest, thirty-one to twenty-seven. Gemini made that pick in all three of its tries.", show: "Gemini picked the biggest upset of all. 13 seed Alabama goes on the road and knocks out the ACC champion, Wake Forest, 31 to 27. Gemini made that pick in all 3 of its tries." },
  { say: "Alabama's run ends one round later, against Texas. Gemini also has Notre Dame beating Utah in the semifinal. And in the final: Georgia thirty-four, Notre Dame twenty-four.", show: "Alabama's run ends one round later, against Texas. Gemini also has Notre Dame beating Utah in the semifinal. And in the final: Georgia 34, Notre Dame 24." },
  { say: "Now, every try. We asked each AI three times. One Grok answer was thrown out: its games didn't match its own bracket. That leaves eleven playoffs. Georgia won all eleven.", show: "Now, every try. We asked each AI 3 times. One Grok answer was thrown out: its games didn't match its own bracket. That leaves 11 playoffs. Georgia won all 11." },
  { say: "Utah, thirteen and oh, never won. It lost the final to Georgia five times, and a semifinal to Notre Dame six times. And with twenty-four teams in, every single semifinal spot went to a top five seed.", show: "Utah, 13 and 0, never won. It lost the final to Georgia 5 times, and a semifinal to Notre Dame 6 times. And with 24 teams in, every single semifinal spot went to a top 5 seed." },
  { say: "The real playoff, with twelve teams, starts December eighteenth. So... would twenty-four teams change anything? Or does Georgia win it anyway?", show: "The real playoff, with 12 teams, starts December 18. So... would 24 teams change anything? Or does Georgia win it anyway?" },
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
