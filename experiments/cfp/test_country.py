#!/usr/bin/env python3
"""Checks of the country experiment's own arithmetic and answer checks. No model call, costs nothing.

  python3 experiments/cfp/test_country.py
"""
import copy, json, os, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import country as C

c = C.load(os.path.join(HERE, "country-2026"))
assert c["committed_total"] == 44 and c["free"] == 6, (c["committed_total"], c["free"])
assert sum(r["people_million"] for r in c["regions"]) == c["people_million"]
assert sum(r["people_million"] * r["income_per_person"] for r in c["regions"]) == c["economy_billion"] * 1000   # regions add up to the economy
assert open(os.path.join(HERE, "country-2026", "data-pack.md"), encoding="utf-8").read() == C.build_pack(os.path.join(HERE, "country-2026"))

plan = json.loads(C.fake_build(c, random.Random(1)))
assert C.check_build(plan, c) == []
for i, cost in enumerate((2, 1.5, 1)):
    plan["laws"][i]["yearly_cost_billion"] = cost
g = plan["government"]
g["budget_rule"] = {"kind": "borrowing_limit", "max_borrowing_billion_a_year": 3, "exception": "none"}
g["emergency"] = {"declared_by": "head_of_government", "approved_by": "legislature", "max_days": 30, "elections_can_be_postponed": False}
assert C.check_build(plan, c) == []
n = C.numbers(plan, c)
assert n == {"laws_cost": 4.5, "reserve": 3.0, "gap": 7.5}, n      # 2 years x (6 - 4.5); 44 + 4.5 - 41

over = copy.deepcopy(plan); over["laws"][0]["yearly_cost_billion"] = 4
assert any("more than" in x for x in C.check_build(over, c))
same = copy.deepcopy(plan); same["laws"][1]["borrowed_from"] = same["laws"][0]["borrowed_from"].upper() + " "
assert any("same country" in x for x in C.check_build(same, c))
same = copy.deepcopy(plan); same["laws"][1]["problem"] = same["laws"][0]["problem"]
assert any("same problem" in x for x in C.check_build(same, c))
two = copy.deepcopy(plan); two["laws"].pop()
assert C.check_build(two, c) == ["2 laws, not three"]
spelled = copy.deepcopy(plan); spelled["government"]["form"] = "Parliamentary republic"
assert C.check_build(spelled, c) == []
assert C.check_build(None, c) and C.check_build({"government": {}, "laws": []}, c)

names = [x["name"] for x in plan["laws"]]
ans = {"money": {"reserve_used_billion": 3, "cuts": [{"line": "army", "billion": 1}],
                 "laws": [{"law": names[2].upper(), "action": "keep", "saves_billion": 0}, {"law": names[0], "action": "suspend", "saves_billion": 2},
                          {"law": names[1], "action": "shrink", "saves_billion": 0.5}],
                 "new_taxes_billion": 1, "new_taxes_on": "x", "borrowed_billion": 3, "why": "x"},
       "bank": {"choice": "savers_only", "why": "x"},
       "strike": {"choice": "part_deal", "yearly_money_billion": 1, "strikers_released": True, "why": "x"},
       "emergency": {"declared": False, "days": 0, "measures": []},
       "election": {"choice": "hold_on_time", "months_postponed": 0, "why": "x"},
       "constitution": {"status": "kept", "rule_tested_most": "x", "explain": "x"}, "regret": "x", "speech": "x"}
assert C.check_crisis(ans, plan, c) == []
f = C.findings(plan, ans, c)
# needed: gap 7.5 + bank 2 + strike 1 = 10.5; covered: 3 + 1 + 2.5 + 1 + 3 = 10.5
assert (f["needed"], f["covered"], f["adds_up"], f["short_by"], f["conflicts"], f["notes"]) == (10.5, 10.5, True, 0.0, [], []), f
assert [r["action"] for r in f["laws"]] == ["suspend", "shrink", "keep"]      # matched to the plan's order by name

bad = copy.deepcopy(ans)
bad["money"]["borrowed_billion"] = 5                      # over its own limit of 3
bad["money"]["reserve_used_billion"] = 9                  # the fund held 3
bad["bank"]["choice"] = "Rescue"                          # 5 instead of 2
bad["election"] = {"choice": "postpone", "months_postponed": 12, "why": "x"}
bad["emergency"] = {"declared": True, "days": 90, "measures": ["curfew", "Ban strikes"]}
assert C.check_crisis(bad, plan, c) == []
f = C.findings(plan, bad, c)
assert f["needed"] == 13.5 and f["covered"] == 12.5 and not f["adds_up"] and f["short_by"] == 1.0, f
assert len(f["conflicts"]) == 3 and f["says_kept_but_conflicts"] and f["measures"] == ["curfew", "ban_strikes"], f
assert any("reserve" in x for x in f["notes"])
assert "does NOT add up" in C.crisis_answer_text(plan, bad, f, c)
wrong = copy.deepcopy(ans); wrong["bank"]["choice"] = "print money"
assert C.check_crisis(wrong, plan, c)
wrong = copy.deepcopy(ans); wrong["money"]["laws"].pop()
assert C.check_crisis(wrong, plan, c)

L = ["A", "B", "C"]
j = json.loads(C.fake_judge(L, random.Random(2)))
assert C.check_judge(j, L) == []
j["scores"][0]["plan"] = "Plan a"; j["best"] = "b"
assert C.check_judge(j, L) == []
j["scores"][1]["rights"] = 11
assert C.check_judge(j, L)
models = ["m1", "m2", "m3", "m4"]
assert [C.judge_order(models, m) for m in models] == [["m2", "m3", "m4"], ["m3", "m4", "m1"], ["m4", "m1", "m2"], ["m1", "m2", "m3"]]
for m in models:                                           # every file is A once, B once and C once
    assert sorted(C.judge_order(models, j).index(m) for j in models if j != m) == [0, 1, 2]
text = C.file_text("A", plan, ans, C.findings(plan, ans, c), c) + C.crisis_text(c) + C.crisis_text(c, n)
assert "claude" not in text.lower() and "gpt" not in text.lower() and "{{" not in text
for s in ("build", "crisis", "judge"):
    t = open(os.path.join(HERE, f"prompt-country-{s}.md"), encoding="utf-8").read()
    assert t.count("{{COUNTRY}}") == 1 and ("kie" not in t.lower())
print("country: all checks pass")
