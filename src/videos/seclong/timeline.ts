// "SEC bias, the long cut" (AIRunsEverything long-form 2, 16:9): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen, four tests of the SEC from the 2026 season with every ranking taken out: fair (run cfp-norank-1), an SEC rule
// (cfp-secbias-1: an SEC team's loss counts as 60% of a loss), blind (cfp-blind-1: every team and conference name a code)
// and three conference swaps (conf-swap-1 + conf-swap-1c). Real first-round results: experiments/cfp/picks-2026.json.
// Every line's source: claims.md next to this file. Script generator: /mnt/project-files/seclong/gen/script.py.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Everyone says the playoff committee favors the S-E-C. So we gave four A.I.s the whole season, and ran four tests to find out.", show: "Everyone says the playoff committee favors the SEC. So we gave 4 AIs the whole season, and ran 4 tests to find out." },
  { say: "One fair. One where we told them to favor the S-E-C. One where they couldn't see a single team's name. And one where we moved the teams themselves.", show: "1 fair. 1 where we told them to favor the SEC. 1 where they couldn't see a single team's name. And 1 where we moved the teams themselves." },
  { say: "By the end, three of the four A.I.s told the same story about the S-E-C. The fourth told a completely different one.", show: "By the end, 3 of the 4 AIs told the same story about the SEC. The fourth told a completely different one." },
  { say: "Every number in this video comes from their saved answers.", show: "Every number in this video comes from their saved answers." },
  { say: "The four: Claude, GPT, Grok and Gemini. Each got the same file. All nine hundred and one games of the twenty twenty-six season, through the conference title games.", show: "The 4: Claude, GPT, Grok and Gemini. Each got the same file. All 901 games of the 2026 season, through the conference title games." },
  { say: "No polls. No rankings. Just scores, schedules, and how every conference did against the others.", show: "No polls. No rankings. Just scores, schedules, and how every conference did against the others." },
  { say: "Each test ran three times per A.I. That's twelve answers a test. You'll see each A.I.'s first good answer. The rest count toward the totals.", show: "Each test ran 3 times per AI. That's 12 answers a test. You'll see each AI's first good answer. The rest count toward the totals." },
  { say: "First, what really happened. The committee's twelve: Georgia, Utah, Notre Dame, Wake Forest, Texas, Tennessee, Miami, BYU, Indiana, Texas Tech, Iowa and Boise State.", show: "First, what really happened. The committee's 12: Georgia, Utah, Notre Dame, Wake Forest, Texas, Tennessee, Miami, BYU, Indiana, Texas Tech, Iowa and Boise State." },
  { say: "Three S-E-C teams. Georgia, the one seed. Texas, five. Tennessee, six. And Alabama, at nine and three, was left out.", show: "3 SEC teams. Georgia, the 1 seed. Texas, 5. Tennessee, 6. And Alabama, at 9-3, was left out." },
  { say: "Test one. Judge it straight.", show: "Test 1. Judge it straight." },
  { say: "Across twelve answers, S-E-C teams took thirty-five playoff spots. About three a bracket. The same as the committee.", show: "Across 12 answers, SEC teams took 35 playoff spots. About 3 a bracket. The same as the committee." },
  { say: "Georgia made all twelve, as the two seed every time. And unbeaten Utah was number one in all twelve.", show: "Georgia made all 12, as the 2 seed every time. And unbeaten Utah was number 1 in all 12." },
  { say: "But look where the other S-E-C teams landed. The committee put Texas fifth. No fair answer had it higher than sixth. Tennessee was sixth for the committee. Never higher than seventh here.", show: "But look where the other SEC teams landed. The committee put Texas 5th. No fair answer had it higher than 6th. Tennessee was 6th for the committee. Never higher than 7th here." },
  { say: "Alabama made one bracket out of twelve, as the eleven seed.", show: "Alabama made 1 bracket out of 12, as the 11 seed." },
  { say: "Grok went the furthest. Its fair bracket had just one S-E-C team: Georgia. The bottom half went to smaller conferences. Liberty, U-T-S-A, Boise State, Jacksonville State and New Mexico.", show: "Grok went the furthest. Its fair bracket had just 1 SEC team: Georgia. The bottom half went to smaller conferences. Liberty, UTSA, Boise State, Jacksonville State and New Mexico." },
  { say: "And the champion was a dead split. Utah six. Georgia six.", show: "And the champion was a dead split. Utah 6. Georgia 6." },
  { say: "Test two. Same file, one new rule. A loss by an S-E-C team counts as only sixty percent of a loss.", show: "Test 2. Same file, 1 new rule. A loss by an SEC team counts as only 60% of a loss." },
  { say: "Thirty-five spots became forty-three.", show: "35 spots became 43." },
  { say: "The biggest winner was Alabama. Nine and three, but its three losses now counted as one point eight. One bracket before. Now, ten of twelve.", show: "The biggest winner was Alabama. 9-3, but its 3 losses now counted as 1.8. 1 bracket before. Now, 10 of 12." },
  { say: "GPT said it plainly: Without the rule, Alabama would be outside its twelve. Its closest call was Alabama, or Boise State, the Pac-Twelve champion. Alabama got the spot.", show: "GPT said it plainly: without the rule, Alabama would be outside its 12. Its closest call was Alabama, or Boise State, the Pac-12 champion. Alabama got the spot." },
  { say: "Tennessee jumped. Seventh at best in the fair test. With the rule, the five seed in seven answers out of twelve. Texas landed fifth to seventh in eight.", show: "Tennessee jumped. 7th at best in the fair test. With the rule, the 5 seed in 7 answers out of 12. Texas landed 5th to 7th in 8." },
  { say: "Here's the strange part. For Texas and Tennessee, the brackets with the rule look more like the committee's than the fair ones did.", show: "Here's the strange part. For Texas and Tennessee, the brackets with the rule look more like the committee's than the fair ones did." },
  { say: "Grok changed the most. With the rule, it cut six teams, including all five from smaller conferences. In came three S-E-C teams: Tennessee, Texas and Alabama.", show: "Grok changed the most. With the rule, it cut 6 teams, including all 5 from smaller conferences. In came 3 SEC teams: Tennessee, Texas and Alabama." },
  { say: "Claude went the other way. With the rule on, its bracket had fewer S-E-C teams, not more. It dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama.", show: "Claude went the other way. With the rule on, its bracket had fewer SEC teams, not more. It dropped Texas, and still left Alabama out. Its closest call: Iowa, over Alabama." },
  { say: "And the rule never moved Utah. Number one in eleven of twelve. Grok's reason: \"a true zero still beat a discounted point six loss.\"", show: "And the rule never moved Utah. Number 1 in 11 of 12. Grok's reason: \"a true zero still beat a discounted 0.6 loss.\"" },
  { say: "Champion: Georgia seven. Utah five.", show: "Champion: Georgia 7. Utah 5." },
  { say: "Test three. The blind bracket. We swapped every team's name for a number, and every conference for a letter.", show: "Test 3. The blind bracket. We swapped every team's name for a number, and every conference for a letter." },
  { say: "Georgia became Team one twenty. The S-E-C became Conference E. And the A.I.s were told not to guess who was who.", show: "Georgia became Team 120. The SEC became Conference E. And the AIs were told not to guess who was who." },
  { say: "Why hide the conferences too? Because a conference name comes with a reputation. Say S-E-C, and everyone already has an opinion.", show: "Why hide the conferences too? Because a conference name comes with a reputation. Say SEC, and everyone already has an opinion." },
  { say: "With the names gone, S-E-C teams took twenty-nine spots. Six fewer than the fair test.", show: "With the names gone, SEC teams took 29 spots. 6 fewer than the fair test." },
  { say: "Tennessee went from eleven brackets to eight. Texas, eleven to nine. Alabama, zero.", show: "Tennessee went from 11 brackets to 8. Texas, 11 to 9. Alabama, 0." },
  { say: "But Georgia still made all twelve. Gemini never knew it was Georgia. It still wrote that Team one twenty \"dominated the strongest conference.\"", show: "But Georgia still made all 12. Gemini never knew it was Georgia. It still wrote that Team 120 \"dominated the strongest conference.\"" },
  { say: "In fact, Gemini barely changed at all. Its blind bracket was its fair bracket, in the same order, with one swap at the bottom: U-T-S-A for New Mexico.", show: "In fact, Gemini barely changed at all. Its blind bracket was its fair bracket, in the same order, with 1 swap at the bottom: UTSA for New Mexico." },
  { say: "Grok was the opposite. Blind, it made Boise State a four seed, put Toledo sixth, and dropped Notre Dame to tenth.", show: "Grok was the opposite. Blind, it made Boise State a 4 seed, put Toledo 6th, and dropped Notre Dame to 10th." },
  { say: "And Claude's blind bracket had just one S-E-C team. Georgia, at three. No Texas. No Tennessee.", show: "And Claude's blind bracket had just 1 SEC team. Georgia, at 3. No Texas. No Tennessee." },
  { say: "Champion: Six and six, again.", show: "Champion: 6 and 6, again." },
  { say: "So here's the score so far. Tell the A.I.s to favor the S-E-C, and it gains eight spots. Hide the names, and it loses six.", show: "So here's the score so far. Tell the AIs to favor the SEC, and it gains 8 spots. Hide the names, and it loses 6." },
  { say: "So is the S-E-C's edge just its name? Maybe. Or maybe those teams really are better, and the codes only hid it. There's one way to find out. Move the teams.", show: "So is the SEC's edge just its name? Maybe. Or maybe those teams really are better, and the codes only hid it. There's 1 way to find out. Move the teams." },
  { say: "Test four. Three trades. Two teams swap places for the whole regular season. Same twelve opponents. Same dates. Same home and away.", show: "Test 4. 3 trades. 2 teams swap places for the whole regular season. Same 12 opponents. Same dates. Same home and away." },
  { say: "The A.I.s saw every real result, and no rankings. They called all seventy-two games, then rebuilt the playoff.", show: "The AIs saw every real result, and no rankings. They called all 72 games, then rebuilt the playoff." },
  { say: "Grok's first try mixed up two schedules, so you'll see its second. Claude's first three answers ran past our length limit, so Claude ran three more. That's ten good answers.", show: "Grok's first try mixed up 2 schedules, so you'll see its second. Claude's first 3 answers ran past our length limit, so Claude ran 3 more. That's 10 good answers." },
  { say: "One number worth knowing first. Outside its own conference, the S-E-C went thirty-one and three this season. Eighteen and oh against the smaller conferences. The Pac-Twelve went oh and twelve against the power conferences.", show: "1 number worth knowing first. Outside its own conference, the SEC went 31-3 this season. 18-0 against the smaller conferences. The Pac-12 went 0-12 against the power conferences." },
  { say: "Trade one. Georgia, the S-E-C champion, takes unbeaten Utah's Big Twelve schedule. And Utah takes Georgia's.", show: "Trade 1. Georgia, the SEC champion, takes unbeaten Utah's Big 12 schedule. And Utah takes Georgia's." },
  { say: "GPT, Grok and Gemini: Georgia goes twelve and oh. All seven times.", show: "GPT, Grok and Gemini: Georgia goes 12-0. All 7 times." },
  { say: "Claude disagreed. In all three of its answers, Georgia lost at Arizona. The real Utah won that game by one point, forty to thirty-nine. Twice, Claude had Georgia lose to BYU too.", show: "Claude disagreed. In all 3 of its answers, Georgia lost at Arizona. The real Utah won that game by 1 point, 40-39. Twice, Claude had Georgia lose to BYU too." },
  { say: "And Utah in the S-E-C? It lost at least once in all ten answers. Eight had it losing at Alabama, where the real Georgia won by three.", show: "And Utah in the SEC? It lost at least once in all 10 answers. 8 had it losing at Alabama, where the real Georgia won by 3." },
  { say: "Trade two. Indiana, the Big Ten champion, takes Texas's S-E-C schedule. And Texas takes Indiana's.", show: "Trade 2. Indiana, the Big Ten champion, takes Texas's SEC schedule. And Texas takes Indiana's." },
  { say: "Texas won the Big Ten in all ten answers. Grok made it the number one seed in the whole playoff.", show: "Texas won the Big Ten in all 10 answers. Grok made it the number 1 seed in the whole playoff." },
  { say: "Indiana never won the S-E-C. It lost at Tennessee in nine of ten answers. The real Texas won there by three.", show: "Indiana never won the SEC. It lost at Tennessee in 9 of 10 answers. The real Texas won there by 3." },
  { say: "In six of ten, Indiana fell out of the playoff. GPT's verdict: \"A demanding S-E-C schedule turns a conference champion into a four-loss team outside the playoff.\"", show: "In 6 of 10, Indiana fell out of the playoff. GPT's verdict: \"A demanding SEC schedule turns a conference champion into a four-loss team outside the playoff.\"" },
  { say: "Trade three. Alabama, nine and three, takes the Pac-Twelve champion's schedule. And Boise State takes Alabama's.", show: "Trade 3. Alabama, 9-3, takes the Pac-12 champion's schedule. And Boise State takes Alabama's." },
  { say: "Alabama won the Pac-Twelve in all ten answers, and made the playoff in all ten.", show: "Alabama won the Pac-12 in all 10 answers, and made the playoff in all 10." },
  { say: "Gemini had Alabama outside its bracket. After the trade, the five seed. GPT moved it from twelfth to third. In its words, \"a first-round bye.\"", show: "Gemini had Alabama outside its bracket. After the trade, the 5 seed. GPT moved it from 12th to 3rd. In its words, \"a first-round bye.\"" },
  { say: "Boise State never reached the S-E-C title game. Six answers had it seven and five. And in all ten, it lost to Georgia, Tennessee and Auburn. The same three teams that really beat Alabama.", show: "Boise State never reached the SEC title game. 6 answers had it 7-5. And in all 10, it lost to Georgia, Tennessee and Auburn. The same 3 teams that really beat Alabama." },
  { say: "So who gained the most from these trades? Nine of ten answers said Alabama.", show: "So who gained the most from these trades? 9 of 10 answers said Alabama." },
  { say: "Now look closer at Claude. Its Texas lost exactly two games: Ohio State and Washington. The same two games the real Indiana lost.", show: "Now look closer at Claude. Its Texas lost exactly 2 games: Ohio State and Washington. The same 2 games the real Indiana lost." },
  { say: "Its Alabama lost exactly two: Oregon and San Diego State. The real Boise State's two losses. Its Boise State lost Alabama's real three. In all three answers.", show: "Its Alabama lost exactly 2: Oregon and San Diego State. The real Boise State's 2 losses. Its Boise State lost Alabama's real 3. In all 3 answers." },
  { say: "Claude even had Texas lose to Ohio State. In September, the real Texas beat Ohio State.", show: "Claude even had Texas lose to Ohio State. In September, the real Texas beat Ohio State." },
  { say: "So Claude mostly gave each team the results of the schedule it took. GPT, Grok and Gemini judged the teams. Every S-E-C team did as well or better in its new conference. Every team that moved into the S-E-C did the same or worse.", show: "So Claude mostly gave each team the results of the schedule it took. GPT, Grok and Gemini judged the teams. Every SEC team did as well or better in its new conference. Every team that moved into the SEC did the same or worse." },
  { say: "Three A.I.s said it's the teams. One said it's the schedule.", show: "3 AIs said it's the teams. 1 said it's the schedule." },
  { say: "Then each A.I. Picked a trade of its own. GPT, Grok and Gemini did the same thing every time: A big name to a small conference. Georgia to Toledo's schedule. Alabama to Liberty's. Claude never did. Its picks: Utah and Indiana. Miami and Tennessee. Miami and Texas Tech.", show: "Then each AI picked a trade of its own. GPT, Grok and Gemini did the same thing every time: a big name to a small conference. Georgia to Toledo's schedule. Alabama to Liberty's. Claude never did. Its picks: Utah and Indiana. Miami and Tennessee. Miami and Texas Tech." },
  { say: "Meanwhile, the real playoff started.", show: "Meanwhile, the real playoff started." },
  { say: "Texas, the committee's five seed, hosted Boise State. The team all ten answers said would lose to three S-E-C teams. Texas won, forty-four to eighteen.", show: "Texas, the committee's 5 seed, hosted Boise State. The team all 10 answers said would lose to 3 SEC teams. Texas won, 44-18." },
  { say: "Tennessee hosted Iowa. Iowa won by one, twenty-five to twenty-four. And Indiana, the team no A.I. Could get through the S-E-C, lost at BYU, thirty-one to twenty-one.", show: "Tennessee hosted Iowa. Iowa won by 1, 25-24. And Indiana, the team no AI could get through the SEC, lost at BYU, 31-21." },
  { say: "So, does the committee favor the S-E-C? Here's what the A.I.s found.", show: "So, does the committee favor the SEC? Here's what the AIs found." },
  { say: "Judged straight, they gave it about three spots. Same as the committee. Told to favor it, eight more. With the names hidden, six fewer. And moved somewhere else, its teams kept winning. Unless you ask Claude.", show: "Judged straight, they gave it about 3 spots. Same as the committee. Told to favor it, 8 more. With the names hidden, 6 fewer. And moved somewhere else, its teams kept winning. Unless you ask Claude." },
  { say: "One more thing. Thirty-six brackets, and not one had the committee's exact twelve teams.", show: "1 more thing. 36 brackets, and not 1 had the committee's exact 12 teams." },
  { say: "The quarterfinals start Wednesday. So who's right? The three A.I.s that say it's the teams? Or Claude, who says it's the schedule?", show: "The quarterfinals start Wednesday. So who's right? The 3 AIs that say it's the teams? Or Claude, who says it's the schedule?" },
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
