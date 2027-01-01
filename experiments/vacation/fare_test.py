"""Free check before the vacation contest: does the Aviasales Data API hold real fares for our family's routes?
Asks no AI and costs nothing. Needs AVIASALES_TOKEN (never printed). Pass limits are in README.md; do not loosen them.
  python3 experiments/vacation/fare_test.py OUT.json      python3 experiments/vacation/fare_test.py --selftest"""
import datetime as dt, json, os, sys, time, urllib.error, urllib.parse, urllib.request

URL = "https://api.travelpayouts.com/aviasales/v3/prices_for_dates"
ORIGINS = ["OKC", "TUL", "DFW", "ICT"]                      # home airport first, then ones the family can drive to
MONTHS = ["2027-03", "2027-06", "2027-07", "2027-08"]
US = ["DEN", "LAS", "SAN", "SEA", "CHI", "WAS", "BOS", "MSY", "MCO", "PHX", "SLC", "BNA"]
ABROAD = ["CUN", "MEX", "SJO", "YUL", "LON", "PAR", "LIS", "MAD", "ROM", "DUB", "TYO", "BOG"]
NIGHTS = range(4, 9)                                        # five nights there, with room for overnight flights
NEED = {"us": 8, "abroad": 6}                               # routes out of 12, each with fares in 2 or more months


def ask(params, token):
    req = urllib.request.Request(URL + "?" + urllib.parse.urlencode(params), headers={"X-Access-Token": token})
    for wait in (5, 30, 65, None):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                d = json.load(r)
            if not d.get("success"):
                raise SystemExit(f"API refused the request: {d.get('error')}")
            return d.get("data") or []
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                raise SystemExit(f"HTTP {e.code}: the token was not accepted")
            if e.code == 400:
                raise SystemExit(f"HTTP 400: {e.read()[:300]!r}")
            if wait is None:
                raise
        except OSError:
            if wait is None:
                raise
        time.sleep(wait)


def nights(f):
    try:
        a, b = (dt.date.fromisoformat(f[k][:10]) for k in ("departure_at", "return_at"))
    except (KeyError, TypeError, ValueError):
        return None
    return (b - a).days


def judge(fares):
    """fares: {dest: [rows kept]} -> routes that pass, per group"""
    out = {}
    for group, dests in (("us", US), ("abroad", ABROAD)):
        good = [d for d in dests if len({f["departure_at"][:7] for f in fares.get(d, [])}) >= 2]
        out[group] = {"routes_ok": good, "count": len(good), "need": NEED[group], "pass": len(good) >= NEED[group]}
    return out


def main(out):
    token = os.environ.get("AVIASALES_TOKEN", "").strip()
    if not token:
        raise SystemExit("AVIASALES_TOKEN is not saved as a repo secret yet")
    fares, seen = {}, 0
    for dest in US + ABROAD:
        for org in ORIGINS:
            for m in MONTHS:
                rows = ask({"origin": org, "destination": dest, "departure_at": m, "return_at": m, "one_way": "false",
                            "currency": "usd", "market": "us", "sorting": "price", "limit": 100}, token)
                seen += len(rows)
                fares.setdefault(dest, []).extend(
                    {k: f.get(k) for k in ("origin_airport", "destination_airport", "price", "airline", "departure_at",
                                           "return_at", "transfers", "return_transfers", "duration_to", "duration_back")}
                    for f in rows if nights(f) in NIGHTS and f.get("price"))
                time.sleep(0.15)
    verdict = judge(fares)
    res = {"checked_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "rows_returned": seen,
           "note": "One adult, taxes included, bags not. Fares other people found; actual fares may differ.",
           "verdict": verdict, "pass": all(v["pass"] for v in verdict.values()),
           "cheapest": {d: sorted(r, key=lambda f: f["price"])[:3] for d, r in fares.items()},
           "kept": {d: len(r) for d, r in fares.items()}}
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=1)
    print(json.dumps({"rows_returned": seen, "verdict": verdict, "pass": res["pass"]}, indent=1))


def selftest():
    f = lambda a, b: {"departure_at": a + "T08:00:00-06:00", "return_at": b + "T08:00:00-06:00", "price": 1}
    assert nights(f("2027-06-28", "2027-07-03")) == 5
    assert nights({"departure_at": "2027-06-28"}) is None
    two = [f("2027-06-01", "2027-06-06"), f("2027-07-01", "2027-07-06")]
    v = judge({d: two for d in US[:8]} | {d: two[:1] for d in ABROAD})
    assert v["us"]["pass"] and v["us"]["count"] == 8
    assert not v["abroad"]["pass"] and v["abroad"]["count"] == 0
    assert len(set(US + ABROAD)) == 24
    print("selftest ok")


if __name__ == "__main__":
    selftest() if sys.argv[1:] == ["--selftest"] else main(sys.argv[1])
