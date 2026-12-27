You are entering a bowl pick'em: pick the winner of every one of the 36 bowl games of the 2026-27 college football season. None of them has been played yet. Your picks will be scored against the real results as the games are played.

Below are the 36 matchups and every game both teams played in the 2026 season. That is all you are given: no polls, no rankings, no betting lines, and nothing about injuries, coaching changes, players sitting out, or what the media and fans expect.

Your job: for every bowl, name the winner and the loser and give a final score.

- Judge only from the data below. Do not use anything you remember or believe about these teams, their history, their conferences or their reputation.
- How you weigh the results is your call: records, who each team beat and lost to, margins, how the season ended, where the game is played, or anything else the data shows. Say what you weighed.
- List your 36 picks in order of confidence: the game you are most sure of first, the game you are least sure of last. Every bowl appears exactly once.
- Scoring: 1 point for every winner you get right. Ties are broken by confidence points: a correct pick is worth 36 points if it is first in your list, 35 if second, and so on down to 1 for the last.
- Write every bowl id (B01 to B36) and every team's name exactly as they are written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "picks": [
    {"bowl": "<bowl id>", "winner": "<team>", "loser": "<team>", "score": "<winner's points>-<loser's points>", "why": "<at most 20 words, with the results that decided it>"},
    ... one entry for each of the 36 bowls, most confident first ...
  ],
  "upset_special": {"bowl": "<bowl id>", "team": "<the one team you picked to win that most people, going by the records, would not expect to win>", "why": "<at most 25 words>"},
  "closest_game": {"bowl": "<the bowl you expect to be the closest game>", "why": "<at most 25 words>"},
  "how_i_picked": "<one or two sentences: what you weighed most heavily>",
  "summary": "<one sentence a TV host could read out to sum up your picks>"
}

THE DATA

