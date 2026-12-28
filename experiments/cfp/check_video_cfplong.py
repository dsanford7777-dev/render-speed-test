#!/usr/bin/env python3
"""Checks the 24-team long-form (src/videos/cfplong): every count in the script against run cfp-24team-1 (and cfp-bracket-1,
cfp-norank-1), the season's games and the real playoff results. python3 experiments/cfp/check_video_cfplong.py"""
import csv, json, re
from collections import Counter
from pathlib import Path
R = Path(__file__).resolve().parents[2]
RUN = R / "experiments/runs"
def load(run):
    out = {}
    for f in sorted((RUN / run).glob("*/try-*.json")):
        d = json.loads(f.read_text()); out[f.parent.name.split("-")[0], int(f.stem[-1])] = d
    return out
bad = []; n = 0
def ok(name, got, want):
    global n; n += 1
    if got != want: bad.append(f"{name}: got {got}, video says {want}")
ALL = load("cfp-24team-1"); P = {k: d["parsed"] for k, d in ALL.items() if d["valid"]}
ok("thrown out", [k for k, d in ALL.items() if not d["valid"]], [("grok", 3)])
seed = {k: {x["team"]: x["seed"] for x in p["field"]} for k, p in P.items()}
why = lambda k, t: next(x["why"] for x in P[k]["field"] if x["team"] == t)
G = [(k, g) for k, p in P.items() for g in p["games"]]
rd = lambda g: g["game"].split("-")[0]
def rec(t): return sum(g["winner"] == t for _, g in G), sum(g["loser"] == t for _, g in G)
def game(k, r): return next((g["winner"], g["score"], g["loser"]) for kk, g in G if kk == k and g["game"] == r)
def meet(a, b): return Counter(g["winner"] for _, g in G if {a, b} == {g["winner"], g["loser"]})
def inn(t): return sum(t in s for s in seed.values())
rk = json.loads((R / "experiments/cfp/picks-2026.json").read_text()); REAL12 = list(rk["seeds"])
pack = (R / "experiments/cfp/season-2026/data-pack.md").read_text()
TOP = [m[1] for m in re.finditer(r"^\d+\. (.+?) \d+-\d+ \(", pack, re.M)][:24]
GAMES = list(csv.DictReader((R / "experiments/cfp/season-2026/games.csv").open()))
T = {t["team"]: t for t in csv.DictReader((R / "experiments/cfp/season-2026/teams.csv").open())}
def real(a, b): return [(max(int(g["home_score"]), int(g["away_score"])), min(int(g["home_score"]), int(g["away_score"])), g["home"] if int(g["home_score"]) > int(g["away_score"]) else g["away"], g["home"] if g["neutral_site"] == "0" else "N") for g in GAMES if {a, b} == {g["home"], g["away"]}]
# hook, format, field
ok("playoffs", len(P), 11); ok("champions", Counter(p["champion"] for p in P.values()), {"Georgia": 11}); ok("games", len(G), 253)
ok("Alabama v a top 4 seed", [(k, seed[k][g["loser"]]) for k, g in G if g["winner"] == "Alabama" and seed[k][g["loser"]] <= 4], [(("gemini", t), 4) for t in (1, 2, 3)])
sf = Counter(t for _, g in G if rd(g) == "SF" for t in (g["winner"], g["loser"]))
ok("semifinalists", set(sf), {"Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas"}); ok("semifinal spots", sum(sf.values()), 44); ok("committee top 5", set(TOP[:5]), set(sf))
ok("next six", TOP[11:17], ["USC", "Alabama", "Oklahoma", "UCLA", "Arizona", "Oregon"]); ok("Boise State unranked", "Boise State 11-2" in pack.split("Final committee ranking")[1].split("12-team field and seeds")[0], False)
four = [t for t in TOP if T[t]["losses"] == "4"]; ok("8-4 teams", sorted(four), sorted("Oklahoma,Oregon,Florida,Ohio State,Ole Miss,Washington,Auburn,Kentucky".split(",")))
ok("8-4 records", {(T[t]["wins"], T[t]["losses"]) for t in four}, {("8", "4")}); ok("SEC in 24", sum(T[t]["conference"] == "Southeastern Conference" for t in TOP), 9)
ok("in all 11", len(set.intersection(*map(set, seed.values()))), 20); ok("Alabama in", inn("Alabama"), 11)
B = {k: d["parsed"] for k, d in load("cfp-bracket-1").items() if d["valid"]}; NR = {k: d["parsed"] for k, d in load("cfp-norank-1").items() if d["valid"]}
ok("12-team Alabama", (sum("Alabama" in [x["team"] for x in p["bracket"]] for p in B.values()), len(B)), (0, 11))
ok("12-team champions", Counter(p["champion"] for p in B.values()), {"Georgia": 9, "Utah": 2}); ok("no-rankings champions", Counter(p["champion"] for p in NR.values()), {"Utah": 6, "Georgia": 6})
ok("Kentucky 24th", TOP[23], "Kentucky"); ok("records", [(T[t]["wins"], T[t]["losses"]) for t in ("Kentucky", "Boise State", "Utah", "Georgia")], [("8", "4"), ("11", "2"), ("13", "0"), ("12", "1")])
ok("Boise State in", (inn("Boise State"), inn("Kentucky")), (10, 1)); ok("Kentucky in", "Kentucky" in seed["grok", 1] and "Boise State" not in seed["grok", 1] and "Boise State" in P["grok", 1]["rules_note"], True)
# grok
ups = {k: [(g["game"], g["winner"], g["score"], g["loser"]) for kk, g in G if kk == k and seed[k][g["winner"]] > seed[k][g["loser"]]] for k in P}
ok("Grok copies", [x["team"] for x in P["grok", 1]["field"]], TOP); ok("Grok upsets", ups["grok", 1], [])
ok("Grok BYU", (game(("grok", 1), "QF-1v8"), next(g["why"] for k, g in G if k == ("grok", 1) and g["game"] == "QF-1v8")), (("Georgia", "31-17", "BYU"), "Top seed prevails"))
ok("Grok's upset", "Arizona upset Oregon" in P["grok", 1]["biggest_upset"] and seed["grok", 1]["Arizona"] == 16 and seed["grok", 1]["Oregon"] == 17, True)
ok("Grok Miami", next(g["why"] for k, g in G if k == ("grok", 1) and g["game"] == "R2-7"), "ACC title game winner"); ok("ACC title", [x for x in real("Wake Forest", "Miami") if x[3] == "N"], [(34, 31, "Wake Forest", "N")])
fin = {k: game(k, "FINAL") for k in P}
ok("finals", [fin[k] for k in (("grok", 1), ("claude", 1), ("claude", 2), ("gpt", 1), ("gpt", 2), ("gpt", 3), ("gemini", 1))], [("Georgia", s, t) for s, t in (("27-24", "Utah"), ("30-24", "Utah"), ("27-24", "Utah"), ("31-24", "Notre Dame"), ("31-24", "Notre Dame"), ("31-24", "Notre Dame"), ("34-24", "Notre Dame"))])
# claude
ok("Claude upsets", ups["claude", 1], [("R1-14v19", "Ohio State", "28-24", "Oklahoma")]); ok("Claude reason", "Ohio State beat Texas and Iowa" in next(g["why"] for k, g in G if k == ("claude", 1) and g["game"] == "R1-14v19"), True)
ok("Ohio State real", (real("Ohio State", "Texas"), real("Ohio State", "Iowa")), ([(24, 23, "Texas", "Texas")], [(31, 14, "Ohio State", "Iowa")])); ok("same mistake", ["beat Texas" in why(("claude", t), "Ohio State") or "Texas win" in why(("claude", t), "Ohio State") for t in (1, 2, 3)], [True] * 3)
ok("Ohio State out", game(("claude", 1), "R2-3"), ("Notre Dame", "34-17", "Ohio State"))
ok("Claude 2", (seed["claude", 2]["Utah"], seed["claude", 2]["New Mexico"], seed["claude", 2]["Boise State"], game(("claude", 2), "R2-5")), (1, 24, 12, ("Boise State", "27-24", "Indiana")))
small = {"Boise State", "New Mexico", "UTSA"}; ok("small in quarterfinals", [(k, t) for k, g in G if rd(g) == "QF" for t in (g["winner"], g["loser"]) if t in small], [(("claude", 2), "Boise State")])
# gpt
ok("GPT upsets", [[(g, w, l) for g, w, _, l in ups["gpt", t]] for t in (1, 2, 3)], [[("R1-16v17", "Oregon", "Arizona"), ("QF-4v5", "Texas", "Wake Forest"), ("SF-B", "Notre Dame", "Utah")]] * 3)
ok("GPT first try", [s for _, _, s, _ in ups["gpt", 1]], ["34-31", "31-28", "31-28"]); ok("GPT Utah", [game(("gpt", t), "SF-B") for t in (1, 2, 3)], [("Notre Dame", "31-28", "Utah")] * 3)
ok("GPT quote", "stronger scoring margin" in next(g["why"] for k, g in G if k == ("gpt", 1) and g["game"] == "SF-B"), True); ok("unbeaten", [t for t in T if T[t]["losses"] == "0"], ["Utah"])
def margin(t): return sum((1 if g["home"] == t else -1) * (int(g["home_score"]) - int(g["away_score"])) for g in GAMES if t in (g["home"], g["away"]))
ok("margins", (margin("Notre Dame"), margin("Utah")), (313, 239))
# gemini
ok("Gemini Alabama", [game(("gemini", 1), r) for r in ("R1-13v20", "R2-4", "QF-4v5")], [("Alabama", "28-24", "Ohio State"), ("Alabama", "31-27", "Wake Forest"), ("Texas", "27-20", "Alabama")])
ok("talent quote", "talent and physicality" in next(g["why"] for k, g in G if k == ("gemini", 1) and g["game"] == "R2-4"), True); ok("talent in the prompt", (RUN / "cfp-24team-1/prompt.txt").read_text().lower().count("talent"), 0)
ok("Alabama v Wake", {k: g["winner"] for k, g in G if {"Alabama", "Wake Forest"} == {g["winner"], g["loser"]}}, {**{("gemini", t): "Alabama" for t in (1, 2, 3)}, **{k: "Wake Forest" for k in (("claude", 1), ("claude", 2), ("gpt", 1), ("gpt", 2), ("gpt", 3), ("grok", 1))}})
# all 11
ok("Georgia", rec("Georgia"), (44, 0))
bye = [(k, g) for k, g in G if rd(g) == "R2"]; ok("week off", (sum(seed[k][g["winner"]] <= 8 for k, g in bye), sum(seed[k][g["loser"]] <= 8 for k, g in bye)), (81, 7))
r1 = [(k, g) for k, g in G if rd(g) == "R1"]; low = [(k, g["winner"]) for k, g in r1 if seed[k][g["winner"]] >= 17]; ok("17 to 24", (len(r1), len(low)), (88, 9)); ok("lost next", sum(any(kk == k and rd(g) == "R2" and g["loser"] == t for kk, g in G) for k, t in low), 9)
for t in ("Auburn", "Florida", "Ole Miss"): ok(t, (inn(t), rec(t)), (10, (0, 10)))
ok("Auburn real", (real("Auburn", "Alabama"), real("Auburn", "Georgia")), ([(30, 23, "Auburn", "Alabama")], [(27, 24, "Auburn", "Georgia")]))
ok("Auburn reasons", [k for k in P if "Auburn" in seed[k] and not ("Georgia" in why(k, "Auburn") and "Alabama" in why(k, "Auburn"))], [("grok", 1)]); ok("Auburn quote", why(("gemini", 1), "Auburn"), "8-4 SEC team with signature road upsets at Georgia and Alabama.")
ok("Utah finals", Counter((g["winner"], g["score"].count("-")) for _, g in G if rd(g) == "FINAL" and g["loser"] == "Utah"), {("Georgia", 1): 5})
ok("Utah semis", Counter((k[0], g["winner"], g["score"]) for k, g in G if rd(g) == "SF" and g["loser"] == "Utah"), {("gpt", "Notre Dame", "31-28"): 3, ("gemini", "Notre Dame", "27-24"): 3})
ok("upsets", sum(map(len, ups.values())), 26)
r = {t: i for i, t in enumerate(TOP)}; both = [(g["home"], g["away"], int(g["home_score"]) > int(g["away_score"]), g["neutral_site"] == "1") for g in GAMES if g["home"] in r and g["away"] in r]
ok("ranked games", (len(both), sum((r[h] < r[a]) != hw for h, a, hw, _ in both)), (47, 12)); hb = [hw for h, a, hw, nn in both if not nn and r[h] < r[a]]; ok("better at home", (len(hb), hb.count(False)), (27, 9))
# the real playoff
ok("matchups", [dict(meet(*x)) for x in (("Iowa", "Tennessee"), ("Indiana", "BYU"), ("Miami", "Texas Tech"), ("Utah", "Miami"), ("Texas", "Wake Forest"), ("Georgia", "BYU"))], [{"Tennessee": 7}, {"Indiana": 4, "BYU": 2}, {"Miami": 7}, {"Utah": 7}, {"Texas": 3, "Wake Forest": 1}, {"Georgia": 2}])
ok("Texas and Wake", {k for k, g in G if {"Texas", "Wake Forest"} == {g["winner"], g["loser"]}}, {("gpt", 1), ("gpt", 2), ("gpt", 3), ("grok", 1)})
ok("Miami by 7 or less", max(eval(g["score"]) for _, g in G if {"Miami", "Texas Tech"} == {g["winner"], g["loser"]}) <= 7, True)
x = rk["results"]; ok("real round 1", [(x[i]["winner"], x[i]["score"]) for i in ("R1-6v11", "R1-8v9", "R1-7v10", "R1-5v12")], [("Iowa", "25-24"), ("BYU", "31-21"), ("Miami", "35-33"), ("Texas", "44-18")]); ok("double overtime", x["R1-7v10"].get("ot"), "double overtime")
# the quarterfinals: the video's results must be the real ones (story.ts and the script hold test scores until Jan 1)
st = (R / "src/videos/cfplong/story.ts").read_text(); m = re.search(r"FIESTA = \{ utah: (\w+), score: \"([\d-]+)\" \}, PEACH = \{ georgia: (\w+), score: \"([\d-]+)\" \}, ROSE = \{ texas: (\w+), score: \"([\d-]+)\"", st)
got = {"QF-FIESTA": ("Utah" if m[1] == "true" else "Miami", m[2]), "QF-PEACH": ("Georgia" if m[3] == "true" else "BYU", m[4]), "QF-ROSE": ("Texas" if m[5] == "true" else "Wake Forest", m[6])}
missing = [i for i in got if i not in x]
for i in got:
    if i in x: ok(i, got[i], (x[i]["winner"], x[i]["score"]))
show = re.findall(r'show: "((?:[^"\\]|\\.)*)" \}, // (\d+)', (R / "src/videos/cfplong/timeline.ts").read_text())
for i, s in zip(got, (67, 69, 68)): ok(f"{i} score in the script", got[i][1] in show[s][0], True)
print("\n".join(bad) if bad else f"ALL CLEAR ({n} checks)")
if missing: print("NOT READY TO NARRATE: no real result yet for", ", ".join(missing), "(the script holds test scores)")
raise SystemExit(bool(bad))
