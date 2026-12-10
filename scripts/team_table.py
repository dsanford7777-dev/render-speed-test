#!/usr/bin/env python3
"""Writes src/videos/shared/teams.ts: one colour-and-initials entry per team the football episodes can name.

Sources (no guessing):
  - src/videos/shared/sources/espn-team-colours.csv : ESPN's own team list (site.api.espn.com .../teams, fetched
    Dec 10 2026): id, location, abbreviation, color, alternateColor, for every college team and the 32 NFL teams.
  - experiments/cfp/season-2026/teams.csv : the 138 FBS teams of the 2026 season under the names our episodes use.
  - KIT below: the 14 playoff teams' colours as already shown in published episodes (src/videos/cfp/spaint.ts TEAMS);
    kept so a team looks the same from one video to the next.
Letters are plain initials worked out by rule (see letters()), never a team's own letterform or logo.
Run: python3 scripts/team_table.py            (rewrites teams.ts; --raw DIR first rebuilds the CSV from ESPN's raw JSON)
"""
import csv, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src/videos/shared/sources/espn-team-colours.csv")
OUT = os.path.join(ROOT, "src/videos/shared/teams.ts")

if "--raw" in sys.argv:
    raw = sys.argv[sys.argv.index("--raw") + 1]
    rows = {}
    for f, lg in (("espn-cfb-teams-all.json", "cfb"), ("espn-cfb-teams-fbs.json", "cfb"), ("espn-nfl-teams.json", "nfl")):
        for t in json.load(open(os.path.join(raw, f), encoding="utf-8"))["sports"][0]["leagues"][0]["teams"]:
            t = t["team"]
            rows[(lg, t["id"])] = [lg, t["id"], t["location"], t.get("name", ""), t.get("abbreviation", ""), (t.get("color") or "").lower(), (t.get("alternateColor") or "").lower()]
    with open(SRC, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh); w.writerow(["league", "espn_id", "location", "nickname", "abbreviation", "colour", "colour2"])
        for k in sorted(rows, key=lambda k: (k[0], rows[k][2])): w.writerow(rows[k])

# the 14 playoff teams as published episodes already show them (bar colour, text colour)
KIT = {"Georgia": ("ba0c2f", "ffffff"), "Utah": ("be0000", "ffffff"), "Notre Dame": ("0c2340", "e8c14a"), "Wake Forest": ("2c2a29", "ceb888"),
       "Texas": ("bf5700", "ffffff"), "Tennessee": ("ff8200", "16121a"), "Miami": ("005030", "f47321"), "BYU": ("002e5d", "ffffff"),
       "Indiana": ("990000", "f6eedc"), "Texas Tech": ("cc0000", "ffffff"), "Iowa": ("16121a", "ffcd00"), "Boise State": ("0033a0", "ff7a2a"),
       "USC": ("990000", "ffc72c"), "Alabama": ("9e1b32", "ffffff")}
# initials the rule gets wrong (the name the school goes by)
LETTERS = {"Texas A&M": "A&M", "Ole Miss": "OM", "Miami (OH)": "M", "Hawai'i": "H", "Sacramento State": "SAC", "Fresno State": "FS",
           "Texas State": "TXST", "UConn": "UCONN", "UL Monroe": "ULM", "Massachusetts": "UMASS", "Pittsburgh": "PITT", "California": "CAL"}

def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def contrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
def fg_for(col, alt):
    """the text colour on `col`: the team's second colour when it reads (contrast 3 or more), else white or near-black"""
    if alt and contrast(col, alt) >= 3: return alt
    return "ffffff" if contrast(col, "ffffff") >= contrast(col, "16121a") else "16121a"
def letters(name, abbr):
    if name in LETTERS: return LETTERS[name]
    words = name.replace("(", " ").replace(")", " ").split()
    if name.upper() == name and len(words) == 1: return name                      # BYU, LSU, UCLA
    if words[-1] == "State": return "".join(w if w.upper() == w else w[0] for w in words[:-1]).upper() + "SU"  # Ohio State -> OSU, NC State -> NCSU
    if len(words) == 1: return name[0].upper()                                      # Utah -> U
    if len(abbr) == 3 and (abbr[0] == "U" or abbr[2] == "U"): return abbr          # ECU, UNC, WKU (ESPN's own)
    return "".join(w[0] for w in words).upper()                                     # Notre Dame -> ND

espn = {(r["league"], r["espn_id"]): r for r in csv.DictReader(open(SRC, encoding="utf-8"))}
teams = []
for r in csv.DictReader(open(os.path.join(ROOT, "experiments/cfp/season-2026/teams.csv"), encoding="utf-8")):
    e = espn[("cfb", r["espn_id"])]
    col, alt, src = e["colour"], e["colour2"] or "ffffff", "espn"
    if not col: sys.exit(f"no colour for {r['team']}")
    fg = fg_for(col, alt)
    if r["team"] in KIT: col, fg = KIT[r["team"]]; src = "kit"; alt = fg if contrast(col, alt) < 1.6 else alt
    teams.append((r["team"], "cfb", e["abbreviation"], letters(r["team"], e["abbreviation"]), col, alt, fg, src, e["nickname"]))
for (lg, _), e in sorted(espn.items(), key=lambda kv: kv[1]["location"] + kv[1]["nickname"]):
    if lg != "nfl": continue
    name = f"{e['location']} {e['nickname']}"
    teams.append((name, "nfl", e["abbreviation"], e["abbreviation"], e["colour"], e["colour2"] or "ffffff", fg_for(e["colour"], e["colour2"]), "espn", e["nickname"]))

L = ["// GENERATED by scripts/team_table.py: do not edit by hand (change the script or its sources and run it again).",
     "// One entry per team a football episode can name: the 138 FBS teams of the 2026 season (under the names our data",
     "// packs use) and the 32 NFL teams. Colours are ESPN's own team colours (sources/espn-team-colours.csv), except the 14",
     "// playoff teams, which keep the colours published episodes already show (src: \"kit\"). `letters` are plain initials",
     "// set in our own type: never a team's logo, wordmark, mascot or letterform (Daniel, Dec 10 2026).",
     "export type TeamKit = { name: string; league: \"cfb\" | \"nfl\"; /** ESPN's abbreviation */ abbr: string; /** plain initials for caps, chests, flags and signs */ letters: string;",
     "  /** main colour (shirts, caps, end zones) */ col: string; /** second colour (collars, trim, stripes) */ alt: string; /** text that reads on `col` */ fg: string; src: \"espn\" | \"kit\"; /** the nickname, for looking a team up (\"Browns\"); never shown as a wordmark */ nick: string };",
     "export const TEAM_KITS: Record<string, TeamKit> = {"]
for n, lg, ab, le, col, alt, fg, src, nick in teams:
    L.append(f"  {json.dumps(n, ensure_ascii=False)}: {{ name: {json.dumps(n, ensure_ascii=False)}, league: \"{lg}\", abbr: \"{ab}\", letters: \"{le}\", col: \"#{col}\", alt: \"#{alt}\", fg: \"#{fg}\", src: \"{src}\", nick: {json.dumps(nick)} }},")
L += ["};",
      "/** other spellings a data pack or a script may use */",
      "const ALIAS: Record<string, string> = { \"Miami (FL)\": \"Miami\", \"Hawaii\": \"Hawai'i\", \"San Jose State\": \"San José State\", \"UMass\": \"Massachusetts\", \"Pitt\": \"Pittsburgh\", \"Cal\": \"California\",",
      "  \"Appalachian State\": \"App State\", \"Mississippi\": \"Ole Miss\", \"Louisiana-Monroe\": \"UL Monroe\", \"Southern California\": \"USC\", \"Connecticut\": \"UConn\", \"Sam Houston State\": \"Sam Houston\" };",
      "const NEUTRAL = (name: string): TeamKit => ({ name, league: \"cfb\", abbr: name.slice(0, 4).toUpperCase(), letters: name.split(/\\s+/).map((w) => w[0]).join(\"\").toUpperCase().slice(0, 4), col: \"#4a4f5a\", alt: \"#d8dadf\", fg: \"#ffffff\", src: \"kit\", nick: \"\" });",
      "/** a team's kit by name (\"Utah\", \"Ohio State\", \"Cleveland Browns\", or an NFL nickname: \"Browns\"); a year in front is ignored",
      " *  (\"2017 Alabama\"). An unknown name gets plain grey and its initials, and `known` is false: check the spelling. */",
      "export const teamKit = (name: string): TeamKit & { known: boolean } => {",
      "  const n = name.replace(/^\\d{4}\\s+/, \"\").trim(), k = TEAM_KITS[n] ?? TEAM_KITS[ALIAS[n] ?? \"\"] ?? Object.values(TEAM_KITS).find((t) => t.league === \"nfl\" && t.nick === n);",
      "  return k ? { ...k, known: true } : { ...NEUTRAL(n), known: false };",
      "};", ""]
open(OUT, "w", encoding="utf-8").write("\n".join(L))
print(len(teams), "teams ->", os.path.relpath(OUT, ROOT))
