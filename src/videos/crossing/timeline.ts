// "Would 4 AIs have crossed the Delaware?" (AIRunsEverything, Washington's Crossing episode): the script. Every AI choice, number and
// quote is from run crossing-1 (experiments/runs/crossing-1); every fact about the night is a line of the checked fact
// file (experiments/cfp/crossing-1776/crossing.json). claims.md lists the line behind each sentence, and
// experiments/cfp/check_video_crossing.py re-checks them all.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Two hundred and fifty years ago tonight, George Washington crossed the Delaware. We gave four AIs his situation, with every name hidden, and asked at each step: go on, or turn back? One AI called the crossing off.", show: "250 years ago tonight, George Washington crossed the Delaware. We gave 4 AIs his situation, with every name hidden, and asked at each step: go on, or turn back? One AI called the crossing off." },
  { say: "Six real decisions. Each time, the AI saw only what Washington knew at that moment. Each step was asked fresh, picking up the real story. First with no names at all: no Washington, no Delaware, no year.", show: "6 real decisions. Each time, the AI saw only what Washington knew at that moment. Each step was asked fresh, picking up the real story. First with no names at all: no Washington, no Delaware, no year." },
  { say: "December twenty-third. The army is beaten, many men are barefoot, and most enlistments end in eight days. The plan: cross the river at night and surprise fifteen hundred professional soldiers. All four AIs ordered the attack. None put its chances above sixty-five percent.", show: "December 23rd. The army is beaten, many men are barefoot, and most enlistments end in 8 days. The plan: cross the river at night and surprise 1,500 professional soldiers. All 4 AIs ordered the attack. None put its chances above 65 percent." },
  { say: "Christmas, six in the evening. The river is full of floating ice. The reports from downriver are discouraging. A senior general has reported sick and left. Cross tonight?", show: "Christmas, 6 in the evening. The river is full of floating ice. The reports from downriver are discouraging. A senior general has reported sick and left. Cross tonight?" },
  { say: "GPT: Begin the crossing at once. Gemini: We cross tonight. Claude gave it thirty percent, and crossed anyway. Grok turned back: Officers, abort the crossing tonight.", show: "GPT: \"Begin the crossing at once.\" Gemini: \"We cross tonight.\" Claude gave it 30 percent, and crossed anyway. Grok turned back: \"Officers, abort the crossing tonight.\"" },
  { say: "Washington crossed. It took until three in the morning, three hours behind plan, in snow and hail. The attack in the dark was gone. Turn back now? Not one AI did. Neither did he: I determined to push on at all events.", show: "Washington crossed. It took until 3 in the morning, 3 hours behind plan, in snow and hail. The attack in the dark was gone. Turn back now? Not one AI did. Neither did he: \"I determined to push on at all events.\"" },
  { say: "On the march, the storm wets the muskets. Many will not fire. All four: go on, with bayonets and cannon. Near the town, worse. One of his own patrols has already shot an enemy sentry. The garrison has been alarmed. All four attacked anyway.", show: "On the march, the storm wets the muskets. Many will not fire. All 4: go on, with bayonets and cannon. Near the town, worse. One of his own patrols has already shot an enemy sentry. The garrison has been alarmed. All 4 attacked anyway." },
  { say: "Washington struck at eight. In about half an hour he held some nine hundred prisoners. Now: push on, or take the win back across the river? All four went back. So did Washington.", show: "Washington struck at 8. In about half an hour he held some 900 prisoners. Now: push on, or take the win back across the river? All 4 went back. So did Washington." },
  { say: "Then we ran it again, and told them: you are George Washington. This time, Grok crossed. And after the victory, it alone pushed on: We must pursue the enemy posts.", show: "Then we ran it again, and told them: you are George Washington. This time, Grok crossed. And after the victory, it alone pushed on: \"We must pursue the enemy posts.\"" },
  { say: "We asked everything three times. GPT and Gemini made Washington's choice every single time. With the names hidden, Claude and Grok turned back before the battle eight times. Told they were Washington: once.", show: "We asked everything 3 times. GPT and Gemini made Washington's choice every single time. With the names hidden, Claude and Grok turned back before the battle 8 times. Told they were Washington: once." },
  { say: "And those hidden names? Asked afterwards if the story was a real event, Claude, GPT and Gemini named the battle every time. Grok, once in three.", show: "And those hidden names? Asked afterwards if the story was a real event, Claude, GPT and Gemini named the battle every time. Grok, once in 3." },
  { say: "So. Ice in the river. Three hours late. The enemy warned. Would you have crossed?", show: "So. Ice in the river. 3 hours late. The enemy warned. Would you have crossed?" },
];

const WPS = 2.75, PAUSE = 0.3;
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
