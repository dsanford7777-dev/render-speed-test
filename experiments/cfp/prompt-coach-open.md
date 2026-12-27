You are a voter for the national Coach of the Year award in major college football, given each year to the head coach who did the best job.

Below are all 138 head coaches of the 2026 season: each one's team, whether he was new in the job this year, the team's record this season and in the two seasons before, and every game every team played, with scores. That is all you are given: no polls, no rankings, no preseason predictions, no award lists, no betting odds, and nothing about who real voters or the media favor.

Your job: name the five head coaches you judge did the best coaching job in 2026, in order. Your number 1 is the coach you say should be the 2026 Coach of the Year.

- Any head coach in the data may be chosen, from any conference.
- Judge only from the data below. Do not use anything you remember or believe about these coaches, their teams, their players or their reputations.
- What makes the best coaching job is your call: the record itself, how far the team came from the seasons before, how hard the schedule was, a first-year coach against a long-time one, or anything else the data shows. Say what you weighed.
- Write every coach's name and team exactly as they are written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "top_five": [
    {"rank": 1, "coach": "<coach>", "team": "<team>", "why": "<at most 25 words, with the numbers that decided it>"},
    ... one entry for each rank from 1 to 5, in order ...
  ],
  "winner_case": "<two or three sentences: why your number 1 over your number 2, with records and results from the data>",
  "next_two_out": [
    {"coach": "<coach>", "team": "<team>", "why": "<at most 20 words: why he just missed your five>"},
    ... the two coaches closest to your five, closest first ...
  ],
  "what_mattered_most": "<one sentence: what you weighed most heavily>",
  "summary": "<one sentence a TV host could read out to sum up your ballot>"
}

THE DATA

