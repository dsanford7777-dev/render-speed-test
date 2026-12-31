// "24 teams: does it change anything?" (AIRunsEverything long-form, 16:9): this season's teams in next season's 24-team
// playoff, played out by four AI models (run cfp-24team-1: 11 valid answers of 12), against their 12-team brackets (runs
// cfp-bracket-1 and cfp-norank-1), the real season's games between ranked teams and the real playoff so far.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. No new run. Every line's source: claims.md next to this file.
// Script generator: /mnt/project-files/cfplong/gen/script.py. scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Next season, the playoff goes from twelve teams to twenty-four. So we gave four A.I. models this season's teams, and had them play the whole thing out.", show: "Next season, the playoff goes from 12 teams to 24. So we gave 4 AI models this season's teams, and had them play the whole thing out." }, // 0
  { say: "We ended up with eleven playoffs. Georgia won all eleven.", show: "We ended up with 11 playoffs. Georgia won all 11." }, // 1
  { say: "And the twelve extra teams? Not one of them made a semifinal. But Alabama knocked out a top four seed three times.", show: "And the 12 extra teams? Not one of them made a semifinal. But Alabama knocked out a top 4 seed 3 times." }, // 2
  { say: "So what does a bigger playoff really change? And who gets robbed?", show: "So what does a bigger playoff really change? And who gets robbed?" }, // 3
  { say: "Here's how twenty-four teams will work. The champions of the S-E-C, Big Ten, Big Twelve and A-C-C are in. So is the top team from the smaller conferences. The other nineteen are the highest ranked teams left.", show: "Here's how 24 teams will work. The champions of the SEC, Big Ten, Big 12 and ACC are in. So is the top team from the smaller conferences. The other 19 are the highest ranked teams left." }, // 4
  { say: "Seeds one to eight get a week off. Seeds nine to sixteen get a home game. Seeds seventeen to twenty-four have to go on the road.", show: "Seeds 1 to 8 get a week off. Seeds 9 to 16 get a home game. Seeds 17 to 24 have to go on the road." }, // 5
  { say: "Our four models are Claude, GPT, Grok and Gemini. Each one read every score this season, and the committee's final rankings. Then it picked its own twenty-four teams, and called all twenty-three games.", show: "Our 4 models are Claude, GPT, Grok and Gemini. Each one read every score this season, and the committee's final rankings. Then it picked its own 24 teams, and called all 23 games." }, // 6
  { say: "Each one did that three times. One of Grok's answers didn't add up, so we threw it out. That leaves eleven playoffs.", show: "Each one did that 3 times. One of Grok's answers didn't add up, so we threw it out. That leaves 11 playoffs." }, // 7
  { say: "And to be clear, these are predictions. Every score is a model's own pick, unless we say it's real.", show: "And to be clear, these are predictions. Every score is a model's own pick, unless we say it's real." }, // 8
  { say: "First fight. Who gets in?", show: "First fight. Who gets in?" }, // 9
  { say: "Start with the committee's final list. The top eleven are all in the real playoff. Now keep going. U-S-C. Alabama. Oklahoma. U-C-L-A. Arizona. Oregon.", show: "Start with the committee's final list. The top 11 are all in the real playoff. Now keep going. USC. Alabama. Oklahoma. UCLA. Arizona. Oregon." }, // 10
  { say: "By the time you get to twenty-four, you've got eight teams with four losses. Oklahoma, Oregon, Florida, Ohio State, Ole Miss, Washington, Auburn and Kentucky.", show: "By the time you get to 24, you've got 8 teams with 4 losses. Oklahoma, Oregon, Florida, Ohio State, Ole Miss, Washington, Auburn and Kentucky." }, // 11
  { say: "And nine of the twenty-four are from the S-E-C.", show: "And 9 of the 24 are from the SEC." }, // 12
  { say: "The models mostly went along with it. Twenty teams made all eleven playoffs.", show: "The models mostly went along with it. 20 teams made all 11 playoffs." }, // 13
  { say: "Alabama was one of them. When we asked these same models for a twelve team bracket, Alabama made zero out of eleven. With twenty-four, it made eleven out of eleven.", show: "Alabama was one of them. When we asked these same models for a 12 team bracket, Alabama made 0 out of 11. With 24, it made 11 out of 11." }, // 14
  { say: "The real argument was the last spot. Boise State, or Kentucky?", show: "The real argument was the last spot. Boise State, or Kentucky?" }, // 15
  { say: "Kentucky was twenty-fourth on the committee's list, at eight and four. Boise State was eleven and two, with a conference title, and it wasn't on the list at all.", show: "Kentucky was 24th on the committee's list, at 8-4. Boise State was 11-2, with a conference title, and it wasn't on the list at all." }, // 16
  { say: "But the rules save a place for the top team from the smaller conferences. So Boise State gets in, and Kentucky stays home.", show: "But the rules save a place for the top team from the smaller conferences. So Boise State gets in, and Kentucky stays home." }, // 17
  { say: "Ten of the eleven playoffs went that way. The other one was Grok's first try. Grok wrote that it was following the rules, and that Boise State was in. Then it left Boise State out, and put in Kentucky.", show: "10 of the 11 playoffs went that way. The other one was Grok's first try. Grok wrote that it was following the rules, and that Boise State was in. Then it left Boise State out, and put in Kentucky." }, // 18
  { say: "So let's play it out. We'll go through each model's first try, starting with Grok. Because Grok took no chances at all.", show: "So let's play it out. We'll go through each model's first try, starting with Grok. Because Grok took no chances at all." }, // 19
  { say: "It copied the committee's top twenty-four, in order, from one to twenty-four. Then it took the better seed in all twenty-three games.", show: "It copied the committee's top 24, in order, from 1 to 24. Then it took the better seed in all 23 games." }, // 20
  { say: "That's zero upsets. And the reasons were just as safe. Georgia beats BYU. Why? \"Top seed prevails.\"", show: "That's zero upsets. And the reasons were just as safe. Georgia beats BYU. Why? \"Top seed prevails.\"" }, // 21
  { say: "It still claimed an upset, though. Arizona over Oregon. Arizona was the higher seed. And it was playing at home.", show: "It still claimed an upset, though. Arizona over Oregon. Arizona was the higher seed. And it was playing at home." }, // 22
  { say: "And Miami won a game for being the \"A-C-C title game winner.\" In real life, Miami lost that game. Wake Forest won it, thirty-four to thirty-one.", show: "And Miami won a game for being the \"ACC title game winner.\" In real life, Miami lost that game. Wake Forest won it, 34-31." }, // 23
  { say: "In the final, Grok had Georgia beating Utah, twenty-seven to twenty-four.", show: "In the final, Grok had Georgia beating Utah, 27-24." }, // 24
  { say: "Claude took one chance. Ohio State, the nineteen seed, goes to Oklahoma and wins, twenty-eight to twenty-four.", show: "Claude took 1 chance. Ohio State, the 19 seed, goes to Oklahoma and wins, 28-24." }, // 25
  { say: "Its reason? Ohio State \"beat Texas and Iowa.\" Well, it did beat Iowa. But in the real game, Texas beat Ohio State, twenty-four to twenty-three.", show: "Its reason? Ohio State \"beat Texas and Iowa.\" Well, it did beat Iowa. But in the real game, Texas beat Ohio State, 24-23." }, // 26
  { say: "Claude made that same mistake in all three of its tries.", show: "Claude made that same mistake in all 3 of its tries." }, // 27
  { say: "Anyway, Ohio State's run lasted one more week. Notre Dame beat it by seventeen. And Claude's final had the same two teams as Grok's. Georgia over Utah, thirty to twenty-four.", show: "Anyway, Ohio State's run lasted 1 more week. Notre Dame beat it by 17. And Claude's final had the same 2 teams as Grok's. Georgia over Utah, 30-24." }, // 28
  { say: "Claude's second try was the wild one. Utah got the one seed. New Mexico got in. And Boise State, the twelve seed, went to Indiana, and won by three.", show: "Claude's second try was the wild one. Utah got the 1 seed. New Mexico got in. And Boise State, the 12 seed, went to Indiana, and won by 3." }, // 29
  { say: "The real Boise State lost its first playoff game by twenty-six. But here, it made the quarterfinals. That's the furthest any small conference team got, in any of the eleven.", show: "The real Boise State lost its first playoff game by 26. But here, it made the quarterfinals. That's the furthest any small conference team got, in any of the 11." }, // 30
  { say: "And the champion of that one? Still Georgia.", show: "And the champion of that one? Still Georgia." }, // 31
  { say: "GPT had three upsets. And it had the same three on every try.", show: "GPT had 3 upsets. And it had the same 3 on every try." }, // 32
  { say: "Oregon wins at Arizona. Texas knocks out Wake Forest, the A-C-C champion. And Notre Dame beats Utah.", show: "Oregon wins at Arizona. Texas knocks out Wake Forest, the ACC champion. And Notre Dame beats Utah." }, // 33
  { say: "That last one's the big one. Utah was thirteen and zero, the only unbeaten team in the country. GPT had it losing in the semifinal, by three. Every time.", show: "That last one's the big one. Utah was 13-0, the only unbeaten team in the country. GPT had it losing in the semifinal, by 3. Every time." }, // 34
  { say: "The reason was Notre Dame's \"stronger scoring margin.\" And that one checks out. Notre Dame outscored its opponents by three hundred and thirteen points. Utah did it by two hundred and thirty-nine.", show: "The reason was Notre Dame's \"stronger scoring margin.\" And that one checks out. Notre Dame outscored its opponents by 313 points. Utah did it by 239." }, // 35
  { say: "Then Notre Dame ran into Georgia. Thirty-one to twenty-four. GPT gave us that exact final three times in a row.", show: "Then Notre Dame ran into Georgia. 31-24. GPT gave us that exact final 3 times in a row." }, // 36
  { say: "Now Gemini. Alabama fans are going to like this one. Wake Forest fans won't.", show: "Now Gemini. Alabama fans are going to like this one. Wake Forest fans won't." }, // 37
  { say: "Alabama is the thirteen seed. It beats Ohio State at home. Then it goes to Wake Forest, the four seed, and wins, thirty-one to twenty-seven.", show: "Alabama is the 13 seed. It beats Ohio State at home. Then it goes to Wake Forest, the 4 seed, and wins, 31-27." }, // 38
  { say: "Why? Alabama's \"talent and physicality.\"", show: "Why? Alabama's \"talent and physicality.\"" }, // 39
  { say: "But we never gave it anything about talent. It got scores, records and rankings. The word talent isn't in there once.", show: "But we never gave it anything about talent. It got scores, records and rankings. The word talent isn't in there once." }, // 40
  { say: "And it wasn't a fluke. Gemini had Alabama winning at Wake Forest all three times. The other models played that exact game six times. Wake Forest won all six.", show: "And it wasn't a fluke. Gemini had Alabama winning at Wake Forest all 3 times. The other models played that exact game 6 times. Wake Forest won all 6." }, // 41
  { say: "So how far did Alabama go? One more game. Texas beat it in the quarterfinals, twenty-seven to twenty.", show: "So how far did Alabama go? 1 more game. Texas beat it in the quarterfinals, 27-20." }, // 42
  { say: "And Gemini's champion? Georgia again. By ten, over Notre Dame. Hey, real quick. If you're enjoying this, a subscribe will really help. Our next test puts U-S-C in the playoff.", show: "And Gemini's champion? Georgia again. By 10, over Notre Dame. Hey, real quick. If you're enjoying this, a subscribe will really help. Our next test puts USC in the playoff." }, // 43
  { say: "So put all eleven together. What did twelve more teams change?", show: "So put all 11 together. What did 12 more teams change?" }, // 44
  { say: "At the top, nothing. All forty-four semifinal spots went to the same five teams. Georgia, Utah, Notre Dame, Wake Forest and Texas. The committee's top five.", show: "At the top, nothing. All 44 semifinal spots went to the same 5 teams. Georgia, Utah, Notre Dame, Wake Forest and Texas. The committee's top 5." }, // 45
  { say: "Georgia played forty-four games in these playoffs. It won forty-four.", show: "Georgia played 44 games in these playoffs. It won 44." }, // 46
  { say: "The week off looked huge. Teams that had one went eighty-one and seven in their first game. Of course, those are also the best teams, and they're at home.", show: "The week off looked huge. Teams that had one went 81 and 7 in their first game. Of course, those are also the best teams, and they're at home." }, // 47
  { say: "Down at the bottom, it got ugly. Seeds seventeen to twenty-four played eighty-eight first round games. They won nine. And every one of those nine lost the very next week.", show: "Down at the bottom, it got ugly. Seeds 17 to 24 played 88 first round games. They won 9. And every one of those 9 lost the very next week." }, // 48
  { say: "Auburn had it as bad as anyone. It made ten of the eleven playoffs. And it lost its first game in all ten.", show: "Auburn had it as bad as anyone. It made 10 of the 11 playoffs. And it lost its first game in all 10." }, // 49
  { say: "The real Auburn won at Alabama this season. It also won at Georgia. No other team beat Georgia before the playoff.", show: "The real Auburn won at Alabama this season. It also won at Georgia. No other team beat Georgia before the playoff." }, // 50
  { say: "Claude, GPT and Gemini all knew that. It's the reason they gave for putting Auburn in. Then they picked against it every single time.", show: "Claude, GPT and Gemini all knew that. It's the reason they gave for putting Auburn in. Then they picked against it every single time." }, // 51
  { say: "Florida went zero and ten too. So did Ole Miss. That's three S-E-C teams getting in, over and over, just to go home.", show: "Florida went 0-10 too. So did Ole Miss. That's 3 SEC teams getting in, over and over, just to go home." }, // 52
  { say: "But the team that should really hate this format is Utah.", show: "But the team that should really hate this format is Utah." }, // 53
  { say: "We've asked these models about this season before. With twelve teams, and the rankings, Georgia won nine titles and Utah won two. Then we deleted the rankings, and they split it. Six and six.", show: "We've asked these models about this season before. With 12 teams, and the rankings, Georgia won 9 titles and Utah won 2. Then we deleted the rankings, and they split it. 6 and 6." }, // 54
  { say: "With twenty-four teams, Utah won zero.", show: "With 24 teams, Utah won 0." }, // 55
  { say: "Five times, it made the final and lost to Georgia. The other six times, it lost to Notre Dame in the semifinal. By three points. All six.", show: "5 times, it made the final and lost to Georgia. The other 6 times, it lost to Notre Dame in the semifinal. By 3 points. All 6." }, // 56
  { say: "It's not a perfect comparison. In those first two tests, the models only had to name a champion. Here, they had to call every game on the way. And nobody could get Utah through all four.", show: "It's not a perfect comparison. In those first 2 tests, the models only had to name a champion. Here, they had to call every game on the way. And nobody could get Utah through all 4." }, // 57
  { say: "So is Georgia really that good? Or are the models just afraid to pick an upset?", show: "So is Georgia really that good? Or are the models just afraid to pick an upset?" }, // 58
  { say: "We checked. In these eleven playoffs, the models called two hundred and fifty-three games. The lower seed won twenty-six of them. That's about one in ten.", show: "We checked. In these 11 playoffs, the models called 253 games. The lower seed won 26 of them. That's about 1 in 10." }, // 59
  { say: "Then we went back to the real season. We took the committee's top twenty-four, and found every time two of them played each other. Forty-seven games.", show: "Then we went back to the real season. We took the committee's top 24, and found every time 2 of them played each other. 47 games." }, // 60
  { say: "The lower ranked team won twelve of those. That's about one in four.", show: "The lower ranked team won 12 of those. That's about 1 in 4." }, // 61
  { say: "And being at home didn't fix it. When the better team was the home team, it still lost nine out of twenty-seven.", show: "And being at home didn't fix it. When the better team was the home team, it still lost 9 out of 27." }, // 62
  { say: "We can already see it in the real playoff.", show: "We can already see it in the real playoff." }, // 63
  { say: "Iowa went to Tennessee. Our models had that same game seven times, and took Tennessee seven times. Iowa won, twenty-five to twenty-four.", show: "Iowa went to Tennessee. Our models had that same game 7 times, and took Tennessee 7 times. Iowa won, 25-24." }, // 64
  { say: "Indiana went to BYU. They had that one six times, and took Indiana four times. BYU won by ten.", show: "Indiana went to BYU. They had that one 6 times, and took Indiana 4 times. BYU won by 10." }, // 65
  { say: "They did get Miami right. Seven times, they had it beating Texas Tech by a touchdown or less. The real one took double overtime.", show: "They did get Miami right. 7 times, they had it beating Texas Tech by a touchdown or less. The real one took double overtime." }, // 66
  { say: "Then came the quarterfinals. The models had Utah and Miami seven times. They took Utah every time. And Utah won, thirty-one to twenty-seven.", show: "Then came the quarterfinals. The models had Utah and Miami 7 times. They took Utah every time. And Utah won, 31-27." }, // 67
  { say: "Texas and Wake Forest came up four times. GPT took Texas three times. Grok took Wake Forest. Texas won, twenty-eight to twenty-four.", show: "Texas and Wake Forest came up 4 times. GPT took Texas 3 times. Grok took Wake Forest. Texas won, 28-24." }, // 68
  { say: "And Georgia? It beat BYU, thirty-four to twenty. So the team that won all eleven of ours is still alive.", show: "And Georgia? It beat BYU, 34-20. So the team that won all 11 of ours is still alive." }, // 69
  { say: "So, does a bigger playoff fix anything?", show: "So, does a bigger playoff fix anything?" }, // 70
  { say: "If you want a different champion, not in these eleven. If you want Alabama to get a shot, yes. It got eleven of them.", show: "If you want a different champion, not in these 11. If you want Alabama to get a shot, yes. It got 11 of them." }, // 71
  { say: "What it really does is move the argument. This year, everybody fought over spot number twelve. Next year, it's a fight between teams with four losses, over number twenty-four.", show: "What it really does is move the argument. This year, everybody fought over spot number 12. Next year, it's a fight between teams with 4 losses, over number 24." }, // 72
  { say: "So tell us. Twenty-four teams: Better, or worse? Next, we give Boise State's playoff spot to U-S-C.", show: "So tell us. 24 teams: better, or worse? Next, we give Boise State's playoff spot to USC." }, // 73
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
