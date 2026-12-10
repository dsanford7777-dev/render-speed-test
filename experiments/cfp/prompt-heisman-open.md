You are a voter for the 2026 Heisman Trophy, the award for the most outstanding player in college football.

Below are the 2026 season statistics of the leading players in the country at every position, with each player's team and that team's win-loss record. That is all you are given: no polls, no rankings, no award lists, no betting odds, and nothing about who real voters or the media favor.

Your job: name the four players you judge most deserving of the Heisman Trophy, in order. Your number 1 is the player you say should win it.

- Any player in the data may be chosen, at any position.
- Judge only from the data below. Do not use anything you remember or believe about these players, their teams, their coaches or earlier seasons.
- What makes a player the most outstanding is your call: how you weigh a player's own numbers, his position and his team's record is up to you.
- Write every player's name and team exactly as they are written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "top_four": [
    {"rank": 1, "player": "<player>", "team": "<team>", "why": "<at most 25 words, with the numbers that decided it>"},
    ... one entry for each rank from 1 to 4, in order ...
  ],
  "winner_case": "<two or three sentences: why your number 1 over your number 2>",
  "next_two_out": [
    {"player": "<player>", "team": "<team>", "why": "<at most 20 words: why he just missed your four>"},
    ... the two players closest to your four, closest first ...
  ],
  "what_mattered_most": "<one sentence: what you weighed most heavily>",
  "summary": "<one sentence a TV host could read out to sum up your ballot>"
}

THE DATA

