"""Re-checks every count, name and number the two Heisman Shorts (src/videos/heissmith, src/videos/heisstock) say or
show against run heisman-1's saved answers (experiments/runs/heisman-1; validity from recheck.json) and the season
files (experiments/cfp/heisman-2026).
usage: python3 experiments/cfp/check_shorts_heisman.py     (prints each check; exits 1 if one fails)"""
import csv, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/heisman-1"
SEASON = ROOT / "experiments/cfp/heisman-2026"
MODELS = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
n_ok = n_bad = 0
def check(name, got, want):
    global n_ok, n_bad
    ok = got == want
    n_ok += ok; n_bad += not ok
    print(("ok   " if ok else "FAIL ") + name + ("" if ok else f": got {got!r}, want {want!r}"))

valid = {(t["model"], t["question"], t["try"]): t["valid_now"] for t in json.loads((RUN / "recheck.json").read_text())["tries"]}
ans = {(m, q, n): json.loads((RUN / mid / f"{q}-try-{n}.json").read_text())["parsed"] for m, mid in MODELS.items() for q in ("open", "finalists") for n in (1, 2, 3)}
top4 = lambda m, n: [x["player"] for x in sorted(ans[(m, "open", n)]["top_four"], key=lambda x: x["rank"])]
rank4 = lambda m, n: [x["player"] for x in sorted(ans[(m, "finalists", n)]["ranking"], key=lambda x: x["rank"])]
last = lambda full: full.split()[-1]
players = {r["player"]: r for r in csv.DictReader((SEASON / "players.csv").open())}
games = list(csv.DictReader((SEASON / "gamelogs.csv").open()))
def table(story, name):
    body = re.search(r"export const " + name + r": Record<Town, string\[\]> = \{(.*?)\n\};", story, re.S).group(1)
    return {m: re.findall(r'"([^"]+)"', lst) for m, lst in re.findall(r"(\w+): \[(.*?)\]", body)}
def lines(story, const):
    """the text lines of a page(...) board in story.ts"""
    return re.findall(r'"((?:[^"\\]|\\.)*)"', re.search(r"const " + const + r" = .*?page\(\"\w+\", \"[^\"]+\", \[(.*?)\], hi", story).group(1))
SM, SK = "Jeremiah Smith", "Gunner Stockton"
all12 = [(m, n) for m in MODELS for n in (1, 2, 3)]

# ===== HeisSmith: "the favorite finished last" (question 2) =====
st = (ROOT / "src/videos/heissmith/story.ts").read_text()
FIN = table(st, "FIN")
print("HeisSmith")
check("all 12 answers to question 2 are valid", all(valid[(MODELS[m], "finalists", n)] for m, n in all12), True)
for m in MODELS: check(f"{m}: ranking on the board is its first answer", FIN[m], [last(p) for p in rank4(m, 1)])
check("first answers: Smith last for Claude, Grok and Gemini (3 of the 4)", sorted(m for m in MODELS if rank4(m, 1)[3] == SM), ["claude", "gemini", "grok"])
s = players[SM]
check("Smith: 94 catches, 1,572 yards, 20 touchdowns; Ohio State 8-4", (s["rec"], s["rec_yds"], s["rec_td"], s["team"], s["team_wins"], s["team_losses"]), ("94", "1572", "20", "Ohio State", "8", "4"))
why = {m: [x["why"] for x in ans[(m, "finalists", 1)]["ranking"] if x["player"] == SM][0] for m in MODELS}
check("WHY SMITH IS LAST page: the words quoted are in each AI's own reason", ("8-4 team" in why["claude"], "8-4 record" in why["grok"], "8-4 record" in why["gemini"]), (True, True, True))
check("WHY SMITH IS LAST page: its three lines", lines(st, "WHY3"), ['CLAUDE: \\"8-4 TEAM\\"', 'GROK: \\"8-4 RECORD\\"', 'GEMINI: \\"8-4 RECORD\\"'])
check("GPT's first answer: Smith third", rank4("gpt", 1)[2], SM)
check("GPT's reason names 217 yards and 4 touchdowns against Illinois", "217 yards and 4 touchdowns against Illinois" in why["gpt"], True)
g = [r for r in games if r["player"] == SM and r["opponent"] == "Illinois"]
check("Smith against Illinois: one game, 12 catches, 217 yards, 4 touchdowns", [(r["rec"], r["rec_yds"], r["rec_td"]) for r in g], [("12", "217", "4")])
check("SMITH VS ILLINOIS page", lines(st, "ILL"), ["12 CATCHES", "217 YARDS", "4 TOUCHDOWNS"])
wins = [ans[(m, "finalists", n)]["winner"] for m, n in all12]
check("12 answers: Smith won 0, Dampier 10", (len(wins), wins.count(SM), wins.count("Devon Dampier")), (12, 0, 10))
check("Smith last in 11, third in 1", (sum(rank4(m, n)[3] == SM for m, n in all12), sum(rank4(m, n)[2] == SM for m, n in all12)), (11, 1))
check("12 ANSWERS page", lines(st, "S12"), ["SMITH WON: 0", "SMITH LAST: 11", "SMITH THIRD: 1"])
d = players["Devon Dampier"]
check("Dampier: Utah QB, 33 touchdown passes + 12 rushing = 45, Utah 13-0", (d["team"], d["position"], d["pass_td"], d["rush_td"], int(d["pass_td"]) + int(d["rush_td"]), d["team_wins"], d["team_losses"]), ("Utah", "QB", "33", "12", 45, "13", "0"))
check("DEVON DAMPIER page", lines(st, "DAMP"), ["33 TD PASSES", "12 RUSHING TDS", "UTAH WENT 13-0"])

# ===== HeisStock: "the player three AIs picked is not a finalist" (question 1) =====
st = (ROOT / "src/videos/heisstock/story.ts").read_text()
OPEN = table(st, "OPEN")
FINALISTS = re.findall(r'"([^"]+)"', re.search(r"export const FINALISTS = \[(.*?)\];", (ROOT / "src/videos/heisstock/spaint.ts").read_text()).group(1))
print("HeisStock")
for m in MODELS:
    check(f"{m}: first blind answer is valid", valid[(MODELS[m], "open", 1)], True)
    check(f"{m}: blind top four on the board is its first answer", OPEN[m], [last(p) for p in top4(m, 1)])
check("first blind answers with Stockton: Claude, Gemini, Grok (3 of the 4)", sorted(m for m in MODELS if SK in top4(m, 1)), ["claude", "gemini", "grok"])
check("Stockton is not one of the four real finalists", ("Stockton" in FINALISTS, sorted(FINALISTS)), (False, ["Dampier", "Lopez", "Mensah", "Smith"]))
check("players in the file", len(players), 262)
k = players[SK]
rated = sorted(((float(p["passer_rating"]), n) for n, p in players.items() if p["passer_rating"]), reverse=True)
check("Stockton: Georgia QB, 27 touchdown passes, 4 interceptions, Georgia 12-1", (k["team"], k["position"], k["pass_td"], k["pass_int"], k["team_wins"], k["team_losses"]), ("Georgia", "QB", "27", "4", "12", "1"))
check("best passer rating in the file: Stockton, 183.3, of 46 quarterbacks with one", (rated[0], len(rated), rated[0][0] > rated[1][0], {players[n]["position"] for _, n in rated}), ((183.3, SK), 46, True, {"QB"}))
check("GUNNER STOCKTON page", lines(st, "STOCK"), ["PASSER RATING 183.3", "BEST OF 46 QBS", "27 TD PASSES", "4 INTERCEPTIONS"])
check("Claude third, Gemini and Grok fourth, GPT without him", {m: (top4(m, 1).index(SK) + 1 if SK in top4(m, 1) else 0) for m in MODELS}, {"claude": 3, "gpt": 0, "grok": 4, "gemini": 4})
ok_open = [(m, n) for m, n in all12 if valid[(MODELS[m], "open", n)]]
check("10 ballots counted, 2 thrown out", (len(ok_open), 12 - len(ok_open)), (10, 2))
check("Stockton on 7 of the 10, Smith on 3", (sum(SK in top4(m, n) for m, n in ok_open), sum(SM in top4(m, n) for m, n in ok_open)), (7, 3))
check("10 BALLOTS COUNTED page", lines(st, "COUNT"), ["STOCKTON: 7", "SMITH: 3", "2 THROWN OUT"])
print(f"\n{n_ok} checks passed, {n_bad} failed")
sys.exit(1 if n_bad else 0)
