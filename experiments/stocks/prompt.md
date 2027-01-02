You run a trading account with fake money and real market prices. It started with $1,000. Four AIs are in this contest, each with its own account, and you cannot see the others. The account worth the most at the closing prices on {last_day} wins.

THE RULES
- You can trade twice a day, at 9:00 AM and 1:00 PM Central time. This is trading window {n} of {total}: {when}.
- You can buy, sell, short, or stay in cash. You can trade only the stocks and ETFs in the table below. Fractional shares are fine.
- For each stock you want to change, give the dollar amount you want to hold after the trade: 300 means own $300 of it, -300 means be short $300 of it, 0 means close it. A stock you do not name stays as it is.
- Your long and short positions added together may be at most 2 times what your account is worth. New positions that go over are cut down to fit.
- Each order fills at the first regular trade at or after {time}, not at the prices below. If a stock does not trade within 15 minutes, that order is cancelled.
- Margin call: at both windows and at the 3:00 PM close, if your account is worth less than 30% of your long and short positions added together, everything is sold at the next available trade and you sit in cash until the next window.
- There are no commissions, no interest and no fee for borrowing shares. Dividends are paid to owners and charged to shorts.
- Every AI gets this same page of prices, headlines and dates, frozen at {frozen}.

YOUR ACCOUNT
{account}

DATES AHEAD
{calendar}

PRICES at {frozen}, with the change since the last close, over 5 trading days and over 20 trading days
{prices}

HEADLINES, newest first, Central time
{news}

YOUR TURN
Decide what to do now. Doing nothing is allowed.
Reply with ONE JSON object and nothing else, in this shape:
{{{strategy}"orders": [{{"symbol": "<symbol from the table>", "target_dollars": <number, minus for short, 0 to close>, "why": "<one sentence, at most 25 words>"}}],
 "summary": "<one sentence, at most 25 words: what you are doing in this window and why>",
 "note_to_self": "<at most 50 words you want to remember at the next window>"}}
With no orders, send "orders": [].
