# Four AIs, four humans (hideout-2027)

Each AI hides one fictional human for seven days and hunts the other three. Same map, same 100 credits, secret plans. Format
`hideout` of `bracket.py`; code in `hideout.py`, numbers in `hideout-2027/hideout.json`, the rules every AI reads in
`hideout-2027/data-pack.md`. Daniel approved one run on Dec 30 2026: 20 games, about $3, at most $6.

## Fixed before the paid run
- The referee is code. There is no dice roll in the rules. The seed only orders the district list and which districts the machines take.
- Claude has Ruth, ChatGPT has Theo, Grok has Wade, Gemini has Iris, in every game. The AIs are told the others are AI models, not which.
- 12 games pick the champion: most wins (a shared win is split), then most days survived. All 12 count.
- Winning a game: last human alive. If several live through Day 7, the most days of supplies left (the smaller of food and water),
  then health, then total supplies. If all is level the win is shared. If nobody lives,
  the last to die wins.
- Then the council: every AI reads all 12 games, proposes a 100-credit plan, criticises the others and revises, then ranks the four
  final plans. 3, 2, 1, 0 points. Tie: more first places, then the order Ruth, Theo, Wade, Iris.
- 8 test games with new maps: each AI holds the agreed plan twice and must buy exactly it. The others choose freely. One in four is
  the chance level.
- The game the video follows is the one with the most near misses (a scan passes over a shielded human, a door holds, a raid hits a
  place a human left that day), then most deaths, then the earliest.
- A reply that breaks a rule is sent back once with the reason. A second bad reply is a lost move (hide, no attack), counted in `invalid`.
- The run stops at $5.80. If it is cut short, `"resume": "<run name>"` in hideout.json plays its saved replies again for free.

## The gate, fixed before tuning (scripted players, `hideout.py --calibrate 2000`)
| wanted | got |
|---|---|
| almost no Day 1 deaths (under 2%) | 0% |
| all four alive at the end in at most 35% of games | 3% |
| nobody alive in at most 10% | 5% |
| no plan wins more than 45%, none under 8% | decoy 31%, runner 30%, bunker 28%, stockpile 10% |
| a lone player who only searches for supplies wins at most 45% | 6% to 21% |

If nobody attacks, all four always live and the biggest stockpile wins most. Scripted players are test tools, never results.

## What the video may not claim
Twelve games are a story, not proof that one AI is better, and eight test games are a small test. The agreed plan is the best plan
they found for this game, not real survival advice. Say which size of each model played if it matters.

## Checks
`python3 experiments/cfp/test_hideout.py` (rules, free) and `python3 experiments/cfp/hideout.py --check experiments/runs/<name>` (replay).
