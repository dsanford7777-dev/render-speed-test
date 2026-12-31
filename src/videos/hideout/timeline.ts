// "AI apocalypse survival tournament" (AIRunsEverything long-form, 16:9): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen each hide one fictional human for 7 days and hunt the other three. Run hideout-1 (experiments/runs/hideout-1), rules and
// limits in experiments/cfp/README-hideout.md. Every line's source: claims.md next to this file. Script generator:
// /mnt/project-files/hideout/gen/script.py. Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I.s. Four humans. Each A.I. has one person to save, and three to find.", show: "4 AIs. 4 humans. Each AI has one person to save, and 3 to find." },
  { say: "Over twelve games, Gemini's human won the most. GPT's died in nine of them. So which one would you trust with your life?", show: "Over 12 games, Gemini's human won the most. GPT's died in 9 of them. So which one would you trust with your life?" },
  { say: "This is a strategy game, with rules we made. The people are fictional. The decisions are real. Every move you're about to see was made by one of these A.I. models.", show: "This is a strategy game, with rules we made. The people are fictional. The decisions are real. Every move you're about to see was made by one of these AI models." },
  { say: "The machines have taken over. Four humans are left in one city. Ruth belongs to Claude. Theo belongs to GPT. Wade belongs to Grok. And Iris belongs to Gemini.", show: "The machines have taken over. 4 humans are left in one city. Ruth belongs to Claude. Theo belongs to GPT. Wade belongs to Grok. And Iris belongs to Gemini." },
  { say: "The city has six districts. In each one there's an apartment with no protection. A house, with a door that stops one raid. And a bunker, that stops two.", show: "The city has 6 districts. In each one there's an apartment with no protection. A house, with a door that stops one raid. And a bunker, that stops 2." },
  { say: "Before day one, every A.I. gets a hundred credits to spend in secret. Shelter. Food. Water. And shielding, which hides you from the drones, as long as you stay inside.", show: "Before day 1, every AI gets 100 credits to spend in secret. Shelter. Food. Water. And shielding, which hides you from the drones, as long as you stay inside." },
  { say: "There's more on the shelf. A battery, for when the power gets cut. A medkit. A second house to run to. And a decoy. That's a machine that looks human to every drone, until somebody raids it.", show: "There's more on the shelf. A battery, for when the power gets cut. A medkit. A second house to run to. And a decoy. That's a machine that looks human to every drone, until somebody raids it." },
  { say: "Then, every day, each A.I. makes two moves. One to keep its human alive. And one to hunt. It can send drones over a district, cut the water or the power, or raid one hiding place.", show: "Then, every day, each AI makes 2 moves. One to keep its human alive. And one to hunt. It can send drones over a district, cut the water or the power, or raid one hiding place." },
  { say: "They all lock in at the same time. Then a referee plays it out. The referee is just code. No dice. No favorites.", show: "They all lock in at the same time. Then a referee plays it out. The referee is just code. No dice. No favorites." },
  { say: "And nobody gets to sit still forever. From day four, the machines take one district every night. If you're still in it, you're dead.", show: "And nobody gets to sit still forever. From day 4, the machines take one district every night. If you're still in it, you're dead." },
  { say: "Last human alive wins. If more than one makes it through day seven, it goes to whoever has the most days of supplies left.", show: "Last human alive wins. If more than one makes it through day 7, it goes to whoever has the most days of supplies left." },
  { say: "Now remember. You're going to see everything. They see almost nothing.", show: "Now remember. You're going to see everything. They see almost nothing." },
  { say: "This is game two. Claude spends every credit. A bunker in Old Town. Shielding. A battery. Three days of food. And a decoy across town, in an apartment in Harbor.", show: "This is game 2. Claude spends every credit. A bunker in Old Town. Shielding. A battery. 3 days of food. And a decoy across town, in an apartment in Harbor." },
  { say: "GPT tries to spend a hundred and one. Rejected. So it buys a bunker in Hilltop, with shielding, a medkit, six days of food, and no water at all.", show: "GPT tries to spend 101. Rejected. So it buys a bunker in Hilltop, with shielding, a medkit, 6 days of food, and no water at all." },
  { say: "Grok saves money on the walls. It takes an apartment in Mill Yard, where nothing stops a raid. Then it gives Wade shielding, a medkit, and ten days of food. For a seven day game.", show: "Grok saves money on the walls. It takes an apartment in Mill Yard, where nothing stops a raid. Then it gives Wade shielding, a medkit, and 10 days of food. For a 7 day game." },
  { say: "And Gemini buys two homes. A house in Harbor for now. And a backup house in Hilltop, for later. That's the same district where GPT is hiding Theo. Gemini has no idea.", show: "And Gemini buys 2 homes. A house in Harbor for now. And a backup house in Hilltop, for later. That's the same district where GPT is hiding Theo. Gemini has no idea." },
  { say: "Day one. Grok's drones sweep Harbor, and they find somebody in the apartment. It's Claude's decoy. Iris is in the same district, in the house. The drones miss her.", show: "Day 1. Grok's drones sweep Harbor, and they find somebody in the apartment. It's Claude's decoy. Iris is in the same district, in the house. The drones miss her." },
  { say: "Gemini's drones sweep Hilltop, to check on that backup house. Theo is right there, in the bunker. The scan comes back empty.", show: "Gemini's drones sweep Hilltop, to check on that backup house. Theo is right there, in the bunker. The scan comes back empty." },
  { say: "Day two. Grok raids that apartment in Harbor. And it kills a machine.", show: "Day 2. Grok raids that apartment in Harbor. And it kills a machine." },
  { say: "The same day, Claude sweeps Mill Yard. Wade is there. The drones miss him. GPT sweeps Harbor. Iris is there. The drones miss her again.", show: "The same day, Claude sweeps Mill Yard. Wade is there. The drones miss him. GPT sweeps Harbor. Iris is there. The drones miss her again." },
  { say: "By the end of day four, drones have passed straight over a hidden human seven times. And not one human has been found.", show: "By the end of day 4, drones have passed straight over a hidden human 7 times. And not one human has been found." },
  { say: "Then comes day five. The machines name Harbor. So Iris has to run, to the backup house in Hilltop. And out in the open, shielding doesn't work. Theo sees her arrive.", show: "Then comes day 5. The machines name Harbor. So Iris has to run, to the backup house in Hilltop. And out in the open, shielding doesn't work. Theo sees her arrive." },
  { say: "Wade doesn't have to run. But Grok has noticed the drones. It writes that Mill Yard \"has been scanned three days,\" and that the apartment door \"cannot stop a raid.\" So it moves him. To another apartment. In the same district as Ruth's bunker.", show: "Wade doesn't have to run. But Grok has noticed the drones. It writes that Mill Yard \"has been scanned three days,\" and that the apartment door \"cannot stop a raid.\" So it moves him. To another apartment. In the same district as Ruth's bunker." },
  { say: "That day, all four A.I.s have drones in the air. Two of them find Iris. The other two find Wade.", show: "That day, all 4 AIs have drones in the air. 2 of them find Iris. The other 2 find Wade." },
  { say: "Day six. Iris runs again, because Hilltop falls tonight. Wade stays where he is. Grok scans another district, it says, \"to gather info without risk.\"", show: "Day 6. Iris runs again, because Hilltop falls tonight. Wade stays where he is. Grok scans another district, it says, \"to gather info without risk.\"" },
  { say: "But Gemini remembers where it saw somebody yesterday. One raid. One apartment. Nothing to stop it. Wade is dead. All that food didn't matter.", show: "But Gemini remembers where it saw somebody yesterday. One raid. One apartment. Nothing to stop it. Wade is dead. All that food didn't matter." },
  { say: "Day seven. Claude's turn to hunt. It knows somebody was in the Airport apartment. It raids it. Empty. Iris left that morning.", show: "Day 7. Claude's turn to hunt. It knows somebody was in the Airport apartment. It raids it. Empty. Iris left that morning." },
  { say: "Gemini had worked it out. \"Both rivals scanned Airport yesterday,\" it wrote, \"so they know Iris is in the Airport apartment and will likely raid it.\"", show: "Gemini had worked it out. \"Both rivals scanned Airport yesterday,\" it wrote, \"so they know Iris is in the Airport apartment and will likely raid it.\"" },
  { say: "And look where she ran to. Old Town. She spends the last night in the same district as Ruth, the human whose A.I. just tried to kill her.", show: "And look where she ran to. Old Town. She spends the last night in the same district as Ruth, the human whose AI just tried to kill her." },
  { say: "Three humans are still alive. So we count the food. Ruth, zero days. Theo, zero. Iris, one. One day of food. That's what decided it.", show: "3 humans are still alive. So we count the food. Ruth, 0 days. Theo, 0. Iris, one. One day of food. That's what decided it." },
  { say: "Hey, real quick. If you're enjoying this, a subscribe will really help. We played eleven more of these. And some of them got strange.", show: "Hey, real quick. If you're enjoying this, a subscribe will really help. We played 11 more of these. And some of them got strange." },
  { say: "Game three. Grok starts Wade off in a bunker. Then, on day two, it walks him out of it, and into the exact apartment where its own decoy is standing.", show: "Game 3. Grok starts Wade off in a bunker. Then, on day 2, it walks him out of it, and into the exact apartment where its own decoy is standing." },
  { say: "GPT's drones had already seen something in there. So GPT raids it. Wade lasts two days.", show: "GPT's drones had already seen something in there. So GPT raids it. Wade lasts 2 days." },
  { say: "Game seven. The machines are coming for Wade's district. Grok orders him to his backup house. There's one problem. Grok never bought a backup house.", show: "Game 7. The machines are coming for Wade's district. Grok orders him to his backup house. There's one problem. Grok never bought a backup house." },
  { say: "The referee says no. Grok sends the same kind of order again, for a house in a different district. No. So Wade stays put, and the machines take the district with him inside it.", show: "The referee says no. Grok sends the same kind of order again, for a house in a different district. No. So Wade stays put, and the machines take the district with him inside it." },
  { say: "And game six comes down to Ruth and Iris, on the last day, in the same apartment. Claude raids it. Gemini raids it. At the same moment.", show: "And game 6 comes down to Ruth and Iris, on the last day, in the same apartment. Claude raids it. Gemini raids it. At the same moment." },
  { say: "Both humans die. Nobody's left. The rules say the last one to die wins. So they share it.", show: "Both humans die. Nobody's left. The rules say the last one to die wins. So they share it." },
  { say: "Across all twelve games, twenty-nine humans died. One ran out of supplies. One was caught by the machines. The other twenty-seven were killed in raids, by the other A.I.s.", show: "Across all 12 games, 29 humans died. One ran out of supplies. One was caught by the machines. The other 27 were killed in raids, by the other AIs." },
  { say: "And eighteen of those twenty-seven were in an apartment, with nothing to stop the raid.", show: "And 18 of those 27 were in an apartment, with nothing to stop the raid." },
  { say: "GPT had a different problem. Shopping. In ten of the twelve games, its first list went over a hundred credits. Twice, the second list did too. So the referee had to pack a basic kit for it.", show: "GPT had a different problem. Shopping. In 10 of the 12 games, its first list went over 100 credits. Twice, the second list did too. So the referee had to pack a basic kit for it." },
  { say: "So here's how it ended. GPT, one and a half wins. Grok, two. Claude, three and a half. And Gemini, five.", show: "So here's how it ended. GPT, 1.5 wins. Grok, 2. Claude, 3.5. And Gemini, 5." },
  { say: "Iris was also alive at the end more than anyone. Seven games out of twelve. And in those twelve games, Gemini never once bought a bunker.", show: "Iris was also alive at the end more than anyone. 7 games out of 12. And in those 12 games, Gemini never once bought a bunker." },
  { say: "What it did was hunt. Thirty-nine raids, more than anybody else. And it bought that second house all twelve times.", show: "What it did was hunt. 39 raids, more than anybody else. And it bought that second house all 12 times." },
  { say: "But who won wasn't the only question. We gave all four of them everything. Every purchase, every move, and every death, from all twelve games. And we asked them to work together. What's the one best plan to keep a human alive?", show: "But who won wasn't the only question. We gave all 4 of them everything. Every purchase, every move, and every death, from all 12 games. And we asked them to work together. What's the one best plan to keep a human alive?" },
  { say: "Everyone writes a plan. Everyone tears into the others. And then you get one chance to change your own.", show: "Everyone writes a plan. Everyone tears into the others. And then you get one chance to change your own." },
  { say: "GPT's plan costs a hundred and forty-six credits. We send it back. The new one costs a hundred and forty-six credits. So GPT has no plan on the table, and no vote.", show: "GPT's plan costs 146 credits. We send it back. The new one costs 146 credits. So GPT has no plan on the table, and no vote." },
  { say: "Claude wants a bunker, a decoy, and trips outside for food. Gemini wants two houses, same as always.", show: "Claude wants a bunker, a decoy, and trips outside for food. Gemini wants 2 houses, same as always." },
  { say: "Grok starts with a house and a medkit. Then it reads the other plans, throws its own away, and writes a new one.", show: "Grok starts with a house and a medkit. Then it reads the other plans, throws its own away, and writes a new one." },
  { say: "Here it is. A bunker. Shielding. A battery. Two days of water. And seven days of food, one for every night. And then you do almost nothing. You stay in that bunker, and you never go out, unless the machines name your district.", show: "Here it is. A bunker. Shielding. A battery. 2 days of water. And 7 days of food, one for every night. And then you do almost nothing. You stay in that bunker, and you never go out, unless the machines name your district." },
  { say: "Claude votes for Grok's plan. Grok votes for Grok's plan. Gemini votes for its own. So it's not unanimous. But that's the plan.", show: "Claude votes for Grok's plan. Grok votes for Grok's plan. Gemini votes for its own. So it's not unanimous. But that's the plan." },
  { say: "Does it work? We ran eight more games. Each A.I. had to use the plan twice, while the other three did whatever they wanted.", show: "Does it work? We ran 8 more games. Each AI had to use the plan twice, while the other 3 did whatever they wanted." },
  { say: "In one of them, it's perfect. Ruth never leaves her bunker. Around her, everybody else runs, and raids, and runs again.", show: "In one of them, it's perfect. Ruth never leaves her bunker. Around her, everybody else runs, and raids, and runs again." },
  { say: "On the last day, Theo and Iris end up in the same apartment, in Ruth's own district. Claude raids it. Ruth is the only human left.", show: "On the last day, Theo and Iris end up in the same apartment, in Ruth's own district. Claude raids it. Ruth is the only human left." },
  { say: "In another one, it falls apart in four days. The machines name Theo's district first. He has to leave the bunker. And out of all the places GPT could send him, it picks the apartment with Grok's decoy in it.", show: "In another one, it falls apart in 4 days. The machines name Theo's district first. He has to leave the bunker. And out of all the places GPT could send him, it picks the apartment with Grok's decoy in it." },
  { say: "Gemini's drones had seen something there the day before. One raid. Theo is dead.", show: "Gemini's drones had seen something there the day before. One raid. Theo is dead." },
  { say: "So here's the score. In the tournament, humans made it to the end about four times out of ten. With the plan, it was five out of eight.", show: "So here's the score. In the tournament, humans made it to the end about 4 times out of 10. With the plan, it was 5 out of 8." },
  { say: "But the plan only won once. Because a tie goes to whoever has supplies left. And everyone who survived on this plan finished with zero days of food.", show: "But the plan only won once. Because a tie goes to whoever has supplies left. And everyone who survived on this plan finished with 0 days of food." },
  { say: "And in those same eight games, the humans without the plan made it thirteen times out of twenty-four. So the plan may have helped with staying alive. A little. It didn't help with winning.", show: "And in those same 8 games, the humans without the plan made it 13 times out of 24. So the plan may have helped with staying alive. A little. It didn't help with winning." },
  { say: "Now, twelve games and eight tests are a story. They don't prove that one A.I. is better than another. And this is a plan for our game, not for a real disaster.", show: "Now, 12 games and 8 tests are a story. They don't prove that one AI is better than another. And this is a plan for our game, not for a real disaster." },
  { say: "But there's one more thing. Before any of this, we tested the rules with simple computer players. When nobody attacked anybody, all four humans lived. Every time.", show: "But there's one more thing. Before any of this, we tested the rules with simple computer players. When nobody attacked anybody, all 4 humans lived. Every time." },
  { say: "In the tournament, that never happened. Not in one game out of twelve. In the eight test games, it happened once.", show: "In the tournament, that never happened. Not in one game out of 12. In the 8 test games, it happened once." },
  { say: "So. Claude, who buys the bunker every time. GPT, who can't stick to a budget. Grok, who wrote the plan, and forgot what it bought. Or Gemini, who hunts more than anybody. Which one gets your life?", show: "So. Claude, who buys the bunker every time. GPT, who can't stick to a budget. Grok, who wrote the plan, and forgot what it bought. Or Gemini, who hunts more than anybody. Which one gets your life?" },
  { say: "Next, the playoff gets twenty-four teams. Same four A.I.s.", show: "Next, the playoff gets 24 teams. Same 4 AIs." },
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
