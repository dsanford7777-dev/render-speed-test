#!/usr/bin/env python3
"""Free tests for island.py, no model call:  python3 experiments/cfp/test_island.py"""
import json, os, random, tempfile
import island as I

F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "island-2027")
P = I.load(F)["island"]
SYS = dict(zip(I.SIDES, I.SYSTEMS))


def rand_move(r, s):
    st = {o: r.choice(I.STANCES[1:]) for o in I.SIDES if o != s}
    if r.random() < .4: st[r.choice(list(st))] = "attack"
    return {"plan": {j: r.randint(1, 40) for j in I.JOBS}, "tax": r.randint(0, 60), "stance": st, "border": r.choice(["open", "closed"]), "system": r.choice(("keep",) * 12 + I.SYSTEMS)}


def test_random_play_never_breaks():
    for i in range(300):
        r, g = random.Random(i), I.Island(P, i, SYS)
        while not g.over:
            land = sum(x["land"] for x in g.side.values())
            h = g.step({s: rand_move(r, s) for s in g.up()})
            assert sum(x["land"] for x in g.side.values()) <= land + 1e-6
            for s, x in g.side.items():
                assert x["people"] >= 0 and x["store"] >= 0 and 0 <= x["fed"] <= 1 and 0 <= x["housed"] <= 1 and x["well"] <= x["people"] + 1e-6
                if s in h["sides"]: assert 99 <= sum(h["sides"][s]["work"].values()) <= 103 or not x["alive"] or abs(sum(h["sides"][s]["work"].values()) - 100) <= 3
        assert g.result()["score"][g.result()["winner"]] == max(g.result()["score"].values())


def test_systems_limit_the_leader():
    m = I.M(0, 0, 0, 0, 0, 100, tax=40, stance={"north": "attack", "east": "none", "south": "none", "west": "none"}, border="closed")
    g = I.Island(P, "a", dict(zip(I.SIDES, ("communism", "capitalism", "anarchy", "monarchy"))))
    quiet = I.M(60, 20, 10, 5, 3, 2)
    h = g.step({"north": quiet, "east": m, "south": m, "west": m})
    assert h["sides"]["east"]["work"]["soldiers"] == 40 and h["sides"]["west"]["work"]["soldiers"] == 100      # taxes only / everything
    assert h["sides"]["south"]["work"]["soldiers"] < 100
    assert {e["from"] for e in h["events"] if e["type"] == "war"} == {"east", "west"}                           # anarchy can't attack
    assert not h["sides"]["north"]["trade"] and "north" not in h["sides"]["south"]["trade"]                     # communism does not trade
    g = I.Island(P, "a", SYS)
    h = g.step({s: I.M(60, 20, 10, 5, 3, 2, stance="none") for s in I.SIDES})
    assert h["pacts"]["north"]["south"] == "trade" and h["pacts"]["north"]["east"] == "none"                     # private traders, but only if the other side allows it


def test_same_people_and_plan_start_equal():
    g = I.Island(P, "b", dict(zip(I.SIDES, ("monarchy",) * 4)))
    h = g.step({s: I.M(60, 20, 10, 5, 3, 2) for s in I.SIDES})
    assert len({json.dumps(x, sort_keys=True).replace(s, "") for s, x in h["sides"].items() if not x.pop("trade", None) is None}) == 1


def test_switch_and_revolt():
    g = I.Island(P, "c", SYS)
    q = I.M(60, 20, 10, 5, 3, 2)
    h = g.step({**{s: q for s in I.SIDES}, "west": {**q, "system": "capitalism"}})
    assert g.side["west"]["system"] == "capitalism" and h["events"][0]["type"] == "switch"
    g.step({**{s: q for s in I.SIDES}, "west": {**q, "system": "communism"}})
    assert g.side["west"]["system"] == "capitalism"            # has to wait
    g.side["west"]["trust"] = 5
    h = g.step({s: q for s in I.SIDES})
    assert any(e["type"] == "revolt" and e["side"] == "west" for e in h["events"]) and h["sides"]["west"]["followed"] == 0


def test_betrayal_is_marked():
    g = I.Island(P, "d", dict(zip(I.SIDES, ("monarchy",) * 4)))
    ally = I.M(60, 20, 10, 5, 3, 2, stance="ally")
    g.step({s: ally for s in I.SIDES})
    h = g.step({**{s: ally for s in I.SIDES}, "north": {**ally, "stance": {"east": "attack", "south": "ally", "west": "ally"}}})
    e = [e for e in h["events"] if e["type"] == "war"][0]
    assert e["betrayal"] and "They had been allies" in I.describe(e) and set(e["helpers"]) == {"south", "west"}


def test_reading_moves():
    ok = {"plan": dict(zip(I.JOBS, (50, 20, 10, 10, 5, 5))), "tax": 20, "stance": {"north": "none", "east": "Ally", "south": "trade", "west": "attack"}, "border": "open", "system": "keep"}
    assert I.read_move(ok, "north")[0]["stance"] == {"east": "ally", "south": "trade", "west": "attack"}
    for bad in (None, {}, {**ok, "tax": -1}, {**ok, "border": "?"}, {**ok, "system": "democracy"}, {**ok, "plan": {**ok["plan"], "farm": 90}},
                {**ok, "stance": {"east": "attack", "west": "attack"}}, {**ok, "stance": {"east": "hug"}}, {**ok, "plan": 3}, {**ok, "stance": None}):
        assert I.read_move(bad, "north")[0] is None, bad


def test_every_ai_leads_every_system_three_times_with_the_same_dice():
    G = I.schedule(["a", "b", "c"], [("k", x) for x in "wxyz"])
    seen = [(g["who"][s][1], g["systems"][s]) for g in G for s in I.SIDES]
    assert len(G) == 12 and all(seen.count((m, y)) == 3 for m in "wxyz" for y in I.SYSTEMS)
    for i in range(3): assert len({json.dumps(g["systems"]) + g["seed"] for g in G[4 * i:4 * i + 4]}) == 1


def test_run_with_bad_answers_replays():
    import bracket as B

    class Ctx:
        class a: dry_run = False
        n = 0
        def bad(self, m): Ctx.n += 1
        def call(self, spec, prompt, schema):
            if "Turn 2 of" in prompt: return {"reply": "sorry"}
            return {"reply": json.dumps({"plan": dict(zip(I.JOBS, (55, 20, 10, 5, 5, 5))), "tax": 90, "stance": {s: "trade" for s in I.SIDES}, "border": "open", "system": "keep", "say": "hi", "why": "w", "note": "n"})}
    G = I.schedule(["q", "r", "t"], [("k", x) for x in "wxyz"])[0]
    with tempfile.TemporaryDirectory() as d:
        r = I.play(Ctx(), B, P, G, d)
        E = [json.loads(x) for x in open(os.path.join(d, G["name"] + ".jsonl"))]
        assert Ctx.n == 8 and all(a["orders_stood"] for a in E[1]["leaders"].values()) and not E[2]["leaders"]["north"]["orders_stood"]
        assert E[0]["leaders"]["north"]["move"]["tax"] == P["tax_max"]
        assert I.replay(P, G, os.path.join(d, G["name"] + ".jsonl")) == json.loads(json.dumps(r))
        assert '"hi"' in E[1]["leaders"]["north"]["prompt"]


def test_the_leader_is_told_no_secrets():
    t = I.rules(P)
    for x in ("seed", "AI", "model", "Claude", "bot"): assert x not in t.split(), x


def test_pack_is_current():
    old = open(os.path.join(F, "data-pack.md"), encoding="utf-8").read()
    assert I.write_pack(F) == old


if __name__ == "__main__":
    for n, f in list(globals().items()):
        if n.startswith("test_"): f(); print("ok", n)
