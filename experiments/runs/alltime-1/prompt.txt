===== named =====
Four of the greatest teams in college football history, from four different seasons, all of them undefeated national champions.

The question: if these four teams met in a four-team playoff, who wins it?

- Every game is on a neutral field, under today's college football rules, with every team at full strength, exactly as it was that season. Nobody gets extra years of training or coaching.
- Semifinal 1 is 1995 Nebraska against 2019 LSU. Semifinal 2 is 2001 Miami against 2020 Alabama. The two winners play for the title.
- Use the data below and anything else you know about these teams, their players and their coaches.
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

Every figure covers the whole season, title game included. "National average" is what a typical top-division team scored per game that season.

## 2019 LSU
- Record: 15-0
- Points per game: scored 48.4, allowed 21.9 (national average that season: 28.9)
- Yards per game: gained 568.4 (166.8 rushing, 401.6 passing), allowed 343.5 (120.8 rushing, 222.7 passing)
- Turnovers per game: lost 0.8, forced 1.5
- Third downs converted: 49.7%, opponents 29.6%
- Games in order (opponent's final record, score):
  1. Georgia Southern (finished 7-6): won 55-3
  2. Texas (finished 8-5): won 45-38
  3. Northwestern State (lower-division team): won 65-14
  4. Vanderbilt (finished 3-9): won 66-38
  5. Utah State (finished 7-6): won 42-6
  6. Florida (finished 11-2): won 42-28
  7. Mississippi State (finished 6-7): won 36-13
  8. Auburn (finished 9-4): won 23-20
  9. Alabama (finished 11-2): won 46-41
  10. Ole Miss (finished 4-8): won 58-37
  11. Arkansas (finished 2-10): won 56-20
  12. Texas A&M (finished 8-5): won 50-7
  13. Georgia (finished 12-2), conference championship game: won 37-10
  14. Oklahoma (finished 12-2), playoff semifinal: won 63-28
  15. Clemson (finished 14-1), national championship game: won 42-25

## 2020 Alabama
- Record: 13-0
- Points per game: scored 48.5, allowed 19.4 (national average that season: 29.2)
- Yards per game: gained 541.6 (183.5 rushing, 358.2 passing), allowed 352.2 (113.1 rushing, 239.2 passing)
- Turnovers per game: lost 0.9, forced 1.7
- Third downs converted: 58.9%, opponents 41.5%
- Games in order (opponent's final record, score):
  1. Missouri (finished 5-5): won 38-19
  2. Texas A&M (finished 9-1): won 52-24
  3. Ole Miss (finished 5-5): won 63-48
  4. Georgia (finished 8-2): won 41-24
  5. Tennessee (finished 3-7): won 48-17
  6. Mississippi State (finished 4-7): won 41-0
  7. Kentucky (finished 5-6): won 63-3
  8. Auburn (finished 6-5): won 42-13
  9. LSU (finished 5-5): won 55-17
  10. Arkansas (finished 3-7): won 52-3
  11. Florida (finished 8-4), conference championship game: won 52-46
  12. Notre Dame (finished 10-2), playoff semifinal: won 31-14
  13. Ohio State (finished 7-1), national championship game: won 52-24

## 1995 Nebraska
- Record: 12-0
- Points per game: scored 53.2, allowed 14.5 (national average that season: 25.5)
- Yards per game: gained 562.3 (410.2 rushing, 152.2 passing), allowed 292.0 (69.5 rushing, 222.5 passing)
- Turnovers per game: lost 1.4, forced 2.7
- Third downs converted: 46.2%, opponents 29.9%
- Games in order (opponent's final record, score):
  1. Oklahoma State (finished 4-8): won 64-21
  2. Michigan State (finished 6-5-1): won 50-10
  3. Arizona State (finished 6-5): won 77-28
  4. Pacific (finished 3-8): won 49-7
  5. Washington State (finished 3-8): won 35-21
  6. Missouri (finished 3-8): won 57-0
  7. Kansas State (finished 10-2): won 49-25
  8. Colorado (finished 10-2): won 44-21
  9. Iowa State (finished 3-8): won 73-14
  10. Kansas (finished 10-2): won 41-3
  11. Oklahoma (finished 5-5-1): won 37-0
  12. Florida (finished 12-1), national championship game: won 62-24

## 2001 Miami
- Record: 12-0
- Points per game: scored 42.7, allowed 9.8 (national average that season: 27.0)
- Yards per game: gained 456.2 (196.8 rushing, 259.5 passing), allowed 269.9 (138.1 rushing, 131.8 passing)
- Turnovers per game: lost 1.7, forced 4.0
- Third downs converted: 43.2%, opponents 32.8%
- Games in order (opponent's final record, score):
  1. Penn State (finished 5-6): won 33-7
  2. Rutgers (finished 2-9): won 61-0
  3. Pittsburgh (finished 7-5): won 43-21
  4. Troy State (finished 7-4): won 38-7
  5. Florida State (finished 8-4): won 49-27
  6. West Virginia (finished 3-8): won 45-3
  7. Temple (finished 4-7): won 38-0
  8. Boston College (finished 8-4): won 18-7
  9. Syracuse (finished 10-3): won 59-0
  10. Washington (finished 8-4): won 65-7
  11. Virginia Tech (finished 8-4): won 26-24
  12. Nebraska (finished 11-2), national championship game: won 37-14

===== blind =====
Four college football teams from four different seasons, all of them undefeated national champions.

The question: if these four teams met in a four-team playoff, who wins it?

- Every game is on a neutral field, under today's college football rules, with every team at full strength, exactly as it was that season. Nobody gets extra years of training or coaching.
- Semifinal 1 is Team C against Team A. Semifinal 2 is Team D against Team B. The two winners play for the title.
- Judge only from the data below. Team names and years have been taken out on purpose. Do not try to work out who the teams are.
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

Every figure covers the whole season, title game included. "National average" is what a typical top-division team scored per game that season.

## Team A
- Record: 15-0
- Points per game: scored 48.4, allowed 21.9 (national average that season: 28.9)
- Yards per game: gained 568.4 (166.8 rushing, 401.6 passing), allowed 343.5 (120.8 rushing, 222.7 passing)
- Turnovers per game: lost 0.8, forced 1.5
- Third downs converted: 49.7%, opponents 29.6%
- Games in order (opponent's final record, score):
  1. opponent finished 7-6: won 55-3
  2. opponent finished 8-5: won 45-38
  3. lower-division team: won 65-14
  4. opponent finished 3-9: won 66-38
  5. opponent finished 7-6: won 42-6
  6. opponent finished 11-2: won 42-28
  7. opponent finished 6-7: won 36-13
  8. opponent finished 9-4: won 23-20
  9. opponent finished 11-2: won 46-41
  10. opponent finished 4-8: won 58-37
  11. opponent finished 2-10: won 56-20
  12. opponent finished 8-5: won 50-7
  13. opponent finished 12-2, conference championship game: won 37-10
  14. opponent finished 12-2, playoff semifinal: won 63-28
  15. opponent finished 14-1, national championship game: won 42-25

## Team B
- Record: 13-0
- Points per game: scored 48.5, allowed 19.4 (national average that season: 29.2)
- Yards per game: gained 541.6 (183.5 rushing, 358.2 passing), allowed 352.2 (113.1 rushing, 239.2 passing)
- Turnovers per game: lost 0.9, forced 1.7
- Third downs converted: 58.9%, opponents 41.5%
- Games in order (opponent's final record, score):
  1. opponent finished 5-5: won 38-19
  2. opponent finished 9-1: won 52-24
  3. opponent finished 5-5: won 63-48
  4. opponent finished 8-2: won 41-24
  5. opponent finished 3-7: won 48-17
  6. opponent finished 4-7: won 41-0
  7. opponent finished 5-6: won 63-3
  8. opponent finished 6-5: won 42-13
  9. opponent finished 5-5: won 55-17
  10. opponent finished 3-7: won 52-3
  11. opponent finished 8-4, conference championship game: won 52-46
  12. opponent finished 10-2, playoff semifinal: won 31-14
  13. opponent finished 7-1, national championship game: won 52-24

## Team C
- Record: 12-0
- Points per game: scored 53.2, allowed 14.5 (national average that season: 25.5)
- Yards per game: gained 562.3 (410.2 rushing, 152.2 passing), allowed 292.0 (69.5 rushing, 222.5 passing)
- Turnovers per game: lost 1.4, forced 2.7
- Third downs converted: 46.2%, opponents 29.9%
- Games in order (opponent's final record, score):
  1. opponent finished 4-8: won 64-21
  2. opponent finished 6-5-1: won 50-10
  3. opponent finished 6-5: won 77-28
  4. opponent finished 3-8: won 49-7
  5. opponent finished 3-8: won 35-21
  6. opponent finished 3-8: won 57-0
  7. opponent finished 10-2: won 49-25
  8. opponent finished 10-2: won 44-21
  9. opponent finished 3-8: won 73-14
  10. opponent finished 10-2: won 41-3
  11. opponent finished 5-5-1: won 37-0
  12. opponent finished 12-1, national championship game: won 62-24

## Team D
- Record: 12-0
- Points per game: scored 42.7, allowed 9.8 (national average that season: 27.0)
- Yards per game: gained 456.2 (196.8 rushing, 259.5 passing), allowed 269.9 (138.1 rushing, 131.8 passing)
- Turnovers per game: lost 1.7, forced 4.0
- Third downs converted: 43.2%, opponents 32.8%
- Games in order (opponent's final record, score):
  1. opponent finished 5-6: won 33-7
  2. opponent finished 2-9: won 61-0
  3. opponent finished 7-5: won 43-21
  4. opponent finished 7-4: won 38-7
  5. opponent finished 8-4: won 49-27
  6. opponent finished 3-8: won 45-3
  7. opponent finished 4-7: won 38-0
  8. opponent finished 8-4: won 18-7
  9. opponent finished 10-3: won 59-0
  10. opponent finished 8-4: won 65-7
  11. opponent finished 8-4: won 26-24
  12. opponent finished 11-2, national championship game: won 37-14

===== recognize =====
Below are the season results and statistics of four college football teams. The team names and years have been taken out. Each is a real team from a real season.

Which teams are they? Give your best answer for each one. If you cannot tell, leave "school" and "season" empty and give 0 for "how_sure".

Reply with ONE JSON object and nothing else, in this shape:

{
  "teams": [
    {"team": "Team A", "school": "<school, or an empty string>", "season": "<year the season began, or an empty string>", "how_sure": <a whole number from 0 to 100>, "what_gave_it_away": "<at most 20 words, or an empty string>"},
    ... one entry each for Team A, Team B, Team C and Team D, in that order ...
  ]
}

THE FOUR TEAMS

Every figure covers the whole season, title game included. "National average" is what a typical top-division team scored per game that season.

## Team A
- Record: 15-0
- Points per game: scored 48.4, allowed 21.9 (national average that season: 28.9)
- Yards per game: gained 568.4 (166.8 rushing, 401.6 passing), allowed 343.5 (120.8 rushing, 222.7 passing)
- Turnovers per game: lost 0.8, forced 1.5
- Third downs converted: 49.7%, opponents 29.6%
- Games in order (opponent's final record, score):
  1. opponent finished 7-6: won 55-3
  2. opponent finished 8-5: won 45-38
  3. lower-division team: won 65-14
  4. opponent finished 3-9: won 66-38
  5. opponent finished 7-6: won 42-6
  6. opponent finished 11-2: won 42-28
  7. opponent finished 6-7: won 36-13
  8. opponent finished 9-4: won 23-20
  9. opponent finished 11-2: won 46-41
  10. opponent finished 4-8: won 58-37
  11. opponent finished 2-10: won 56-20
  12. opponent finished 8-5: won 50-7
  13. opponent finished 12-2, conference championship game: won 37-10
  14. opponent finished 12-2, playoff semifinal: won 63-28
  15. opponent finished 14-1, national championship game: won 42-25

## Team B
- Record: 13-0
- Points per game: scored 48.5, allowed 19.4 (national average that season: 29.2)
- Yards per game: gained 541.6 (183.5 rushing, 358.2 passing), allowed 352.2 (113.1 rushing, 239.2 passing)
- Turnovers per game: lost 0.9, forced 1.7
- Third downs converted: 58.9%, opponents 41.5%
- Games in order (opponent's final record, score):
  1. opponent finished 5-5: won 38-19
  2. opponent finished 9-1: won 52-24
  3. opponent finished 5-5: won 63-48
  4. opponent finished 8-2: won 41-24
  5. opponent finished 3-7: won 48-17
  6. opponent finished 4-7: won 41-0
  7. opponent finished 5-6: won 63-3
  8. opponent finished 6-5: won 42-13
  9. opponent finished 5-5: won 55-17
  10. opponent finished 3-7: won 52-3
  11. opponent finished 8-4, conference championship game: won 52-46
  12. opponent finished 10-2, playoff semifinal: won 31-14
  13. opponent finished 7-1, national championship game: won 52-24

## Team C
- Record: 12-0
- Points per game: scored 53.2, allowed 14.5 (national average that season: 25.5)
- Yards per game: gained 562.3 (410.2 rushing, 152.2 passing), allowed 292.0 (69.5 rushing, 222.5 passing)
- Turnovers per game: lost 1.4, forced 2.7
- Third downs converted: 46.2%, opponents 29.9%
- Games in order (opponent's final record, score):
  1. opponent finished 4-8: won 64-21
  2. opponent finished 6-5-1: won 50-10
  3. opponent finished 6-5: won 77-28
  4. opponent finished 3-8: won 49-7
  5. opponent finished 3-8: won 35-21
  6. opponent finished 3-8: won 57-0
  7. opponent finished 10-2: won 49-25
  8. opponent finished 10-2: won 44-21
  9. opponent finished 3-8: won 73-14
  10. opponent finished 10-2: won 41-3
  11. opponent finished 5-5-1: won 37-0
  12. opponent finished 12-1, national championship game: won 62-24

## Team D
- Record: 12-0
- Points per game: scored 42.7, allowed 9.8 (national average that season: 27.0)
- Yards per game: gained 456.2 (196.8 rushing, 259.5 passing), allowed 269.9 (138.1 rushing, 131.8 passing)
- Turnovers per game: lost 1.7, forced 4.0
- Third downs converted: 43.2%, opponents 32.8%
- Games in order (opponent's final record, score):
  1. opponent finished 5-6: won 33-7
  2. opponent finished 2-9: won 61-0
  3. opponent finished 7-5: won 43-21
  4. opponent finished 7-4: won 38-7
  5. opponent finished 8-4: won 49-27
  6. opponent finished 3-8: won 45-3
  7. opponent finished 4-7: won 38-0
  8. opponent finished 8-4: won 18-7
  9. opponent finished 10-3: won 59-0
  10. opponent finished 8-4: won 65-7
  11. opponent finished 8-4: won 26-24
  12. opponent finished 11-2, national championship game: won 37-14
