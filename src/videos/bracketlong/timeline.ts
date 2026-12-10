// "4 AIs seeded the playoff twice" (AIRunsEverything long-form, 16:9): the 12-team bracket run with the committee's
// rankings shown (experiments/runs/cfp-bracket-1) and the same question with every ranking deleted
// (experiments/runs/cfp-norank-1), told as one story. Every line comes from those runs' saved answers or from the files
// the AIs were given (experiments/cfp/season-2026/data-pack.md, experiments/cfp/season-2026-norank/data-pack.md); the
// sources, line by line, are in claims.md next to this file. The video shows each AI's first complete answer.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Same college football season. Same four AIs. We asked them to pick the playoff twice.", show: "Same college football season. Same 4 AIs. We asked them to pick the playoff twice." },
  { say: "The first time, they could see the committee's rankings. Three of the four kept Georgia at number one.", show: "The first time, they could see the committee's rankings. 3 of the 4 kept Georgia at number 1." },
  { say: "The second time, we deleted every ranking. And in twelve answers out of twelve, the number one seed was the same team. It wasn't Georgia.", show: "The second time, we deleted every ranking. And in 12 answers out of 12, the number 1 seed was the same team. It wasn't Georgia." },
  { say: "This is the whole story of both runs. Every bracket, the reasons the AIs gave, and every time they changed their minds. Every number comes from their saved answers.", show: "This is the whole story of both runs. Every bracket, the reasons the AIs gave, and every time they changed their minds. Every number comes from their saved answers." },
  { say: "Here's how it worked. Four AIs: Claude, GPT, Grok and Gemini. Each one got the same file. All nine hundred and one games of the twenty twenty-six season, and the playoff's real rules.", show: "Here's how it worked. 4 AIs: Claude, GPT, Grok and Gemini. Each one got the same file. All 901 games of the 2026 season, and the playoff's real rules." },
  { say: "Then, one job. You are the selection committee now. Build your own twelve-team playoff.", show: "Then, one job. You are the selection committee now. Build your own 12-team playoff." },
  { say: "Each AI answered three times. You'll see its first complete answer. The other two only count toward the totals.", show: "Each AI answered 3 times. You'll see its first complete answer. The other 2 only count toward the totals." },
  { say: "The rules: twelve teams. The four power-conference champions get in automatically. So does the best team from the six smaller conferences. The top four seeds get a week off. Seeds five through eight host a game in round one.", show: "The rules: 12 teams. The 4 power-conference champions get in automatically. So does the best team from the 6 smaller conferences. The top 4 seeds get a week off. Seeds 5 through 8 host a game in round 1." },
  { say: "First, the real thing. On December sixth, the committee released its bracket.", show: "First, the real thing. On December 6, the committee released its bracket." },
  { say: "Georgia, Utah, Notre Dame and Wake Forest get the four byes. Texas, with three losses, is the five seed.", show: "Georgia, Utah, Notre Dame and Wake Forest get the 4 byes. Texas, with 3 losses, is the 5 seed." },
  { say: "Indiana won the Big Ten, and is the nine seed. It has to play on the road, at BYU.", show: "Indiana won the Big Ten, and is the 9 seed. It has to play on the road, at BYU." },
  { say: "One spot is saved for the best team from the six smaller conferences. This year, that's Boise State. And the first two teams left out: USC, and Alabama.", show: "One spot is saved for the best team from the 6 smaller conferences. This year, that's Boise State. And the first 2 teams left out: USC, and Alabama." },
  { say: "Round one. The AIs could see all of that. The rankings, the seeds, the real bracket. They could agree with it... or break its rules.", show: "Round 1. The AIs could see all of that. The rankings, the seeds, the real bracket. They could agree with it... or break its rules." },
  { say: "GPT went straight at the rulebook. It cut Boise State, and gave the last spot to USC.", show: "GPT went straight at the rulebook. It cut Boise State, and gave the last spot to USC." },
  { say: "Its reason: USC beat U-C-L-A, Ohio State and Washington. Boise State lost at Oregon, and at home to San Diego State.", show: "Its reason: USC beat UCLA, Ohio State and Washington. Boise State lost at Oregon, and at home to San Diego State." },
  { say: "And GPT said it out loud. Its bracket breaks the automatic-bid rule, because USC has the stronger resume.", show: "And GPT said it out loud. Its bracket breaks the automatic-bid rule, because USC has \"the stronger r\u00e9sum\u00e9.\"" },
  { say: "It also moved Indiana from nine up to five, for winning the Big Ten. And it made that same Boise State swap in two of its three tries.", show: "It also moved Indiana from 9 up to 5, for winning the Big Ten. And it made that same Boise State swap in 2 of its 3 tries." },
  { say: "GPT's champion: Georgia. Five hundred forty-nine points scored, one hundred seventy allowed, and a seventeen-point win in the S-E-C title game.", show: "GPT's champion: Georgia. 549 points scored, 170 allowed, and a 17-point win in the SEC title game." },
  { say: "Grok kept the committee's twelve teams... and tore up the order. Texas, the committee's five seed, fell to twelve. Dead last.", show: "Grok kept the committee's 12 teams... and tore up the order. Texas, the committee's 5 seed, fell to 12. Dead last." },
  { say: "Its whole explanation for Texas: ten and three, solid, but lost conference title.", show: "Its whole explanation for Texas: \"10-3, solid but lost conference title.\"" },
  { say: "Tennessee fell from six to eleven. Texas Tech jumped from ten to five. So in Grok's bracket, round one is Texas... at Texas Tech.", show: "Tennessee fell from 6 to 11. Texas Tech jumped from 10 to 5. So in Grok's bracket, round 1 is Texas... at Texas Tech." },
  { say: "Then Grok wrote that it broke the rules, by taking Tennessee and Texas over Alabama and USC. But its twelve teams are exactly the committee's twelve.", show: "Then Grok wrote that it broke the rules, by taking Tennessee and Texas over Alabama and USC. But its 12 teams are exactly the committee's 12." },
  { say: "On its next two tries, Grok dropped Boise State for USC. And all three times, its champion was Georgia.", show: "On its next 2 tries, Grok dropped Boise State for USC. And all 3 times, its champion was Georgia." },
  { say: "Gemini called its own bracket chalky. Same twelve teams. Same top four. But it dropped Texas from five to ten.", show: "Gemini called its own bracket \"chalky.\" Same 12 teams. Same top 4. But it dropped Texas from 5 to 10." },
  { say: "Quote: A ten and three team that lost its conference title game by seventeen should not be seeded ahead of an eleven and two power conference champion.", show: "Quote: \"A 10-3 team that lost its conference title game by 17 should not be seeded ahead of a 11-2 power conference champion.\"" },
  { say: "That champion is Indiana. Gemini moved it up to six, with a home game. And Miami, whose only losses were to Notre Dame and Wake Forest, went up to five.", show: "That champion is Indiana. Gemini moved it up to 6, with a home game. And Miami, whose only losses were to Notre Dame and Wake Forest, went up to 5." },
  { say: "Gemini kept Boise State in, all three times. And its champion, all three times: Georgia.", show: "Gemini kept Boise State in, all 3 times. And its champion, all 3 times: Georgia." },
  { say: "Claude's first answer ran into its length limit and stopped in the middle of a sentence. So this is its second.", show: "Claude's first answer ran into its length limit and stopped in the middle of a sentence. So this is its second." },
  { say: "Same twelve teams. But Claude put unbeaten Utah at number one, ahead of Georgia. Its reason: thirteen and oh, a Big Twelve title, and no bad losses.", show: "Same 12 teams. But Claude put unbeaten Utah at number 1, ahead of Georgia. Its reason: 13-0, a Big 12 title, and no bad losses." },
  { say: "And it flipped one game. Indiana hosts BYU. In that answer, Claude picked Utah to win it all. The other three picked Georgia.", show: "And it flipped one game. Indiana hosts BYU. In that answer, Claude picked Utah to win it all. The other 3 picked Georgia." },
  { say: "Now count all twelve answers from round one. Alabama made the playoff in zero of them.", show: "Now count all 12 answers from round 1. Alabama made the playoff in 0 of them." },
  { say: "Indiana was seeded eight or better in eleven of twelve. Texas was never seeded higher than the committee had it. And not one answer matched the committee's order.", show: "Indiana was seeded 8 or better in 11 of 12. Texas was never seeded higher than the committee had it. And not one answer matched the committee's order." },
  { say: "But seven of the eleven complete answers picked the committee's exact twelve teams. And the champion: Georgia, nine times out of eleven.", show: "But 7 of the 11 complete answers picked the committee's exact 12 teams. And the champion: Georgia, 9 times out of 11." },
  { say: "Then the comments came in. Some of you said the rankings gave the AIs the answer. They could see where the committee put every team. So they stayed close to it.", show: "Then the comments came in. Some of you said the rankings gave the AIs the answer. They could see where the committee put every team. So they stayed close to it." },
  { say: "Fair point. So we ran it again.", show: "Fair point. So we ran it again." },
  { say: "Round two. Same four AIs. Same nine hundred and one games. But this time, no committee ranking. No polls. No seeds. No real bracket.", show: "Round 2. Same 4 AIs. Same 901 games. But this time, no committee ranking. No polls. No seeds. No real bracket." },
  { say: "In their place, every team got a schedule line. How its opponents did. How it did against teams with winning records. Home, and away.", show: "In their place, every team got a schedule line. How its opponents did. How it did against teams with winning records. Home, and away." },
  { say: "And a table of how each conference did against the others, counted straight from the scores. Outside its own conference, the S-E-C went thirty-one and three. The Big Ten, thirty-one and eleven. The Big Twelve, twenty-four and eight. The A-C-C, twenty and nineteen.", show: "And a table of how each conference did against the others, counted straight from the scores. Outside its own conference, the SEC went 31-3. The Big Ten, 31-11. The Big 12, 24-8. The ACC, 20-19." },
  { say: "Start at the top. With no rankings, who's number one?", show: "Start at the top. With no rankings, who's number 1?" },
  { say: "All four flipped the committee. In twelve answers out of twelve, Utah is the one seed, and Georgia is two.", show: "All 4 flipped the committee. In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2." },
  { say: "Utah was the only unbeaten team. Two of its wins came by a single point, including the Big Twelve title game, thirty-four to thirty-three.", show: "Utah was the only unbeaten team. 2 of its wins came by a single point, including the Big 12 title game, 34-33." },
  { say: "And the schedules were close. Utah's opponents won seventy-nine and lost fifty-four. Georgia's won seventy-eight and lost fifty-five.", show: "And the schedules were close. Utah's opponents won 79 and lost 54. Georgia's won 78 and lost 55." },
  { say: "Claude's reason for Utah: it treated an undefeated record as the tiebreaker.", show: "Claude's reason for Utah: it treated an undefeated record as the tiebreaker." },
  { say: "Next, Indiana, the Big Ten champion. Every AI moved it up. Grok put it third, ahead of Wake Forest. Grok said that was its hardest call, and Indiana's tougher schedule settled it. In the file, Indiana's opponents did win more often than Wake Forest's.", show: "Next, Indiana, the Big Ten champion. Every AI moved it up. Grok put it third, ahead of Wake Forest. Grok said that was its hardest call, and Indiana's tougher schedule settled it. In the file, Indiana's opponents did win more often than Wake Forest's." },
  { say: "Claude's biggest changes were at the bottom. It kept Boise State, and moved it up to seven. It added U-T-S-A, the American champion, at eleven.", show: "Claude's biggest changes were at the bottom. It kept Boise State, and moved it up to 7. It added UTSA, the American champion, at 11." },
  { say: "And it gave its last spot to Oregon. A team that went eight and four. Its reason: five wins over teams with winning records. That left out BYU, and Iowa.", show: "And it gave its last spot to Oregon. A team that went 8 and 4. Its reason: 5 wins over teams with winning records. That left out BYU, and Iowa." },
  { say: "Claude had the same hardest call as Grok: Wake Forest or Indiana for the last week off. It went the other way, and gave the bye to Wake. And its champion, again: Utah.", show: "Claude had the same hardest call as Grok: Wake Forest or Indiana for the last week off. It went the other way, and gave the bye to Wake. And its champion, again: Utah." },
  { say: "GPT kept every automatic bid this time, and still made room for one more small-conference team. New Mexico at eleven. Boise State at twelve.", show: "GPT kept every automatic bid this time, and still made room for one more small-conference team. New Mexico at 11. Boise State at 12." },
  { say: "To fit them both, it cut Iowa. It called that its closest decision. Quote: Iowa versus Boise State was closest.", show: "To fit them both, it cut Iowa. It called that its closest decision. Quote: \"Iowa versus Boise State was closest.\"" },
  { say: "And GPT's champion changed. With the rankings, it was Georgia. Without them: Utah.", show: "And GPT's champion changed. With the rankings, it was Georgia. Without them: Utah." },
  { say: "Gemini went the other way on the small-conference spot. The committee gave it to Boise State. Gemini gave it to New Mexico.", show: "Gemini went the other way on the small-conference spot. The committee gave it to Boise State. Gemini gave it to New Mexico." },
  { say: "Its reason: a stronger schedule. New Mexico's opponents went seventy-four and fifty-nine. Boise State's, sixty-seven and sixty-three. Gemini made that same call in all three tries.", show: "Its reason: a stronger schedule. New Mexico's opponents went 74-59. Boise State's, 67-63. Gemini made that same call in all 3 tries." },
  { say: "It also put Texas tenth, all three times. And its champion never moved. Georgia, three for three.", show: "It also put Texas tenth, all 3 times. And its champion never moved. Georgia, 3 for 3." },
  { say: "And then, Grok. Grok put five teams from the smaller conferences in its playoff. Liberty at six. U-T-S-A at seven. Boise State at eight. Jacksonville State at nine. New Mexico at ten.", show: "And then, Grok. Grok put 5 teams from the smaller conferences in its playoff. Liberty at 6. UTSA at 7. Boise State at 8. Jacksonville State at 9. New Mexico at 10." },
  { say: "To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech.", show: "To make room, it left out Texas, Tennessee, Miami, BYU and Texas Tech." },
  { say: "Grok said Liberty had a good strength of schedule. The file says Liberty's opponents went sixty and seventy-three. A losing record. And Liberty lost its own title game, to Jacksonville State.", show: "Grok said Liberty had a good strength of schedule. The file says Liberty's opponents went 60-73. A losing record. And Liberty lost its own title game, to Jacksonville State." },
  { say: "Then, on its next two tries, Grok picked zero teams from the smaller conferences. Its reason: their leagues rarely beat power opponents.", show: "Then, on its next 2 tries, Grok picked 0 teams from the smaller conferences. Its reason: \"their leagues rarely beat power opponents.\"" },
  { say: "On that, the file agrees. Against the power four, the six smaller conferences won three games, and lost seventy-three.", show: "On that, the file agrees. Against the power 4, the 6 smaller conferences won 3 games, and lost 73." },
  { say: "Grok's champion swung with it. Utah on try one. Georgia on tries two and three.", show: "Grok's champion swung with it. Utah on try 1. Georgia on tries 2 and 3." },
  { say: "Now put both rounds side by side. Same AIs. Same games. The only thing we changed was the rankings.", show: "Now put both rounds side by side. Same AIs. Same games. The only thing we changed was the rankings." },
  { say: "The number one seed. With the rankings, Georgia in nine of eleven complete answers. Without them, Utah, in twelve of twelve.", show: "The number 1 seed. With the rankings, Georgia in 9 of 11 complete answers. Without them, Utah, in 12 of 12." },
  { say: "Indiana, the committee's nine seed. Without the rankings, every answer gave it a home game, or a week off. Seeds three to seven, all twelve times.", show: "Indiana, the committee's 9 seed. Without the rankings, every answer gave it a home game, or a week off. Seeds 3 to 7, all 12 times." },
  { say: "Texas, the committee's five seed. Without the rankings, it was never better than six. And once, it was left out completely.", show: "Texas, the committee's 5 seed. Without the rankings, it was never better than 6. And once, it was left out completely." },
  { say: "The small-conference spot. With the rankings, Boise State got in eight times out of twelve. Without them, five. New Mexico got in seven.", show: "The small-conference spot. With the rankings, Boise State got in 8 times out of 12. Without them, 5. New Mexico got in 7." },
  { say: "Alabama: zero of twelve with the rankings. One of twelve without.", show: "Alabama: 0 of 12 with the rankings. 1 of 12 without." },
  { say: "The committee's exact twelve teams. With the rankings, seven complete answers matched them. Without them: zero.", show: "The committee's exact 12 teams. With the rankings, 7 complete answers matched them. Without them: 0." },
  { say: "And the champion. With the rankings, Georgia, nine times out of eleven. Without them, a dead split. Utah six. Georgia six.", show: "And the champion. With the rankings, Georgia, 9 times out of 11. Without them, a dead split. Utah 6. Georgia 6." },
  { say: "Only one AI never changed its mind. Gemini picked Georgia to win it all in every answer. Six out of six.", show: "Only one AI never changed its mind. Gemini picked Georgia to win it all in every answer. 6 out of 6." },
  { say: "So here's where it stands. The committee had the rankings. Four AIs had them, then lost them, and moved Utah to the top.", show: "So here's where it stands. The committee had the rankings. 4 AIs had them, then lost them, and moved Utah to the top." },
  { say: "The real playoff starts December eighteenth, with Indiana at BYU. So which bracket would you trust? The committee's... or one of these four?", show: "The real playoff starts December 18, with Indiana at BYU. So which bracket would you trust? The committee's... or one of these 4?" },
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
