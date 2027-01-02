// "Who deserved the last playoff spot?" (AIRunsEverything long-form 3, 16:9): Boise State, USC and Alabama through three tests:
// the committee's ranking, the AI models' own brackets (runs cfp-norank-1 and cfp-easywins-1) and the game at Texas (runs
// cfp-picks-1, cfp-swapin-usc-1, cfp-swapin-alabama-1), then the models' reasons checked against the real scores.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. No new run. Every line's source: claims.md next to this file.
// Script generator: /mnt/project-files/spotlong/gen/script.py. scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Boise State got the last playoff spot, and lost to Texas by twenty-six. So we gave it to USC, then Alabama, and had four A.I. models pick the game again.", show: "Boise State got the last playoff spot, and lost to Texas by 26. So we gave it to USC, then Alabama, and had 4 AI models pick the game again." },
  { say: "Only Alabama ever beat Texas. And it's the team those same models kept leaving out.", show: "Only Alabama ever beat Texas. And it's the team those same models kept leaving out." },
  { say: "So who deserved it? Three teams. Three tests. And every test gives a different answer.", show: "So who deserved it? 3 teams. 3 tests. And every test gives a different answer." },
  { say: "Then we checked the reasons the models gave. Some of them were about wins that never happened.", show: "Then we checked the reasons the models gave. Some of them were about wins that never happened." },
  { say: "The four models: Claude, GPT, Grok and Gemini. Each one read this season's scores, through the conference title games.", show: "The 4 models: Claude, GPT, Grok and Gemini. Each one read this season's scores, through the conference title games." },
  { say: "Every time we asked, each model answered three times. That's twelve answers. And none of them saw a playoff result.", show: "Every time we asked, each model answered 3 times. That's 12 answers. And none of them saw a playoff result." },
  { say: "First, how Boise State got in. The playoff saves one place for the top team from the smaller conferences. This year, that was Boise State. Eleven and two, and Pac-Twelve champion.", show: "First, how Boise State got in. The playoff saves 1 place for the top team from the smaller conferences. This year, that was Boise State. 11-2, and Pac-12 champion." },
  { say: "The committee didn't have it in its top twenty-five. It still got the twelve seed.", show: "The committee didn't have it in its top 25. It still got the 12 seed." },
  { say: "The first two teams left out were USC, ranked twelfth, and Alabama, ranked thirteenth. Both nine and three.", show: "The first 2 teams left out were USC, ranked 12th, and Alabama, ranked 13th. Both 9-3." },
  { say: "Then came the game. Texas forty-four, Boise State eighteen. It was twenty-four to nothing at halftime.", show: "Then came the game. Texas 44, Boise State 18. It was 24 to nothing at halftime." },
  { say: "So the argument started all over again. Would USC have done better? Would Alabama?", show: "So the argument started all over again. Would USC have done better? Would Alabama?" },
  { say: "Test one. The ranking.", show: "Test 1. The ranking." },
  { say: "This one is simple. Give the last spot to the next team on the committee's list, and it goes to USC.", show: "This one is simple. Give the last spot to the next team on the committee's list, and it goes to USC." },
  { say: "The case for USC: It beat Ohio State by twelve. It won at Penn State. And it beat UCLA, forty-five to ten.", show: "The case for USC: it beat Ohio State by 12. It won at Penn State. And it beat UCLA, 45 to 10." },
  { say: "The case against: Three losses, and none of them close. Oregon by fourteen. Wisconsin by seventeen. Indiana by fourteen.", show: "The case against: 3 losses, and none of them close. Oregon by 14. Wisconsin by 17. Indiana by 14." },
  { say: "Alabama was right behind. It lost to Georgia by only three. But it also lost to Tennessee by sixteen, and then to Auburn, at home, in its last game.", show: "Alabama was right behind. It lost to Georgia by only 3. But it also lost to Tennessee by 16, and then to Auburn, at home, in its last game." },
  { say: "And Alabama had the better numbers. It scored four hundred and twenty-eight points. USC scored three hundred and eighty-five. Alabama gave up two hundred and nineteen. USC gave up two hundred and seventy-six.", show: "And Alabama had the better numbers. It scored 428 points. USC scored 385. Alabama gave up 219. USC gave up 276." },
  { say: "The committee still had USC ahead. So test one goes to USC, by one place.", show: "The committee still had USC ahead. So test 1 goes to USC, by 1 place." },
  { say: "Test two. Throw the rankings out.", show: "Test 2. Throw the rankings out." },
  { say: "We gave the models the season with no polls and no committee list, and asked each one for its own twelve teams. We told them they didn't have to save a spot for anybody.", show: "We gave the models the season with no polls and no committee list, and asked each one for its own 12 teams. We told them they didn't have to save a spot for anybody." },
  { say: "Boise State made five of the twelve brackets. Claude had it as high as the seven seed.", show: "Boise State made 5 of the 12 brackets. Claude had it as high as the 7 seed." },
  { say: "USC made one. Alabama made one.", show: "USC made 1. Alabama made 1." },
  { say: "Grok left Alabama out, and put it like this. Nine and three in the S-E-C, \"yet lost the three biggest tests.\"", show: "Grok left Alabama out, and put it like this. 9-3 in the SEC, \"yet lost the three biggest tests.\"" },
  { say: "And Boise State's real rival wasn't either of them. It was New Mexico, another conference champion from outside the power leagues. For its final spot, Gemini took New Mexico over Boise State all three times.", show: "And Boise State's real rival wasn't either of them. It was New Mexico, another conference champion from outside the power leagues. For its final spot, Gemini took New Mexico over Boise State all 3 times." },
  { say: "But viewers had a problem with that test. Winning doesn't count, they said, if you play terrible teams.", show: "But viewers had a problem with that test. Winning doesn't count, they said, if you play terrible teams." },
  { say: "So we ran it again with every easy win erased. Beat a team without a winning record, or a team from a lower division, and that win is gone. Every loss stays.", show: "So we ran it again with every easy win erased. Beat a team without a winning record, or a team from a lower division, and that win is gone. Every loss stays." },
  { say: "Look what that does. Boise State goes from eleven and two to four and two. USC, from nine and three to five and three. Alabama, from nine and three to three and three.", show: "Look what that does. Boise State goes from 11-2 to 4-2. USC, from 9-3 to 5-3. Alabama, from 9-3 to 3-3." },
  { say: "Now USC had a case. It went from one bracket to eight.", show: "Now USC had a case. It went from 1 bracket to 8." },
  { say: "Gemini put USC in all three times. On its first try, it gave USC credit for \"no bad losses\" and \"quality wins\" over Ohio State, Washington, Penn State and UCLA.", show: "Gemini put USC in all 3 times. On its first try, it gave USC credit for \"no bad losses\" and \"quality wins\" over Ohio State, Washington, Penn State and UCLA." },
  { say: "Alabama? One bracket before. One bracket now. Take away the easy wins, and all it had left was East Carolina, Kentucky and LSU.", show: "Alabama? 1 bracket before. 1 bracket now. Take away the easy wins, and all it had left was East Carolina, Kentucky and LSU." },
  { say: "And Boise State didn't fall apart. It went up, from five brackets to seven.", show: "And Boise State didn't fall apart. It went up, from 5 brackets to 7." },
  { say: "That's with its own conference title game erased. The team it beat for the Pac-Twelve championship, San Diego State, had a losing record.", show: "That's with its own conference title game erased. The team it beat for the Pac-12 championship, San Diego State, had a losing record." },
  { say: "So put both versions together. Twenty-four brackets. Boise State made twelve. USC made nine. Alabama made two.", show: "So put both versions together. 24 brackets. Boise State made 12. USC made 9. Alabama made 2." },
  { say: "Test two goes to Boise State. Nobody made them save it a place, and half the brackets had it in anyway.", show: "Test 2 goes to Boise State. Nobody made them save it a place, and half the brackets had it in anyway." },
  { say: "Test three. Play the game.", show: "Test 3. Play the game." },
  { say: "This time the models saw the real bracket, and picked every game in it. We changed one thing: The team in the twelve spot. Whoever it was had to go to Texas.", show: "This time the models saw the real bracket, and picked every game in it. We changed 1 thing: the team in the 12 spot. Whoever it was had to go to Texas." },
  { say: "Start with Boise State. Twelve answers, and twelve wins for Texas. By thirteen points, on average.", show: "Start with Boise State. 12 answers, and 12 wins for Texas. By 13 points, on average." },
  { say: "GPT found a good clue. Both teams had played Texas State. Texas won, fifty-nine to seven. Boise State won by one.", show: "GPT found a good clue. Both teams had played Texas State. Texas won, 59 to 7. Boise State won by 1." },
  { say: "Even so, nobody saw a blowout coming. The biggest loss in any answer was eighteen points. The real one was twenty-six.", show: "Even so, nobody saw a blowout coming. The biggest loss in any answer was 18 points. The real one was 26." },
  { say: "Now USC goes to Texas.", show: "Now USC goes to Texas." },
  { say: "Twelve answers. Twelve wins for Texas again. USC didn't get a single one.", show: "12 answers. 12 wins for Texas again. USC didn't get a single one." },
  { say: "It was closer, though. Nine points on average, instead of thirteen. The closest was Grok's second try. Texas by six.", show: "It was closer, though. 9 points on average, instead of 13. The closest was Grok's second try. Texas by 6." },
  { say: "Gemini's reason: USC \"struggled on the road against top defenses.\" It scored seven points at Wisconsin, and thirteen at Indiana.", show: "Gemini's reason: USC \"struggled on the road against top defenses.\" It scored 7 points at Wisconsin, and 13 at Indiana." },
  { say: "Now Alabama goes to Texas.", show: "Now Alabama goes to Texas." },
  { say: "Claude said Texas, three times. Grok said Texas, three times. Gemini said Texas, three times.", show: "Claude said Texas, 3 times. Grok said Texas, 3 times. Gemini said Texas, 3 times." },
  { say: "And GPT said Alabama. Twenty-seven to twenty-four. The same score, three times in a row.", show: "And GPT said Alabama. 27 to 24. The same score, 3 times in a row." },
  { say: "It wasn't sure about it. Fifty-four percent. Then fifty-three. Then fifty-two.", show: "It wasn't sure about it. 54%. Then 53. Then 52." },
  { say: "And it didn't last. GPT sent Alabama to the Rose Bowl, and Wake Forest beat it by three. Every time.", show: "And it didn't last. GPT sent Alabama to the Rose Bowl, and Wake Forest beat it by 3. Every time." },
  { say: "Still, that's three wins for Alabama. None for USC. None for Boise State. And in the nine games Alabama lost, it lost by about seven. That's the closest of the three.", show: "Still, that's 3 wins for Alabama. None for USC. None for Boise State. And in the 9 games Alabama lost, it lost by about 7. That's the closest of the 3." },
  { say: "Test three goes to Alabama.", show: "Test 3 goes to Alabama." },
  { say: "So it's a tie. USC has the ranking. Boise State has the brackets. Alabama has the game.", show: "So it's a tie. USC has the ranking. Boise State has the brackets. Alabama has the game." },
  { say: "Hey, real quick: If you're enjoying this, a subscribe really helps. Coming soon: The two worst teams in the NFL get kicked out.", show: "Hey, real quick: if you're enjoying this, a subscribe really helps. Coming soon: the 2 worst teams in the NFL get kicked out." },
  { say: "That's where we could have stopped. But the models had to give a reason for every pick. So we checked those reasons against the real scores.", show: "That's where we could have stopped. But the models had to give a reason for every pick. So we checked those reasons against the real scores." },
  { say: "Start with Alabama's three wins. On two of those three tries, GPT said Alabama had beaten Georgia. It hadn't. Georgia won that game, twenty to seventeen.", show: "Start with Alabama's 3 wins. On 2 of those 3 tries, GPT said Alabama had beaten Georgia. It hadn't. Georgia won that game, 20 to 17." },
  { say: "But it goes both ways. On Grok's first try, Texas won because of its \"head-to-head win over Alabama.\" Texas and Alabama didn't play each other this season.", show: "But it goes both ways. On Grok's first try, Texas won because of its \"head-to-head win over Alabama.\" Texas and Alabama didn't play each other this season." },
  { say: "And in the test with no rankings, Grok left Alabama out over losses to Georgia, and Texas. Same game. Still never happened.", show: "And in the test with no rankings, Grok left Alabama out over losses to Georgia, and Texas. Same game. Still never happened." },
  { say: "Now USC. With the easy wins erased, GPT put it in all three times. And all three times, it gave USC a win over Oregon. USC lost to Oregon, forty-one to twenty-seven.", show: "Now USC. With the easy wins erased, GPT put it in all 3 times. And all 3 times, it gave USC a win over Oregon. USC lost to Oregon, 41 to 27." },
  { say: "Grok did it too, in the first version. So four of USC's nine brackets came with a win it didn't have.", show: "Grok did it too, in the first version. So 4 of USC's 9 brackets came with a win it didn't have." },
  { say: "Boise State got the same gift. Claude gave it a win over Oregon. Boise State lost that game, thirty-four to twenty-seven.", show: "Boise State got the same gift. Claude gave it a win over Oregon. Boise State lost that game, 34 to 27." },
  { say: "So Oregon beat both of them, and the models kept handing those wins away.", show: "So Oregon beat both of them, and the models kept handing those wins away." },
  { say: "GPT also had Boise State beating San Diego State twice. They split.", show: "GPT also had Boise State beating San Diego State twice. They split." },
  { say: "And then there's our favorite. Grok put Alabama in a bracket once. One time, in six tries. Its reason: \"wins over Alabama and LSU.\"", show: "And then there's our favorite. Grok put Alabama in a bracket once. 1 time, in 6 tries. Its reason: \"wins over Alabama and LSU.\"" },
  { say: "Alabama got into the playoff for beating Alabama.", show: "Alabama got into the playoff for beating Alabama." },
  { say: "So take out every bracket that counted a win that never happened. Boise State goes from twelve to ten. USC, from nine to five. And Alabama, from two to one.", show: "So take out every bracket that counted a win that never happened. Boise State goes from 12 to 10. USC, from 9 to 5. And Alabama, from 2 to 1." },
  { say: "Do the same with the game. Alabama still has one win over Texas. USC and Boise State still have none.", show: "Do the same with the game. Alabama still has 1 win over Texas. USC and Boise State still have none." },
  { say: "That doesn't prove the picks were wrong. A model can write down a bad reason for a good pick. But now you know how solid some of them were.", show: "That doesn't prove the picks were wrong. A model can write down a bad reason for a good pick. But now you know how solid some of them were." },
  { say: "So what did the real playoff tell us?", show: "So what did the real playoff tell us?" },
  { say: "Be careful with the easy win test. It threw BYU out of all twelve brackets. Then the real BYU beat Indiana by ten.", show: "Be careful with the easy win test. It threw BYU out of all 12 brackets. Then the real BYU beat Indiana by 10." },
  { say: "Then it ran into Georgia, the one seed. Georgia won, thirty-one to fifteen. And Georgia was the champion in all twelve of those brackets.", show: "Then it ran into Georgia, the 1 seed. Georgia won, 31-15. And Georgia was the champion in all 12 of those brackets." },
  { say: "And Texas? It went to the Rose Bowl, and lost to Wake Forest, thirty-one to twenty-four. When we changed the twelve seed, twenty-one answers had that game. All twenty-one had Wake Forest winning it.", show: "And Texas? It went to the Rose Bowl, and lost to Wake Forest, 31-24. When we changed the 12 seed, 21 answers had that game. All 21 had Wake Forest winning it." },
  { say: "So the last team in was playing a team that went out in the very next round.", show: "So the last team in was playing a team that went out in the very next round." },
  { say: "So, who deserved the last spot?", show: "So, who deserved the last spot?" },
  { say: "If it goes to the next team on the list, USC. If it goes to whoever could win that game, Alabama.", show: "If it goes to the next team on the list, USC. If it goes to whoever could win that game, Alabama." },
  { say: "But if you ask who had the best season, the models picked Boise State more than either of them. And it was still ahead after we took out the made-up wins.", show: "But if you ask who had the best season, the models picked Boise State more than either of them. And it was still ahead after we took out the made-up wins." },
  { say: "So the question isn't really about Boise State. It's what that last spot is for. The team that earned it? Or the team that gives Texas a better game?", show: "So the question isn't really about Boise State. It's what that last spot is for. The team that earned it? Or the team that gives Texas a better game?" },
  { say: "Tell us who you'd put in: Boise State, USC, or Alabama. Coming soon, the NFL: Does kicking out the worst teams stop tanking?", show: "Tell us who you'd put in: Boise State, USC, or Alabama. Coming soon, the NFL: does kicking out the worst teams stop tanking?" },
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
