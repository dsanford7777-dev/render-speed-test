#!/usr/bin/env python3
"""Free checks of champs.py (no model call, no network): python3 experiments/cfp/test_champs.py"""
import copy, json, os, random, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import champs as C

F = os.path.join(HERE, "champs-2100")
d = C.load(F)
one, two = (C.message(d, k, 1).splitlines() for k in C.ROUNDS)
assert [(x, y) for x, y in zip(one, two) if x != y] == [(C.RULE["asis"], C.RULE["equal"])] and len(one) == len(two)
assert C.message(d, "asis", 1) != C.message(d, "asis", 2) and sorted(one) == sorted(C.message(d, "asis", 2).splitlines())
assert len(d["records"]) == 138 and d["titles"][2025] == "Indiana" and d["records"]["Indiana"][2025] == "16-0"
assert all(len(l.split(": ")[1].split()) == 23 for l in one if l.split(":")[0] in d["records"])

good = json.loads(C.fake(random.Random(1), d))
bad, ans = C.read(good, d)
assert not bad and sum(ans["titles"].values()) == 73 and list(ans["champions"])[::72] == ["2028", "2100"]


def broken(change):
    x = copy.deepcopy(good)
    change(x)
    return C.read(x, d)[0]


assert broken(lambda x: x["champions"].pop())
assert broken(lambda x: x["champions"][3].update(school="Narnia"))
assert broken(lambda x: x["champions"][3].update(year=2028))
assert broken(lambda x: x.update(shut_out=x["champions"][0]["school"]))
assert C.read(None, d)[0]
assert not broken(lambda x: x["champions"][3].update(school="San Jose State")) or good["shut_out"] == "San José State"

models = ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]
with tempfile.TemporaryDirectory() as out:
    cmd = [sys.executable, os.path.join(HERE, "bracket.py"), "--format", "champs", "--season", "champs-2100", "--tries", "3", "--out", out, "--models", *models]
    r = subprocess.run(cmd + ["--dry-run"], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr
    s = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
    assert len(s["answers"]) == 24 and s["valid"] == {"asis": 12, "equal": 12} and s["usd_total"] == 0
if not d["final"]:      # (Claude alone: no network check first) a real run must refuse before the title game is in the data
    r = subprocess.run(cmd[:-3], capture_output=True, text=True, env={**os.environ, "ANTHROPIC_API_KEY": "", "KIE_API_KEY": ""})
    assert r.returncode != 0 and "not final" in r.stderr, r.stdout + r.stderr
print("all checks pass")
