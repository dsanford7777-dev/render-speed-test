# The AI takeover (`"format": "takeover"`)

One AI plays a rogue AI hunting the last ten people in a city; another AI leads those ten. One move a day each, chosen at
the same time, for up to 30 days. Four AIs, every pairing including an AI against itself, on two seeds: 32 games.
Engine and rules: `../takeover.py`. What each side is told, word for word: `takeover-2026/data-pack.md`.

- Neither side is told which AI it plays against, or that it may be playing itself.
- The result is the day the last person dies. Ties and games with people alive after day 30 go by the number alive, then by
  person-days lived.
- The dice are fixed by the seed, so every pairing faces the same game.
- Survivors cannot tell real radio tips (always true) from the rogue AI's fake ones. The log marks each one.
- Abstract game moves only. It says how these models played this game, not what an AI would do outside it.

Free checks: `python3 experiments/test_takeover.py` and `python3 experiments/takeover.py --calibrate 100`.
Scripted players over 100 seeds: a careful group averages 27 days against a hunter, a group that never moves 11, a group
that only ambushes 13. With a rogue AI that does nothing the careful group always reaches day 30, so the hunting matters.

Limits: spending stops at `max_usd` in `takeover-2026/takeover.json`. The four mirror games of the first seed are played
first, and nothing else is played if one of them breaks.
