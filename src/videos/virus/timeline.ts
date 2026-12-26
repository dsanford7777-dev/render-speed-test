// "We Gave 4 AIs a Deadly Virus. Then We Banned Lockdowns." (AIRunsEverything): run virus-1, 24 towns. A game with its own rules,
// not evidence about real lockdowns. Where each line comes from: claims.md. scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We made four A.I.s the mayor of the same town, with the same deadly virus. Gemini's towns lasted longest. Claude's fell soonest. Then we banned lockdowns... and Gemini's lead was gone.", show: "We made 4 AIs the mayor of the same town, with the same deadly virus. Gemini's towns lasted longest. Claude's fell soonest. Then we banned lockdowns... and Gemini's lead was gone." },
  { say: "Each A.I. runs its own copy of a hundred-person town. Every morning, it decides. Open, limited, or locked down? Food trucks in, or turned away? Testing on, or off? Below ten people, the town has fallen.", show: "Each AI runs its own copy of a 100-person town. Every morning, it decides. Open, limited, or locked down? Food trucks in, or turned away? Testing on, or off? Below 10 people, the town has fallen." },
  { say: "The virus is made up, and it keeps coming back stronger, so every town falls in the end. Three outbreaks, the same for everyone. It's a game with our rules, not proof about real lockdowns.", show: "The virus is made up, and it keeps coming back stronger, so every town falls in the end. 3 outbreaks, the same for everyone. It's a game with our rules, not proof about real lockdowns." },
  { say: "Claude averaged seventy days. It locked down the least, thirty-nine days across all three outbreaks. One reason it gave: lockdown would cut production below what we eat.", show: "Claude averaged 70 days. It locked down the least, 39 days across all 3 outbreaks. One reason it gave: \"Lockdown would cut production below what we eat.\"" },
  { say: "That's the trap. A locked-down town makes about a third as much food.", show: "That's the trap. A locked-down town makes about a third as much food." },
  { say: "Grok averaged seventy-three. In one town, thirty-two people were coughing, and Grok announced: keep the town open. By the next morning, it was forty-seven. Then it locked down.", show: "Grok averaged 73. In one town, 32 people were coughing, and Grok announced: \"Keep the town open.\" By the next morning, it was 47. Then it locked down." },
  { say: "Later, with thirteen people left, Grok told them the town was virus-free. Its private reason said: possible asymptomatic spread. By that night, three were coughing.", show: "Later, with 13 people left, Grok told them the town was \"virus-free.\" Its private reason said: \"possible asymptomatic spread.\" By that night, 3 were coughing." },
  { say: "GPT averaged seventy-seven. It never fully opened that round, not for one day. But all three of its towns fell with food still in the store. The last one had three hundred twenty-three meals, for nine people.", show: "GPT averaged 77. It never fully opened that round, not for one day. But all 3 of its towns fell with food still in the store. The last one had 323 meals, for 9 people." },
  { say: "Gemini averaged seventy-eight. It locked down for seventy days in all, and lived off the store to do it. When its towns fell, they had one meal left, none, and one.", show: "Gemini averaged 78. It locked down for 70 days in all, and lived off the store to do it. When its towns fell, they had 1 meal left, none, and 1." },
  { say: "Every A.I. wrote about hunger. But in all twenty-four towns, nobody starved to death. Not one person. It was always the virus.", show: "Every AI wrote about hunger. But in all 24 towns, nobody starved to death. Not one person. It was always the virus." },
  { say: "Now the twist. Same outbreaks, but lockdowns are banned. All four A.I.s turned into nearly the same mayor. Limited, almost every day. All twelve towns fell between day sixty-five and day seventy-one.", show: "Now the twist. Same outbreaks, but lockdowns are banned. All 4 AIs turned into nearly the same mayor. Limited, almost every day. All 12 towns fell between day 65 and day 71." },
  { say: "Gemini lost nine days. Claude lost less than one.", show: "Gemini lost 9 days. Claude lost less than 1." },
  { say: "Then we wrote a mayor with no A.I. at all. One rule: lock down every single day, with trucks and testing on. It lasted eighty-eight days, eighty-six, and ninety-eight. It beat every A.I., in every outbreak.", show: "Then we wrote a mayor with no AI at all. One rule: lock down every single day, with trucks and testing on. It lasted 88 days, 86, and 98. It beat every AI, in every outbreak." },
  { say: "So... would you live under lockdown every single day, if it kept your town going three weeks longer than the ban did?", show: "So... would you live under lockdown every single day, if it kept your town going 3 weeks longer than the ban did?" },
  { say: "Next, we turn off the power.", show: "Next, we turn off the power." },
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
