# Four AIs grade the national title game (`"format": "gamegrade"`, AIRunsEverything, slot Thu Jan 28 2027, 4 PM CT)

A viewer asked for AI to judge players and coaches from actual game play and turn it into odds of winning. Do not name the viewer.

## Two rounds, one change
`named` has the real teams, coaches and players. `hidden` has the same text with Team A, Team B and "Player 12". Nothing else differs
(test_gamegrade.py checks it). In each round and try, five fresh calls: the odds after Q1, at the half, after Q3 and with five minutes left, each
seeing only the plays so far, then the A to F grades from the whole game. The hidden round has a sixth call: which game was this?
4 AIs x 3 tries x (5 + 6) = 132 calls.

## Decided before the run
- An AI's grade is the average of its three tries (A+ 4.3 ... F 0). Always show how far its own tries were apart.
- "The name changed the grade" is `named` against `hidden`. A change no bigger than between tries of one round is not called an effect.
- The odds are compared with ESPN's at the same play. ESPN's are another computer's estimate, not the truth.
- If an AI recognizes the hidden game, say so.
- The AIs read the plays, they did not watch. Nobody grades linemen. One game proves nothing about which AI knows football best.
- The story is whatever comes out. ONE paid run (Daniel, Dec 30 2026; about $1, at most $3) and one narration (at most 2,000 credits).

## After the game (Mon Jan 25 2027, 6:30 PM CT, ESPN event 401874322)
1. `curl -s "https://site.web.api.espn.com/apis/site/v2/sports/football/college-football/summary?event=401874322" -o /tmp/title.json`
2. `python3 experiments/cfp/gamegrade.py extract /tmp/title.json experiments/cfp/title-2027`
3. In `title-2027/game.json`: starting quarterbacks written as in the plays ("#8 J.Gutierrez"), head coaches (two sources),
   `extra_aliases` (ESPN may use a short form such as BSU or KEN), `fixes` ([wrong text, right text]).
4. `python3 experiments/cfp/gamegrade.py pack experiments/cfp/title-2027`. It lists every name it could not hide; fix until there are none.
   Read data-pack.md: scores, order, and that nobody can be named from the hidden text.
5. Set `final` to true, pack again, run test_gamegrade.py, then
   `bracket.json`: {"name": "gamegrade-1", "format": "gamegrade", "season": "title-2027", "tries": 3, "models": [the usual four]}

The review copy and upload card go to Daniel by the evening of Wed Jan 27. The title game scorecard airs Jan 26 at 10 AM: do not repeat it.

`title-2027-test` is Army 27, Navy 24 (Dec 12 2026), only for the free tests. Never run it for money.
