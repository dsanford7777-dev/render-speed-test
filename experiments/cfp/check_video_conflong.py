#!/usr/bin/env python3
"""Checks every counted claim in ConfLong ("Which conference is the toughest?") against the saved runs and the season's scores.
Free, reads files only.  python3 experiments/cfp/check_video_conflong.py
The number in front of each check is the script line. Bowl lines (63-71) are computed by conflong_script.py; here they are counted again."""
import json, os, re, sys
from collections import Counter
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE)); R = HERE.parent / "runs"
import conference
import conflong_script as S
M = dict(claude="claude-haiku-5-5", gpt="gpt-6-1-terra", grok="grok-4-7", gemini="gemini-4-hydrogen"); NICK = {v: k for k, v in M.items()}
P4 = ("SEC", "Big Ten", "Big 12", "ACC"); bad = 0
def ok(name, got, want):
    global bad
    good = got == want; bad += not good
    print("ok  " if good else "BAD ", name, got if good else f"got {got}, want {want}")

# ---- the 12 rankings
T = [t for r in ("conf-toughest-1", "conf-toughest-1b") for t in json.load(open(R / r / "summary.json"))["tries"] if t["valid"]]
RAW = {(NICK[t["model"]], t["try"]): json.load(open(R / ("conf-toughest-1" if "claude" in t["model"] else "conf-toughest-1b") / t["model"] / f"try-{t['try']}.json"))["parsed"] for t in T}
ok("0,3,6 answers per model", dict(Counter(k for k, _ in RAW)), {m: 3 for m in M})
prompts = {(R / r / "prompt.txt").read_text() for r in ("conf-toughest-1", "conf-toughest-1b")}
ok("3 one prompt", len(prompts), 1); P = prompts.pop()
ok("3-5 what the prompt says", [s for s in ("901 games, 138 FBS teams in ten conferences", "no polls, no rankings, no playoff selections", "No bowl or playoff game has been played yet",
   'What "toughest" means is your call', "the best argument from the data AGAINST your number 1") if s not in P], [])
place = lambda n: Counter(t["ranking"][n - 1] for t in T)
ok("7 first", place(1), Counter(SEC=12)); ok("7 fourth", place(4), Counter(ACC=12))
ok("8 every answer uses 31-3", [k for k, v in RAW.items() if "31-3" not in json.dumps(v)], [])
ok("29 second", place(2), Counter({"Big 12": 8, "Big Ten": 4})); ok("38 ACC behind the Big Ten", all(t["ranking"].index("ACC") > t["ranking"].index("Big Ten") for t in T), True)
ok("59 fifth", place(5), Counter({"Mountain West": 9, "Pac-12": 3})); ok("59 the Pac-12 votes", {NICK[t["model"]] for t in T if t["ranking"][4] == "Pac-12"}, {"gpt"})
ok("62 last", place(10), Counter({"MAC": 10, "Conference USA": 2}))
pk = lambda k: Counter(t["picks"][k] for t in T); by = lambda k, m: {t["picks"][k] for t in T if t["model"] == M[m]}
ok("42 best at the top", pk("best_at_the_top"), Counter({"SEC": 7, "Big 12": 5})); ok("42 Gemini", by("best_at_the_top", "gemini"), {"Big 12"})
ok("43 deepest", pk("deepest"), Counter({"Big Ten": 6, "Big 12": 3, "SEC": 3}))
h = pk("hardest_schedule"); ok("45 Texas", h["Texas"], 6); ok("47 Gemini", by("hardest_schedule", "gemini"), {"Purdue"}); print("     others:", dict(h))
against = {k: v["case_against"] for k, v in RAW.items()}
ok("15 GPT try 1", against["gpt", 1], "The SEC's 45-3 outside record, including 31-3 against FBS opponents, is the clearest argument against ranking another conference first.")
ok("16 Utah in the case against", sum("Utah" in a for a in against.values()), 8)
ok("19 Gemini", "14-0 against FCS" in against["gemini", 1], True); ok("24 Claude", all(x in against["claude", 1] for x in ("Vanderbilt", "Arkansas", "Texas A&M", "4-8")), True)
ok("35 Claude's words, try 1", "Outside record 43-11 but 11-1 vs MAC pads it" in json.dumps(RAW["claude", 1]), True)
def ranking_in(name):
    x = re.search(rf"const {name} = (\[.*?\]);", (HERE.parents[1] / "src/videos/conflong/story.ts").read_text())[1]; return json.loads(x)
rk = lambda m: [t["ranking"] for t in T if t["model"] == M[m]]
ok("7 boards", (ranking_in("R_CL") == rk("claude")[0], ranking_in("R_GPT") == rk("gpt")[0], ranking_in("R_GG") == rk("grok")[0] == rk("gemini")[0]), (True, True, True))

# ---- the season
os.chdir(HERE); d = conference.load("conf-2026"); TM = d["teams"]; rec = {t["team"]: (int(t["wins"]), int(t["losses"])) for t in TM.values()}; conf = {t["team"]: t["conf"] for t in TM.values()}
G = [dict(g, hs=int(g["home_score"]), as_=int(g["away_score"])) for g in d["games"]]
FBS = lambda t: t in rec
def res(team):
    for g in G:
        if team == g["home"]: yield g["away"], g["hs"], g["as_"]
        elif team == g["away"]: yield g["home"], g["as_"], g["hs"]
one = lambda t, o: [(a, b) for x, a, b in res(t) if x == o]
def out(c, keep=lambda o: FBS(o), teams=None):
    L = [(t, o, a, b) for t in rec if conf[t] == c and (teams is None or t in teams) for o, a, b in res(t) if conf.get(o) != c and keep(o)]
    return sum(a > b for *_, a, b in L), sum(a < b for *_, a, b in L), L
rc = lambda *a, **k: out(*a, **k)[:2]
ok("3 games", len(G), 901); print("     teams:", len(rec), "in a conference:", sum(conf[t] in d["confs"] for t in rec))
ok("8-9 outside, FBS", [rc(c) for c in P4], [(31, 3), (31, 11), (24, 8), (20, 19)])
v9 = {c: rc("SEC", lambda o: conf.get(o) == c) for c in d["confs"] if c != "SEC"}; ok("10 SEC v the other 9", (len(v9), all(a > b for a, b in v9.values())), (9, True)); print("    ", v9)
pp = {c: rc(c, lambda o: conf.get(o) in P4) for c in P4}; ok("12 power v power", pp, S.SEASON_P4); ok("13 only one winning", [c for c in P4 if pp[c][0] > pp[c][1]], ["SEC"])
ok("17 unbeaten", [t for t in rec if rec[t][1] == 0], ["Utah"]); ok("17 Utah v SEC", [(o, a, b) for o, a, b in res("Utah") if conf.get(o) == "SEC"], [("Arkansas", 43, 10)])
ok("18 three losses", rc("SEC")[1], 3); ok("23 a close loss", one("South Carolina", "Clemson"), [(17, 21)]); ok("18 worst", max(b - a for *_, a, b in out("SEC", lambda o: True)[2]), 33); ok("19 all games", rc("SEC", lambda o: True), (45, 3))
fcs = [rc(c, lambda o: not FBS(o)) for c in P4]; ok("19-20 FCS", fcs, [(14, 0), (12, 0), (16, 0), (17, 0)]); ok("20 total", sum(a for a, _ in fcs), 59)
close = [(t, o, a - b) for t, o, a, b in out("SEC", lambda o: conf.get(o) in P4)[2] if 0 < a - b <= 4]
ok("21-22 close", sorted(close), sorted([("Texas", "Ohio State", 1), ("Auburn", "Baylor", 1), ("Kentucky", "Louisville", 3), ("Ole Miss", "Louisville", 3), ("Vanderbilt", "NC State", 4)])); ok("23 flipped", (13 - 5, 3 + 5), (8, 8))
ok("24 4-8", [rec[t] for t in ("Arkansas", "Texas A&M", "Vanderbilt")], [(4, 8)] * 3)
lose = lambda c: [t for t in rec if conf[t] == c and rec[t][0] < rec[t][1]]
ok("25 SEC losing teams", (len(lose("SEC")), rc("SEC", teams=lose("SEC"))), (4, (7, 1))); ok("26 Big Ten losing teams", (len(lose("Big Ten")), rc("Big Ten", teams=lose("Big Ten"))), (4, (3, 6)))
ok("27 A&M", [a - b for o, a, b in res("Texas A&M") if o == "Arizona State"], [28])
top = lambda *ts: tuple(sum(rec[t][i] for t in ts) for i in (0, 1))
ok("30 top threes", ([rec[t] for t in ("Utah", "Texas Tech", "BYU")], top("Utah", "Texas Tech", "BYU"), top("Georgia", "Tennessee", "Texas")), ([(13, 0), (11, 2), (10, 2)], (34, 4), (32, 6)))
best3 = lambda c: sorted((t for t in rec if conf[t] == c), key=lambda t: -rec[t][0] / sum(rec[t]))[:3]
ok("30 they are the best three", (set(best3("SEC")), set(best3("Big 12"))), ({"Georgia", "Tennessee", "Texas"}, {"Utah", "Texas Tech", "BYU"}))
b10 = [t for t in rec if conf[t] == "Big Ten"]; ok("31 half or more", (sum(rec[t][0] >= rec[t][1] for t in b10), len(b10)), (14, 18))
ok("32 Big Ten v Big 12", sorted((t, o, a, b) for t, o, a, b in out("Big Ten", lambda o: conf.get(o) == "Big 12")[2]), [("Iowa", "Iowa State", 16, 13), ("Northwestern", "Colorado", 41, 7), ("Oregon", "Oklahoma State", 31, 39)])
ok("33 v MAC", rc("Big Ten", lambda o: conf.get(o) == "MAC"), (11, 1))
ok("34 MAC games", (one("Ohio State", "Kent State"), one("Michigan", "Western Michigan"), one("Rutgers", "Massachusetts"), conf["Massachusetts"]), ([(59, 3)], [(13, 12)], [(21, 37)], "MAC"))
ok("35 all", rc("Big Ten", lambda o: True), (43, 11)); ok("36 without the MAC", [rc(c, lambda o: FBS(o) and conf[o] != "MAC") for c in ("Big Ten", "Big 12")], [(20, 10), (22, 8)])
a10 = out("ACC", lambda o: conf.get(o) == "Big Ten"); ok("37 ACC v Big Ten", a10[:2], (4, 1)); ok("40 who", sorted((o, rec[o]) for _, o, a, b in a10[2] if a > b), [("Illinois", (6, 6)), ("Maryland", (4, 8)), ("Purdue", (3, 9)), ("Rutgers", (3, 9))])
ok("39 ACC v SEC", rc("ACC", lambda o: conf.get(o) == "SEC"), (1, 8))
opp = {t: [rec[o] for o, *_ in res(t) if FBS(o)] for t in rec}; win = {t: sum(a > b for a, b in v) for t, v in opp.items()}; ten = {t: sum(a >= 10 for a, _ in v) for t, v in opp.items()}
sos = sorted(rec, key=lambda t: -sum(a for a, _ in opp[t]) / sum(a + b for a, b in opp[t])); pc = lambda t: round(100 * sum(a for a, _ in opp[t]) / sum(a + b for a, b in opp[t]))
ok("46 Texas", (win["Texas"], max(win.values())), (10, 10)); print("     also 10:", [t for t in win if win[t] == 10])
ok("46 board", [rec[t] for t in ("Georgia", "UTSA", "Tennessee", "Ohio State")], [(12, 1), (11, 2), (10, 2), (8, 4)]); ok("46 on the schedule", {"Georgia", "UTSA", "Tennessee", "Ohio State"} <= {o for o, *_ in res("Texas")}, True)
ok("47-48 Purdue", (rec["Purdue"], ten["Purdue"], [t for t in ten if ten[t] >= 5]), ((3, 9), 5, ["Purdue"])); ok("48 board", sorted((o, rec[o]) for o, *_ in res("Purdue") if FBS(o) and rec[o][0] >= 10), [("Indiana", (11, 2)), ("Iowa", (10, 2)), ("Notre Dame", (11, 1)), ("UCLA", (10, 3)), ("Wake Forest", (12, 1))])
ok("49 order", (sos[:3], [pc(t) for t in sos[:3]], sos.index("Texas") + 1, pc("Texas"), len(sos)), (["Purdue", "Arkansas", "Georgia Tech"], [69, 65, 64], 7, 63, 138)); 
def without(t):
    """opponents' records with their games against t left out"""
    W = L = 0
    for o, a, b in res(t):
        if FBS(o): W += rec[o][0] - (b > a); L += rec[o][1] - (a > b)
    return W / (W + L)
alt = sorted(rec, key=lambda t: -without(t)); ok("50 own games left out", (alt[0], alt.index("Texas") + 1), ("Purdue", 3)); print("     order:", [(t, round(100 * without(t))) for t in alt[:4]])
ok("1 harder than any SEC team", min(sos.index(t) for t in rec if conf[t] == "SEC") > 0, True); ok("51 Wake Forest", one("Purdue", "Wake Forest"), [(36, 38)])
g = next(g for g in G if {g["home"], g["away"]} == {"Purdue", "Wake Forest"}); print("     overtime field:", {k: v for k, v in g.items() if "ot" in k.lower() or "note" in k.lower() or "period" in k.lower()})
ok("60 Pac-12 v Mountain West", rc("Pac-12", lambda o: conf.get(o) == "Mountain West"), (3, 0)); ok("61 v power", [rc(c, lambda o: conf.get(o) in P4) for c in ("Pac-12", "Mountain West")], [(0, 12), (1, 9)]); ok("61 UNLV", one("UNLV", "California"), [(39, 31)])
ok("68 SEC v Big Ten, season", rc("SEC", lambda o: conf.get(o) == "Big Ten"), (2, 1))

# ---- the swap
SW = [t for r in ("conf-swap-1", "conf-swap-1c") for t in json.load(open(R / r / "summary.json"))["tries"] if t["valid"]]; ok("54 usable answers", len(SW), 10)
IN, OUT_ = ("Utah", "Indiana", "Boise State"), ("Georgia", "Texas", "Alabama"); tot = {}; ti = Counter()
for t in SW:
    for tr in t["digest"]["trades"]:
        for n, v in tr["teams"].items():
            k = "in" if n in IN else "out"; a, b = map(int, v["record"].split("-")); w, l = tot.get(k, (0, 0)); tot[k] = (w + a, l + b)
            if v["title_game"] == "wins it": ti[k] += 1; ti[n] += 1
ok("54-55 totals", tot, {"in": (271, 89), "out": (338, 22)}); ok("54-55 averages", [round(x / 10) for k in ("in", "out") for x in tot[k]], [27, 9, 34, 2]); ok("56 titles", (ti["out"], ti["in"], ti["Utah"]), (29, 5, 5))
reg = lambda ts: tuple(sum((a > b) if i == 0 else (a < b) for t in ts for g in G if t in (g["home"], g["away"]) and g["title_game"] in ("", "0", "no", "False", False, None) for a, b in [(g["hs"], g["as_"]) if g["home"] == t else (g["as_"], g["hs"])]) for i in (0, 1))
ok("54-55 real regular season", (reg(IN), reg(OUT_)), ((32, 4), (30, 6)))

# ---- the bowls, counted again from the lines
wins = [(conf.get(w), conf.get(l), w, l, s) for _, w, l, s in S.N["games"]]
def bowl(c, o=None): return "-".join(str(sum(x[i] == c and x[1 - i] != c and (o is None or x[1 - i] in o) for x in wins)) for i in (0, 1))
L = [g["show"] for g in S.SEGS]
ok("64 CUSA", bowl("Conference USA"), "0-5"); ok("64 MAC", bowl("MAC") in L[64], True); ok("65", (bowl("Mountain West") in L[65], bowl("Pac-12") in L[65]), (True, True))
ok("66 games", sum(map(int, bowl("ACC", ("Big Ten",)).split("-"))), 3); ok("67 games", sum(map(int, bowl("Big 12", ("Big Ten",)).split("-"))), 4); ok("68 games", sum(map(int, bowl("SEC", ("Big Ten",)).split("-"))), 5)
ok("70 records", [c for c in P4 if bowl(c) not in L[70]], []); a, b = map(int, bowl("SEC", P4).split("-")); ok("71 together", f"{13 + a}-{3 + b}" in L[71], True)
ok("69 Iowa", [x[4] for x in wins if x[2:4] == ("Iowa", "Tennessee")], ["25-24"]); ok("65 UNLV", [x[4] for x in wins if x[2:4] == ("UNLV", "San Diego State")], ["47-25"])
print("SEC bowls:", [(x[2], x[3], x[4]) for x in wins if "SEC" in x[:2]])
if S.N["test"]: print("MADE-UP RESULTS STILL IN USE:", *S.N["test"])
print("ALL CLEAR" if not bad else f"{bad} BAD"); sys.exit(bool(bad))
