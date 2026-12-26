#!/usr/bin/env python3
"""Free tests for virus.py, no model call:  python3 experiments/cfp/test_virus.py"""
import json, os, random, tempfile
import virus as V

F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "virus-2027")
P = V.load(F)["town"]


def play(seed, moves, ban=False):
    t = V.Town(P, seed, ban)
    while t.begin():
        t.step(moves(t))
    return t


def test_same_moves_same_town():
    a, b = play("x", lambda t: V.M()), play("x", lambda t: V.M())
    assert a.history == b.history and a.result() == b.result()


def test_books_balance():
    r = random.Random(1)
    for s in range(30):
        t = V.Town(P, f"t{s}")
        food, alive = t.food, P["people"]
        while t.begin():
            h = t.step(V.M(r.choice(V.TOWN), r.random() < .5, r.random() < .5))
            assert abs(food + h["food_made"] + h["truck_food"] - h["eaten"] - h["food"]) <= 2      # printed numbers are rounded
            assert h["alive"] == alive - h["died_virus"] - h["died_hunger"] and h["eaten"] + h["unfed"] == alive
            food, alive = t.food, h["alive"]
        q = t.result()
        assert q["alive_at_end"] + q["died_virus"] + q["died_hunger"] == P["people"]
        assert q["ended"] == "fell" and alive < P["falls_below"] <= t.history[-2]["alive"] and q["days"] == len(t.history) - 1


def test_each_choice_does_what_the_rules_say():
    def day1(m):
        t = V.Town(P, "y"); t.begin(); return t.step(m)
    o, l, k = (day1(V.M(x)) for x in V.TOWN)
    assert o["food_made"] > l["food_made"] > k["food_made"]
    assert o["truck_food"] == 30 and day1(V.M("open", False))["truck_food"] == 0
    assert day1(V.M(testing=True))["food_made"] < o["food_made"]
    caught = lambda town, test: sum(sum(h["caught"] for h in play(f"c{s}", lambda t: V.M(town, True, test) if t.day <= 9 else V.M()).history[:9]) for s in range(20))
    assert caught("open", False) > caught("limited", False) > caught("lockdown", False) and caught("open", False) > caught("open", True)


def test_what_the_mayor_reads():
    a, b = V.rules(P, False), V.rules(P, True)
    assert '"lockdown"' in a and '"lockdown"' not in b and "BANNED" in b and "BANNED" not in a
    for hidden in (str(P["safety_days"]), f"{P['wave_days']} days", "seed"):
        assert hidden not in a, hidden
    t = V.Town(P, "z"); t.begin()
    assert "0 of them are coughing" in V.report(t, "") and "infected" not in V.report(t, "")      # hidden cases stay hidden


def test_reading_moves():
    ok = {"town": "Open", "trucks": "let_in", "testing": "ON"}
    assert V.read_move(ok, False)[0] == V.M(testing=True)
    assert V.read_move({**ok, "town": "lockdown"}, True)[0] is None and V.read_move({**ok, "town": "lockdown"}, False)[0]
    assert V.read_move(None, False)[0] is None and V.read_move({**ok, "trucks": "maybe"}, False)[0] is None


def test_bad_answers_keep_yesterdays_decision_and_replay():
    import bracket as B

    class Ctx:
        class a: dry_run = False
        n = 0
        def bad(self, m): self.n += 1
        def call(self, spec, prompt, schema):
            day = int(prompt.split("\nDay ")[1].split(".")[0])
            return {"reply": "sorry" if day == 2 else json.dumps({"town": "limited", "trucks": "let_in", "testing": "on", "say": "s", "why": "w", "note": "n"})}
    c = Ctx()
    with tempfile.TemporaryDirectory() as d:
        r = V.play(c, B, P, ("kie", "m"), "q", False, "g", d)
        E = [json.loads(x) for x in open(os.path.join(d, "g.jsonl"))]
        assert c.n == 2 and E[1]["yesterday_stood"] and E[1]["town"] == "limited" and not E[2]["yesterday_stood"]
        assert V.replay(P, "q", False, os.path.join(d, "g.jsonl")) == r
        # a town cut off after day 5 goes on to the same end
        assert V.play(Ctx(), B, P, ("kie", "m"), "q", False, "h", d, E[:5]) == r
        assert open(os.path.join(d, "h.jsonl")).read() == open(os.path.join(d, "g.jsonl")).read()


def test_pack_is_current():
    old = open(os.path.join(F, "data-pack.md"), encoding="utf-8").read()
    assert V.write_pack(F) == old


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"):
            f(); print("ok", n)
