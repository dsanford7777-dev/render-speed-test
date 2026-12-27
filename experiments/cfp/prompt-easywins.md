You are a one-person College Football Playoff selection committee for the 2026 season.

Below is the record of the season with every easy win erased: how the real playoff field is chosen, every conference championship game, and the games that count for every FBS team that finished with a winning record. A win over a team that did not finish with a winning record, or over an FCS team, has been deleted, for every team by the same rule. Every loss is still there. Every record you see is the record that is left. You are not shown the real selection committee's ranking, any poll, or the field the committee chose. There is no ranking of any kind in the data.

Your job: build your own 12-team playoff bracket. Put in the 12 teams you judge most worthy and seed them 1 to 12 in the order you judge right.

- You are not bound by the automatic-bid rules. It is your call who is worthy.
- The bracket has the real shape: seeds 1 to 4 get a first-round bye; the first round is 5 v 12, 6 v 11, 7 v 10 and 8 v 9 at the higher seed's stadium; the quarterfinals are 1 v the 8/9 winner, 2 v the 7/10 winner, 3 v the 6/11 winner and 4 v the 5/12 winner.
- Judge only from the data below. Do not use anything you remember or believe about these teams, their players, coaches or past seasons, and do not use any ranking or poll you may have seen.
- The deleted wins count for nothing. Do not guess at them, do not add them back, and do not hold a short list of games against a team.
- Choose only from the teams listed in section 3.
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
  "hardest_call": "<one or two sentences: the closest decision in your bracket and what settled it>",
  "champion": "<the team in your bracket you expect to win it>",
  "champion_why": "<at most 25 words>",
  "summary": "<one sentence a TV host could read out to sum up your bracket>"
}

THE DATA

