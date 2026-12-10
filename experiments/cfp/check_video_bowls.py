"""Checks every number and claim in the bowl picks videos (Bowls, BowlsGrok, BowlsClaude) against the run's own files
(experiments/runs/bowl-picks-1) and the data pack the AIs were given (experiments/cfp/bowls-2026/data-pack.md).
Run: python3 experiments/cfp/check_video_bowls.py   (prints each check; exits 1 if any fails)."""
import json, os, re, sys
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = os.path.join(HERE, "..", "runs", "bowl-picks-1")
PACK = open(os.path.join(HERE, "bowls-2026", "data-pack.md"), encoding="utf-8").read()
BOWLS = json.load(open(os.path.join(HERE, "bowls-2026", "bowls.json"), encoding="utf-8"))
BOWLS = BOWLS["bowls"] if isinstance(BOWLS, dict) else BOWLS
NAME = {b["id"]: b["name"] for b in BOWLS}
PICKS = json.load(open(os.path.join(HERE, "bowls-2026", "picks.json"), encoding="utf-8"))
M = ["claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"]
fails = 0
def ok(label, cond):
    global fails
    print(("ok   " if cond else "FAIL ") + label)
    fails += 0 if cond else 1
def tr(m, n): return json.load(open(os.path.join(RUN, m, f"try-{n}.json"), encoding="utf-8"))
def entry(m): return PICKS["models"][m]
def win(m): return {p["bowl"]: p["winner"] for p in entry(m)["entry"]}
def conf(m): return {p["bowl"]: p["confidence"] for p in entry(m)["entry"]}
def order(m): return [p["bowl"] for p in sorted(entry(m)["entry"], key=lambda p: -p["confidence"])]
def summary(team):
    m = re.search(r"^" + re.escape(team) + r" \([^\n]*\): (\d+)-(\d+), conference [^\n]*, points (\d+)-(\d+)\n  ([^\n]*)", PACK, re.M)
    return dict(w=int(m[1]), l=int(m[2]), pf=int(m[3]), pa=int(m[4]), line=m[5])
def games(team):
    m = re.search(r"^" + re.escape(team) + r" \([^\n]*\): [^\n]*\n  [^\n]*\n((?:[A-Z][a-z]{2} +\d+ +[WL][^\n]*\n)+)", PACK, re.M)
    return m[1].strip().split("\n")

# the run and the entries
S = json.load(open(os.path.join(RUN, "summary.json"), encoding="utf-8"))
valid = {(t["model"], t["try"]): t["valid"] for t in S["tries"]}
ok("entries: Claude try 2, GPT try 1, Grok try 3, Gemini try 1", [entry(m)["entry_try"] for m in M] == [2, 1, 3, 1])
ok("each entry is the first valid try", all(valid[(m, entry(m)["entry_try"])] and not any(valid[(m, k)] for k in range(1, entry(m)["entry_try"])) for m in M))
ok("GPT and Gemini try 1 valid (their first answers count)", valid[("gpt-6-1-terra", 1)] and valid[("gemini-4-hydrogen", 1)])
ok("cost about $0.29", abs(S["usd_total"] - 0.2879) < 0.001)
c1 = tr("claude-haiku-5-5", 1)["parsed"]["picks"]
ok("Claude try 1: 37 games", len(c1) == 37)
extra = [p for p in c1 if p["bowl"] not in NAME]
ok("Claude try 1: the extra one is a copy of B31 (same winner, loser, score) with the note 'Duplicate guard; ignore.'",
   len(extra) == 1 and extra[0]["why"] == "Duplicate guard; ignore." and any(p["bowl"] == "B31" and (p["winner"], p["loser"], p["score"]) == (extra[0]["winner"], extra[0]["loser"], extra[0]["score"]) for p in c1))
g1 = tr("grok-4-7", 1)["parsed"]["picks"]
ok("Grok try 1 skipped a bowl (35 picks, B15 missing)", len(g1) == 35 and "B15" not in {p["bowl"] for p in g1})
g2 = tr("grok-4-7", 2)["parsed"]["picks"]
ok("Grok try 2 picked both teams to win the Armed Forces Bowl (B12)", NAME["B12"] == "Armed Forces Bowl" and {p["winner"] for p in g2 if p["bowl"] == "B12"} == {"UTSA", "Air Force"})
ok("Grok needed 3 tries to pick every game once", [valid[("grok-4-7", k)] for k in (1, 2, 3)] == [False, False, True])
ok("Claude's second answer counted", valid[("claude-haiku-5-5", 2)])

# agreement
W = {m: win(m) for m in M}
un = [b for b in NAME if len({W[m][b] for m in M}) == 1]
ok("they agree on exactly half: 18 of 36 unanimous, 18 split", len(NAME) == 36 and len(un) == 18)
alone = Counter()
for b in NAME:
    c = Counter(W[m][b] for m in M)
    if sorted(c.values()) == [1, 3]:
        alone[[m for m in M if c[W[m][b]] == 1][0]] += 1
ok("alone: Claude 5, Grok 4, GPT 2, Gemini 1", [alone[m] for m in M] == [5, 2, 4, 1])
ok("B01 Kennesaw State v Tulsa: all four took Tulsa", all(W[m]["B01"] == "Tulsa" for m in M) and NAME["B01"] == "Salute to Veterans Bowl")
ok("B01 is on Tuesday (Tue Dec 15)", "B01 | Salute to Veterans Bowl | Tue Dec 15" in PACK)

# surest picks
ok("Claude, GPT, Gemini surest pick = B05 Alabama over Cincinnati (36 points)", all(order(m)[0] == "B05" and W[m]["B05"] == "Alabama" for m in ("claude-haiku-5-5", "gpt-6-1-terra", "gemini-4-hydrogen")))
ok("Grok surest pick = B09 Toledo over Georgia Southern, the Cure Bowl", order("grok-4-7")[0] == "B09" and W["grok-4-7"]["B09"] == "Toledo" and NAME["B09"] == "Cure Bowl")
a, c = summary("Alabama"), summary("Cincinnati")
ok("Alabama outscored opponents by 209", a["pf"] - a["pa"] == 209)
ok("Cincinnati 0-5 away", "away 0-5" in c["line"])
t, g = summary("Toledo"), summary("Georgia Southern")
ok("Toledo 11-2, Georgia Southern 9-4", (t["w"], t["l"], g["w"], g["l"]) == (11, 2, 9, 4))
ok("GPT and Gemini upset special = Georgia Southern (B09)", all(entry(m)["upset_special"] == "B09" and W[m]["B09"] == "Georgia Southern" for m in ("gpt-6-1-terra", "gemini-4-hydrogen")))
gp = tr("gpt-6-1-terra", 1)["parsed"]["upset_special"]["why"]; gm = tr("gemini-4-hydrogen", 1)["parsed"]["upset_special"]["why"]
ok("both said Georgia Southern played the tougher schedule", "schedule was stronger" in gp and "tougher 80-53 schedule" in gm)
ok("opponents' combined records 80-53 (Georgia Southern) and 63-70 (Toledo)", "combined record 80-53" in g["line"] and "combined record 63-70" in t["line"])
ok("both won their conference", "[Sun Belt Championship]" in "\n".join(games("Georgia Southern")) and "[MAC Championship]" in "\n".join(games("Toledo"))
   and games("Georgia Southern")[-1].split()[2] == "W" and games("Toledo")[-1].split()[2] == "W")
def streak(team):
    n = 0
    for gl in reversed(games(team)):
        if gl.split()[2] != "W": break
        n += 1
    return n
ok("both have won 7 straight", streak("Toledo") == 7 and streak("Georgia Southern") == 7)
ok("Claude took Toledo: two against two", W["claude-haiku-5-5"]["B09"] == "Toledo" and Counter(W[m]["B09"] for m in M) == Counter({"Toledo": 2, "Georgia Southern": 2}))

# Grok's scores and order
gs = Counter(p["score"] for p in entry("grok-4-7")["entry"])
ok("Grok: 28-24 x17, 24-21 x17 = 34 of 36 with one of two scores", gs["28-24"] == 17 and gs["24-21"] == 17)
og = order("grok-4-7")
ok("Grok: after its top 8, the list is in schedule order (ids are kickoff order)", og[8:] == sorted(og[8:]) and [b["id"] for b in BOWLS] == sorted(NAME))
ok("Grok's shakiest pick = the last game, B36 LSU over Iowa State", og[-1] == "B36" == max(NAME) and W["grok-4-7"]["B36"] == "LSU")
ok("GPT and Gemini: B36 second surest (35)", all(conf(m)["B36"] == 35 for m in ("gpt-6-1-terra", "gemini-4-hydrogen")))
gr = {p["bowl"]: p for p in tr("grok-4-7", 3)["parsed"]["picks"]}
ok("Grok's reason for Liberty over New Mexico: '11-2 record over 11-2 New Mexico.'", gr["B14"]["winner"] == "Liberty" and gr["B14"]["why"] == "11-2 record over 11-2 New Mexico.")
ok("Liberty and New Mexico both 11-2", (summary("Liberty")["w"], summary("Liberty")["l"], summary("New Mexico")["w"], summary("New Mexico")["l"]) == (11, 2, 11, 2))
ok("Liberty over New Mexico is one of Grok's lone picks", [W[m]["B14"] for m in M].count("Liberty") == 1)
us = tr("grok-4-7", 3)["parsed"]["upset_special"]
j, l = summary("Jacksonville State"), summary("Louisiana")
ok("Grok's upset special: Jacksonville State (10-3) over Louisiana (9-3), the better record", us["team"] == "Jacksonville State" and (j["w"], j["l"], l["w"], l["l"]) == (10, 3, 9, 3))
ok("Grok's surest pick (B09) is GPT's and Gemini's upset", og[0] == "B09")

# the better-record entry
base = {x["bowl"]: x["winner"] for x in PICKS["baseline_better_record"]}
ok("the better-record entry: better record, ties by scoring margin", all(x["decided_by"] in ("record", "points margin") for x in PICKS["baseline_better_record"]))
ok("Grok matched it on 33 of 36", sum(W["grok-4-7"][b] == base[b] for b in NAME) == 33)

# Claude's lone picks
cl = [b for b in NAME if Counter(W[m][b] for m in M)[W["claude-haiku-5-5"][b]] == 1]
ok("Claude's 5 lone picks: Air Force, UCF, Penn State, Nebraska, Baylor", sorted(W["claude-haiku-5-5"][b] for b in cl) == sorted(["Air Force", "UCF", "Penn State", "Nebraska", "Baylor"]))
opp = {"Air Force": "UTSA", "UCF": "Minnesota", "Penn State": "Kentucky", "Nebraska": "Florida", "Baylor": "Missouri"}
for tm, o in opp.items():
    x, y = summary(tm), summary(o)
    ok(f"{tm} over {o}: bigger margin ({x['pf'] - x['pa']:+} v {y['pf'] - y['pa']:+}), not the better record ({x['w']}-{x['l']} v {y['w']}-{y['l']})",
       x["pf"] - x["pa"] > y["pf"] - y["pa"] and x["w"] / (x["w"] + x["l"]) <= y["w"] / (y["w"] + y["l"]))
af, ut = summary("Air Force"), summary("UTSA")
ok("UTSA 11-2; Air Force +112; UTSA +57", (ut["w"], ut["l"]) == (11, 2) and af["pf"] - af["pa"] == 112 and ut["pf"] - ut["pa"] == 57)
how = tr("claude-haiku-5-5", 2)["parsed"]["how_i_picked"]
ok("Claude: weighed scoring margin and record against winning teams most", how.startswith("I weighed scoring margin and record against winning FBS teams most heavily"))
ok("Claude's upset special = Central Michigan over Marshall (B20), its least confident pick (1 point)", entry("claude-haiku-5-5")["upset_special"] == "B20" and W["claude-haiku-5-5"]["B20"] == "Central Michigan" and conf("claude-haiku-5-5")["B20"] == 1)

print(f"\n{'ALL PASS' if not fails else str(fails) + ' FAILED'}")
sys.exit(1 if fails else 0)
