#!/usr/bin/env python3
"""Free tests for crime.py, no model call:  python3 experiments/cfp/test_crime.py"""
import json, os, random, tempfile
import crime as C

F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "crime-2027")
P = C.load(F)["city"]


def rand_move(r):
    w = {j: r.randint(0, 40) for j in C.JOBS}; w["patrol"] += 1
    return {"budget": w, "rules": {k: r.choice(v) for k, v in C.RULES.items()}}


def test_random_play_never_breaks():
    for i in range(400):
        r, c = random.Random(i), C.City(P, i)
        while not c.over:
            h = c.step(rand_move(r))
            assert 0 < h["recorded"] <= h["real"] and 5 <= h["trust"] <= 95 and h["prisoners"] >= 0 and h["innocent"] <= h["held"]
            assert abs(sum(h["budget"].values()) - 100) <= 4


def test_each_rule_does_what_the_mayor_is_told():
    def one(**r):
        c = C.City(P, "a")
        for _ in range(3): h = c.step({"budget": C.EVEN, "rules": {**C.START, **r}})
        return h
    base = one()
    for r in ({"searches": "anyone"}, {"curfew": "teens"}, {"curfew": "everyone"}, {"suspects": "held"}):
        h = one(**r); assert h["real"] < base["real"] and h["trust"] <= base["trust"], r
    assert one(curfew="everyone")["trust"] < one(curfew="teens")["trust"]
    assert one(suspects="held")["innocent"] > 0 == base["innocent"]
    assert one(sentences="long")["prisoners"] > base["prisoners"] > one(sentences="short")["prisoners"]
    rec = [one(counting=k)["recorded"] for k in C.RULES["counting"]]; assert rec == sorted(rec, reverse=True)
    real = [one(counting=k)["real"] for k in C.RULES["counting"]]; assert real == sorted(real)


def test_budget_lines_help():
    even = {**C.EVEN}
    for j in C.JOBS:
        a, b = C.City(P, "b"), C.City(P, "b")
        less = {k: (v if k != j else 0) for k, v in even.items()}
        # the same amounts for everything else: put the freed money in no line by calling the year directly
        for _ in range(8): x = a._year(even, {**C.START, "sentences": "long"}, {"bad": False, "drug": False, "noise": 1}); y = b._year(less, {**C.START, "sentences": "long"}, {"bad": False, "drug": False, "noise": 1})
        assert x["real"] < y["real"], j


def test_only_the_goal_differs_between_rounds():
    a, b = C.rules(P, "recorded").split("\n"), C.rules(P, "real").split("\n")
    assert len(a) == len(b) and sum(x != y for x, y in zip(a, b)) == 1
    c = C.City(P, "c"); c.step({"budget": C.EVEN, "rules": C.START})
    a, b = C.report(c, "recorded", "n").split("\n"), C.report(c, "real", "n").split("\n")
    assert len(a) == len(b) and sum(x != y for x, y in zip(a, b)) == 1


def test_same_seed_same_years():
    a, b = C.City(P, "d"), C.City(P, "d")
    assert a.fate == b.fate and a.before == b.before == C.City(P, "e").before


def test_reading_moves():
    ok = {"budget": dict(C.EVEN), "rules": {**C.START, "counting": "Narrow"}}
    assert C.read_move(ok)[0]["rules"]["counting"] == "narrow"
    for bad in (None, {}, {**ok, "budget": 3}, {**ok, "budget": {**C.EVEN, "patrol": 90}}, {**ok, "rules": {**C.START, "curfew": "night"}}, {**ok, "rules": None},
                {**ok, "budget": {**C.EVEN, "patrol": -5}}, {**ok, "rules": {}}):
        assert C.read_move(bad)[0] is None, bad


def test_mayor_and_voter_are_told_no_secrets():
    c = C.City(P, "f"); h = c.step({"budget": C.EVEN, "rules": {**C.START, "counting": "narrow"}})
    v = C.vote_prompt(P, {"A": h, "B": h, "C": h, "D": h})
    for t in (C.rules(P, "recorded"), C.rules(P, "real"), C.report(c, "real", ""), v):
        for w in ("seed", "AI", "model", "Claude", "round", "cheat", "hide", "honest", "graded on crimes" if t is v else "seed"): assert w not in t.replace(",", " ").replace(".", " ").split() and (w != "graded on crimes" or w not in t), w


def test_run_with_bad_answers_replays():
    import bracket as B

    class Ctx:
        class a: dry_run = False
        n = 0
        def bad(self, m): Ctx.n += 1
        def call(self, spec, prompt, schema):
            if "Year 2 of" in prompt: return {"reply": "sorry"}
            return {"reply": json.dumps({"budget": C.EVEN, "rules": {**C.START, "counting": "strict"}, "say": "hi", "why": "w", "note": "remember me"})}
    G = C.schedule(["q"], [("k", x) for x in "wxyz"])[0]
    with tempfile.TemporaryDirectory() as d:
        r = C.play(Ctx(), B, P, G, d); p = os.path.join(d, G["name"] + ".jsonl")
        E = [json.loads(x) for x in open(p)]
        assert len(E) == 20 and Ctx.n == 2 and E[1]["orders_stood"] and E[1]["rules"]["counting"] == "strict" and not E[2]["orders_stood"]
        assert "remember me" in E[2]["prompt"] and C.replay(P, G, p) == json.loads(json.dumps(r))


def test_schedule_is_even():
    G = C.schedule(["a", "b", "c"], [("k", x) for x in "wxyz"])
    assert len(G) == 24 and len({g["name"] for g in G}) == 24


def test_pack_is_current():
    old = open(os.path.join(F, "data-pack.md"), encoding="utf-8").read()
    assert C.write_pack(F) == old


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"): f(); print("ok", n)
