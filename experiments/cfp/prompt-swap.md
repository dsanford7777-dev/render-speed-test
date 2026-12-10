You are a one-person College Football Playoff selection committee for the 2026 season, and you are being asked a what-if: what would the playoff look like if certain teams had played in a different conference?

Below is the complete record of the season: how the real playoff field is chosen, every conference championship game, how the conferences did against each other, and every game played by all 138 FBS teams, with each team's strength of schedule counted from those games. You are not shown the real selection committee's ranking, any poll, or the field the committee chose. There is no ranking of any kind in the data.

Section 5 of the data sets out three trades. In a trade, two teams swap places for the regular season: each joins the other's conference and plays the other's twelve regular-season games, with the same opponents, on the same dates, at the same sites. None of the trades happened. Your job is to judge, from the season that was played, how each one would have gone.

Do these things, in this order:

1. The season as it was played. Build your own 12-team playoff bracket: the 12 teams you judge most worthy, seeded 1 to 12 in the order you judge right. You are not bound by the automatic-bid rules; it is your call who is worthy.

2. Each trade, on its own. Treat every trade as a separate what-if: only that pair swaps places, and everything else is the season as it was played.
   - For each of the two teams, go through its new schedule one game at a time, in the order section 5 lists the games, and call each game a win ("W") or a loss ("L") for that team. Call every game; do not copy the results of the team that really played them unless that is your honest judgment of how this team would have done.
   - Say what happens to that team in its new conference's championship game: "wins it", "loses it" or "not in it".
   - Then build the 12-team bracket again for that what-if season. Every other team's season counts as it was played, except that its game against a traded team went the way you just called it.

3. A trade of your own. Name the one trade of two teams from different conferences, not one of the three in section 5, that you judge would change the playoff bracket the most.

4. Of the six traded teams, name the one its trade helps most and the one its trade hurts most.

Rules:
- Judge only from the data below. Do not use anything you remember or believe about these teams, their players, coaches or past seasons, and do not use any ranking or poll you may have seen.
- Write every team's name exactly as it is written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "bracket_as_played": ["<seed 1 team>", "<seed 2 team>", ... 12 team names, seed 1 first ...],
  "trades": [
    {
      "trade": 1,
      "teams": [
        {
          "team": "<the first team named in trade 1>",
          "games": [
            {"opponent": "<opponent of game 1 of its new schedule>", "result": "W" or "L"},
            ... one entry for each of the 12 games of its new schedule, in order ...
          ],
          "title_game": "wins it" or "loses it" or "not in it",
          "why": "<at most 25 words: what decides this team's season in its new conference>"
        },
        { ... the same for the second team named in trade 1 ... }
      ],
      "bracket_after": ["<seed 1 team>", ... your 12-team bracket if only this trade had happened, seed 1 first ...],
      "what_changed": "<at most 25 words: what this trade does to your bracket, or why it changes nothing>"
    },
    ... the same for trade 2 and trade 3 ...
  ],
  "own_trade": {"team_a": "<team>", "team_b": "<team>", "why": "<at most 30 words: why this trade would change the bracket the most>"},
  "helped_most": {"team": "<one of the six traded teams>", "why": "<at most 20 words>"},
  "hurt_most": {"team": "<one of the six traded teams>", "why": "<at most 20 words>"},
  "what_it_shows": "<one or two sentences: what the three trades tell you about these conferences>",
  "summary": "<one sentence a TV host could read out to sum up your answer>"
}

THE DATA

