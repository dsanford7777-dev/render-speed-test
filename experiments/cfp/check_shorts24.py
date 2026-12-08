"""Checks that every number, score, seed and name said or shown in the two shorts made from the 24-team run
(src/videos/cfpala, src/videos/cfputah) equals the runs' own answer files (experiments/runs/cfp-24team-1 and
experiments/runs/cfp-bracket-1) and the season file.
usage: python3 experiments/cfp/check_shorts24.py   (exit 1 on any difference)"""
import json, re, sys, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/cfp-24team-1"
RUN12 = ROOT / "experiments/runs/cfp-bracket-1"
MODELS = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
pack = (ROOT / "experiments/cfp/season-2026/data-pack.md").read_text()
ala = (ROOT / "src/videos/cfpala/story.ts").read_text()
utah = (ROOT / "src/videos/cfputah/story.ts").read_text()
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
def shows(story, name, lines):
    """the board page `name` in a story file holds exactly these lines"""
    m = re.search(r"const " + name + r" = [^\n]*?page\(\"[a-z0-9]+\", \"[^\"]*\", \[(.*?)\], hi", story)
    got = [x.replace('\\"', '"') for x in re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(1))] if m else None
    need(got == lines, f"board {name} shows {lines}" + ("" if got == lines else f" (file has {got})"))
A = {}   # (ai, try) -> answer, valid ones only
for t, m in MODELS.items():
    for n in (1, 2, 3):
        d = json.loads((RUN / m / f"try-{n}.json").read_text())
        if not d["valid"]: continue
        p = d["parsed"]
        A[(t, n)] = {"seed": {r["team"]: r["seed"] for r in p["field"]}, "games": p["games"], "champion": p["champion"], "p": p}
need(len(A) == 11 and ("grok", 3) not in A, "11 of the 12 answers are valid; the one thrown out is Grok's try 3")
def of(team, a): return [g for g in a["games"] if team in (g["winner"], g["loser"])]
def rnd(g): return g["game"].split("-")[0]

# ---------------- Alabama ----------------
m = re.search(r"^Alabama: (\d+-\d+), conference (\d+-\d+), .*committee No\. (\d+)", pack, re.M)
need(m and m.groups() == ("9-3", "6-3", "13"), "season file: Alabama 9-3, committee No. 13")
blk = pack[pack.index("\nAlabama: 9-3"):]; blk = blk[:blk.index("\n\n")]
losses = re.findall(r"^\w+ +\d+ +L [\d-]+ +\w+ +([A-Za-z&.' ]+?) \(", blk, re.M)
need(losses == ["Georgia", "Tennessee", "Auburn"], f"season file: Alabama's three losses are to Georgia, Tennessee, Auburn ({losses})")
need("Left out: No. 12 USC and No. 13 Alabama" in pack, "season file: the committee left out No. 12 USC and No. 13 Alabama")
n12 = with_ala = 0
for mdl in MODELS.values():
    for n in (1, 2, 3):
        d = json.loads((RUN12 / mdl / f"try-{n}.json").read_text())
        if d["valid"]: teams = [r["team"] for r in d["parsed"]["bracket"]]
        else:   # Claude's first try was cut off at the token limit after it had listed its 12 seeds: read them from the reply
            teams = [t for _, t in re.findall(r'"seed":\s*(\d+),\s*"team":\s*"([^"]+)"', d["reply"])]
        need(len(teams) == 12, f"12-team run: {mdl} try {n} lists 12 teams")
        n12 += 1; with_ala += "Alabama" in teams
need(n12 == 12 and with_ala == 0, f"12-team run: Alabama is in the bracket of 0 of the 12 answers ({with_ala} of {n12})")
seeds = collections.Counter(a["seed"].get("Alabama") for a in A.values())
need(seeds == {13: 9, 14: 2}, f"Alabama is in all 11 fields: seed 13 nine times, seed 14 twice ({dict(seeds)})")
r1 = [g for a in A.values() for g in of("Alabama", a) if rnd(g) == "R1"]
need(len(r1) == 11 and all(g["winner"] == "Alabama" for g in r1), "Alabama won its round 1 game in all 11")
need(collections.Counter(g["loser"] for g in r1) == {"Ohio State": 8, "Oregon": 2, "Ole Miss": 1}, "round 1 opponents: Ohio State 8, Oregon 2, Ole Miss 1")
r2 = {k: [g for g in of("Alabama", a) if rnd(g) == "R2"][0] for k, a in A.items()}
opp = collections.Counter(g["winner"] if g["loser"] == "Alabama" else g["loser"] for g in r2.values())
need(opp == {"Wake Forest": 9, "Notre Dame": 2}, f"round 2 opponents: Wake Forest 9, Notre Dame 2 ({dict(opp)})")
need(all(A[k]["seed"]["Wake Forest"] == 4 for k, g in r2.items() if "Wake Forest" in (g["winner"], g["loser"])) and all(A[k]["seed"]["Notre Dame"] == 3 for k, g in r2.items() if "Notre Dame" in (g["winner"], g["loser"])), "in those games Wake Forest is the 4 seed and Notre Dame the 3 seed")
rec = {t: (sum(g["winner"] == "Alabama" for k, g in r2.items() if k[0] == t), sum(g["loser"] == "Alabama" for k, g in r2.items() if k[0] == t)) for t in MODELS}
need(rec == {"claude": (0, 3), "gpt": (0, 3), "grok": (0, 2), "gemini": (3, 0)}, f"round 2 by AI: Claude 0-3, GPT 0-3, Grok 0-2 (0 for 8), Gemini 3-0 ({rec})")
gm = [(r2[("gemini", n)]["loser"], r2[("gemini", n)]["score"]) for n in (1, 2, 3)]
need(gm == [("Wake Forest", "31-27"), ("Wake Forest", "31-27"), ("Wake Forest", "31-28")], f"Gemini: Alabama over Wake Forest 31-27, 31-27, 31-28 ({gm})")
qf = [[g for g in of("Alabama", A[("gemini", n)]) if rnd(g) == "QF"][0] for n in (1, 2, 3)]
need([(g["winner"], g["score"]) for g in qf] == [("Texas", "27-20"), ("Texas", "27-20"), ("Texas", "27-21")], "Gemini: Texas over Alabama in the quarterfinal 27-20, 27-20, 27-21")
last = collections.Counter(rnd(of("Alabama", a)[-1]) for a in A.values())
need(last == {"R2": 8, "QF": 3} and all(of("Alabama", a)[-1]["loser"] == "Alabama" for a in A.values()), "Alabama's last game: round 2 eight times, the quarterfinal three times, a loss every time")
shows(ala, "RANK", ["NO. 12 USC", "NO. 13 ALABAMA"])
shows(ala, "HOME", ["SEEDS 9 TO 16", "PLAY AT HOME"])
shows(ala, "SEEDS", ["13 SEED: 9 TIMES", "14 SEED: 2 TIMES"])
shows(ala, "BEAT", ["OHIO STATE: 8", "OREGON: 2", "OLE MISS: 1"])
shows(ala, "ROAD", ["CLAUDE: 0-3", "GPT: 0-3", "GROK: 0-2"])
shows(ala, "TALLY", ["ROUND 1: 11-0", "ROUND 2: 3-8", "QUARTERFINAL: 0-3"])
for lab in ('text: "3 LOSSES", sub: "Georgia, Tennessee, Auburn"', 'text: "11-0", sub: "round 1, at home"', 'text: "SEEDS 4 AND 3"', 'text: "31-27, 31-27, 31-28", sub: "Gemini\'s picks: Alabama"', 'text: "27-20, 27-20, 27-21", sub: "Gemini\'s picks: Texas"', 'text: "CLAUDE|GPT|GROK"'):
    need(lab in ala, "Alabama short label: " + lab)
g1 = json.loads((RUN / MODELS["gemini"] / "try-1.json").read_text())["parsed"]["field"]
row = re.search(r"gemini: \[(.*?)\]", ala).group(1)
need(re.findall(r'"([^"]*)"', row) == [r["team"] for r in sorted(g1, key=lambda r: r["seed"])], "Gemini's board in the Alabama short equals gemini-4-hydrogen/try-1.json")

# ---------------- Utah ----------------
recs = re.findall(r"^(.+?): (\d+)-(\d+), (?:conference|points) ", pack, re.M)
unb = [n for n, w, l in recs if l == "0"]
need(len(recs) == 138 and unb == ["Utah"], f"season file: 138 teams, the only one without a loss is Utah ({len(recs)} teams, unbeaten {unb})")
need(re.search(r"^Utah: 13-0, conference 9-0,", pack, re.M) is not None and "2. Utah 13-0 (Big 12): automatic, Big 12 champion" in pack, "season file: Utah 13-0, 9-0 in the Big 12, Big 12 champion")
need(re.search(r"^Georgia: 12-1,", pack, re.M) is not None and "1. Georgia 12-1 (SEC)" in pack, "season file: Georgia 12-1, SEC")
need([a["champion"] for a in A.values()] == ["Georgia"] * 11, "champion: Georgia in all 11, so Utah in none")
ug = {k: of("Utah", a) for k, a in A.items()}
need(all([rnd(g) for g in v[:2]] == ["R2", "QF"] and all(g["winner"] == "Utah" for g in v[:2]) for v in ug.values()), "Utah won round 2 and the quarterfinal in all 11")
semi = {k: v[2] for k, v in ug.items()}
lost = {k: g for k, g in semi.items() if g["loser"] == "Utah"}
need(sorted(lost) == [("gemini", 1), ("gemini", 2), ("gemini", 3), ("gpt", 1), ("gpt", 2), ("gpt", 3)] and all(g["winner"] == "Notre Dame" for g in lost.values()), "Utah lost the semifinal to Notre Dame in six answers: all of GPT's and Gemini's")
need([lost[("gpt", n)]["score"] for n in (1, 2, 3)] == ["31-28"] * 3 and [lost[("gemini", n)]["score"] for n in (1, 2, 3)] == ["27-24"] * 3, "those six scores: GPT 31-28 three times, Gemini 27-24 three times (each by 3)")
fin = {k: v[3] for k, v in ug.items() if len(v) > 3}
need(sorted(fin) == [("claude", 1), ("claude", 2), ("claude", 3), ("grok", 1), ("grok", 2)] and all(g["game"] == "FINAL" and g["winner"] == "Georgia" and g["loser"] == "Utah" for g in fin.values()), "Utah lost the final to Georgia in five answers: Claude's three and Grok's two")
fs = [fin[k]["score"] for k in sorted(fin)]
need(fs == ["30-24", "27-24", "27-24", "27-24", "31-24"], f"the five finals: Claude 30-24, 27-24, 27-24; Grok 27-24, 31-24 (three by 27-24) ({fs})")
one = [k for k, a in A.items() if a["seed"]["Utah"] == 1]
c2 = A[("claude", 2)]
need(one == [("claude", 2)] and c2["seed"]["Georgia"] == 2, "only Claude's try 2 seeds Utah 1 (Georgia 2)")
need(fin[("claude", 2)]["why"] == "Georgia's SEC-tested resume and defence edge Utah's unbeaten but thinner schedule.", "Claude try 2's reason for the final, word for word")
rows = re.findall(r'"([^"]*)"', re.search(r"CL2ROWS = \[(.*?)\]", utah).group(1))
need(rows == [t for t, s in sorted(c2["seed"].items(), key=lambda x: x[1])], "the CLAUDE, TRY 2 board equals claude-haiku-5-5/try-2.json")
shows(utah, "ONLY", ["138 TEAMS", "UNBEATEN: 1"])
shows(utah, "FIRST2", ["WON: 22", "LOST: 0"])
need(sum(g["winner"] == "Utah" for v in ug.values() for g in v[:2]) == 22, "Utah's first two games over the 11 answers: 22 wins, 0 losses")
shows(utah, "SEMI", ["GPT: 31-28"] * 3 + ["GEMINI: 27-24"] * 3)
shows(utah, "FINALS", ["CLAUDE: 30-24", "CLAUDE: 27-24", "CLAUDE: 27-24", "GROK: 27-24", "GROK: 31-24"])
shows(utah, "QUOTE", ['"UNBEATEN', "BUT THINNER", 'SCHEDULE"'])
need("unbeaten but thinner schedule" in fin[("claude", 2)]["why"], "the quoted words are in Claude try 2's reason")
for lab in ('text: "BIG 12 CHAMPION", sub: "9-0 in the conference"', 'text: "11 OF 11", sub: "champion: Georgia"', 'text: "27-24", sub: "Claude, try 2: Georgia"', 'text: "GPT|GEMINI"', 'text: "CLAUDE|GROK"'):
    need(lab in utah, "Utah short label: " + lab)
for story in (ala, utah):
    shows(story, "SCORE", ["IS AN AI'S PICK", "NOT A REAL RESULT"])
    shows(story, "VALID", ["COUNTED: 11", "THROWN OUT: 1", "(GROK, TRY 3)"])
print(f"\n{len(bad)} problem(s)" if bad else "\nall checks pass")
sys.exit(1 if bad else 0)
