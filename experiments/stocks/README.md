# Four AIs trade $1,000 of fake money for a week

For the AIRunsEverything channel. Real prices, fake money, no broker orders. `prompt.md` is exactly what every AI reads.

## Rules (fixed before the first trade)
- Trading windows at 9:00 AM and 1:00 PM Central, Monday to Friday. The page of prices, headlines and dates is frozen 20 minutes
  before each window and is the same for every account. Each account also sees its own holdings and past reasons, never a rival's.
- An order is the dollar amount to hold after the trade (minus = short) and one sentence why. Late or unusable = holds what it has.
  An unusable reply is asked again until the deadline. A missed window is never redone.
- Fill: the first regular trade at or after the window. None within 15 minutes: that order is cancelled.
- Long plus short is at most 2 times the account's worth when the orders fill. New positions over that are cut in proportion.
- Margin call, checked at 9:00, 1:00 and the 3:00 PM close: worth under 30% of all positions together, everything is sold at the
  next available trade and the account waits for the next window.
- No commissions, interest or borrowing fees. Dividends are paid to owners and charged to shorts.
- Score: Friday's closing prices. Compared with $1,000 of SPY bought at the first window.
- Each AI has 5 separate accounts. Account 1 is the official one and decides the winner; the other four show how much is luck.
- 1,000 random accounts, computed after the last close: each window 1 to 5 stocks by chance, long or short by coin flip, any total size
  up to 2 times $1,000, everything else closed.
- An official account that misses 3 windows: the contest does not count, and Daniel decides what happens.

## Files
`contest.py` (commands), `ledger.py` (the rules as code), `market.py` (prices and news), `universe.json` (what may be traded),
`calendar.json` (dates ahead, dividends and splits), `test_stocks.py` (free, no network), `../../stocks.json` (what runs).
Results: `experiments/runs/<name>/orders/*.json`, `prices.json`, `results.json`, `random.json`.
The repo is public: the page of data itself is not saved, only its fingerprint and the headline ids.

## Before a contest
1. Repo secrets `ALPACA_KEY_ID` and `ALPACA_SECRET_KEY` (Daniel saves them), then run the workflow with `check` (free).
2. The Friday before: update `universe.json` (set `"frozen": true`) and `calendar.json`, with every dividend and split of the week.
3. Set `stocks.json`: a new `name`, the `days`, `max_usd`, `"enabled": true`. The dates in `stocks.yml` must cover those days.
4. After the last close run `random`, then set `"enabled": false`.
