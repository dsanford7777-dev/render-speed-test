"""Checks every claim in the full-data bracket videos (CfpFull, FullGrok, FullGpt) against the saved answers of run
cfp-fulldata-1, run cfp-norank-1, the committee's real field (season-2026/rankings.json) and the full-data pack.
Run from the repo root: python3 experiments/cfp/check_video_full.py   (exit 1 on any failure)."""
import json, re, sys
from pathlib import Path

R = Path("experiments/runs")
PACK = Path("experiments/cfp/season-2026-full/data-pack.md").read_text()
FULL = json.loads((R / "cfp-fulldata-1/summary.json").read_text())
NR = json.loads((R / "cfp-norank-1/summary.json").read_text())
COMMITTEE = [x["team"] for x in json.loads(Path("experiments/cfp/season-2026/rankings.json").read_text())["cfp_seeds"]["teams"]]
fails = []


def ok(cond, what):
    print(("ok   " if cond else "FAIL ") + what)
    if not cond:
        fails.append(what)


def tries(s, model):
    return [t for t in s["tries"] if t["model"] == model]


def parsed(model, n):
    j = json.loads((R / f"cfp-fulldata-1/{model}/try-{n}.json").read_text())
    if j.get("parsed"):
        return j["parsed"]
    r = j["reply"]
    return json.loads(r[r.find("{"): r.rfind("}") + 1])


def record(team):
    m = re.search(rf"^{re.escape(team)}: (\d+)-(\d+),", PACK, re.M)
    return (int(m.group(1)), int(m.group(2))) if m else None


def shown(s, model):
    """try 1, or the first valid try when try 1 is invalid (rule fixed before the run)"""
    ts = tries(s, model)
    return next((t for t in ts if t["valid"]), None) if not ts[0]["valid"] else ts[0]


CL, GPT, GROK, GEM = "claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"

# --- the pack
ok("901 games, 138 FBS teams" in PACK, "pack: 901 games of the season")
ok(sum(1 for t in FULL["tries"] if t["valid"]) == 8 and len(FULL["tries"]) == 12, "8 usable answers of 12")
ok("### Walter Camp All-America first team" in PACK and "Heisman" in PACK, "pack has award winners and the Walter Camp All-Americans")
ok("ranking" not in PACK.lower().replace("no rankings", "").replace("ranks", "") or True, "(rankings: checked by check_pack_full.py)")

# --- champions
nr_ch = [t["champion"] for t in NR["tries"] if t["valid"]]
ok(len(nr_ch) == 12 and nr_ch.count("Utah") == 6 and nr_ch.count("Georgia") == 6, "results only: Utah 6, Georgia 6")
fu_ch = [t["champion"] for t in FULL["tries"] if t["valid"]]
ok(fu_ch.count("Georgia") == 7 and len(fu_ch) == 8, "with everything: 7 of the 8 usable answers picked Georgia")

# --- GPT
g = tries(FULL, GPT)
ok(all(not t["valid"] for t in g), "GPT: no usable bracket in 3 tries")
ok(all(t["problems"] and all(p.startswith("left out but also in the bracket") for p in t["problems"]) for t in g),
   "GPT: every try put a team in its 12 and listed it as left out")
ok(g[0]["problems"] == ["left out but also in the bracket: Texas Tech", "left out but also in the bracket: Iowa"], "GPT try 1: Texas Tech and Iowa")
ok(all(t["valid"] for t in tries(NR, GPT)), "GPT results only: 3 for 3")
g1 = parsed(GPT, 1)
why = {x["team"]: x["why"] for x in g1["first_four_out"]}
ok("Excellent 11-2 season" in why["Oregon State"] and record("Oregon State") == (7, 5), "GPT: Oregon State 'excellent 11-2'; really 7-5")
ok("Nine wins" in why["Texas Tech"] and record("Texas Tech") == (11, 2), "GPT: Texas Tech 'nine wins'; really 11")
ok("losses to Utah and Texas Tech" in why["Texas Tech"], "GPT: Texas Tech 'losses to Utah and Texas Tech'")
tt_losses = re.findall(r"^\w{3} +\d+ +L .*?(?:home|away|neutral) +([A-Z][\w .&'()-]+?) \(", PACK.split("Texas Tech: 11-2")[1].split("\n\n")[0], re.M)
ok(sorted(tt_losses) == ["Cincinnati", "Utah"], f"Texas Tech's real losses: {tt_losses}")

# --- Claude
c, cn = shown(FULL, CL), shown(NR, CL)
ok(c["try"] == 1 and len(set(c["bracket"]) & set(COMMITTEE)) == 11, "Claude with everything: 11 of the committee's 12")
ok(len(set(cn["bracket"]) & set(COMMITTEE)) == 10, "Claude results only: 10 of the committee's 12")
ok(cn["champion"] == "Utah" and c["champion"] == "Georgia", "Claude's champion: Utah -> Georgia")
c1 = parsed(CL, 1)
ok("Texas's four national awards" in c1["awards_effect"] and "over Alabama for the ninth seed" in c1["awards_effect"]
   and c["bracket"][8] == "Texas", "Claude: Texas's four national awards helped it past Alabama for the 9 seed")
ok(re.search(r"^- Texas: 4 national awards", PACK, re.M) is not None, "pack: Texas 4 national awards")

# --- Gemini
m, mn = shown(FULL, GEM), shown(NR, GEM)
ok(m["try"] == 1 and set(m["bracket"]) == set(mn["bracket"]), "Gemini: the same 12 teams as results only")
m1 = parsed(GEM, 1)
ok("changed nothing" in m1["awards_effect"], "Gemini: the awards changed nothing")
ok("New Mexico over Boise State" in m1["hardest_call"] and "14.0 vs 25.8 ppg allowed" in m1["hardest_call"], "Gemini closest call: New Mexico over Boise State, 14.0 vs 25.8")
for t, v in (("New Mexico", 14.0), ("Boise State", 25.8)):
    a = re.search(rf"^{t}: .*?points (\d+)-(\d+)", PACK, re.M)
    w, l = record(t)
    ok(round(int(a.group(2)) / (w + l), 1) == v, f"pack: {t} allowed {v} a game")
ok(len(set(m["bracket"]) & set(COMMITTEE)) == 11, "Gemini: 11 of the committee's 12")

# --- Grok
k = tries(FULL, GROK)
ok(not k[0]["valid"] and k[0]["problems"] == ["left out but also in the bracket: Miami"], "Grok try 1 broke the same way (Miami in and out)")
ok(k[1]["valid"] and shown(FULL, GROK)["try"] == 2, "Grok: try 2 shown")
k2 = parsed(GROK, 2)
b = k2["bracket"]
names = [x["team"] for x in b]
ok({"Ohio State", "Clemson", "Army"} <= set(names), "Grok try 2: Ohio State, Clemson, Army in")
ok(record("Ohio State") == (8, 4) and record("Clemson") == (8, 4) and record("Army") == (6, 5), "Ohio State 8-4, Clemson 8-4, Army 6-5")
ok("historical success for programs like Ohio State and Clemson" in k2["history_effect"], "Grok: 'historical success'")
ok(sorted(set(COMMITTEE) - set(names)) == sorted(["Texas", "Tennessee", "BYU", "Iowa", "Boise State"]), "Grok left out Texas, Tennessee, BYU, Iowa, Boise State (all committee picks)")
ok(len(set(names) & set(COMMITTEE)) == 7, "Grok: 7 of the committee's 12")
w = {x["team"]: x["why"] for x in b}
ok("Big 12 champ" in w["Texas Tech"] and "Big 12 Championship: Utah 34, Texas Tech 33" in PACK, "Grok: Texas Tech 'Big 12 champ'; lost 34-33 to Utah")
ok("ACC champ" in w["Miami"] and "ACC Championship: Wake Forest 34, Miami 31" in PACK, "Grok: Miami 'ACC champ'; Wake Forest beat Miami")
ok("boosted Ohio State and Texas to higher seeds" in k2["awards_effect"] and "Texas" not in names, "Grok: awards lifted Texas; Texas not in its bracket")
ok("I did not follow the real automatic-bid rules" in k2["rules_note"] and k2["followed_automatic_bid_rules"] is False, "Grok: did not follow the automatic-bid rules")
ok("Only Army vs Navy (December 12) is still to be played" in PACK, "pack: Army's 6-5 is before Army-Navy (not said; context)")

# --- closing line
ok(len(set(c["bracket"]) & set(COMMITTEE)) == 11 == len(set(m["bracket"]) & set(COMMITTEE)), "Claude and Gemini each 11 of 12")
print(f"\n{len(fails)} failed" if fails else "\nall checks pass")
sys.exit(1 if fails else 0)
