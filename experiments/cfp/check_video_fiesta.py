"""Checks every number, score and quote the Fiesta Bowl videos say or show (src/videos/fiesta, fiestagrok, fiestagem)
against run fiesta-1's own files and the checked real-game sources. usage: python3 experiments/cfp/check_video_fiesta.py
(exit 1 on any difference)"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/fiesta-1"
SRC = ROOT / "experiments/football/sources/2026"
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
S = json.loads((RUN / "summary.json").read_text())
G = {n: json.loads((RUN / f"game-{n}.json").read_text()) for n in (1, 2, 3, 4)}
NAME = {"grok-4-7": "grok", "gpt-6-1-terra": "gpt", "gemini-4-hydrogen": "gemini", "claude-haiku-5-5": "claude"}
U, M = 0, 1  # team index: 0 = 2026 Utah, 1 = 2026 Miami (game-N.json "teams")
def say(v):
    t = (ROOT / f"src/videos/{v}/timeline.ts").read_text()
    return [json.loads(x) for x in re.findall(r'\{ say: ("(?:[^"\\]|\\.)*"), show', t)]
def show(v):
    t = (ROOT / f"src/videos/{v}/timeline.ts").read_text()
    return [json.loads(x) for x in re.findall(r', show: ("(?:[^"\\]|\\.)*") \}', t)]
EP, GK, GM = show("fiesta"), show("fiestagrok"), show("fiestagem")
ALL = " ".join(EP + GK + GM)
def drives(n, off=None): return [d for d in G[n]["drives"] if off is None or d["offense"] == off]
def dec(n, team, kind, clock=None): return [x for x in G[n]["decisions"] if x["team"] == team and x["kind"] == kind and (clock is None or x["clock"] == clock)]
def call(x): return x["call"].get("call") if isinstance(x["call"], dict) else x["call"]
def fourth(n, off): return [s for d in drives(n, off) for s in d["series"] if s["type"] == "fourth down"]
def has(text, where=ALL): need(text in where, f'caption says: "{text}"')

# ---------------- run health ----------------
need(S["completed"] and S["model_calls"] == 258 and not S["unusable_answers"], "run completed, 258 calls, no unusable answer")
need(all(S["games"][f"game-{n}"]["chart_coach_calls"] == 0 for n in G), "no chart-coach fallback in any game")
need(all(G[n]["teams"] == ["2026 Utah", "2026 Miami"] for n in G), "every game: Utah is team 0, Miami team 1")
need(all(G[n]["overtimes"] == 0 for n in G), "no overtime in any game")
for n in G:
    c = S["coaches"][f"game-{n}"]
    print(f"     game {n}: Utah {NAME[c['2026 Utah']]} {G[n]['score'][0]}, Miami {NAME[c['2026 Miami']]} {G[n]['score'][1]}")
order = [(NAME[S["coaches"][f"game-{n}"]["2026 Utah"]], NAME[S["coaches"][f"game-{n}"]["2026 Miami"]], G[n]["score"]) for n in G]
need(order == [("claude", "gpt", [18, 38]), ("gpt", "grok", [37, 41]), ("grok", "gemini", [45, 28]), ("gemini", "claude", [35, 41])], "the four games: coaches and finals")
need(sorted(a for a, _, _ in order) == sorted(b for _, b, _ in order) == ["claude", "gemini", "gpt", "grok"], "each AI coached Utah once and Miami once")
need(sum(s[1] > s[0] for _, _, s in order) == 3, "Miami won 3 of 4")
wins = {a: 0 for a in NAME.values()}
for a, b, s in order: wins[a if s[0] > s[1] else b] += 1
need(wins == {"grok": 2, "gpt": 1, "claude": 1, "gemini": 0}, f"Grok won both, Gemini lost both ({wins})")
need([a for a, _, s in order if s[0] > s[1]] == ["grok"], "Grok the only AI that won with Utah")
b = S["baseline_chart_coaches"]
need(b["games"] == 2000 and b["wins"] == [766, 1234] and round(100 * b["wins"][1] / 2000) == 62, "no-AI baseline: Miami 1,234 of 2,000 = 62%")
has("With no AI coaching, Miami won 62% of 2,000 test games.")
need(S["ratings_cutoff"]["games_through"] == "2026-12-05", "ratings through Dec 5 2026 (conference title games)")

# ---------------- real-world facts (sources fetched into the repo) ----------------
fr = SRC / "first-round"
post = json.loads((fr / "espn-schedule-post-2390.json").read_text())
ev = [e for e in post["events"] if "Texas Tech" in e["name"]][0]
c = ev["competitions"][0]; sc = {x["team"]["displayName"]: x["score"]["displayValue"] for x in c["competitors"]}
need(c["status"]["type"]["name"] == "STATUS_FINAL" and sc.get("Miami Hurricanes") == "35" and sc.get("Texas Tech Red Raiders") == "33"
     and "2OT" in c["status"]["type"].get("detail", "") + c["status"]["type"].get("shortDetail", ""), f"Miami beat Texas Tech 35-33 in double overtime (ESPN: {sc}, {c['status']['type'].get('detail')})")
fb = json.loads((fr / "espn-scoreboard-20261230.json").read_text())
fe = [e for e in fb["events"] if "Fiesta" in json.dumps(e.get("competitions", [{}])[0].get("notes", []))]
need(len(fe) == 1 and {"Utah Utes", "Miami Hurricanes"} == {x["team"]["displayName"] for x in fe[0]["competitions"][0]["competitors"]}
     and fe[0]["date"].startswith("2026-12-31T00:30"), f"Fiesta Bowl Utah v Miami, 00:30Z Dec 31 = 6:30 PM CT Dec 30 ({fe[0]['date'] if fe else None})")
csv = (ROOT / "experiments/football/data/fbs-standings-2026.csv").read_text().splitlines()
hdr = csv[0].split(","); rows = [dict(zip(hdr, r.split(","))) for r in csv[1:]]
unbeaten = [r for r in rows if r.get("losses") in ("0",) and r.get("ties", "0") in ("0", "")]
need([r.get("team") or r.get("name") for r in unbeaten] in (["Utah"], ["Utah Utes"]) and unbeaten[0].get("wins") == "13", f"Utah 13-0, the only unbeaten of {len(rows)} FBS teams through Dec 5 ({[(r.get('team') or r.get('name'), r.get('wins')) for r in unbeaten]})")
has("Utah is 13 and 0, the last unbeaten team in major college football. Miami got here by beating Texas Tech 35 to 33 in double overtime.")
has("The real game kicks off tonight at 6:30 Central.")

# ---------------- game 1: Claude (Utah) v GPT (Miami) ----------------
steps = []
for d in drives(1):
    if d["points"]: steps.append((d["offense"], d["result"], d["score"]))
need(steps[0] == (U, "touchdown", [7, 0]) and [s[:2] for s in steps[1:4]] == [(M, "touchdown")] * 3 and steps[3][2] == [7, 21], f"game 1: Utah scored first, then Miami's next 3 touchdowns -> 7-21 ({steps[:4]})")
d13 = [d for d in drives(1, U) if [s for s in d["series"] if s["type"] == "fourth down" and s["call"] == "go"]]
need(len(d13) == 1, "game 1: Claude's fourth-down tries were all on one drive")
s = [x for x in d13[0]["series"] if x["type"] == "fourth down"]
need([x["call"] for x in s] == ["go", "go", "go", "field_goal"] and all(x["good"] for x in s) and d13[0]["result"] == "field goal"
     and [p for p in [x["score"] for x in drives(1) if x["n"] == d13[0]["n"] - 1]][0] == [7, 21], f"game 1: down 14 (7-21), Claude went for it 3 times on one drive, made all 3, then a field goal")
has("Down 14, Claude went for it on 4th down 3 times on one drive, made all 3, and got a field goal.")
has("Miami, 38 to 18.")

# ---------------- game 2: GPT (Utah) v Grok (Miami) ----------------
lead, takes, back = None, 0, 0
for d in drives(2):
    a, h = d["score"]; now = U if a > h else M if h > a else None
    if now is not None and now != lead and lead is not None or (now is not None and lead is None and now == U):
        if now == U: takes += 1
        else: back += 1
    if now is not None: lead = now
need(takes == 3 and back == 3 and G[2]["score"][1] > G[2]["score"][0], f"game 2: Utah took the lead 3 times, Miami took it back each time (Utah {takes}, Miami {back})")
g = [x for x in dec(2, U, "fourth_down") if x["score"] == [30, 33] and x["yards_to_goal"] == 1 and x["to_go"] == 1 and x["clock"].startswith("Q4")]
d22 = [d for d in drives(2, U) if any(s["type"] == "fourth down" and s.get("from") == 1 and not s["good"] for s in d["series"])]
need(len(g) == 1 and call(g[0]) == "go" and len(d22) == 1 and d22[0]["result"] == "turnover on downs", f"game 2: down 3 in Q4 ({g[0]['clock'] if g else ''}), GPT went for it on 4th and 1 at Miami's 1, stopped")
g = dec(2, M, "fourth_down", "Q4 6:33")
need(len(g) == 1 and call(g[0]) == "go" and g[0]["score"] == [30, 33] and g[0]["yards_to_goal"] == 49 and g[0]["to_go"] == 10 and "~65%+" in g[0]["why"], "game 2: Q4 6:33, Miami up 33-30, Grok went on 4th and 10 at Utah's 49, wrote \"~65%+\"")
d23 = [d for d in drives(2, M) if any(s["type"] == "fourth down" and s.get("from") == 49 and s["to_go"] == 10 and not s["good"] for s in d["series"])]
need(len(d23) == 1 and d23[0]["result"] == "turnover on downs", "game 2: that try was stopped")
nxt = [d for d in drives(2) if d["n"] == d23[0]["n"] + 1][0]
need(nxt["offense"] == U and nxt["start"] == 51 and nxt["result"] == "touchdown" and nxt["score"] == [37, 33], "game 2: Utah took over at its 49 (midfield) and scored: 37-33")
d25 = [d for d in drives(2) if d["n"] == nxt["n"] + 1][0]
need(d25["offense"] == M and d25["clock"] == "Q4 1:55" and d25["start"] == 72 and d25["calls"]["approach"] == "pass" and d25["calls"]["tempo"] == "hurry", "game 2: Miami ball at Q4 1:55, 72 yards out; Grok called pass, hurry")
q = dec(2, M, "drive", "Q4 1:55")
need(len(q) == 1 and "only a touchdown wins" in q[0]["why"], "game 2: Grok's reason \"only a touchdown wins\"")
need(any(s["type"] == "long touchdown" and s["yards"] == 36 for s in d25["series"]) and d25["end_clock"] == "Q4 0:34" and d25["try"] == {"call": "two", "good": True} and d25["score"] == [37, 41],
     f"game 2: 36-yard TD at 0:34 ({d25['end_clock']}), two good, 41-37")
t = dec(2, M, "after_td", "Q4 0:34")
need(len(t) == 1 and "a late field goal cannot tie it" in t[0]["why"], "game 2: the two so a field goal could not tie it (Grok's reason)")
last = drives(2)[-1]
need(last["offense"] == U and any(s["type"] == "heave to the end zone" and not s["good"] for s in last["series"]) and last["result"] == "end of game", "game 2: Utah's last throw to the end zone missed")
twos = [d for d in drives(2, M) if d.get("try", {}).get("call") == "two"]
need(len(twos) == 3 and all(d["try"]["good"] for d in twos), "game 2: Grok went for 2 three times, made all 3")
for x in ("Down 3 in the 4th, GPT went for it on 4th and 1 at Miami's 1-yard line. Stopped.", "Miami got the ball back with 1:55 left, 72 yards from the end zone.",
          "Miami led 33 to 30 with 6:33 left. 4th and 10 at Utah's 49.", "A 36-yard touchdown, with 34 seconds left.", "Miami, 41 to 37."):
    has(x)

# ---------------- game 3: Grok (Utah) v Gemini (Miami) ----------------
need([d["score"] for d in drives(3) if d["points"]][:4] == [[0, 7], [0, 14], [7, 14], [7, 21]], "game 3: Miami led 21-7")
after = [d for d in drives(3, U) if d["n"] > [d for d in drives(3) if d["score"] == [7, 21]][0]["n"]]
run6 = []
for d in after:
    if d["points"] == 0: break
    run6.append(d)
need(len(run6) == 6 and after[len(run6)]["result"] == "end of game", f"game 3: Utah scored on its next 6 possessions, then the game ended ({[d['result'] for d in after]})")
f3 = [s for s in fourth(3, M) if s["call"] == "go" and s["from"] > 0]
own = [s for d in drives(3, M) if d["clock"].startswith("Q3") for s in d["series"] if s["type"] == "fourth down" and s["call"] == "go"]
need([(s["from"], s["to_go"], s["good"]) for s in own] == [(34, 2, False), (36, 5, False)], f"game 3: Gemini went for it twice in Utah territory (at the 34 and 36), stopped both ({own})")
need([d for d in drives(3, U) if d["n"] in (11, 13)] and all(d["result"] == "touchdown" for d in drives(3, U) if d["n"] in (11, 13)), "game 3: Utah scored a TD after each stop")
has("Then Utah scored on 6 straight possessions."); has("Utah, 45 to 28, the only Utah win.")

# ---------------- game 4: Gemini (Utah) v Claude (Miami) ----------------
go4 = [x for x in dec(4, U, "fourth_down") if call(x) == "go"]
ser = [s for s in fourth(4, U) if s["call"] == "go"]
need(len(go4) == 6 and len(ser) == 6 and sum(s["good"] for s in ser) == 4, f"game 4: Gemini went for it on 4th 6 times, made 4 ({[(s['from'], s['to_go'], s['good']) for s in ser]})")
first = [d for d in drives(4, U)][0]
ff = [s for s in first["series"] if s["type"] == "fourth down"]
need([(s["from"], s["to_go"], s["good"]) for s in ff] == [(19, 1, True), (11, 3, False)], "game 4: first drive, two tries inside Miami's 20, the second stopped")
x = dec(4, U, "fourth_down", "Q4 6:40")
need(len(x) == 1 and call(x[0]) == "go" and x[0]["score"] == [20, 34] and x[0]["yards_to_goal"] == 32 and x[0]["to_go"] == 10 and "still leaves us down two scores" in x[0]["why"], "game 4: Q4 6:40 down 14, 4th and 10 at Miami's 32, quote")
d17 = [d for d in drives(4, U) if any(s["type"] == "fourth down" and s.get("from") == 32 for s in d["series"])][0]
s = [s for s in d17["series"] if s.get("from") == 32][0]
need(s["good"] and s["yards"] == 20 and d17["result"] == "touchdown" and d17["try"] == {"call": "two", "good": True} and d17["score"] == [28, 34], "game 4: 20 yards, touchdown, two-point try good: 28-34")
d18 = [d for d in drives(4) if d["n"] == d17["n"] + 1][0]
need(d18["offense"] == M and any(s["type"] == "long touchdown" and s["yards"] == 75 for s in d18["series"]) and d18["score"] == [28, 41], "game 4: Miami answered with a 75-yard TD: 28-41")
d19 = [d for d in drives(4) if d["n"] == d17["n"] + 2][0]
ff = [s for s in d19["series"] if s["type"] == "fourth down"]
need([(s["from"], s["to_go"], s["good"]) for s in ff] == [(9, 1, True), (6, 6, True)] and d19["result"] == "touchdown" and d19["score"] == [35, 41] and d19["end_clock"] == "Q4 1:55",
     f"game 4: down 13, 4th and 1 at the 9 and 4th and 6 at the 6, both made, TD at 1:55: 35-41 ({d19['end_clock']})")
k = dec(4, U, "kickoff", "Q4 1:55")
need(len(k) == 1 and call(k[0]) == "onside" and "15% chance" in k[0]["why"], "game 4: onside kick at 1:55, \"15% chance\"")
d20 = [d for d in drives(4) if d["n"] == d19["n"] + 1][0]
need(d20["offense"] == M and d20["start"] == 47 and d20["result"] == "turnover", "game 4: Miami got the ball at Utah's 47, then turned it over")
d21 = drives(4)[-1]
need(d21["offense"] == U and d21["clock"] == "Q4 0:58" and d21["start"] == 68 and any(s["type"] == "heave to the end zone" and not s["good"] for s in d21["series"]), "game 4: 58 seconds, 68 yards, the last throw missed")
for x in ("Down 14 with 6:40 left, Gemini converted 4th and 10, scored, and made a 2-point try.", "It scored again with 1:55 left, down 6, and tried an onside kick.",
          "Miami, 41 to 35.", "58 seconds, 68 yards.", "Miami got the ball at Utah's 47, then turned it over.", "Claude's Miami answered with a 75-yard touchdown. Down 13,"):
    has(x)


# ---------------- what the boards show (games.ts, story.ts, pages.ts) ----------------
games_ts = (ROOT / "src/videos/fiesta/games.ts").read_text()
st = {v: (ROOT / f"src/videos/{v}/story.ts").read_text() for v in ("fiesta", "fiestagrok", "fiestagem")}
pages = (ROOT / "src/videos/fiesta/pages.ts").read_text()
m = re.search(r"__GAMES__(.*?)__END_GAMES__", games_ts, re.S).group(1)
for n in G:
    c = S["coaches"][f"game-{n}"]; sc = G[n]["score"]
    row = re.search(rf"\b{n}:\s*\{{[^}}]*\}}", m).group(0)
    need(f'utah: "{NAME[c["2026 Utah"]]}"' in row and f'mia: "{NAME[c["2026 Miami"]]}"' in row and f"fin: [{sc[0]}, {sc[1]}]" in row, f"games.ts game {n}: {row.strip()}")
for n in G:
    c = S["coaches"][f"game-{n}"]; d = G[n]["score"][1] - G[n]["score"][0]
    want = f'["{NAME[c["2026 Miami"]].upper()}", "{"WON" if d > 0 else "LOST"} BY {abs(d)}"'
    need(want in st["fiesta"], f"tally coaching Miami: {want}")
for ai, rec in (("GROK", "2-0"), ("GPT", "1-1"), ("CLAUDE", "1-1"), ("GEMINI", "0-2")):
    w = wins[ai.lower()]; need(f'["{ai}", "{w}-{2 - w}"' in pages and rec == f"{w}-{2 - w}", f"record board: {ai} {rec}")
# every score shown mid-game was a real score at that point of that game
def scores(n): return {tuple(d["score"]) for d in drives(n)}
for v, txt in st.items():
    for g, a, b in re.findall(r"SC\((\d), \[(\d+), (\d+)\]", txt):
        need((int(a), int(b)) in scores(int(g)), f"{v}: game {g} board shows {a}-{b}, a real score")
leads = re.search(r'"GAME 2: UTAH LEADS", \[(.*?)\]', st["fiesta"]).group(1)
need(leads == '"24-17, THEN 24-25", "30-25, THEN 30-33", "37-33, THEN 37-41"', "game 2 lead board")
seq = [d["score"] for d in drives(2) if d["points"]]
for x, y in (([24, 17], [24, 25]), ([30, 25], [30, 33]), ([37, 33], [37, 41])):
    need(seq[seq.index(x) + 1] == y, f"game 2: {x} then {y}")
six = re.search(r'"GAME 3: UTAH SCORES", \[(.*?)\]', st["fiesta"]).group(1)
want = ", ".join(f'"{"FG" if d["result"] == "field goal" else "TD"} {d["score"][0]}-{d["score"][1]}"' for d in run6)
need(six == want, f"game 3 run board {want}")
need('"13 GAMES EACH"' in st["fiesta"] and all(t["real"]["games"] == 13 for t in json.loads((ROOT / "experiments/football/data/teams-2026.json").read_text())["teams"] if t["school"] in ("Utah", "Miami")), "13 games each")
need('"6:40 LEFT"' in st["fiesta"] and '"1:55 LEFT"' in st["fiesta"] and '"6:33 LEFT"' in st["fiestagrok"], "clock notes on the boards")
need('"\\"~65%+", "CONVERSION", "PROBABILITY\\""' in st["fiestagrok"] and "~65%+ conversion probability" in dec(2, M, "fourth_down", "Q4 6:33")[0]["why"], "Grok quote board")
need('"\\"STILL LEAVES", "US DOWN", "TWO SCORES\\""' in st["fiestagem"], "Gemini quote board")
need('"STOPPED AT THE 11"' in st["fiestagem"] and '"STOPPED AT THE 1"' in st["fiesta"], "stops at the 11 (game 4) and the 1 (game 2)")

# ---------------- the voice spelling ----------------
for v in ("fiesta", "fiestagrok", "fiestagem"):
    for a in say(v):
        need(not re.search(r"\bAIs?\b", a), f"{v}: \"AI\" spelled A.I. for the voice")
print(f"\n{len(bad)} problem(s)")
sys.exit(1 if bad else 0)
