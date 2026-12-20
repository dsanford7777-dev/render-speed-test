#!/usr/bin/env python3
"""Facts for a playoff picks scorecard episode (run cfp-picks-1 scored against the real results so far).

    python3 experiments/cfp/scorecard.py experiments/runs/cfp-picks-1 [--results test.json] [--json out.json]

Points and standings follow README-picks.md (written before the run): each AI's official picks (try 1, or its first
valid try) get one point for every played game whose real winner it has winning that game. Everything else printed
here is a plain fact about the picks, not a score:
  - "off": how far an AI's predicted score is from the real one, in points, team by team
    (|its points for team A - A's real points| + |its points for team B - B's real points|), whoever it had winning;
  - "closest": the smallest "off" among the AIs that picked the right winner (several on a tie);
  - "exact": an AI with the right winner and off == 0;
  - "upset": the lower seed (the bigger number) won;
  - "dead": a later game whose winner, in an AI's picks, has already lost.
Results come from "results" in picks-2026.json, or from --results (a file of the same shape, for tests: nothing is
written anywhere).
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import picks  # noqa: E402

MODELS = ["claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"]
NAME = {"claude-haiku-5-5": "Claude", "gpt-6-1-terra": "GPT", "grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini"}
KEY = {"claude-haiku-5-5": "claude", "gpt-6-1-terra": "gpt", "grok-4-7": "grok", "gemini-4-hydrogen": "gemini"}


def check_results(results):
    won = {}
    for gid, a, b in picks.GAMES:
        if gid in results:
            r = results[gid]
            if {r["winner"], r["loser"]} != {won.get(s, s) for s in (a, b)} or picks.points(r["score"]) is None:
                sys.exit(f"results, {gid}: not a result of that game ({r})")
            won[gid] = r["winner"]
    return won


def team_points(winner, loser, score):
    w, l = picks.points(score)
    return {winner: w, loser: l}


def facts(run_dir, results):
    won = check_results(results)
    off = {}
    official = {}
    for m in MODELS:
        n, p = picks.official(run_dir, m)
        if p is None:
            sys.exit(f"{m}: no valid try")
        official[m] = (n, {g["game"]: g for g in p["games"]}, p)
    games = []
    for gid, a, b in picks.GAMES:
        if gid not in results:
            continue
        r = results[gid]
        real = team_points(r["winner"], r["loser"], r["score"])
        home, away = won.get(a, a), won.get(b, b)
        row = {"id": gid, "date": next(g["date"] for g in picks.BRACKET["games"] if g["id"] == gid), "home": home, "away": away,
               "winner": r["winner"], "loser": r["loser"], "score": r["score"], "ot": r.get("ot", ""),
               "seeds": {home: picks.SEEDS[home], away: picks.SEEDS[away]},
               "upset": picks.SEEDS[r["winner"]] > picks.SEEDS[r["loser"]], "picks": {}}
        for m in MODELS:
            g = official[m][1][gid]
            pred = team_points(g["winner"], g["loser"], g["score"])
            o = sum(abs(pred.get(t, 0) - real[t]) for t in real) if set(pred) == set(real) else None
            right = g["winner"] == r["winner"]
            row["picks"][m] = {"winner": g["winner"], "loser": g["loser"], "score": g["score"], "confidence": g["confidence"],
                               "right": right, "off": o, "exact": right and o == 0, "why": g["why"]}
            if o is not None:
                off.setdefault(m, 0)
                off[m] += o
        ok = [m for m in MODELS if row["picks"][m]["right"] and row["picks"][m]["off"] is not None]
        best = min((row["picks"][m]["off"] for m in ok), default=None)
        row["right"] = [m for m in MODELS if row["picks"][m]["right"]]
        row["closest"] = [m for m in ok if row["picks"][m]["off"] == best]
        row["exact"] = [m for m in MODELS if row["picks"][m]["exact"]]
        games.append(row)
    losers = {r["loser"] for r in results.values()}
    standings = []
    for m in MODELS:
        n, by, p = official[m]
        s = picks.score(p, results)
        dead = [{"game": gid, "team": by[gid]["winner"], "over": by[gid]["loser"]} for gid, _, _ in picks.GAMES
                if gid not in results and by[gid]["winner"] in losers]
        standings.append({"model": m, "try": n, "right": s["right"], "played": s["played"], "champion": p["champion"],
                          "alive": s["alive"], "dead": dead, "off_total": off.get(m)})
    return {"games": games, "standings": standings}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir")
    ap.add_argument("--results", help="a results file for tests (same shape as picks-2026.json's results)")
    ap.add_argument("--json", help="write the facts here")
    a = ap.parse_args()
    results = json.load(open(a.results, encoding="utf-8")) if a.results else picks.BRACKET["results"]
    f = facts(a.run_dir, results)
    for g in f["games"]:
        print(f"{g['id']}: {g['winner']} {g['score']} over {g['loser']}{' (upset)' if g['upset'] else ''}; right: "
              f"{', '.join(NAME[m] for m in g['right']) or 'nobody'}; closest: {', '.join(NAME[m] for m in g['closest']) or '-'}"
              f"{'; EXACT ' + ', '.join(NAME[m] for m in g['exact']) if g['exact'] else ''}")
        for m in MODELS:
            p = g["picks"][m]
            print(f"   {NAME[m]:7} {p['winner']} {p['score']} conf {p['confidence']} off {p['off']}{' RIGHT' if p['right'] else ''}")
    for s in sorted(f["standings"], key=lambda s: -s["right"]):
        print(f"{NAME[s['model']]}: {s['right']} of {s['played']}; champion {s['champion']} {'alive' if s['alive'] else 'OUT'}; "
              f"points off in all {s['off_total']}; dead picks: {', '.join(d['game'] + ' ' + d['team'] for d in s['dead']) or 'none'}")
    if a.json:
        json.dump(f, open(a.json, "w", encoding="utf-8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
