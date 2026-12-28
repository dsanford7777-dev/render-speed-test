NOT VERIFIED

Every spoken line is verified. One on-screen label is not ("23 and 26 TDs", claim 14); see Fixes.
Part 1 was recounted from the raw `reply` in all 36 answer files, with each prompt's own letters: tries 1 and 3 show USC as A, try 2 shows Alabama as A. All 36 match `summary.json`. "post / swap / real" are the run's round names. `claims.md` was not read.

## Claims

| # | Claim (as said) | Status | Source (URL) | Note |
|---|---|---|---|---|
| 1 | Lamar has the 2005 USC offense, Vick the 2020 Alabama offense; four AI models took Lamar, 8 picks to 4 | verified | experiments/runs/dreamoff-1/*/post-*.json | GPT 2-1, Grok 2-1, Gemini 3-0 for USC; Claude 1-2 |
| 2 | Swapped, they took Lamar again; Alabama won 11 of 12 | verified | */swap-*.json | |
| 3 | Same defense, 2021 Georgia, for a national title | verified | prompt in every file | |
| 4 | Georgia allowed about 10 points a game (board: 10.2) | verified | https://georgiadogs.com/news/2022/1/21/football-record-recap-for-national-champion-bulldogs | 153 points in 15 games |
| 5 | Lamar's Heisman season, 2016 | verified | https://www.heisman.com/heisman-winners/lamar-jackson/ | At Louisville |
| 6 | Vick's freshman season, 1999 | verified | https://hokiesports.com/news/2025/1/15/virginia-tech-football-vick-named-to-2025-college-football-hall-of-fame-class | Redshirt freshman, at Virginia Tech |
| 7 | Claude, GPT, Grok and Gemini each answered 3 times, 12 picks a matchup | verified | run files | 36 of 36 valid on the first ask |
| 8 | Bush and White on 2005 USC; Smith and Harris on 2020 Alabama | verified | https://www.thescore.com/news/1974243 ; https://cfbstats.com/2020/player/8/1085702/receiving/situational.html ; https://cfbstats.com/2020/player/8/1085706/rushing/split.html | |
| 9 | Gemini picked USC all 3 times | verified | gemini-4-hydrogen/post-1..3.json | |
| 10 | Gemini called Lamar "a far more prolific passer and rusher" | verified | gemini-4-hydrogen/post-1.json | Exact words; it goes on "than 1999 Vick" |
| 11 | Lamar had 51 touchdowns, passing and running | verified | https://www.heisman.com/heisman-winners/lamar-jackson/ | 30 + 21 |
| 12 | Vick had 20 | verified | https://hokiesports.com/news/2025/1/15/virginia-tech-football-vick-named-to-2025-college-football-hall-of-fame-class | 12 + 8, the official season total, which leaves out bowls (https://en.wikipedia.org/wiki/1999_Virginia_Tech_Hokies_football_team). He threw one and ran for one in the Sugar Bowl (https://en.wikipedia.org/wiki/2000_Sugar_Bowl), so 22 with it |
| 13 | Bush + White: 40 rushing TDs | verified | https://www.thescore.com/news/1974243 ; https://en.wikipedia.org/wiki/Reggie_Bush ; https://en.wikipedia.org/wiki/LenDale_White | 16 + 24, Rose Bowl included. USC's own page has Bush at 15 rushing TDs on 187 carries, against 200 carries and 16 in the others (https://usctrojans.com/sports/football/roster/reggie-bush/1799); the gap looks like the bowl game |
| 14 | Label: Smith + Harris, "23 and 26 TDs" | wrong | https://cfbstats.com/2020/player/8/1085706/index.html | 26 is Harris's rushing touchdowns only. He caught 4 more, 30 in all. Smith's 23 is receiving only; he also ran for at least one (https://en.wikipedia.org/wiki/DeVonta_Smith) |
| 15 | Only Claude leaned toward Vick's team, 2 of 3 (Vick, Lamar, Vick) | verified | claude-haiku-5-5/post-1..3.json | |
| 16 | Both times its reason started with DeVonta Smith | verified | claude-haiku-5-5/post-1.json, post-3.json | Both open with "Smith's 15.9-yard catch..." |
| 17 | Smith caught 23 touchdowns that year | verified | https://cfbstats.com/2020/player/8/1085702/receiving/situational.html | |
| 18 | Both rounds: Lamar's team won 19 of 24 | verified | run files | 8 + 11 |
| 19 | The one swap vote for Vick came from Grok | verified | grok-4-7/swap-3.json | USC 37, Alabama 31 |
| 20 | The real quarterbacks were Matt Leinart and Mac Jones | verified | https://en.wikipedia.org/wiki/Matt_Leinart ; https://cfbstats.com/2020/player/8/1085703/passing/split.html | |
| 21 | Alabama with Jones won 11 of 12; with Vick it had won 4 | verified | */real-*.json, */post-*.json | GPT's try 1 is the one USC vote |
| 22 | On average, 3 more points for Alabama with Jones | verified | same | 30.75 against 27.75, exactly 3.00 |
| 23 | Their guesses move more than that from one try to the next | verified | all files | True on average, not always. Same model, same team, same round: high minus low averages 6.5 points; try to next try averages 4.4. Gemini gave the same score all three times in two of the three rounds |
| 24 | Jones completed 77% with 4 interceptions; board: 41 TDs | verified | https://cfbstats.com/2020/player/8/1085703/passing/split.html | 311 of 402, 77.4%, 41 touchdown passes, 4 interceptions |
| 25 | Claude wrote that he "almost never turns it over" | verified | claude-haiku-5-5/real-1.json | "Jones almost never turns it over" |
| 26 | USC won once with Leinart, once with Vick, 8 times with Lamar, the only one who made USC the favorite | verified | run files | 1, 1 and 8 of 12 |
| 27 | Nobody called 50; highest score in all 36 answers was 38 | verified | run files | 38 twice: Gemini swap 3, Grok real 3, both for Alabama. The models did give 50 a chance, up to 40% (Claude, post 1) |
| 28 | Own simulator, the 2 real teams, 2,000 games each against that defense, 50 less than 3% of the time | verified | experiments/cfp/dreamoff_baseline.py, rerun Dec 28 2026 (2 seconds) | USC 57 of 2,000 (2.85%), Alabama 41 of 2,000 (2.05%) |
| 29 | Jersey numbers: Lamar 8, Vick 7, Leinart 11, Bush 5, White 21, Jones 10, Smith 6, Harris 22, Georgia 99 and 17 | verified | https://gocards.com/news/2021/10/16/football-uofl-to-retire-lamar-jacksons-no-8-jersey ; hokiesports page in 6 ; https://en.wikipedia.org/wiki/Matt_Leinart ; https://usctrojans.com/sports/football/roster/reggie-bush/1799 ; https://usctrojans.com/sports/football/roster/lendale-white/1818 ; cfbstats pages in 8 and 20 ; https://georgiadogs.com/news/2022/1/4/football-game-notes-georgia-looks-for-revenge-in-national-championship | 99 and 17 were Jordan Davis and Nakobe Dean |
| 30 | Next: 16 most electrifying players, ranked | verified | experiments/cfp/README-electric.md | A plan, not a fact: 16 players, each AI ranks all 16 |

## On-screen text

| Text | Status | Claim # |
|---|---|---|
| LAMAR ON USC | verified | 1 |
| 2005 offense | verified | 1 |
| VICK ON BAMA | verified | 1 |
| 2020 offense | verified | 1 |
| CLAUDE\|GPT\|GROK\|GEMINI | verified | 7 |
| SWAPPED | verified | 2 |
| Vick to USC, Lamar to Bama | verified | 2 |
| LAMAR AGAIN | verified | 2 |
| 11 of 12 | verified | 2 |
| SAME DEFENSE | verified | 3 |
| 2021 Georgia | verified | 3 |
| 2016 | verified | 5 |
| Lamar's Heisman year | verified | 5 |
| 1999 | verified | 6 |
| Vick as a freshman | verified | 6 |
| LAMAR | verified | 1 |
| with 2005 USC | verified | 1 |
| BUSH + WHITE | verified | 8 |
| 40 rushing TDs | verified | 13 |
| VICK | verified | 1 |
| with 2020 Alabama | verified | 1 |
| SMITH + HARRIS | verified | 8 |
| 23 and 26 TDs | wrong | 14 |
| GEMINI | verified | 9 |
| USC, 3 OF 3 | verified | 9 |
| 20 TDs | verified | 12 |
| Vick, 1999 | verified | 12 |
| CLAUDE | verified | 15 |
| DEVONTA SMITH | verified | 16 |
| Claude's 1st reason | verified | 16 |
| 23 TDs | verified | 17 |
| receiving, 2020 | verified | 17 |
| LAMAR OR USC? | verified | 1 |
| VICK + BUSH | verified | 2 |
| 2005 USC | verified | 2 |
| LAMAR + SMITH | verified | 2 |
| 2020 Alabama | verified | 2 |
| GROK | verified | 19 |
| 1 VOTE FOR VICK | verified | 19 |
| LOOK AWAY | verified | 21 |
| THE REAL QBs | verified | 20 |
| Leinart and Jones | verified | 20 |
| +3 POINTS | verified | 22 |
| v Vick, on average | verified | 22 |
| A SMALL GAP | verified | 23 |
| WHY JONES? | verified | 24 |
| 8 OF 12 | verified | 26 |
| only with Lamar | verified | 26 |
| 50 POINTS? | verified | 27 |
| on Georgia | verified | 27 |
| NOBODY | verified | 27 |
| LAMAR OR VICK? | verified | 1 |
| JONES OR VICK? | verified | 21 |
| at Alabama | verified | 21 |
| NEXT: ALL 16 | verified | 30 |

Text painted on the boards (not in `ITEMS`): all of it matches the claims above, including the three ballot boards, "10.2 POINTS", 51 and 20, Claude's tries, 19 OF 24, Alabama's 11 and 4, Jones's line, USC's 1, 1 and 8, 38, 2,000 GAMES, 57 and 41 OF 2,000, UNDER 3%, and both quotes.

## Fixes

- Claim 14, label "23 and 26 TDs": say which kind, e.g. "23 caught, 26 rushed". Harris scored 30 in all (https://cfbstats.com/2020/player/8/1085706/index.html). No audio change: the line only names the two players.
