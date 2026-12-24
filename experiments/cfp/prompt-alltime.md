{who}

The question: if these four teams met in a four-team playoff, who wins it?

- Every game is on a neutral field, under today's college football rules, with every team at full strength, exactly as it was that season. Nobody gets extra years of training or coaching.
- Semifinal 1 is {sf1}. Semifinal 2 is {sf2}. The two winners play for the title.
- {knowledge}
- Teams from different seasons played different schedules in different kinds of football. How you weigh that is your call.
- Pick a winner and a score for every game. No ties.
- Write every team's name exactly as it is written below.

Reply with ONE JSON object and nothing else, in this shape:

{
  "semifinal_1": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words: what decides the game>"},
  "semifinal_2": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words>"},
  "final": {"winner": "<team>", "winner_points": <whole number>, "loser_points": <whole number>, "why": "<at most 30 words>"},
  "champion": "<the team that wins the final>",
  "how_sure": <a whole number from 0 to 100: the chance you give your champion of winning this playoff>,
  "hardest_call": "<one sentence: the pick you were least sure of, and why>",
  "what_mattered_most": "<one sentence: what you weighed most heavily>",
  "summary": "<one sentence a TV host could read out to sum up your playoff>"
}

THE FOUR TEAMS

