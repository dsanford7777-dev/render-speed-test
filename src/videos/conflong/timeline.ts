// "Which conference is the toughest?" (AIRunsEverything long-form, 16:9): the 12 saved rankings (runs conf-toughest-1 and
// conf-toughest-1b), checked against the season's scores, the conference-swap answers (conf-swap-1, conf-swap-1c) and the real bowls.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. No new run. Every line's source: claims.md next to this file.
// SEGMENTS come from experiments/cfp/conflong_script.py (--write). scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Which conference is the toughest in college football? We asked four A.I. models, twelve times. All twelve times, they said the S-E-C.", show: "Which conference is the toughest in college football? We asked 4 AI models, 12 times. All 12 times, they said the SEC." },
  { say: "But the hardest schedule in the country? That went to a team that finished three and nine. And it isn't in the S-E-C. It's Purdue.", show: "But the hardest schedule in the country? That went to a team that finished 3-9. And it isn't in the SEC. It's Purdue." },
  { say: "So we made the models argue against their own pick. Then the bowl games came, and the S-E-C had to prove it.", show: "So we made the models argue against their own pick. Then the bowl games came, and the SEC had to prove it." },
  { say: "The four models: Claude, GPT, Grok and Gemini. Each one read all nine hundred and one games of this season, through the conference title games. So until we get to the bowls, every record is from before them.", show: "The 4 models: Claude, GPT, Grok and Gemini. Each one read all 901 games of this season, through the conference title games. So until we get to the bowls, every record is from before them." },
  { say: "No polls. No rankings. Nothing about who made the playoff. Just the scores.", show: "No polls. No rankings. Nothing about who made the playoff. Just the scores." },
  { say: "The job was to rank all ten conferences, from toughest to least tough. And each model had to decide for itself what tough means.", show: "The job was to rank all 10 conferences, from toughest to least tough. And each model had to decide for itself what tough means." },
  { say: "Each one answered three times. So that's twelve rankings.", show: "Each one answered 3 times. So that's 12 rankings." },
  { say: "The S-E-C was first, twelve times out of twelve. And the A-C-C was fourth, twelve times out of twelve. The fight is over everything else.", show: "The SEC was 1st, 12 times out of 12. And the ACC was 4th, 12 times out of 12. The fight is over everything else." },
  { say: "Start with the number every single answer used. Against F-B-S teams from outside the conference, the S-E-C went thirty-one and three.", show: "Start with the number every single answer used. Against FBS teams from outside the conference, the SEC went 31-3." },
  { say: "Nobody else was close. The Big Twelve went twenty-four and eight. The Big Ten, thirty-one and eleven. The A-C-C, twenty and nineteen.", show: "Nobody else was close. The Big 12 went 24-8. The Big Ten, 31-11. The ACC, 20-19." },
  { say: "The S-E-C played teams from all nine of the other conferences. It had a winning record against every one of them.", show: "The SEC played teams from all 9 of the other conferences. It had a winning record against every one of them." },
  { say: "We counted it one more way. Take the four power conferences, and only the games they played against each other.", show: "We counted it one more way. Take the 4 power conferences, and only the games they played against each other." },
  { say: "The A-C-C went seven and twelve. The Big Ten, four and seven. The Big Twelve, five and seven. And the S-E-C went thirteen and three.", show: "The ACC went 7-12. The Big Ten, 4-7. The Big 12, 5-7. And the SEC went 13-3." },
  { say: "Only one of the four had a winning record. So the case for the S-E-C is real.", show: "Only one of the 4 had a winning record. So the case for the SEC is real." },
  { say: "But we also asked every model for the best argument against its own pick. And that's where it gets good.", show: "But we also asked every model for the best argument against its own pick. And that's where it gets good." },
  { say: "GPT's first answer just wouldn't do it. We asked for the case against the S-E-C, and it gave us the S-E-C's record again.", show: "GPT's first answer just wouldn't do it. We asked for the case against the SEC, and it gave us the SEC's record again." },
  { say: "The others found real holes. In eight of the twelve answers, the hole had the same name. Utah.", show: "The others found real holes. In 8 of the 12 answers, the hole had the same name. Utah." },
  { say: "Utah was thirteen and oh. The only unbeaten team in the country. And it played one S-E-C team all season. Arkansas. Utah won, forty-three to ten.", show: "Utah was 13-0. The only unbeaten team in the country. And it played one SEC team all season. Arkansas. Utah won, 43 to 10." },
  { say: "The S-E-C only lost three games like that all season. This was the worst one.", show: "The SEC only lost 3 games like that all season. This was the worst one." },
  { say: "Hole number two. The S-E-C's full record was forty-five and three. But Gemini pointed out that fourteen of those wins were against F-C-S teams, from the division below.", show: "Hole number 2. The SEC's full record was 45-3. But Gemini pointed out that 14 of those wins were against FCS teams, from the division below." },
  { say: "That's true. It's also true of everybody. The four power conferences played fifty-nine of those games, and won all fifty-nine.", show: "That's true. It's also true of everybody. The 4 power conferences played 59 of those games, and won all 59." },
  { say: "Hole number three, we found ourselves. Go back to those thirteen wins over power conference teams. Five of them were by four points or less.", show: "Hole number 3, we found ourselves. Go back to those 13 wins over power conference teams. 5 of them were by 4 points or less." },
  { say: "Texas beat Ohio State by one. Auburn beat Baylor by one. Kentucky beat Louisville by three, and so did Ole Miss. Vanderbilt beat N-C State by four.", show: "Texas beat Ohio State by 1. Auburn beat Baylor by 1. Kentucky beat Louisville by 3, and so did Ole Miss. Vanderbilt beat NC State by 4." },
  { say: "Flip those five games, and thirteen and three turns into eight and eight. To be fair, the S-E-C lost a close one too. But that's how thin it was.", show: "Flip those 5 games, and 13-3 turns into 8-8. To be fair, the SEC lost a close one too. But that's how thin it was." },
  { say: "And hole number four. The bottom of the league. Arkansas, Texas A and M and Vanderbilt all went four and eight. Claude used that against the S-E-C in its first answer.", show: "And hole number 4. The bottom of the league. Arkansas, Texas A&M and Vanderbilt all went 4-8. Claude used that against the SEC in its first answer." },
  { say: "So we looked it up. Four S-E-C teams had losing records. Against F-B-S teams from outside the S-E-C, those four went seven and one.", show: "So we looked it up. 4 SEC teams had losing records. Against FBS teams from outside the SEC, those 4 went 7-1." },
  { say: "The Big Ten had four losing teams too. Theirs went three and six.", show: "The Big Ten had 4 losing teams too. Theirs went 3-6." },
  { say: "Texas A and M was four and eight, and it beat Arizona State by twenty-eight. So the bottom of the S-E-C isn't the problem.", show: "Texas A&M was 4-8, and it beat Arizona State by 28. So the bottom of the SEC isn't the problem." },
  { say: "Now the real argument. Who's number two?", show: "Now the real argument. Who's number 2?" },
  { say: "Eight answers said the Big Twelve. Four said the Big Ten.", show: "8 answers said the Big 12. 4 said the Big Ten." },
  { say: "The case for the Big Twelve is the top. Utah, thirteen and oh. Texas Tech, eleven and two. BYU, ten and two. Together, that's thirty-four and four. The S-E-C's best three, Georgia, Tennessee and Texas, were thirty-two and six.", show: "The case for the Big 12 is the top. Utah, 13-0. Texas Tech, 11-2. BYU, 10-2. Together, that's 34-4. The SEC's best 3, Georgia, Tennessee and Texas, were 32-6." },
  { say: "The case for the Big Ten is everybody else. Fourteen of its eighteen teams won at least half their games.", show: "The case for the Big Ten is everybody else. 14 of its 18 teams won at least half their games." },
  { say: "And when they played each other, the Big Ten won two out of three. Iowa beat Iowa State. Northwestern beat Colorado by thirty-four. The Big Twelve's only win was Oklahoma State, over Oregon.", show: "And when they played each other, the Big Ten won 2 out of 3. Iowa beat Iowa State. Northwestern beat Colorado by 34. The Big 12's only win was Oklahoma State, over Oregon." },
  { say: "So why not the Big Ten? Part of it is that the record had some help. Eleven of its thirty-one wins came against the Mac.", show: "So why not the Big Ten? Part of it is that the record had some help. 11 of its 31 wins came against the MAC." },
  { say: "Ohio State beat Kent State, fifty-nine to three. But Michigan needed everything it had to beat Western Michigan, thirteen to twelve. And Rutgers lost to U-Mass.", show: "Ohio State beat Kent State, 59 to 3. But Michigan needed everything it had to beat Western Michigan, 13 to 12. And Rutgers lost to UMass." },
  { say: "Claude had a word for it. It said going eleven and one against the Mac \"pads it.\"", show: "Claude had a word for it. It said going 11-1 against the MAC \"pads it.\"" },
  { say: "So take the Mac out. The Big Ten drops from thirty-one and eleven to twenty and ten. The Big Twelve, without the Mac, is twenty-two and eight.", show: "So take the MAC out. The Big Ten drops from 31-11 to 20-10. The Big 12, without the MAC, is 22-8." },
  { say: "If you're an A-C-C fan, this next part is for you. The A-C-C played the Big Ten five times this season. It won four of them.", show: "If you're an ACC fan, this next part is for you. The ACC played the Big Ten 5 times this season. It won 4 of them." },
  { say: "And all twelve answers still put the A-C-C behind the Big Ten.", show: "And all 12 answers still put the ACC behind the Big Ten." },
  { say: "There are two reasons. First, the A-C-C went one and eight against the S-E-C.", show: "There are 2 reasons. First, the ACC went 1-8 against the SEC." },
  { say: "And second, look at who it beat. Rutgers, three and nine. Purdue, three and nine. Maryland, four and eight. Illinois, six and six. That's not the part of the Big Ten anybody's afraid of.", show: "And second, look at who it beat. Rutgers, 3-9. Purdue, 3-9. Maryland, 4-8. Illinois, 6-6. That's not the part of the Big Ten anybody's afraid of." },
  { say: "But maybe number one is the wrong question. Tough can mean three different things. So we asked about all three.", show: "But maybe number 1 is the wrong question. Tough can mean 3 different things. So we asked about all 3." },
  { say: "First. Whose best teams are the best? The S-E-C almost lost this one. Seven answers said the S-E-C. Five said the Big Twelve. Gemini said the Big Twelve every time.", show: "First. Whose best teams are the best? The SEC almost lost this one. 7 answers said the SEC. 5 said the Big 12. Gemini said the Big 12 every time." },
  { say: "Second. Which conference is hardest from top to bottom? This time the S-E-C did lose. The Big Ten got six votes. The Big Twelve got three. And the S-E-C got three.", show: "Second. Which conference is hardest from top to bottom? This time the SEC did lose. The Big Ten got 6 votes. The Big 12 got 3. And the SEC got 3." },
  { say: "Think about that. Half of the answers said the Big Ten was the deepest conference in the country. The same Big Ten whose losing teams went three and six. And not one answer made it number one. Hey, real quick. If you're enjoying this, a subscribe really helps. Our next long one takes sixteen of the greatest coaches ever, and asks if it was the coach or the school.", show: "Think about that. Half of the answers said the Big Ten was the deepest conference in the country. The same Big Ten whose losing teams went 3-6. And not one answer made it number 1. Hey, real quick. If you're enjoying this, a subscribe really helps. Our next long one takes 16 of the greatest coaches ever, and asks if it was the coach or the school." },
  { say: "And third. Which team played the hardest schedule in the country? Half of the answers said Texas.", show: "And third. Which team played the hardest schedule in the country? Half of the answers said Texas." },
  { say: "That's a good pick. Texas played ten teams with winning records. Nobody in the country played more.", show: "That's a good pick. Texas played 10 teams with winning records. Nobody in the country played more." },
  { say: "But Gemini picked a team that went three and nine. It picked it all three times. Purdue.", show: "But Gemini picked a team that went 3-9. It picked it all 3 times. Purdue." },
  { say: "Look at this schedule. Wake Forest, twelve and one. Notre Dame, eleven and one. Indiana, eleven and two. Iowa, ten and two. U-C-L-A, ten and three. No other team had to play five teams with ten wins.", show: "Look at this schedule. Wake Forest, 12-1. Notre Dame, 11-1. Indiana, 11-2. Iowa, 10-2. UCLA, 10-3. No other team had to play 5 teams with 10 wins." },
  { say: "So we checked all one hundred and thirty-eight teams. Add up the records of every F-B-S team on the schedule, and Purdue's opponents won sixty-nine percent of their games. That's the most in the country. Texas was seventh.", show: "So we checked all 138 teams. Add up the records of every FBS team on the schedule, and Purdue's opponents won 69% of their games. That's the most in the country. Texas was 7th." },
  { say: "Some of those records come from the team's own games. Leave those out, and Purdue is still number one. Texas moves up to third.", show: "Some of those records come from the team's own games. Leave those out, and Purdue is still number 1. Texas moves up to 3rd." },
  { say: "And Purdue took Wake Forest to double overtime. It lost by two.", show: "And Purdue took Wake Forest to double overtime. It lost by 2." },
  { say: "There's one more way to test a conference. Don't rank it. Make somebody else play in it.", show: "There's one more way to test a conference. Don't rank it. Make somebody else play in it." },
  { say: "So in a second experiment, the same four models traded some teams. Utah, Indiana and Boise State each got an S-E-C team's schedule. Georgia went to the Big Twelve, Texas to the Big Ten, and Alabama to the Pac-Twelve.", show: "So in a second experiment, the same 4 models traded some teams. Utah, Indiana and Boise State each got an SEC team's schedule. Georgia went to the Big 12, Texas to the Big Ten, and Alabama to the Pac-12." },
  { say: "We got ten usable answers. For real, the three new teams went a combined thirty-two and four in the regular season. In the S-E-C, the models had them at twenty-seven and nine, on average.", show: "We got 10 usable answers. For real, the 3 new teams went a combined 32-4 in the regular season. In the SEC, the models had them at 27-9, on average." },
  { say: "The three S-E-C teams went the other way. From thirty and six, to thirty-four and two.", show: "The 3 SEC teams went the other way. From 30-6, to 34-2." },
  { say: "And look at the titles. The teams that left the S-E-C won their new conference twenty-nine times out of thirty. The teams that joined won the S-E-C five times out of thirty. All five were Utah.", show: "And look at the titles. The teams that left the SEC won their new conference 29 times out of 30. The teams that joined won the SEC 5 times out of 30. All 5 were Utah." },
  { say: "Those games never happened, so call it a guess. But it points the same way. In that guess, the S-E-C was the hardest place to win.", show: "Those games never happened, so call it a guess. But it points the same way. In that guess, the SEC was the hardest place to win." },
  { say: "Now, the smaller conferences have this argument too. Who's the best of the rest?", show: "Now, the smaller conferences have this argument too. Who's the best of the rest?" },
  { say: "Nine answers said the Mountain West. GPT said the Pac-Twelve, all three times.", show: "9 answers said the Mountain West. GPT said the Pac-12, all 3 times." },
  { say: "And GPT had something there. Those two conferences played each other three times. The Pac-Twelve won all three.", show: "And GPT had something there. Those 2 conferences played each other 3 times. The Pac-12 won all 3." },
  { say: "But against the power conferences, the Pac-Twelve went oh and twelve. The Mountain West got one win. U-N-L-V beat California.", show: "But against the power conferences, the Pac-12 went 0-12. The Mountain West got one win. UNLV beat California." },
  { say: "And last place? Ten answers said the Mac. Two said Conference USA.", show: "And last place? 10 answers said the MAC. 2 said Conference USA." },
  { say: "So that's what the models said. Then the real bowl games came, and none of the models had seen them.", show: "So that's what the models said. Then the real bowl games came, and none of the models had seen them." },
  { say: "Start at the bottom. Conference USA played five bowl games. It lost all five. The Mac went one and five.", show: "Start at the bottom. Conference USA played 5 bowl games. It lost all 5. The MAC went 1-5." },
  { say: "Best of the rest? The Mountain West went five and oh. The Pac-Twelve went two and three. And when U-N-L-V played San Diego State, the Mountain West won, forty-seven to twenty-five.", show: "Best of the rest? The Mountain West went 5-0. The Pac-12 went 2-3. And when UNLV played San Diego State, the Mountain West won, 47 to 25." },
  { say: "Now the A-C-C. It owned the Big Ten in the regular season. In the bowls, they met three times, and the Big Ten won three.", show: "Now the ACC. It owned the Big Ten in the regular season. In the bowls, they met 3 times, and the Big Ten won 3." },
  { say: "Who's number two? The Big Ten and the Big Twelve met four times, counting the playoff. The Big Ten won two, and the Big Twelve won two.", show: "Who's number 2? The Big Ten and the Big 12 met 4 times, counting the playoff. The Big Ten won 2, and the Big 12 won 2." },
  { say: "And the S-E-C? It played the Big Ten five times. Those are the games it hardly had all season. It won three of the five.", show: "And the SEC? It played the Big Ten 5 times. Those are the games it hardly had all season. It won 3 of the 5." },
  { say: "The one that hurt was in the playoff. Tennessee, at home, against Iowa. Iowa won by one.", show: "The one that hurt was in the playoff. Tennessee, at home, against Iowa. Iowa won by 1." },
  { say: "Through the playoff quarterfinals, the S-E-C is ten and three. The Big Ten is seven and six. The Big Twelve, four and eight. The A-C-C, five and seven.", show: "Through the playoff quarterfinals, the SEC is 10-3. The Big Ten is 7-6. The Big 12, 4-8. The ACC, 5-7." },
  { say: "Put that together with the season, power conferences only, and the S-E-C goes from thirteen and three to twenty-one and six.", show: "Put that together with the season, power conferences only, and the SEC goes from 13-3 to 21-6." },
  { say: "So, which conference is the toughest?", show: "So, which conference is the toughest?" },
  { say: "If you mean the best record against everybody else, it's the S-E-C. Twelve answers out of twelve, and the scores back it up.", show: "If you mean the best record against everybody else, it's the SEC. 12 answers out of 12, and the scores back it up." },
  { say: "If you mean the best three teams, the Big Twelve has a real case. If you mean week after week, with no easy games, half of these answers said the Big Ten.", show: "If you mean the best 3 teams, the Big 12 has a real case. If you mean week after week, with no easy games, half of these answers said the Big Ten." },
  { say: "And if you mean the worst schedule to be handed, don't ask Texas. Ask Purdue.", show: "And if you mean the worst schedule to be handed, don't ask Texas. Ask Purdue." },
  { say: "So tell us what tough means to you. And tell us who's number two. Next, sixteen great coaches. Was it the coach, or the school?", show: "So tell us what tough means to you. And tell us who's number 2. Next, 16 great coaches. Was it the coach, or the school?" },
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
