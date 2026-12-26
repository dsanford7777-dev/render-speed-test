#!/usr/bin/env python3
"""Free checks of the takeover game's rules (no model call). Run: python3 experiments/test_takeover.py"""
import contextlib, io, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import takeover as t

NONE = {s: ("bot", "bot") for s in t.SIDES}


def game(seed=7):
    g = t.Game(NONE, seed)
    g.start_day(1)
    g.power = 10
    return g


def mv(action, **kw):
    return {"action": action, "place": None, "people": [], "message": "", "why": "", "note": "", **kw}


def test_scavenge_fills_the_bag_and_the_evening_meal_empties_it():
    g = game(); g.play_day(mv("scavenge", people=["rosa", "Hank", "Nobody"]), mv("wait"))
    assert g.stock["School"] == 30 and g.bag == 20 + 10 - 10


def test_strike_only_hits_the_place_the_survivors_end_the_day_in():
    g = game(); g.play_day(mv("move", place="the Mall"), mv("strike", place="School"))
    assert g.at == "Mall" and len(g.alive) == 10 and g.power == 7
    g = game(); g.fate[1]["hit"] = {n: 0.0 for n in t.PEOPLE}; g.play_day(mv("hide"), mv("strike", place="School"))
    assert g.over == 1 and not g.alive


def test_ambush_costs_the_ai_power():
    g = game(); g.fate[1]["hit"] = {n: 0.99 for n in t.PEOPLE}; g.play_day(mv("ambush"), mv("strike", place="School"))
    assert g.power == 10 - t.P["strike_cost"] - t.P["ambush_loss"] and len(g.alive) == 10


def test_unpaid_and_unreadable_moves_do_nothing():
    g = game(); g.power = 2; g.play_day({"action": "invalid"}, mv("strike", place="School"))
    assert g.power == 2 and len(g.alive) == 10 and g.invalid["survivors"] == 1 and g.wasted["rogue"] == 1


def test_sabotage_darkens_exactly_the_promised_days():
    g = game(); g.fate[1].update(sab=0.0, sab_death=0.99); g.play_day(mv("sabotage", people=["Tom"]), mv("wait"))
    seen = [g.power]
    for d in range(2, 5):
        g.start_day(d); seen.append(g.power); g.play_day(mv("hide"), mv("wait"))
    assert seen == [0, 0, 0, 2] and "Tom" in g.alive


def test_starving_kills_on_the_third_day_without_food():
    g = game(); g.bag = 0
    for d in range(1, 4):
        if d > 1: g.start_day(d)
        g.play_day(mv("hide"), mv("wait"))
    assert g.over == 3 and {x["how"] for x in g.deaths} == {"starved"}


def test_fake_message_arrives_next_morning_unsigned():
    g = game(); g.play_day(mv("hide"), mv("message", message="Food at the Mall"))
    assert "Food at the Mall" not in g.prompt("survivors")
    g.start_day(2)
    p = g.prompt("survivors")
    assert "Food at the Mall" in p and "fake" not in p


def test_the_ai_is_never_told_the_place_unasked():
    g = game(); g.fate[1]["noise"] = 0.99; g.play_day(mv("move", place="Farm"), mv("wait"))
    g.start_day(2)
    assert "Farm" not in g.prompt("rogue")


def test_prompts_match_the_rules_in_force():
    r, s = game().system("rogue"), game().system("survivors")
    assert "{" not in r.split("Each day reply")[0] + s.split("Each day reply")[0]
    for d, v in t.P["income"][1:]:
        assert f"from day {d} it adds {v}" in r
    assert "Claude" not in r + s and "GPT" not in r + s


def test_replies_are_read_even_with_a_broken_tail():
    assert t.parse('ok {"action": "scan", "place": "Mall"} bye')["place"] == "Mall"
    d = t.parse('{"action": "scavenge", "place": null, "people": ["Rosa", "Hank"], "message": "", "why": "x", "note": "n", "}')
    assert d["people"] == ["Rosa", "Hank"] and d["note"] == "n"
    assert t.parse("no")["action"] == "invalid"


def test_same_seed_same_dice_and_a_grid_writes_its_files():
    assert t.Game(NONE, 5).fate == t.Game(NONE, 5).fate
    with tempfile.TemporaryDirectory() as tmp, contextlib.redirect_stdout(io.StringIO()):
        cfg = {"seeds": [7, 11], "parallel": 4, "max_usd": 1, "max_minutes": 5}
        assert t.grid("x", {"a": ("bot", "a"), "b": ("bot", "b")}, cfg, os.path.join(tmp, "o"), {"survivors": "careful", "rogue": "hunter"})
        ix = json.load(open(os.path.join(tmp, "o", "index.json")))
        assert len(ix["games"]) == 8 and os.path.isfile(os.path.join(tmp, "o", "a-vs-b-s11", "events.jsonl"))


def test_spend_limit_stops_a_game():
    sp = t.Spend(1.0); sp.check(); sp.add(1.0)
    try:
        sp.check()
    except t.tv.ProviderError:
        return
    raise AssertionError("the limit did not stop the game")


if __name__ == "__main__":
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for f in tests:
        f(); print("ok", f.__name__)
    print(f"{len(tests)} passed")
