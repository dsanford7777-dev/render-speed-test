"""Prices and headlines from Alpaca's market data API (read only: nothing here can place an order).

Live prices for the AIs' page come from IEX. Fills come from the feed named in stocks.json: "sip" (all US exchanges,
free once it is 15 minutes old) or "iex". The feed is chosen before the contest and never changes during it.
"""
import json, os, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

URL = "https://data.alpaca.markets"
CT = ZoneInfo("America/Chicago")
CLOCK = {"open": "08:30", "w1": "09:00", "w2": "13:00", "close": "15:00"}
# Sale conditions of an ordinary trade: regular, sweep, automatic, cross, opening, reopening and closing prints.
# Anything else (odd lot, late or out of order, average price, extended hours ...) is not a fill price.
REGULAR = {"@", "", " ", "F", "E", "X", "K", "O", "5", "6"}
FILL_MINUTES = 15


def at(day, kind):
    return datetime.fromisoformat(f"{day}T{CLOCK[kind]}:00").replace(tzinfo=CT)


def iso(t):
    return t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


class NotYet(Exception):
    """The price is not public yet."""


class Alpaca:
    def __init__(self, feed):
        self.feed = feed
        self.head = {"APCA-API-KEY-ID": os.environ["ALPACA_KEY_ID"], "APCA-API-SECRET-KEY": os.environ["ALPACA_SECRET_KEY"]}

    def get(self, path, **q):
        url = f"{URL}{path}?{urllib.parse.urlencode(q)}"
        last = ""
        for n in range(8):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=self.head), timeout=30) as r:
                    return json.load(r)
            except urllib.error.HTTPError as e:
                last = f"HTTP {e.code}: {e.read().decode(errors='replace')[:200]}"
                if e.code not in (429, 500, 502, 503, 504):
                    raise RuntimeError(f"Alpaca refused {path}: {last}")
            except (OSError, json.JSONDecodeError) as e:
                last = repr(e)[:200]
            time.sleep(min(2 ** n, 20))
        raise RuntimeError(f"Alpaca kept failing for {path}: {last}")

    def pages(self, path, field, most=40, **q):
        token = None                     # one page at a time: the first trade is nearly always on the first page
        for _ in range(most):
            d = self.get(path, **q, **({"page_token": token} if token else {}))
            yield d.get(field) or {}
            token = d.get("next_page_token")
            if not token:
                return

    def first_trade(self, sym, start, minutes=FILL_MINUTES):
        """The first ordinary trade at or after start, or None if there is none in time."""
        end = start + timedelta(minutes=minutes)
        for page in self.pages(f"/v2/stocks/{sym}/trades", "trades", start=iso(start), end=iso(end), limit=1000, sort="asc", feed=self.feed):
            for t in page or []:
                if set(t.get("c") or []) <= REGULAR:
                    return {"price": t["p"], "time": t["t"]}
        return None

    def last_trade_before(self, sym, end):
        for page in self.pages(f"/v2/stocks/{sym}/trades", "trades", start=iso(end - timedelta(days=5)), end=iso(end), limit=1000, sort="desc", feed=self.feed):
            for t in page or []:
                if set(t.get("c") or []) <= REGULAR:
                    return {"price": t["p"], "time": t["t"]}
        raise RuntimeError(f"no trade found for {sym}")

    def day_bars(self, symbols, start, end, adjustment="raw"):
        """{symbol: [(day, close)]}, both days included."""
        out = {s: [] for s in symbols}
        last = datetime.fromisoformat(end).date() + timedelta(days=1)
        stop = min(datetime.fromisoformat(f"{last}T00:00:00").replace(tzinfo=CT), datetime.now(timezone.utc) - timedelta(minutes=16))
        for page in self.pages("/v2/stocks/bars", "bars", symbols=",".join(symbols), timeframe="1Day", start=start, end=iso(stop),
                               limit=10000, adjustment=adjustment, feed=self.feed):
            for s, bars in page.items():
                out[s] += [(b["t"][:10], b["c"]) for b in bars if b["t"][:10] <= end]
        return out

    def latest(self, symbols):
        d = self.get("/v2/stocks/trades/latest", symbols=",".join(symbols), feed="iex")["trades"]
        return {s: {"price": t["p"], "time": t["t"]} for s, t in d.items()}

    def news(self, symbols, start, end):
        out = {}
        for page in self.pages("/v1beta1/news", "news", most=10, symbols=",".join(symbols), start=iso(start), end=iso(end), limit=50, sort="desc"):
            for a in page or []:
                out[a["id"]] = {"id": a["id"], "time": a["created_at"], "headline": " ".join(a["headline"].split()), "symbols": a.get("symbols") or []}
        return sorted(out.values(), key=lambda a: (a["time"], a["id"]), reverse=True)


class Book:
    """Fill and closing prices, looked up once and then kept in prices.json."""
    def __init__(self, market, path, now):
        self.market, self.path, self.now = market, path, now
        self.d = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}

    def save(self):
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        json.dump(self.d, open(self.path, "w", encoding="utf-8"), indent=1, sort_keys=True)

    def _wait(self, t):
        if self.now() < t + timedelta(minutes=16):
            raise NotYet(str(t))

    def fill(self, sym, moment):
        k = f"{moment} {sym}"
        if k not in self.d:
            t = at(moment[:10], moment[11:])
            self._wait(t + timedelta(minutes=FILL_MINUTES))
            self.d[k] = self.market.first_trade(sym, t)
        return self.d[k]["price"] if self.d[k] else None

    def mark(self, sym, moment):
        p = self.fill(sym, moment)
        if p is None:
            k = f"{moment} {sym} last"
            if k not in self.d:
                self.d[k] = self.market.last_trade_before(sym, at(moment[:10], moment[11:]))
            p = self.d[k]["price"]
        return p

    def close(self, sym, day):
        k = f"{day}-close {sym}"
        if k not in self.d:
            self._wait(at(day, "close") + timedelta(minutes=15))
            bars = dict(self.market.day_bars([sym], day, day)[sym])
            if day not in bars:
                raise RuntimeError(f"no closing price for {sym} on {day}")
            self.d[k] = {"price": bars[day]}
        return self.d[k]["price"]
