# The second-chance playoff picks experiment (AIRunsEverything)

Before the 2026-27 College Football Playoff, each AI picked all 11 games (run `cfp-picks-1`, README-picks.md). After
the real first round (December 18 and 19, 2026), each AI is shown what happened and its own first picks, and picks
the seven games that are left again. The episode (Tuesday December 29, 2026) shows what each AI kept, what it had to
change, what it chose to change, and whether its champion changed.

Topic picked by Daniel on Dec 10 2026. A paid run: his OK on the cost first. This file was written before the first
round was played and before any model was asked.

**The first picks stay the scored ones.** Nothing here changes `cfp-picks-1` or the scorecard videos' points.

## What the models are given
One user message per model, in this order (`prompt-repicks.md`, filled in by `repicks.py`):

1. The four first-round games as played: winner, loser and final score, nothing else (no statistics, no report).
   They are read from `"results"` in `picks-2026.json`, the same entries the scorecard episodes use, each from a
   named source (in the commit message that adds it). `repicks.py` refuses to run until all four are there and
   refuses a result that does not fit the bracket.
2. The model's own official picks from `cfp-picks-1` (try 1, or its first valid try): all 11 games with its scores,
   confidence numbers and reasons, and its champion, word for word.
3. The seven games left, with the real first-round winners written into the quarterfinals.
4. `season-2026/data-pack.md`, byte for byte the pack of `cfp-picks-1`. Nothing in it is later than December 6,
   2026. The four results are the only later facts a model gets.

Part 2 is the only part that differs between models. Every other byte is the same for all of them; the run saves the
shared part (`prompt-common.txt`, its SHA-256 in every result file) and each model's full message
(`<model>/prompt.txt`). No message names a model or a provider.

Why each AI sees its own first picks: without them a "change" could be nothing more than a different answer on a
different day (in `cfp-picks-1` one model's champion differed between its own three tries). Shown its picks, a model
that changes one has decided to.

The prompt says keeping is not better than changing and changing is not better than keeping, and that the first picks
stay the scored ones.

## How to run
After the four results are in `picks-2026.json` on main, `bracket.json` on main (the existing workflow, unchanged):

    {"name": "cfp-repicks-1", "format": "cfprepicks", "season": "season-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Same four models, called the same way as in `cfp-picks-1`; each try is a fresh call. Results:
`experiments/runs/<name>/prompt-common.txt`, `<model>/prompt.txt`, `<model>/try-N.json`, `summary.json`.

A valid answer (`repicks.check`): the seven games in order (`QF-FIESTA`, `QF-COTTON`, `QF-PEACH`, `QF-ROSE`,
`SF-ORANGE`, `SF-SUGAR`, `FINAL`); each quarterfinal between the seeded team and the real first-round winner; each
later game between the teams the answer's own picks put there; a score with the winner's points first and no tie; a
confidence that is a whole number from 50 to 100; the champion is the winner of its FINAL; `toughest_call.game` is one
of the seven ids. An answer that is not valid is kept and reported, never asked again.

Free checks (no model call; the first-round results in them are made up and only in memory):
`python3 experiments/cfp/test_repicks.py`.

## Decided before the run
- **The second-chance picks.** Try 1 of each model is its second-chance set: the one the videos show. If try 1 is not
  valid, the videos say so and its first valid try is used. Tries 2 and 3 are only used to say how often a model did
  the same thing ("changed its champion in 1 of 3").
- **Compared with what.** Always with that model's official first picks (the ones it was shown), game by game, by
  the winner of the game:
  - **kept**: the same team wins that game in both sets (even if its opponent is now a different team);
  - **forced**: the team its first picks had winning that game lost in the first round, so the pick could not stand;
  - **chose**: the team its first picks had winning that game is still in the playoff, and the model now has another
    team winning it. This covers later rounds too: if a model now has a different semifinal winner because it
    changed a quarterfinal, both are its own choices.
- **"Changed its champion"** means the champion of its second-chance set (try 1) is not the champion of its official
  first picks. It is "forced" only if its first champion lost in the first round.
- **No points.** The second-chance picks are never added to the scorecard. A later video may say how many of the
  seven games each set got right, side by side (`repicks.py score`), and says they are second-chance picks.
- **Scores and confidence** are the model's own numbers, not results or odds. A video may say a model's confidence in
  a pick went up or down between the two sets; both numbers are its own.
- **An upset** means the lower-seeded team (the bigger seed number) winning the game, as before.
- The reasons a model writes (`why`, `first_round_lesson`, `biggest_change`) can contain slips. A quoted reason is
  checked against the four results and the pack before it is used. A model's own statement of what it changed is
  never used in place of the comparison above.
- The videos say this is one setup (one prompt, one season file, each model's first answer), not a leaderboard of
  the models in general.

## Reading the run

    python3 experiments/cfp/repicks.py compare experiments/runs/cfp-repicks-1

prints every model's first picks next to its second-chance picks, each of the seven games marked kept, forced or
chose, its champion before and now in every try, and what it wrote.
