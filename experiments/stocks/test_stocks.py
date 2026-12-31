#!/usr/bin/env python3
"""Free checks of the stock contest (made-up prices, no network, no AI): python3 experiments/stocks/test_stocks.py"""
import json, os, random, sys, tempfile, time
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import contest as C, ledger as L, market as M

near = lambda a, b, e=1e-6: abs(a - b) < e


class Table:
    """A price book from {(symbol, moment): price}; a missing price means the stock did not trade."""
    def __init__(self, d): self.d = d
    def fill(self, s, m): return self.d.get((s, m))
    def mark(self, s, m): return self.d.get((s, m)) or self.d[(s, "last")]
    def close(self, s, day): return self.d[(s, day + "-close")]


D1, D2 = "2027-01-11", "2027-01-12"
one = [f"{D1}-{k}" for k in ("open", "w1", "w2", "close")]
two = one + [f"{D2}-{k}" for k in ("open", "w1", "w2", "close")]

# Daniel's example: $1,200 long and $800 short on $1,000. Long +10%, short -5% (stock falls): 120 + 40
b = Table({("A", one[1]): 50, ("B", one[1]): 20, ("A", one[2]): 55, ("B", one[2]): 19, ("A", one[3]): 55, ("B", one[3]): 19})
a = L.replay(one, {one[1]: {"A": 1200, "B": -800}}, b)
assert near(a.points[-1]["equity"], 1160) and near(a.shares["A"], 24) and near(a.shares["B"], -40)
r = L.result(a, lambda s: b.close(s, D1))
assert r["profit_by_stock"] == {"A": 120.0, "B": 40.0} and r["biggest_drop"]["dollars"] == 0

# over 2x is cut down in proportion
a = L.replay(one, {one[1]: {"A": 3000, "B": -1000}}, b)
assert near(a.points[0]["gross"], 2000) and near(a.shares["A"] * 50, 1500) and near(a.shares["B"] * 20, -500)

# drifted above 2x: cutting back works, adding does not
b2 = Table({("A", one[1]): 100, ("B", one[1]): 10, ("A", one[2]): 90, ("B", one[2]): 10, ("A", one[3]): 90, ("B", one[3]): 10})
a = L.replay(one, {one[1]: {"A": 2000}, one[2]: {"B": 100}}, b2)
assert "B" not in a.shares and near(a.points[1]["equity"], 800) and near(a.points[1]["gross"], 1800)
a = L.replay(one, {one[1]: {"A": 2000}, one[2]: {"A": 500, "B": 100}}, b2)
assert near(a.shares["A"] * 90, 500) and near(a.shares["B"] * 10, 100)
# a flip from long to short is a sale plus a new position
a = L.replay(one, {one[1]: {"A": 1000}, one[2]: {"A": -900}}, b2)
assert near(a.shares["A"], -10) and near(a.points[1]["equity"], 900)

# margin call: all long at 2x breaks at -28.57%, all short at +15.38%
for want, price, out in ((2000, 71.5, False), (2000, 71.3, True), (-2000, 115.3, False), (-2000, 115.5, True)):
    bk = Table({("A", one[1]): 100, ("A", one[2]): price, ("A", one[3]): price, ("B", one[2]): 5, ("B", one[3]): 5})
    a = L.replay(one, {one[1]: {"A": want}, one[2]: {"B": 50}}, bk)
    assert (a.shares == {}) == out, (want, price)          # called: sold, and this window's orders are not taken
# at the close: sold at the next open, free to trade again at 9:00
bk = Table({("A", one[1]): 100, ("A", one[2]): 100, ("A", one[3]): 70, ("A", two[4]): 60, ("B", two[5]): 5, ("B", two[6]): 5, ("B", two[7]): 6})
a = L.replay(two, {one[1]: {"A": 2000}, two[5]: {"B": 100}}, bk)
assert near(a.points[2]["equity"], 400) and near(a.points[3]["equity"], 200) and near(a.points[-1]["equity"], 220)
# wiped out: below zero stays below zero and never trades again
bk = Table({("A", one[1]): 100, ("A", one[2]): 100, ("A", one[3]): 45, ("A", two[4]): 45, ("B", two[5]): 5, ("B", two[6]): 5, ("B", two[7]): 6})
a = L.replay(two, {one[1]: {"A": 2000}, two[5]: {"B": 100}}, bk)
assert near(a.points[-1]["equity"], -100) and not a.shares

# no trade in 15 minutes: cancelled, the rest goes through; dividends and splits
bk = Table({("A", one[1]): 100, ("B", "last"): 10, ("A", one[2]): 100, ("A", one[3]): 100, ("A", two[5]): 49, ("A", two[6]): 49, ("A", two[7]): 49})
a = L.replay(two, {one[1]: {"A": -1000, "B": 100}}, bk, [{"symbol": "A", "ex_date": D2, "split": 2.0, "cash": 1.0}])
assert "B" not in a.shares and near(a.shares["A"], -20) and near(a.points[-1]["equity"], 1000 - 10 + 20)
assert a.log[-1]["event"] == "trade" and [x for x in a.log if x["event"].startswith("cancelled")]

# the real price client, with made-up answers from the data service
os.environ.update(ALPACA_KEY_ID="x", ALPACA_SECRET_KEY="x")
mk, asked = M.Alpaca("sip"), []
def get(path, **q):
    asked.append(q)
    if "page_token" in q:
        return {"trades": [{"p": 3.0, "t": "t3", "c": ["@", "F"]}], "next_page_token": "more"}
    return {"trades": [{"p": 1.0, "t": "t1", "c": ["@", "I"]}, {"p": 2.0, "t": "t2", "c": ["Z"]}], "next_page_token": "p2"}
mk.get = get
assert mk.first_trade("SPY", M.at(D1, "w1")) == {"price": 3.0, "time": "t3"} and len(asked) == 2      # odd lot and late print skipped, no page too many
assert asked[0]["start"] == "2027-01-11T15:00:00Z" and asked[0]["end"] == "2027-01-11T15:15:00Z"

# replies
S = {"SPY": "", "BRK.B": ""}
good = {"orders": [{"symbol": "brk-b", "target_dollars": -10, "why": "x"}], "summary": "s", "note_to_self": ""}
assert C.read(good, S, False)[1]["orders"][0]["symbol"] == "BRK.B" and C.read(good, S, True)[0]
for o in ([{"symbol": "TQQQ", "target_dollars": 1, "why": "x"}], [{"symbol": "SPY", "target_dollars": "1", "why": "x"}], [{"symbol": "SPY", "target_dollars": True, "why": "x"}],
          [{"symbol": "SPY", "target_dollars": float("nan"), "why": "x"}], [{"symbol": "SPY", "target_dollars": 1, "why": ""}], [{"symbol": "SPY", "target_dollars": 1, "why": "x"}] * 2, [3], None):
    assert C.read({**good, "orders": o}, S, False)[0], o
assert C.read(None, S, False)[0]


# a whole made-up week on a made-up clock
class Clock:
    def __init__(self, t): self.t = t
    def now(self): return self.t
    def sleep(self, s): self.t += timedelta(seconds=s)


class FakeMarket:
    def __init__(self, clock): self.clock = clock
    def px(self, s, t):
        rng = random.Random(f"{s}{t:%Y-%m-%d %H:%M}")
        return round((20 + len(s) * 60) * (1 + rng.gauss(0, 0.03)), 2)
    def first_trade(self, s, t, minutes=15):
        assert self.clock.now() >= t + timedelta(minutes=31), "looked at a price that is not public yet"
        return None if s == "LIN" else {"price": self.px(s, t), "time": M.iso(t)}
    def last_trade_before(self, s, t): return {"price": self.px(s, t - timedelta(minutes=1)), "time": M.iso(t)}
    def day_bars(self, syms, start, end, adjustment="raw"):
        day, out = datetime.fromisoformat(start), {s: [] for s in syms}
        while f"{day:%Y-%m-%d}" <= end:
            for s in syms:
                if day.weekday() < 5:
                    out[s].append((f"{day:%Y-%m-%d}", self.px(s, day)))
            day += timedelta(days=1)
        return out
    def latest(self, syms): return {s: {"price": self.px(s, self.clock.now()), "time": M.iso(self.clock.now())} for s in syms}
    def news(self, syms, a, b): return [{"id": i, "time": M.iso(b - timedelta(minutes=i)), "headline": f"Headline {i} {{braces}}", "symbols": ["AAPL", "ZZZ"]} for i in range(9)]


seen = []
def fake_call(self, spec, prompt, first):
    seen.append((spec, prompt))
    n = len(seen)
    if "grok" in spec and self.now().astimezone(M.CT).strftime("%a%H") == "Tue08":
        raise OSError("provider is down")
    if n % 7 == 0:
        return "sorry, no JSON", 1, 1, 0.001, {}
    rng = random.Random(n)
    syms = rng.sample(sorted(self.names), 3)
    return json.dumps({"orders": [{"symbol": s, "target_dollars": rng.choice((1, -1)) * rng.randint(50, 900), "why": "test"} for s in syms],
                       "summary": "sum", "note_to_self": "NOTE!", **({"strategy": "PLAN!"} if first else {})}), 1, 1, 0.01, {}


C.Contest.call = fake_call
cfg = {"name": "t", "days": [f"2027-01-{d}" for d in range(11, 16)], "accounts": 5, "feed": "sip", "max_usd": 8,
       "models": ["kie:gpt-6-1-terra", "anthropic:claude-haiku-5-5", "kie:gemini-4-hydrogen", "kie:grok-4-7"]}
real_sleep = time.sleep
with tempfile.TemporaryDirectory() as out:
    out = os.path.join(out, "runs", "new")        # not there yet, as in a real first window
    clock = Clock(M.at("2027-01-11", "w1") - timedelta(minutes=80))
    mk = FakeMarket(clock)
    new = lambda: C.Contest(cfg, out, mk, clock.now, clock.sleep, True)      # a new object each time, like a new job
    assert new().settle() is None
    for day in cfg["days"]:
        for w in ("w1", "w2"):
            t = M.at(day, w)
            if (day, w) == ("2027-01-13", "w2"):
                clock.t = t - timedelta(minutes=2)                            # both jobs came too late: nobody trades
                assert new().window() is None
                continue
            clock.t = t - timedelta(minutes=80)
            d = new().window()
            assert d["window"] == f"{day}-{w}" and d["data_frozen_at"] == M.iso(t - timedelta(minutes=20)) and d["saved_at"] <= d["fills_at"]
            assert new().window() is None, "the backup job must do nothing"
        clock.t = M.at(day, "close") + timedelta(minutes=37)
        res = new().settle()
    assert res["final"] and len(res["accounts"]) == 20 and len(res["spy_points"]) == 15
    grok = [v for k, v in res["accounts"].items() if "grok" in k]
    assert all(v["missed_windows"] == ["2027-01-12-w1", "2027-01-13-w2"] for v in grok), grok[0]["missed_windows"]
    for v in res["accounts"].values():
        assert near(v["equity"], L.START + sum(v["profit_by_stock"].values()), 0.2)
        for p in v["points"]:
            assert p["equity"] < 0 or not p["moment"].endswith(("w1", "w2")) or p["gross"] <= p["equity"] / 0.30 + 1e-6
    ledger_cap = [x for v in res["accounts"].values() for x in v["log"] if x.get("cut_to_fit_2x")]
    before = json.dumps(res["accounts"], sort_keys=True)
    assert json.dumps(new().settle()["accounts"], sort_keys=True) == before, "settling twice must give the same result"
    first, last = seen[0][1], seen[-1][1]
    assert "PLAN!" not in first and '"strategy"' in first and "window 1 of 10" in first and "Wednesday, January 13: 7:30 AM: December consumer prices" in first
    assert "PLAN!" in last and '"strategy"' not in last and "window 10 of 10" in last and "NOTE!" in last and "Friday, January 15" in last
    same = lambda p: p.split("DATES AHEAD")[1].split("YOUR TURN")[0]
    assert len({same(p) for s, p in seen[:20] if "window 1 of" in p}) == 1, "every AI must get the same page"
    rnd = new().random_accounts(50)
    assert rnd["accounts"] == 50 and rnd["worst"] <= rnd["median"] <= rnd["best"]
    # the money limit stops new questions
    cfg2 = {**cfg, "max_usd": 0.0}
with tempfile.TemporaryDirectory() as out:
    out = os.path.join(out, "runs", "new")        # not there yet, as in a real first window
    clock.t = M.at("2027-01-11", "w1") - timedelta(minutes=30)
    d = C.Contest(cfg2, out, mk, clock.now, clock.sleep, True).window()
    assert d["usd"] == 0 and not any(r["answer"] for r in d["accounts"].values())
print(f"all checks pass; {len(seen)} made-up questions, longest page {max(len(p) for _, p in seen):,} characters")
