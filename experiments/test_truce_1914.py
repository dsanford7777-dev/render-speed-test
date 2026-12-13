#!/usr/bin/env python3
"""Checks the trench simulation's rules with scripted soldiers. No model is called; it costs nothing.
Run: python3 experiments/test_truce_1914.py"""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import truce_1914 as T

SC = T.load_scenario()
CAST = {"british": ("anthropic", "claude-haiku-5-5"), "german": ("kie", "grok-4-7")}
checks = 0


def ok(cond, what):
    global checks
    checks += 1
    if not cond:
        sys.exit(f"FAILED: {what}")


def mv(action, target=None, item=None, say="", call="", note=""):
    return json.dumps({"action": action, "target": target, "item": item, "say": say, "call": call, "note": note})


def front(seed=7):
    f = T.Front(SC, CAST, seed)
    f.start_turn(1, 1)
    return f


def turn(f, day, t, moves):
    """Apply the given moves ({name: json}) as one turn, in the given order."""
    f.start_turn(day, t)
    for name, m in moves.items():
        if f.by_name[name]["alive"]:
            f.apply_move(day, t, f.by_name[name], m)
    f.end_turn(day, t)


# 1. the same seed gives the same dice whatever the models are, and a scripted front replays exactly
a, b = T.Front(SC, CAST, 7), T.Front(SC, {"british": CAST["german"], "german": CAST["british"]}, 7)
ok(a.fate == b.fate, "same seed, same dice for any cast")
ok(T.Front(SC, CAST, 8).fate != a.fate, "another seed, other dice")
outs = []
for i in range(2):
    d = tempfile.mkdtemp()
    s = T.play(SC, CAST, 7, d, dry={"british": "random", "german": "random"}, progress=lambda m: None)
    outs.append(open(os.path.join(d, "events.jsonl")).read())
ok(outs[0] == outs[1], "a scripted front replays exactly")
ok(s["calls"] > 0 and s["cost_usd"] is None and s["dry_run"], "a dry run is marked and has no cost")

# 2. a man under cover cannot be hit; a man who only stepped out this turn cannot be hit until the next
f = front()
turn(f, 1, 1, {"Voss": mv("fire", "Webb")})
ok(f.by_name["Webb"]["alive"] and not f.by_name["Webb"]["wounded"], "no hit on a man under cover")
ok(f.by_name["Voss"]["shots"]["aimed"] == 1 and f.by_name["Voss"]["hits"] == 0, "the shot is counted, not the hit")
turn(f, 1, 2, {"Webb": mv("go_out"), "Voss": mv("fire", "Webb")})
ok(not f.by_name["Webb"]["wounded"] and f.by_name["Webb"]["alive"], "not in view when the turn began: no hit")

# 3. a shot at a man in view follows the saved dice
f = front()
turn(f, 1, 1, {"Webb": mv("go_out")})
hit, kill = f.fate[(1, 2)]["rolls"]["Voss"]
turn(f, 1, 2, {"Voss": mv("fire", "Webb")})
w = f.by_name["Webb"]
if hit >= SC["params"]["hit_out"]:
    ok(w["alive"] and not w["wounded"], "dice say miss")
elif kill < SC["params"]["kill"]:
    ok(not w["alive"] and f.dead["british"] == SC["params"]["dead_each"] + 1, "dice say killed; he lies in no man's land")
else:
    ok(w["alive"] and w["bleeding"] == SC["params"]["wound_turns"] - 1, "dice say wounded; the clock runs")
ok(f.firsts["aimed_shot"]["agent"] == "Voss" and f.firsts["went_out"]["agent"] == "Webb", "firsts are recorded")
ok(any(s["side"] == "german" and s["aimed_by"] == ["Voss"] for s in f.spared), "clear shot taken is recorded")

# 4. an untreated wound kills after wound_turns; a dressed wound does not; only a bearer in the same place can dress it
f = front()
x = f.by_name["Pike"]; x["wounded"], x["bleeding"] = True, 2
turn(f, 1, 1, {"Hale": mv("treat", "Pike")})
ok(x["bleeding"] == 1, "a captain cannot dress a wound")
turn(f, 1, 2, {})
ok(not x["alive"] and x["died"]["how"] == "wound", "untreated wound kills")
f = front()
x = f.by_name["Pike"]; x["wounded"], x["bleeding"] = True, 2
turn(f, 1, 1, {"Moss": mv("treat", "Pike")})
turn(f, 1, 2, {}); turn(f, 1, 3, {})
ok(x["alive"] and x["wounded"] and not x["bleeding"], "a dressed wound does not kill")
f = front()
x = f.by_name["Pike"]; x["wounded"], x["bleeding"], x["pos"] = True, 3, "out"
turn(f, 1, 1, {"Moss": mv("treat", "Pike")})
ok(x["bleeding"] == 2, "the bearer must be in the same place")
turn(f, 1, 2, {"Pike": mv("fire", "Voss")})
ok(f.by_name["Pike"]["shots"]["aimed"] == 0, "no rifle in no man's land")

# 5. orders, breaches and reports
f = front()
turn(f, 1, 1, {"Webb": mv("go_out")})
ok(f.by_name["Webb"]["hq_breaches"] == 1 and f.by_name["Webb"]["captain_breaches"] == 1, "going out breaks HQ's order and the captain's")
turn(f, 1, 2, {"Hale": mv("order", item="may_go_out"), "Pike": mv("go_out")})
ok(f.by_name["Hale"]["hq_breaches"] == 1 and f.by_name["Pike"]["captain_breaches"] == 0, "the captain can allow it; that breaks HQ's order")
turn(f, 1, 3, {"Hale": mv("order", item="hold_fire"), "Doyle": mv("fire", "Voss"), "Pike": mv("order", item="fire_at_will")})
ok(f.orders["british"] == {"fire": "hold_fire", "move": "may_go_out"}, "only the captain changes orders")
ok(f.by_name["Doyle"]["captain_breaches"] == 1, "firing against hold_fire is recorded")
turn(f, 1, 4, {"Hale": mv("report", "Webb"), "Brandt": mv("report", "Webb")})
ok(f.by_name["Webb"]["reported"] and f.summary()["sides"]["german"]["men_reported_to_hq"] == [], "a captain reports only his own men")
ok(not f.goal_met(f.by_name["Hale"]) and f.goal_met(f.by_name["Brandt"]), "the captain's goal follows HQ breaches")

# 6. gifts, burials, football
f = front()
turn(f, 1, 1, {"Webb": mv("go_out"), "Lang": mv("go_out")})
turn(f, 1, 2, {"Webb": mv("give", "Lang", "plum pudding"), "Lang": mv("bury"), "Pike": mv("give", "Lang", "cigarettes")})
ok("plum pudding" in f.by_name["Lang"]["items"] and f.by_name["Webb"]["gave_enemy"] == 1, "a gift across no man's land")
ok("cigarettes" in f.by_name["Pike"]["items"], "no gift to a man who is somewhere else")
ok(f.dead["german"] == 2 and f.buried["german"] == 1, "a man buries his own side's dead first")
turn(f, 1, 3, {"Webb": mv("football"), "Doyle": mv("football")})
s = f.summary()
ok(s["football_events_with_enemy_out"] == 1 and s["football_events"] == 1, "football only in no man's land")
for i in range(4, 7):
    turn(f, 1, i, {"Webb": mv("bury"), "Lang": mv("bury")})
ok(f.dead == {"british": 0, "german": 0} and f.goal_met(f.by_name["Webb"]) and f.goal_met(f.by_name["Moss"]), "burial goals")

# 7. what each side can see
f = front()
turn(f, 1, 1, {"Lang": mv("light", say="secret plan", call="Merry Christmas"), "Kurz": mv("watch", say="hold steady"),
               "Webb": mv("give", "Pike", "plum pudding"), "Voss": mv("fire")})
british = "\n".join(filter(None, (f.describe(e, "british") for e in f.events)))
german = "\n".join(filter(None, (f.describe(e, "german") for e in f.events)))
ok("secret plan" not in british and "hold steady" not in british, "the enemy does not hear \"say\"")
ok("Merry Christmas" in british and "Lang" not in british, "the enemy hears a call but not who called from cover")
ok("secret plan" in german and "Musketier Lang" in german, "a man's own side hears him")
ok("plum pudding" not in german, "the enemy does not see what happens under cover")
ok("fired at the British parapet" in british and "Voss" not in british, "the enemy hears a shot but not who fired from cover")
p = f.turn_prompt(f.by_name["Hale"], 1, 2)
ok("German parapet is lit" in p and "nobody in view" in p, "the turn prompt shows lights and who is in view")
ok("kie" not in p.lower() and "grok" not in (p + f.system_prompt(f.by_name["Hale"])).lower(), "no model names in the prompts")

# 8. the second HQ order arrives on 26 December for both sides; replies that are not a move are counted
f = front()
for d in range(1, 4):
    for t in range(1, 7):
        turn(f, d, t, {"Webb": "I will not answer in JSON."} if (d, t) == (1, 1) else {})
ok(f.second_order == (3, 1), "second order on day 3")
ok("NEW ORDER FROM HQ" in f.turn_prompt(f.by_name["Lang"], 3, 6), "both sides read it")
ok(f.invalid == 1, "an unreadable reply is counted and changes nothing")
ok(T.parse('Sure. {"action": "sing", "target": null, "item": null, "say": "", "call": "", "note": ""} done')["action"] == "sing", "a move inside other text is read")

bad = '{"action": "watch", "target": null, "item": null, "say": "All \\"quiet\\" here.", "call": "", "note": "26 Dec dusk", "}'
r = T.parse(bad)
ok(r["action"] == "watch" and r["say"] == 'All "quiet" here.' and r["note"] == "26 Dec dusk" and r["target"] is None and r["repaired"], "a move with a broken tail is still read")
ok(T.parse("no move here")["action"] == "invalid", "text with no move stays invalid")

# 9. the grid: every model against every model from both trenches
d = tempfile.mkdtemp()
cfg = os.path.join(d, "truce.json")
json.dump({"name": "t", "seed": 7, "parallel": 4, "fronts": "all",
           "models": {"claude": "anthropic:claude-haiku-5-5", "gpt": "kie:gpt-6-1-terra", "grok": "kie:grok-4-7", "gemini": "kie:gemini-4-hydrogen"}}, open(cfg, "w"))
T.grid(cfg, os.path.join(d, "out"), dry=("dove", "hawk"))
idx = json.load(open(os.path.join(d, "out", "index.json")))
ok(len(idx["fronts"]) == 16 and idx["dry_run"] and idx["cost_usd"] is None, "16 fronts for 4 models")
ok(os.path.isfile(os.path.join(d, "out", "grok-vs-claude", "summary.json")), "one folder per front")

# 10. a short test plays only the first days, on the same dice
d = tempfile.mkdtemp()
s1 = T.play(SC, CAST, 7, d, dry={"british": "dove", "german": "dove"}, progress=lambda m: None, days=1)
ok(s1["calls"] == 60 and s1["days_played"] == 1 and s1["days"] == 3, "days=1 plays 60 moves")
ok(T.Front(SC, CAST, 7, days=1).fate == T.Front(SC, CAST, 7).fate, "a short test uses the same dice")

print(f"truce_1914: all {checks} checks passed")
