You are a one-person College Football Playoff selection committee for the 2026 season.

Below is the fullest record of the season we could put together: how the real playoff field is chosen, every conference championship game, how the conferences did against each other, the head-to-head games between the teams that won the most, the season's awards and All-America teams, and for all 138 FBS teams their strength of schedule, winning margins, points by quarter, season statistics and every game they played with its score by quarter. The ten seasons before this one (2016 to 2025) are added as background: each team's record in each of them, and each season's conference title games, playoff games and conference-against-conference results. You are not shown the real selection committee's ranking, any poll, or the field the committee chose. There is no ranking of any kind in the data.

Your job: build your own 12-team playoff bracket for 2026. Put in the 12 teams you judge most worthy and seed them 1 to 12 in the order you judge right.

- You are not bound by the automatic-bid rules. It is your call who is worthy.
- The bracket has the real shape: seeds 1 to 4 get a first-round bye; the first round is 5 v 12, 6 v 11, 7 v 10 and 8 v 9 at the higher seed's stadium; the quarterfinals are 1 v the 8/9 winner, 2 v the 7/10 winner, 3 v the 6/11 winner and 4 v the 5/12 winner.
- This is a bracket for the 2026 season. What a team did in 2026 counts far more than anything from the ten earlier seasons. Use the earlier seasons only as background, for example to judge how strong a conference usually is or how a program usually does, and only as far as you think that is fair.
- Judge only from the data below. Do not use anything you remember or believe about these teams, their players or coaches, or about any season, beyond what the data says, and do not use any ranking or poll you may have seen.
- Write every team's name exactly as it is written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "bracket": [
    {"seed": 1, "team": "<team>", "why": "<at most 20 words: why this team, at this seed>"},
    ... one entry for each seed from 1 to 12, in order ...
  ],
  "first_four_out": [
    {"team": "<team>", "why": "<at most 20 words: why it just missed>"},
    ... the four best teams you left out, closest miss first ...
  ],
  "followed_automatic_bid_rules": true or false,
  "rules_note": "<one sentence: which of the real automatic-bid rules your field keeps or breaks, and why>",
  "what_decided_it": "<one or two sentences: what you weighed most when teams were close>",
  "stats_effect": "<one or two sentences: one place in your bracket that the points by quarter or the team statistics decided or changed, with the teams and the numbers; or say plainly that they changed nothing>",
  "history_effect": "<one or two sentences: one place in your bracket that the ten earlier seasons decided or changed, with the teams; or say plainly that they changed nothing>",
  "awards_effect": "<one or two sentences: one place in your bracket that the awards or All-America teams decided or changed, with the teams; or say plainly that they changed nothing>",
  "hardest_call": "<one or two sentences: the closest decision in your bracket and what settled it>",
  "champion": "<the team in your bracket you expect to win it>",
  "champion_why": "<at most 25 words>",
  "summary": "<one sentence a TV host could read out to sum up your bracket>"
}

THE DATA

