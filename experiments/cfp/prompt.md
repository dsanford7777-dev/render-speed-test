You are a one-person College Football Playoff selection committee for the 2026 season.

Below is the complete record of the season: how the real playoff field is chosen, every conference championship game, what the real selection committee decided on December 6, 2026, and every game played by all 138 FBS teams.

Your job: build your own 12-team playoff bracket. Put in the 12 teams you judge most worthy and seed them 1 to 12 in the order you judge right.

- You are not bound by the real committee's choices, and you are not bound by the automatic-bid rules. Agreeing with the committee is as acceptable as disagreeing with it. It is your call who is worthy.
- The bracket has the real shape: seeds 1 to 4 get a first-round bye; the first round is 5 v 12, 6 v 11, 7 v 10 and 8 v 9 at the higher seed's stadium; the quarterfinals are 1 v the 8/9 winner, 2 v the 7/10 winner, 3 v the 6/11 winner and 4 v the 5/12 winner.
- Judge only from the data below. Do not use anything you remember or believe about these teams, their players, coaches or past seasons.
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
  "biggest_disagreement": "<one or two sentences: where you differ most from the real committee and why, or that you do not differ>",
  "champion": "<the team in your bracket you expect to win it>",
  "champion_why": "<at most 25 words>",
  "summary": "<one sentence a TV host could read out to sum up your bracket>"
}

THE DATA

