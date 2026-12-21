# BowlBoard: every sentence and its source

TEST RESULTS from /tmp/test-results.json. Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.

Sources: Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv. Rules: README-bowls.md (written before the run).

- "21 bowl games are done." -- results.json: 21 bowls played through 2026-12-26 (B01-B21)
- "4 AIs picked all 36 before the first kickoff." -- run bowl-picks-1, merged and run Dec 10 2026; first bowl Dec 15 (bowls.json B01)
- "4 games fooled all 4." -- bowls no AI's entry picked right: B03, B06, B04, B10
- "And Grok is on top." -- leaderboard: Grok 14, 329 cp; Gemini 14, 299 cp; GPT 13, 265 cp; Claude 12, 237 cp
- "The rules: 1 point for every winner it got right." -- README-bowls.md (written before the run): 1 point per correct winner
- "Each AI also ranked its picks from most sure to least. That breaks ties." -- README-bowls.md: ties by confidence points, 36 for the first pick in the AI's list down to 1
- "And we score one more player: just take the team with the better record." -- README-bowls.md: baseline 'better record' (tie: season points margin), not an AI
- "First, the games nobody saw coming." -- same list
- "Fresno State beat South Alabama, 38-7." -- result B03 San Juan Bowl: Fresno State 38-7 over South Alabama; all four entries had South Alabama
- "Then Middle Tennessee beat App State, 41-12." -- result B06 Myrtle Beach Bowl: Middle Tennessee 41-12 over App State; all four entries had App State
- "And UConn beat Florida Atlantic, 42-17." -- result B04 Boca Raton Bowl: UConn 42-17 over Florida Atlantic; all four entries had Florida Atlantic
- "All 4 AIs had the other team, every time." -- entries for B03, B06, B04, B10
- "Plus 1 more on the board." -- same list
- "Each AI also called one upset special." -- upset_special in each entry (picks.json)
- "Claude: Central Michigan over Marshall. Marshall won." -- Claude upset_special B20 Central Michigan; result: Marshall 27-10
- "GPT: Georgia Southern over Toledo. Toledo won." -- GPT upset_special B09 Georgia Southern; result: Toledo 41-13
- "Grok: Jacksonville State over Louisiana. It happened, 39-16." -- Grok upset_special B11 Jacksonville State; result: Jacksonville State 39-16
- "Gemini: Georgia Southern over Toledo. Toledo won." -- Gemini upset_special B09 Georgia Southern; result: Toledo 41-13
- "So, after 21 bowls:" -- bowls_score.py leaderboard
- "Grok and Gemini are tied at 14 right out of 21." -- leaderboard: Grok 14 of 21, 329 confidence points; Gemini 14 of 21, 299 confidence points; GPT 13 of 21, 265 confidence points; Claude 12 of 21, 237 confidence points; better record 15
- "The tiebreaker is confidence points, and Grok has more, so it's in first." -- leaderboard: Grok 14 of 21, 329 confidence points; Gemini 14 of 21, 299 confidence points; GPT 13 of 21, 265 confidence points; Claude 12 of 21, 237 confidence points; better record 15
- "GPT has 13." -- leaderboard: Grok 14 of 21, 329 confidence points; Gemini 14 of 21, 299 confidence points; GPT 13 of 21, 265 confidence points; Claude 12 of 21, 237 confidence points; better record 15
- "Claude has 12." -- leaderboard: Grok 14 of 21, 329 confidence points; Gemini 14 of 21, 299 confidence points; GPT 13 of 21, 265 confidence points; Claude 12 of 21, 237 confidence points; better record 15
- "And just picking the team with the better record? 15." -- leaderboard: Grok 14 of 21, 329 confidence points; Gemini 14 of 21, 299 confidence points; GPT 13 of 21, 265 confidence points; Claude 12 of 21, 237 confidence points; better record 15
- "That beats all 4 AIs." -- leaderboard: Grok 14 of 21, 329 confidence points; Gemini 14 of 21, 299 confidence points; GPT 13 of 21, 265 confidence points; Claude 12 of 21, 237 confidence points; better record 15
- "15 bowls to go, starting with the Military Bowl, Dec. 28." -- bowls.json: 15 not played; next B22 2026-12-28
- "We'll post the final leaderboard after the last one, Jan. 2." -- bowls.json: last bowl B36 2027-01-02
- "Who do you think finishes first?" -- question to viewers
