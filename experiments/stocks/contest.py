#!/usr/bin/env python3
"""Four AIs trade $1,000 of fake money at real prices, for the AIRunsEverything channel. Rules: README.md.

  python3 experiments/stocks/contest.py window     waits for the next trading window, asks every AI, saves the orders
  python3 experiments/stocks/contest.py settle     fills everything that is already public and rewrites the results
  python3 experiments/stocks/contest.py random     1,000 random accounts under the same rules (after the last close)
  python3 experiments/stocks/contest.py check      tests the data account; asks no AI
What to run comes from stocks.json at the repo root. "window" does nothing when no window is near or it is already done.
"""
import collections, hashlib, json, os, random, re, statistics, subprocess, sys, threading, time
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
sys.path[:0] = [HERE, os.path.join(HERE, "..", "cfp")]
import bracket as B
import ledger as L
import market as M

FREEZE_MINUTES = 20      # the page of data is frozen this long before the window
EARLY_MINUTES = 110      # a job that starts within this time of a window waits for it
LATEST_MINUTES = 4       # with less time than this left, nobody is asked
CALL_SECONDS = 330       # one call may take this long before it is tried again
MAX_TOKENS = 6000
NAMES = {"claude": "Claude", "gpt": "ChatGPT", "gemini": "Gemini", "grok": "Grok"}


def utcnow():
    return datetime.now(timezone.utc)


def load(name):
    return json.load(open(os.path.join(HERE, name), encoding="utf-8"))


def save(path, d):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(d, open(path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)


_s = {"type": "string"}
def schema(first):
    p = {**({"strategy": _s} if first else {}),
         "orders": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["symbol", "target_dollars", "why"],
                                               "properties": {"symbol": _s, "target_dollars": {"type": "number"}, "why": _s}}},
         "summary": _s, "note_to_self": _s}
    return {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}


def read(d, symbols, first):
    """(problems, clean answer). No problems = the answer can be used."""
    if not isinstance(d, dict) or not isinstance(d.get("orders"), list):
        return ["the reply holds no JSON object with a list of orders"], None
    bad, orders = [], []
    for o in d["orders"]:
        if not isinstance(o, dict):
            return ["an order is not an object"], None
        s, t = str(o.get("symbol", "")).strip().upper().replace("BRK-B", "BRK.B").replace("BRK/B", "BRK.B"), o.get("target_dollars")
        if s not in symbols:
            bad.append(f"{s!r} is not in the table")
        if isinstance(t, bool) or not isinstance(t, (int, float)) or not abs(t) < 1e7:
            bad.append(f"target_dollars for {s} is not a number")
        if not str(o.get("why") or "").strip():
            bad.append(f"no reason for {s}")
        orders.append({"symbol": s, "target_dollars": t, "why": str(o.get("why") or "").strip()})
    twice = [s for s, n in collections.Counter(o["symbol"] for o in orders).items() if n > 1]
    if twice:
        bad.append(f"named twice: {twice}")
    for k in ("summary", "note_to_self") + (("strategy",) if first else ()):
        if not isinstance(d.get(k), str) or (k != "note_to_self" and not d[k].strip()):
            bad.append(f"no {k}")
    if bad:
        return bad, None
    return [], {"orders": orders, "summary": d["summary"].strip(), "note_to_self": d["note_to_self"].strip(),
                **({"strategy": d["strategy"].strip()} if first else {})}


class Contest:
    def __init__(self, cfg, out, market, now=utcnow, sleep=time.sleep, dry=False):
        self.cfg, self.out, self.market, self.now, self.sleep, self.dry = cfg, out, market, now, sleep, dry
        u = load("universe.json")
        self.names = {**u["stocks"], **u["etfs"]}
        self.calendar = load("calendar.json")
        self.book = M.Book(market, os.path.join(out, "prices.json"), now)
        self.windows = [f"{d}-{w}" for d in cfg["days"] for w in ("w1", "w2")]
        self.steps = [f"{d}-{k}" for d in cfg["days"] for k in ("open", "w1", "w2", "close")]
        self.accounts = [(m, n) for n in range(1, cfg["accounts"] + 1) for m in cfg["models"]]

    # ---------- files
    def orders_path(self, w):
        return os.path.join(self.out, "orders", f"{w}.json")

    def saved(self):
        out = {}
        for w in self.windows:
            if os.path.exists(self.orders_path(w)):
                out[w] = json.load(open(self.orders_path(w), encoding="utf-8"))
        return out

    # ---------- replay
    def public_steps(self):
        """The steps whose prices are already public."""
        wait = {"open": 31, "w1": 31, "w2": 31, "close": 31}
        return [m for m in self.steps if self.now() >= M.at(m[:10], m[11:]) + timedelta(minutes=wait[m[11:]])]

    def replay(self, key, saved, steps):
        orders = {}
        for w, d in saved.items():
            a = d["accounts"].get(key) or {}
            orders[w] = {o["symbol"]: o["target_dollars"] for o in (a.get("answer") or {}).get("orders", [])}
        return L.replay(steps, orders, self.book, self.calendar["corporate_actions"])

    # ---------- the page
    def page(self, w, frozen):
        """Everything that is the same for all accounts."""
        day = w[:10]
        syms = sorted(self.names)
        before = (datetime.fromisoformat(day) - timedelta(days=1)).strftime("%Y-%m-%d")
        start = (datetime.fromisoformat(day) - timedelta(days=45)).strftime("%Y-%m-%d")
        bars, live = self.market.day_bars(syms, start, before, "split"), self.market.latest(syms)
        rows, prices = [], {}
        pct = lambda a, b: f"{100 * (a / b - 1):+.1f}%"
        for s in syms:
            closes = [c for _, c in bars[s]]
            if len(closes) < 21:
                raise RuntimeError(f"only {len(closes)} daily prices for {s}")
            t = live.get(s)
            today = t and t["time"] >= M.iso(M.at(day, "open"))
            p = t["price"] if today else closes[-1]
            prices[s] = p
            rows.append(f"{s} | {self.names[s]} | {p:.2f} | {pct(p, closes[-1]) if today else 'no trade yet'} | {pct(p, closes[-5])} | {pct(p, closes[-20])}")
        earlier = [M.at(x[:10], x[11:]) for x in self.windows if x < w]
        since = max(earlier) if earlier else frozen - timedelta(hours=24)
        news, seen, count = [], set(), collections.Counter()
        for a in self.market.news(syms, since - timedelta(minutes=FREEZE_MINUTES), frozen):
            tags = [s for s in a["symbols"] if s in self.names]
            if not tags or a["headline"] in seen or all(count[s] >= 4 for s in tags) or len(news) >= 100:
                continue
            seen.add(a["headline"]); count.update(tags)
            when = datetime.fromisoformat(a["time"].replace("Z", "+00:00")).astimezone(M.CT).strftime("%a %-I:%M %p")
            news.append({"id": a["id"], "line": f"{when} | {', '.join(tags[:5])} | {a['headline'][:220]}"})
        cal = [f"{datetime.fromisoformat(e['date']).strftime('%A, %B %-d')}: {e['what']}" for e in self.calendar["events"] if e["date"] >= day]
        return {"prices": prices, "rows": rows, "news": news, "calendar": cal or ["nothing listed"]}

    def account_text(self, key, saved, steps, page, w):
        acc = self.replay(key, saved, steps)
        price = lambda s: page["prices"][s]
        equity, gross = L.worth(acc, price)
        out = [f"Worth now: ${equity:,.2f}. Cash: ${acc.cash:,.2f}. Long and short positions added together: ${gross:,.2f}, limit ${max(0, 2 * equity):,.2f}."]
        for s, v in sorted(acc.values(price).items()):
            out.append(f"- {'long' if v > 0 else 'short'} {s}: ${abs(v):,.2f}, profit so far on {s} ${acc.flows.get(s, 0) + v:+,.2f}")
        if not acc.shares:
            out.append("- no positions")
        if acc.called:      # at 8:40 the 8:30 opening prices are not public yet, so the sale is not in the numbers above
            out.append("MARGIN CALL at the last close: everything above was sold at today's opening prices. You hold only cash now, worth about the amount above.")
        if saved:
            out.append("Your earlier windows:")
        for m, d in saved.items():
            a = d["accounts"].get(key) or {}
            title = M.at(m[:10], m[11:]).strftime("%A %-I:%M %p")
            ans = a.get("answer")
            if not ans:
                out.append(f"{title}: no usable answer from you in time, so you kept what you held.")
                continue
            if ans.get("strategy"):
                out.append(f"Your strategy at the start: {ans['strategy']}")
            out.append(f"{title}: {ans['summary']}")
            out += [f"  {o['symbol']} to ${o['target_dollars']:,.2f}: {o['why']}" for o in ans["orders"]]
            out += [f"  ({x['symbol']} {x['event']})" for x in acc.log if x["moment"] == m and x["event"].startswith("cancelled")]
        for x in acc.log:
            if x["event"] == "margin call":
                out.append(f"Earlier margin call ({x['moment'][:10]}): {x['symbol']} was sold for you.")
        for m, d in list(saved.items())[-1:]:
            n = ((d["accounts"].get(key) or {}).get("answer") or {}).get("note_to_self")
            if n:
                out.append(f"Your note to yourself: {n}")
        return "\n".join(out)

    def message(self, key, w, saved, steps, page, frozen):
        t = M.at(w[:10], w[11:])
        clock = lambda x: x.astimezone(M.CT).strftime("%-I:%M %p")
        first = not saved
        return open(os.path.join(HERE, "prompt.md"), encoding="utf-8").read().format(
            last_day=datetime.fromisoformat(self.cfg["days"][-1]).strftime("%A, %B %-d"), n=self.windows.index(w) + 1, total=len(self.windows),
            when=t.strftime("%A, %B %-d, %-I:%M %p Central"), time=clock(t), frozen=clock(frozen), account=self.account_text(key, saved, steps, page, w),
            calendar="\n".join(page["calendar"]), prices="\n".join(page["rows"]), news="\n".join(n["line"] for n in page["news"]) or "none",
            strategy='"strategy": "<your plan for the whole contest, at most 50 words>",\n ' if first else "")

    # ---------- asking
    def call(self, spec, prompt, first):
        provider, _, model = spec.partition(":")
        if provider == "anthropic":
            return B.call_anthropic(model, prompt, os.environ["ANTHROPIC_API_KEY"], MAX_TOKENS)
        return B.call_kie(model, prompt, os.environ["KIE_API_KEY"], 0, MAX_TOKENS, schema(first))

    def ask_all(self, w, prompts, first, spent):
        """Everyone is asked at once. An unusable reply or a failed call is asked again until the deadline."""
        deadline, lock = M.at(w[:10], w[11:]), threading.Lock()
        rows = {k: {"asks": [], "answer": None} for k in prompts}
        total = [spent]
        closed = [False]

        def work(key, spec):
            problem = ""
            for _ in range(6):
                with lock:
                    if closed[0] or self.now() >= deadline - timedelta(seconds=20):
                        return
                    if total[0] >= self.cfg["max_usd"]:
                        rows[key]["asks"].append({"problems": [f"not asked: ${self.cfg['max_usd']} is spent"]})
                        return
                one, t0 = {"asked_at": M.iso(self.now())}, time.time()
                try:
                    extra = f"\n\nYour last reply could not be used: {problem}. Send the whole JSON object again." if problem else ""
                    text, tin, tout, usd, usage = self.call(spec, prompts[key] + extra, first)
                    bad, answer = read(B.parse(text), self.names, first)
                    one.update(problems=bad, reply=text, input_tokens=tin, output_tokens=tout, usd=round(usd, 5))
                    problem = "; ".join(bad)[:300]
                except Exception as e:       # one account's trouble must never stop the others
                    one.update(problems=[f"{type(e).__name__}: {e}"[:300]], usd=0.0)
                    answer = None
                one["seconds"], one["received_at"] = round(time.time() - t0, 1), M.iso(self.now())
                with lock:
                    if closed[0]:
                        return
                    total[0] += one["usd"]
                    if self.now() >= deadline:
                        one["problems"] = one["problems"] + ["too late"]
                        answer = None
                    rows[key]["asks"].append(one)
                    if answer:
                        rows[key]["answer"] = answer
                        return
                if not problem:
                    self.sleep(5)

        threads = [threading.Thread(target=work, args=(k, k.rsplit("#", 1)[0]), daemon=True) for k in prompts]
        for t in threads:
            t.start()
        while any(t.is_alive() for t in threads) and self.now() < deadline:
            threads[0].join(0.2)
            time.sleep(0.05)
        with lock:
            closed[0] = True
            return json.loads(json.dumps(rows))

    # ---------- commands
    def next_window(self):
        done = self.saved()
        for w in self.windows:
            t = M.at(w[:10], w[11:])
            if w not in done and t - timedelta(minutes=EARLY_MINUTES) <= self.now() < t - timedelta(minutes=LATEST_MINUTES):
                return w
        return None

    def window(self):
        w = self.next_window()
        if not w:
            print("no trading window to do now")
            return None
        t = M.at(w[:10], w[11:])
        wait = (t - timedelta(minutes=FREEZE_MINUTES) - self.now()).total_seconds()
        if wait > 0:
            print(f"{w}: waiting {wait / 60:.0f} minutes for the data freeze", flush=True)
            self.sleep(wait)
        frozen, saved = self.now(), self.saved()
        steps = [m for m in self.public_steps() if m < w]        # "open" of the same day sorts before "w1"
        due = [m for m in self.steps if self.steps.index(m) < self.steps.index(w) and m[11:] != "open"]
        if [m for m in due if m not in steps]:
            raise RuntimeError(f"prices missing for {[m for m in due if m not in steps]}")
        page = self.page(w, frozen)
        prompts = {f"{m}#{n}": self.message(f"{m}#{n}", w, saved, steps, page, frozen) for m, n in self.accounts}
        self.book.save()
        spent = sum(d["usd"] for d in saved.values())
        rows = self.ask_all(w, prompts, not saved, spent)
        shared = "\n".join(page["rows"] + [n["line"] for n in page["news"]] + page["calendar"])
        d = {"window": w, "fills_at": M.iso(t), "data_frozen_at": M.iso(frozen), "saved_at": M.iso(self.now()), "dry_run": self.dry,
             "page_sha256": hashlib.sha256(shared.encode()).hexdigest(), "headline_ids": [n["id"] for n in page["news"]],
             "prompt_characters": max(map(len, prompts.values())), "usd": round(sum(a.get("usd", 0) for r in rows.values() for a in r["asks"]), 5), "accounts": rows}
        save(self.orders_path(w), d)
        ok = sum(bool(r["answer"]) for r in rows.values())
        print(f"{w}: {ok} of {len(rows)} accounts answered in time, ${d['usd']:.2f}, saved {d['saved_at']}")
        for k, r in rows.items():
            if not r["answer"]:
                print(f"  {k} keeps what it holds: {(r['asks'] or [{'problems': ['no reply before the deadline']}])[-1]['problems']}")
        return d

    def settle(self):
        saved, steps = self.saved(), self.public_steps()
        if not any(m.endswith(("w1", "w2")) for m in steps):
            print("nothing to settle yet")
            return None
        last = steps[-1]
        price = (lambda s: self.book.close(s, last[:10])) if last.endswith("close") else (lambda s: self.book.mark(s, last))
        table = {}
        for m, n in self.accounts:
            key = f"{m}#{n}"
            table[key] = L.result(self.replay(key, saved, steps), price)
            table[key]["missed_windows"] = [w for w in self.windows if w in steps and not ((saved.get(w) or {"accounts": {}})["accounts"].get(key) or {}).get("answer")]
        first = self.windows[0]
        spy = L.replay(steps, {first: {"SPY": L.START}}, self.book, self.calendar["corporate_actions"])
        self.book.save()
        by_ai = {m: [table[f"{m}#{n}"]["equity"] for n in range(1, self.cfg["accounts"] + 1)] for m in self.cfg["models"]}
        d = {"through": last, "final": last == self.steps[-1], "usd_total": round(sum(x["usd"] for x in saved.values()), 4),
             "official": sorted(((m, v[0]) for m, v in by_ai.items()), key=lambda x: -x[1]), "spy": spy.points[-1]["equity"],
             "spy_points": spy.points, "all_accounts": by_ai, "accounts": table}
        save(os.path.join(self.out, "results.json"), d)
        print(f"through {last}: " + ", ".join(f"{m.split(':')[1]} ${v:,.2f}" for m, v in d["official"]) + f", SPY ${d['spy']:,.2f}, spent ${d['usd_total']:.2f}")
        return d

    def random_accounts(self, count=1000):
        """Each window: 1 to 5 stocks by chance, a coin flip for long or short, any size up to 2x, the rest closed."""
        if self.public_steps() != self.steps:
            raise SystemExit("the contest is not over")
        syms, ends = sorted(self.names), []
        for i in range(count):
            rng, orders, held = random.Random(f"{self.cfg['name']}-{i}"), {}, set()
            for w in self.windows:
                pick = rng.sample(syms, rng.randint(1, 5))
                size = rng.uniform(0, L.MAX_GROSS) * L.START / len(pick)
                orders[w] = {**{s: 0.0 for s in held}, **{s: size * rng.choice((1, -1)) for s in pick}}
                held = set(pick)
            ends.append(L.replay(self.steps, orders, self.book, self.calendar["corporate_actions"]).points[-1]["equity"])      # the prices are not saved: the repo is public
        ends.sort()
        r = json.load(open(os.path.join(self.out, "results.json"), encoding="utf-8"))
        d = {"accounts": count, "median": round(statistics.median(ends), 2), "best": ends[-1], "worst": ends[0], "beat_spy": sum(e > r["spy"] for e in ends),
             "beaten_by": {m: sum(e < v for e in ends) for m, v in r["official"]}, "ends": ends}
        save(os.path.join(self.out, "random.json"), d)
        print({k: v for k, v in d.items() if k != "ends"})
        return d


def check(cfg):
    """Free: can the data account do what the contest needs?"""
    mk, u = M.Alpaca(cfg["feed"]), load("universe.json")
    syms = sorted({**u["stocks"], **u["etfs"]})
    end = utcnow()
    bars = mk.day_bars(syms, (end - timedelta(days=45)).strftime("%Y-%m-%d"), (end - timedelta(days=1)).strftime("%Y-%m-%d"), "split")
    short = [s for s in syms if len(bars[s]) < 21]
    print(f"feed {cfg['feed']}: daily prices for {len(syms) - len(short)} of {len(syms)} symbols; missing {short}")
    day = max(b[0] for b in bars["SPY"])
    for kind in ("w1", "w2"):
        got = {s: mk.first_trade(s, M.at(day, kind)) for s in syms}
        late = max(((datetime.fromisoformat(g["time"][:19] + "+00:00") - M.at(day, kind)).total_seconds(), s) for s, g in got.items() if g)
        print(f"{day} {M.CLOCK[kind]}: first trade found for {sum(map(bool, got.values()))} of {len(syms)}; slowest {late[1]}, {late[0]:.0f} s; none: {[s for s in syms if not got[s]]}")
    live = mk.latest(syms)
    print(f"latest IEX trade for {len(live)} symbols, SPY at {live['SPY']['time']}")
    print(f"headlines in the last 24 hours: {len(mk.news(syms, end - timedelta(hours=24), end))}")
    if short:
        raise SystemExit(1)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    cfg = json.load(open(os.path.join(ROOT, "stocks.json"), encoding="utf-8"))
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,40}", cfg["name"]):
        sys.exit("bad name in stocks.json")
    if cmd == "check":
        return check(cfg)
    if cmd not in ("window", "settle", "random"):
        sys.exit(__doc__)
    if not cfg["enabled"]:
        return print('stocks.json has "enabled": false: nothing to do')
    if cmd == "window":
        plain = B.post                                # a hung call is dropped and tried again, not waited for
        B.post = lambda url, headers, body, timeout=0: plain(url, headers, body, CALL_SECONDS)
    c = Contest(cfg, os.path.join(HERE, "..", "runs", cfg["name"]), M.Alpaca(cfg["feed"]))
    {"window": c.window, "settle": c.settle, "random": c.random_accounts}[cmd]()
    sys.stdout.flush()
    os._exit(0)                                       # calls that never came back must not hold the job


if __name__ == "__main__":
    main()
