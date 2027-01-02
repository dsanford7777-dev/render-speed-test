#!/usr/bin/env python3
"""Free checks of gamegrade.py on a real game that is not the episode's (Army 27, Navy 24, Dec 12 2026): python3 experiments/cfp/test_gamegrade.py"""
import json, os, random, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gamegrade as G

d = G.load(os.path.join(HERE, "title-2027-test"))
assert not d["problems"] and len(d["plays"]) == 143, d["problems"]
strip = lambda t: re.sub(r"#\d+ \w\.[\w'’-]+(?: I+)?|Player \d+|Team [AB]'s head coach|Team [AB]|Army|Navy|Jeff Monken|Brian Newberry", "*", t)
for n in (1, 2, 3):
    for stop in (*G.STOPS, "final"):
        a, b = G.message(d, "named", stop, n), G.message(d, "hidden", stop, n)
        assert strip(a) == strip(b), (n, stop)                       # the two rounds differ in names and nothing else
        for bad in ("Army", "Navy", "NAVY", "ARMY", "#", "Hellums", "Gutierrez", "Monken", "Newberry", "Bartley", "Black Knights", "Midshipmen"):
            assert bad not in b, (n, stop, bad)
    assert G.message(d, "hidden", "final", n).count("Team A") > 50
assert "between Team A and Team B" in G.message(d, "hidden", "q1", 1) and "between Team B and Team A" in G.message(d, "hidden", "q1", 2)
score = {s: (G.cut(d, s)[-1]["sh"], G.cut(d, s)[-1]["sa"]) for s in (*G.STOPS, "final")}
assert score == {"q1": (7, 7), "half": (17, 17), "q3": (17, 24), "late": (27, 24), "final": (27, 24)}, score
assert "Q2 |" not in G.message(d, "named", "q1", 1) and "Q4 |" not in G.message(d, "named", "q3", 1)
assert G.seconds(G.cut(d, "late")[-1]["clock"]) >= 300
assert G.espn_at(d, "q1") == 57.9 and G.espn_at(d, "q3") == 38.0
for stop in ("half", "final", "recognize"):
    assert not G.read(json.loads(G.fake(random.Random(1), stop)), stop)[0]
assert G.read({"home_win_percent": 60, "away_win_percent": 60}, "half")[0] and G.read({"home": {}}, "final")[0] and G.read(None, "final")[0]

models = ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]
with tempfile.TemporaryDirectory() as out:
    cmd = lambda season: [sys.executable, os.path.join(HERE, "bracket.py"), "--format", "gamegrade", "--season", season, "--tries", "3", "--out", out, "--models", *models]
    r = subprocess.run(cmd("title-2027-test") + ["--dry-run"], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr
    s = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
    assert s["asked"] == s["valid"] == 132 and s["usd_total"] == 0 and s["final_score"] == {"home": 27, "away": 24}
if not json.load(open(os.path.join(HERE, "title-2027", "game.json")))["final"]:       # (Claude alone: no network check first) a real run must refuse before the game is in
    with tempfile.TemporaryDirectory() as out:
        r = subprocess.run(cmd("title-2027")[:-3], capture_output=True, text=True, env={**os.environ, "ANTHROPIC_API_KEY": "", "KIE_API_KEY": ""})
        assert r.returncode != 0 and ("not in the data yet" in r.stderr or "not final" in r.stderr), r.stdout + r.stderr
print("all checks pass")
