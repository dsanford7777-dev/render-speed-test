# The easy-wins-erased bracket (`"format": "cfp12easy"`, AIRunsEverything, slot Fri Jan 1 2027)

From the top comment on the no-rankings Short (116 likes, Dec 22 2026): "It's irrelevant how often you win if you
constantly play terrible teams." So: delete every win over a terrible team and ask the same four AIs again.

## The one rule
A win over a team that did not finish with a winning record (more wins than losses, through the title games of Dec 4-5)
is deleted, and so is every win over an FCS team. Every loss stays. Same rule for all 138 teams. 402 wins go; Utah 13-0
becomes 4-0, Georgia 12-1 becomes 6-1, Texas 10-3 becomes 7-3.

## What the models see (`season-2026-easywins/data-pack.md`)
- Only the 69 teams with a winning record are listed. The others appear only as an opponent in a loss, marked "no winning
  record": their own lists of losses would give the erased wins away.
- Every printed record, opponents' included, is counted from the games that are left (Utah beat "Arizona (0-3)", really
  9-3). A real record beside an opponent would give the erased wins away.
- For the same reason two things the no-rankings pack had are gone: the schedule-strength lines and the
  conference-against-conference table. So this run differs from `cfp-norank-1` in those too, not only in the wins.
- Conference titles stay. Boise State's title win is not among its games: San Diego State had no winning record.
- No ranking, poll or real bracket. The prompt tells the models that wins were deleted, by what rule, and not to guess at them.
- The questions, the models and their settings are those of `cfp-norank-1`, the "before" of this comparison.

`check_pack_easywins.py` compares the finished pack game by game with the no-rankings pack.

## Decided before the run
- Try 1 of each model is shown. Tries 2 and 3 only say how often ("3 of 3", "of 12 brackets"). An invalid try 1 is said
  and the first valid try shown.
- Compared with try 1 of `cfp-norank-1`, and counts over 12 with counts over 12. Neither set is a leaderboard.
- The story is whatever comes out, including "nothing changed".
- One paid run (Daniel, Dec 22 2026; about $0.20, at most $3).

Report: `python3 experiments/cfp/easywins_report.py`
