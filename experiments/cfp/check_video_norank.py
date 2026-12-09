"""Checks that every number, seed, record and name said or shown in the no-rankings episode and its two shorts
(src/videos/norank, src/videos/nrgrok, src/videos/nrutah) equals the run's own answer files
(experiments/runs/cfp-norank-1), the file the AIs were given (experiments/cfp/season-2026-norank/data-pack.md), the
real committee's field (experiments/cfp/season-2026/data-pack.md) and the first bracket run (cfp-bracket-1).
usage: python3 experiments/cfp/check_video_norank.py   (exit 1 on any difference)"""
import json, re, sys, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/cfp-norank-1"
RUN12 = ROOT / "experiments/runs/cfp-bracket-1"
MODELS = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
G6 = ["American", "Conference USA", "MAC", "Mountain West", "Pac-12", "Sun Belt"]
pack = (ROOT / "experiments/cfp/season-2026-norank/data-pack.md").read_text()
real = (ROOT / "experiments/cfp/season-2026/data-pack.md").read_text()
VID = {v: {"story": (ROOT / f"src/videos/{v}/story.ts").read_text(), "time": (ROOT / f"src/videos/{v}/timeline.ts").read_text(), "paint": (ROOT / f"src/videos/{v}/spaint.ts").read_text()} for v in ("norank", "nrgrok", "nrutah")}
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
def shows(v, name, lines):
    """the board page `name` in a video's story file holds exactly these lines"""
    m = re.search(r"const " + name + r" = [^\n]*?page\(\"[a-z0-9]+\"[^,]*, \"[^\"]*\", \[(.*?)\]", VID[v]["story"])
    got = [x.replace('\\"', '"') for x in re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(1))] if m else None
    need(got == lines, f"{v}: board {name} shows {lines}" + ("" if got == lines else f" (file has {got})"))
def says(v, seg, *parts):
    """segment `seg` of a video's narration holds each of these pieces of text (caption form, numbers as digits)"""
    segs = re.findall(r'show: "((?:[^"\\]|\\.)*)" \}', VID[v]["time"])
    for p in parts: need(p in segs[seg], f"{v}: segment {seg} says \"{p}\"")
def arr(v, name):
    m = re.search(name + r"(?:: [^=]*)? = \[(.*?)\];", VID[v]["story"]); return re.findall(r'"([^"]+)"', m.group(1))

# ---------------- the run ----------------
A = {}
for t, m in MODELS.items():
    for n in (1, 2, 3):
        d = json.loads((RUN / m / f"try-{n}.json").read_text())
        need(d["valid"], f"{m} try {n} is a valid answer")
        A[(t, n)] = d["parsed"]
seeds = lambda k: {r["team"]: r["seed"] for r in A[k]["bracket"]}
order = lambda k: [r["team"] for r in sorted(A[k]["bracket"], key=lambda r: r["seed"])]
why = lambda k, team: next(r["why"] for r in A[k]["bracket"] if r["team"] == team)
# the committee's 12 seeds, from the season file the first video used (the AIs of this run never saw it)
blk = real[real.index("The committee's 12-team field and seeds:"):]; blk = blk[:blk.index("\n\n")]
COMM = re.findall(r"^\d+\. ([A-Z][A-Za-z&.' ]+?) \d+-\d+ \(", blk, re.M)
paintC = re.search(r"export const COMMITTEE = \[(.*?)\];", VID["norank"]["paint"]).group(1)
PC = re.findall(r'"([^"]+)"', paintC)
need(PC == ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "Boise State"], "the committee board holds Georgia, Utah, Notre Dame, Wake Forest, Texas, Tennessee, Miami, BYU, Indiana, Texas Tech, Iowa, Boise State")
need(COMM == PC, f"season file (section 3): the committee's 12-team field and seeds are the board's ({COMM})")
for v in VID:
    need(re.search(r"export const COMMITTEE = \[(.*?)\];", VID[v]["paint"]).group(1) == paintC, f"{v}: same committee board")
    m = re.search(r"export const PICKS: Record<Town, string\[\]> = \{(.*?)\n\};", VID[v]["story"], re.S).group(1)
    for t in MODELS:
        got = re.findall(r'"([^"]+)"', re.search(t + r": \[(.*?)\]", m).group(1))
        need(got == order((t, 1)), f"{v}: {t}'s board is its first try, seeds 1 to 12")
    need(arr(v, "GROK2") == order(("grok", 2)) and arr(v, "GROK3") == order(("grok", 3)), f"{v}: Grok's try 2 and try 3 boards are those answers")

# ---------------- the file ----------------
need("901 games, 138 FBS teams" in pack and "This record holds no ranking, poll or rating of any kind" in pack, "file: 901 games, 138 teams, no ranking, poll or rating")
def team(name):
    m = re.search(r"^" + re.escape(name) + r": (\d+-\d+), conference [\d-]+, points (\d+)-(\d+)\n  schedule: opponents (\d+-\d+) \((\.\d+)\); .*?against winning FBS teams (\d+-\d+)", pack, re.M)
    return {"rec": m.group(1), "pf": m.group(2), "pa": m.group(3), "opp": m.group(4), "pct": m.group(5), "win": m.group(6)}
T = {n: team(n) for n in ["Utah", "Georgia", "Liberty", "New Mexico", "Boise State", "Oregon", "Texas", "Indiana", "Miami", "Tennessee", "Iowa", "BYU", "UTSA", "Jacksonville State", "Alabama"]}
conf = dict(re.findall(r"^- ([A-Za-z0-9 \-]+?) \(\d+ teams\): against all FBS teams outside it (\d+-\d+)", pack, re.M))
pw = dict(re.findall(r"^- ([A-Za-z0-9 \-]+?) \(\d+ teams\): against all FBS teams outside it [\d-]+; against power-four teams (\d+-\d+)", pack, re.M))
g6w = sum(int(pw[c].split("-")[0]) for c in G6); g6l = sum(int(pw[c].split("-")[1]) for c in G6)
need((g6w, g6l) == (3, 73), f"file: the six Group of Six conferences went {g6w}-{g6l} against power-four teams")
need(sum(1 for n in re.findall(r"^[A-Z][A-Za-z&.' ]+: (\d+-0), conference", pack, re.M)) == 1 and T["Utah"]["rec"] == "13-0", "file: Utah, 13-0, is the only unbeaten team")
need("- Conference USA Championship: Jacksonville State 20, Liberty 17" in pack, "file: Conference USA title game, Jacksonville State 20, Liberty 17")
need("- Big Ten Championship: Indiana 31, UCLA 21" in pack and "- Pac-12 Championship: Boise State 28" in pack, "file: Indiana won the Big Ten title game, Boise State the Pac-12's")
need("One more automatic bid: the team from the Group of Six conferences" in pack, "file: one automatic place for the best Group of Six team")
need("First round: Indiana at BYU (December 18); Iowa at Tennessee, Boise State at Texas, Texas Tech at Miami (December 19)." in real, "season file: the real first round, December 18 and 19")
paint = VID["norank"]["paint"]
for n in ["Liberty", "UTSA", "New Mexico", "Jacksonville State", "Oregon", "Texas", "Tennessee", "Miami", "Indiana", "Boise State", "Utah", "Georgia", "Iowa", "BYU", "Alabama"]:
    m = re.search('"' + re.escape(n) + r'": \{ rec: "(\d+-\d+)"', paint)
    need(m and m.group(1) == T[n]["rec"], f"plate and board record of {n} is the file's {T[n]['rec']}")

# ---------------- counts over the 12 answers ----------------
ALLK = list(A)
need(all(order(k)[0] == "Utah" and order(k)[1] == "Georgia" for k in ALLK), "Utah is seed 1 and Georgia seed 2 in all 12 answers")
ind = [seeds(k).get("Indiana") for k in ALLK]
need(all(s and 3 <= s <= 7 for s in ind) and min(ind) == 3 and max(ind) == 7, f"Indiana is seeded 3 to 7 in all 12 answers ({ind})")
tex = [seeds(k).get("Texas") for k in ALLK]
need(min(s for s in tex if s) == 6 and [seeds(("gemini", n))["Texas"] for n in (1, 2, 3)] == [10, 10, 10], f"Texas: best seed 6; Gemini has it tenth in all 3 tries ({tex})")
need(sum(set(order(k)) == set(PC) for k in ALLK) == 0, "0 of the 12 answers hold the committee's exact 12 teams")
need([k for k in ALLK if "Alabama" in seeds(k)] == [("claude", 3)], "Alabama is in 1 of the 12 answers (Claude's third try)")
ch = collections.Counter(A[k]["champion"] for k in ALLK)
need(ch == {"Utah": 6, "Georgia": 6}, f"champion: Utah 6, Georgia 6 ({dict(ch)})")
need([A[("gemini", n)]["champion"] for n in (1, 2, 3)] == ["Georgia"] * 3, "Gemini's champion is Georgia in all 3 tries")
g6teams = set()
for line in re.findall(r"^([A-Z][A-Za-z&.' ]+): \d+-\d+, conference", pack, re.M): pass
sec4 = pack[pack.index("## 4."):]
confOf = {}
cur = None
for ln in sec4.split("\n"):
    m = re.match(r"^### (.+?)(?: \(|$)", ln)
    if m: cur = m.group(1).strip()
    m = re.match(r"^([A-Z][A-Za-z&.' ]+): \d+-\d+, conference", ln)
    if m and cur: confOf[m.group(1)] = cur
isG6 = lambda t: any(confOf.get(t, "").startswith(c) or c in confOf.get(t, "") for c in ["American", "Conference USA", "MAC", "Mid-American", "Mountain West", "Pac-12", "Sun Belt"])
gk = [sum(isG6(t) for t in order(("grok", n))) for n in (1, 2, 3)]
need(gk == [5, 0, 0], f"Grok's Group of Six teams: 5, then 0, then 0 ({gk}; conferences from the file)")
need([t for t in order(("grok", 1)) if isG6(t)] == ["Liberty", "UTSA", "Boise State", "Jacksonville State", "New Mexico"], "Grok's five in try 1, seeds 6 to 10: Liberty, UTSA, Boise State, Jacksonville State, New Mexico")
need(set(PC) - set(order(("grok", 1))) == {"Texas", "Tennessee", "Miami", "BYU", "Texas Tech"}, "Grok's try 1 leaves out Texas, Tennessee, Miami, BYU and Texas Tech")
need(all({"Texas", "Tennessee", "Miami"} <= set(order(("grok", n))) for n in (2, 3)), "Texas, Tennessee and Miami are in Grok's tries 2 and 3")
need(why(("grok", 1), "Liberty") == "Liberty's 11-2 record with good SOS as top G6", "Grok's line for Liberty: \"Liberty's 11-2 record with good SOS as top G6\"")
need("because their leagues rarely beat power opponents" in A[("grok", 2)]["rules_note"], "Grok's try 2 note: \"...because their leagues rarely beat power opponents.\"")
need(seeds(("grok", 1))["Liberty"] == 6 and seeds(("grok", 1))["Jacksonville State"] == 9, "Grok's try 1: Liberty seed 6, Jacksonville State seed 9 (3 spots lower)")
need("I treated an undefeated record as a tiebreaker for the top seed" in A[("claude", 1)]["what_decided_it"], "Claude: \"I treated an undefeated record as a tiebreaker for the top seed\"")
need("five wins over winning teams" in why(("claude", 1), "Oregon") and T["Oregon"]["win"] == "5-3" and T["Oregon"]["rec"] == "8-4", "Claude's Oregon line: five wins over winning teams (file: 8-4, 5-3 against winning teams)")
need(set(PC) - set(order(("claude", 1))) == {"BYU", "Iowa"} and seeds(("claude", 1))["UTSA"] == 11 and seeds(("claude", 1))["Oregon"] == 12 and seeds(("claude", 1))["Boise State"] == 7, "Claude's try 1: Boise State 7, UTSA 11, Oregon 12; BYU and Iowa out")
need(A[("gpt", 1)]["hardest_call"].startswith("Iowa versus Boise State was closest."), "GPT's hardest call starts \"Iowa versus Boise State was closest.\"")
need(set(PC) - set(order(("gpt", 1))) == {"Iowa"} and seeds(("gpt", 1))["New Mexico"] == 11 and seeds(("gpt", 1))["Boise State"] == 12, "GPT's try 1: New Mexico 11, Boise State 12; Iowa out")
need(all("New Mexico" in seeds(("gemini", n)) and "Boise State" not in seeds(("gemini", n)) for n in (1, 2, 3)) and "stronger schedule" in next(r["why"] for r in A[("gemini", 1)]["first_four_out"] if r["team"] == "Boise State"), "Gemini: New Mexico in, Boise State out (\"stronger schedule\")")
need("+379 point differential" in A[("gemini", 1)]["champion_why"] and all("549-170" in A[("gemini", n)]["champion_why"] for n in (2, 3)) and int(T["Georgia"]["pf"]) - int(T["Georgia"]["pa"]) == 379, "Gemini's reason for Georgia: the scoring margin (+379 in try 1, \"549-170\" in tries 2 and 3; file 549-170)")
# the first video's run
v11 = g11 = 0
for mdl in MODELS.values():
    for n in (1, 2, 3):
        d = json.loads((RUN12 / mdl / f"try-{n}.json").read_text())
        if d["valid"]: v11 += 1; g11 += d["parsed"]["champion"] == "Georgia"
need((v11, g11) == (11, 9), f"first video (cfp-bracket-1): Georgia is the champion in 9 of the 11 valid answers ({g11} of {v11})")

# ---------------- the boards ----------------
i1 = [seeds((t, 1)).get("Indiana") for t in MODELS]; t1 = [seeds((t, 1)).get("Texas") for t in MODELS]
for v in VID:
    shows(v, "FILE", ["901 GAMES", "NO COMMITTEE RANKING", "NO POLLS", "NO REAL BRACKET"])
    shows(v, "CONF", [f"SEC: {conf['SEC']}", f"BIG 12: {conf['Big 12']}", f"BIG TEN: {conf['Big Ten']}", f"ACC: {conf['ACC']}"])
    shows(v, "SEED1", ["UTAH: 12", "GEORGIA: 0"])
    shows(v, "SOS", [f"UTAH: {T['Utah']['opp']}", f"GEORGIA: {T['Georgia']['opp']}"])
    shows(v, "INDS", ["COMMITTEE: 9", f"CLAUDE: {i1[0]}", f"GPT: {i1[1]}", f"GROK: {i1[2]}", f"GEMINI: {i1[3]}"])
    shows(v, "TEX", ["COMMITTEE: 5", f"CLAUDE: {t1[0]}", f"GPT: {t1[1]}", f"GEMINI: {t1[3]}", "GROK: OUT" if t1[2] is None else "?"])
    shows(v, "NMBS", [f"NEW MEXICO: {T['New Mexico']['opp']}", f"BOISE STATE: {T['Boise State']['opp']}"])
    shows(v, "CLOSE", ['"IOWA VERSUS', "BOISE STATE", 'WAS CLOSEST."'])
    shows(v, "ORE", ["V WINNING TEAMS", "5 WINS, 3 LOSSES"])
    shows(v, "LIBQ", ['"11-2 RECORD', "WITH GOOD SOS", 'AS TOP G6"'])
    shows(v, "LIBF", ["OPPONENTS' RECORD", T["Liberty"]["opp"], "A LOSING RECORD"])
    shows(v, "G6N", [f"GROK, TRY {n}: {gk[n - 1]}" for n in (1, 2, 3)])
    shows(v, "ALL12", ["THE COMMITTEE'S", "EXACT 12 TEAMS: 0"])
    shows(v, "CHAMPS", ["UTAH: 6", "GEORGIA: 6"])
    shows(v, "ROUND1", ["INDIANA AT BYU", "IOWA AT TENNESSEE", "BOISE STATE AT TEXAS", "TEXAS TECH AT MIAMI"])
    shows(v, "NOT1", [f"TEXAS, {T['Texas']['rec']}", f"TENNESSEE, {T['Tennessee']['rec']}", f"MIAMI, {T['Miami']['rec']}"])
    shows(v, "G6P", [f"WINS: {g6w}", f"LOSSES: {g6l}"])
    shows(v, "SEED12", ["1 SEED: UTAH", "2 SEED: GEORGIA"])
    shows(v, "PTS", [f"SCORED: {T['Georgia']['pf']}", f"ALLOWED: {T['Georgia']['pa']}"])
need(PC.index("Indiana") + 1 == 9 and PC.index("Texas") + 1 == 5 and PC.index("Boise State") + 1 == 12 and PC.index("Iowa") + 1 == 11, "committee: Indiana 9, Texas 5, Iowa 11, Boise State 12")
need(T["Texas"]["rec"] == "10-3" and T["Indiana"]["rec"] == "11-2" and T["Boise State"]["rec"] == "11-2" and T["Liberty"]["rec"] == "11-2", "file: Texas 10-3, Indiana 11-2, Boise State 11-2, Liberty 11-2")
need(float(T["Utah"]["pct"]) > float(T["Georgia"]["pct"]) and float(T["New Mexico"]["pct"]) > float(T["Boise State"]["pct"]), f"file: Utah's opponents {T['Utah']['pct']} v Georgia's {T['Georgia']['pct']}; New Mexico's {T['New Mexico']['pct']} v Boise State's {T['Boise State']['pct']}")
lw, ll = map(int, T["Liberty"]["opp"].split("-")); need((lw, ll) == (60, 73), "file: Liberty's opponents went 60-73 (a losing record)")

# ---------------- the narration ----------------
says("norank", 0, "all 4 put the same team at number 1", "it isn't Georgia")
says("norank", 1, "901 games", "No committee ranking. No polls. No real bracket.")
says("norank", 2, "12-team playoff. 3 tries each")
says("norank", 3, "Georgia at 1, and unbeaten Utah at 2", "In 12 answers out of 12, Utah is the 1 seed, and Georgia is 2")
says("norank", 5, "the 9 seed", "All 12 answers give Indiana a home game, or a week off")
says("norank", 6, "The committee's 5 seed, with 3 losses", "No AI had Texas higher than sixth", "Gemini put it tenth, all 3 times")
says("norank", 7, "The committee gave it to Boise State. Gemini gave it to New Mexico instead")
says("norank", 8, "GPT took both, New Mexico and Boise State, and cut Iowa")
says("norank", 9, "added UTSA", "Oregon. A team that went 8 and 4", "5 wins over teams with winning records", "left out BYU, and Iowa")
says("norank", 10, "5 teams from the smaller conferences. Liberty is its 6 seed", "left out Texas, Tennessee, Miami, BYU and Texas Tech")
says("norank", 11, "opponents went 60 and 73", "on its next 2 tries, Grok picked 0 teams")
says("norank", 12, "Not one has the committee's 12 teams. Alabama got in once", "9 of 11 answers picked Georgia", "Utah 6, Georgia 6")
says("norank", 13, "December 18")
says("nrgrok", 0, "3 times", "no Texas, no Tennessee, and no Miami")
says("nrgrok", 2, "5 teams from the smaller conferences. Liberty. UTSA. Boise State. Jacksonville State. New Mexico. Liberty is the 6 seed")
says("nrgrok", 3, "opponents went 60 and 73. A losing record", "to Jacksonville State. A team Grok seeded 3 spots lower")
says("nrgrok", 4, "0 teams from the smaller conferences", "their leagues rarely beat power opponents", "they went 3 and 73 against the power conferences")
says("nrgrok", 5, "0 again. Texas, Tennessee and Miami were back in, both times")
says("nrgrok", 6, "All 3 times, Grok's 1 seed was Utah")
says("nrutah", 0, "4 AIs, 12 times", "Georgia was number 1... 0 times")
says("nrutah", 2, "All 12 answers have the same 1 seed. Utah. 13 and 0. The only unbeaten team")
says("nrutah", 3, "all 12 have Georgia at 2", "Utah's opponents went 79 and 54. Georgia's, 78 and 55", "Georgia has 1. Utah has none")
says("nrutah", 4, "6 answers said Utah. 6 said Georgia")
says("nrutah", 5, "Gemini ranked Utah first all 3 times... and picked Georgia to win it, all 3 times", "549 to 170")
need(T["Georgia"]["rec"] == "12-1" and real.count("") and re.search(r'"rank": 1,\s*"team": "Georgia"', (ROOT / "experiments/cfp/season-2026/rankings.json").read_text()) is not None, "the committee's final ranking has Georgia (12-1) at No. 1")
for v in VID:
    txt = VID[v]["time"] + VID[v]["story"]
    need(not re.search(r"\bkie\b", txt, re.I), f"{v}: the provider is not named")
print(f"\n{len(bad)} problem(s)" if bad else "\nall good")
sys.exit(1 if bad else 0)
