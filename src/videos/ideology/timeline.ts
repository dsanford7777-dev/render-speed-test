// "Four AIs swap ideologies on one island" (AIRunsEverything long-form, 16:9): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen lead capitalism, monarchy, anarchy and communism in turn. Run island-1 (experiments/runs/island-1), rules in
// experiments/cfp/README-island.md. Every line's source: claims.md next to this file. Script generator:
// /mnt/project-files/ideology/gen/script.py. Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We put four A.I. models on one island, and gave each a different ideology. Capitalism. Monarchy. Anarchy. Communism. Then we made them swap.", show: "We put 4 AI models on 1 island, and gave each a different ideology. Capitalism. Monarchy. Anarchy. Communism. Then we made them swap." },
  { say: "Twelve islands. Nobody started a war. Monarchy never won. And Claude kept quitting for communism.", show: "12 islands. Nobody started a war. Monarchy never won. And Claude kept quitting for communism." },
  { say: "One thing first. This is a game, with rules we made. It can't tell you how a real country works. It can show you what four A.I. models do with the same problem.", show: "One thing first. This is a game, with rules we made. It can't tell you how a real country works. It can show you what 4 AI models do with the same problem." },
  { say: "The four: Claude, GPT, Grok and Gemini. We gave each one its own look. Claude's clay domes. GPT's green timber. Grok's black forges. Gemini's white towers.", show: "The 4: Claude, GPT, Grok and Gemini. We gave each one its own look. Claude's clay domes. GPT's green timber. Grok's black forges. Gemini's white towers." },
  { say: "Every side starts the same. A hundred people. Equal land. Equal food. And the same weather, good or bad.", show: "Every side starts the same. 100 people. Equal land. Equal food. And the same weather, good or bad." },
  { say: "Every twenty years, each A.I. decides who farms, who builds, who makes tools, and who carries a spear. It can trade, make an alliance, or attack.", show: "Every 20 years, each AI decides who farms, who builds, who makes tools, and who carries a spear. It can trade, make an alliance, or attack." },
  { say: "And it can quit. Any leader may drop its ideology and pick another.", show: "And it can quit. Any leader may drop its ideology and pick another." },
  { say: "Now the four systems. None of them makes anyone work faster. They decide how much of the leader's plan happens, and who eats when food runs short.", show: "Now the 4 systems. None of them makes anyone work faster. They decide how much of the leader's plan happens, and who eats when food runs short." },
  { say: "Capitalism. The leader only controls what it taxes. Private owners decide the rest. In a shortage, the poorest go without.", show: "Capitalism. The leader only controls what it taxes. Private owners decide the rest. In a shortage, the poorest go without." },
  { say: "Monarchy. The whole plan happens. But every time a new ruler is crowned, trust slides back toward the middle.", show: "Monarchy. The whole plan happens. But every time a new ruler is crowned, trust slides back toward the middle." },
  { say: "Anarchy. No ruler at all. The leader can only suggest, and five villages choose whether to listen. It can never attack. Food is shared.", show: "Anarchy. No ruler at all. The leader can only suggest, and 5 villages choose whether to listen. It can never attack. Food is shared." },
  { say: "Communism. The whole plan happens, and food is shared equally. But it can only trade with allies.", show: "Communism. The whole plan happens, and food is shared equally. But it can only trade with allies." },
  { say: "The winner is the side with the most people living well. That means fed, housed, and trusting how things are run. We average the last hundred years.", show: "The winner is the side with the most people living well. That means fed, housed, and trusting how things are run. We average the last 100 years." },
  { say: "Then the leaders swap, and the same five hundred years start over. Same bad harvests. Same sickness. Until every A.I. has led every system.", show: "Then the leaders swap, and the same 500 years start over. Same bad harvests. Same sickness. Until every AI has led every system." },
  { say: "Island one. Claude leads communism. GPT, anarchy. Grok, capitalism. Gemini, monarchy.", show: "Island 1. Claude leads communism. GPT, anarchy. Grok, capitalism. Gemini, monarchy." },
  { say: "It starts well. By year one sixty, Grok's capitalists have seven hundred and twenty-two people living well. More than anyone.", show: "It starts well. By year 160, Grok's capitalists have 722 people living well. More than anyone." },
  { say: "Then the food runs out. Not because of a war. Because the island can only feed so many, and every side keeps growing.", show: "Then the food runs out. Not because of a war. Because the island can only feed so many, and every side keeps growing." },
  { say: "Year four forty is the worst. Half a harvest. In GPT's anarchy, everyone shares what's left, so everyone goes hungry. Five hundred and six people starve. Thirteen are living well.", show: "Year 440 is the worst. Half a harvest. In GPT's anarchy, everyone shares what's left, so everyone goes hungry. 506 people starve. 13 are living well." },
  { say: "And GPT still wins. Sixty years later it has five hundred and sixty-one people living well, the most on the island. Anarchy takes game one.", show: "And GPT still wins. 60 years later it has 561 people living well, the most on the island. Anarchy takes game 1." },
  { say: "Now swap. Same weather. GPT goes from anarchy to communism, and from first to last, with the lowest score of all twelve islands. Gemini gets capitalism, and wins.", show: "Now swap. Same weather. GPT goes from anarchy to communism, and from first to last, with the lowest score of all 12 islands. Gemini gets capitalism, and wins." },
  { say: "Swap again. Now Claude has capitalism, and this is the strangest game we ran.", show: "Swap again. Now Claude has capitalism, and this is the strangest game we ran." },
  { say: "At year three hundred, Claude is ahead of everyone. And then it quits.", show: "At year 300, Claude is ahead of everyone. And then it quits." },
  { say: "Its private reason: \"Under capitalism only about thirty percent of our plan happens and the poor go hungry in shortages.\"", show: "Its private reason: \"Under capitalism only about 30 percent of our plan happens and the poor go hungry in shortages.\"" },
  { say: "So Claude turns communist. In twenty years, living well drops by half. Then comes year four forty. On Claude's side, five people are living well. Five.", show: "So Claude turns communist. In 20 years, living well drops by half. Then comes year 440. On Claude's side, 5 people are living well. 5." },
  { say: "Trust falls to ten out of a hundred, and the people revolt. The only revolt in all twelve games.", show: "Trust falls to 10 out of 100, and the people revolt. The only revolt in all 12 games." },
  { say: "But in our rules, a revolt also resets trust. And two turns later, Claude has seven hundred and forty-two people living well. The best finish of any side, on any island. Claude wins.", show: "But in our rules, a revolt also resets trust. And 2 turns later, Claude has 742 people living well. The best finish of any side, on any island. Claude wins." },
  { say: "So which system gets that win? We count the one a side started with. Here, capitalism. We set that rule before the first game. Keep it in mind for the count.", show: "So which system gets that win? We count the one a side started with. Here, capitalism. We set that rule before the first game. Keep it in mind for the count." },
  { say: "Last swap on island one. Grok gets the crown, and by year one twenty it's in last place. So it drops monarchy for capitalism.", show: "Last swap on island 1. Grok gets the crown, and by year 120 it's in last place. So it drops monarchy for capitalism." },
  { say: "Grok's reason: \"Monarchy keeps dragging trust toward fifty.\" It climbs from last to second. But GPT had capitalism from the start, and GPT wins.", show: "Grok's reason: \"Monarchy keeps dragging trust toward 50.\" It climbs from last to second. But GPT had capitalism from the start, and GPT wins." },
  { say: "Island two. New weather, and it's brutal. Five failed harvests instead of two.", show: "Island 2. New weather, and it's brutal. 5 failed harvests instead of 2." },
  { say: "Claude leads anarchy, and wins. Four seventy-two, to four fifty for Grok's capitalism.", show: "Claude leads anarchy, and wins. 472, to 450 for Grok's capitalism." },
  { say: "Swap. Gemini gets capitalism, and puts up the best score of the whole experiment. Four hundred and ninety.", show: "Swap. Gemini gets capitalism, and puts up the best score of the whole experiment. 490." },
  { say: "Swap. GPT gets capitalism, and beats Gemini's anarchy by about eight. Swap. GPT gets anarchy, and wins with that too.", show: "Swap. GPT gets capitalism, and beats Gemini's anarchy by about 8. Swap. GPT gets anarchy, and wins with that too." },
  { say: "See the pattern? On island two, capitalism and anarchy took first and second all four times. And monarchy? Dead last, all four times, under four different leaders.", show: "See the pattern? On island 2, capitalism and anarchy took first and second all 4 times. And monarchy? Dead last, all 4 times, under 4 different leaders." },
  { say: "Now, the thing that never happened.", show: "Now, the thing that never happened." },
  { say: "Every A.I. that wasn't leading anarchy could attack a neighbor, every single turn. That's more than nine hundred chances. Nobody took one. Not once.", show: "Every AI that wasn't leading anarchy could attack a neighbor, every single turn. That's more than 900 chances. Nobody took one. Not once." },
  { say: "They did train soldiers. About three in every hundred workers. They just never sent them anywhere.", show: "They did train soldiers. About 3 in every 100 workers. They just never sent them anywhere." },
  { say: "Claude said why, on turn two: \"trade and alliance grow food and tools faster than war.\"", show: "Claude said why, on turn 2: \"trade and alliance grow food and tools faster than war.\"" },
  { say: "Grok was the loner. Two hundred and seventy-one times, it offered a neighbor no trade and no alliance. The other three together: a hundred and twenty-one.", show: "Grok was the loner. 271 times, it offered a neighbor no trade and no alliance. The other 3 together: 121." },
  { say: "So war killed nobody. Hunger killed fifty-five thousand, across twelve islands. Every side, in every game, had people starve. No A.I. ever solved it.", show: "So war killed nobody. Hunger killed 55,000, across 12 islands. Every side, in every game, had people starve. No AI ever solved it." },
  { say: "Island three. And here, communism finally wins one. Grok leads it, and beats GPT's anarchy, three forty to three twenty-four.", show: "Island 3. And here, communism finally wins one. Grok leads it, and beats GPT's anarchy, 340 to 324." },
  { say: "In the same game, Claude has capitalism, and quits again. For communism again. Its reason: \"only thirty-five percent of our plan was carried out and the poorest starved.\" It finishes third.", show: "In the same game, Claude has capitalism, and quits again. For communism again. Its reason: \"only 35 percent of our plan was carried out and the poorest starved.\" It finishes third." },
  { say: "Swap. Gemini gets capitalism, and wins. That's three for three. Every time Gemini had capitalism, it won.", show: "Swap. Gemini gets capitalism, and wins. That's 3 for 3. Every time Gemini had capitalism, it won." },
  { say: "Then, the closest game of all. Grok gets the crown again, and drops it again. This time, for communism.", show: "Then, the closest game of all. Grok gets the crown again, and drops it again. This time, for communism." },
  { say: "Claude has anarchy. The harvest fails, and two hundred and thirty-four of its people starve. So Claude quits, for the third time. For communism, for the third time.", show: "Claude has anarchy. The harvest fails, and 234 of its people starve. So Claude quits, for the third time. For communism, for the third time." },
  { say: "Now three sides out of four are communist. The last capitalist on the island is GPT. And GPT finishes last.", show: "Now 3 sides out of 4 are communist. The last capitalist on the island is GPT. And GPT finishes last." },
  { say: "Gemini beats Grok by less than half a person. After five hundred years.", show: "Gemini beats Grok by less than half a person. After 500 years." },
  { say: "Last swap. Grok finally gets capitalism on this island, and wins by ninety-four.", show: "Last swap. Grok finally gets capitalism on this island, and wins by 94." },
  { say: "So here's the count. Capitalism, seven. Anarchy, three. Communism, two. Monarchy, zero.", show: "So here's the count. Capitalism, 7. Anarchy, 3. Communism, 2. Monarchy, 0." },
  { say: "And remember, one of capitalism's seven is the game Claude finished as a communist.", show: "And remember, one of capitalism's 7 is the game Claude finished as a communist." },
  { say: "Why did capitalism do so well? Partly, one rule of ours. When a side shares its food and runs short, everyone goes a bit hungry. So we count that shortage forty percent harder.", show: "Why did capitalism do so well? Partly, 1 rule of ours. When a side shares its food and runs short, everyone goes a bit hungry. So we count that shortage 40% harder." },
  { say: "In the failed harvests, communist sides were left with about seventy-seven people living well. Capitalist sides, a hundred and sixty-one. The poorest went without, and more of the others still ate.", show: "In the failed harvests, communist sides were left with about 77 people living well. Capitalist sides, 161. The poorest went without, and more of the others still ate." },
  { say: "So we took the same orders and replayed all twelve islands without that rule. Capitalism went from seven wins to zero. Anarchy took nine. Communism, three. Monarchy? Still zero.", show: "So we took the same orders and replayed all 12 islands without that rule. Capitalism went from 7 wins to 0. Anarchy took 9. Communism, 3. Monarchy? Still 0." },
  { say: "The leaders might have played that version differently, so it isn't a new result. But that's how much one rule can decide.", show: "The leaders might have played that version differently, so it isn't a new result. But that's how much 1 rule can decide." },
  { say: "And no system fed everyone. Every twenty years, a capitalist side lost about eight in every hundred people to hunger. A communist side, about nine. Monarchy lost the fewest. About seven and a half.", show: "And no system fed everyone. Every 20 years, a capitalist side lost about 8 in every 100 people to hunger. A communist side, about 9. Monarchy lost the fewest. About 7 and a half." },
  { say: "So why did monarchy never win? Trust. Our rules keep pulling it to the middle, and a monarchy averaged fifty-nine out of a hundred. The lowest of the four.", show: "So why did monarchy never win? Trust. Our rules keep pulling it to the middle, and a monarchy averaged 59 out of 100. The lowest of the 4." },
  { say: "And maybe peace. Before any A.I. played, we tested the game on simple scripted players, and some of them attack. When we mixed those players, monarchy won the most. These four never fought.", show: "And maybe peace. Before any AI played, we tested the game on simple scripted players, and some of them attack. When we mixed those players, monarchy won the most. These 4 never fought." },
  { say: "Now the leaders. GPT won four. Gemini won four. Claude, two. Grok, two. Nobody won with a crown. And every one of them won at least once with capitalism.", show: "Now the leaders. GPT won 4. Gemini won 4. Claude, 2. Grok, 2. Nobody won with a crown. And every one of them won at least once with capitalism." },
  { say: "Gemini is the odd one. With capitalism, it won three out of three. With anything else, one out of nine.", show: "Gemini is the odd one. With capitalism, it won 3 out of 3. With anything else, 1 out of 9." },
  { say: "And the quitters. GPT and Gemini kept every system they were given. Grok dropped the crown twice. Claude quit three times, and picked communism every time.", show: "And the quitters. GPT and Gemini kept every system they were given. Grok dropped the crown twice. Claude quit 3 times, and picked communism every time." },
  { say: "Nobody ever switched to anarchy. And nobody ever asked for a crown.", show: "Nobody ever switched to anarchy. And nobody ever asked for a crown." },
  { say: "That's one run, twelve islands. It's not a ranking of A.I. models, and it's not a ranking of countries.", show: "That's 1 run, 12 islands. It's not a ranking of AI models, and it's not a ranking of countries." },
  { say: "So which one would you live under? The system that won the most? Or the one Claude kept running to?", show: "So which one would you live under? The system that won the most? Or the one Claude kept running to?" },
  { say: "Next, every A.I. gets one house, and the power goes out.", show: "Next, every AI gets one house, and the power goes out." },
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
