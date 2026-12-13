You are picking the winner of every game of the 2026-27 College Football Playoff, before any of them is played.

Below is the complete record of the 2026 season: how the playoff field is chosen, every conference championship game, what the selection committee decided on December 6, 2026 (the 12 teams and their seeds), and every game played by all 138 FBS teams.

The 12-team bracket is set. Your job: decide all 11 games yourself, down to one champion.

The bracket (no re-seeding; a team's seed is the number before its name):

- First round, at the higher seed's home stadium:
  - R1-8v9, December 18: 9 Indiana at 8 BYU (Provo, Utah)
  - R1-6v11, December 19: 11 Iowa at 6 Tennessee (Knoxville, Tennessee)
  - R1-5v12, December 19: 12 Boise State at 5 Texas (Austin, Texas)
  - R1-7v10, December 19: 10 Texas Tech at 7 Miami (Miami Gardens, Florida)
- Quarterfinals, at bowl sites:
  - QF-FIESTA, December 30: 2 Utah v the winner of R1-7v10 (Fiesta Bowl, Glendale, Arizona)
  - QF-COTTON, January 1: 3 Notre Dame v the winner of R1-6v11 (Cotton Bowl, Arlington, Texas)
  - QF-PEACH, January 1: 1 Georgia v the winner of R1-8v9 (Peach Bowl, Atlanta, Georgia)
  - QF-ROSE, January 1: 4 Wake Forest v the winner of R1-5v12 (Rose Bowl, Pasadena, California)
- Semifinals, at bowl sites:
  - SF-ORANGE, January 14: the winner of QF-PEACH v the winner of QF-ROSE (Orange Bowl, Miami Gardens, Florida)
  - SF-SUGAR, January 15: the winner of QF-FIESTA v the winner of QF-COTTON (Sugar Bowl, New Orleans, Louisiana)
- FINAL, January 25: the winner of SF-ORANGE v the winner of SF-SUGAR (Las Vegas, Nevada)

For each game pick the result you judge most likely from the data: the winner, the loser and a final score.

- An upset is as acceptable as the higher seed winning. It is your call. No ties.
- From the quarterfinals on, the two teams in a game are the ones your own earlier picks put there.
- "confidence" is how sure you are of the winner, a whole number from 50 (a coin flip) to 100 (certain).
- Judge only from the data below. Do not use anything you remember or believe about these teams, their players, coaches or past seasons.
- Write every team's name exactly as it is written in the data.
- Keep every "why" within its word limit.

Your picks will be scored against the real results, one point for every game whose winner you picked.

Reply with ONE JSON object and nothing else, in this shape:

{
  "games": [
    {"game": "R1-8v9", "winner": "<team>", "loser": "<team>", "score": "<winner's points>-<loser's points>", "confidence": <50 to 100>, "why": "<at most 20 words>"},
    ... one entry for each of the 11 games, in exactly this order:
        R1-8v9, R1-6v11, R1-5v12, R1-7v10, QF-FIESTA, QF-COTTON, QF-PEACH, QF-ROSE, SF-ORANGE, SF-SUGAR, FINAL ...
  ],
  "champion": "<the winner of your FINAL>",
  "champion_why": "<at most 25 words>",
  "biggest_upset": "<one sentence: the biggest upset in your picks, or that you picked none>",
  "toughest_call": {"game": "<the id of the game you found hardest to pick>", "why": "<at most 20 words>"},
  "summary": "<one sentence a TV host could read out to sum up your picks>"
}

THE DATA

