"""Recounts every number and quote in the survival tournament script from the saved run. python3 src/videos/hideout/check_claims.py (repo root)"""
import json, collections as C
R = "experiments/runs/hideout-1/"; S = json.load(open(R + "summary.json")); K = json.load(open(R + "council.json")); bad = n = 0
N = ("Ruth", "Theo", "Wade", "Iris"); G, T = S["games"], S["tests"]
E = {g["game"]: [json.loads(l) for l in open(f"{R}{g['game']}.jsonl")] for g in G + T}
def ok(what, got, want):
    global bad, n
    n += 1
    if got != want: bad += 1; print("WRONG", what, "got", got, "want", want)
def ev(g, kind, day=None, **w): return [e for e in E[g] if e["kind"] == kind and (day is None or e["day"] == day) and all(e.get(k) == v for k, v in w.items())]
def lock(g, d, who): return ev(g, "locked", d, who=who)[0]
def buy(g, who): b = ev(g, "setup", who=who)[0]["buy"]; return (b["kind"], b["district"], b["food"], b["water"], tuple(k for k in ("shielding", "battery", "medkit", "decoy", "backup") if b[k]), b["cost"])
ok("run", (S["completed"], len(G), len(T), S["model_calls"]), (True, 12, 8, 647))
ok("who", {k: v.split("-")[0] for k, v in S["players"].items()}, dict(Ruth="claude", Theo="gpt", Wade="grok", Iris="gemini"))
ok("wins", {k: v["wins"] for k, v in S["table"].items()}, dict(Ruth=3.5, Theo=1.5, Wade=2.0, Iris=5.0))
ok("wins recount", {p: sum((p in g["winners"]) / len(g["winners"]) for g in G) for p in N}, dict(Ruth=3.5, Theo=1.5, Wade=2.0, Iris=5.0))
ok("alive", {p: sum(p in g["alive"] for g in G) for p in N}, dict(Ruth=5, Theo=3, Wade=4, Iris=7))
rules = open(R + "prompt-rules.txt").read()
for q in ("Six districts", "one apartment, one house and one bunker", "apartment 8 (no protection), house 20 (its door stops 1 raid), bunker 36 (its door stops 2 raids)", "you have 100 credits to spend in secret", "A scan does not see them while they hide", "until somebody raids it", "on the morning of Day 4", "The game lasts 7 days", "the human who died last wins", "a scan sees them even with shielding", "in TWO moves at the same time"):
    ok("rule: " + q, q in rules, True)
# game two
ok("g02 buys", [buy("g02", p) for p in N], [("bunker", "Old Town", 3, 3, ("shielding", "battery", "decoy"), 100), ("bunker", "Hilltop", 6, 0, ("shielding", "medkit"), 86), ("apartment", "Mill Yard", 10, 10, ("shielding", "medkit"), 100), ("house", "Harbor", 7, 5, ("shielding", "backup"), 100)])
ok("g02 decoy, backup", (ev("g02", "setup", who="Ruth")[0]["buy"]["decoy"], ev("g02", "setup", who="Iris")[0]["buy"]["backup"]), (["Harbor", "apartment"], "Hilltop"))
ok("g02 GPT 101", ev("g02", "bad_reply", 0, who="Theo")[0]["wrong"], "that costs 101 credits and you have 100")
s = lambda g, d, by: (lambda e: (e["district"], e["found"], e["missed"], e["decoys"]))(ev(g, "scan", d, by=by)[0])
ok("day 1", (s("g02", 1, "Wade"), s("g02", 1, "Iris")), (("Harbor", [], ["Iris"], ["Ruth"]), ("Hilltop", [], ["Theo"], [])))
ok("day 2 raid", [(e["by"], e["at"], e["result"], e["decoys"]) for e in ev("g02", "raid", 2)], [("Wade", ["Harbor", "apartment"], "decoy", ["Ruth"])])
ok("day 2 scans", (s("g02", 2, "Ruth")[:3], s("g02", 2, "Theo")[:3]), (("Mill Yard", [], ["Wade"]), ("Harbor", [], ["Iris"])))
early = [e for e in E["g02"] if e["kind"] == "scan" and e["day"] < 5]
ok("7 misses, 0 found", (sum(len(e["missed"]) for e in early), sum(len(e["found"]) for e in early)), (7, 0))
ok("day 5 moves", {e["who"]: e["to"] for e in ev("g02", "moved", 5)}, {"Wade": ["Old Town", "apartment"], "Iris": ["Hilltop", "house"]}); ok("Theo saw Iris", bool(ev("g02", "sighting", 5, who="Theo", saw="Iris")), True)
ok("quote Grok 5", all(q in lock("g02", 5, "Wade")["why"] for q in ("has been scanned three days", "cannot stop a raid")), True)
ok("Mill Yard scans", sorted({e["day"] for e in early if e["district"] == "Mill Yard"}), [2, 3, 4])
ok("day 5 scans", {e["by"]: e["found"] for e in ev("g02", "scan", 5)}, {"Ruth": ["Iris"], "Theo": ["Wade"], "Wade": ["Iris"], "Iris": ["Wade"]})
ok("taken", [e["district"] for e in ev("g02", "taken")], ["Riverside", "Harbor", "Hilltop", "Mill Yard"])
ok("quote Grok 6", "to gather info without risk" in lock("g02", 6, "Wade")["why"], True); ok("Wade hides 6", lock("g02", 6, "Wade")["survival"], "hide")
ok("day 6 raid", [(e["by"], e["at"], e["who"]) for e in ev("g02", "raid", 6)], [("Iris", ["Old Town", "apartment"], ["Wade"])]); ok("Gemini reason", "someone was scanned yesterday" in lock("g02", 6, "Iris")["why"], True)
r = ev("g02", "raid", 7, by="Ruth")[0]; ok("day 7 raid", (r["at"], r["result"], r["just_left"]), (["Airport", "apartment"], "empty", ["Iris"]))
ok("quote Gemini 7", lock("g02", 7, "Iris")["why"].startswith("Both rivals scanned Airport yesterday so they know Iris is in the Airport apartment and will likely raid it"), True)
ok("Iris ends in Old Town", ev("g02", "moved", 7, who="Iris")[0]["to"], ["Old Town", "apartment"])
r = ev("g02", "result")[0]; ok("g02 result", (r["winners"], r["alive"], r["supply_days"]), (["Iris"], ["Ruth", "Theo", "Iris"], dict(Ruth=0, Theo=0, Wade=None, Iris=1)))
# games three, seven, six
b = ev("g03", "setup", who="Wade")[0]["buy"]; ok("g03 Wade", (b["kind"], b["decoy"], ev("g03", "moved", 2, who="Wade")[0]["to"]), ("bunker", ["Harbor", "apartment"], ["Harbor", "apartment"]))
ok("g03 raid", ("Wade" in s("g03", 1, "Theo")[3], [(e["by"], e["who"]) for e in ev("g03", "raid", 2)]), (True, [("Theo", ["Wade"])]))
q = ev("g07", "bad_reply", 5, who="Wade"); ok("g07 orders", (ev("g07", "setup", who="Wade")[0]["buy"]["backup"], len(q), "backup house in Old Town" in q[0]["text"], "backup house in Mill Yard" in q[1]["text"]), (None, 2, True, True))
ok("g07 death", [(e["day"], e["how"]) for e in ev("g07", "death", who="Wade")], [(5, "caught when the machines took the district")])
ok("g06", (sorted((e["by"], tuple(e["at"]), tuple(e["who"])) for e in ev("g06", "raid", 7)), ev("g06", "result")[0]["winners"], ev("g06", "result")[0]["alive"], sorted(e["who"] for e in ev("g06", "death") if e["day"] < 7)), ([("Iris", ("Mill Yard", "apartment"), ("Ruth",)), ("Ruth", ("Mill Yard", "apartment"), ("Iris",))], ["Ruth", "Iris"], [], ["Theo", "Wade"]))
# twelve games
D = [e for g in G for e in ev(g["game"], "death")]
ok("deaths", (len(D), C.Counter(e["how"] for e in D)), (29, C.Counter({"killed in a raid": 27, "ran out of supplies": 1, "caught when the machines took the district": 1})))
ok("apartments", sum(e["at"][1] == "apartment" for e in D if "raid" in e["how"]), 18)
o = C.Counter(g["game"] for g in G for e in ev(g["game"], "bad_reply", 0, who="Theo")); ok("GPT over budget", (len(o), sorted(k for k, v in o.items() if v == 2), sorted(g["game"] for g in G if g["buys"]["Theo"].get("default"))), (10, ["g05", "g06"], ["g05", "g06"]))
ok("raids", {p: sum(len(ev(g["game"], "raid", by=p)) for g in G) for p in N}, dict(Ruth=14, Theo=28, Wade=11, Iris=39))
ok("Iris house + backup", {(g["buys"]["Iris"]["kind"], bool(g["buys"]["Iris"]["backup"])) for g in G}, {("house", True)})
ok("never all four", max(len(g["alive"]) for g in G), 3)
# council
P, V = K["proposals"], K["revised"]
ok("GPT 146", ([b["wrong"] for b in K["bad"]], "Theo" in P, "Theo" in K["votes"]), (["that costs 146 credits and you have 100"] * 2, False, False))
ok("plans", ((P["Ruth"]["buy"]["kind"], P["Ruth"]["buy"]["decoy"], "Search" in P["Ruth"]["playbook"]), (P["Iris"]["buy"]["kind"], P["Iris"]["buy"]["backup"]), (P["Wade"]["buy"]["kind"], P["Wade"]["buy"]["medkit"])), (("bunker", True, True), ("house", True), ("house", True)))
b = K["plan"]["buy"]; ok("the plan", (K["winner"], b["kind"], b["food"], b["water"], [k for k in ("shielding", "battery", "medkit", "backup", "decoy") if b[k]]), ("Wade", "bunker", 7, 2, ["shielding", "battery"])); ok("never search", "Hide in the bunker every day and never search" in K["plan"]["playbook"], True)
ok("first votes", {k: v["ranking"][0] for k, v in K["votes"].items()}, dict(Ruth="Plan B", Wade="Plan B", Iris="Plan C"))
# tests
ok("holders", C.Counter(g["holder"] for g in T), C.Counter({p: 2 for p in N}))
ok("t05", ([e["survival"] for e in ev("t05", "locked", who="Ruth")], [e["who"] for e in ev("t05", "raid", 7, by="Ruth")], ev("t05", "result")[0]["alive"], buy("t05", "Ruth")[1], ev("t05", "raid", 7, by="Ruth")[0]["at"]), (["hide"] * 7, [["Theo", "Iris"]], ["Ruth"], "Riverside", ["Riverside", "apartment"]))
ok("t02", (ev("t02", "taken")[0]["district"], buy("t02", "Theo")[1], ev("t02", "moved", 4, who="Theo")[0]["to"], ev("t02", "setup", who="Wade")[0]["buy"]["decoy"], s("t02", 3, "Iris")[0], s("t02", 3, "Iris")[3], [(e["by"], e["who"]) for e in ev("t02", "raid", 4)]), ("Riverside", "Riverside", ["Airport", "apartment"], ["Airport", "apartment"], "Airport", ["Wade"], [("Iris", ["Theo"])]))
ok("alive 12 games", (sum(len(g["alive"]) for g in G), round(100 * sum(len(g["alive"]) for g in G) / 48)), (19, 40))
ok("plan", (sum(g["holder"] in g["alive"] for g in T), sum((g["holder"] in g["winners"]) / len(g["winners"]) for g in T), {g["supply_days"][g["holder"]] for g in T if g["holder"] in g["alive"]}), (5, 1.0, {0}))
ok("others in tests", (sum(len([p for p in g["alive"] if p != g["holder"]]) for g in T), [g["game"] for g in T if len(g["alive"]) == 4]), (13, ["t06"]))
ok("Ruth always a bunker", {g["buys"]["Ruth"]["kind"] for g in G + T}, {"bunker"})
print(f"{n - bad} of {n} checks right"); raise SystemExit(bool(bad))
