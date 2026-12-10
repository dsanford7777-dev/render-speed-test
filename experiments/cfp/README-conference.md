# The toughest-conference experiment (AIRunsEverything)

Each AI is given every game of the 2026 college football season and ranks the ten FBS conferences from toughest to
least tough, then defends its number 1. No winner is declared; the video shows what each one said. Idea: a viewer's
comment on the playoff bracket video; approved by Daniel on Dec 7 2026.

## What the models are given: game results only
Daniel's rule for this episode: game data only, NO poll rankings. A viewer pointed out that the playoff episodes gave
the AIs the committee's ranking and the AP poll, and the channel answered that this episode would not.

`conf-2026/data-pack.md` is built by `conference.py` from the same checked game files as the bracket experiment
(`season-2026/games.csv`, 901 games, and `teams.csv`, 138 teams; see README.md for where they come from and how
they were checked). It does NOT contain: the committee's ranking, the AP poll, the playoff field or seeds, the
playoff's rules, or the words "power conference" / "Group of Six". `conference.py` stops if the words in its `BANNED`
list turn up in the pack.

Nothing in the pack is in an order that suggests an answer: conferences are alphabetical, teams are alphabetical
inside their conference.

What the pack holds:
1. The ten conferences: number of teams and the title game's score.
2. Conference against conference: each conference's record outside its own league (all, against FBS teams, against
   FCS teams) and the head-to-head table. Plain counting of the games in the pack: a game counts when the two teams
   are not in the same conference. Title games and the five late-November games between conference mates that ESPN
   does not flag as conference games (Boise State at Colorado State, Oregon State at Fresno State, Texas State at
   Utah State, San Diego State at Washington State, North Dakota State at San José State) are therefore not in it.
3. Every game between two FBS teams of different conferences, grouped by the pair, winner first.
4. Every team's every game, with the opponent's conference and final record.

Independents (Notre Dame, UConn) are in the data because they played conference teams; the prompt says they are not
a conference and cannot be ranked.

## The question
`prompt-conference.md`, word for word, followed by the pack: one user message, the same bytes for every model (its
SHA-256 is in every result file). Rank the ten conferences 1 to 10; what "toughest" means is left to the model, and
it must say what it weighed. It also names: the best argument against its own number 1, the conference with the best
three teams, the deepest conference, and the one team that played the hardest schedule.

Put this in `bracket.json` (the existing workflow, unchanged):

    {"name": "conf-toughest-1", "format": "conference", "season": "conf-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Models are called as in the bracket runs (see README.md). Results: `experiments/runs/<name>/prompt.txt`,
`<model>/try-N.json`, `summary.json`.

A valid answer (`conference.check`): ranks 1 to 10 in order, each of the ten conference names exactly once as the
pack writes them, "toughest" equal to rank 1, `best_at_the_top` and `deepest` each one of the ten, and
`hardest_schedule.team` a team in the data. An answer that is not valid is kept and reported, never asked again.

## Decided before the first run
- Try 1 of each model is the ranking the video shows. Tries 2 and 3 are only used to say how often a model made the
  same choice ("3 of 3"). If a model's try 1 is not valid, the video says so and shows its first valid try.
- The reasons a model writes can contain slips. A quoted reason is checked against the pack before it is used.
- The video says the AIs saw results only, and that this is one setup, not a leaderboard of the models.

## Run conf-toughest-1 (Dec 8 2026): only Claude answered
`experiments/runs/conf-toughest-1/`: Claude Haiku 5.5 (called straight from Anthropic) gave three valid answers. All
nine calls to GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen failed without an answer: Kie.ai's address did not
resolve (`Name or service not known`; a public DNS lookup at 00:50 UTC on Dec 9 returned "no such domain" for
`kie.ai` itself). Nothing was charged for them; the run cost $0.03. The runner now checks the address before it asks
anything (`kie_reachable` in bracket.py) and stops without using up the run name.

The three missing models are asked under a new run name with the same prompt (the same SHA-256,
`16941329b80577e3...`); Claude's three answers stand and are not asked again. The video's rules above apply to each
model's own tries.
