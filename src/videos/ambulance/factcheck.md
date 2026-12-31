VERIFIED

Second independent check of the 60 segments in `timeline.ts`, Dec 31 2026. Changed lines were checked from scratch; unchanged rows that the first checker verified are carried over. Files are in `experiments/runs/ambulance-1/`, `experiments/cfp/`, `experiments/ambulance_sim/` or `/mnt/project-files/ambulance-sf/sim/`.

## Claims

| # (0-based) | Claim | Status | Source | Note |
|---|---|---|---|---|
| 0 | Goal: ambulance at life-threatening calls within 10 minutes, 9 times out of 10 | verified | https://www.sf.gov/data--ambulance-response-life-threatening-emergencies | 'within ten minutes at least 90 percent of the time'. The city's clock starts at dispatch, not at the 911 call |
| 0 | Has not hit it in more than 3 years | verified | city-score.csv | Last month at or above 90%: July 2023 (90.47%). Every month from Aug 2023 to Nov 2026 is below (best 89.7%) |
| 1 | 4 AIs, a year of real 911 calls; Gemini beat the city's setup 3 of 3 | verified | replay-2026.json | Finals 88.58, 87.59, 87.40 against 84.03 |
| 1 | GPT, in one try, cut 1,000 hours a week and didn't seem to notice | verified | summary.json; try1-3-final.json | Try 1: 3,480 to 2,456, while it wrote 3,464 |
| 2 | Simulation, no ambulance moved, no advice to the city | verified | README-ambulance.md | Good and early |
| 3 | The city publishes the calls: time, nearest corner, arrival, free again | verified | https://catalog.data.gov/dataset/fire-department-and-emergency-medical-services-dispatched-calls-for-service ; columns of the raw files | 'all fire units' responses'; addresses are tied to an intersection; received, on-scene and available times are present |
| 4 | Copy of streets, fire stations, hospitals, checked against real life | verified | net.py, gate.py |  |
| 5 | By our count, 84.7% in the second half of 2025; copy 84.2% | verified | real.pkl recomputed; README-ambulance.md | 84.68% of 24,344 calls. 84.2% is read from the gate result, not re-run |
| 6 | What each AI got: 2025 calls by place and hour, drive times, slow areas | verified | prompt.txt | Drive times are modelled 'typical' minutes |
| 7 | Four questions: shifts, posts, reserve, move-up | verified | prompt.txt |  |
| 8 | Two limits: 3,500 hours a week, about what city crews work now; at most 35 on duty | verified | prompt.txt; replay-2026.json | Today 3,543 plus 86 overtime. Segment 25 now fits |
| 9 | Every ambulance call of 2026 up to December 29th, about 135,000, never seen by the AIs | verified | real.pkl; replay.py; prompt.txt | 134,963 calls; last one Dec 29, 11:57 PM |
| 10 | Score: first ambulance within 10 minutes; 3 tries each | verified | prompt.txt, replay.py | Clock starts when the call is ready to send |
| 11 | To beat: 84% in the simulation; by our count 85.4% in real life | verified | replay-2026.json; real.pkl recomputed | 84.03; 85.37 |
| 12 | Tenderloin: almost 200 life-threatening calls a week, the most | verified | real.pkl recomputed | 194.3 a week in 2025; next is South of Market, 164.8 |
| 13 | Claude posted in the Tenderloin, South of Market, the Mission | verified | summary.json | S3, S1, S7 lead every list in all three tries |
| 14 | Tenderloin 88% today, 96% under Claude | verified | replay-2026.json | 88.0; mean of finals 96.4 |
| 15 | Lakeshore, southwest corner; about 2 in 3 today | verified | replay-2026.json; loc.pkl; https://statisticalatlas.com/neighborhood/California/San-Francisco/Lakeshore/Overview | 65.7%. Call coordinates are in the southwest; the page puts it next to Parkside and San Mateo County |
| 16 | Lakeshore under Claude 1 in 3, one try a quarter; in this simulation the ambulance probably misses ten minutes | verified | replay-2026.json | 33.5, 38.7, 25.5; mean 32.6. "Under Claude's plans" carries over to the last sentence |
| 17 | Reviews with names removed; on try 1 two told Claude it left out the far corners | verified | try1-2-review.json | Grok (no Lakeshore or Visitacion Valley) and Gemini (Visitacion Valley, Outer Richmond) |
| 18 | Claude added Lakeshore at the bottom of the list; 31% to 34% | verified | try1-3-final.json; replay-2026.json | Second to last, only Visitacion Valley is below it; 31.42 to 33.50 |
| 19 | Claude's average 84.1%, basically a tie; faster in the middle, slower at the edges | verified | replay-2026.json | 84.149 against 84.03 |
| 20 | Grok's "Outer posts, peak crews"; first 3 spots in the busy middle, then Bayview, Sunset, Richmond | verified | try2-1-plan.json | S3 Tenderloin, S1 South of Market, S7 Mission, then S17, S18, S14 |
| 21 | Grok's first two tries beat the city's setup, 87.5% and 86.3%; Lakeshore as good or better | verified | replay-2026.json | 87.54, 86.29; Lakeshore 74.2 and 65.6 against 65.7 |
| 22 | Try 3: 5 places, up to 25 crews, 600+ hours unused; reviewers caught both | verified | try3-1-plan.json, try3-2-review.json | 2,840 hours, 660 unused; Gemini named both, Claude and GPT the short list |
| 23 | 5 to 10 places; called the unused-hours criticism 'incorrect'; 76% | verified | try3-3-final.json, replay-2026.json | 'The unused hours claim is incorrect as our plan allocates...'; 76.13 |
| 24 | Subscribe line | verified | - | No factual claim |
| 25 | First try: GPT told Claude 43 on duty (limit 35), Grok 600 hours over, Gemini too many on duty | verified | try1-2-review.json | 43; 4,100 hours; 39 on duty |
| 26 | All three rejected it; they were right; GPT wrong 3 of 3 | verified | try1-3-final.json; recomputed | Real: Claude peak 29, Grok 3,500 hours, Gemini peak 34. 'No' is a paraphrase, so do not show it as a quotation |
| 27 | GPT's first version 3,480 hours, 84.9% | verified | summary.json, replay-2026.json | 84.93 |
| 28 | Two reviewers: weekends too thin, 15 on duty | verified | try1-2-review.json | Claude and Gemini. 15 all weekend, so Saturday afternoon too |
| 29 | GPT's account of the change; 3,464 hours | verified | try1-3-final.json | 15 to 12 all day, +14, +10, +13, reserve 2 to 4; "totals 3,464" |
| 29 | First rewrite went over the limit and our program sent it back; then the thin plan | verified | try1-3-final.json (calls); ambulance.py ask() | First answer 3,864 hours, refused as over 3,500. Second answer is the 2,456-hour plan |
| 30 | Really 2,456; 1,000+ hours gone; like 6 ambulances day and night | verified | recomputed from the shifts | 1,024 fewer than its first plan; 1,024 / 168 = 6.1 |
| 31 | Expected 86.5%, scored 62.9%; median wait 2 minutes longer than with its first version | verified | summary.json; replay-2026.json | 62.91; 5.63 to 7.69 minutes |
| 32 | The explanation sounded great; you might have approved it | verified | - | Opinion; say and show match now |
| 33 | GPT's other tries 81% and 78%; last, average 74% | verified | replay-2026.json | 81.41, 78.10, mean 74.14; others 83.3, 84.1, 87.9 |
| 34 | Gemini: busy middle first, then slow corners, all 3 tries, almost every hour | verified | summary.json | S3, S1, S7 first in the midday list of all three; 3,490, 3,494, 3,452 of 3,500 hours |
| 35 | Held 4 back; move-up on | verified | summary.json | Reserve 4 and move_up true in all three finals |
| 36 | 88.6, 87.6, 87.4; the only one ahead every time | verified | replay-2026.json | Claude, Grok and GPT each had a try below 84.03 |
| 37 | Tenderloin 95%, Lakeshore +3, Inner Sunset -9, Outer Richmond -7 | verified | replay-2026.json | 95.4; +3.3; -9.5; -7.0 |
| 38 | 9 of 12 better, most under 3 points, one 22 worse | verified | replay-2026.json | 7 of the 9 gained under 3; -22.02. One plan did not change, one lost 1.1 |
| 39 | Worse on purpose | verified | README-ambulance.md |  |
| 40 | Hospitals 20 minutes slower: 79% and 83% | verified | replay-2026.json | 78.9; 82.7 |
| 41 | 15% of crews missing: 78, 82, 64 | verified | replay-2026.json | 78.1; 81.7; 64.0 |
| 42 | Friday 7 PM, 20 badly hurt at Market and Powell in 10 minutes | verified | replay.py |  |
| 43 | Every Friday, next 4 hours: under half; Gemini 57% | verified | replay-2026.json | 47.2; 57.3 |
| 44 | None of the 4 reached 90% in 12 plans | verified | replay-2026.json | Best 88.58 |
| 45 | The hours limit is gone; reach 90% with the fewest hours | verified | ambulance.py; ambulance.json | "Hours limit" is exact now. A cap of 60 on duty stayed; the highest plan had 42 |
| 46 | GPT's shifts never added up to more than the old limit; Claude 1,744 hours, half of today | verified | summary.json, recomputed | GPT 3,100, 3,472, 2,974; 1,744 is 49% of 3,543 |
| 47 | 'Peak-weighted lean fleet', expected 90, busy 99%, reached 35% | verified | summary.json, replay-2026.json | 35.13 |
| 48 | Claude: 'I did not simulate this'; fleet sizes were guesses | verified | try2-4-no-limit.json | Exact opening words of its weak_spot |
| 49 | 3 plans past 90%: 2 Gemini, 1 Grok; cheapest 3,940; 2 to 3 more ambulances | verified | summary.json, replay-2026.json | 91.69 (3,940 h), 91.26 (4,052 h), 91.51 (Grok, 4,180 h); 440 / 168 = 2.6 |
| 50 | One more plan, ours | verified | extra.py |  |
| 51 | Simple rule, no AI, from the old calls | verified | sim.py greedy_posts | Built from 2025 life-threatening calls |
| 52 | City's own 2026 shifts, as close as the records show; same hours; 90.6% | verified | prep.py; sim.py; replay-2026-simple-list.json | 90.56; 3,543 hours, the same as in the replay of today |
| 53 | Better than all 12 AI plans; in our simulation today's hours were enough | verified | replay-2026-simple-list.json; replay-2026.json | 90.56 against a best of 88.58 |
| 54 | If half of the free crews don't go: 87.7 and 85.8 | verified | replay-2026-simple-list.json, replay-2026.json | 87.70; 85.84 |
| 55 | We found no public list of waiting places and no full shift plan | verified | carried over from round 1 (audit and sf-fire.org file) | Worded as what we found, which is right |
| 55 | Shifts worked out from the records, waiting places guessed; a free crew stays put or drives to a random fire station | verified | prep.py; frozen.json (pstay 0.45, prand 1.0); sim.py run() | 45% stay, the rest go to a randomly picked station |
| 56 | AI lists on the city's shifts: all 12 beat today; Gemini about 89.5% or more | verified | replay-2026-mix.json | Lowest 85.39; Gemini 89.64, 89.80, 89.49 |
| 57 | Good at the map, schedule weaker; the shifts really worked beat all four AIs' shifts; the AIs planned one fixed week | verified | replay-2026-mix.json; prompt.txt | Same simple list: 90.56 on the city's shifts, best AI shifts 89.14 |
| 58 | One city, three tries, not a ranking | verified | summary.json |  |
| 59 | Next city by comments | verified | - | A promise, not a fact |

## Fixes

None open. The fixes for 29 and 55 are in the script, and 45 now says "the hours limit"; all three were rechecked, say and show.

## Notes

- 53: this plan runs on 3,543 hours and the AIs were held to 3,500. The city's real shifts also touch 36 on duty for a moment on one day. Too small to matter; the description could say it.
- 38: the plan that got 22 points worse is GPT's from segments 29 to 31. Segment 29 now tells the missing step, so the line stands.
- say and show match in all 60 segments (compared by script; only numbers and "A.I." differ).
- The replay was not re-run; its scores are read from its output files. On-screen labels were not checked, there are none yet.
