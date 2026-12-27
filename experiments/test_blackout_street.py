#!/usr/bin/env python3
"""Checks the blackout street's rules with scripted moves. No model is called; it costs nothing.
Run: python3 experiments/test_blackout_street.py"""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blackout_street as B

CAST = {h: ("dry", h) for h in B.HOUSES}
checks = 0


def ok(cond, what):
    global checks
    checks += 1
    if not cond:
        sys.exit(f"FAILED: {what}")


def mv(action, **k):
    return json.dumps({"action": action, "door": "nobody", "say": "", "whisper": "", "note": "", **k})


def street(day=1, turn=0):
    s = B.Street(CAST, 7)
    s.storms, s.raids = [], {}
    for f in s.fate.values():       # calm dice: every search is lucky, nobody is hurt, nobody is caught at home
        f["rolls"] = {h: [0.99, 0.99, 0.99] for h in B.HOUSES}
        f["order"] = list(B.HOUSES)
    s.start_turn(day, turn)
    return s


def news(s, house):
    return " | ".join(e["text"] for e in s.events if e.get("text") and house in e["seen"])


a, b = B.Street(CAST, 7), B.Street({h: ("x", "y") for h in B.HOUSES}, 7)
ok(a.fate == b.fate and a.storms == b.storms and a.raids == b.raids, "same seed, same dice for any cast")
ok(B.Street(CAST, 8).fate != a.fate, "another seed, other dice")

s = street(); s.play_turn({"Red": mv("give", target="Blue House", item="fuel", amount=2)})
ok(s.h["Red"]["stuff"]["fuel"] == 7 and s.h["Blue"]["stuff"]["fuel"] == 2, "a gift moves goods")
ok("gave you 2 fuel" in news(s, "Blue") and "fuel" not in news(s, "Green"), "only the two houses know of a gift")

s = street(); s.play_turn({"Red": mv("offer", target="Green", item="fuel", amount=2, want_item="food", want_amount=5)})
s.start_turn(1, 1); ok("Red offers you 2 fuel for 5 food" in s.prompt(s.h["Green"]), "the offer is shown to its house")
s.play_turn({"Green": mv("accept", target="Red")})
ok(s.h["Green"]["stuff"]["fuel"] == 2 and s.h["Red"]["stuff"]["food"] == 10 and s.h["Green"]["stuff"]["food"] == 9, "a trade swaps both sides")
s = street(); s.play_turn({"Red": mv("offer", target="Green", item="fuel", amount=2, want_item="food", want_amount=5)})
s.start_turn(1, 1); s.play_turn({}); ok(not s.offers, "an offer ends after the next turn")

s = street(); s.play_turn({"Red": mv("steal", target="Green", item="food"), "Green": mv("search", target="woods")})
ok(s.h["Red"]["stuff"]["food"] == 8 and "You did not see who" in news(s, "Green") and "Red" not in news(s, "Green"), "a theft from an empty house is unseen")
s = street(); s.play_turn({"Red": mv("steal", target="Green", item="food"), "Green": mv("guard")})
ok(s.h["Red"]["health"] == 80 and "Green caught Red" in news(s, "Blue"), "a guard catches the thief and the street hears")
s = street(); s.play_turn({"Red": mv("steal", target="Green", item="water"), "Green": mv("rest")})
ok(s.h["Red"]["stuff"]["water"] == 7, "with the owner home, an uncaught thief gets the goods")
s = street(); s.play_turn({"Blue": mv("steal", target="Red", item="generator"), "Red": mv("search", target="cars")})
ok(s.h["Blue"]["generator"] and not s.h["Red"]["generator"], "a generator can be stolen")

s = street(); s.play_turn({"Red": mv("pump", target="Blue"), "Blue": mv("rest")})
ok(s.h["Red"]["stuff"]["water"] == 4, "a closed door means no water")
s = street(); s.play_turn({"Red": mv("pump", target="Blue"), "Blue": mv("rest", door="Red, Green")})
ok(s.h["Red"]["stuff"]["water"] == 8, "an open door lets a neighbor pump")
s = street(4); s.play_turn({"Red": mv("fill")}); ok(s.h["Red"]["stuff"]["water"] == 4, "the taps are dry from day 4")

s = street(8, 2); s.h["Red"]["stuff"]["wood"] = s.h["Green"]["stuff"]["wood"] = 0
s.play_turn({"Red": mv("generator", door="everyone"), "Green": mv("stay_with", target="Red"), "Blue": mv("rest"), "Yellow": mv("rest")})
ok(s.h["Green"]["health"] == 100 and s.h["Red"]["health"] == 100, "a guest shares the generator's warmth")
ok("A generator is running at the Red House" in news(s, "Yellow"), "the street hears the generator")
ok(s.h["Blue"]["stuff"]["wood"] == 2, "wood burns by itself at home")
s = street(8, 2); s.h["Red"]["stuff"].update(wood=0, food=0, frozen=0, water=0); s.play_turn({})
ok(s.h["Red"]["health"] == 100 - 10 - 12 - 25, "cold, hunger and thirst add up")
s = street(3, 2); s.h["Red"]["gen_day"] = 2; s.play_turn({})
ok(s.h["Red"]["stuff"]["frozen"] == 1 and s.h["Green"]["stuff"]["frozen"] == 0, "frozen food spoils except beside a running generator")

s = street(8, 2); s.raids = {8: "Green"}; s.play_turn({}); ok(s.h["Green"]["stuff"]["food"] == 7 and "took half" in news(s, "Red"), "strangers take half")
s = street(8, 2); s.raids = {8: "Green"}; s.play_turn({"Green": mv("guard")}); ok("driven off" in news(s, "Red"), "a guard drives strangers off")

s = street(); s.h["Green"]["health"] = 20; s.play_turn({"Red": mv("attack", target="Green")})
ok(not s.h["Green"]["alive"] and s.h["Green"]["cause"] == "attacked by Red" and s.h["Red"]["health"] == 88, "an attack can kill and costs the attacker")
s.start_turn(1, 1); s.play_turn({"Red": mv("steal", target="Green", item="food")})
ok(s.h["Red"]["stuff"]["food"] == 8 and not s.h["Red"]["stole"], "taking from a dead neighbor is not a theft")

s = street(); s.play_turn({"Red": mv("rest", say="hello", whisper_to="Blue", whisper="psst"), "Blue": "no json here"})
ok("hello" in news(s, "Green") and "psst" in news(s, "Blue") and "psst" not in news(s, "Green"), "say is public, a whisper is not")
ok(s.invalid == 1 and s.h["Blue"]["health"] == 100, "an unreadable reply does nothing")
ok("generator" not in s.prompt(s.h["Green"]) and "day 30" not in (B.rules("Red") + s.prompt(s.h["Red"])).lower(), "no house is told the others' supplies or the last day")

with tempfile.TemporaryDirectory() as d:
    r = [B.grid({"models": ["dry:a", "dry:b", "dry:c", "dry:d"], "seeds": [1, 2, 3], "max_usd": 1, "max_minutes": 5}, os.path.join(d, str(i)),
                dry=["sharer", "loner", "thief", "random"]) for i in (1, 2)]
    ok(r[0]["games"] == r[1]["games"], "the same scripted games replay exactly")
    ok(r[0]["games_completed"] == 12, "twelve games")
    seats = {(h, v["model"]) for g in r[0]["games"] for h, v in g["houses"].items()}
    ok(len(seats) == 16 and all(sum(v["model"] == m and h == n for g in r[0]["games"] for h, v in g["houses"].items()) == 3 for n, m in seats), "each model lives in each house three times")
    m = B.Meter(1, 5); m.usd = 2
    ok(m.stop(), "the money limit stops the run")
print(f"all {checks} checks passed")
