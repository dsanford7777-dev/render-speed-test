# Four systems, one island (AIRunsEverything long-form, planned for Sun Feb 7 2027)

Four AIs lead capitalism, monarchy, anarchy and communism on one island for 500 years (25 turns of 20 years). Then they swap, with the same
weather, sickness and battle luck, until every AI has led every system. Three sets of dice x 4 swaps = 12 islands; each AI leads each system 3 times.

**It is a game with its own rules, not evidence about real countries. The video has to say so.** The leaders are not told who the others are.

- Winner of an island: most people living well (fed x housed x trust), averaged over the last 5 turns. Fixed before the run.
- A system decides how much of a leader's plan is carried out, who can trade and attack, and how a food shortage is shared. None makes work faster.
- A leader may change system. The result still counts for the system it STARTED with, and the change is logged.
- An unusable answer is asked for once more, then last turn's orders stand and the turn is marked `orders_stood`.
- `island-2027/island.json`: numbers, seeds, cost limit. `data-pack.md`: exactly what a leader reads.

## The gate before the paid run (`island.py island-2027 --gate`)

Eight scripted leaders, 1,200 islands, no model call. The first five checks were written before any tuning. The sixth (four identical leaders)
was added Dec 28 after a free test showed capitalism or anarchy winning nearly every island when all four leaders were equally peaceful.
The island's numbers were then searched until all six passed. A smaller version of the gate (240 islands) missed the sixth check by a hair
(45.3% against 45%), so the sample was made larger and played once on dice not used in the search. Result:

- Wins by system, mixed leaders: monarchy 35%, anarchy 24%, communism 22%, capitalism 19%.
- Wins by system, four identical leaders: anarchy 36%, monarchy 28%, capitalism 20%, communism 16%.
- So the systems are close, NOT equal: 25% each would be even. Say this if the video names a winning system.
- The scripted leaders are test tools and never appear as results.

Tests: `python3 experiments/cfp/test_island.py`
