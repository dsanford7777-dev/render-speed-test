# The conference-swap experiment (AIRunsEverything)

What if certain teams had played in a different conference, and how would the playoff bracket have looked? Idea:
Daniel, Dec 9 2026 ("certain teams playing in a different conferences and how the rankings could have looked").
No winner is declared; the video shows what each AI said.

## What a "trade" is
Two teams swap places for the regular season: each joins the other's conference and plays the other's twelve
regular-season games, with the same opponents, on the same dates, at the same sites. Conference title games are not
part of a trade (the AI says whether the team would have won, lost or missed its new conference's title game). Each
trade is its own what-if: only that pair swaps, everything else is the season as it was played.

Every AI gets the same trades, so that their answers can be put side by side. The trades are in
`swap-2026/swap.json`. `swap.py` refuses a pair from the same conference, a pair that played each other, and a team
that did not play twelve regular-season games.

The trades in the file when this was written (proposed to Daniel; he may name others before the run, and the file as
it stands at the run is what counts):
1. Utah (Big 12, 13-0) and Georgia (SEC, 12-1): the two conference champions at the top of the season.
2. Indiana (Big Ten champion, 11-2) and Texas (SEC runner-up, 10-3).
3. Boise State (Pac-12 champion, 11-2) and Alabama (SEC, 9-3).

Each trade moves one SEC team out and one team from another conference in. Why these: the argument viewers raised
under the earlier bracket videos is whether an SEC record is worth more than the same record elsewhere.

## What the models are given: no rankings
`swap-2026/data-pack.md` = the no-rankings pack (`season-2026-norank/data-pack.md`, the pack of run `cfp-norank-1`),
byte for byte, followed by a section 5 that writes out each traded team's new schedule: date, site, opponent with its
real record, and how the team that really played the game did. No committee ranking, no poll, no real bracket.
`check_pack_swap.py` reads the finished pack on its own and checks that every line of section 5 is the other team's
real game line from section 4.

## The question
`prompt-swap.md`, word for word, followed by the pack: one user message, the same bytes for every model (its SHA-256
is in every result file). Each model:
1. builds its 12-team bracket for the season as it was played;
2. for each trade, calls every game of both teams' new schedules a win or a loss, says what happens in the new
   conference's title game, and builds the bracket again for that what-if;
3. names one trade of its own that it judges would change the bracket the most;
4. names which of the six traded teams its trade helps most and which it hurts most.

Put this in `bracket.json` (the existing workflow, unchanged):

    {"name": "conf-swap-1", "format": "swap", "season": "swap-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Models are called as in the bracket runs (see README.md). Results: `experiments/runs/<name>/prompt.txt`,
`<model>/try-N.json`, `summary.json` (with a `digest` per valid try: each traded team's record counted from the
model's own game calls, the teams it lost to, and its seed before and after).

A valid answer (`swap.check`): `bracket_as_played` and every `bracket_after` are 12 different teams from the data;
each traded team's `games` are the other team's twelve opponents in order, each called W or L (a record a model adds
after an opponent's name is ignored); `title_game` is one of the three phrases; `own_trade` is two teams from
different conferences and not one of the given trades; `helped_most` and `hurt_most` are traded teams. An answer that
is not valid is kept and reported, never asked again.

## Decided before the first run
- Try 1 of each model is the answer the video shows. Tries 2 and 3 are only used to say how often a model made the
  same call ("3 of 3"). If a model's try 1 is not valid, the video says so and shows its first valid try.
- A traded team's record is counted from the model's game calls. The model is not asked for the record, so it cannot
  contradict itself.
- "Moved up", "moved down", "in" and "out" always compare a model's `bracket_after` with the same model's
  `bracket_as_played` in the same answer, never with another run or another model.
- The reasons a model writes can contain slips. A quoted reason is checked against the pack before it is used.
- The video says that the trades did not happen, that the AIs saw results only (no rankings), and that this is one
  setup, not a leaderboard of the models.

## Run conf-swap-1 (Dec 10 2026): Claude cut off
`experiments/runs/conf-swap-1/`, $0.31, prompt sha `315207f1de03de18`. GPT-6.1 Terra 3 of 3 valid, Gemini 4 Hydrogen 3 of
3, Grok 4.7 1 of 3 (try 1 gave each team of trade 3 its own schedule and repeated a given trade as its own; try 3 named
two Conference USA teams as its own trade). Claude Haiku 5.5 gave no answer: in all three tries it reached the
16,000-token limit (about 14,000 of them thinking, which Haiku 5.5 does by default and which counts toward the limit)
before its JSON was finished. That limit was ours, not part of the question.

Decided before asking again: Claude alone is asked again under a new run name with the same prompt (the same
SHA-256) and room for 32,000 tokens; nothing else changes. GPT's, Grok's and Gemini's answers stand and are not asked
again. The video's rules above apply to each model's own tries. (Same handling as conf-toughest-1b.)
