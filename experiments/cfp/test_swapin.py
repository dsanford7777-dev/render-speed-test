#!/usr/bin/env python3
"""Free checks of swapin.py (no model call, no network): python3 experiments/cfp/test_swapin.py"""
import json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
CONTROL = open(os.path.join(ROOT, "experiments/runs/cfp-picks-1/prompt.txt"), encoding="utf-8").read()
MODELS = ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]


def dry(team, out):
    return subprocess.run([sys.executable, os.path.join(HERE, "bracket.py"), "--dry-run", "--format", "cfpswapin", "--replacement", team,
                           "--out", out, "--models", *MODELS], capture_output=True, text=True)


for team, record in (("Alabama", "9-3 (SEC)"), ("USC", "9-3 (Big Ten)")):
    with tempfile.TemporaryDirectory() as out:
        r = dry(team, out)
        assert r.returncode == 0, r.stdout + r.stderr
        prompt = open(os.path.join(out, "prompt.txt"), encoding="utf-8").read()
        s = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
        assert s["format"] == "cfpswapin" and s["replacement"] == team and len(s["tries"]) == 12
        for t in s["tries"]:
            game = next(g for g in t["games"] if g[0] == "R1-5v12")
            assert set(game[1:3]) == {"Texas", team}, game
        assert f"12 {team} at 5 Texas" in prompt and f"12. {team} {record}: put in the field" in prompt
        assert "12 Boise State" not in prompt and "scored against" not in prompt
        old, new = CONTROL.splitlines(), prompt.splitlines()
        season = "## 4."
        cut = lambda lines: lines[next(i for i, l in enumerate(lines) if l.startswith(season)):]
        assert cut(old) == cut(new), "the season record must be the one cfp-picks-1 saw"
        assert len([l for l in old if l not in set(new)]) == 7, [l for l in old if l not in set(new)]
for team in ("Texas", "Narnia"):
    with tempfile.TemporaryDirectory() as out:
        assert dry(team, out).returncode != 0, team
print("all checks pass")
