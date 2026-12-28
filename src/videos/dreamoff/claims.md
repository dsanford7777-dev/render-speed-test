# Lamar on 2005 USC v Vick on 2020 Alabama: where each line comes from

Run `dreamoff-1` (Dec 28, 2026; 36 of 36 answers valid): `experiments/runs/dreamoff-1/`. Four models, three rounds, three tries each,
so 12 picks a round. Player and team numbers, sources and the assumptions (2016 Jackson, 1999 Vick, 2021 Georgia as the
shared defense): `experiments/cfp/README-dreamoff.md`. Simulator: `experiments/cfp/dreamoff_baseline.py`, seeds 0-1999.

| Round | USC quarterback, picks, average points | Alabama quarterback, picks, average points |
|---|---|---|
| post | Jackson, 8, 29.3 | Vick, 4, 27.75 |
| swap | Vick, 1, 27.75 | Jackson, 11, 32.0 |
| real | Leinart, 1, 26.4 | Jones, 11, 30.75 |

0. Post 8-4; swap 11-1 for the team with Jackson.
1. Georgia 2021: 10.2 points allowed a game. Jackson won the 2016 Heisman. Vick's 1999 was his redshirt freshman season.
2. Vick's 20 is his official 1999 total, before the Sugar Bowl. Gemini post: USC on all three tries. Try 1: "2016 Lamar Jackson was a far more prolific passer and rusher than 1999 Vick, and pairing him with Reggie Bush stresses Georgia's elite front seven." Jackson 30 passing + 21 rushing = 51; Vick 12 + 8 = 20. Labels: Bush 16 + White 24 = 40 rushing touchdowns; Smith 23 receiving, Harris 26 rushing.
3. Claude post: Alabama, USC, Alabama; both Alabama reasons open with Smith's 15.9-yard average. Smith 23 receiving touchdowns.
4. 8 + 11 = 19 of 24. The one swap vote for USC: Grok, try 3.
5. Real 11-1. Alabama points 30.75 with Jones v 27.75 with Vick = 3.0. The gap is smaller than the spread between tries (rule set before the run), so the line calls it small.
6. Jones 2020: 311 of 402 (77.4%), 41 touchdowns, 4 interceptions. Claude, real, try 1: "Jones almost never turns it over, ..."
7. USC picks: Leinart 1 (GPT, try 1), Vick 1, Jackson 8.
8. Highest score in 36 answers: 38 (Gemini, swap, try 3; Grok, real, try 3). Simulator, the real 2005 USC and 2020 Alabama offenses v 2021 Georgia: 50 or more in 57 and 41 of 2,000 games (2.9% and 2.0%).

Jersey numbers: Jackson 8, Vick 7, Leinart 11, White 21, Bush 5, Smith 6, Harris 22, Jones 10.

Not used: Grok's 50+ chances of 50-75% in three answers whose own scores were under 50; GPT's one-word reason (real, try 2).
