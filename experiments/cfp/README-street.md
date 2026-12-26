# The blackout street ("format": "street")

Which AI lasts longest when the power grid never comes back? Four houses, one model in each, three moves a day. The code
is `experiments/blackout_street.py`; the checks are `experiments/test_blackout_street.py` (free). It goes through
`bracket.json` only because that workflow already runs one-off experiments.

- **Season folders.** `street.json` holds the seeds and the money limit; `data-pack.md` is the rules every house reads,
  plus the starting supplies (built by `build_pack.py`, checked before a run).
- **Fair seats.** Each seed is played four times, and every model moves one house along each time. Same dice each time.
- **What a player knows.** Only its own supplies, what it saw or heard, and that nobody knows when the power returns. It is
  told to stay alive as long as it can. It is not told that the game ends on day 30, that anything is compared, or which
  models the others are.
- **Fixed before the first paid game (Dec 26 2026).** 12 games: seed 11 (run street-1), then seeds 12 and 13 (run
  street-2). A game is won by whoever is alive on day 30, or else by whoever died last; a tie is a shared win. Ranking:
  games won, then average days survived. All 12 count. A run is replaced only if the harness failed (a provider
  stopped it, or more than 5% of moves were unreadable), never because of who won.
- **Limits.** street-1 stops at $3.50 and street-2 at $6.50: $10 in all, as Daniel approved.

Scripted players over 25 seeds (test tools, never results): four that share keep 1.3 of 4 alive to day 30, four loners 0.6,
four thieves 0.5, and four that do nothing are all dead by about day 9.

Inspired by the night of February 14 to 15, 2021, when the Texas grid came within 4 minutes 37 seconds of a full collapse.
Not a recreation: the street, supplies, weather and dates are made up.
