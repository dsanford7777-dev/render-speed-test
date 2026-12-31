# Four AIs redesign San Francisco's ambulances (AIRunsEverything long-form, planned for Sun Feb 28 2027)

Four AIs get the same 2025 facts and the same ambulance hours. Each writes a plan: shifts, waiting posts, and how many ambulances to hold
back. The code then replays the 2026 calls against each plan. **It is a simulation. It does not show that a plan would work in the real city.**

Data: data.sf.gov `nuek-vuh3` (one row per vehicle sent), downloaded Dec 30 2026. Raw files are not committed.

## The gate before the paid run (written Dec 30 2026, before the simulator existed; do not loosen)

The simulator is fitted on January to June 2025 only. It then replays July to December 2025 with today's setup. All must hold against the
real records for the same months, for life-threatening calls (final priority 3, not upgraded on the way), clock = ambulance dispatched to
first ambulance on scene:

1. Share reached within 10 minutes: within 2.0 percentage points of the real share.
2. Median response time: within 0.5 minutes.
3. 90th percentile: within 1.5 minutes.
4. Each 4-hour block of the day: share within 5 points of the real share.
5. Neighborhoods with 200 or more such calls: correlation of the simulated and real share is 0.6 or higher.
6. Common sense: 15% fewer ambulances gives a worse share, 15% more gives a better one.

If any fails, the paid run does not start and Daniel is told.

**Result, Dec 30 2026: passed on all six** (one test on July to December 2025). Real 84.7%, median 6.20, 90th percentile 11.48; replay 84.2%,
6.05, 11.51. Largest gap in a 4-hour block under 3 points; neighborhood correlation 0.87; 15% fewer crews 77.0%, 15% more 87.0%.

## Rules of the contest (written Dec 31 2026, before the paid run; do not change after it)

The AIs are asked by `ambulance.py` (`"format": "ambulance"`, folder `ambulance-sf`), three tries each. The replay is
`experiments/ambulance_sim/replay.py`, free, on the calls of Jan 1 to Dec 28 2026. The AIs see 2025 facts only.

- **Score**: share of life-threatening calls (not upgraded on the way) with the first ambulance there within 10 minutes of the call being ready
  to send. Waiting for a free ambulance counts. Mean of three seeds, then of the AI's three final plans. Highest wins. A gap under 0.3 points is a tie.
- **Equal hours**: at most 3,500 scheduled city hours a week, at most 35 on duty at once. With overtime that is about today's 3,630.
  Private and basic crews work as they really did. A plan that breaks a rule is sent back with the reason, up to twice.
- **One change** after three reviews with names removed. Both versions are replayed, so we can say whether the reviews helped.
- **Bad days**, same plans, reported apart from the score: (1) every hospital hand-over takes 20 minutes longer all year; (2) 15% of city crews
  missing all year; (3) every Friday at 7 PM, 20 life-threatening patients within 10 minutes at Market and Powell, scored 7 to 11 PM.
- **Second plan**: no limit on hours, must reach 90%. Fewest scheduled hours wins, by the mean of the tries; a plan under 90% fails.
- Also shown: slowest neighborhood (200 or more such calls), how busy crews are, waits of the other calls.
- **Today** is the real 2026 result (85.4%) and the replay's version of it (84.0%). Compare plans with the replay's version.

Say in the video: it is a simulation; plans assume every crew goes where the list says (we also report a run where half the free crews do not);
the city's rosters and waiting posts are not published, so today's are worked out from the records; hospital choice is estimated. Never say
lives saved, and never say the city should adopt a plan.

A hospital closing was dropped as a test before the run: sending General's patients to the next hospital shortened trips in the replay, so it
tested nothing.
