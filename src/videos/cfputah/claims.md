# "4 AIs ran the playoff 11 times. Unbeaten Utah won zero." (short): where every claim comes from

Its own story, not a cut of the 24-team episode (`src/videos/cfpbig`): Utah's path through every valid answer.
Run: `cfp-24team-1` (`experiments/runs/cfp-24team-1/<model>/try-N.json`, 4 models x 3 tries; 11 of the 12 answers are
valid, `grok-4-7/try-3.json` is not). Real-season facts: `experiments/cfp/season-2026/data-pack.md` (`DP L567` = line
567), the file every AI was given. `python3 experiments/cfp/check_shorts24.py` re-checks every number, score and board
line below (67 checks for the two shorts). Every score is an AI's own pick, not a real result; the narration says so
(segment 5).

## Segment 0
- "Utah is the only unbeaten team in major college football. 13 and 0": DP L567 (13-0); of the 138 FBS teams in DP
  section 4, Utah is the only one with no loss. Board "138 TEAMS / UNBEATEN: 1". Label "BIG 12 CHAMPION, 9-0 in the
  conference": DP L59 and L567.
- "4 AIs played out a 24-team playoff. 11 playoffs in all": `summary.json` (12 answers, 11 valid).
- "Utah won zero of them": the champion is Georgia in all 11. Label "11 OF 11, champion: Georgia".

## Segment 1
- "In all 11, Utah wins its first 2 games and reaches the semifinals": Utah is seed 1 or 2 in every answer, so its first
  game is round 2; it wins round 2 and the quarterfinal in all 11. Board "UTAH, FIRST 2 GAMES: WON 22 / LOST 0".

## Segment 2
- "That's where GPT and Gemini stop it. 6 semifinals against Notre Dame. 6 losses. Every one of them by 3 points":
  game `SF-B` in `gpt-6-1-terra/try-1..3.json` (Notre Dame 31-28 each time) and `gemini-4-hydrogen/try-1..3.json`
  (Notre Dame 27-24 each time). The board lists the six scores.

## Segment 3
- "Claude and Grok send Utah to the final. 5 finals, all against Georgia. Georgia wins all 5": game `FINAL` in Claude's
  three tries and Grok's two valid tries.
- "3 of them by the same score: 27 to 24": Claude 30-24, 27-24, 27-24; Grok 27-24, 31-24.

## Segment 4
- "One time, Claude even seeded Utah number 1, ahead of Georgia": `claude-haiku-5-5/try-2.json` (Utah 1, Georgia 2); the
  only valid answer with Utah at 1. The board shows that field.
- "Georgia still won": its `FINAL`, Georgia 27-24.
- "Utah's, quote, unbeaten but thinner schedule": from the `why` of that game: "Georgia's SEC-tested resume and
  defence edge Utah's unbeaten but thinner schedule." The board shows the four quoted words; the captions stop while it
  does (the same words are never on screen twice).

## Segment 5
- "Every score here is an AI's pick, not a real result": each AI decided every game itself (`prompt-24.md` L19).
- "13 and 0 in the Big 12 ... 12 and 1 in the SEC": Utah DP L567 and L59; Georgia 12-1, SEC champion (DP L58, L83).

## Not said
- No AI is called the winner. The video does not say which provider served the models.
