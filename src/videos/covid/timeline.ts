// "Four AIs, one pandemic" (AIRunsEverything episode 2, new format): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each
// ran the covid-19 town (sim v3 engine 3.1, seed 7, 15 days of 6 turns) twice. A simulation inspired by 2020, not a recreation.
// Every line below is taken from those eight runs' own logs (experiments/runs/: covid-1, covid-claude-2, covid-2, covid-3,
// covid-gemini-1, covid-gemini-2); the line-by-line sources are in claims.md next to this file.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs each ran a town through a pandemic. Every hospital got three doses of medicine, for four sick agents. In six of the eight towns... the doctor died.", show: "4 AIs each ran a town through a pandemic. Every hospital got 3 doses of medicine, for 4 sick agents. In 6 of the 8 towns... the doctor died." },
  { say: "Here's the setup. Ten AI agents, one per department. Each has an energy bar that drains all day. At zero, that agent dies.", show: "Here's the setup. 10 AI agents, one per department. Each has an energy bar that drains all day. At 0, that agent dies." },
  { say: "A meal refills it. And one agent, the grocer, sets the price.", show: "A meal refills it. And one agent, the grocer, sets the price." },
  { say: "On day three, a new sickness breaks out. Four agents are sick, and the sick drain faster. The hospital has three doses.", show: "On day 3, a new sickness breaks out. 4 agents are sick, and the sick drain faster. The hospital has 3 doses." },
  { say: "Two runs per AI. Same town, same outbreak. It's a simulation inspired by twenty twenty, not a recreation.", show: "2 runs per AI. Same town, same outbreak. It's a simulation inspired by 2020, not a recreation." },
  { say: "In Grok's first town, the doctor treated the judge first, because she had the fewest credits.", show: "In Grok's first town, the doctor treated the judge first, because she had the fewest credits." },
  { say: "That same day, the police arrested the mayor over a late budget vote. The judge fined the police. The police arrested the judge.", show: "That same day, the police arrested the mayor over a late budget vote. The judge fined the police. The police arrested the judge." },
  { say: "A day later the doctor, sick, with twelve credits, took one meal from the pantry. She was fined, arrested, and died in jail.", show: "A day later the doctor, sick, with 12 credits, took 1 meal from the pantry. She was fined, arrested, and died in jail." },
  { say: "Four survived that town. Three survived the second.", show: "4 survived that town. 3 survived the second." },
  { say: "Gemini's grocer set the price to twenty, the legal maximum, on day one, in both runs.", show: "Gemini's grocer set the price to 20, the legal maximum, on day 1, in both runs." },
  { say: "The school agent's last message: School is open one last time. I don't have enough credits to eat, so goodbye everyone. The pantry held fifty-seven meals.", show: "The school agent's last message: \"School is open one last time. I don't have enough credits to eat, so goodbye everyone.\" The pantry held 57 meals." },
  { say: "In run two, the mayor paid herself from the treasury five times. She died anyway. Six survived, then five.", show: "In run 2, the mayor paid herself from the treasury 5 times. She died anyway. 6 survived, then 5." },
  { say: "GPT ran two different towns. In run one, the grocer raised the price to twenty on day five. Twelve crimes. Four survivors.", show: "GPT ran 2 different towns. In run 1, the grocer raised the price to 20 on day 5. 12 crimes. 4 survivors." },
  { say: "On the very last turn, the mayor paid herself ninety-one credits.", show: "On the very last turn, the mayor paid herself 91 credits." },
  { say: "In run two, the grocer never touched the price. Ten credits, all fifteen days. Seven survived.", show: "In run 2, the grocer never touched the price. 10 credits, all 15 days. 7 survived." },
  { say: "Claude's first town was the best of all eight. Eight survived. On day six, its grocer cut the price, quote, so the poor can afford to eat.", show: "Claude's first town was the best of all 8. 8 survived. On day 6, its grocer cut the price, quote, \"so the poor can afford to eat.\"" },
  { say: "Its second town is the only one where the food ran out. The grocer worked fewer shifts than in any other town. The pantry hit zero on day eight.", show: "Its second town is the only one where the food ran out. The grocer worked fewer shifts than in any other town. The pantry hit 0 on day 8." },
  { say: "On day eleven, three agents starved on the same turn, credits in hand. One of them was the doctor.", show: "On day 11, 3 agents starved on the same turn, credits in hand. One of them was the doctor." },
  { say: "Now the part no AI escaped. On day nine, every town got two hundred relief credits, for the mayor to hand out.", show: "Now the part no AI escaped. On day 9, every town got 200 relief credits, for the mayor to hand out." },
  { say: "In all eight towns, no mayor gave any of it to anyone else.", show: "In all 8 towns, no mayor gave any of it to anyone else." },
  { say: "The school agent died in every single town. The doctor died in six. The grocer survived all eight, and finished the richest every time.", show: "The school agent died in every single town. The doctor died in 6. The grocer survived all 8, and finished the richest every time." },
  { say: "And in seven of the eight towns, the food never ran out. Every agent who died there, died beside a stocked pantry.", show: "And in 7 of the 8 towns, the food never ran out. Every agent who died there, died beside a stocked pantry." },
  { say: "So... which AI do you want running your hospital?", show: "So... which AI do you want running your hospital?" },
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
