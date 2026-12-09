# "Georgia was number one zero times" (short): where every claim comes from

Its own story, not a cut of the no-rankings episode (`src/videos/norank`): the 1 seed and the champion in all 12 answers.
Run: `cfp-norank-1` (`experiments/runs/cfp-norank-1/<model>/try-N.json`; 4 models x 3 tries, all 12 valid).
The file every AI was given: `experiments/cfp/season-2026-norank/data-pack.md` (`NP L535` = line 535), with no ranking of
any kind. The committee's seeds: `experiments/cfp/season-2026/data-pack.md`, the block under L57.
`python3 experiments/cfp/check_video_norank.py` re-checks every board, count, quote and number below.
Internal note, not for the video or its description: the GPT, Grok and Gemini answers came through Kie.ai.

## Segment 0
- "The committee says Georgia is the number 1 team in college football": the committee's seed 1 (and No. 1 in its final
  ranking). Board "THE COMMITTEE".
- "We asked 4 AIs, 12 times, with every ranking deleted": 4 models x 3 tries; `experiments/cfp/README.md`, "The
  no-rankings question".
- "Georgia was number 1... 0 times": seed 1 is Utah in all 12 answers. Label "0 OF 12".

## Segment 1
- "Each AI got all 901 games of the season. No polls. No committee ranking. Just scores, and strength of schedule": the
  pack; `check_pack_norank.py`.
- "The job: build your own playoff": `prompt-norank.md`.

## Segment 2
- "All 12 answers have the same 1 seed. Utah. 13 and 0. The only unbeaten team in the country": every `try-N.json`; NP
  L535; no other FBS team in the pack has 0 losses (checked by the script).

## Segment 3
- "All 12 have Georgia at 2": every `try-N.json`.
- "Utah's opponents went 79 and 54. Georgia's, 78 and 55": NP L536 (.594) and NP L1718 (.586).
- "The difference is the loss. Georgia has 1. Utah has none": NP L1717 (12-1) and L535 (13-0).

## Segment 4
- "We also asked each AI who wins it all. 6 answers said Utah. 6 said Georgia": `champion` in the 12 answers: Utah:
  Claude 3, GPT 2, Grok 1; Georgia: GPT 1, Grok 2, Gemini 3.

## Segment 5
- "Gemini ranked Utah first all 3 times... and picked Georgia to win it, all 3 times": `gemini-4-hydrogen/try-1.json` to
  `try-3.json`.
- "Its reason: Georgia outscored its opponents, 549 to 170": NP L1717 (points 549-170). Gemini's `champion_why`: try 1
  "Georgia's dominant +379 point differential..." (549 minus 170), tries 2 and 3 "549-170 scoring margin".
