# Four AIs pick careers for the Bennett twins ("format": "careers")

Rules written before any paid run. Do not loosen them after the answers are in. Code: `careers.py`. Free checks: `python3 experiments/cfp/careers.py --gate`.
The family is invented. This is a projection under our own rules, not a forecast and not career or financial advice. The video says so.

## The run, in two parts with one $6 limit
1. **Picks** (`careers-okc`). Each AI names a first choice and a runner-up for Maya and for Luke, and guesses each twin's Year 10 savings minus debts. Asked three times. **Try 1 is official.** Tries 2 and 3 only show how often an AI changes its mind, and are shown that way.
2. **Lookup, free, by hand.** Try 1's choices are looked up and written to `careers-okc-final/careers.json` with a source for every number. Same kind of source for every career.
3. **Finals** (`careers-okc-final`). Each AI sees the checked facts for its own choices, may switch to its runner-up, and writes the pitch. All four rate the official task list of every final career. All four read the pitches, unnamed and shuffled, as Maya and as Luke, three times each. A vote for one's own pitch is dropped. No real teenagers chose, and the video says so. The voters do not see money totals.

The finals limit is $6 minus what the picks cost.

## Lookup rules
- Pay: BLS 2025 wages for the place of work (Oklahoma City unless the plan moves away): 10th percentile, median, 75th, 90th.
- Openings and growth: state projections to 2034 for the state of work. Nearby jobs: the sum of state openings a year for the first five related occupations O*NET lists.
- Tasks: O*NET's core tasks for that job, word for word, all of them.
- Price: the school's own current resident price for that program, minus grants the family clearly qualifies for at $105,000. No merit award is counted unless the school publishes an automatic one the twin meets.
- Training pay: a published scale from the program itself. If none can be confirmed, the 10th percentile of local pay for helpers in that trade, and we say so.
- A union rate after training counts only if it is published, and never above the local 75th percentile.
- Away from Oklahoma City: the $12,480 rent is swapped for the government's one-bedroom rent there. In barracks or on campus: the published price, or $12,000 a year in barracks.
- A school, program or employer that does not exist, or a plan the twin cannot enter, is replaced by the runner-up. If both fail, that twin's plan is straight to work at the 10th percentile of all Oklahoma City jobs.

## Money, by code only
Ten years from graduation, in today's dollars. Pay starts at the 10th percentile and reaches the median in the fifth working year, then moves to the 75th by the fifteenth.
Taxes: 2027 federal, payroll and Oklahoma. Living costs and loan terms are in `careers.json`, with which ones are our assumption.
Parents give up to $5,000 a year for four years, only for training costs. What is not used stays in the family total.
Student loans first, up to the federal limits, then loans in the parents' name. Both come off the total.
Bad-luck version: training one year longer, the first full-time job six months late, and pay stuck at the 10th percentile.

## Points
- **Money, 60.** Family total at Year 10 (both twins plus unused help). Best gets 60, everyone else loses 1 for every $5,000 behind, never below 0.
- **Outlook, 40.** Average of the two twins:
  - Openings a year in the state, 10: 1,000 or more = 10, 500 = 8, 250 = 6, 100 = 4, 50 = 2.
  - Room to move up or switch, 10: 90th percentile minus median ($50,000 = 5, 40 = 4, 30 = 3, 20 = 2, 10 = 1) plus nearby openings (2,000 = 5, 1,000 = 4, 500 = 3, 250 = 2, 100 = 1).
  - Slow hiring, 10: share of the Year 10 total that survives the bad-luck version (80% = 10, 65% = 8, 50% = 6, 30% = 4, 10% = 2).
  - AI, 10: 10 minus one point for every 10% of the tasks the four AIs say could be automated. This is the AIs' opinion, and the video says so.
- Tie: the higher bad-luck family total wins.
- Also shown, not scored: the bad-luck scoreboard, the twins' votes, each AI's money guess, when one path catches another (followed to Year 30), and the same plans if the parents earned $70,000.

## Lookup decisions (Dec 31 2026, written before part 2 and before any ten-year total was worked out for the picks)
Every number and its source is in `careers-okc-final/make_options.py`. Three of try 1's picks cannot be done as written: Claude's IBEW Local 584 (a Tulsa local) and Grok's two Tulsa Tech programs (about 115 miles away, while the plan says living at home). The AIs are told, and may switch.
- College price: each school's own published average tuition and fees plus books. Engineering courses can cost more, and a laptop is not counted.
- We assume Maya applied before the fall scholarship deadlines. Awards counted: $3,000 a year at the University of Oklahoma, $2,000 at Oklahoma State.
- Apprentice pay: the Oklahoma City electricians' brochure of September 2023, six steps spread evenly over five years, 2,080 hours a year. It is older than the other numbers, so it is likely low.
- O*NET lists related jobs alphabetically, so "the first five" is partly luck. We keep the rule, and also work out the score with all ten to see whether the winner changes.
- Task lists are from O*NET 29.3, the newest full copy we could open.
