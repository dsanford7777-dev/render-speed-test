# "We deleted the rankings and asked 4 AIs to pick the playoff again" (episode): where every claim comes from

Run: `cfp-secbias-1` (`experiments/runs/cfp-secbias-1/<model>/try-N.json`; 4 models x 3 tries, all 12 answers valid;
`summary.json`). Models: `claude-haiku-5-5`, `gpt-6-1-terra`, `grok-4-7`, `gemini-4-hydrogen`.
The file every AI was given: `experiments/cfp/season-2026-secbias/data-pack.md` (`NP L535` = line 535). It holds no
committee ranking, no poll, no seeds and no real field (`experiments/cfp/README.md`, "The no-rankings question";
`check_pack_norank.py`). The committee's real field and the first video's answers are used by the narration only:
`experiments/cfp/season-2026/data-pack.md` (`DP L57`) and run `cfp-bracket-1`.
Rule written before the run (README): each AI's first try is the one shown; tries 2 and 3 are used only for "x of 3" and
"x of 12" lines. All four first tries were valid.
`python3 experiments/cfp/check_video_norank.py` re-checks every board, count, quote and number below against the run and
both packs (188 checks for the episode and its two shorts).
On the boards, the arrows and NEW tags compare an AI's seed with the committee's, which the AIs never saw.
Internal note, not for the video or its description: the GPT, Grok and Gemini answers came through Kie.ai.

## Segment 0
- "Last time, we gave 4 AIs the whole college football season, and the committee's rankings": run `cfp-bracket-1`
  (video RQXshRzJNPw); its pack lists the committee's top 25 and seeds (DP L57 on).
- "So we deleted every ranking, and ran it again": README, "The no-rankings question"; `check_pack_norank.py` searches the
  pack for ranking words and finds none.
- "This time, all 4 put the same team at number 1. And it isn't Georgia": seed 1 is Utah in all 12 answers. The
  committee's seed 1 is Georgia (DP L57 block).

## Segment 1
- "Same 4 AIs. Same 901 games": the same four models as `cfp-bracket-1`; NP L1 on (901 games, built from the same
  `season-2026/games.csv`).
- "No committee ranking. No polls. No real bracket": see above. Board "THE FILE".
- "Every team's strength of schedule": each team's `schedule:` line (opponents' record, opponents' opponents' record,
  record against winning FBS teams, home and away), e.g. NP L536. Board "SCHEDULE STRENGTH" ("How good were the teams they played?").
- "How each conference did against the others, counted straight from the scores": NP section 3 (L29 on). Board "OUT OF
  CONFERENCE": SEC 31-3, Big 12 24-8, Big Ten 31-11, ACC 20-19 (each conference against all FBS teams outside it).

## Segment 2
- "Build your own 12-team playoff. 3 tries each. You'll see each AI's first": `prompt-secbias.md`; `summary.json`
  (`tries_per_model` 3); the README rule above.

## Segment 3
- "The committee has Georgia at 1, and unbeaten Utah at 2": DP L57 block (Georgia 12-1, Utah 13-0).
- "All 4 AIs flipped them. In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2": every `try-N.json`.

## Segment 4
- "Claude's reason: an undefeated record is the tiebreaker": `claude-haiku-5-5/try-1.json`, `what_decided_it`: "...I
  treated an undefeated record as a tiebreaker for the top seed."
- "In the file, Utah's opponents won a little more often than Georgia's did": NP L536 (opponents 79-54, .594) and NP
  L1718 (78-55, .586). Board "OPPONENTS' RECORD".

## Segment 5
- "Indiana. The Big Ten champion. The committee made it the 9 seed, on the road": NP L16 block (Big Ten Championship);
  DP L57 block (seed 9); DP L71 (Indiana at BYU).
- "Every AI moved it up. All 12 answers give Indiana a home game, or a week off": Indiana's seed in the 12 answers:
  Claude 5, 5, 4; GPT 7, 4, 5; Grok 3, 5, 5; Gemini 4, 4, 4 (seeds 1 to 4 get a bye, 5 to 8 a home game). Board
  "INDIANA'S SEED" shows the first tries. Label "SEEDS 3 TO 7".

## Segment 6
- "Texas. The committee's 5 seed, with 3 losses": DP L57 block; NP L1748 (10-3).
- "No AI had Texas higher than sixth. Gemini put it tenth, all 3 times": Texas's seed: Claude 6, 8, 10; GPT 8, 6, 8;
  Grok out, 8, 8; Gemini 10, 10, 10. Board "TEXAS'S SEED" shows the first tries.

## Segment 7
- "One place is saved for the best team from the smaller conferences": NP L8 (the Group of Six automatic bid).
- "The committee gave it to Boise State": DP L57 block (seed 12).
- "Gemini gave it to New Mexico instead. Its reason: a stronger schedule": `gemini-4-hydrogen/try-1.json`: New Mexico
  seed 12 (".556 strength of schedule"); Boise State in `first_four_out` ("stronger schedule"). NP L1439 (74-59, .556)
  and L1594 (67-63, .515). Board "OPPONENTS' RECORD". Label "11-2, PAC-12 CHAMPION" is Boise State's (NP L16 block).

## Segment 8
- "GPT took both, New Mexico and Boise State, and cut Iowa": `gpt-6-1-terra/try-1.json`: seeds 11 and 12; Iowa first in
  `first_four_out`.
- "It called that its closest decision": `hardest_call`: "Iowa versus Boise State was closest. ..."

## Segment 9
- "Claude kept Boise State, added UTSA, and gave its last spot to Oregon. A team that went 8 and 4":
  `claude-haiku-5-5/try-1.json`: seeds 7, 11, 12; NP L856.
- "Its reason: 5 wins over teams with winning records": its line for Oregon: "8-4 Big Ten team with five wins over
  winning teams..."; NP L857 (against winning FBS teams 5-3).
- "That left out BYU, and Iowa": both are in the committee's 12 (DP L57 block) and not in Claude's.

## Segment 10
- "Grok put in 5 teams from the smaller conferences. Liberty is its 6 seed": `grok-4-7/try-1.json`: Liberty 6, UTSA 7,
  Boise State 8, Jacksonville State 9, New Mexico 10.
- "It left out Texas, Tennessee, Miami, BYU and Texas Tech": the five of the committee's 12 not in that answer.

## Segment 11
- "It said Liberty had a good strength of schedule": its line for Liberty: "Liberty's 11-2 record with good SOS as top G6".
- "The file says Liberty's opponents went 60 and 73": NP L1054 (.451).
- "On its next 2 tries, Grok picked 0 teams from the smaller conferences": `try-2.json`, `try-3.json` (UCLA and USC take
  the place; `rules_note` in both says the bid was not followed).

## Segment 12
- "Not one has the committee's 12 teams": 0 of the 12 answers.
- "Alabama got in once": only `claude-haiku-5-5/try-3.json`.
- "Last time, 9 of 11 answers picked Georgia": `cfp-bracket-1`, champion Georgia in 9 of its 11 valid answers.
- "This time, it's a split. Utah 6, Georgia 6": champion Utah: Claude 3, GPT 2, Grok 1; Georgia: GPT 1, Grok 2, Gemini 3.

## Segment 13
- "The real playoff starts December 18": DP L71. Board "ROUND 1: DEC 18-19".
