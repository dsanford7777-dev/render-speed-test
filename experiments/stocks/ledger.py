"""The trading rules as plain arithmetic: no network, no clock, no AI. See README.md.

An account is replayed from its saved orders and a price book, so the same files always give the same result.
A price book has: fill(symbol, moment) -> price or None, mark(symbol, moment) -> price, close(symbol, day) -> price.
A moment is "<day>-open", "<day>-w1" or "<day>-w2".
"""
START = 1000.0
MAX_GROSS = 2.0      # longs plus shorts, as a multiple of what the account is worth
MARGIN = 0.30        # worth less than this share of its positions: margin call
EPS = 1e-9


class Account:
    def __init__(self):
        self.cash, self.shares, self.flows = START, {}, {}
        self.called = False          # margin call at a close, to be carried out at the next open
        self.points, self.log = [], []

    def values(self, price):
        return {s: n * price(s) for s, n in self.shares.items()}

    def trade(self, sym, new_shares, price):
        diff = new_shares - self.shares.get(sym, 0.0)
        self.cash -= diff * price
        self.flows[sym] = self.flows.get(sym, 0.0) - diff * price
        if abs(new_shares) < EPS:
            self.shares.pop(sym, None)
        else:
            self.shares[sym] = new_shares


def worth(acc, price):
    v = acc.values(price)
    return acc.cash + sum(v.values()), sum(map(abs, v.values()))


def breached(equity, gross):
    return gross > EPS and equity < MARGIN * gross


def sell_all(acc, price, moment, why):
    for s in sorted(acc.shares):
        p = price(s)
        acc.log.append({"moment": moment, "symbol": s, "event": why, "price": p, "from_dollars": round(acc.shares[s] * p, 2), "to_dollars": 0.0})
        acc.trade(s, 0.0, p)


def fill_orders(acc, orders, book, moment):
    """orders: {symbol: target dollars, minus for short}. Stocks not named keep their shares.
    Cutting back always goes through. New risk shares whatever room is left under the 2x limit."""
    equity, _ = worth(acc, lambda s: book.mark(s, moment))
    now = acc.values(lambda s: book.mark(s, moment))
    base, more, price = {}, {}, {}
    for s, want in orders.items():
        have, p = now.get(s, 0.0), book.fill(s, moment)
        if p is None:
            acc.log.append({"moment": moment, "symbol": s, "event": "cancelled: no trade in 15 minutes", "wanted_dollars": want})
            continue
        price[s] = p
        kept = 0.0 if have * want <= 0 else (want if abs(want) <= abs(have) else have)
        base[s], more[s] = kept, want - kept
    gross = sum(abs(base.get(s, v)) for s, v in now.items())
    room, need = max(0.0, MAX_GROSS * equity - gross), sum(map(abs, more.values()))
    scale = 1.0 if need <= room + EPS else room / need
    for s in sorted(price):
        have, new = now.get(s, 0.0), base[s] + more[s] * scale
        if abs(new - have) < 0.005:
            continue
        acc.trade(s, new / price[s], price[s])
        acc.log.append({"moment": moment, "symbol": s, "event": "trade", "price": price[s], "from_dollars": round(have, 2), "to_dollars": round(new, 2),
                        **({"cut_to_fit_2x": True, "wanted_dollars": orders[s]} if scale < 1 and abs(more[s]) > EPS else {})})


def note(acc, moment, price):
    equity, gross = worth(acc, price)
    acc.points.append({"moment": moment, "equity": round(equity, 4), "gross": round(gross, 4)})
    return equity, gross


def replay(steps, orders, book, actions=()):
    """steps: moments in order ("<day>-open|w1|w2|close"). orders: {moment: {symbol: dollars}}."""
    acc = Account()
    for m in steps:
        day, kind = m[:10], m[11:]
        if kind == "open":
            for a in actions:
                if a["ex_date"] == day and a["symbol"] in acc.shares:
                    s = a["symbol"]
                    cash = acc.shares[s] * a.get("cash", 0.0)      # a short pays the dividend
                    acc.cash += cash
                    acc.flows[s] = acc.flows.get(s, 0.0) + cash
                    acc.shares[s] *= a.get("split", 1.0)
            if acc.called:
                sell_all(acc, lambda s: book.mark(s, m), m, "margin call")
                acc.called = False
        elif kind == "close":
            if breached(*note(acc, m, lambda s: book.close(s, day))):
                acc.called = True
                acc.log.append({"moment": m, "event": "margin call at the close"})
        else:
            mark = lambda s: book.mark(s, m)
            equity, gross = worth(acc, mark)
            if breached(equity, gross):
                sell_all(acc, mark, m, "margin call")
            elif equity > EPS:
                fill_orders(acc, orders.get(m) or {}, book, m)
            note(acc, m, mark)
    return acc


def result(acc, last_price):
    """Numbers for the video. Profit by stock counts every buy, sell and dividend plus what is still held."""
    held = acc.values(last_price)
    profit = {s: round(acc.flows.get(s, 0.0) + held.get(s, 0.0), 2) for s in set(acc.flows) | set(held)}
    high, drop, when = START, 0.0, None
    for p in acc.points:
        high = max(high, p["equity"])
        if high - p["equity"] > drop:
            drop, when = high - p["equity"], p["moment"]
    return {"equity": acc.points[-1]["equity"] if acc.points else START, "cash": round(acc.cash, 2),
            "holdings": {s: {"shares": round(acc.shares[s], 6), "dollars": round(v, 2)} for s, v in sorted(held.items())},
            "profit_by_stock": dict(sorted(profit.items(), key=lambda x: -x[1])),
            "biggest_drop": {"dollars": round(drop, 2), "low_point": when}, "points": acc.points, "log": acc.log}
