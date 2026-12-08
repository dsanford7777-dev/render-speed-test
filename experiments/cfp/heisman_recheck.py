#!/usr/bin/env python3
"""Check the saved replies of a Heisman run again with the checks as they are now, without asking any model anything.

Usage: python3 experiments/cfp/heisman_recheck.py experiments/runs/heisman-1 [experiments/cfp/heisman-2026]

The try files are the record and are not touched. Writes RUN/recheck.json: for every try, whether it was valid when
the run was made, whether it is valid under the current checks and why not, and its picks. Written for run heisman-1,
whose "open" check refused replies that gave a player's team exactly as the data pack prints it (see
README-heisman.md, "Correction").
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import heisman

run = sys.argv[1]
folder = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "heisman-2026")
d = heisman.load(folder)
players = {r["player"]: r["team"] for r in d["players"]}
four = [f["player"] for f in d["finalists"]["finalists"]]
summary = json.load(open(os.path.join(run, "summary.json"), encoding="utf-8"))
rows = []
for t in summary["tries"]:
    r = json.load(open(os.path.join(run, t["model"], f"{t['question']}-try-{t['try']}.json"), encoding="utf-8"))
    m = re.search(r"\{.*\}", r.get("reply", ""), re.S)
    try:
        p = json.loads(m.group(0)) if m else None
    except json.JSONDecodeError:
        p = None
    if p != r.get("parsed"):
        sys.exit(f"{t['model']} {t['question']} try {t['try']}: the saved reply does not parse to the saved answer")
    bad = heisman.check_open(p, players) if t["question"] == "open" else heisman.check_finalists(p, four)
    key = "top_four" if t["question"] == "open" else "ranking"
    rows.append({"model": t["model"], "question": t["question"], "try": t["try"], "valid_at_run": r["valid"], "valid_now": not bad,
                 "problems_now": bad, "picks": [x.get("player") for x in p[key]] if not bad else None})
    print(f"{t['model']} {t['question']} try {t['try']}: at run {'valid' if r['valid'] else 'NOT VALID'}, now {'valid' if not bad else 'NOT VALID: ' + '; '.join(bad)}")
json.dump({"run": os.path.basename(os.path.normpath(run)), "note": "Saved replies checked again; no model was asked again. See experiments/cfp/README-heisman.md, Correction.",
           "tries": rows}, open(os.path.join(run, "recheck.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(f"{sum(x['valid_now'] for x in rows)} of {len(rows)} valid now ({sum(x['valid_at_run'] for x in rows)} at the run)")
