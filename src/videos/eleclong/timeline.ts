// The most electrifying college player bracket: all 16, ranked and voted (16:9 long-form) (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen, run electric-1. Sources: claims.md. "Mathew" in `say` is how Mathieu is said.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models ranked sixteen of the most electrifying players in college football history. Then we made them vote, head to head. And the votes didn't match the rankings.", show: "4 AI models ranked 16 of the most electrifying players in college football history. Then we made them vote, head to head. And the votes didn't match the rankings." },
  { say: "Michael Vick was ranked fourth, and didn't get one vote. Travis Hunter was ranked eleventh, and made the final four. And one man never lost a ballot. Seventy-two votes, and he got all seventy-two.", show: "Michael Vick was ranked 4th, and didn't get 1 vote. Travis Hunter was ranked 11th, and made the final four. And one man never lost a ballot. 72 votes, and he got all 72." },
  { say: "We're counting down all sixteen, from last to first. For every one, you'll hear what he did in college, what the models said, and who knocked him out.", show: "We're counting down all 16, from last to first. For every one, you'll hear what he did in college, what the models said, and who knocked him out." },
  { say: "The four models: Claude, GPT, Grok and Gemini. Only college counts. Nothing from the N-F-L.", show: "The 4 models: Claude, GPT, Grok and Gemini. Only college counts. Nothing from the NFL." },
  { say: "First, each one ranked all sixteen players, three times. A player's place here is his average over those twelve lists.", show: "First, each one ranked all 16 players, 3 times. A player's place here is his average over those 12 lists." },
  { say: "Then came the bracket. Four running backs, four quarterbacks, four receivers, and four defenders and return men. Twelve ballots for every matchup, and the most ballots moves on.", show: "Then came the bracket. 4 running backs, 4 quarterbacks, 4 receivers, and 4 defenders and return men. 12 ballots for every matchup, and the most ballots moves on." },
  { say: "Number sixteen. Darren McFadden, Arkansas.", show: "Number 16. Darren McFadden, Arkansas." },
  { say: "He ran for four thousand five hundred ninety yards in three seasons. He threw seven touchdown passes, as a running back. And he finished second for the Heisman, twice.", show: "He ran for 4,590 yards in 3 seasons. He threw 7 touchdown passes, as a running back. And he finished 2nd for the Heisman, twice." },
  { say: "Nine of the twelve lists had him dead last. Nobody had him higher than fourteenth. Claude said he had \"breakaway speed,\" and then brought up his \"five point six-yard average.\"", show: "9 of the 12 lists had him dead last. Nobody had him higher than 14th. Claude said he had \"breakaway speed,\" and then brought up his \"5.6-yard average.\"" },
  { say: "And in the bracket, he drew the number one seed. We'll get to him.", show: "And in the bracket, he drew the number 1 seed. We'll get to him." },
  { say: "Number fifteen. DeVonta Smith, Alabama.", show: "Number 15. DeVonta Smith, Alabama." },
  { say: "In twenty twenty he caught one hundred seventeen passes, for one thousand eight hundred fifty-six yards and twenty-three touchdowns, and he won the Heisman. In the national championship game, he had twelve catches, two hundred fifteen yards and three touchdowns.", show: "In 2020 he caught 117 passes, for 1,856 yards and 23 touchdowns, and he won the Heisman. In the national championship game, he had 12 catches, 215 yards and 3 touchdowns." },
  { say: "So why fifteenth? Look at the words they used. Claude said \"smooth, precise.\" Gemini said \"silky.\" That's a compliment. It just isn't electrifying.", show: "So why 15th? Look at the words they used. Claude said \"smooth, precise.\" Gemini said \"silky.\" That's a compliment. It just isn't electrifying." },
  { say: "He lost his first matchup, ten ballots to two.", show: "He lost his first matchup, 10 ballots to 2." },
  { say: "Number fourteen. L-S-U's Honey Badger, Tyrann Mathew.", show: "Number 14. LSU's Honey Badger, Tyrann Mathieu." },
  { say: "In twenty eleven he forced six fumbles. He took two fumbles back for touchdowns, and two punts back for touchdowns. And he finished fifth for the Heisman, as a cornerback.", show: "In 2011 he forced 6 fumbles. He took 2 fumbles back for touchdowns, and 2 punts back for touchdowns. And he finished 5th for the Heisman, as a cornerback." },
  { say: "Gemini said his season \"was pure chaos.\" It voted for him three times out of three. And he still lost, seven to five, in the closest vote of the first round.", show: "Gemini said his season \"was pure chaos.\" It voted for him 3 times out of 3. And he still lost, 7 to 5, in the closest vote of the first round." },
  { say: "Number thirteen. Deion Sanders, Florida State.", show: "Number 13. Deion Sanders, Florida State." },
  { say: "Fourteen interceptions, and three of them went back for touchdowns. One hundred twenty-six punt returns, and three more touchdowns. In nineteen eighty-eight he averaged fifteen point two yards every time he caught a punt.", show: "14 interceptions, and 3 of them went back for touchdowns. 126 punt returns, and 3 more touchdowns. In 1988 he averaged 15.2 yards every time he caught a punt." },
  { say: "Grok had him eighth on its first list. On its second list, it had him last. Same question, same facts.", show: "Grok had him 8th on its first list. On its second list, it had him last. Same question, same facts." },
  { say: "His matchup was cruel. He had to face a player he coached. We'll get there in a minute.", show: "His matchup was cruel. He had to face a player he coached. We'll get there in a minute." },
  { say: "Number twelve. Rocket Ismail, Notre Dame.", show: "Number 12. Rocket Ismail, Notre Dame." },
  { say: "He averaged twenty-two yards a catch for his career. He took five kickoffs back for touchdowns. And twice, he did it two times in the same game.", show: "He averaged 22 yards a catch for his career. He took 5 kickoffs back for touchdowns. And twice, he did it 2 times in the same game." },
  { say: "In nineteen ninety, he finished second for the Heisman. GPT had him seventh, on two of its three lists.", show: "In 1990, he finished 2nd for the Heisman. GPT had him 7th, on 2 of its 3 lists." },
  { say: "On one ballot, GPT gave him seven return touchdowns, and four games with two of them. The real numbers are six, and two. He didn't need the help.", show: "On one ballot, GPT gave him 7 return touchdowns, and 4 games with 2 of them. The real numbers are 6, and 2. He didn't need the help." },
  { say: "He lost to a receiver from West Virginia, ten to two.", show: "He lost to a receiver from West Virginia, 10 to 2." },
  { say: "Number eleven. Travis Hunter, Colorado. And here, the models flat out disagree.", show: "Number 11. Travis Hunter, Colorado. And here, the models flat out disagree." },
  { say: "In twenty twenty-four he caught ninety-six passes, for one thousand two hundred fifty-eight yards and fifteen touchdowns. On defense, he had four interceptions and broke up eleven passes. And he won the Heisman.", show: "In 2024 he caught 96 passes, for 1,258 yards and 15 touchdowns. On defense, he had 4 interceptions and broke up 11 passes. And he won the Heisman." },
  { say: "Grok had him number one, on two of its three lists. GPT had him sixteenth, fifteenth and thirteenth.", show: "Grok had him number 1, on 2 of its 3 lists. GPT had him 16th, 15th and 13th." },
  { say: "Then came the bracket. First, he got Deion Sanders, his own head coach. Hunter won, ten ballots to two.", show: "Then came the bracket. First, he got Deion Sanders, his own head coach. Hunter won, 10 ballots to 2." },
  { say: "Then he got Devin Hester, and he won that one too, eight to four. So the number eleven seed is in the final four.", show: "Then he got Devin Hester, and he won that one too, 8 to 4. So the number 11 seed is in the final four." },
  { say: "Number ten. Tavon Austin, West Virginia.", show: "Number 10. Tavon Austin, West Virginia." },
  { say: "You know the game. In twenty twelve, against Oklahoma, he ran for three hundred forty-four yards. He was a wide receiver. With the catches and the kick returns, he had five hundred seventy-two yards that day.", show: "You know the game. In 2012, against Oklahoma, he ran for 344 yards. He was a wide receiver. With the catches and the kick returns, he had 572 yards that day." },
  { say: "And he did it for four years. Seven thousand two hundred eighty-six all-purpose yards, and forty touchdowns.", show: "And he did it for 4 years. 7,286 all-purpose yards, and 40 touchdowns." },
  { say: "He beat the Rocket. Then he ran into the next man on this list, and lost, eight to four. Gemini was the only one that leaned his way.", show: "He beat the Rocket. Then he ran into the next man on this list, and lost, 8 to 4. Gemini was the only one that leaned his way." },
  { say: "Number nine. Randy Moss, Marshall.", show: "Number 9. Randy Moss, Marshall." },
  { say: "Twenty-eight games. A touchdown in every single one of them. Twenty-eight touchdown catches in nineteen ninety-six, and twenty-five more in the nineteen ninety-seven regular season.", show: "28 games. A touchdown in every single one of them. 28 touchdown catches in 1996, and 25 more in the 1997 regular season." },
  { say: "The first of those years was one level below the top division. The second one wasn't. And on Marshall's first play of the bowl game that year, he caught an eighty-yard touchdown.", show: "The first of those years was one level below the top division. The second one wasn't. And on Marshall's first play of the bowl game that year, he caught an 80-yard touchdown." },
  { say: "No list had him in the top four. No list had him lower than eleventh. But head to head, he beat a Heisman winner, and he beat Tavon Austin. He's in the final four.", show: "No list had him in the top 4. No list had him lower than 11th. But head to head, he beat a Heisman winner, and he beat Tavon Austin. He's in the final four." },
  { say: "That's eight down, and eight to go. And from here on, every one of them made somebody's top four.", show: "That's 8 down, and 8 to go. And from here on, every one of them made somebody's top 4." },
  { say: "Number eight. Devin Hester, Miami.", show: "Number 8. Devin Hester, Miami." },
  { say: "In two thousand four he took back three punts and a kickoff for touchdowns. He finished college with six. He also scored on a run, on a catch, and on a blocked field goal.", show: "In 2004 he took back 3 punts and a kickoff for touchdowns. He finished college with 6. He also scored on a run, on a catch, and on a blocked field goal." },
  { say: "Claude had him third, third and fourth. Gemini had him thirteenth, thirteenth and fourteenth. That's the same player.", show: "Claude had him 3rd, 3rd and 4th. Gemini had him 13th, 13th and 14th. That's the same player." },
  { say: "He got past the Honey Badger, seven to five. Then he lost to Travis Hunter. And here's the odd part. Claude had Hester six spots or more above Hunter on every list. And it still gave Hunter two of its three ballots.", show: "He got past the Honey Badger, 7 to 5. Then he lost to Travis Hunter. And here's the odd part. Claude had Hester 6 spots or more above Hunter on every list. And it still gave Hunter 2 of its 3 ballots." },
  { say: "Number seven. Bo Jackson, Auburn.", show: "Number 7. Bo Jackson, Auburn." },
  { say: "Four thousand three hundred three rushing yards. Six point six yards a carry. Forty-three rushing touchdowns. And in nineteen eighty-five, the Heisman.", show: "4,303 rushing yards. 6.6 yards a carry. 43 rushing touchdowns. And in 1985, the Heisman." },
  { say: "Grok had him in the top four, all three times. GPT never had him higher than eleventh.", show: "Grok had him in the top 4, all 3 times. GPT never had him higher than 11th." },
  { say: "GPT said \"few runners matched his combination of power and breakaway speed.\" That was the list that had him eleventh.", show: "GPT said \"few runners matched his combination of power and breakaway speed.\" That was the list that had him 11th." },
  { say: "In the bracket, he got exactly one ballot. It came from Grok.", show: "In the bracket, he got exactly 1 ballot. It came from Grok." },
  { say: "Number six. Vince Young, Texas.", show: "Number 6. Vince Young, Texas." },
  { say: "In two thousand five he threw for three thousand thirty-six yards and ran for one thousand fifty. And then came the national championship game against U-S-C.", show: "In 2005 he threw for 3,036 yards and ran for 1,050. And then came the national championship game against USC." },
  { say: "Four hundred sixty-seven yards. Three rushing touchdowns. The last one was on fourth down, with nineteen seconds left. Texas won, forty-one to thirty-eight.", show: "467 yards. 3 rushing touchdowns. The last one was on 4th down, with 19 seconds left. Texas won, 41 to 38." },
  { say: "Gemini called that \"the greatest single-game performance ever.\" And then it voted for the other guy.", show: "Gemini called that \"the greatest single-game performance ever.\" And then it voted for the other guy." },
  { say: "Claude was the only one that stuck with him, three out of three. He lost, eight to four.", show: "Claude was the only one that stuck with him, 3 out of 3. He lost, 8 to 4." },
  { say: "Number five. Johnny Manziel, Texas A and M.", show: "Number 5. Johnny Manziel, Texas A&M." },
  { say: "In twenty twelve he threw for three thousand seven hundred six yards, and ran for one thousand four hundred ten more. He scored twenty-one rushing touchdowns. He went to Alabama, and beat the number one team in the country. And he was the first freshman to win the Heisman.", show: "In 2012 he threw for 3,706 yards, and ran for 1,410 more. He scored 21 rushing touchdowns. He went to Alabama, and beat the number 1 team in the country. And he was the first freshman to win the Heisman." },
  { say: "Nobody ranked him first. Nobody ranked him second, or third. His best spot on any list was fourth.", show: "Nobody ranked him first. Nobody ranked him 2nd, or 3rd. His best spot on any list was 4th." },
  { say: "But he was the one who kept winning when they had to choose. He beat the man at number four. He beat the man at number three. And he beat Randy Moss, seven to five, to get to the final.", show: "But he was the one who kept winning when they had to choose. He beat the man at number 4. He beat the man at number 3. And he beat Randy Moss, 7 to 5, to get to the final." },
  { say: "GPT may have the reason. It said he \"made nearly every Texas A and M snap feel unpredictable.\"", show: "GPT may have the reason. It said he \"made nearly every Texas A&M snap feel unpredictable.\"" },
  { say: "Number four. Michael Vick, Virginia Tech.", show: "Number 4. Michael Vick, Virginia Tech." },
  { say: "In nineteen ninety-nine, as a freshman, he led the whole country with a one hundred eighty point four passer rating. He finished third for the Heisman. Gemini had him third on every list.", show: "In 1999, as a freshman, he led the whole country with a 180.4 passer rating. He finished 3rd for the Heisman. Gemini had him 3rd on every list." },
  { say: "Grok had him third once, and fifteenth once.", show: "Grok had him 3rd once, and 15th once." },
  { say: "And then he met Manziel. Twelve ballots, and Vick got none of them. Not one, from anybody.", show: "And then he met Manziel. 12 ballots, and Vick got none of them. Not 1, from anybody." },
  { say: "So the player they ranked fourth couldn't get a vote against the player they ranked fifth. A ranking asks where you belong. A matchup asks who you'd rather watch.", show: "So the player they ranked 4th couldn't get a vote against the player they ranked 5th. A ranking asks where you belong. A matchup asks who you'd rather watch." },
  { say: "Number three. Lamar Jackson, Louisville.", show: "Number 3. Lamar Jackson, Louisville." },
  { say: "In twenty sixteen he threw thirty touchdown passes, and ran for twenty-one more. He won the Heisman. Over three seasons, he ran for four thousand one hundred thirty-two yards and fifty touchdowns. As a quarterback.", show: "In 2016 he threw 30 touchdown passes, and ran for 21 more. He won the Heisman. Over 3 seasons, he ran for 4,132 yards and 50 touchdowns. As a quarterback." },
  { say: "He was in the top eight on all twelve lists. Gemini called him \"a weekly human highlight reel.\"", show: "He was in the top 8 on all 12 lists. Gemini called him \"a weekly human highlight reel.\"" },
  { say: "He beat Vince Young. Then he lost to Manziel, eight to four. GPT was the only one that gave him more than one ballot.", show: "He beat Vince Young. Then he lost to Manziel, 8 to 4. GPT was the only one that gave him more than 1 ballot." },
  { say: "Number two. Reggie Bush, U-S-C.", show: "Number 2. Reggie Bush, USC." },
  { say: "In two thousand five he averaged eight point seven yards a carry. He ran for one thousand seven hundred forty yards. He caught thirty-seven passes, and he took a punt back for a touchdown. Two thousand eight hundred ninety all-purpose yards, and the Heisman.", show: "In 2005 he averaged 8.7 yards a carry. He ran for 1,740 yards. He caught 37 passes, and he took a punt back for a touchdown. 2,890 all-purpose yards, and the Heisman." },
  { say: "Against Fresno State, he had five hundred thirteen yards in one game.", show: "Against Fresno State, he had 513 yards in one game." },
  { say: "GPT had him number one, on two of its three lists. He beat Bo Jackson, eleven to one.", show: "GPT had him number 1, on 2 of its 3 lists. He beat Bo Jackson, 11 to 1." },
  { say: "And then he lost, twelve to nothing. GPT ranked him first, looked at the other name, and voted against him three times.", show: "And then he lost, 12 to nothing. GPT ranked him first, looked at the other name, and voted against him 3 times." },
  { say: "Which leaves number one. Barry Sanders, Oklahoma State.", show: "Which leaves number 1. Barry Sanders, Oklahoma State." },
  { say: "He was a backup for two years, behind Thurman Thomas. Then he got one season.", show: "He was a backup for 2 years, behind Thurman Thomas. Then he got one season." },
  { say: "Nineteen eighty-eight. Eleven games. Two thousand six hundred twenty-eight rushing yards. Thirty-seven rushing touchdowns, plus a kickoff and a punt that he took all the way back. That's thirty-nine.", show: "1988. 11 games. 2,628 rushing yards. 37 rushing touchdowns, plus a kickoff and a punt that he took all the way back. That's 39." },
  { say: "Eight of the twelve lists had him first. And in the bracket, he beat McFadden, Bush, Hunter and Manziel. All four of them, twelve to nothing.", show: "8 of the 12 lists had him first. And in the bracket, he beat McFadden, Bush, Hunter and Manziel. All 4 of them, 12 to nothing." },
  { say: "So we tried to break it. We ran the final four again, and hid the names, the schools and the years. The models only saw the numbers.", show: "So we tried to break it. We ran the final four again, and hid the names, the schools and the years. The models only saw the numbers." },
  { say: "He won all twenty-four of those ballots, too. Most of the time, they guessed who he was. Five times they had no idea, and they picked him anyway.", show: "He won all 24 of those ballots, too. Most of the time, they guessed who he was. 5 times they had no idea, and they picked him anyway." },
  { say: "The other matchup did move. With the names, Manziel beat Moss, seven to five. Without them, it was nine to three. Claude switched all three of its ballots.", show: "The other matchup did move. With the names, Manziel beat Moss, 7 to 5. Without them, it was 9 to 3. Claude switched all 3 of its ballots." },
  { say: "So here's what we learned. If you want a list, it goes Barry, Bush, Lamar, Vick. If you want a bracket, it's Barry, Manziel, Moss and Hunter.", show: "So here's what we learned. If you want a list, it goes Barry, Bush, Lamar, Vick. If you want a bracket, it's Barry, Manziel, Moss and Hunter." },
  { say: "Three matchups went to the lower seed. Manziel won two of them, and Hunter won the other.", show: "3 matchups went to the lower seed. Manziel won 2 of them, and Hunter won the other." },
  { say: "And one thing never changed. Any way we asked it, it was Barry Sanders.", show: "And one thing never changed. Any way we asked it, it was Barry Sanders." },
  { say: "Now it's your turn. Who's too low? And who should have been here, and wasn't?", show: "Now it's your turn. Who's too low? And who should have been here, and wasn't?" },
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
