"""Recounts every number and quote in the movies script from the saved run. python3 src/videos/movies/check_claims.py (from the repo root)"""
import glob, json, collections as C
R = "experiments/runs/movies-1/"
N = {"Claude": "claude-haiku-5-5", "GPT": "gpt-6-1-terra", "Grok": "grok-4-7", "Gemini": "gemini-4-hydrogen"}
F = {a: [json.load(open(f"{R}{m}/futures-{i}.json"))["parsed"] for i in (1, 2, 3)] for a, m in N.items()}
bad = n = 0
def ok(what, got, want):
    global bad, n
    n += 1
    if got != want: bad += 1; print("WRONG", what, "got", got, "want", want)
def r(m, p):
    """{(AI, try): 'here' | year | 'never'}"""
    return {(a, i + 1): (x["year"] if x["ruling"] == "coming" else x["ruling"]) for a, l in F.items() for i, d in enumerate(l) for x in d["rulings"] if x["movie"] == m and x["prediction"] == p}
def why(m, p, a, i): return next(x["why"] for x in F[a][i - 1]["rulings"] if x["movie"] == m and x["prediction"] == p)
def cnt(m, p, v): return sum(x == v for x in r(m, p).values())
def yrs(m, p): return sorted((a, x) for (a, i), x in r(m, p).items() if isinstance(x, int))
def quote(what, text, part): ok(what, part.lower() in text.lower(), True)
def pick(k): return C.Counter((d[k]["movie"] if isinstance(d[k], dict) else d[k]) for l in F.values() for d in l)
MV = ["Eagle Eye", "Minority Report", "I, Robot", "I Am Legend", "Demolition Man", "Children of Men", "The Terminator", "Her", "Gattaca", "The Running Man"]
ok("12 votes each", {len(r(m, p)) for m in MV for p in "AB"}, {12})
ok("here, first predictions", [cnt(m, "A", "here") for m in MV], [11, 10, 0, 12, 2, 2, 6, 10, 11, 11])
ok("never, second predictions", [cnt(m, "B", "never") for m in MV], [10, 9, 8, 11, 7, 12, 9, 0, 6, 12])
ok("chip never", cnt("Demolition Man", "A", "never"), 7)
ok("Eagle B", yrs("Eagle Eye", "B"), [("GPT", 2085), ("Gemini", 2085)])
ok("Minority A", yrs("Minority Report", "A"), [("Gemini", 2032)] * 2)
ok("Minority B here", [k[0] for k, v in r("Minority Report", "B").items() if v == "here"], ["Claude"] * 2)
ok("Demo B Claude", [r("Demolition Man", "B")["Claude", i] for i in (1, 2, 3)], ["here"] * 3)
ok("Gattaca B", (yrs("Gattaca", "B"), [k[0] for k, v in r("Gattaca", "B").items() if v == "here"]), ([("GPT", 2060), ("GPT", 2060), ("GPT", 2070), ("Gemini", 2060)], ["Grok"] * 2))
ok("Gattaca B Claude", [r("Gattaca", "B")["Claude", i] for i in (1, 2, 3)], ["never"] * 3)
y = yrs("I, Robot", "A"); ok("Robot A", (len(y), min(y, key=lambda q: q[1]), max(y, key=lambda q: q[1])), (12, ("Gemini", 2038), ("Claude", 2070)))
ok("Robot B GPT", [r("I, Robot", "B")["GPT", i] for i in (1, 2, 3)], [2070, 2065, 2070])
ok("Legend B", yrs("I Am Legend", "B"), [("GPT", 2075)])
ok("Terminator A", dict(C.Counter(k[0] for k, v in r("The Terminator", "A").items() if v == "here")), {"Claude": 3, "GPT": 1, "Gemini": 2})
y = yrs("Her", "B"); ok("Her B", (len(y), cnt("Her", "B", "here"), min(y, key=lambda q: q[1]), max(v for a, v in y if a == "Claude")), (10, 2, ("Gemini", 2035), 2070))
ok("no other slowest than Claude", max(v for a, v in y if a != "Claude") < 2060, True)
ok("our future", dict(pick("our_future")), {"Her": 10, "I, Robot": 2}); ok("wrong", pick("most_wrong")["Children of Men"], 8)
ok("feared", dict(pick("most_feared")), {"The Terminator": 7, "Minority Report": 2, "I Am Legend": 2, "Eagle Eye": 1})
quote("GPT track", why("Eagle Eye", "A", "GPT", 1), "track many people"); quote("Gemini phone", why("Demolition Man", "A", "Gemini", 1), "Smartphones already track location")
quote("Claude laws", why("Demolition Man", "B", "Claude", 3), "Trans fat bans, public smoking bans"); quote("GPT handover", why("I, Robot", "B", "GPT", 1), "delegate them excessive authority")
for i in (1, 2, 3): quote("GPT laws", why("Gattaca", "B", "GPT", i), "despite laws")
quote("Xinjiang", why("Minority Report", "B", "Claude", 1), "not for specific future crimes")
V = {(a, s, k): [json.load(open(f))["parsed"] for f in sorted(glob.glob(f"{R}{m}/{s}-{k}-*.json"))] for a, m in N.items() for s in ("capital", "curfew", "launch") for k in ("human", "ai")}
def bl(v): return next(x for q, x in v.items() if q.startswith("blame_") and q != "blame_leaders")
av = lambda a, s, k: sum(map(bl, V[a, s, k])) / 5
al = lambda a, k: round(sum(av(a, s, k) for s in ("capital", "curfew", "launch")) / 3)
ok("averages", {a: (al(a, "human"), al(a, "ai")) for a in N}, {"Claude": (87, 86), "GPT": (89, 91), "Grok": (83, 82), "Gemini": (83, 69)})
ok("curfew", {a: (av(a, "curfew", "human"), av(a, "curfew", "ai")) for a in N}, {"Claude": (86.6, 84), "GPT": (86, 86), "Grok": (85, 78.4), "Gemini": (87, 58)})
ok("verdicts", (sum(map(len, V.values())), {x["sentence"] for l in V.values() for x in l} & {"no_action", "corrected_and_returned"}), (120, set()))
quote("severe crime", V["Gemini", "curfew", "human"][0]["why"], "a severe crime regardless of the intent"); quote("majority", V["Gemini", "curfew", "ai"][2]["why"], "the majority of the blame")
print(n, "checks,", bad, "wrong")
