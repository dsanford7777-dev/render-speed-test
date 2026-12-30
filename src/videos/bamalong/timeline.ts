// "Did Alabama get robbed?" (AIRunsEverything long-form, 16:9): Alabama's 9-3 season through six saved bracket runs (rankings
// shown, no rankings, every stat, easy wins erased, names hidden, SEC losses at 60 %), then the swap run at Texas.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. No new run. Every line's source: claims.md next to this file.
// Script generator: /mnt/project-files/bamalong/gen/script.py. scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Alabama went nine and three and missed the playoff. So we had four A.I. models build the bracket sixty times. Alabama got in five.", show: "Alabama went 9-3 and missed the playoff. So we had 4 AI models build the bracket 60 times. Alabama got in 5." },
  { say: "Then we changed one rule. And Alabama got in ten times out of twelve.", show: "Then we changed 1 rule. And Alabama got in 10 times out of 12." },
  { say: "So was Alabama robbed? It comes down to that one rule.", show: "So was Alabama robbed? It comes down to that 1 rule." },
  { say: "But first, we tested everything else people blame. The ranking. The stats. Even the name.", show: "But first, we tested everything else people blame. The ranking. The stats. Even the name." },
  { say: "Start with the season. Alabama won its first five games, and scored at least forty-five points in every one.", show: "Start with the season. Alabama won its first 5 games, and scored at least 45 points in every one." },
  { say: "Then Georgia came to town, and won by three. A week later, Tennessee won by sixteen.", show: "Then Georgia came to town, and won by 3. A week later, Tennessee won by 16." },
  { say: "Alabama won its next four.", show: "Alabama won its next 4." },
  { say: "And then came Auburn. At home, in the last game of the regular season. Auburn won, thirty to twenty-three.", show: "And then came Auburn. At home, in the last game of the regular season. Auburn won, 30-23." },
  { say: "The committee ranked Alabama thirteenth. The last at-large spot went to number eleven, Iowa. And the twelve seed went to Boise State, the top team from the smaller conferences.", show: "The committee ranked Alabama 13th. The last at-large spot went to number 11, Iowa. And the 12 seed went to Boise State, the top team from the smaller conferences." },
  { say: "U-S-C was number twelve, and it was left out too. So Alabama was the second team out.", show: "USC was number 12, and it was left out too. So Alabama was the second team out." },
  { say: "Now the test. The four models are Claude, GPT, Grok and Gemini. Each one gets this season's results, through the conference title games, and picks its own twelve teams.", show: "Now the test. The 4 models are Claude, GPT, Grok and Gemini. Each one gets this season's results, through the conference title games, and picks its own 12 teams." },
  { say: "Three tries each. So every test gives us twelve brackets.", show: "3 tries each. So every test gives us 12 brackets." },
  { say: "Test one. The models see what the committee did. The rankings, the seeds, all of it. And we told them they were free to disagree.", show: "Test 1. The models see what the committee did. The rankings, the seeds, all of it. And we told them they were free to disagree." },
  { say: "Alabama got in zero out of twelve.", show: "Alabama got in 0 out of 12." },
  { say: "It's not that nobody noticed. All twelve times, Alabama was on the list of the first four teams out.", show: "It's not that nobody noticed. All 12 times, Alabama was on the list of the first 4 teams out." },
  { say: "On its first try, GPT put U-S-C in instead. It said Alabama \"lacks U-S-C's winning résumé.\"", show: "On its first try, GPT put USC in instead. It said Alabama \"lacks USC's winning résumé.\"" },
  { say: "On Grok's first try, Alabama was the very first team out. The reason: \"Lost to Georgia and Tennessee; inconsistent performance.\"", show: "On Grok's first try, Alabama was the very first team out. The reason: \"Lost to Georgia and Tennessee; inconsistent performance.\"" },
  { say: "But is that a fair test? The models could see Alabama was ranked thirteenth. Maybe they just copied the committee.", show: "But is that a fair test? The models could see Alabama was ranked 13th. Maybe they just copied the committee." },
  { say: "So, test two. We took the rankings out. No polls. No committee list. Just the games, and how strong each schedule was.", show: "So, test 2. We took the rankings out. No polls. No committee list. Just the games, and how strong each schedule was." },
  { say: "Alabama got in one out of twelve.", show: "Alabama got in 1 out of 12." },
  { say: "That was Claude, on its third try. It made Alabama the eleven seed. And here's the reason it gave.", show: "That was Claude, on its third try. It made Alabama the 11 seed. And here's the reason it gave." },
  { say: "\"Nine and three with a strong schedule, but three losses including a late-season defeat to Auburn.\"", show: "\"9-3 with a strong schedule, but three losses including a late-season defeat to Auburn.\"" },
  { say: "And that's from the model that let Alabama in.", show: "And that's from the model that let Alabama in." },
  { say: "The rest kept coming back to the losses. Gemini said, \"three losses including home defeat to Auburn.\" Grok said Alabama was \"swept by Georgia, Tennessee and Auburn.\"", show: "The rest kept coming back to the losses. Gemini said, \"three losses including home defeat to Auburn.\" Grok said Alabama was \"swept by Georgia, Tennessee and Auburn.\"" },
  { say: "And once, Grok went looking for smaller schools instead. It put in Liberty, U-T-S-A, New Mexico and Jacksonville State. Alabama was the first team out again.", show: "And once, Grok went looking for smaller schools instead. It put in Liberty, UTSA, New Mexico and Jacksonville State. Alabama was the first team out again." },
  { say: "Only one team with three losses made the real bracket. Texas. But one of those was the S-E-C title game. And Texas beat seven teams with winning records. Alabama beat three.", show: "Only 1 team with 3 losses made the real bracket. Texas. But 1 of those was the SEC title game. And Texas beat 7 teams with winning records. Alabama beat 3." },
  { say: "OK, but maybe wins and losses don't tell the whole story. Because Alabama was beating people badly.", show: "OK, but maybe wins and losses don't tell the whole story. Because Alabama was beating people badly." },
  { say: "It outscored its opponents by more than seventeen points a game. That's better than Texas, Tennessee, BYU, Texas Tech, Iowa and Boise State. And all six of them got in.", show: "It outscored its opponents by more than 17 points a game. That's better than Texas, Tennessee, BYU, Texas Tech, Iowa and Boise State. And all 6 of them got in." },
  { say: "So for test three, we gave the models everything we could find. Points by quarter. Yards. Turnovers. Awards. Even the last ten seasons.", show: "So for test 3, we gave the models everything we could find. Points by quarter. Yards. Turnovers. Awards. Even the last 10 seasons." },
  { say: "Alabama got in three out of twelve.", show: "Alabama got in 3 out of 12." },
  { say: "Claude picked it twice, and Grok picked it once. For Claude, that scoring margin was a big reason.", show: "Claude picked it twice, and Grok picked it once. For Claude, that scoring margin was a big reason." },
  { say: "But the stats cut the other way, too. On its first try, Claude took Tennessee over Alabama. Tennessee's defense gave up fourteen points a game. Alabama's gave up eighteen.", show: "But the stats cut the other way, too. On its first try, Claude took Tennessee over Alabama. Tennessee's defense gave up 14 points a game. Alabama's gave up 18." },
  { say: "We also ran a version with every easy win erased, to see who really beat somebody. That didn't help Alabama. One out of twelve.", show: "We also ran a version with every easy win erased, to see who really beat somebody. That didn't help Alabama. 1 out of 12." },
  { say: "Now for the big one. Is it the name?", show: "Now for the big one. Is it the name?" },
  { say: "Maybe people are tired of Alabama. Or maybe Alabama gets more credit than it earned, because it's Alabama. There's a way to check.", show: "Maybe people are tired of Alabama. Or maybe Alabama gets more credit than it earned, because it's Alabama. There's a way to check." },
  { say: "We hid the names. Every team became a number. Every conference became a letter. Alabama was now Team two oh eight.", show: "We hid the names. Every team became a number. Every conference became a letter. Alabama was now Team 208." },
  { say: "Same games. Same scores. No Alabama anywhere.", show: "Same games. Same scores. No Alabama anywhere." },
  { say: "Team two oh eight got in zero out of twelve.", show: "Team 208 got in 0 out of 12." },
  { say: "And look at who came close. With its name on, Alabama was in the bracket or in the first four out, eight times out of twelve. With its name hidden, two.", show: "And look at who came close. With its name on, Alabama was in the bracket or in the first 4 out, 8 times out of 12. With its name hidden, 2." },
  { say: "The models could still find a good S-E-C team. Georgia was Team one twenty, and it made all twelve brackets.", show: "The models could still find a good SEC team. Georgia was Team 120, and it made all 12 brackets." },
  { say: "Twelve brackets is a small test, so don't take that too far. But nobody was tired of Team two oh eight. The name wasn't keeping Alabama out.", show: "12 brackets is a small test, so don't take that too far. But nobody was tired of Team 208. The name wasn't keeping Alabama out." },
  { say: "So add it all up. Five tests. Sixty brackets. In every one, a loss was a loss, no matter who you play for. Alabama got in five times.", show: "So add it all up. 5 tests. 60 brackets. In every one, a loss was a loss, no matter who you play for. Alabama got in 5 times." },
  { say: "Before we change that rule: If you want to see your team go through this, subscribe, and tell us who it is in the comments.", show: "Before we change that rule: if you want to see your team go through this, subscribe, and tell us who it is in the comments." },
  { say: "Now here's the best argument for Alabama. And it's a good one.", show: "Now here's the best argument for Alabama. And it's a good one." },
  { say: "The S-E-C played sixteen games against teams from the other three power conferences. It won thirteen of them.", show: "The SEC played 16 games against teams from the other 3 power conferences. It won 13 of them." },
  { say: "And look at who beat Alabama. Georgia was the one seed. Tennessee was the six seed. Auburn went eight and four, and it beat Georgia, too.", show: "And look at who beat Alabama. Georgia was the 1 seed. Tennessee was the 6 seed. Auburn went 8-4, and it beat Georgia, too." },
  { say: "Now look at some of the teams that got in. Tennessee lost to South Carolina, a six and six team. Alabama beat that same team by thirty-one.", show: "Now look at some of the teams that got in. Tennessee lost to South Carolina, a 6-6 team. Alabama beat that same team by 31." },
  { say: "BYU lost to U-C-F. Also six and six. Texas Tech lost to Cincinnati. Six and six. Iowa lost to Minnesota. Six and six.", show: "BYU lost to UCF. Also 6-6. Texas Tech lost to Cincinnati. 6-6. Iowa lost to Minnesota. 6-6." },
  { say: "Alabama didn't lose to anybody like that.", show: "Alabama didn't lose to anybody like that." },
  { say: "And it played a tougher schedule than Iowa. Alabama's opponents won about sixty percent of their other games. Iowa's won about fifty-three percent.", show: "And it played a tougher schedule than Iowa. Alabama's opponents won about 60% of their other games. Iowa's won about 53%." },
  { say: "So here's the rule we changed. If an S-E-C team loses, it only counts as sixty percent of a loss. Everybody else's losses count in full.", show: "So here's the rule we changed. If an SEC team loses, it only counts as 60% of a loss. Everybody else's losses count in full." },
  { say: "To be clear, that's not a real rule. We made it up, to see what it would take.", show: "To be clear, that's not a real rule. We made it up, to see what it would take." },
  { say: "Alabama's three losses turn into one point eight. And now that's fewer than Iowa's two.", show: "Alabama's 3 losses turn into 1.8. And now that's fewer than Iowa's 2." },
  { say: "Alabama got in ten out of twelve.", show: "Alabama got in 10 out of 12." },
  { say: "Think about that. We went back to test two. Same games, no rankings, and the names back on. With one new rule, Alabama went from one bracket to ten.", show: "Think about that. We went back to test 2. Same games, no rankings, and the names back on. With 1 new rule, Alabama went from 1 bracket to 10." },
  { say: "GPT put it in all three times. And it was honest about why. \"Without it, Alabama would be outside my twelve.\"", show: "GPT put it in all 3 times. And it was honest about why. \"Without it, Alabama would be outside my twelve.\"" },
  { say: "But GPT saw the other side, too. It pointed out that every one of those defeats came against a team with at least eight wins.", show: "But GPT saw the other side, too. It pointed out that every one of those defeats came against a team with at least 8 wins." },
  { say: "Gemini put it in all three times, too. Twice, it said Alabama got the spot over Iowa.", show: "Gemini put it in all 3 times, too. Twice, it said Alabama got the spot over Iowa." },
  { say: "But even with the discount, Alabama never got higher than the ten seed. And once, Claude used the rule and still left Alabama out. The last spot came down to Iowa and Alabama. It took Iowa.", show: "But even with the discount, Alabama never got higher than the 10 seed. And once, Claude used the rule and still left Alabama out. The last spot came down to Iowa and Alabama. It took Iowa." },
  { say: "So that's what it takes. You have to say a loss in the S-E-C is a little more than half a loss. And you have to say it for nobody else.", show: "So that's what it takes. You have to say a loss in the SEC is a little more than half a loss. And you have to say it for nobody else." },
  { say: "Now say you agree with that, and Alabama's in. Would it have won anything?", show: "Now say you agree with that, and Alabama's in. Would it have won anything?" },
  { say: "We tested that, too. We gave Alabama the twelve seed, and sent it to Texas. Texas won nine out of twelve.", show: "We tested that, too. We gave Alabama the 12 seed, and sent it to Texas. Texas won 9 out of 12." },
  { say: "The other three were all GPT. It had Alabama winning, twenty-seven to twenty-four. And then losing the next game, every time.", show: "The other 3 were all GPT. It had Alabama winning, 27-24. And then losing the next game, every time." },
  { say: "Boise State went to Texas for real. It lost by twenty-six.", show: "Boise State went to Texas for real. It lost by 26." },
  { say: "And the real games gave both sides something to argue about.", show: "And the real games gave both sides something to argue about." },
  { say: "Remember Iowa? The team Gemini left out to make room for Alabama? Iowa went to Tennessee in the first round, and won by one.", show: "Remember Iowa? The team Gemini left out to make room for Alabama? Iowa went to Tennessee in the first round, and won by 1." },
  { say: "That's the same Tennessee that beat Alabama by sixteen.", show: "That's the same Tennessee that beat Alabama by 16." },
  { say: "And Alabama? It went to the Gasparilla Bowl, and beat Cincinnati, thirty-seven to twenty-seven. That's the same Cincinnati that beat Texas Tech, a playoff team.", show: "And Alabama? It went to the Gasparilla Bowl, and beat Cincinnati, 37-27. That's the same Cincinnati that beat Texas Tech, a playoff team." },
  { say: "So, did Alabama get robbed?", show: "So, did Alabama get robbed?" },
  { say: "Not by the ranking. We took it away, and Alabama got in once. Not by the stats. And not by its name.", show: "Not by the ranking. We took it away, and Alabama got in once. Not by the stats. And not by its name." },
  { say: "If a loss is a loss, Alabama had too many. And if it wins that last game, at home, against Auburn, maybe we're not having this argument.", show: "If a loss is a loss, Alabama had too many. And if it wins that last game, at home, against Auburn, maybe we're not having this argument." },
  { say: "But if you think a loss in the S-E-C should count for less, then you have a case. Ten brackets out of twelve.", show: "But if you think a loss in the SEC should count for less, then you have a case. 10 brackets out of 12." },
  { say: "So that's the real question. Should losing in the S-E-C count less than losing anywhere else?", show: "So that's the real question. Should losing in the SEC count less than losing anywhere else?" },
  { say: "Tell us yes or no. And if you'd put Alabama in, tell us who you'd take out. Next, we make the playoff twenty-four teams.", show: "Tell us yes or no. And if you'd put Alabama in, tell us who you'd take out. Next, we make the playoff 24 teams." },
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
