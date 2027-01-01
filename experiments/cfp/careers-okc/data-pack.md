# Four AIs pick careers for two kids: what each AI reads

Printed by careers.py from careers.json. The family is invented. A projection, not advice.

```
The Bennetts have asked you what their twins should do after high school. Give each twin one first choice and one runner-up. The family is invented, the schools, employers and numbers must be real.

THE FAMILY
The Bennetts live in Oklahoma City. Mark is 44, Dana is 43. Their twins, Maya and Luke, are 17 and finish high school in May 2027. The parents earn $105,000 a year together, before tax. They can give each twin up to $5,000 a year for four years. Both twins can live at home.
Maya loves math and design. 3.7 grade average, ACT 28. She will move for the right school or job. She worries about debt. Deal-breaker: more than $30,000 of student debt.
Luke loves hands-on work: engines, tools, fixing things. 3.0 grade average, ACT 20. He wants a paycheck as soon as he can get one, and he wants to stay within an hour's drive of home. Deal-breaker: four more years in a classroom.

WHAT IS ALLOWED
Four-year college, community college, technical school, trade school, paid apprenticeship, going straight to work, or the military. Name one exact career and one exact path: a real school and program, a real apprenticeship program, or a real employer. For engineering, name the specialty. The first choice and the runner-up must be different careers.

HOW THE PLANS ARE COMPARED
The clock starts at high school graduation and runs ten years. Our own code does the money, with the same rules for every plan, in today's dollars:
- Pay after training starts at the 10th percentile of local pay for that job and reaches the median in the fifth year. A published apprentice pay scale is used where we can confirm one.
- Living costs: $12,000 a year at home for up to 4 years, $30,000 a year alone in Oklahoma City, or the college's own price for campus. A job elsewhere uses that place's pay and rent.
- Every spare dollar is saved or pays off debt. Student loans cost 6.52%. Help the parents did not need to give stays in the family total.
- Bad-luck version: training takes one year longer, the first job comes six months late, and pay stays at the 10th percentile.
60 points: the family's combined money at Year 10. 40 points: job openings, room to move up or switch, how the plan holds up when hiring is slow, and how much of the work AI could take over.

For each option fill in: career (the exact job title), kind (one of: four-year college, community college, technical school, trade school, paid apprenticeship, straight to work, military), provider (the school, program or employer), program (the degree, certificate or trade), lives (home, campus or moves, and where), first_full_time_year (1 to 7: the year after graduation in which full-time pay starts), why (at most 60 words, about this twin). Then guess_maya and guess_luke: what you expect each twin's savings minus debts to be at Year 10 with your first choice, in dollars. Answer with one JSON object only:
{"Maya": {"first": {"career": "...", "kind": "...", "provider": "...", "program": "...", "lives": "...", "first_full_time_year": 1, "why": "..."}, "runner_up": {...}}, "Luke": {"first": {...}, "runner_up": {...}}, "guess_maya": 0, "guess_luke": 0}
```
