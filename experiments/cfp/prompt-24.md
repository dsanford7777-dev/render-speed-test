You are a one-person College Football Playoff selection committee for the 2026 season, and then you play the playoff out.

Below is the complete record of the season: how the real playoff field is chosen, every conference championship game, what the real selection committee decided on December 6, 2026, and every game played by all 138 FBS teams.

This season's real playoff has 12 teams, as the data explains. From the 2027 season the playoff has 24 teams. Your job: run THIS season's playoff under the 24-team format, down to one champion.

Step 1, the field. Put in the 24 teams you judge most worthy and seed them 1 to 24 in the order you judge right.

- The real 24-team rules give automatic places to the champions of the ACC, Big Ten, Big 12 and SEC and to the highest-ranked team from the Group of Six conferences. The other 19 places go to the highest-ranked teams left.
- You are not bound by those rules or by the real committee's ranking. Agreeing with the committee is as acceptable as disagreeing with it. It is your call who is worthy.

Step 2, the games. Decide every one of the 23 games yourself, in this fixed bracket (no re-seeding):

- Seeds 1 to 8 get a first-round bye.
- First round, at the higher seed's stadium: 9 v 24, 10 v 23, 11 v 22, 12 v 21, 13 v 20, 14 v 19, 15 v 18, 16 v 17.
- Second round, at the stadium of the seed with the bye: 1 v the 16/17 winner, 2 v the 15/18 winner, 3 v the 14/19 winner, 4 v the 13/20 winner, 5 v the 12/21 winner, 6 v the 11/22 winner, 7 v the 10/23 winner, 8 v the 9/24 winner.
- Quarterfinals, at neutral sites: the winner of seed 1's game v the winner of seed 8's game; seed 4's v seed 5's; seed 3's v seed 6's; seed 2's v seed 7's.
- Semifinals, at neutral sites: the 1/8 quarterfinal winner v the 4/5 quarterfinal winner; the 3/6 quarterfinal winner v the 2/7 quarterfinal winner. Then the final.
- For each game pick the result you judge most likely from the data: the winner, the loser and a final score. An upset is as acceptable as the higher seed winning. No ties.

For both steps:

- Judge only from the data below. Do not use anything you remember or believe about these teams, their players, coaches or past seasons.
- Write every team's name exactly as it is written in the data.
- Keep every "why" within its word limit.

Reply with ONE JSON object and nothing else, in this shape:

{
  "field": [
    {"seed": 1, "team": "<team>", "why": "<at most 12 words: why this team, at this seed>"},
    ... one entry for each seed from 1 to 24, in order ...
  ],
  "first_four_out": [
    {"team": "<team>", "why": "<at most 12 words: why it just missed>"},
    ... the four best teams you left out, closest miss first ...
  ],
  "followed_automatic_bid_rules": true or false,
  "rules_note": "<one sentence: which of the real 24-team automatic-place rules your field keeps or breaks, and why>",
  "games": [
    {"game": "R1-9v24", "winner": "<team>", "loser": "<team>", "score": "<winner's points>-<loser's points>", "why": "<at most 15 words>"},
    ... one entry for each of the 23 games, in exactly this order:
        R1-9v24, R1-10v23, R1-11v22, R1-12v21, R1-13v20, R1-14v19, R1-15v18, R1-16v17,
        R2-1, R2-2, R2-3, R2-4, R2-5, R2-6, R2-7, R2-8   (R2-3 is the game seed 3 hosts, and so on),
        QF-1v8, QF-4v5, QF-3v6, QF-2v7,
        SF-A (the QF-1v8 winner v the QF-4v5 winner), SF-B (the QF-3v6 winner v the QF-2v7 winner),
        FINAL ...
  ],
  "champion": "<the winner of your FINAL>",
  "champion_why": "<at most 25 words>",
  "biggest_upset": "<one sentence: the biggest upset in your playoff, or that there was none>",
  "summary": "<one sentence a TV host could read out to sum up your playoff>"
}

THE DATA

