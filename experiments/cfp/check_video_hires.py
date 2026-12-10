"""Checks what the coaching hires videos say and show (src/videos/hires, hiresrivers, hiresfsu) against the run's own
answer files (experiments/runs/hires-1) and the sheet the AIs were given (experiments/cfp/hires-2026/data-pack.md).
usage: python3 experiments/cfp/check_video_hires.py   (exit 1 on any difference)"""
import html
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/hires-1"
PACK = (ROOT / "experiments/cfp/hires-2026/data-pack.md").read_text(encoding="utf-8")
PROMPT = (ROOT / "experiments/cfp/prompt-hires.md").read_text(encoding="utf-8")
MODELS = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
ORDER = ["akron", "arkansas_state", "baylor", "california", "cincinnati", "eastern_michigan", "florida_state", "maryland", "nc_state", "new_mexico_state", "northern_illinois", "tcu", "utep", "utsa"]
PTS = {"A+": 4.3, "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "C+": 2.3, "C": 2.0, "C-": 1.7, "D+": 1.3, "D": 1.0, "D-": 0.7, "F": 0.0}
VIDEOS = ["hires", "hiresrivers", "hiresfsu"]
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)

# ---- the run ----
ANS = {t: {n: json.loads((RUN / m / f"try-{n}.json").read_text(encoding="utf-8")) for n in (1, 2, 3)} for t, m in MODELS.items()}
need(all(a["valid"] for t in ANS for a in ANS[t].values()), "all 12 answers are valid")
P = {t: {n: ANS[t][n]["parsed"] for n in (1, 2, 3)} for t in ANS}
G = {t: {n: {g["school"]: g["grade"] for g in P[t][n]["grades"]} for n in (1, 2, 3)} for t in ANS}
need(all(sorted(G[t][n]) == sorted(ORDER) for t in G for n in G[t]), "every answer grades the same 14 hires")
codes = re.findall(r"^\[([a-z_]+)\]", PACK, re.M)
need(codes == ORDER, "the sheet lists the 14 hires in the order the videos' tables use")
first = {t: G[t][1] for t in G}
one = lambda school: [first[t][school] for t in ("claude", "gpt", "grok", "gemini")]

# ---- the grade tables in the three story files ----
for v in VIDEOS:
    story = (ROOT / f"src/videos/{v}/story.ts").read_text(encoding="utf-8")
    block = story[story.index("// __G1__"):story.index("// __END_G1__")]
    for t in MODELS:
        row = re.findall(r'"([^"]+)"', re.search(t + r": \[([^\]]*)\]", block).group(1))
        need(row == [first[t][s] for s in ORDER], f"{v}: the {t} row of the grade table equals its first answer")

# ---- counts and grades the narration states ----
avg = {s: sum(PTS[g] for g in one(s)) / 4 for s in ORDER}
bottom = sorted(ORDER, key=lambda s: avg[s])[:4]
need(bottom == ["utep", "nc_state", "akron", "california"], f"bottom four by the four shown grades: {bottom}")
need(one("utep") == ["D-", "D+", "D+", "C-"], "Petrino: D-, D+, D+, C-")
need(one("nc_state") == ["C-", "C-", "C+", "D-"], "Rivers: C-, C-, C+, D-")
need(one("florida_state") == ["B", "B+", "A-", "A-"], "Florida State: B, B+, A-, A-")
need(sorted(one("baylor")) == sorted(["A", "A", "B+", "A+"]), "Traylor: two A's, an A+ and a B+")
need(max(PTS[g] for g in one("california")) == PTS["B-"], "Rivera: no AI above B-")
need(max(PTS[g] for g in one("nc_state")) == PTS["C+"], "Rivers, first answers: nobody above C+")
w1 = {t: P[t][1]["worst_hire"] for t in P}; b1 = {t: P[t][1]["best_hire"] for t in P}; g1 = {t: P[t][1]["biggest_gamble"] for t in P}
need(w1 == {"claude": "utep", "gpt": "utep", "grok": "utep", "gemini": "nc_state"}, f"worst hire, first answers: {w1}")
need(b1 == {"claude": "baylor", "gpt": "tcu", "grok": "florida_state", "gemini": "baylor"}, f"best hire, first answers: {b1}")
need(g1 == {"claude": "florida_state", "gpt": "nc_state", "grok": "nc_state", "gemini": "nc_state"}, f"biggest gamble, first answers: {g1}")
aplus = sorted((t, s) for t in first for s in ORDER if first[t][s] == "A+")
need(aplus == [("gemini", "baylor"), ("gpt", "tcu")], f"the only A+ grades in the first answers: {aplus}")
worst12 = [P[t][n]["worst_hire"] for t in P for n in (1, 2, 3)]
need(worst12.count("utep") == 7 and worst12.count("nc_state") == 5, "worst hire over all 12 answers: Petrino 7, Rivers 5")
allg = [g for t in G for n in G[t] for g in G[t][n].values()]
need(len(allg) == 168 and "F" not in allg, "168 grades, not one F")
r12 = {t: [G[t][n]["nc_state"] for n in (1, 2, 3)] for t in G}
need(r12 == {"claude": ["C-", "C-", "C-"], "gpt": ["C-", "C-", "C-"], "grok": ["C+", "D+", "C-"], "gemini": ["D-", "D+", "D"]}, f"Rivers in all 12 answers: {r12}")
need(max(PTS[g] for t in r12 for g in r12[t]) == PTS["C+"], "Rivers never above C+ in 12 answers")

# ---- words quoted from the answers (the board's pages and the narration) ----
def grade_why(t, school): return next(g["why"] for g in P[t][1]["grades"] if g["school"] == school)
QUOTES = [
    ("gemini worst_why", P["gemini"][1]["worst_why"], "relies entirely on nostalgia"),
    ("gpt gamble_why", P["gpt"][1]["gamble_why"], "Rivers could become a magnetic program-builder at his alma mater, or his complete lack of college coaching experience could prove overwhelming."),
    ("claude gamble_why", P["claude"][1]["gamble_why"], "A 36-year-old at a fallen blue-blood could surge or stall badly."),
    ("gpt summary", P["gpt"][1]["summary"], "several schools made enormous bets that football pedigree can substitute for college head-coaching experience"),
    ("claude nc_state why", grade_why("claude", "nc_state"), "the hire rests more on name and ties than on a proven record"),
    ("gemini gamble_why", P["gemini"][1]["gamble_why"], "Rivers could either galvanize the fanbase with star power or falter badly"),
    ("grok best_why", P["grok"][1]["best_why"], "Pedigree as elite coordinator with national championship success."),
]
for name, src, q in QUOTES: need(q in src, f"quoted word for word from {name}: {q[:60]}")

# ---- facts taken from the sheet ----
def entry(code): i = PACK.index(f"[{code}]"); j = PACK.find("\n[", i + 3); return PACK[i:j if j > 0 else None]
FACTS = [
    (None, "had been announced by December 10, 2026"),
    (None, "Seven more FBS jobs opened in this cycle and had no head coach announced when this sheet was made: Michigan, Colorado State, New Mexico, Western Michigan, Florida Atlantic, Sam Houston and Louisiana-Monroe."),
    (None, "Contract terms are not on the sheet."),
    ("utep", "2026 record: 1-11"), ("utep", "Bobby Petrino, age 65"), ("utep", "College head coaching record: 137-78"),
    ("utep", "As Arkansas's interim head coach in 2025 he lost all seven games."), ("utep", "Arkansas fired him in 2012."),
    ("nc_state", "2026 record: 5-7"), ("nc_state", "49-20 in six seasons"), ("nc_state", "head coach at St. Michael Catholic High School in Fairhope, Alabama"),
    ("nc_state", "He has never coached in college or in the NFL: the high school job is his only coaching job before this one."),
    ("nc_state", "he was NC State's quarterback from 2000 to 2003 (13,484 passing yards, 95 touchdown passes)"),
    ("nc_state", "63,984 passing yards, 425 touchdown passes, eight Pro Bowls"),
    ("california", "2026 record: 4-8"), ("california", "NFL Coach of the Year in 2013 and 2015."), ("california", "He has never coached college football"),
    ("baylor", "2026 record: 6-6"), ("baylor", "A winning record in all seven seasons; 64-28 in all."), ("baylor", "head coach at UTSA"),
    ("tcu", "2026 record: 5-7"), ("tcu", "New Mexico had eight straight losing seasons before he arrived."),
    ("tcu", "New Mexico went 9-4 and then 11-2, and in 2026 won the Mountain West title"),
    ("florida_state", "2026 record: 5-7"), ("florida_state", "Glenn Schumann, age 36"), ("florida_state", "defensive coordinator at Georgia"),
    ("florida_state", "In 2026 Georgia is ranked No. 1"), ("florida_state", "He has never been a head coach."),
    ("florida_state", "Mike Norvell was fired on November 1"), ("florida_state", "the team went 13-1 in 2023 and 10-22 from the start of 2024 until he was fired"),
    ("florida_state", "Georgia won national championships in 2021 and 2022 with him on staff."),
    ("florida_state", "at Alabama under Nick Saban from 2008 to 2015"),
    ("florida_state", "his grandfather was an assistant coach on Florida State's first football team in 1947"),
]
for code, q in FACTS: need(q in (entry(code) if code else PACK), f"on the sheet{' [' + code + ']' if code else ''}: {q[:70]}")
need("You have not been told what anyone else thinks of these hires" in PROMPT, "the question: no outside opinions given")
need("Grade the fit, not the name." in PROMPT, "the question: grade the fit, not the name")
hj = json.loads((ROOT / "experiments/cfp/hires-2026/hires.json").read_text(encoding="utf-8"))
need(sum(len(h["facts"]) + 1 for h in hj["hires"]) == 72, "72 checked lines on the sheet (58 facts and 14 openings)")

# ---- the narration holds the sentences these checks cover, and nothing about a provider ----
SAID = {
    "hires": ["Those 3 names all landed in the bottom 4.", "14 hires, all announced by December 10th.", "137 wins as a college head coach.", "he lost all 7 games", "Claude: D-. GPT: D+. Grok: D+. Gemini: C-.",
              "3 of the 4 AIs called it the worst hire on the list.", "Nearly 64,000 passing yards in the NFL.", "6 seasons at a high school in Alabama", "Claude: C-. GPT: C-. Grok: C+. Gemini: D-",
              "3 of the 4 also called Rivers the biggest gamble.", "Twice the NFL's coach of the year.", "No AI went higher than a B-.", "7 winning seasons in 7 years at UTSA.", "2 A's, an A+ and a B+.",
              "8 straight losing seasons", "Only 2 A+ grades were handed out: Gemini's to Traylor, GPT's to Eck.", "Claude and Gemini: Baylor. GPT: TCU.", "Its new coach is 36.", "Grok: A-, best hire on the list.",
              "In all 12, the worst hire was one of 2 men. Petrino, 7 times. Rivers, 5. Nobody gave an F.", "6 jobs were still open, Michigan included.", "Florida Atlantic's hire had been reported, but not announced, so he is not graded."],
    "hiresrivers": ["Nobody went higher than a C+.", "95 touchdown passes there.", "8 Pro Bowls", "6 seasons. 49 and 20.", "Claude: C-. GPT: C-. Grok: C+. Gemini: D-.", "Gemini called it the worst hire of all 14.",
                    "3 of the 4 called it the biggest gamble on the list.", "12 report cards. Rivers never got above a C+."],
    "hiresfsu": ["is 36, and he has never been a head coach", "13 and 1 in 2023. Then 10 and 22.", "fired in November", "2 national titles with him on staff", "8 seasons at Alabama under Nick Saban",
                 "first team, in 1947", "Claude: B. GPT: B+. Grok: A-. Gemini: A-.", "Grok named it the best hire of all 14.", "Claude named it the biggest gamble."],
}
for v in VIDEOS:
    tl = (ROOT / f"src/videos/{v}/timeline.ts").read_text(encoding="utf-8")
    shown = " ".join(json.loads('"' + m + '"') for m in re.findall(r'show: "((?:[^"\\]|\\.)*)" \},', tl))
    for s in SAID[v]: need(s in shown, f"{v} says: {s[:60]}")
    story = (ROOT / f"src/videos/{v}/story.ts").read_text(encoding="utf-8")
    need(not re.search(r"\bkie\b", (shown + story).lower()), f"{v}: no provider named")
# ---- Florida Atlantic: a hire reported on Dec 9 2026 but not announced; the sheet (made Dec 10) lists the job as open ----
SRC = ROOT / "src/videos/hires/sources"
def page_text(name):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", " ", (SRC / name).read_text(encoding="utf-8", errors="replace"), flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).replace("\u2019", "'")
for name, passage in [("fau-si.html", "Dawson has verbally accepted the FAU job, ESPN's Pete Thamel reported Wednesday."),
                      ("fau-yardbarker.html", "Sources: Shannon Dawson has verbally accepted the FAU head job, and the sides are working to finalize"),
                      ("fau-yardbarker.html", "Pete Thamel (@PeteThamel) December 9, 2026"),
                      ("fau-footballscoop.html", "ESPN has reported that Dawson verbally accepted the job"), ("fau-footballscoop.html", "with details still pending"),
                      ("fau-cbs12.html", "has verbally agreed to become the next head coach of the Florida Atlantic Owls, according to ESPN's Pete Thamel"),
                      ("fau-cbs12.html", "If finalized, the hire would mark")]:
    need(passage in page_text(name), f"{name}: {passage[:60]}")
import datetime
need(datetime.date(2026, 12, 9).strftime("%A") == "Wednesday", "Dec 9 2026 is a Wednesday")
story_h = (ROOT / "src/videos/hires/story.ts").read_text(encoding="utf-8")
m_open = re.search(r'page\("open", "STILL OPEN: NOT GRADED", \[(.*?)\]', story_h)
seven = ["MICHIGAN", "COLORADO STATE", "NEW MEXICO", "WESTERN MICHIGAN", "FLORIDA ATLANTIC", "SAM HOUSTON", "LOUISIANA-MONROE"]
need(bool(m_open) and json.loads("[" + m_open.group(1) + "]") == [x for x in seven if x != "FLORIDA ATLANTIC"], "open board = the sheet's seven open jobs without Florida Atlantic")
need('page("fau", "FLORIDA ATLANTIC", ["SHANNON DAWSON", "REPORTED DEC. 9", "NOT ANNOUNCED", "NOT GRADED"]' in story_h, "Florida Atlantic board: reported Dec. 9, not announced, not graded")
need(2015 - 2008 + 1 == 8, "2008 through 2015 is 8 seasons")
print(f"\n{'ALL OK' if not bad else str(len(bad)) + ' FAILED'}")
sys.exit(1 if bad else 0)
