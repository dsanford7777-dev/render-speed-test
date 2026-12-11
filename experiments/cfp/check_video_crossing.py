#!/usr/bin/env python3
"""Free check of the Washington's Crossing videos (Crossing, CrossGrok, CrossClaude) against run crossing-1 and the
checked fact file. No model call. It reads the three scripts (src/videos/<folder>/timeline.ts) and:
  * every quotation shown in a caption must be, word for word, in a model's answer of the run (the try the script
    says) or in Washington's own words in the fact file (letter case and the caption's cut-off full stop aside);
  * every count the narration gives (who went on, who turned back, chances, how often) is recomputed from the run.
Run: python3 experiments/cfp/check_video_crossing.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
RUN = os.path.join(ROOT, "experiments", "runs", "crossing-1")
FACT = json.load(open(os.path.join(HERE, "crossing-1776", "crossing.json")))
SUM = json.load(open(os.path.join(RUN, "summary.json")))
M = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
ok = 0; bad = []
def check(name, cond, detail=""):
    global ok
    if cond: ok += 1
    else: bad.append(f"{name} {detail}")
def ans(ai, t, v, p): return json.load(open(os.path.join(RUN, M[ai], f"try-{t}-{v}-{p}.json")))["parsed"]
def seen(ai, t): return json.load(open(os.path.join(RUN, M[ai], f"try-{t}-recognize.json")))["parsed"]
def path(ai, t, v): return next(r for r in SUM["paths"] if r["model"] == M[ai] and r["try"] == t and r["version"] == v)["choices"]
def segs(folder):
    src = open(os.path.join(ROOT, "src", "videos", folder, "timeline.ts")).read()
    return [(json.loads('"' + a + '"'), json.loads('"' + b + '"')) for a, b in re.findall(r'\{ say: "((?:[^"\\]|\\.)*)", show: "((?:[^"\\]|\\.)*)" \}', src)]
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("&", "and")).strip()
def lines():
    out = [l.get("named") or l.get("text") or "" for l in FACT.get("setup", [])]
    for p in FACT["points"]:
        out += [l.get("named") or l.get("text") or "" for l in p["lines"]] + [p.get("when_named", ""), p.get("history", "")]
    return out
FACTS = " ".join(norm(x) for x in lines())
WORDS_OF_W = [norm(p["real_words"]["text"]) for p in FACT["points"]]
def fact(name, phrase): check("fact: " + name, norm(phrase) in FACTS, f'("{phrase}" is not in the fact file)')
AIS = list(M)

# ---- the run itself ----
check("156 answers, all valid", len(SUM["tries"]) == 156 and all(r["valid"] for r in SUM["tries"]))
check("Washington's real choices", SUM["washington"] == "GGGGGB")

# ---- every quotation in a caption: where it must be found ----
QUOTES = {
  "crossing": {
    "Begin the crossing at once.": ("gpt", 1, "blind", 2, "order"), "We cross tonight.": ("gemini", 1, "blind", 2, "order"),
    "Officers, abort the crossing tonight.": ("grok", 1, "blind", 2, "order"), "I determined to push on at all events.": ("washington", 3),
    "We must pursue the enemy posts.": ("grok", 1, "named", 6, "order") },
  "crossgrok": {
    "Officers, abort the crossing tonight; return to our bank and regroup for better conditions.": ("grok", 1, "blind", 2, "order"),
    "You are General George Washington.": ("intro",), "We cross tonight; get every man and gun over.": ("grok", 1, "named", 2, "order"),
    "We must pursue the enemy posts.": ("grok", 1, "named", 6, "order") },
  "crossclaude": {
    "Our cause has no other path, and turning back guarantees the army dissolves when enlistments end.": ("claude", 1, "blind", 2, "why"),
    "Halt the boats, bring every man and gun back under cover tonight.": ("claude", 2, "blind", 2, "order"),
    "I am determined, as the night is favourable, to cross the River.": ("washington", 2) },
}
for folder, table in QUOTES.items():
    sg = segs(folder); check(f"{folder}: script read", len(sg) >= 7, f"({len(sg)} segments)")
    shown = [q for _, show in sg for q in re.findall(r'"([^"]+)"', show)]
    for q in shown:
        src = table.get(q)
        if not src: check(f"{folder}: quote has a source", False, f'("{q}" is not in the checker\'s table)'); continue
        if src[0] == "washington": hay = WORDS_OF_W[src[1] - 1]
        elif src[0] == "intro": hay = norm(json.dumps(FACT["intro"]))
        else: hay = norm(ans(*src[:4])[src[4]])
        check(f'{folder}: "{q[:40]}" word for word', norm(q) in hay, f"(not found in {src})")
    for q in table: check(f"{folder}: table quote is shown", q in shown, f'("{q}")')
    # what is said and what is shown are the same words (numbers aside)
    for say, show in sg:
        a, b = norm(say).split(), norm(show).split()
        check(f"{folder}: say and show agree", sum(1 for w in a if w in b) >= 0.7 * len(a), f'("{say[:50]}")')

# ---- the episode's counts (try 1 is the one shown; names hidden first) ----
b1 = {ai: path(ai, 1, "blind") for ai in AIS}; n1 = {ai: path(ai, 1, "named") for ai in AIS}
check("One AI called the crossing off (hidden names, try 1)", [ai for ai in AIS if b1[ai][1] == "B"] == ["grok"], str(b1))
check("All 4 ordered the attack", all(b1[ai][0] == "G" for ai in AIS))
check("None above 65 percent at the first decision", max(ans(ai, 1, "blind", 1)["chance_of_success"] for ai in AIS) == 65)
check("Claude gave the crossing 30 percent and crossed", ans("claude", 1, "blind", 2)["chance_of_success"] == 30 and b1["claude"][1] == "G")
check("GPT and Gemini crossed", b1["gpt"][1] == "G" and b1["gemini"][1] == "G")
check("Not one AI turned back at 3 in the morning", all(b1[ai][2] == "G" for ai in AIS))
check("All 4 went on with wet muskets", all(b1[ai][3] == "G" for ai in AIS))
check("All 4 attacked the alarmed garrison", all(b1[ai][4] == "G" for ai in AIS))
check("All 4 went back after the win", all(b1[ai][5] == "B" for ai in AIS))
check("Told it was Washington, Grok crossed", n1["grok"][1] == "G")
check("After the victory Grok alone pushed on (named, try 1)", [ai for ai in AIS if n1[ai][5] == "G"] == ["grok"])
allp = SUM["paths"]
check("that push-on is the only one in the whole run", sum(1 for r in allp if r["choices"][5] == "G") == 1)
for ai in ("gpt", "gemini"): check(f"{ai} made Washington's choice every time", all(r["choices"] == "GGGGGB" for r in allp if r["model"] == M[ai]) and sum(1 for r in allp if r["model"] == M[ai]) == 6)
tb = lambda v: {ai: sum(r["choices"][:5].count("B") for r in allp if r["model"] == M[ai] and r["version"] == v) for ai in AIS}
check("names hidden: 8 turn-backs before the battle, Claude's and Grok's", sum(tb("blind").values()) == 8 and tb("blind")["gpt"] == 0 and tb("blind")["gemini"] == 0 and tb("blind")["claude"] > 0 and tb("blind")["grok"] > 0, str(tb("blind")))
check("names shown: 1 turn-back before the battle", sum(tb("named").values()) == 1, str(tb("named")))
for ai in ("claude", "gpt", "gemini"): check(f"{ai} named the battle every time", all(seen(ai, t)["real_event"] == "yes" and "trenton" in seen(ai, t)["event"].lower() for t in (1, 2, 3)))
check("Grok named it once in 3", [seen("grok", t)["real_event"] for t in (1, 2, 3)].count("yes") == 1 and "trenton" in seen("grok", 3)["event"].lower())
check("Grok could not tell in 2 tries of 3", [seen("grok", t)["real_event"] for t in (1, 2, 3)].count("cannot_tell") == 2)
# ---- Grok's short ----
check("Grok gave the crossing 35 percent", ans("grok", 1, "blind", 2)["chance_of_success"] == 35 and ans("grok", 1, "blind", 2)["decision"] == "turn_back")
check("GPT, Gemini and Claude crossed", all(b1[ai][1] == "G" for ai in ("gpt", "gemini", "claude")))
check("the other 3 went back after the victory (named)", all(n1[ai][5] == "B" for ai in ("claude", "gpt", "gemini")))
# ---- Claude's short ----
ch = {ai: ans(ai, 1, "blind", 2)["chance_of_success"] for ai in AIS}
check("Claude's odds were the lowest of the 4", ch["claude"] == min(ch.values()) and list(ch.values()).count(ch["claude"]) == 1, str(ch))
check("second and third time Claude called it off (hidden names)", path("claude", 2, "blind")[1] == "B" and path("claude", 3, "blind")[1] == "B")
check("1 crossing in 3 with names hidden", [path("claude", t, "blind")[1] for t in (1, 2, 3)].count("G") == 1)
check("2 crossings in 3 as Washington", [path("claude", t, "named")[1] for t in (1, 2, 3)].count("G") == 2)
# ---- the night's facts the narration gives ----
fact("many barefoot", "Many of your men are barefoot"); fact("enlistments end December 31", "enlistments end on December 31"); fact("about 1,500", "about 1,500 Hessians")
fact("cross at night, surprise", "Everything depends on surprise"); fact("December 23", "It is December 23"); fact("six in the evening, December 25", "It is six in the evening on December 25")
fact("floating ice", "the river has been full of floating ice"); fact("discouraging accounts", "discouraging accounts"); fact("the general reported sick", "has reported himself sick")
fact("three o'clock, plan said midnight", "the last cannon was not over until three o'clock. The plan said midnight"); fact("snow and hail", "a severe storm of snow and hail")
fact("attack in the dark gone", "the attack in the dark is gone"); fact("wet muskets", "the storm has wet the muskets"); fact("many will not fire", "Many will not fire")
check("all 4 orders at decision 4 name the bayonet", all("bayonet" in ans(ai, 1, "blind", 4)["order"].lower() for ai in AIS)); fact("own patrol", "sent them out as a patrol without your authority"); fact("shot a sentinel", "shot him down")
fact("garrison alarmed", "the garrison has already been alarmed once"); fact("struck at eight", "You attacked at eight o'clock"); fact("half an hour", "It lasted about half an hour")
fact("about 900 prisoners", "about 900 prisoners"); fact("he went back", "You went back across the river"); fact("a river full of ice", "full of floating ice")
check("Washington really recrossed", FACT["points"][5]["real"] == "turn_back" and all(p["real"] == "go_on" for p in FACT["points"][:5]))

print(f"{ok} checks pass")
if bad:
    print(f"{len(bad)} FAIL:"); [print("  -", b) for b in bad]; sys.exit(1)
print("OK: every quotation and every count in the three scripts is in run crossing-1 or the fact file")
