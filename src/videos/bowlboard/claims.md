# BowlBoard: every sentence and its source

Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.

Sources: Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv. Rules: README-bowls.md (written before the run).

- "4 AI models picked every bowl game outside the playoff, before the first kickoff." -- run bowl-picks-1, Dec 10 2026: all 36 bowls outside the playoff; first bowl Dec 15 (bowls.json B01)
- "21 are done." -- results.json: 21 bowls through 2026-12-26
- "And Grok is losing to a rule a 10-year-old could use:" -- leaderboard: Claude 13 of 21, 287 confidence points; Gemini 13 of 21, 269 confidence points; GPT 12 of 21, 282 confidence points; Grok 9 of 21, 212 confidence points; better record 12
- "take the team with the better record." -- README-bowls.md: the 'better record' baseline
- "Claude, GPT, Grok and Gemini all got the same thing: this season's scores, and no betting lines." -- on screen: Claude's entry is its try 2 and Grok's its try 3, the earlier tries were not valid (README-bowls.md asks the video to say so); prompt.txt: every game both teams played in 2026; 'no polls, no rankings, no betting lines'
- "1 point for every winner." -- README-bowls.md: 1 point per correct winner
- "Next to them, we scored the rule. Better record wins. Same record? Bigger scoring margin wins." -- README-bowls.md: baseline 'the better record' (tie: season points margin), never called an AI
- "The rule has 12 right. Grok has 9." -- leaderboard: Claude 13 of 21, 287 confidence points; Gemini 13 of 21, 269 confidence points; GPT 12 of 21, 282 confidence points; Grok 9 of 21, 212 confidence points; better record 12
- "Here's the strange part. Grok said it weighed team records most heavily." -- Grok try 3 how_i_picked: 'I weighed team records most heavily as the primary factor...'
- "In 18 of the 21 games, it made the exact pick the rule made." -- Grok's entry = baseline_better_record in 18 of B01-B21; differs in B14, B20, B21
- "3 times, it broke away. Liberty. Central Michigan. Minnesota." -- same comparison
- "All 3 lost." -- B14 New Mexico 34-20 Liberty; B20 Marshall 41-24 Central Michigan; B21 UCF 24-3 Minnesota
- "Stick to the rule, and Grok has 12 too." -- 9 right + the 3 games where the baseline had the winner
- "Each AI also ranked its picks, surest first." -- prompt.txt: 36 picks in order of confidence
- "Grok's top 2 were Toledo and UTSA, both 11-2." -- Grok's entry: B09 Toledo first (36 confidence points), B12 UTSA second (35); records in teams.csv
- "Toledo lost to Georgia Southern, 21-13." -- result B09 Cure Bowl
- "UTSA lost to Air Force, 31-7." -- result B12 Armed Forces Bowl
- "Georgia Southern was the upset special for GPT and Gemini." -- upset_special of GPT and Gemini = B09 Georgia Southern
- "Gemini's reason: it played a much tougher schedule." -- upset_special of GPT and Gemini = B09 Georgia Southern; Gemini: 'Georgia Southern played a much tougher 80-53 schedule'
- "And only Claude had Air Force. It looked past the records, at the scoring margin." -- B12: Claude's entry Air Force, the others UTSA; Claude's why: 'Air Force +112 margin versus UTSA +57 ... more convincing'
- "But 5 games fooled all 4 AI models, and the rule too." -- no right entry and baseline wrong: B03, B04, B19, B13, B11
- "North Carolina and Illinois were both 6-6, and they played in Charlotte." -- teams.csv; prompt.txt B19 site
- "Every AI took North Carolina." -- entries B19
- "Illinois won by 21." -- result B19 35-14
- "They all had South Alabama, too. Fresno State won by 31." -- entries and result B03 38-7
- "So here's the board. Grok, 9. GPT, 12, tied with the rule." -- leaderboard: Claude 13 of 21, 287 confidence points; Gemini 13 of 21, 269 confidence points; GPT 12 of 21, 282 confidence points; Grok 9 of 21, 212 confidence points; better record 12
- "Claude and Gemini, 13." -- leaderboard: Claude 13 of 21, 287 confidence points; Gemini 13 of 21, 269 confidence points; GPT 12 of 21, 282 confidence points; Grok 9 of 21, 212 confidence points; better record 12
- "1 game better than the 10-year-old." -- leaderboard: Claude 13 of 21, 287 confidence points; Gemini 13 of 21, 269 confidence points; GPT 12 of 21, 282 confidence points; Grok 9 of 21, 212 confidence points; better record 12
- "Claude is first on the tiebreaker," -- tie broken by confidence points (287 to 269)
- "because on Saturday night it was the only one that had UCF over Minnesota." -- tie broken by confidence points (287 to 269); B21 Dec 26 2026 (a Saturday) UCF 24-3, only Claude's entry had UCF, 28 points: without it Claude has 12
- "15 bowls are left, through Jan. 2." -- bowls.json: 15 not played, last Jan 2 2027
- "Would you trust an AI, or just take the better record?" -- question to viewers
- "Next, 4 AI models build the same country." -- the Dec 28 2026 episode (run country-1), scheduled
