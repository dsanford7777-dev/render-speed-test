// "All 16, counted down" (AIRunsEverything long-form, 16:9): 16 of the greatest college football coaches by their average place
// over the 24 rankings of run greatcoach-1, then by how much each school improved, then the one-game question.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen. No new run. Every line's source: claims.md next to this file.
// Script generator: /mnt/project-files/greatcoach/long/script.py. scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models ranked sixteen of the greatest college football coaches, twenty-four times. Average it all out, and Nick Saban is first. And the man with the biggest turnaround of them all is dead last.", show: "4 AI models ranked 16 of the greatest college football coaches, 24 times. Average it all out, and Nick Saban is first. And the man with the biggest turnaround of them all is dead last." },
  { say: "So is that fair? We're counting down all sixteen. And for every one, we'll ask the question that starts the fight. Was it the coach, or was it the school?", show: "So is that fair? We're counting down all 16. And for every one, we'll ask the question that starts the fight. Was it the coach, or was it the school?" },
  { say: "Then, at the end, we throw out the trophies, and rank them again on one thing: how much better the school got.", show: "Then, at the end, we throw out the trophies, and rank them again on 1 thing: how much better the school got." },
  { say: "The four models: Claude, GPT, Grok and Gemini. Each one got every coach's record, and his national titles.", show: "The 4 models: Claude, GPT, Grok and Gemini. Each one got every coach's record, and his national titles." },
  { say: "Each one ranked all sixteen, three times. Then we started fresh, and added one number: how much his school was winning in the ten seasons before he showed up. And they ranked them three more times.", show: "Each one ranked all 16, 3 times. Then we started fresh, and added 1 number: how much his school was winning in the 10 seasons before he showed up. And they ranked them 3 more times." },
  { say: "That's twenty-four lists. A coach's place here is his average across all of them.", show: "That's 24 lists. A coach's place here is his average across all of them." },
  { say: "Number sixteen. Bill Snyder, Kansas State.", show: "Number 16. Bill Snyder, Kansas State." },
  { say: "In the ten seasons before he got there, Kansas State won twenty-three games, and lost eighty-five. That's twenty-two percent. The worst job on this list.", show: "In the 10 seasons before he got there, Kansas State won 23 games, and lost 85. That's 22%. The worst job on this list." },
  { say: "In his first stint, nineteen eighty-nine to two thousand five, he won sixty-seven percent.", show: "In his first stint, 1989 to 2005, he won 67%." },
  { say: "Gemini called it \"the greatest turnaround in history.\" Then it ranked him last. All six times.", show: "Gemini called it \"the greatest turnaround in history.\" Then it ranked him last. All 6 times." },
  { say: "Twenty-three of the twenty-four lists had him sixteenth. The other one had him fifteenth. He has no national titles, and the models kept coming back to that.", show: "23 of the 24 lists had him 16th. The other one had him 15th. He has no national titles, and the models kept coming back to that." },
  { say: "Number fifteen. Bo Schembechler, Michigan. The only other coach here without a national title.", show: "Number 15. Bo Schembechler, Michigan. The only other coach here without a national title." },
  { say: "Michigan was winning fifty-five percent before him. He won eighty percent, for twenty-one seasons.", show: "Michigan was winning 55% before him. He won 80%, for 21 seasons." },
  { say: "Claude gave him credit for a turnaround at Miami of Ohio, too. There wasn't one. Miami won seventy-three percent before him, and sixty-nine percent with him.", show: "Claude gave him credit for a turnaround at Miami of Ohio, too. There wasn't one. Miami won 73% before him, and 69% with him." },
  { say: "The best anyone had him was tenth. That was Grok. Twice.", show: "The best anyone had him was 10th. That was Grok. Twice." },
  { say: "Number fourteen. Steve Spurrier. One national title, at Florida, in nineteen ninety-six.", show: "Number 14. Steve Spurrier. 1 national title, at Florida, in 1996." },
  { say: "Florida went from sixty-six percent to eighty-two percent. Then he took South Carolina from forty-three percent to sixty-four percent.", show: "Florida went from 66% to 82%. Then he took South Carolina from 43% to 64%." },
  { say: "That second jump is the bigger one. And it came at the job where he didn't win a title.", show: "That second jump is the bigger one. And it came at the job where he didn't win a title." },
  { say: "Twenty-three lists had him ninth or worse. And then there's Grok. On one list, it had him second. That's eight places ahead of Bear Bryant.", show: "23 lists had him 9th or worse. And then there's Grok. On 1 list, it had him 2nd. That's 8 places ahead of Bear Bryant." },
  { say: "Its reason? An \"elite seventy-one point eight percent record.\" That's the second lowest on the whole list.", show: "Its reason? An \"elite 71.8% record.\" That's the 2nd lowest on the whole list." },
  { say: "Number thirteen. Joe Paterno, Penn State. Four hundred and nine wins. That's the most of anyone here.", show: "Number 13. Joe Paterno, Penn State. 409 wins. That's the most of anyone here." },
  { say: "But Penn State was already winning sixty-nine percent before him. With him, it was seventy-five percent, over forty-six seasons.", show: "But Penn State was already winning 69% before him. With him, it was 75%, over 46 seasons." },
  { say: "And Claude and Grok both brought up how it ended, with the scandal at Penn State.", show: "And Claude and Grok both brought up how it ended, with the scandal at Penn State." },
  { say: "Number twelve. Darrell Royal, Texas. Three national titles. That's as many as Tom Osborne, and Osborne finished seven places higher.", show: "Number 12. Darrell Royal, Texas. 3 national titles. That's as many as Tom Osborne, and Osborne finished 7 places higher." },
  { say: "He took Texas from sixty-four percent to seventy-seven percent. Six of the eleven coaches ranked above him never had a jump that big.", show: "He took Texas from 64% to 77%. 6 of the 11 coaches ranked above him never had a jump that big." },
  { say: "The models kept pointing at his career number, seventy-five percent. At Texas, he was better than that.", show: "The models kept pointing at his career number, 75%. At Texas, he was better than that." },
  { say: "Number eleven. Bobby Bowden, Florida State. Three hundred and eighty-nine wins, and two national titles.", show: "Number 11. Bobby Bowden, Florida State. 389 wins, and 2 national titles." },
  { say: "In the ten seasons before him, Florida State won fifty-three games, and lost fifty-four. With him, it won seventy-six percent.", show: "In the 10 seasons before him, Florida State won 53 games, and lost 54. With him, it won 76%." },
  { say: "On this list, only Snyder, Saban and Bryant ever did more with one school. And the best anyone had Bowden was seventh.", show: "On this list, only Snyder, Saban and Bryant ever did more with 1 school. And the best anyone had Bowden was 7th." },
  { say: "That's the bottom six. Now, the top ten.", show: "That's the bottom 6. Now, the top 10." },
  { say: "Number ten. Barry Switzer, Oklahoma. Three titles, and he won eighty-four percent of the time.", show: "Number 10. Barry Switzer, Oklahoma. 3 titles, and he won 84% of the time." },
  { say: "But Oklahoma was at seventy percent when he got it. Claude wrote that he \"inherited a strong program.\" Fair enough.", show: "But Oklahoma was at 70% when he got it. Claude wrote that he \"inherited a strong program.\" Fair enough." },
  { say: "Then, on another list, Claude said he \"mostly inherited Royal's program.\" Darrell Royal coached Texas. That's Oklahoma's biggest rival.", show: "Then, on another list, Claude said he \"mostly inherited Royal's program.\" Darrell Royal coached Texas. That's Oklahoma's biggest rival." },
  { say: "Number nine. Urban Meyer. Three titles, at two schools. He won eighty-five percent, the third best number here.", show: "Number 9. Urban Meyer. 3 titles, at 2 schools. He won 85%, the 3rd best number here." },
  { say: "But look at the jobs. Florida was winning seventy-six percent before him. Ohio State was winning eighty-one percent.", show: "But look at the jobs. Florida was winning 76% before him. Ohio State was winning 81%." },
  { say: "The models kept saying his career was short. Remember him, though. He comes back at the end.", show: "The models kept saying his career was short. Remember him, though. He comes back at the end." },
  { say: "Number eight. Woody Hayes, Ohio State. Five national titles. Only three coaches here have more.", show: "Number 8. Woody Hayes, Ohio State. 5 national titles. Only 3 coaches here have more." },
  { say: "So why eighth? He won seventy-six percent. Ohio State was at sixty-eight percent before him.", show: "So why 8th? He won 76%. Ohio State was at 68% before him." },
  { say: "Claude had him third, on its very first list. Grok had him as low as thirteenth, for his \"controversial style.\"", show: "Claude had him 3rd, on its very first list. Grok had him as low as 13th, for his \"controversial style.\"" },
  { say: "Number seven. Fielding Yost, Michigan. Six titles. And four of them came in his first four seasons.", show: "Number 7. Fielding Yost, Michigan. 6 titles. And 4 of them came in his first 4 seasons." },
  { say: "But there's a catch. Those titles were handed out later, by people looking back. And some of them are shared.", show: "But there's a catch. Those titles were handed out later, by people looking back. And some of them are shared." },
  { say: "And Michigan was already winning seventy-seven percent before him. With him, it was eighty-three percent.", show: "And Michigan was already winning 77% before him. With him, it was 83%." },
  { say: "Nobody agreed on this one. Grok had him second. Gemini had him thirteenth, four times out of six.", show: "Nobody agreed on this one. Grok had him 2nd. Gemini had him 13th, 4 times out of 6." },
  { say: "Number six. Bud Wilkinson, Oklahoma. Three titles, in seventeen seasons.", show: "Number 6. Bud Wilkinson, Oklahoma. 3 titles, in 17 seasons." },
  { say: "He took Oklahoma from sixty-seven percent to eighty-three percent. Ten years after he left, Switzer got the same job.", show: "He took Oklahoma from 67% to 83%. 10 years after he left, Switzer got the same job." },
  { say: "No list had Wilkinson lower than ninth. Grok had him as high as third.", show: "No list had Wilkinson lower than 9th. Grok had him as high as 3rd." },
  { say: "That leaves five. And this is where the question gets hard.", show: "That leaves 5. And this is where the question gets hard." },
  { say: "Number five. Tom Osborne, Nebraska. Two hundred and fifty-five wins, three titles, and eighty-four percent, for twenty-five years.", show: "Number 5. Tom Osborne, Nebraska. 255 wins, 3 titles, and 84%, for 25 years." },
  { say: "Here's the problem. In the ten seasons before him, Nebraska won eighty-three percent.", show: "Here's the problem. In the 10 seasons before him, Nebraska won 83%." },
  { say: "That's a machine. He got it running, and he handed it back running, twenty-five years later.", show: "That's a machine. He got it running, and he handed it back running, 25 years later." },
  { say: "Is that easier than building one? Or is it harder, to go twenty-five years and never let it break? Seven of the twenty-four lists had him third.", show: "Is that easier than building one? Or is it harder, to go 25 years and never let it break? 7 of the 24 lists had him 3rd." },
  { say: "Number four. Frank Leahy, Notre Dame. If you don't know the name, this is the one to look up.", show: "Number 4. Frank Leahy, Notre Dame. If you don't know the name, this is the one to look up." },
  { say: "Four titles, in eleven seasons there. He won eighty-six percent. Notre Dame was at seventy-three percent before him.", show: "4 titles, in 11 seasons there. He won 86%. Notre Dame was at 73% before him." },
  { say: "And every single list, all twenty-four, had him in the top eight.", show: "And every single list, all 24, had him in the top 8." },
  { say: "Number three. Knute Rockne. Also Notre Dame. One hundred and five wins, twelve losses, five ties. Eighty-eight percent. Nobody on this list did better.", show: "Number 3. Knute Rockne. Also Notre Dame. 105 wins, 12 losses, 5 ties. 88%. Nobody on this list did better." },
  { say: "And Notre Dame, in the ten seasons before him? Eighty-eight percent.", show: "And Notre Dame, in the 10 seasons before him? 88%." },
  { say: "So on our question, that one goes to the school. He took over a winner, and he kept it winning.", show: "So on our question, that one goes to the school. He took over a winner, and he kept it winning." },
  { say: "But when we showed the models that number, his average place didn't drop. It went up, from about fourth, to about third. That could be luck. But it sure didn't hurt him.", show: "But when we showed the models that number, his average place didn't drop. It went up, from about 4th, to about 3rd. That could be luck. But it sure didn't hurt him." },
  { say: "Two of the twenty-four lists had him first. Both of them came from Grok.", show: "2 of the 24 lists had him first. Both of them came from Grok." },
  { say: "Number two. Bear Bryant. Three hundred and twenty-three wins, and six national titles, all of them at Alabama.", show: "Number 2. Bear Bryant. 323 wins, and 6 national titles, all of them at Alabama." },
  { say: "Kentucky was winning forty-five percent before him. He won seventy-one percent. Texas A&M was at forty-three percent. He won sixty-three percent. Alabama was at about fifty percent. He won eighty-two percent.", show: "Kentucky was winning 45% before him. He won 71%. Texas A&M was at 43%. He won 63%. Alabama was at about 50%. He won 82%." },
  { say: "Three schools, and three jumps of twenty points or more. Nobody else here has that.", show: "3 schools, and 3 jumps of 20 points or more. Nobody else here has that." },
  { say: "Three of the lists had him first. Two from Claude, and one from Grok. And Grok also had him fourteenth once. It said his S-E-C schedule was \"inflated.\"", show: "3 of the lists had him first. 2 from Claude, and 1 from Grok. And Grok also had him 14th once. It said his SEC schedule was \"inflated.\"" },
  { say: "And that leaves number one. Nick Saban. Seven national titles. One at L-S-U, and six at Alabama.", show: "And that leaves number 1. Nick Saban. 7 national titles. 1 at LSU, and 6 at Alabama." },
  { say: "He was first on nineteen of the twenty-four lists.", show: "He was first on 19 of the 24 lists." },
  { say: "So was it the school? L-S-U was at forty-eight percent before him. He won seventy-five percent. Alabama was at fifty-five percent. He won eighty-eight percent.", show: "So was it the school? LSU was at 48% before him. He won 75%. Alabama was at 55%. He won 88%." },
  { say: "Even he wasn't unanimous. On one list, Grok had him sixth, behind Yost and Wilkinson.", show: "Even he wasn't unanimous. On 1 list, Grok had him 6th, behind Yost and Wilkinson." },
  { say: "OK. Now throw out the trophies.", show: "OK. Now throw out the trophies." },
  { say: "This part is our math, not the models'. Take every coach's best job. How much better did the school do than in the ten seasons before him?", show: "This part is our math, not the models'. Take every coach's best job. How much better did the school do than in the 10 seasons before him?" },
  { say: "At the bottom, Knute Rockne. Up less than one point. Then Tom Osborne. Also less than one.", show: "At the bottom, Knute Rockne. Up less than 1 point. Then Tom Osborne. Also less than 1." },
  { say: "Paterno and Yost, up six. Woody Hayes, eight. Urban Meyer, nine.", show: "Paterno and Yost, up 6. Woody Hayes, 8. Urban Meyer, 9." },
  { say: "Frank Leahy, thirteen. Royal and Switzer, fourteen. Wilkinson, sixteen. And Spurrier, twenty. That's the South Carolina job.", show: "Frank Leahy, 13. Royal and Switzer, 14. Wilkinson, 16. And Spurrier, 20. That's the South Carolina job." },
  { say: "Fifth, Bo Schembechler, up twenty-five. Fourth, Bobby Bowden, up twenty-seven.", show: "5th, Bo Schembechler, up 25. 4th, Bobby Bowden, up 27." },
  { say: "Third, Bear Bryant, up thirty-two. Second, Nick Saban, up thirty-three.", show: "3rd, Bear Bryant, up 32. 2nd, Nick Saban, up 33." },
  { say: "And first, by a mile, Bill Snyder. Up forty-five.", show: "And first, by a mile, Bill Snyder. Up 45." },
  { say: "So the coach the models put last is the one on top. But look who's right behind him. Saban and Bryant. They're the only two in the top three on both lists.", show: "So the coach the models put last is the one on top. But look who's right behind him. Saban and Bryant. They're the only 2 in the top 3 on both lists." },
  { say: "It's not a perfect test. If your school already wins eighty-eight percent, there's nowhere left to go. And it doesn't know who had the better players.", show: "It's not a perfect test. If your school already wins 88%, there's nowhere left to go. And it doesn't know who had the better players." },
  { say: "So we asked one more question. Both teams have equal players. Now the school doesn't matter. One game. Who's your coach?", show: "So we asked 1 more question. Both teams have equal players. Now the school doesn't matter. 1 game. Who's your coach?" },
  { say: "Twelve answers. Saban, ten times. Bryant once, from Claude. Rockne once, from Grok.", show: "12 answers. Saban, 10 times. Bryant once, from Claude. Rockne once, from Grok." },
  { say: "Then we asked, of everyone else, who would you least like to face?", show: "Then we asked, of everyone else, who would you least like to face?" },
  { say: "Urban Meyer. Seven times out of twelve. The coach they ranked ninth. Gemini called him \"terrifying to face.\"", show: "Urban Meyer. 7 times out of 12. The coach they ranked 9th. Gemini called him \"terrifying to face.\"" },
  { say: "So did that extra number change anything? Not much. The lists moved about as much when we just asked the same question again.", show: "So did that extra number change anything? Not much. The lists moved about as much when we just asked the same question again." },
  { say: "What seemed to matter was trophies. The two coaches with no title finished sixteenth and fifteenth. The one coach with one title finished fourteenth. And the coach with the most finished first.", show: "What seemed to matter was trophies. The 2 coaches with no title finished 16th and 15th. The 1 coach with 1 title finished 14th. And the coach with the most finished first." },
  { say: "So here's where we land. If it's trophies, it's Saban. If it's building, it's Snyder. And if you want both in one coach, it's Saban again, with Bryant right behind him.", show: "So here's where we land. If it's trophies, it's Saban. If it's building, it's Snyder. And if you want both in 1 coach, it's Saban again, with Bryant right behind him." },
  { say: "Now tell us who's too high, and who's too low. Next, the playoff ends, and we find out how good the models' picks were.", show: "Now tell us who's too high, and who's too low. Next, the playoff ends, and we find out how good the models' picks were." },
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
