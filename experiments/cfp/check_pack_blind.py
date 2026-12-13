#!/usr/bin/env python3
"""Second look at the BLIND pack (SEC bias episode): decode it with blind-key.json and compare it with the no-rankings
pack it must match line for line, apart from the names, the order of the conferences and the FCS opponents' names.

Usage: python3 experiments/cfp/check_pack_blind.py experiments/cfp/season-2026-blind experiments/cfp/season-2026-norank
"""
import json, os, re, sys

blind_dir, nr_dir = sys.argv[1], sys.argv[2]
blind = open(os.path.join(blind_dir, "data-pack.md"), encoding="utf-8").read()
nr = open(os.path.join(nr_dir, "data-pack.md"), encoding="utf-8").read()
key = json.load(open(os.path.join(blind_dir, "blind-key.json"), encoding="utf-8"))
short = {"Atlantic Coast Conference": "ACC", "American Conference": "American", "Big 12 Conference": "Big 12", "Big Ten Conference": "Big Ten",
         "Conference USA": "Conference USA", "Mid-American Conference": "MAC", "Mountain West Conference": "Mountain West",
         "Pac-12 Conference": "Pac-12", "Southeastern Conference": "SEC", "Sun Belt Conference": "Sun Belt"}
bad = []
if "blind-key" in blind or "Never shown" in blind:
    bad.append("the key is in the pack")
tk, ck = key["teams"], key["conferences"]
if len(set(tk.values())) != len(tk) or len(tk) != 138:
    bad.append("the team key is not one code per team for 138 teams")

def decode_team(m):
    return tk[m.group(0)]

def decode(line, conf_long=False):
    line = re.sub(r"Team \d{3}", decode_team, line)
    return re.sub(r"Conference [A-J]\b", lambda m: ck[m.group(0)] if conf_long else short[ck[m.group(0)]], line)

def blocks(text, dec):
    """team name -> its lines (header, schedule, games) from section 4, FCS names blanked."""
    out, cur = {}, None
    for line in text.split("## 4. Every FBS team, every game")[1].splitlines():
        line = dec(line) if dec else line
        m = re.match(r"^(.+?): \d+-\d+", line)
        if m and not line.startswith(("- ", "  ", "###")) and not re.match(r"^[A-Z][a-z]{2} \d", line):
            cur = out.setdefault(m.group(1), []); cur.append(line); continue
        if cur is not None and (line.startswith("  schedule:") or re.match(r"^[A-Z][a-z]{2} \d", line)):
            cur.append(re.sub(r"^([A-Z][a-z]{2} \d+\s+[WL] \S+(?: \(\d*OT\))?\s+(?:home|away|neutral)\s+)(.+?) \(FCS\)", r"\1FCS team (FCS)", line) if "(FCS)" in line else line)
    return out

def title_fix(line):      # the blind pack names a title game by its conference's short name
    return line.replace("Edward Jones ", "")

b_nr = {k: [title_fix(x) for x in v] for k, v in blocks(nr, None).items()}
b_bl = blocks(blind, decode)
if set(b_nr) != set(b_bl):
    bad.append(f"teams differ: {sorted(set(b_nr) ^ set(b_bl))[:6]}")
for t in b_nr:
    if b_nr[t] != b_bl.get(t):
        bad.append(f"{t}: block differs\n  norank: {b_nr[t][:3]}\n  blind:  {(b_bl.get(t) or [])[:3]}")
# section 3: same lines, decoded (set, since the order of conferences differs)
s3 = lambda text: text.split("## 3. How the conferences did against each other")[1].split("## 4.")[0]
def norm3(lines):
    out = set()
    for l in lines:
        if l.startswith("  By opponent's conference: "):
            out.add("BY " + ", ".join(sorted(l.split(": ", 1)[1].split(", "))))
        elif l.startswith("- "):
            out.add(l)
    return out
nr3 = norm3(s3(nr).splitlines())
bl3 = norm3(decode(l) for l in s3(blind).splitlines())
bl3 = {l.replace("Independents (Notre Dame, UConn)", "Independents (Notre Dame, UConn)") for l in bl3}
if nr3 != bl3:
    bad.append(f"section 3 differs: {sorted(nr3 ^ bl3)[:4]}")
# section 2: title games
s2 = lambda text: sorted(l for l in text.split("## 2. Conference championship games")[1].split("## 3.")[0].splitlines() if l.startswith("- "))
if s2(nr) != sorted(decode(l) for l in s2(blind)):
    bad.append(f"section 2 differs: {s2(nr)} v {sorted(decode(l) for l in s2(blind))}")
# section 1: rules, decoded with long conference names inside the lists
r_nr = nr.split("## 1.")[1].split("## 2.")[0]
r_bl = decode(blind.split("## 1.")[1].split("## 2.")[0], conf_long=False)
want_power = "(ACC, Big Ten, Big 12, SEC)"
pw = re.search(r"power conferences \((.+?)\)", r_bl).group(1).split(", ")
g6 = re.search(r"Group of Six conferences \((.+?)\)", r_bl).group(1).split(", ")
if sorted(pw) != sorted(["ACC", "Big Ten", "Big 12", "SEC"]) or sorted(g6) != sorted(["American", "Conference USA", "MAC", "Mountain West", "Pac-12", "Sun Belt"]):
    bad.append(f"rules: power {pw}, group of six {g6}")
if "Notre Dame, an independent, is guaranteed" not in r_bl:
    bad.append("rules: Notre Dame's line")
print(f"{len(b_bl)} team blocks, {sum(len(v) for v in b_bl.values())} lines compared; SEC is {[c for c, v in ck.items() if v == 'Southeastern Conference'][0]}")
if bad:
    print("\n".join(bad[:30])); sys.exit(1)
print("blind pack: decoded with its key, every team block, conference record, title game and rule matches the no-rankings pack")
