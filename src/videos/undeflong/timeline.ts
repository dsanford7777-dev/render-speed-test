// Eight undefeated national champions, the losers keep playing (AIRunsEverything long-form, 16:9): run undefeated-1a (the AIs'
// calls, round 1) and undefeated-1b (rounds 2 and 3), and the no-AI baseline (experiments/cfp/undefeated-8/baseline.json).
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. Every line's source: claims.md next to this file.
// Script generator: /mnt/project-files/undefeated/gen/script.py. scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Eight national champions. One hundred and twelve wins. Zero losses. So we made them play each other, and the losers had to keep playing.", show: "8 national champions. 112 wins. 0 losses. So we made them play each other, and the losers had to keep playing." },
  { say: "First, we asked four A.I. models which champion would lose three times. Every single answer was Auburn.", show: "First, we asked 4 AI models which champion would lose 3 times. Every single answer was Auburn." },
  { say: "It wasn't Auburn.", show: "It wasn't Auburn." },
  { say: "Here are the four games. Two thousand one Miami against twenty nineteen LSU. Two thousand five Texas against twenty ten Auburn.", show: "Here are the 4 games. 2001 Miami against 2019 LSU. 2005 Texas against 2010 Auburn." },
  { say: "Twenty eighteen Clemson against twenty twenty Alabama. And twenty thirteen Florida State against twenty twenty-five Indiana.", show: "2018 Clemson against 2020 Alabama. And 2013 Florida State against 2025 Indiana." },
  { say: "Everybody argues about which one is the best. We went the other way. One of these teams has to be the weakest undefeated champion.", show: "Everybody argues about which one is the best. We went the other way. 1 of these teams has to be the weakest undefeated champion." },
  { say: "So if you win, you go home. If you lose, you play another loser. And the team that loses three in a row is the weakest.", show: "So if you win, you go home. If you lose, you play another loser. And the team that loses 3 in a row is the weakest." },
  { say: "The games are played in a football simulation, built from what each team really did that season. The field is neutral, and everybody plays by today's rules.", show: "The games are played in a football simulation, built from what each team really did that season. The field is neutral, and everybody plays by today's rules." },
  { say: "And every team is measured against its own schedule. How many more points did you score than those opponents usually gave up? And how many fewer did you allow than they usually scored?", show: "And every team is measured against its own schedule. How many more points did you score than those opponents usually gave up? And how many fewer did you allow than they usually scored?" },
  { say: "By that math, the best offense here is Texas. Twenty-seven points a game better than normal. And the best defense is Clemson. More than nineteen points better.", show: "By that math, the best offense here is Texas. 27 points a game better than normal. And the best defense is Clemson. More than 19 points better." },
  { say: "Remember that one.", show: "Remember that 1." },
  { say: "Then an A.I. model coaches every team. Claude, GPT, Grok and Gemini get two teams each.", show: "Then an AI model coaches every team. Claude, GPT, Grok and Gemini get 2 teams each." },
  { say: "They call the drives. They set the tempo. They tell the defense what to look for. And they decide every fourth down, and every two-point try.", show: "They call the drives. They set the tempo. They tell the defense what to look for. And they decide every fourth down, and every two-point try." },
  { say: "But before kickoff, each model filled out its picks. And it did that three separate times, so we got twelve answers.", show: "But before kickoff, each model filled out its picks. And it did that 3 separate times, so we got 12 answers." },
  { say: "On the best team of the eight, they couldn't agree. LSU got six votes. Florida State got three. Texas, Miami and Clemson got one each.", show: "On the best team of the 8, they couldn't agree. LSU got 6 votes. Florida State got 3. Texas, Miami and Clemson got 1 each." },
  { say: "On the weakest, there was nothing to argue about. Auburn, twelve out of twelve.", show: "On the weakest, there was nothing to argue about. Auburn, 12 out of 12." },
  { say: "And you can see why. Of all eight teams, Auburn had the lowest number on offense, and the lowest number on defense.", show: "And you can see why. Of all 8 teams, Auburn had the lowest number on offense, and the lowest number on defense." },
  { say: "It lived on close games, too. Auburn won seven of its fourteen by eight points or less. It beat Clemson by three. Kentucky by three. Alabama by one.", show: "It lived on close games, too. Auburn won 7 of its 14 by 8 points or less. It beat Clemson by 3. Kentucky by 3. Alabama by 1." },
  { say: "GPT said Auburn's run \"relied on extraordinary quarterback heroics and several close games.\" That quarterback was Cam Newton.", show: "GPT said Auburn's run \"relied on extraordinary quarterback heroics and several close games.\" That quarterback was Cam Newton." },
  { say: "GPT even laid out the whole path. Auburn loses to Texas, then Miami, then Indiana.", show: "GPT even laid out the whole path. Auburn loses to Texas, then Miami, then Indiana." },
  { say: "So let's start there. Texas and Auburn. And for one game, it went exactly like they said.", show: "So let's start there. Texas and Auburn. And for 1 game, it went exactly like they said." },
  { say: "GPT coached Texas. Texas had the ball eight times. It scored seven touchdowns. The only thing that stopped it was one turnover.", show: "GPT coached Texas. Texas had the ball 8 times. It scored 7 touchdowns. The only thing that stopped it was 1 turnover." },
  { say: "Claude kept Auburn swinging. It went for it on fourth down five times, and made four. It just couldn't get a stop. Texas won, forty-nine to thirty.", show: "Claude kept Auburn swinging. It went for it on fourth down 5 times, and made 4. It just couldn't get a stop. Texas won, 49-30." },
  { say: "That's one loss for Auburn. Two to go.", show: "That's 1 loss for Auburn. 2 to go." },
  { say: "Next, Miami and LSU. Gemini called this Miami team \"arguably the greatest college defense ever.\" Then it had to coach them against Joe Burrow's LSU.", show: "Next, Miami and LSU. Gemini called this Miami team \"arguably the greatest college defense ever.\" Then it had to coach them against Joe Burrow's LSU." },
  { say: "LSU scored on its first three drives. Before Miami had a single point, it was twenty-two to nothing.", show: "LSU scored on its first 3 drives. Before Miami had a single point, it was 22-0." },
  { say: "Then Miami came back. Late in the third quarter, it was twenty-eight to twenty-four.", show: "Then Miami came back. Late in the third quarter, it was 28-24." },
  { say: "And early in the fourth, Miami had fourth and goal, one yard from taking the lead. Gemini went for it.", show: "And early in the fourth, Miami had fourth and goal, 1 yard from taking the lead. Gemini went for it." },
  { say: "LSU stopped it.", show: "LSU stopped it." },
  { say: "So now LSU has the ball on its own one-yard line. And Grok took LSU ninety-nine yards for a touchdown. It went for it on fourth down twice to get there. LSU won, thirty-five to twenty-four.", show: "So now LSU has the ball on its own 1-yard line. And Grok took LSU 99 yards for a touchdown. It went for it on fourth down twice to get there. LSU won, 35-24." },
  { say: "Florida State and Indiana was over early. Grok had Florida State up twenty-nine to nothing in the second quarter. It scored eight touchdowns, and won fifty-seven to thirty.", show: "Florida State and Indiana was over early. Grok had Florida State up 29-0 in the second quarter. It scored 8 touchdowns, and won 57-30." },
  { say: "Which leaves Clemson and Alabama. This was the one game the models couldn't call. Of the twelve answers, six took Clemson, and six took Alabama.", show: "Which leaves Clemson and Alabama. This was the 1 game the models couldn't call. Of the 12 answers, 6 took Clemson, and 6 took Alabama." },
  { say: "Claude's first pick was Clemson. It said Clemson's defense \"is the best in this group.\"", show: "Claude's first pick was Clemson. It said Clemson's defense \"is the best in this group.\"" },
  { say: "And then Claude had to coach Alabama against that defense.", show: "And then Claude had to coach Alabama against that defense." },
  { say: "It scored forty. Alabama was up forty to nine in the fourth quarter, and won forty to fifteen.", show: "It scored 40. Alabama was up 40-9 in the fourth quarter, and won 40-15." },
  { say: "In real life, Clemson beat Alabama by twenty-eight to win its title. That was a different Alabama team, from twenty eighteen. But you wouldn't have guessed this.", show: "In real life, Clemson beat Alabama by 28 to win its title. That was a different Alabama team, from 2018. But you wouldn't have guessed this." },
  { say: "On its first try, GPT picked all four winners. It was the only model that did. It even had Alabama over Clemson. And its job was to coach Clemson.", show: "On its first try, GPT picked all 4 winners. It was the only model that did. It even had Alabama over Clemson. And its job was to coach Clemson." },
  { say: "What nobody saw coming was the scores. On those first tries, no model had any game decided by more than fourteen. The margins were eleven, nineteen, twenty-five and twenty-seven.", show: "What nobody saw coming was the scores. On those first tries, no model had any game decided by more than 14. The margins were 11, 19, 25 and 27." },
  { say: "So LSU, Texas, Florida State and Alabama go home. Miami, Auburn, Indiana and Clemson have to play again.", show: "So LSU, Texas, Florida State and Alabama go home. Miami, Auburn, Indiana and Clemson have to play again." },
  { say: "Round two. Auburn against Miami. If the models are right about Auburn, this is loss number two.", show: "Round 2. Auburn against Miami. If the models are right about Auburn, this is loss number 2." },
  { say: "Claude had a simple plan. Auburn had the ball ten times. Claude called for the run all ten times.", show: "Claude had a simple plan. Auburn had the ball 10 times. Claude called for the run all 10 times." },
  { say: "And Gemini knew it. It told Miami's defense to look for the run on every one of those drives. It guessed right ten times out of ten.", show: "And Gemini knew it. It told Miami's defense to look for the run on every 1 of those drives. It guessed right 10 times out of 10." },
  { say: "It didn't matter. Auburn scored five touchdowns. It went for it on fourth down four times, and made all four.", show: "It didn't matter. Auburn scored 5 touchdowns. It went for it on fourth down 4 times, and made all 4." },
  { say: "Auburn thirty-nine. Miami twenty.", show: "Auburn 39. Miami 20." },
  { say: "The team that all twelve answers called the weakest just beat two thousand one Miami by nineteen. And with that, Auburn goes home. It can't finish last.", show: "The team that all 12 answers called the weakest just beat 2001 Miami by 19. And with that, Auburn goes home. It can't finish last." },
  { say: "Quick thing before the last two games. We put a new football argument in front of these models almost every day. If you want the next one, subscribe.", show: "Quick thing before the last 2 games. We put a new football argument in front of these models almost every day. If you want the next 1, subscribe." },
  { say: "Now, Clemson and Indiana. The best defense in the group, against a team that just gave up fifty-seven.", show: "Now, Clemson and Indiana. The best defense in the group, against a team that just gave up 57." },
  { say: "GPT had Clemson in a hurry. It called the fast tempo on eight of ten drives. In this simulation, that saves clock, but it costs your offense a little every time.", show: "GPT had Clemson in a hurry. It called the fast tempo on 8 of 10 drives. In this simulation, that saves clock, but it costs your offense a little every time." },
  { say: "Gemini did the opposite. Indiana went slow on every single drive.", show: "Gemini did the opposite. Indiana went slow on every single drive." },
  { say: "Clemson was only down four late in the second quarter. But Indiana scored touchdowns on five of its ten drives.", show: "Clemson was only down 4 late in the second quarter. But Indiana scored touchdowns on 5 of its 10 drives." },
  { say: "Then Clemson punted, down by twenty-one. And Indiana ran it back for another touchdown. The final was forty-five to seventeen.", show: "Then Clemson punted, down by 21. And Indiana ran it back for another touchdown. The final was 45-17." },
  { say: "So Indiana goes home. And now there are two teams left. Two thousand one Miami, and twenty eighteen Clemson.", show: "So Indiana goes home. And now there are 2 teams left. 2001 Miami, and 2018 Clemson." },
  { say: "Not one of the twelve answers had either of them finishing last. And one of them is about to.", show: "Not 1 of the 12 answers had either of them finishing last. And 1 of them is about to." },
  { say: "Gemini has Miami. GPT has Clemson. And Clemson came out like the team you remember.", show: "Gemini has Miami. GPT has Clemson. And Clemson came out like the team you remember." },
  { say: "It was up fourteen to nothing. Then twenty-one to seven. Then twenty-four to seven.", show: "It was up 14-0. Then 21-7. Then 24-7." },
  { say: "Then Miami scored from seventy-five yards out. And on Clemson's next drive, Clemson punted, and Miami ran it all the way back.", show: "Then Miami scored from 75 yards out. And on Clemson's next drive, Clemson punted, and Miami ran it all the way back." },
  { say: "Two touchdowns, about ninety seconds apart. And that's two games in a row that Clemson gave up a touchdown on a punt.", show: "2 touchdowns, about 90 seconds apart. And that's 2 games in a row that Clemson gave up a touchdown on a punt." },
  { say: "Clemson still led by three at the half. And it scored again to start the third quarter. Thirty-one to twenty-one.", show: "Clemson still led by 3 at the half. And it scored again to start the third quarter. 31-21." },
  { say: "Those were the last points Clemson scored.", show: "Those were the last points Clemson scored." },
  { say: "Miami cut it to three. Then, late in the third, Clemson drove into Miami territory, and turned it over. Miami kicked a field goal, and tied it.", show: "Miami cut it to 3. Then, late in the third, Clemson drove into Miami territory, and turned it over. Miami kicked a field goal, and tied it." },
  { say: "So Clemson drove into Miami territory again. And turned it over again.", show: "So Clemson drove into Miami territory again. And turned it over again." },
  { say: "Now it's tied, thirty-one to thirty-one. Five minutes left. Miami has the ball, and Gemini slows everything down.", show: "Now it's tied, 31-31. 5 minutes left. Miami has the ball, and Gemini slows everything down." },
  { say: "With about two and a half minutes to go, it's fourth and four at the Clemson thirty-two. Miami could try a forty-nine-yard field goal to take the lead.", show: "With about 2 and a half minutes to go, it's fourth and 4 at the Clemson 32. Miami could try a 49-yard field goal to take the lead." },
  { say: "Gemini said no. It figured the kick was \"only around fifty-four percent,\" and it would leave Clemson time to answer. So it went for it.", show: "Gemini said no. It figured the kick was \"only around 54%,\" and it would leave Clemson time to answer. So it went for it." },
  { say: "Miami got the first down. It kept the clock running. And with four seconds left, it was in the end zone.", show: "Miami got the first down. It kept the clock running. And with 4 seconds left, it was in the end zone." },
  { say: "Miami thirty-eight. Clemson thirty-one.", show: "Miami 38. Clemson 31." },
  { say: "Three games, and three losses. In our bracket, the weakest undefeated champion is twenty eighteen Clemson.", show: "3 games, and 3 losses. In our bracket, the weakest undefeated champion is 2018 Clemson." },
  { say: "The best defense on the sheet gave up forty, forty-five and thirty-eight. And even if you throw out both of those punt returns, that's one hundred and nine points in three games.", show: "The best defense on the sheet gave up 40, 45 and 38. And even if you throw out both of those punt returns, that's 109 points in 3 games." },
  { say: "But is that fair? Or did Clemson just have three bad days?", show: "But is that fair? Or did Clemson just have 3 bad days?" },
  { say: "There's a way to check. We played this same bracket two thousand more times, with no A.I. model coaching. Just the ratings, and a basic playbook on both sidelines.", show: "There's a way to check. We played this same bracket 2,000 more times, with no AI model coaching. Just the ratings, and a basic playbook on both sidelines." },
  { say: "Auburn finished last one thousand seventy-one times. That's more than half.", show: "Auburn finished last 1,071 times. That's more than half." },
  { say: "Clemson finished last one hundred and sixty-five times. That's about eight percent.", show: "Clemson finished last 165 times. That's about 8%." },
  { say: "So the models made the smart bet. If you have to pick one team, it's still Auburn. It just isn't what happened.", show: "So the models made the smart bet. If you have to pick 1 team, it's still Auburn. It just isn't what happened." },
  { say: "And that Auburn win over Miami? We played that game two thousand times without the models, too. Auburn won by nineteen or more just twenty times. That's one in a hundred.", show: "And that Auburn win over Miami? We played that game 2,000 times without the models, too. Auburn won by 19 or more just 20 times. That's 1 in a hundred." },
  { say: "So was it the coaching, or was it luck? From one bracket, we can't tell you. GPT coached Clemson to three losses. But it also coached Texas, and Texas scored forty-nine.", show: "So was it the coaching, or was it luck? From 1 bracket, we can't tell you. GPT coached Clemson to 3 losses. But it also coached Texas, and Texas scored 49." },
  { say: "Here's what surprised us more. LSU got the most votes for the best team. But LSU finished last one hundred and eighty-one times. That's more than Clemson.", show: "Here's what surprised us more. LSU got the most votes for the best team. But LSU finished last 181 times. That's more than Clemson." },
  { say: "Part of that is the draw. LSU has to open with Miami. But it tells you how close these teams are.", show: "Part of that is the draw. LSU has to open with Miami. But it tells you how close these teams are." },
  { say: "The safest team was Florida State. It finished last only twenty-nine times out of two thousand. Nobody finished last less.", show: "The safest team was Florida State. It finished last only 29 times out of 2,000. Nobody finished last less." },
  { say: "So here's the question. Eight champions, eight perfect seasons. Which one is really the weakest?", show: "So here's the question. 8 champions, 8 perfect seasons. Which 1 is really the weakest?" },
  { say: "Is it Clemson? Is it still Auburn? Tell us in the comments, and tell us which undefeated champion we left out.", show: "Is it Clemson? Is it still Auburn? Tell us in the comments, and tell us which undefeated champion we left out." },
  { say: "Next, we find out who got robbed of a Heisman.", show: "Next, we find out who got robbed of a Heisman." },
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
