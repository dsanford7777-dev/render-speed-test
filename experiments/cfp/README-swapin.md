# One team changed in the playoff (AIRunsEverything)

What if another team had Boise State's place in the 2026-27 College Football Playoff? Daniel, Dec 27 2026: Alabama in
one episode, USC "the same way" in another. Each is its own paid run and needs his OK first.

## The question
The picks experiment again (README-picks.md): the same models, the same season record, all 11 games, 3 fresh tries.
Only the 12 seed changes. The comparison is run `cfp-picks-1`, the same question with Boise State in the bracket.

`python3 experiments/cfp/swapin.py Alabama` prints every line of the prompt that differs:
- one new sentence says which team was put in and which was taken out;
- the first-round line, the seed list and the bracket notes name the new team;
- "Your picks will be scored against the real results" is taken out, because this bracket is never played.

The new team keeps the 12 seed: the other 11 are the committee's top 11, so No. 12 USC or No. 13 Alabama would come after them.

## How to run
`bracket.json` on main:

    {"name": "cfp-swapin-alabama-1", "format": "cfpswapin", "replacement": "Alabama", "season": "season-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

## Decided before any run
- Try 1 of each AI is the bracket the video shows (its first valid try if try 1 is not valid, and the video says so).
  Tries 2 and 3 are only for "x of 12" counts.
- No results of real playoff games are in the prompt, and these picks are not scored.
- A difference from `cfp-picks-1` in a game the new team does not reach can be chance, since each try is a fresh call.
  The video only credits the new team with its own games.
- The video says USC was ranked one place ahead of Alabama.
- These are the AIs' picks, not a prediction of what would have happened.
