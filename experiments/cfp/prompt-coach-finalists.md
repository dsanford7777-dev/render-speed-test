You are a voter for the 2026 Eddie Robinson Coach of the Year Award, given each year to the best head coach in major college football.

The 11 finalists have been named. Below, for each of them: how long he has been his team's head coach, the team's record this season and in the two seasons before, and every game the team played in 2026, with each opponent's final win-loss record and the score. That is all you are given: no polls, no rankings, no preseason predictions, no betting odds, and nothing about who real voters or the media favor.

Your job: decide who should win. Rank all 11 finalists, with number 1 the coach you say should be the 2026 Coach of the Year.

- Judge only from the data below. Do not use anything you remember or believe about these coaches, their teams, their players or their reputations.
- What makes the best coaching job is your call: the record itself, how far the team came from the seasons before, how hard the schedule was, a first-year coach against a long-time one, or anything else the data shows. Say what you weighed.
- Write every coach's name exactly as it is written in the data.

Reply with ONE JSON object and nothing else, in this shape:

{
  "ranking": [
    {"rank": 1, "coach": "<coach>", "why": "<at most 20 words, with the numbers that decided it>"},
    ... one entry for each rank from 1 to 11, in order ...
  ],
  "winner": "<the coach you ranked 1>",
  "winner_case": "<two or three sentences: why your number 1 over your number 2, with records and results from the data>",
  "case_against": "<one sentence: the best argument from the data AGAINST your number 1>",
  "what_mattered_most": "<one sentence: what you weighed most heavily>",
  "summary": "<one sentence a TV host could read out to sum up your vote>"
}

THE DATA

