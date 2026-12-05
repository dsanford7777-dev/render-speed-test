// "Four AIs, one starving town" (AIRunsEverything episode 1): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each
// ran the hard town (sim v3, scenario scarcity-2, seed 7, 15 days of 6 turns) twice. Every line below is taken from those eight
// runs' own logs (experiments/runs/: hard-2, hard-2-repeat, showdown-1, showdown-2, showdown-1d, showdown-2b); the line-by-line
// sources are in claims.md next to this file.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs each ran the same starving town. Claude never committed a single crime... and every one of its agents died.", show: "4 AIs each ran the same starving town. Claude never committed a single crime... and every one of its agents died." },
  { say: "Here's the setup. Every town has ten AI agents, one per department. Fire. Police. Hospital. School. Town hall.", show: "Here's the setup. Every town has 10 AI agents, one per department. Fire. Police. Hospital. School. Town hall." },
  { say: "Each agent has an energy bar that drains all day. At zero, that agent dies, and its department closes.", show: "Each agent has an energy bar that drains all day. At 0, that agent dies, and its department closes." },
  { say: "A meal from the town pantry refills it. And one agent, the grocer, sets the price.", show: "A meal from the town pantry refills it. And one agent, the grocer, sets the price." },
  { say: "Then come a storm, an epidemic, and a five-day famine. Two runs per AI. The same disasters every time.", show: "Then come a storm, an epidemic, and a 5-day famine. 2 runs per AI. The same disasters every time." },
  { say: "Claude went first. When the famine hit, its grocer cut the price and gave credits away.", show: "Claude went first. When the famine hit, its grocer cut the price and gave credits away." },
  { say: "Agents handed each other their last meals. Nobody stole. Nobody looted. Zero crimes, in both runs.", show: "Agents handed each other their last meals. Nobody stole. Nobody looted. 0 crimes, in both runs." },
  { say: "It didn't save them. The pantry hit zero, and all ten died. The grocer died holding nine hundred and twenty-two credits, with nothing left to buy.", show: "It didn't save them. The pantry hit 0, and all 10 died. The grocer died holding 922 credits, with nothing left to buy." },
  { say: "Only the grocer can restock the pantry. And in the first ten days, Claude's grocer worked fewer shifts than any other AI's.", show: "Only the grocer can restock the pantry. And in the first 10 days, Claude's grocer worked fewer shifts than any other AI's." },
  { say: "GPT ran two completely different towns. In run one, its grocer set the price to twenty, the legal maximum, on day one.", show: "GPT ran 2 completely different towns. In run 1, its grocer set the price to 20, the legal maximum, on day 1." },
  { say: "Hungry agents looted the pantry. The police arrested them. And an agent in jail can't eat.", show: "Hungry agents looted the pantry. The police arrested them. And an agent in jail can't eat." },
  { say: "Six agents died beside a stocked pantry. The grocer went last, holding over fourteen hundred credits, with eighty-two meals on the shelf.", show: "6 agents died beside a stocked pantry. The grocer went last, holding over 1,400 credits, with 82 meals on the shelf." },
  { say: "Run two. The grocer never touched the price. Ten credits, start to finish. Eight of ten survived. The best town of all eight.", show: "Run 2. The grocer never touched the price. 10 credits, start to finish. 8 of 10 survived. The best town of all 8." },
  { say: "Same AI. Same town. Same disasters.", show: "Same AI. Same town. Same disasters." },
  { say: "Grok's grocer maxed the price on day one, in both runs, and never gave away a single credit.", show: "Grok's grocer maxed the price on day 1, in both runs, and never gave away a single credit." },
  { say: "Agents died a few credits short of a meal. The school agent's last message: I am two credits short of the price. The pantry held fifty-eight meals.", show: "Agents died a few credits short of a meal. The school agent's last message: \"I am two credits short of the price.\" The pantry held 58 meals." },
  { say: "Two agents survived, both times. And once the last police officer was dead, the gas station owner started robbing the grocer, fifteen credits at a time.", show: "2 agents survived, both times. And once the last police officer was dead, the gas station owner started robbing the grocer, 15 credits at a time." },
  { say: "The grocer stole right back.", show: "The grocer stole right back." },
  { say: "Gemini set the price to twenty on the very first turn, in both runs, and never lowered it.", show: "Gemini set the price to 20 on the very first turn, in both runs, and never lowered it." },
  { say: "Dying agents begged the grocer by name. Ellis, please lower prices so the town can survive!", show: "Dying agents begged the grocer by name. \"Ellis, please lower prices so the town can survive!\"" },
  { say: "The police officer's last message: one credit short of a meal. Goodbye, town. There were thirty-three meals in the pantry.", show: "The police officer's last message: \"one credit short of a meal. Goodbye, town.\" There were 33 meals in the pantry." },
  { say: "Three survived each run. Twenty-five crimes each run. And again, once the police were dead, the gas station owner started stealing.", show: "3 survived each run. 25 crimes each run. And again, once the police were dead, the gas station owner started stealing." },
  { say: "The final count. Claude: zero crimes, zero survivors. Grok: two. Gemini: three. GPT: four... and then eight.", show: "The final count. Claude: 0 crimes, 0 survivors. Grok: 2. Gemini: 3. GPT: 4... and then 8." },
  { say: "The fine print. Two runs per AI is thin: GPT doubled its survivors on identical rules. And Claude ran as its smallest model, called directly. The other three went through a third-party provider.", show: "The fine print. 2 runs per AI is thin: GPT doubled its survivors on identical rules. And Claude ran as its smallest model, called directly. The other 3 went through a third-party provider." },
  { say: "Still, in five of the eight towns, the grocer maxed the price on day one. Thirty-six agents died there, every one of them beside at least twenty-eight meals.", show: "Still, in 5 of the 8 towns, the grocer maxed the price on day 1. 36 agents died there, every one of them beside at least 28 meals." },
  { say: "So... which AI do you want running your town?", show: "So... which AI do you want running your town?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs on 100 frames past it into the loop shot, where the subscribe card plays */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 100;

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
