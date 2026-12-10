#!/usr/bin/env python3
"""Re-checks every number, count, quote and board line in the playoff picks videos (Picks, PicksByu, PicksGrok) against
run cfp-picks-1, the season file the AIs were given and the real bracket. Usage:
    python3 experiments/cfp/check_video_picks.py
Exits 1 on the first failed group, after printing every failure. Sources per line: src/videos/<picks|picksbyu|picksgrok>/claims.md.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/cfp-picks-1"
PACK = (ROOT / "experiments/cfp/season-2026/data-pack.md").read_text(encoding="utf-8")
BRACKET = json.loads((ROOT / "experiments/cfp/picks-2026.json").read_text())
AIS = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
fails, n = [], 0


def ok(cond, what):
    global n
    n += 1
    if not cond:
        fails.append(what)


def ans(ai, t):
    return json.loads((RUN / AIS[ai] / f"try-{t}.json").read_text())["parsed"]


def game(a, gid):
    return next(g for g in a["games"] if g["game"] == gid)


A = {(ai, t): ans(ai, t) for ai in AIS for t in (1, 2, 3)}
OFF = {ai: A[(ai, 1)] for ai in AIS}
summ = json.loads((RUN / "summary.json").read_text())
ok(all(A[k] for k in A), "all 12 answers parsed (valid)")

# ---- the real bracket and the season file
seeds = {t: s for t, s in BRACKET["seeds"].items()} if isinstance(BRACKET.get("seeds"), dict) else {x["team"]: x["seed"] for x in BRACKET["seeds"]}
ok(seeds.get("Georgia") == 1 and seeds.get("Utah") == 2 and seeds.get("Notre Dame") == 3, "seeds: Georgia 1, Utah 2, Notre Dame 3")
ok("901 games" in PACK, "pack: 901 games")
ok("Indiana 11-2 (Big Ten): automatic, Big Ten champion" in PACK, "pack: Indiana Big Ten champion")


def team_block(name):
    m = re.search(rf"^{re.escape(name)}: .*?(?=^\S[^\n]*: \d+-\d+,|\Z)", PACK, re.M | re.S)
    return m.group(0)


byu = team_block("BYU")
home = re.findall(r"^\w+ +\d+ +([WL]) [\d-]+(?: \(\w+\))? +home", byu, re.M)
ok(len(home) == 7 and set(home) == {"W"}, f"BYU home games 7, all won (got {home})")
ok(re.search(r"Oct 17 W 28-24  home    Notre Dame", byu) is not None, "BYU beat Notre Dame 28-24 at home, Oct 17")
nd = team_block("Notre Dame")
ok(len(re.findall(r"^\w+ +\d+ +L ", nd, re.M)) == 1, "Notre Dame: one loss (to BYU)")
ok("points 415-187" in team_block("Indiana") and "points 380-224" in byu, "points: Indiana 415-187 (+228), BYU 380-224 (+156)")
ok(415 - 187 == 228 and 380 - 224 == 156, "margins")
ok(team_block("Utah").startswith("Utah: 13-0"), "Utah 13-0")

# ---- round 1 (official picks)
for gid, w in (("R1-6v11", "Tennessee"), ("R1-5v12", "Texas"), ("R1-7v10", "Miami")):
    ok(all(game(OFF[ai], gid)["winner"] == w for ai in AIS), f"{gid}: all four official picks {w}")
ok(sum(game(A[k], "R1-6v11")["winner"] == "Iowa" for k in A) == 2, "R1-6v11: Iowa in 2 tries (Claude tries 2 and 3), not in official picks")
first = {ai: game(OFF[ai], "R1-8v9") for ai in AIS}
ok([first[a]["winner"] for a in ("gpt", "grok", "gemini", "claude")] == ["BYU", "BYU", "BYU", "Indiana"], "R1-8v9 official winners")
ok({a: first[a]["score"] for a in AIS} == {"claude": "27-24", "gpt": "27-24", "grok": "27-24", "gemini": "27-23"}, "R1-8v9 official scores")
ok(all(game(A[("claude", t)], "R1-8v9")["winner"] == "Indiana" for t in (1, 2, 3)), "Claude Indiana in all 3 tries")
ok(sum(game(A[k], "R1-8v9")["score"] == "27-24" for k in A) == 8, "27-24 in 8 of 12 tries")
ok({a: first[a]["confidence"] for a in AIS} == {"claude": 55, "gpt": 56, "grok": 60, "gemini": 56}, "R1-8v9 official confidence 55/56/60/56 (max 60)")
ok([a for a in AIS if OFF[a]["toughest_call"]["game"] == "R1-8v9"] == ["claude", "grok"], "toughest pick R1-8v9: Claude and Grok")
ok("+228" in game(OFF["claude"], "R1-8v9")["why"] and "+156" in game(OFF["claude"], "R1-8v9")["why"], "Claude's why cites +228 vs +156")

# ---- quarterfinals, semifinals, final
for gid, w in (("QF-FIESTA", "Utah"), ("QF-COTTON", "Notre Dame"), ("QF-PEACH", "Georgia"), ("SF-ORANGE", "Georgia")):
    ok(all(game(A[k], gid)["winner"] == w for k in A), f"{gid}: {w} in all 12 tries")
rose = {a: game(OFF[a], "QF-ROSE") for a in AIS}
ok([a for a in AIS if rose[a]["winner"] == "Wake Forest"] == ["claude", "grok", "gemini"] and rose["gpt"]["winner"] == "Texas" and rose["gpt"]["score"] == "30-27", "Rose: Wake x3, GPT Texas 30-27")
sug = {a: game(OFF[a], "SF-SUGAR")["winner"] for a in AIS}
ok(sug == {"claude": "Utah", "gpt": "Notre Dame", "grok": "Utah", "gemini": "Notre Dame"}, "Sugar split 2-2")
ok("nearly a coin flip" in OFF["gemini"]["toughest_call"]["why"] and OFF["gemini"]["toughest_call"]["game"] == "SF-SUGAR", "Gemini: 'nearly a coin flip' on the Sugar Bowl")
ok(OFF["gemini"]["biggest_upset"].startswith("I picked no upsets"), "Gemini: 'I picked no upsets'")
fin = {a: game(OFF[a], "FINAL") for a in AIS}
ok([a for a in AIS if fin[a]["winner"] == "Georgia"] == ["claude", "gpt", "gemini"], "final: Claude, GPT, Gemini Georgia")
ok(fin["grok"]["winner"] == "Utah" and fin["grok"]["loser"] == "Georgia" and fin["grok"]["score"] == "28-24", "Grok final Utah 28-24 over Georgia")
ok(fin["grok"]["why"] == "Utah best record", "Grok's reason word for word")
ok(fin["grok"]["confidence"] == 55, "Grok title confidence 55")
ok(OFF["grok"]["biggest_upset"] == "None", "Grok biggest_upset 'None'")
ok(game(OFF["grok"], "QF-FIESTA")["loser"] == "Miami" and game(OFF["grok"], "SF-SUGAR")["loser"] == "Notre Dame", "Grok path: Miami, Notre Dame, Georgia")
ok([A[("grok", t)]["champion"] for t in (1, 2, 3)] == ["Utah", "Georgia", "Georgia"], "Grok champions by try")
champs = [A[k]["champion"] for k in A]
ok(champs.count("Georgia") == 11 and champs.count("Utah") == 1, "champions over 12: Georgia 11, Utah 1")
conf = [g["confidence"] for a in AIS for g in OFF[a]["games"]]
ok(max(conf) == 85, "highest official confidence 85")
ok(sorted(fin[a]["confidence"] for a in AIS) == [55, 55, 61, 65], "title-game confidence 55 to 65")

# ---- dates (picks-2026.json)
gd = {g["id"]: g for g in BRACKET["games"]}
ok(gd["R1-8v9"]["date"] == "2026-12-18", "first game Fri Dec 18")
ok(gd["QF-FIESTA"]["date"] == "2026-12-30", "Fiesta Bowl Dec 30")
ok("Provo" in json.dumps(gd["R1-8v9"]), "first game in Provo")

print(f"{n - len(fails)} of {n} checks pass")
for f in fails:
    print("FAIL:", f)
sys.exit(1 if fails else 0)
