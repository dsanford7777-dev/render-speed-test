Every winter, college football programs change head coaches, and every new hire is graded before the coach has run a single practice. This time you are the one grading.

Below is a sheet of the head-coach hires made by FBS programs in this hiring cycle. For each one it gives the school, its 2026 record, how the job came open, and the new coach's age, last job, record and background. Every line on the sheet has been checked against a published source.

You have not been told what anyone else thinks of these hires, and no grade is the expected one. Reach your own grades and defend them.

How to grade:

- Grade the fit, not the name. The question for each hire is: how likely is this coach, at this school, taking over this team, to leave the program better than he found it? A famous coach can be a poor fit, and a coach nobody has heard of can be a good one. A hard job is not a reason for a low grade, and an easy job is not a reason for a high one.
- Give each hire one letter grade from this list: A+, A, A-, B+, B, B-, C+, C, C-, D+, D, D-, F. Use the scale honestly. Do not give every hire a B to stay safe, do not soften a grade to be polite, and do not sharpen one to be interesting.
- Use the sheet first. You may also use what you already know about these coaches, schools and conferences, but list every such fact you relied on under "beyond_the_sheet". Each one will be checked, and a mistake will be reported. What you know may be older than the sheet: where the two differ, the sheet is right.
- Judge each hire on its own. You are not asked to rank them, but your best hire should hold your highest grade and your worst hire your lowest.

After the grades, name three hires by their codes:

- "best_hire": the best fit of them all.
- "worst_hire": the worst fit of them all.
- "biggest_gamble": the hire with the widest gap between how well it could go and how badly it could go. It may be the same hire as one of the other two, or a different one.

Reply with ONE JSON object and nothing else, in this shape:

{
  "grades": [
    {"school": "<the code in square brackets on the sheet, for example akron>",
     "grade": "<one letter grade from the list>",
     "why": "<at most 30 words: what on the sheet decided the grade>",
     "biggest_risk": "<at most 15 words: the most likely way this hire goes wrong>"},
    ... one entry for every hire on the sheet, in the sheet's order ...
  ],
  "best_hire": "<code>",
  "best_why": "<at most 25 words>",
  "worst_hire": "<code>",
  "worst_why": "<at most 25 words>",
  "biggest_gamble": "<code>",
  "gamble_why": "<at most 25 words>",
  "beyond_the_sheet": [{"fact": "<the fact, stated so that it can be checked>", "used_for": "<code>"}, ... or an empty list if you used only the sheet ...],
  "summary": "<one sentence a TV host could read out to sum up this hiring cycle>"
}

