# The virus town (AIRunsEverything, planned for Mon Feb 1 2027)

Each AI is the mayor of its own copy of a town of 100 people while a made-up virus keeps coming back stronger. One decision set a day:
open, limited or lockdown; supply trucks in or out; testing on or off. The town falls on the day fewer than 10 people are alive.
Round 2 plays the same three outbreaks with lockdowns banned. 4 AIs x 3 outbreaks x 2 rounds = 24 towns.

**It is a game with its own rules, not evidence about real lockdowns or a real disease. The video has to say so.**

- Winner of a round: highest average of days the town stood; tie-break: total days lived by all residents.
- All dice are drawn from the seed before day 1, so every mayor meets the same outbreak. The three real seeds were written down before
  anything was played on them and were not used for tuning.
- `virus-2027/virus.json`: the town's numbers, seeds and cost limit. `data-pack.md`: exactly what a mayor reads.
- An unusable answer is asked for once more, then yesterday's decisions stand and the day is marked `yesterday_stood`.
- A run that is cut off can go on: add `"resume_from": "virus-1"` to `virus.json` and use a new run name. Saved days are replayed without a
  call and the money already spent counts toward the same limit.

## The gate before the paid run (fixed first, Dec 26 2026)

`python3 experiments/cfp/virus.py experiments/cfp/virus-2027 --gate` plays nine scripted mayors through 40 outbreaks. It has to show a wide
spread, no mayor winning more than 70% of outbreaks, a ban that costs the best mayor 8 or more days, and no town reaching the safety stop.
Passed Dec 26: always open falls on day 60 and always lockdown on day 90 (medians); with the ban the best scripted mayor falls on day 74.
The numbers were found by a search over many towns, so say "in our game", never "the science says".

Tests: `python3 experiments/cfp/test_virus.py`
