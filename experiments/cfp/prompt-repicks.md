Before the 2026-27 College Football Playoff began, you picked the winner of all 11 of its games. The first round has now been played. This is your second chance: pick the seven games that are left again.

You are given three things:

1. The four first-round games as they were really played (final scores).
2. The picks you made before the playoff.
3. The same record of the 2026 season you were given then: how the playoff field is chosen, every conference championship game, what the selection committee decided on December 6, 2026 (the 12 teams and their seeds), and every game played by all 138 FBS teams. Nothing in that record is later than December 6, 2026. The four results are the only later facts you have.

THE FIRST ROUND, AS PLAYED

{{RESULTS}}

YOUR PICKS FROM BEFORE THE PLAYOFF

You made these from the same season record. The scores, the confidence numbers and the reasons are your own.

{{YOUR_PICKS}}

THE SEVEN GAMES LEFT

No re-seeding; a team's seed is the number before its name.

{{GAMES}}

For each of the seven games pick the result you now judge most likely: the winner, the loser and a final score.

- You may keep every pick or change any of them. Keeping is not better than changing and changing is not better than keeping. It is your call.
- A quarterfinal is between the two teams named above, whoever your first picks had there.
- From the semifinals on, the two teams in a game are the ones your new picks put there.
- An upset is as acceptable as the higher seed winning. No ties.
- "confidence" is how sure you are of the winner, a whole number from 50 (a coin flip) to 100 (certain).
- Judge only from the four results above and the data below. Do not use anything you remember or believe about these teams, their players, coaches or past seasons.
- Write every team's name exactly as it is written in the data.
- Keep every "why" within its word limit.

Your first picks stay the ones that are scored against the real results. These second-chance picks are reported next to them, and compared with the real results too.

Reply with ONE JSON object and nothing else, in this shape:

{
  "games": [
    {"game": "QF-FIESTA", "winner": "<team>", "loser": "<team>", "score": "<winner's points>-<loser's points>", "confidence": <50 to 100>, "why": "<at most 20 words>"},
    ... one entry for each of the seven games, in exactly this order:
        {{IDS}} ...
  ],
  "champion": "<the winner of your FINAL>",
  "champion_why": "<at most 25 words>",
  "first_round_lesson": "<at most 25 words: what the four results told you, or that they told you nothing>",
  "biggest_change": "<one sentence: the pick you changed that matters most and why you changed it, or that you changed nothing>",
  "toughest_call": {"game": "<the id of the game you found hardest to pick>", "why": "<at most 20 words>"},
  "summary": "<one sentence a TV host could read out to sum up your second-chance picks>"
}

THE DATA

