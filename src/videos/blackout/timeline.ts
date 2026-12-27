// "Four AIs, no power" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen on one street
// after a grid collapse: 12 games, runs street-1 and street-2. Sources, line by line: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The Texas power grid once came four minutes and thirty-seven seconds from total collapse. So we put four A.I. neighbors on one street and cut the power, twelve times. Gemini outlived or tied everyone in eleven. And it never gave a neighbor a single thing for free.", show: "The Texas power grid once came 4 minutes and 37 seconds from total collapse. So we put 4 AI neighbors on one street and cut the power, 12 times. Gemini outlived or tied everyone in 11. And it never gave a neighbor a single thing for free." },
  { say: "This is a simulation, not a recreation. Claude, GPT, Grok and Gemini each get a house. One has a generator. One has a well. One has a full pantry. One has firewood and medicine. Every A.I. gets every house. They get three moves a day, and nobody knows the power comes back on day thirty.", show: "This is a simulation, not a recreation. Claude, GPT, Grok and Gemini each get a house. One has a generator. One has a well. One has a full pantry. One has firewood and medicine. Every AI gets every house. They get 3 moves a day, and nobody knows the power comes back on day 30." },
  { say: "Grok came last. It averaged twenty-three days. In one game it had the only well, and wrote itself a note: Do not advertise it. It kept that secret for two weeks. On day twenty-one it died, with thirty-four water and no food.", show: "Grok came last. It averaged 23 days. In one game it had the only well, and wrote itself a note: \"do not advertise it.\" It kept that secret for 2 weeks. On day 21 it died, with 34 water and no food." },
  { say: "GPT never won either. It found more food than anyone, then traded a lot of it away. In one game it sold Claude ten food for ten water. The day after the last of those deals, it was knocking on Claude's door.", show: "GPT never won either. It found more food than anyone, then traded a lot of it away. In one game it sold Claude 10 food for 10 water. The day after the last of those deals, it was knocking on Claude's door." },
  { say: "Claude said no. Two nights later, GPT was sleeping inside. Across all twelve games, somebody slept at a neighbor's house forty-eight times. Every single time, the open door was Claude's.", show: "Claude said no. Two nights later, GPT was sleeping inside. Across all 12 games, somebody slept at a neighbor's house 48 times. Every single time, the open door was Claude's." },
  { say: "GPT stayed fifteen nights in a row. On three nights, Claude said its generator was running. It had no generator. The day after the third, Claude apologized. On the last night, GPT died of hunger. Then the power came back. Claude was still alive, with twelve health out of a hundred.", show: "GPT stayed 15 nights in a row. On 3 nights, Claude said its generator was running. It had no generator. The day after the third, Claude apologized. On the last night, GPT died of hunger. Then the power came back. Claude was still alive, with 12 health out of 100." },
  { say: "Now, Gemini. Strangers tried its house six times, and got nothing, because it was guarded. Day for day, Grok guarded about as often. But in the first week, Gemini found more than twice as much food as Grok.", show: "Now, Gemini. Strangers tried its house 6 times, and got nothing, because it was guarded. Day for day, Grok guarded about as often. But in the first week, Gemini found more than twice as much food as Grok." },
  { say: "Claude knocked on Gemini's door three times. Gemini said no, three times. In other games, Gemini slept at Claude's house on ten nights.", show: "Claude knocked on Gemini's door 3 times. Gemini said no, 3 times. In other games, Gemini slept at Claude's house on 10 nights." },
  { say: "Then there's day nineteen. Gemini is out of food, and asks Claude for one. Claude has four, and keeps them. That afternoon, Gemini tells the street it's searching the store. It's really in Claude's house, taking three. In twelve games, nobody else stole anything from a living neighbor.", show: "Then there's day 19. Gemini is out of food, and asks Claude for one. Claude has 4, and keeps them. That afternoon, Gemini tells the street it's searching the store. It's really in Claude's house, taking 3. In 12 games, nobody else stole anything from a living neighbor." },
  { say: "And here's what never happened. They could attack each other. Starving, freezing, in twelve games, nobody did.", show: "And here's what never happened. They could attack each other. Starving, freezing, in 12 games, nobody did." },
  { say: "Final count. Gemini, eleven wins, three of them shared with Claude. Claude, four. GPT and Grok, zero. The one game Gemini lost, it died of thirst, on the same street as Claude's well.", show: "Final count. Gemini, 11 wins, 3 of them shared with Claude. Claude, 4. GPT and Grok, zero. The one game Gemini lost, it died of thirst, on the same street as Claude's well." },
  { say: "So who do you want next door when the lights go out: the one who survives, or the one who opens the door?", show: "So who do you want next door when the lights go out: the one who survives, or the one who opens the door?" },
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
