# The football draft: four AIs draft teams from 22 years of title games, then coach them

For the AIRunsEverything channel. It runs on the same runner as the playoff experiments (`bracket.py`, `"format": "draft"`,
folder `draft-2026`), with the same four AIs, called the same way. The game itself is played by the reusable engine in
`experiments/football/` (see its README).

Everything on this page was written before the run. Nothing here may change after `draft-2026/draft.json` has been used
by a real run.

## The pool

Both teams of every national championship game of the 2004 to 2025 seasons: 44 teams. Each team gives four units
(offense, defense, special teams, coaching staff), so 176 units. A unit can be drafted once; the other units of the same
team stay available.

Why 2004: the ratings are computed from one source for every team (ESPN's team statistics and standings), and that
source has no team statistics before the 2004 season. So 2001 Miami and 1995 Nebraska are not in the pool, and the
episode must not say "the greatest teams ever". It can say what the pool is.

The ratings are fixed in `experiments/football/data/pool.json` and are explained in `experiments/football/README.md`.
In short: offense = points scored per game above that season's FBS average; defense = points allowed per game below it;
special teams = a points figure from field goal accuracy, punting average and punt return average; staff = the playbook
(the team's real run share and plays per game) and a situational rating (third-down conversion rate minus 40). They are
not adjusted for schedule strength. `draft-2026/data-pack.md` is the pool as the AIs see it: every team's real record,
points, the numbers behind each rating, and the ratings. The AIs see everything; nothing is hidden from them.

## The draft

Four teams, called Team 1 to Team 4. Which AI is which team comes from the seed (below), not from me. A snake draft of
four rounds: 1-2-3-4, 4-3-2-1, 1-2-3-4, 4-3-2-1. Each team ends with one unit of each kind and may take the kinds in any
order. Every pick is one fresh call: the rules, the pool, every pick so far, and "it is your pick".

An answer that cannot be used (no JSON, a unit the team already has, a team not in the pool, a unit already taken) is
asked again with the reason, up to three asks. After three, the pick is assigned: the best-rated unit left of the first
kind the team still needs, and the pick is marked `auto`. The episode says so if it happens.

The AIs are never told which AI the other teams are, and no prompt names a model.

## The games

Semifinals Team 1 v Team 4 and Team 2 v Team 3, then the final. Neutral field. Each AI coaches the team it drafted:
before every drive the approach (run, balanced, pass) and tempo (hurry, normal, slow); on defense, what to key on,
without knowing the other call; every fourth down (go, punt, field_goal); kick or two after a touchdown; deep or onside
when kicking off behind in the last five minutes. Every decision is one fresh call that shows the rules
(`prompt-draft-rules.md`, the same numbers the engine uses), both teams, every finished drive and the situation. On
fourth down the coach also sees the drive being played. In the final both coaches also see every drive of both
semifinals.

A coaching answer that cannot be used is asked once more. If the second is unusable too, the engine's chart coach makes
that one call, and it is logged (`fallback`) and counted in `summary.json` (`chart_coach_calls`). When overtime rules
force a two-point try there is no choice, so no call is made.

## The seed

`draft-2026/draft.json` holds the seed (`"1221"`, the air date), the cost limit and the time limit, and names the engine
(`rules_version`, `engine_sha256` = SHA-256 of `sim.py` + `pool.json`). The run refuses to start if the engine or the
pool is not the one named. From the seed come: which AI is Team 1 to 4 (`draft-order-<seed>`), and each game's dice
(`<seed>-semifinal-1`, `<seed>-semifinal-2`, `<seed>-final`).

A dry run plays seed `dry-<seed>`, never the real one, so the real seed's draft order and dice are used for the first
time in the run itself. The engine was tuned on other seeds (see `experiments/football/test_sim.py`), before this file
was written.

## One run, and which run counts

`"tries": 1`. The first run that completes is the one the episode uses, whatever happens in it. A run is not completed
if a provider stays down, the cost limit (`max_usd`) or the time limit (`max_minutes`) is reached, or the runner itself
fails: it stops, writes `"completed": false` and what stopped it, and is kept in `experiments/runs/` but not used. The
next attempt gets a new name and starts again from the draft. If that ever happens the episode says how many attempts
there were.

    {"name": "draft-1", "format": "draft", "season": "draft-2026", "tries": 1,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Pushing that as `bracket.json` to `main` starts a paid run: Daniel's OK first.

## Run draft-1 (Dec 10 2026) and the answer-length limit

`draft-1` completed (211 calls, $0.53) and replays exactly, but it was not the same contest for all four AIs, through a
fault in this runner and not in any AI. `draft.py` capped every answer at 700 tokens. Only the direct Anthropic call uses
that number, and there the model's thinking counts toward it: Claude Haiku 5.5 spent 355 to 700 output tokens on
answers of about 70 visible tokens, and whenever it reached 700 the answer came back empty or cut mid-sentence
(`[CUT OFF AT MAX_TOKENS]` in the call logs). In the draft 10 of its 11 answers were unusable, so three of its four picks
(picks 3, 11 and 14) were assigned by the rule above; in its semifinal 28 of its 48 coaching answers were unusable and
11 decisions went to the chart coach. The other three AIs had no unusable answer.

Changed after `draft-1`, and nothing else: `MAX_TOKENS` is 6000 (the number `bracket.py` uses for its other
questions), and `summary.json` now counts unusable answers by model so this is seen at once. The engine, the pool, the
prompts, the seed and every rule above are as they were (`engine_sha256` in `draft-2026/draft.json` is unchanged).

### Amendment, Dec 10 2026: draft-1 is not used, draft-2 is the run that counts

Written after `draft-1` and before `draft-2`. The rule above says the first completed run is used whatever happens in
it. `draft-1` completed, and it is set aside all the same, for one reason only: this runner's own answer-length limit cut
one AI's answers off, so the four did not play under the same conditions. It is not set aside for its result. Daniel
decided this on Dec 10 2026 after seeing both the fault and the result (Gemini beat GPT 37 to 15 in the final).

`draft-2` is one run with the same seed, the same engine and pool (`engine_sha256` unchanged), the same prompts and the
same rules; only the limit differs (6000 tokens instead of 700). The same seed gives the same draft order (Team 1 Grok,
Team 2 Gemini, Team 3 Claude, Team 4 GPT) and the same dice for each game, though different calls lead to different
games. The rule above applies to `draft-2` with no further exception: if it completes, it is the run the episode uses,
whatever happens in it. `draft-1` stays in `experiments/runs/`, and the episode says that a first run was thrown out and
why.

## What a run saves (`experiments/runs/<name>/`)

- `prompt-draft.txt`, `prompt-game.txt`: the fixed part of every prompt, with their SHA-256 in `summary.json`.
- `draft-calls.json`: every draft call (the rest of its prompt, the reply, tokens, cost, valid or why not).
- `draft.json`: the order, the 16 picks with each AI's reason, the four teams as the engine got them.
- `semifinal-1.json`, `semifinal-2.json`, `final.json`: the whole game (every drive, every decision with its reason, the
  engine's numbers), and `...-calls.json`: every coaching call with its prompt and reply.
- `summary.json`: teams, scores, champion, calls, cost.

## Free checks

    python3 experiments/football/test_sim.py            the engine: replay, scoring level, better units win more
    python3 experiments/cfp/test_draft.py               the runner, with stand-in answers and faults put in on purpose
    python3 experiments/cfp/bracket.py --format draft --season draft-2026 --tries 1 --dry-run --out /tmp/x --models \
        anthropic:claude-haiku-5-5 kie:gpt-6-1-terra kie:grok-4-7 kie:gemini-4-hydrogen
    python3 experiments/cfp/draft.py --check experiments/runs/<name>

The last one re-derives a finished run from its own files: the draft is legal and in snake order, each team is the four
units it drafted with the pool's ratings, every game replays to the same drives and score from its seed and its saved
decisions, and the final was played by the two semifinal winners. The run does this itself before it reports a champion.

`python3 experiments/cfp/draft.py --pin experiments/cfp/draft-2026` writes the engine's fingerprint into `draft.json`.
Only before the run.

## For the video

Every claim comes from the run's files. A reason quoted from an AI is its `why`, checked against what the files show
(the AIs have slipped on facts before). The pitch hoped for a 2019 LSU offense against 2011 Alabama defense fourth
down: that only happens if the AIs draft those units onto opposing teams and the game gets there. It is not staged.
