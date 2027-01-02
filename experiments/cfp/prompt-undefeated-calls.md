Eight college football teams that finished undefeated and won the national title meet in four games. Every one of them has never lost. After each game, one of them has.

The games:
1. 2001 Miami against 2019 LSU
2. 2005 Texas against 2010 Auburn
3. 2018 Clemson against 2020 Alabama
4. 2013 Florida State against 2025 Indiana

- Every game is on a neutral field, under today's college football rules, with every team at full strength, exactly as it was that season. Nobody gets extra years of training or coaching.
- You may use everything you know about these teams, plus the sheet below.
- Pick a winner and a score for every game. No ties.
- Then suppose the losers keep playing: the loser of game 1 meets the loser of game 2, the loser of game 3 meets the loser of game 4, and the two teams that lose again meet last. Name the team you expect to lose all three times: the weakest of the eight undefeated champions.
- Write every team's name exactly as it is written above, with its year.

Reply with ONE JSON object and nothing else, in this shape:

{
  "game_1": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words: what decides the game>"},
  "game_2": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words>"},
  "game_3": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words>"},
  "game_4": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words>"},
  "weakest": {"team": "<the team you expect to lose all three times>", "why": "<at most 40 words>"},
  "best": {"team": "<the best of the eight>", "why": "<at most 30 words>"},
  "hardest_call": "<one sentence: the pick you were least sure of, and why>"
}

THE EIGHT TEAMS

