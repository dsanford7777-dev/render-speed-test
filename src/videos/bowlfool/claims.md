# BowlFool: every sentence and its source

TEST RESULTS from /tmp/test-results.json. Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv.

Sources: Entries: experiments/cfp/bowls-2026/picks.json (run bowl-picks-1, fixed before the first bowl); results: bowls-2026/results.json (two sources per result in bowls-2026/sources/results-sources.md); records: season-2026/teams.csv. Rules: README-bowls.md (written before the run).

- "4 AIs picked every bowl game. 21 are done." -- run bowl-picks-1; results.json through 2026-12-26
- "This is the one that fooled them worst." -- B03: no entry had Fresno State; the biggest winning margin among such bowls (B03, B06, B04, B10)
- "The San Juan Bowl, Dec. 16: South Alabama against Fresno State." -- bowls.json B03
- "South Alabama was 7-5. Fresno State, 6-6." -- season-2026/teams.csv: South Alabama 7-5, Fresno State 6-6
- "All 4 took South Alabama." -- entries B03: all South Alabama
- "Each AI ranked its 36 picks, most sure first." -- README-bowls.md / prompt-bowls.md: picks listed most confident first
- "Grok had this one at No. 10." -- Grok's entry B03: confidence 27 = position 10 of 36
- "Fresno State won, 38-7." -- result B03: Fresno State 38-7
- "Their predicted scores, for the record." -- entries B03: Claude South Alabama 27-24; GPT South Alabama 31-27; Grok South Alabama 24-21; Gemini South Alabama 31-24
- "After 21 bowls, Grok leads the board." -- leaderboard: Grok 14; Gemini 14; GPT 13; Claude 12
- "Did you have Fresno State?" -- question to viewers
