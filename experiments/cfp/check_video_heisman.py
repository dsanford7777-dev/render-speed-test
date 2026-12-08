"""Re-checks every count, name and number the Heisman episode (src/videos/heisman) says or shows against run heisman-1's
saved answers (experiments/runs/heisman-1; validity from recheck.json) and the season files (experiments/cfp/heisman-2026).
usage: python3 experiments/cfp/check_video_heisman.py     (prints each check; exits 1 if one fails)"""
import csv, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/heisman-1"
SEASON = ROOT / "experiments/cfp/heisman-2026"
VID = ROOT / "src/videos/heisman"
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
REAL = [f["player"] for f in json.loads((SEASON / "finalists.json").read_text())["finalists"]] if isinstance(json.loads((SEASON / "finalists.json").read_text()), dict) else []
story = (VID / "story.ts").read_text()
spaint = (VID / "spaint.ts").read_text()
def table(name):
    body = re.search(r"export const " + name + r": Record<Town, string\[\]> = \{(.*?)\n\};", story, re.S).group(1)
    return {m: re.findall(r'"([^"]+)"', lst) for m, lst in re.findall(r"(\w+): \[(.*?)\]", body)}
OPEN, FIN = table("OPEN"), table("FIN")
FINALISTS = re.findall(r'"([^"]+)"', re.search(r"export const FINALISTS = \[(.*?)\];", spaint).group(1))

# --- what the boards show: each AI's first answer ---
for m in MODELS:
    check(f"{m}: first blind answer is valid", valid[(MODELS[m], "open", 1)], True)
    check(f"{m}: blind top four on the board", OPEN[m], [last(p) for p in top4(m, 1)])
    check(f"{m}: first answer to question 2 is valid", valid[(MODELS[m], "finalists", 1)], True)
    check(f"{m}: ranking of the finalists on the board", FIN[m], [last(p) for p in rank4(m, 1)])
    check(f"{m}: its winner is its number 1", ans[(m, "finalists", 1)]["winner"], rank4(m, 1)[0])
if REAL: check("the four real finalists", sorted(last(p) for p in REAL), sorted(FINALISTS))
check("the four real finalists (the names)", sorted(FINALISTS), ["Dampier", "Lopez", "Mensah", "Smith"])
# the plates and boards: position, team and record of the seven players named
for key, full, pos, team in re.findall(r'"(\w+)": \{ full: "([^"]+)", pos: "(\w+)", team: "([^"]+)" \}', spaint):
    r = players[full]; rec = re.search('"' + re.escape(team) + r'": \{ rec: "([\d-]+)"', spaint).group(1)
    check(f"{full}: position, team, record", (pos, team, rec), (r["position"], r["team"], r["team_wins"] + "-" + r["team_losses"]))

# --- the hook ---
check("no answer of the 24 has Smith first", any(top4(m, n)[0] == "Jeremiah Smith" or rank4(m, n)[0] == "Jeremiah Smith" for m in MODELS for n in (1, 2, 3)), False)
check("players in the file", len(players), 262)
# --- question 1, first answers ---
check("GPT is the only first ballot with Smith", [m for m in MODELS if "Jeremiah Smith" in top4(m, 1)], ["gpt"])
check("GPT: Dampier, Mensah, Smith, Sheppard", top4("gpt", 1), ["Devon Dampier", "Darian Mensah", "Jeremiah Smith", "Nate Sheppard"])
check("Sheppard: 25 touchdowns, RB, Duke", (players["Nate Sheppard"]["total_td"], players["Nate Sheppard"]["position"], players["Nate Sheppard"]["team"]), ("25", "RB", "Duke"))
check("Claude: Dampier first, Mensah second, Stockton third", top4("claude", 1)[:3], ["Devon Dampier", "Darian Mensah", "Gunner Stockton"])
cw = ans[("claude", "open", 1)]["top_four"][0]["why"]
check("Claude's reason names 45 total TDs and 13-0", ("Forty-five total TDs" in cw, "13-0" in cw), (True, True))
d, mn = players["Devon Dampier"], players["Darian Mensah"]
check("Dampier: 33 passing + 12 rushing touchdowns = 45; Utah 13-0", (int(d["pass_td"]) + int(d["rush_td"]), d["team_wins"], d["team_losses"]), (45, "13", "0"))
check("Gemini: Mensah first, Stockton on the ballot", (top4("gemini", 1)[0], "Gunner Stockton" in top4("gemini", 1)), ("Darian Mensah", True))
gw = ans[("gemini", "open", 1)]["winner_case"]
check("Gemini's reason names 12 turnovers against Mensah's", "12 turnovers (nine interceptions, three lost fumbles)" in gw, True)
check("turnovers: Dampier 9 + 3 = 12, Mensah 4 + 0 = 4", (int(d["pass_int"]), int(d["rush_fum_lost"]), int(mn["pass_int"]), int(mn["rush_fum_lost"])), (9, 3, 4, 0))
check("Grok: Mensah, Fifita, Dampier, Stockton", top4("grok", 1), ["Darian Mensah", "Noah Fifita", "Devon Dampier", "Gunner Stockton"])
check("Grok's four are all quarterbacks", [players[p]["position"] for p in top4("grok", 1)], ["QB"] * 4)
check("Fifita plays for Arizona", players["Noah Fifita"]["team"], "Arizona")
check("Stockton: Georgia, QB, not a finalist", (players["Gunner Stockton"]["team"], players["Gunner Stockton"]["position"], "Stockton" in FINALISTS), ("Georgia", "QB", False))
# --- every blind answer ---
ok_open = [(m, n) for m in MODELS for n in (1, 2, 3) if valid[(MODELS[m], "open", n)]]
bad_open = [(m, n) for m in MODELS for n in (1, 2, 3) if not valid[(MODELS[m], "open", n)]]
check("valid blind ballots", len(ok_open), 10)
check("thrown out: Grok's tries 2 and 3", bad_open, [("grok", 2), ("grok", 3)])
for m, n in bad_open:
    a = ans[(m, "open", n)]; check(f"grok try {n}: a top-four player is named again as next out", bool(set(top4(m, n)) & {x["player"] for x in a["next_two_out"]}), True)
check("Stockton on 7 of the 10", sum("Gunner Stockton" in top4(m, n) for m, n in ok_open), 7)
smith_on = [(m, n) for m, n in ok_open if "Jeremiah Smith" in top4(m, n)]
check("Smith on 3 of the 10, all GPT's", smith_on, [("gpt", 1), ("gpt", 2), ("gpt", 3)])
check("valid blind ballots per AI (the SMITH IN THE TOP 4 page)", {m: sum(1 for x, _ in ok_open if x == m) for m in MODELS}, {"claude": 3, "gpt": 3, "grok": 1, "gemini": 3})
# --- question 2, first answers ---
check("all 12 answers to question 2 are valid", all(valid[(MODELS[m], "finalists", n)] for m in MODELS for n in (1, 2, 3)), True)
check("first answers: Dampier's three", sorted(m for m in MODELS if rank4(m, 1)[0] == "Devon Dampier"), ["gemini", "gpt", "grok"])
for m in ("gpt", "grok", "gemini"):
    bg = ans[(m, "finalists", 1)]["best_game"]; check(f"{m}: best game is Dec 4 against Texas Tech", ("Texas Tech" in bg, "401" in bg), (True, True))
g = [r for r in games if r["player"] == "Devon Dampier" and r["date"] == "2026-12-04"][0]
check("Dec 4: Big 12 title game, Utah 34, Texas Tech 33, 401 yards, 4 touchdown passes", ("Big 12 Championship" in g["title_game"], g["opponent"], g["team_points"], g["opponent_points"], g["pass_yds"], g["pass_td"]), (True, "Texas Tech", "34", "33", "401", "4"))
check("Claude's first answer: Mensah", ans[("claude", "finalists", 1)]["winner"], "Darian Mensah")
cc = ans[("claude", "finalists", 1)]["winner_case"]
check("Claude's case names 36 TDs and 4 INTs", "36 TDs, 4 INTs" in cc, True)
check("Mensah: 36 touchdown passes, 4 interceptions", (mn["pass_td"], mn["pass_int"]), ("36", "4"))
check("Claude's answers 2 and 3: Dampier", [ans[("claude", "finalists", n)]["winner"] for n in (2, 3)], ["Devon Dampier"] * 2)
# --- blind against shown the games (first answers) ---
check("blind first place: Gemini and Grok Mensah, Claude and GPT Dampier", {m: last(top4(m, 1)[0]) for m in MODELS}, {"claude": "Dampier", "gpt": "Dampier", "grok": "Mensah", "gemini": "Mensah"})
check("question 2 first place: Gemini, Grok, GPT Dampier; Claude Mensah", {m: last(rank4(m, 1)[0]) for m in MODELS}, {"claude": "Mensah", "gpt": "Dampier", "grok": "Dampier", "gemini": "Dampier"})
# --- Smith ---
s = players["Jeremiah Smith"]
check("Smith: 94 catches, 1,572 yards, 20 touchdowns, Ohio State 8-4", (s["rec"], s["rec_yds"], s["rec_td"], s["team"], s["team_wins"], s["team_losses"]), ("94", "1572", "20", "Ohio State", "8", "4"))
check("first answers: Smith last for Claude, Grok and Gemini", sorted(m for m in MODELS if rank4(m, 1)[3] == "Jeremiah Smith"), ["claude", "gemini", "grok"])
for m in ("claude", "grok", "gemini"):
    why = [x["why"] for x in ans[(m, "finalists", 1)]["ranking"] if x["player"] == "Jeremiah Smith"][0]; check(f"{m}: its reason for Smith names the 8-4 record", "8-4" in why, True)
check("GPT's first answer: Smith third", rank4("gpt", 1)[2], "Jeremiah Smith")
# --- all 12 answers to question 2 ---
wins = [ans[(m, "finalists", n)]["winner"] for m in MODELS for n in (1, 2, 3)]
check("Dampier won 10, Mensah 2, Smith 0", (wins.count("Devon Dampier"), wins.count("Darian Mensah"), wins.count("Jeremiah Smith")), (10, 2, 0))
check("Smith last in 11 of the 12", sum(rank4(m, n)[3] == "Jeremiah Smith" for m in MODELS for n in (1, 2, 3)), 11)
print(f"\n{n_ok} checks passed, {n_bad} failed")
sys.exit(1 if n_bad else 0)
