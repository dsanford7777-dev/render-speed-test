# "No AI put Alabama in the playoff. Then it grew to 24 teams." (short): where every claim comes from

Its own story, not a cut of the 24-team episode (`src/videos/cfpbig`): Alabama's path through every valid answer.
Runs: `cfp-24team-1` (`experiments/runs/cfp-24team-1/<model>/try-N.json`, 4 models x 3 tries; 11 of the 12 answers are
valid, `grok-4-7/try-3.json` is not) and, for the first sentence, `cfp-bracket-1` (the 12-team run, 12 answers).
Real-season facts: `experiments/cfp/season-2026/data-pack.md` (`DP L127` = line 127), the file every AI was given.
`python3 experiments/cfp/check_shorts24.py` re-checks every number, score and board line below (67 checks for the two shorts).
Every score is an AI's own pick, not a real result; the narration says so (segment 5) and each score label says whose pick it is.

## Segment 0
- "Alabama went 9 and 3 this year": DP L127 (9-3, committee No. 13). Label "3 LOSSES: Georgia, Tennessee, Auburn": its
  schedule under DP L127 (Oct 10 Georgia 17-20, Oct 17 at Tennessee 10-26, Nov 28 Auburn 23-30).
- "The committee left it out of the playoff": DP L73 ("Left out: No. 12 USC and No. 13 Alabama"). Board "FIRST TWO OUT:
  NO. 12 USC / NO. 13 ALABAMA": the same line ("the two highest-ranked teams not in the field").
- "So did every AI in our last video. 12 brackets. Zero with Alabama": run `cfp-bracket-1`, Alabama is in the bracket of
  0 of the 12 answers (11 valid answers, plus the 12 seeds Claude's first try had listed before it was cut off).

## Segment 1
- "The same 4 AIs, next season's format: 24 teams": run `cfp-24team-1`, same four models; the 24-team format starts with
  the 2027 season (`experiments/cfp/README.md`, "The 24-team question").
- "Each one played it out 3 times. One answer was thrown out, so that's 11 playoffs": `summary.json` (12 answers, 11
  valid; Grok's try 3: its games do not match its own field).

## Segment 2
- "Alabama made all 11. Always as the 13 or 14 seed": seed 13 in nine answers, seed 14 in two (Claude try 3, Grok try 2).
- "Which means a home game in round 1": seeds 9 to 16 host seeds 17 to 24 (`prompt-24.md` L15). Board "ROUND 1: SEEDS 9 TO 16 / PLAY AT HOME".
- "Alabama won that game every single time. 8 times, over Ohio State": round 1 winner Alabama in all 11; the loser is
  Ohio State 8 times, Oregon 2 (Claude try 2, Grok try 2), Ole Miss 1 (Claude try 1). Label "11-0, round 1, at home".

## Segment 3
- "Round 2 is on the road. 9 trips to Wake Forest, 2 to Notre Dame": the round 1 winners go to seeds 1 to 8
  (`prompt-24.md` L16). Alabama's round 2 opponent: Wake Forest (its 4 seed) in nine answers, Notre Dame (its 3 seed) in
  two. Label "SEEDS 4 AND 3: a week off, then at home".
- "With Claude, GPT and Grok, Alabama lost that game every time. 0 for 8": Claude 0-3, GPT 0-3, Grok 0-2 (two valid tries).

## Segment 4
- "In all 3 of its tries, Alabama wins at Wake Forest": `gemini-4-hydrogen/try-1.json`, `try-2.json`, `try-3.json`, game
  `R2-4`: Alabama 31-27, 31-27, 31-28. The board is Gemini's first try (Alabama seed 13, Wake Forest seed 4).
- "And in all 3, Texas knocks them out one game later": game `QF-4v5`: Texas 27-20, 27-20, 27-21.

## Segment 5
- "In 11 playoffs, Alabama never got past the quarterfinals": its last game is round 2 in eight answers and the
  quarterfinal in three, a loss every time. Board "ROUND 1: 11-0 / ROUND 2: 3-8 / QUARTERS: 0-3"
  (quarterfinals).
- "Every score here is an AI's pick, not a real result": each AI decided every game itself (`prompt-24.md` L19).

## Not said
- No AI is called the winner. The video does not say which provider served the models.
