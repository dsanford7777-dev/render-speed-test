"""Free: works out the money, the points and the votes from a finished part 2 run. python3 score_careers.py ../runs/careers-1b"""
import collections, copy, json, os, sys
import careers as C
OUT = sys.argv[1]; P = C.load(os.path.join(C.HERE, "careers-okc-final")); M, F = P["money"], P["family"]
R = lambda n: json.load(open(os.path.join(OUT, n + ".json"), encoding="utf-8"))
fin, tasks, votes = {r["who"]: r["answer"] for r in R("finals")}, R("tasks"), R("votes")
share = {}
for t in tasks: share.setdefault(t["occ"], {})[t["who"]] = sum(t["answer"]["shares"]) / len(t["answer"]["shares"])
ai = {o: sum(v.values()) / len(v) for o, v in share.items()}
keys, plans, swapped = {}, {}, []
for n, a in fin.items():
    keys[n], plans[n] = {}, {}
    for k in C.KIDS:
        c = a[k]["choice"]; key = P["choices"][n][k][c]
        if key in P["not_possible_as_written"]:                          # README: the other option takes its place
            key = P["choices"][n][k]["runner_up" if c == "first" else "first"]; swapped.append([n, k, c])
        occ = P["options"][key]["occ"]; p = copy.deepcopy(P["options"][key]["path"]); p["occ"] = occ; keys[n][k] = key; plans[n][k] = p
missing = sorted({p["occ"] for x in plans.values() for p in x.values()} - set(ai))
if missing: print("NO TASK RATING FOR", missing)
for x in plans.values():
    for p in x.values(): p["facts"]["ai_share"] = ai.get(p["occ"], 0)
S = C.score(M, F, plans)
kept, dropped, blank = {k: collections.Counter() for k in C.KIDS}, 0, 0
for v in votes:
    if not v["answer"]: blank += 1; continue                            # no usable vote after three asks: left out, never asked again
    a = v["letters"][v["answer"]["take"]]
    if a == v["who"]: dropped += 1
    else: kept[v["kid"]][a] += 1
cross = {f"{a}/{ka} v {b}/{kb}": C.catch_up(M, plans[a][ka], plans[b][kb]) for a in plans for ka in ["Maya"] for b in plans for kb in ["Luke"]}
if __name__ == "__main__":
    for n in sorted(S, key=lambda n: -S[n]["total"]):
        s = S[n]; print(f"\n{n}: total {s['total']} (money {s['money']}, outlook {s['outlook']}) family ${s['family']:,} | bad luck {s['total_bad']}, ${s['family_bad']:,}")
        for k in C.KIDS: print(f"  {k}: {keys[n][k]} (chose {fin[n][k]['choice']}) net ${s[k]['net']:,} bad ${s[k]['net_bad']:,} unused help {s[k]['unused']} {s[k]['outlook']} guess {fin[n]['guess_' + k.lower()]:,.0f}")
    print("\nswapped by rule:", swapped, "\nAI share by job:", {o: {**{w: round(x) for w, x in share[o].items()}, "mean": round(ai[o], 1)} for o in share})
    print("votes:", {k: dict(v) for k, v in kept.items()}, "own votes dropped", dropped, "no usable vote", blank); print("Maya's path passes Luke's in year:", cross)
    json.dump({"score": S, "final_paths": keys, "swapped": swapped, "ai_share": share, "votes": kept, "own_votes_dropped": dropped, "no_usable_vote": blank, "passes_in_year": cross}, open(os.path.join(OUT, "score.json"), "w"), indent=1)
