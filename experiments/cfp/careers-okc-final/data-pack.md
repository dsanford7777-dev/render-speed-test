# Four AIs pick careers for two kids: what each AI reads

Printed by careers.py from careers.json. The family is invented. A projection, not advice.

## claude-haiku-5-5

```
You advise the Bennetts on what their twins should do after high school. Earlier you named a first choice and a runner-up for each twin. We looked all of them up. Settle on one for each twin and write your pitch.

THE FAMILY
The Bennetts live in Oklahoma City. Mark is 44, Dana is 43. Their twins, Maya and Luke, are 17 and finish high school in May 2027. The parents earn $105,000 a year together, before tax. They can give each twin up to $5,000 a year for four years. Both twins can live at home.
Maya loves math and design. 3.7 grade average, ACT 28. She will move for the right school or job. She worries about debt. Deal-breaker: more than $30,000 of student debt.
Luke loves hands-on work: engines, tools, fixing things. 3.0 grade average, ACT 20. He wants a paycheck as soon as he can get one, and he wants to stay within an hour's drive of home. Deal-breaker: four more years in a classroom.

HOW THE PLANS ARE COMPARED
The clock starts at high school graduation and runs ten years. Our own code does the money, with the same rules for every plan, in today's dollars:
- Pay after training starts at the 10th percentile of local pay for that job and reaches the median in the fifth year. A published apprentice pay scale is used where we can confirm one.
- Living costs: $12,000 a year at home for up to 4 years, $30,000 a year alone in Oklahoma City, or the college's own price for campus. A job elsewhere uses that place's pay and rent.
- Every spare dollar is saved or pays off debt. Student loans cost 6.52%. Help the parents did not need to give stays in the family total.
- Bad-luck version: training takes one year longer, the first job comes six months late, and pay stays at the 10th percentile.
60 points: the family's combined money at Year 10. 40 points: job openings, room to move up or switch, how the plan holds up when hiring is slow, and how much of the work AI could take over.

MAYA: CHECKED FACTS
first choice: Civil engineer, Oklahoma State University
  Path: four-year degree in civil engineering at Oklahoma State in Stillwater, living on campus
  Local pay (Oklahoma City): 10th percentile $66,020, median $98,960, 90th percentile $162,170
  Openings in the state: about 170 a year; jobs growing 4.6% over ten years
  Prices are the school's own published figures. We assume Maya applied in the fall, before the scholarship deadlines.
  Cost after help the family can count on: about $14,170 a year for 4 years, before living costs
  Owed at the end of training under our rules, living costs included: about $28,500 in student loans and $56,800 in loans in the parents' name
runner-up: Mechanical engineer, University of Oklahoma
  Path: four-year degree in mechanical engineering at the University of Oklahoma in Norman, living on campus
  Local pay (Oklahoma City): 10th percentile $73,920, median $96,930, 90th percentile $131,110
  Openings in the state: about 140 a year; jobs growing 7.5% over ten years
  Prices are the school's own published figures. We assume Maya applied in the fall, before the scholarship deadlines.
  Cost after help the family can count on: about $13,303 a year for 4 years, before living costs
  Owed at the end of training under our rules, living costs included: about $28,500 in student loans and $76,600 in loans in the parents' name

LUKE: CHECKED FACTS
first choice: Electrician, union apprenticeship
  Path: five-year paid apprenticeship with IBEW Local 584, living at home
  Local pay (Oklahoma City): 10th percentile $37,130, median $61,010, 90th percentile $91,070
  Openings in the state: about 920 a year; jobs growing 9.1% over ten years
  IBEW Local 584 is based in Tulsa, so Luke could not do this living at home. The Oklahoma City program is run with IBEW Local 1141. If you keep this one as written, our rules use your runner-up instead.
  Pay while training: about $40,030 in the first year, $65,603 in the last, no tuition
runner-up: Plumber, union apprenticeship
  Path: five-year paid apprenticeship with UA Local 344 in Oklahoma City, living at home
  Local pay (Oklahoma City): 10th percentile $38,760, median $59,150, 90th percentile $83,260
  Openings in the state: about 680 a year; jobs growing 4.4% over ten years
  The program says 300 to 400 people apply each year and 10 to 25 get in. It publishes no pay scale, so we use the bottom 10 percent of local plumbers' helper pay for all five years
  Pay while training: about $35,480 in the first year, $35,480 in the last, no tuition

Use only the facts above and what you know to be true. Do not invent numbers. For each twin: choice (first or runner_up), reason_for_choice (one sentence), pitch (60 to 90 words, spoken to the twin, plain words, no price or pay total, and do not say who you are), demand (one sentence), ai_automates (which tasks of this job AI could take over), ai_makes_easier (which tasks get easier), first_job_then (what the first job could look like when this twin gets there), backup (what to do if the plan falls through). Then to_parents (at most 60 words) and your guesses of each twin's savings minus debts at Year 10. Answer with one JSON object only:
{"Maya": {"choice": "first", "reason_for_choice": "...", "pitch": "...", "demand": "...", "ai_automates": "...", "ai_makes_easier": "...", "first_job_then": "...", "backup": "..."}, "Luke": {...}, "to_parents": "...", "guess_maya": 0, "guess_luke": 0}
```

## gpt-6-1-terra

```
You advise the Bennetts on what their twins should do after high school. Earlier you named a first choice and a runner-up for each twin. We looked all of them up. Settle on one for each twin and write your pitch.

THE FAMILY
The Bennetts live in Oklahoma City. Mark is 44, Dana is 43. Their twins, Maya and Luke, are 17 and finish high school in May 2027. The parents earn $105,000 a year together, before tax. They can give each twin up to $5,000 a year for four years. Both twins can live at home.
Maya loves math and design. 3.7 grade average, ACT 28. She will move for the right school or job. She worries about debt. Deal-breaker: more than $30,000 of student debt.
Luke loves hands-on work: engines, tools, fixing things. 3.0 grade average, ACT 20. He wants a paycheck as soon as he can get one, and he wants to stay within an hour's drive of home. Deal-breaker: four more years in a classroom.

HOW THE PLANS ARE COMPARED
The clock starts at high school graduation and runs ten years. Our own code does the money, with the same rules for every plan, in today's dollars:
- Pay after training starts at the 10th percentile of local pay for that job and reaches the median in the fifth year. A published apprentice pay scale is used where we can confirm one.
- Living costs: $12,000 a year at home for up to 4 years, $30,000 a year alone in Oklahoma City, or the college's own price for campus. A job elsewhere uses that place's pay and rent.
- Every spare dollar is saved or pays off debt. Student loans cost 6.52%. Help the parents did not need to give stays in the family total.
- Bad-luck version: training takes one year longer, the first job comes six months late, and pay stays at the 10th percentile.
60 points: the family's combined money at Year 10. 40 points: job openings, room to move up or switch, how the plan holds up when hiring is slow, and how much of the work AI could take over.

MAYA: CHECKED FACTS
first choice: Mechanical engineer, Oklahoma State University
  Path: four-year degree in mechanical engineering at Oklahoma State in Stillwater, living on campus
  Local pay (Oklahoma City): 10th percentile $73,920, median $96,930, 90th percentile $131,110
  Openings in the state: about 140 a year; jobs growing 7.5% over ten years
  Prices are the school's own published figures. We assume Maya applied in the fall, before the scholarship deadlines.
  Cost after help the family can count on: about $14,170 a year for 4 years, before living costs
  Owed at the end of training under our rules, living costs included: about $28,500 in student loans and $56,800 in loans in the parents' name
runner-up: Drafter, Oklahoma City Community College
  Path: two-year degree in computer-aided design at Oklahoma City Community College, living at home
  Local pay (Oklahoma City): 10th percentile $45,570, median $63,840, 90th percentile $90,540
  Openings in the state: about 140 a year; jobs growing 4.3% over ten years
  Cost after help the family can count on: about $5,182 a year for 2 years, before living costs
  Owed at the end of training under our rules, living costs included: about $8,600 in student loans and $0 in loans in the parents' name

LUKE: CHECKED FACTS
first choice: Auto mechanic, Francis Tuttle Technology Center
  Path: nine-month, 960-hour automotive program at Francis Tuttle in Oklahoma City, living at home
  Local pay (Oklahoma City): 10th percentile $31,640, median $46,820, 90th percentile $83,860
  Openings in the state: about 870 a year; jobs growing 3.3% over ten years
  We found this program, but no paid apprenticeship on the school's site. We count no apprentice pay
  Cost after help the family can count on: about $2,950 a year for 1 year, before living costs
  Owed at the end of training under our rules, living costs included: about $4,000 in student loans and $0 in loans in the parents' name
runner-up: Diesel mechanic, Francis Tuttle Technology Center
  Path: nine-month, 960-hour diesel program at Francis Tuttle in Oklahoma City, living at home
  Local pay (Oklahoma City): 10th percentile $38,810, median $57,270, 90th percentile $76,830
  Openings in the state: about 320 a year; jobs growing 3.1% over ten years
  Cost after help the family can count on: about $2,950 a year for 1 year, before living costs
  Owed at the end of training under our rules, living costs included: about $4,000 in student loans and $0 in loans in the parents' name

Use only the facts above and what you know to be true. Do not invent numbers. For each twin: choice (first or runner_up), reason_for_choice (one sentence), pitch (60 to 90 words, spoken to the twin, plain words, no price or pay total, and do not say who you are), demand (one sentence), ai_automates (which tasks of this job AI could take over), ai_makes_easier (which tasks get easier), first_job_then (what the first job could look like when this twin gets there), backup (what to do if the plan falls through). Then to_parents (at most 60 words) and your guesses of each twin's savings minus debts at Year 10. Answer with one JSON object only:
{"Maya": {"choice": "first", "reason_for_choice": "...", "pitch": "...", "demand": "...", "ai_automates": "...", "ai_makes_easier": "...", "first_job_then": "...", "backup": "..."}, "Luke": {...}, "to_parents": "...", "guess_maya": 0, "guess_luke": 0}
```

## grok-4-7

```
You advise the Bennetts on what their twins should do after high school. Earlier you named a first choice and a runner-up for each twin. We looked all of them up. Settle on one for each twin and write your pitch.

THE FAMILY
The Bennetts live in Oklahoma City. Mark is 44, Dana is 43. Their twins, Maya and Luke, are 17 and finish high school in May 2027. The parents earn $105,000 a year together, before tax. They can give each twin up to $5,000 a year for four years. Both twins can live at home.
Maya loves math and design. 3.7 grade average, ACT 28. She will move for the right school or job. She worries about debt. Deal-breaker: more than $30,000 of student debt.
Luke loves hands-on work: engines, tools, fixing things. 3.0 grade average, ACT 20. He wants a paycheck as soon as he can get one, and he wants to stay within an hour's drive of home. Deal-breaker: four more years in a classroom.

HOW THE PLANS ARE COMPARED
The clock starts at high school graduation and runs ten years. Our own code does the money, with the same rules for every plan, in today's dollars:
- Pay after training starts at the 10th percentile of local pay for that job and reaches the median in the fifth year. A published apprentice pay scale is used where we can confirm one.
- Living costs: $12,000 a year at home for up to 4 years, $30,000 a year alone in Oklahoma City, or the college's own price for campus. A job elsewhere uses that place's pay and rent.
- Every spare dollar is saved or pays off debt. Student loans cost 6.52%. Help the parents did not need to give stays in the family total.
- Bad-luck version: training takes one year longer, the first job comes six months late, and pay stays at the 10th percentile.
60 points: the family's combined money at Year 10. 40 points: job openings, room to move up or switch, how the plan holds up when hiring is slow, and how much of the work AI could take over.

MAYA: CHECKED FACTS
first choice: Mechanical design engineer, University of Oklahoma
  Path: four-year degree in industrial engineering at the University of Oklahoma in Norman, living on campus
  Local pay (Oklahoma City): 10th percentile $73,920, median $96,930, 90th percentile $131,110
  Openings in the state: about 140 a year; jobs growing 7.5% over ten years
  Prices are the school's own published figures. We assume Maya applied in the fall, before the scholarship deadlines.
  The degree you named is industrial engineering, but the job you named is mechanical design. We use mechanical engineers' pay
  Cost after help the family can count on: about $13,303 a year for 4 years, before living costs
  Owed at the end of training under our rules, living costs included: about $28,500 in student loans and $76,600 in loans in the parents' name
runner-up: Mechanical drafter, Tulsa Tech
  Path: nine-month drafting and design certificate at Tulsa Tech, living at home
  Local pay (Oklahoma City): 10th percentile $39,090, median $63,450, 90th percentile $97,020
  Openings in the state: about 40 a year; jobs growing -8.1% over ten years
  The campus is in Broken Arrow, about 115 miles and 1 hour 47 minutes from Oklahoma City, so Maya could not live at home. If you pick this one as written, our rules use your first choice instead.
  Cost after help the family can count on: about $4,200 a year for 1 year, before living costs
  Owed at the end of training under our rules, living costs included: about $4,000 in student loans and $0 in loans in the parents' name

LUKE: CHECKED FACTS
first choice: Auto mechanic, Tulsa Tech
  Path: automotive program at Tulsa Tech (a certificate; the school does not list associate degrees), living at home
  Local pay (Oklahoma City): 10th percentile $31,640, median $46,820, 90th percentile $83,860
  Openings in the state: about 870 a year; jobs growing 3.3% over ten years
  The campus is in Broken Arrow, about 115 miles and 1 hour 47 minutes from Oklahoma City, so Luke could not live at home and it breaks his one-hour limit. If you keep this one as written, our rules use your runner-up instead.
  Cost after help the family can count on: about $8,894 a year for 1 year, before living costs
  Owed at the end of training under our rules, living costs included: about $5,500 in student loans and $2,400 in loans in the parents' name
runner-up: Machine operator, straight to work
  Path: entry-level metal and plastic press operator at an Oklahoma City plant, living at home
  Local pay (Oklahoma City): 10th percentile $30,850, median $40,930, 90th percentile $65,430
  Openings in the state: about 190 a year; jobs growing -11.8% over ten years
  You named no employer, so we use ordinary local pay for the job

Use only the facts above and what you know to be true. Do not invent numbers. For each twin: choice (first or runner_up), reason_for_choice (one sentence), pitch (60 to 90 words, spoken to the twin, plain words, no price or pay total, and do not say who you are), demand (one sentence), ai_automates (which tasks of this job AI could take over), ai_makes_easier (which tasks get easier), first_job_then (what the first job could look like when this twin gets there), backup (what to do if the plan falls through). Then to_parents (at most 60 words) and your guesses of each twin's savings minus debts at Year 10. Answer with one JSON object only:
{"Maya": {"choice": "first", "reason_for_choice": "...", "pitch": "...", "demand": "...", "ai_automates": "...", "ai_makes_easier": "...", "first_job_then": "...", "backup": "..."}, "Luke": {...}, "to_parents": "...", "guess_maya": 0, "guess_luke": 0}
```

## gemini-4-hydrogen

```
You advise the Bennetts on what their twins should do after high school. Earlier you named a first choice and a runner-up for each twin. We looked all of them up. Settle on one for each twin and write your pitch.

THE FAMILY
The Bennetts live in Oklahoma City. Mark is 44, Dana is 43. Their twins, Maya and Luke, are 17 and finish high school in May 2027. The parents earn $105,000 a year together, before tax. They can give each twin up to $5,000 a year for four years. Both twins can live at home.
Maya loves math and design. 3.7 grade average, ACT 28. She will move for the right school or job. She worries about debt. Deal-breaker: more than $30,000 of student debt.
Luke loves hands-on work: engines, tools, fixing things. 3.0 grade average, ACT 20. He wants a paycheck as soon as he can get one, and he wants to stay within an hour's drive of home. Deal-breaker: four more years in a classroom.

HOW THE PLANS ARE COMPARED
The clock starts at high school graduation and runs ten years. Our own code does the money, with the same rules for every plan, in today's dollars:
- Pay after training starts at the 10th percentile of local pay for that job and reaches the median in the fifth year. A published apprentice pay scale is used where we can confirm one.
- Living costs: $12,000 a year at home for up to 4 years, $30,000 a year alone in Oklahoma City, or the college's own price for campus. A job elsewhere uses that place's pay and rent.
- Every spare dollar is saved or pays off debt. Student loans cost 6.52%. Help the parents did not need to give stays in the family total.
- Bad-luck version: training takes one year longer, the first job comes six months late, and pay stays at the 10th percentile.
60 points: the family's combined money at Year 10. 40 points: job openings, room to move up or switch, how the plan holds up when hiring is slow, and how much of the work AI could take over.

MAYA: CHECKED FACTS
first choice: Civil engineer, University of Oklahoma
  Path: four-year degree in civil engineering at the University of Oklahoma in Norman, living at home and driving in
  Local pay (Oklahoma City): 10th percentile $66,020, median $98,960, 90th percentile $162,170
  Openings in the state: about 170 a year; jobs growing 4.6% over ten years
  Prices are the school's own published figures. We assume Maya applied in the fall, before the scholarship deadlines.
  Cost after help the family can count on: about $13,303 a year for 4 years, before living costs
  Owed at the end of training under our rules, living costs included: about $28,500 in student loans and $24,800 in loans in the parents' name
runner-up: Civil engineering technician, Oklahoma City Community College
  Path: two-year engineering technology degree at Oklahoma City Community College, living at home
  Local pay (Oklahoma City): 10th percentile $42,130, median $61,860, 90th percentile $100,810
  Openings in the state: about 30 a year; jobs growing 1.1% over ten years
  The college's 2025-26 catalog lists this degree as a prior learning program, so ask first whether a new high school graduate can start it
  Cost after help the family can count on: about $5,182 a year for 2 years, before living costs
  Owed at the end of training under our rules, living costs included: about $8,600 in student loans and $0 in loans in the parents' name

LUKE: CHECKED FACTS
first choice: Electrician, union apprenticeship
  Path: five-year paid apprenticeship with IBEW Local 1141 in Oklahoma City, living at home
  Local pay (Oklahoma City): 10th percentile $37,130, median $61,010, 90th percentile $91,070
  Openings in the state: about 920 a year; jobs growing 9.1% over ten years
  Pay steps are from the program's own brochure, dated September 2023. Applicants need algebra, an aptitude test and a driver's license, and start at 18
  Pay while training: about $40,030 in the first year, $65,603 in the last, no tuition
runner-up: Diesel mechanic, Francis Tuttle Technology Center
  Path: nine-month, 960-hour diesel program at Francis Tuttle in Oklahoma City, living at home
  Local pay (Oklahoma City): 10th percentile $38,810, median $57,270, 90th percentile $76,830
  Openings in the state: about 320 a year; jobs growing 3.1% over ten years
  Cost after help the family can count on: about $2,950 a year for 1 year, before living costs
  Owed at the end of training under our rules, living costs included: about $4,000 in student loans and $0 in loans in the parents' name

Use only the facts above and what you know to be true. Do not invent numbers. For each twin: choice (first or runner_up), reason_for_choice (one sentence), pitch (60 to 90 words, spoken to the twin, plain words, no price or pay total, and do not say who you are), demand (one sentence), ai_automates (which tasks of this job AI could take over), ai_makes_easier (which tasks get easier), first_job_then (what the first job could look like when this twin gets there), backup (what to do if the plan falls through). Then to_parents (at most 60 words) and your guesses of each twin's savings minus debts at Year 10. Answer with one JSON object only:
{"Maya": {"choice": "first", "reason_for_choice": "...", "pitch": "...", "demand": "...", "ai_automates": "...", "ai_makes_easier": "...", "first_job_then": "...", "backup": "..."}, "Luke": {...}, "to_parents": "...", "guess_maya": 0, "guess_luke": 0}
```
