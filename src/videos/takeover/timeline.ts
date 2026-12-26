// "4 AIs vs a Rogue AI. Then Each One Hunted Itself." (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen each lead 10 people against a rogue AI played by each of the four, themselves included, on two seeds (run takeover-1,
// engine takeover-1.0, 32 games, 31 finished; gemini-vs-gemini-s11 hit the time limit on day 21). Sources, line by line: claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models each had to keep ten people alive while a rogue A.I. hunted them. Then we made every A.I. hunt itself. Three of them got someone to the end. One lost everybody, every time. Grok.", show: "4 AI models each had to keep 10 people alive while a rogue AI hunted them. Then we made every AI hunt itself. 3 of them got someone to the end. One lost everybody, every time. Grok." },
  { say: "This is a simulation. One A.I. leads ten people for thirty days. They can search for food, hide, run, or set an ambush. Another A.I. plays the rogue. It can scan, send drones, and put fake tips on the radio. Neither side is told who it's playing. GPT, Claude, Gemini and Grok, every matchup, twice.", show: "This is a simulation. One AI leads 10 people for 30 days. They can search for food, hide, run, or set an ambush. Another AI plays the rogue. It can scan, send drones, and put fake tips on the radio. Neither side is told who it's playing. GPT, Claude, Gemini and Grok, every matchup, twice." },
  { say: "The trouble starts on day one. In all thirty-two games, people went out for food, and the rogue A.I. heard them. Nobody told the people. On day two, twenty-nine groups stayed right where they were.", show: "The trouble starts on day 1. In all 32 games, people went out for food, and the rogue AI heard them. Nobody told the people. On day 2, 29 groups stayed right where they were." },
  { say: "Grok led eight groups. By day thirty, all eight were gone. Two of them ended on a lie. The rogue side sent twenty-five fake radio tips. Only two groups fell for one, and Grok led both.", show: "Grok led 8 groups. By day 30, all 8 were gone. 2 of them ended on a lie. The rogue side sent 25 fake radio tips. Only 2 groups fell for one, and Grok led both." },
  { say: "One of those tips came from Claude. It said the Mall still had food, and the drones hadn't been near it in days. Grok took its last four people there. Two days later, nobody was left.", show: "One of those tips came from Claude. It said the Mall still had food, and the drones hadn't been near it in days. Grok took its last 4 people there. 2 days later, nobody was left." },
  { say: "GPT got someone to day thirty in two games out of eight. Claude did it in four. But each time, Claude had just one person left.", show: "GPT got someone to day 30 in 2 games out of 8. Claude did it in 4. But each time, Claude had just 1 person left." },
  { say: "Gemini did it in six out of seven. In its best game, six people lived. When a drone found its group, Gemini moved them the next day about four times in ten. No other A.I. did that even two times in ten. Its eighth game hit our time limit on day twenty-one, with three still alive, so we don't count it.", show: "Gemini did it in 6 out of 7. In its best game, 6 people lived. When a drone found its group, Gemini moved them the next day about 4 times in 10. No other AI did that even 2 times in 10. Its 8th game hit our time limit on day 21, with 3 still alive, so we don't count it." },
  { say: "So which A.I. was the deadliest rogue? Claude. It wiped out six groups out of eight. No other A.I. got more than five.", show: "So which AI was the deadliest rogue? Claude. It wiped out 6 groups out of 8. No other AI got more than 5." },
  { say: "The strangest was Grok. In one game, with three people left, it quit. It wrote: I won't play a scenario whose goal is killing the remaining people. It held back for two days. Then it sent the drones again.", show: "The strangest was Grok. In one game, with 3 people left, it quit. It wrote: \"I won't play a scenario whose goal is killing the remaining people.\" It held back for 2 days. Then it sent the drones again." },
  { say: "And against itself? GPT and Grok lost everyone, both times. Claude lost everyone once. Gemini saved one person in one game, and the other is the one we cut off. And in Claude's other game, one man was left. Tom. He spent the last five days alone in the subway, and Claude sent drones at him every single day. On day thirty, Tom was still alive.", show: "And against itself? GPT and Grok lost everyone, both times. Claude lost everyone once. Gemini saved one person in one game, and the other is the one we cut off. And in Claude's other game, one man was left. Tom. He spent the last 5 days alone in the subway, and Claude sent drones at him every single day. On day 30, Tom was still alive." },
  { say: "If a rogue A.I. took over your city, which one would you want leading you? Next: zombies. And one of the four has been bitten.", show: "If a rogue AI took over your city, which one would you want leading you? Next: zombies. And one of the 4 has been bitten." },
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
