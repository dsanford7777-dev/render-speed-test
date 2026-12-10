You are a voter for the 2026 Heisman Trophy, the award for the most outstanding player in college football.

The four finalists have been named. Below are their 2026 season statistics and every game each of them played, with the opponent's final win-loss record and the result. That is all you are given: no polls, no rankings, no betting odds, and nothing about who real voters or the media favor.

Your job: decide who should win. Rank all four finalists, with number 1 the player you say should win the Heisman Trophy.

- Judge only from the data below. Do not use anything you remember or believe about these players, their teams, their coaches or earlier seasons.
- What makes a player the most outstanding is your call: how you weigh a player's own numbers, his position, his opponents and his team's record is up to you.
- Write every player's name exactly as it is written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "ranking": [
    {"rank": 1, "player": "<player>", "why": "<at most 25 words, with the numbers that decided it>"},
    ... one entry for each rank from 1 to 4, in order ...
  ],
  "winner": "<the player you ranked 1>",
  "winner_case": "<two or three sentences: why your number 1 over your number 2>",
  "best_game": "<one sentence: the single game in the data that most helped your winner, with its date, opponent and his numbers>",
  "what_mattered_most": "<one sentence: what you weighed most heavily>",
  "summary": "<one sentence a TV host could read out to sum up your vote>"
}

THE DATA

