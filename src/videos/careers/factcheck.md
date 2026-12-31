VERIFIED

Dec 31 2026. Run numbers and quotes: `python3 src/videos/careers/check_claims.py` (34 checks, 0 wrong). Lookup numbers and their sources: `experiments/cfp/careers-okc-final/make_options.py`.
Checked by the writer against those sources, not by a separate checker.

- UA Local 344 publishes no pay we could find, so its apprentice pay is our stand-in; the script says so.
- The union electrician pay is from a September 2023 brochure; the description says so.
- "The state expects" = Oklahoma's 2024-2034 occupational projections.
- "Repairs" to the script during the check: Grok's quote now runs to its reason; Claude's plumbing what-if is second place (72.9), not third.

## On-screen text

Recomputed from the run files. A board is listed by its title, with its rows in the note.

| label | status | source | note |
|---|---|---|---|
| MARK | verified | sheet `family` | Father, 44 |
| DANA | verified | sheet `family` | Mother, 43 |
| MAYA | verified | sheet `family` | Twin, 17 |
| LUKE | verified | sheet `family` | Twin, 17 |
| STILLWATER | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | Where Oklahoma State's main campus is |
| $375,000 | verified | run `careers-1b/score.json` | ChatGPT's family at year 10: 374,709 |
| ChatGPT's family | verified | run `careers-1b/score.json` | Whose money it is |
| -$16,000 | verified | run `careers-1b/score.json` | Grok's family on the bad-luck run: -15,882 |
| Grok's family | verified | run `careers-1b/score.json` | Whose money it is |
| MAYA'S LIMIT | verified | sheet `family` | $30,000, in student loans |
| HELP FROM THE PARENTS | verified | sheet `family` | $5,000 a year per twin, at most, for 4 years |
| WE LOOKED UP | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | Local pay, job openings, tuition |
| PAY ON THE JOB | verified | README-careers.md | Year 1 low end, year 5 middle; bar lengths only show less and more |
| 100 POINTS | verified | README-careers.md | Money 60, outlook 40 |
| MAYA: ENGINEERING | verified | run careers-1a | 12 of 12 first answers |
| LUKE: A TRADE | verified | run careers-1a | 12 of 12 first answers |
| PLUMBING PROGRAM | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | 300-400 apply, 10-25 get in |
| DIESEL TRAINING | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | About $3,000 (2,950), about 9 months |
| MAYA'S PICK | verified | run `careers-1b/score.json` | Gemini 5, ChatGPT 1, Grok 1 of 7 counted votes |
| LUKE'S PICK | verified | run `careers-1b/score.json` | Gemini 5, ChatGPT 3 of 8 |
| CLAUDE SAID NEVER | verified | run careers-1b votes | 3 of 3, playing Maya, to the Stillwater plan |
| GROK SAID NEVER | verified | run careers-1b votes | 2 of 3, playing Luke, to the factory job |
| GEMINI'S TWINS | verified | run `careers-1b/score.json` | Yearly net worth, Luke and Maya; years 11 to 20 from careers.project with the same rules |
| MAYA OWES, YEAR 4 | verified | run `careers-1b/score.json` | Gemini 53,261; Grok 105,081; Claude 85,333 |
| MAYA'S PAY | verified | run `careers-1b/score.json` | 66,020 in year 5; 102,182 in year 10 (Gemini's plan) |
| FAMILY AT YEAR 10 | verified | run `careers-1b/score.json` | Grok 241,527; Claude 267,821; ChatGPT 374,709; Gemini 479,682 |
| MAYA AT YEAR 10 | verified | run `careers-1b/score.json` | ChatGPT 174,141; Gemini 161,061; Claude 121,579; Grok 105,915 |
| OPENINGS A YEAR | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | Oklahoma: electricians 920, civil engineers 170, drafters 140 |
| TASKS AI COULD DO | verified | run `careers-1b/score.json` | Mean of the four models' ratings: 25.3, 34.3, 53.1, 65.4; the voice says it is their opinion |
| TOTAL POINTS | verified | run `careers-1b/score.json` | 25.1, 39.1, 56.1, 79.6 |
| GEMINI'S FAMILY | verified | run `careers-1b/score.json` | 479,682 on plan; 70,398 with bad luck |
| BAD LUCK POINTS | verified | run `careers-1b/score.json` | ChatGPT 77.1, Gemini 75.7, Claude 70.8, Grok 51.6 |
| OU: WHO GRADUATES | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | 75% in 6 years, 56% in 4 (2017 cohort) |
| 335,000 APPRENTICES | verified | `experiments/cfp/careers-okc-final` (make_options.py sources) | 335,212: 40.1% cancelled, 24.8% completed |
| RESCORED, NO UNION PAY | verified | claims.md what-ifs | Gemini 80.6, ChatGPT 76.8 |
| 80 POINTS | verified | score.json | Gemini 79.6, the voice says almost 80 |
| Gemini | verified | score.json | names whose points the label shows |
| GROK'S MAYA CATCHES UP | verified | run `careers-1b/score.json` | Grok's Maya passes Gemini's electrician in year 20 (666,893 v 645,641) |
| WHAT IF THEY MADE | verified | sheet `family` | $105K v $70K |
| LUKE AT YEAR 10 | verified | run `careers-1b/score.json` | Gemini's guess 125,000; our code 298,621 |
| CHATGPT'S GUESS | verified | run careers-1b finals | 0 for both |
| Signs in the sets | verified | claims.md | THE PLAN, JOB FACTS, TASK LIST, UNION PAY, "YEAR 10: $?" (the page headings), "80 POINTS / Gemini" (79.6, spoken as almost 80), RESCORED NO UNION PAY (80.6 v 76.8), OKLAHOMA CITY, CLASS OF 2027, ENGINEERING, WHICH PATH?, TULSA, TULSA AREA 115 MILES, COMMUNITY COLLEGE, JOB OPENINGS, NOT HIRING, HELP WANTED, TUITION AND FEES HELP, COLLEGE / A TRADE / MONDAY: names or words from the line; 115 miles is the distance in claims.md |

- Oklahoma tax, checked Dec 31 2026 against the state's own 2026 Form 511 packet (oklahoma.gov, Dev511-Pkt-26.pdf): top rate 4.5%, single deduction $6,350 (we use $7,350 with the $1,000 exemption), and its table gives $110 at $7,200 to $7,250, the same as our brackets.
