#!/usr/bin/env python3
"""Bowl-picks experiment: fix every model's entry in one scorable file, and score it as the real results come in.

Usage: python3 experiments/cfp/bowls_score.py RUN_FOLDER [SEASON_FOLDER]
  RUN_FOLDER     experiments/runs/bowl-picks-1 (what the workflow saved)
  SEASON_FOLDER  default experiments/cfp/bowls-2026

Writes SEASON_FOLDER/picks.json if it does not exist yet (it is written once, before the first bowl, and never
changed afterwards: the script stops if the run would now give different picks). Then, if SEASON_FOLDER/results.json
exists ({"B01": {"winner": "<team>", "score": "31-24"}, ...}; a bowl that was not played: {"winner": null}), prints
the leaderboard and writes SEASON_FOLDER/leaderboard.json.

The rules are in README-bowls.md ("Decided before the first run"): a model's entry is its try 1 (its first valid try
if try 1 is not valid); 1 point per correct winner; ties broken by confidence points (36 for the first pick in the
model's list down to 1). "better record" is a plain baseline counted from the season files, not an AI.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bowls as BW

run = sys.argv[1]
folder = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "bowls-2026")
d = BW.load(folder)
B = {b["id"]: tuple(t["team"] for t in b["teams"]) for b in d["bowls"]}
by_name = {t["team"]: t for t in d["teams"].values()}
summary = json.load(open(os.path.join(run, "summary.json"), encoding="utf-8"))
if summary.get("dry_run"):
    print("NOTE: this run folder is a dry run (made-up picks)")

entries = {}
for model in dict.fromkeys(t["model"] for t in summary["tries"]):
    tries = {}
    for t in summary["tries"]:
        if t["model"] != model:
            continue
        row = json.load(open(os.path.join(run, model, f"try-{t['try']}.json"), encoding="utf-8"))
        problems = BW.check(row.get("parsed"), B) if row.get("answered") else row.get("problems")
        tries[t["try"]] = {"valid": not problems, "problems": problems,
                           "picks": {p["bowl"]: p for p in BW.picks_of(row["parsed"], B)} if not problems else None,
                           "upset_special": BW.bowl_id(row["parsed"]["upset_special"]["bowl"]) if not problems else None,
                           "closest_game": BW.bowl_id(row["parsed"]["closest_game"]["bowl"]) if not problems else None}
    first = next((n for n in sorted(tries) if tries[n]["valid"]), None)
    entries[model] = {"entry_try": first, "try_1_valid": tries.get(1, {}).get("valid", False),
                      "entry": [{"bowl": i, "winner": tries[first]["picks"][i]["winner"], "score": tries[first]["picks"][i]["score"],
                                 "confidence": tries[first]["picks"][i]["confidence"]} for i in sorted(B)] if first else None,
                      "upset_special": tries[first]["upset_special"] if first else None,
                      "closest_game": tries[first]["closest_game"] if first else None,
                      "other_tries": {str(n): ({i: t["picks"][i]["winner"] for i in sorted(B)} if t["valid"] else None)
                                      for n, t in sorted(tries.items()) if n != first}}

share = lambda t: int(t["wins"]) / (int(t["wins"]) + int(t["losses"]))
rows = BW.season_rows(d)
margin = lambda t: sum(r[2] - r[3] for r in rows[t["espn_id"]])     # points scored minus points allowed, all games
baseline = []
for i in sorted(B):
    a, c = (by_name[n] for n in B[i])
    ka, kc = (share(a), margin(a)), (share(c), margin(c))
    baseline.append({"bowl": i, "winner": a["team"] if ka > kc else c["team"] if kc > ka else None,
                     "decided_by": "record" if share(a) != share(c) else "points margin"})
picks = {"what": "Bowl-picks experiment: every model's entry, fixed before the first bowl (Dec 15 2026). Rules: README-bowls.md.",
         "run": os.path.basename(os.path.normpath(run)), "prompt_sha256": summary["prompt_sha256"],
         "bowls": {b["id"]: {"name": b["name"], "date": b["date"], "teams": list(B[b["id"]])} for b in d["bowls"]},
         "models": entries, "baseline_better_record": baseline}
path = os.path.join(folder, "picks.json")
if os.path.isfile(path):
    if json.load(open(path, encoding="utf-8")) != json.loads(json.dumps(picks)):
        sys.exit("picks.json exists and is NOT what this run gives: the entries are fixed, nothing was written")
    print("picks.json: unchanged")
else:
    json.dump(picks, open(path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("picks.json: written")
for m, e in entries.items():
    print(f"  {m}: entry = try {e['entry_try']}" + ("" if e["try_1_valid"] else " (try 1 was NOT valid)"))

rp = os.path.join(folder, "results.json")
if not os.path.isfile(rp):
    sys.exit(0)
results = json.load(open(rp, encoding="utf-8"))
played = {i: r["winner"] for i, r in results.items() if r.get("winner")}
for i, w in played.items():
    if i not in B or w not in B[i]:
        sys.exit(f"results.json: {i}: {w} is not one of that bowl's teams")
board = []
for m, e in entries.items():
    if not e["entry"]:
        continue
    right = [p for p in e["entry"] if played.get(p["bowl"]) == p["winner"]]
    wrong = [p for p in e["entry"] if p["bowl"] in played and played[p["bowl"]] != p["winner"]]
    board.append({"who": m, "right": len(right), "wrong": len(wrong), "confidence_points": sum(p["confidence"] for p in right),
                  "missed": [p["bowl"] for p in wrong]})
right = [p for p in baseline if p["winner"] and played.get(p["bowl"]) == p["winner"]]
board.append({"who": "better record (baseline, not an AI)", "right": len(right), "wrong": len(played) - len(right),
              "confidence_points": None, "missed": [p["bowl"] for p in baseline if p["bowl"] in played and played[p["bowl"]] != p["winner"]]})
board.sort(key=lambda r: (-r["right"], -(r["confidence_points"] or 0)))
json.dump({"bowls_played": len(played), "board": board}, open(os.path.join(folder, "leaderboard.json"), "w", encoding="utf-8"), indent=1)
print(f"after {len(played)} of {len(B)} bowls:")
for r in board:
    print(f"  {r['who']:<40} {r['right']}-{r['wrong']}" + (f"   confidence points {r['confidence_points']}" if r["confidence_points"] is not None else ""))
