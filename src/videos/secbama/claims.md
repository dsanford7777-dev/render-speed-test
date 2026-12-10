# "Grok picked the playoff three times" (short): where every claim comes from

Its own story, not a cut of the no-rankings episode (`src/videos/norank`): Grok 4.7's three answers.
Run: `cfp-norank-1`, `experiments/runs/cfp-norank-1/grok-4-7/try-1.json`, `try-2.json`, `try-3.json` (all valid).
The file it was given: `experiments/cfp/season-2026-norank/data-pack.md` (`NP L1053` = line 1053), with no ranking of any
kind. The committee's real field (for "no Texas, no Tennessee, no Miami" and the boards' arrows):
`experiments/cfp/season-2026/data-pack.md`, the block under L57.
`python3 experiments/cfp/check_video_norank.py` re-checks every board, count, quote and number below.
Internal note, not for the video or its description: Grok's answers came through Kie.ai.

## Segment 0
- "We asked Grok to pick the college football playoff, 3 times. Same file. Same question": `summary.json`
  (`tries_per_model` 3; one prompt, `prompt.txt`).
- "3 different playoffs": the three brackets differ (boards "GROK: TRY 1", "TRY 2", "TRY 3").
- "The first one has no Texas, no Tennessee, and no Miami": try 1's 12 teams. Board "NOT IN GROK'S TRY 1": Texas 10-3
  (NP L1748), Tennessee 10-2 (NP L1733), Miami 11-2 (NP L80); the committee's seeds 5, 6 and 7.

## Segment 1
- "All 901 games of the season, and no rankings of any kind. Just results, and strength of schedule": the pack
  (`experiments/cfp/README.md`, "The no-rankings question").

## Segment 2
- "Try 1. Grok put in 5 teams from the smaller conferences. Liberty. UTSA. Boise State. Jacksonville State. New Mexico":
  seeds 6 to 10 of try 1; all five are in Group of Six conferences (NP L30).
- "Liberty is the 6 seed. That's a home playoff game": seeds 5 to 8 host the first round (NP L5 block).

## Segment 3
- "Grok's reason: a good strength of schedule": its line for Liberty: "Liberty's 11-2 record with good SOS as top G6".
- "In the file, Liberty's opponents went 60 and 73. A losing record": NP L1054 (opponents 60-73, .451).
- "Liberty lost its conference title game... to Jacksonville State": NP L18 (Jacksonville State 20, Liberty 17). Label
  "20-17, Conference USA title game".
- "A team Grok seeded 3 spots lower": Jacksonville State is seed 9 in try 1.

## Segment 4
- "Try 2. This time, 0 teams from the smaller conferences": try 2's 12 teams. Board "SMALL CONFERENCES".
- "Its reason: their leagues rarely beat power opponents": try 2, `rules_note`: "All four power champions are in, but no
  Group of Six team is, because their leagues rarely beat power opponents."
- "In the file, they went 3 and 73 against the power conferences": NP section 3, the six Group of Six conferences
  against power-four teams: 1-10, 0-10, 1-17, 1-9, 0-12, 0-15. Board "SMALL V POWER".

## Segment 5
- "Try 3. 0 again": try 3's 12 teams.
- "Texas, Tennessee and Miami were back in, both times": try 2 seeds 8, 9 and 7; try 3 seeds 8, 9 and 6.

## Segment 6
- "All 3 times, Grok's 1 seed was Utah": seed 1 in the three answers.
