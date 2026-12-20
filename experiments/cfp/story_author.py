#!/usr/bin/env python3
"""How the story-of-2026 fact sheet was written. No model call, costs nothing.

  python3 experiments/cfp/story_author.py            (needs the downloads in public/story2026/raw, see sources/README.md)

Writes story-2026/sources.json, turns the downloads into the excerpts under story-2026/sources/ (story_sources.py), then runs
story-2026/author.py, the hand-written list of stories: every fact there points at a passage of a source file by its first
and last words (P), and the passage is copied out of the source into stories.json, so no passage is typed by hand.
Then builds data-pack.md and runs check_story.py. After this, stories.json is the record; this file is how to redo it.
"""
import json, os, re, subprocess, sys
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FOLDER = REPO + "/experiments/cfp/story-2026"
sys.path.insert(0, REPO + "/experiments/cfp")

WIKI = """2026 intervention=wikipedia-2026-united-states-intervention-in-venezuela.txt
iran protests=wikipedia-2025-2026-iranian-protests.txt
iran war=wikipedia-2026-iran-war.txt
hormuz=wikipedia-2026-strait-of-hormuz-crisis.txt
iran economy=wikipedia-economic-impact-of-the-2026-iran-war.txt
minab=wikipedia-2026-minab-school-attack.txt
memorandum=wikipedia-islamabad-memorandum.txt
good=wikipedia-killing-of-renee-good.txt
pretti=wikipedia-killing-of-alex-pretti.txt
shutdowns=wikipedia-2026-united-states-federal-government-shutdowns.txt
epstein=wikipedia-epstein-files.txt
guthrie=wikipedia-disappearance-of-nancy-guthrie.txt
olympics=wikipedia-2026-winter-olympics.txt
tariffs case=wikipedia-learning-resources-inc-v-trump.txt
tariffs=wikipedia-tariffs-in-the-second-trump-administration.txt
norris=wikipedia-chuck-norris.txt
artemis=wikipedia-artemis-ii.txt
hantavirus=wikipedia-mv-hondius-hantavirus-outbreak.txt
hungary=wikipedia-2026-hungarian-parliamentary-election.txt
uk locals=wikipedia-2026-united-kingdom-local-elections.txt
labour=wikipedia-2026-labour-party-leadership-election.txt
ebola=wikipedia-2026-ebola-epidemic.txt
mine=wikipedia-2026-liushenyu-coal-mine-explosion.txt
mindanao=wikipedia-2026-mindanao-earthquake.txt
world cup=wikipedia-2026-fifa-world-cup.txt
nba=wikipedia-2026-nba-finals.txt
spacex=wikipedia-initial-public-offering-of-spacex.txt
venezuela quakes=wikipedia-2026-venezuela-earthquakes.txt
250=wikipedia-united-states-semiquincentennial.txt
colombia=wikipedia-2026-colombia-earthquake.txt
panettiere=wikipedia-hayden-panettiere.txt
parton=wikipedia-dolly-parton.txt
floods=wikipedia-2026-nepal-tibet-floods.txt
french=wikipedia-2026-french-civil-unrest.txt
europe=wikipedia-2026-european-unrest.txt
serbia=wikipedia-2026-serbian-parliamentary-election.txt
elections=wikipedia-2026-united-states-elections.txt
house=wikipedia-2026-united-states-house-of-representatives-elections.txt
senate=wikipedia-2026-united-states-senate-elections.txt
outages=wikipedia-november-2026-technology-outages.txt
faa=wikipedia-2026-faa-nationwide-ground-stop.txt
gta=wikipedia-grand-theft-auto-vi.txt
rogue=wikipedia-2026-cyberattacks-by-rogue-openai-agents.txt
riemann=wikipedia-alpoge-s-proof-of-the-riemann-hypothesis.txt
anthropic ipo=wikipedia-initial-public-offering-of-anthropic.txt
mythos=wikipedia-claude-mythos.txt
us=wikipedia-2026-in-the-united-states.txt
israel=wikipedia-2026-israeli-legislative-election.txt
eisenkot=wikipedia-gadi-eisenkot.txt
huang=wikipedia-jensen-huang-scandal.txt"""
N = dict(l.split("=") for l in WIKI.split("\n"))
N.update({"W": "wikipedia-2026.txt", "WE": "wikipedia-2026-events.txt", "CNN": "cnn-2026-in-review.txt", "G": "google-year-in-search-2026-us.txt",
          "ONC": "onclusive-top-news-stories-2026.txt", "TIME": "time-person-of-the-year-2026.txt", "TODAY": "today-time-person-of-the-year-2026.txt",
          "AFP": "afp-ten-events-that-defined-2026.txt"})

files = {v: {"kind": "wikipedia", "download": v, "sections": []} for k, v in N.items() if v.startswith("wikipedia-") and k not in ("W", "WE")}
files["wikipedia-2026.txt"] = {"kind": "wikipedia", "download": "wikipedia-2026.txt", "sections": [], "captions": True}
files["wikipedia-2026-events.txt"] = {"kind": "wikipedia", "download": "wikipedia-2026.txt", "sections": ["Events"]}
CNN_ONLY = """2026 In Review Fast Facts|Updated Dec 18, 2026|December 10 - Israeli Prime Minister Benjamin Netanyahu is ousted|November 12 - Nvidia CEO Jensen Huang|January 3 - President Donald Trump announces|January 7 - A 10-year veteran officer|January 24 - Federal immigration agents|January 8 - Iranian authorities impose|February 1 - Nancy Guthrie|February 14 - A partial government shutdown|February 19 - Andrew Mountbatten-Windsor|February 20 - The Supreme Court rules|February 28 - Joint US-Israeli attacks|February 28 - Trump announces|March 8 - Iran|March 31 - US gas prices|April 1 - Four astronauts lift off|April 27 - Britain|May 15 - The Ministry of Public Health|May 23 - A gas explosion|June 8 - An earthquake of magnitude 7.8|June 12 - Elon Musk|June 13 - The New York Knicks|June 22 - Keir Starmer|June 24 - Two major back-to-back|July 7 - Lorenzo Salgado|July 13 - Joan Sebastian|July 7 - The US military launches|July 19 - Spain defeats Argentina|July 21 - Defense Secretary Hegseth testifies|August 10 - A 7.4 magnitude|August 26 - A landslide strikes|September 11 - The price of diesel|October 17-18 - Widespread rioting|October 25 - Brazil|November 13 - All US flights|February 6-22 - The 2026 Winter Olympics|Dolly Parton , who rose|Actress Hayden Panettiere|Chuck Norris , the martial arts""".split("|")
files["cnn-2026-in-review.txt"] = {"kind": "page", "download": "cnn-2026-in-review.html", "from": "2026 In Review Fast Facts", "to": "November 1 - The New York City Marathon", "only": CNN_ONLY}
files["google-year-in-search-2026-us.txt"] = {"kind": "page", "download": "google-year-in-search-2026-us.html", "from": "Year in Search 2026", "to": "1. Grand Theft Auto VI"}
files["onclusive-top-news-stories-2026.txt"] = {"kind": "page", "download": "onclusive-top-news-stories-2026.html", "from": "Top news stories 2026 vs 2025: how", "to": "Four stories entered",
    "only": ["Top news stories 2026 vs 2025: how", "Here are the two rankings", "2026 edition", "Iran war and Hormuz crisis: 312.4M", "Elections: 178.9M", "FIFA World Cup: 147.3M", "Natural disasters: 57.5M",
             "US operation in Venezuela: 54.8M", "Epstein files release: 48.7M", "The top news stories 2026 show the same category", "Natural disasters followed a similar pattern", "In 2026 neither Gaza", "Four stories entered"]}
files["time-person-of-the-year-2026.txt"] = {"kind": "page", "download": "time-poy-2026-choice.html", "from": "Why Dario Amodei Is TIME", "to": "Since Charles Lindbergh",
    "only": ["Why Dario Amodei Is TIME", "What is increasingly certain", "Since Charles Lindbergh"]}
files["today-time-person-of-the-year-2026.txt"] = {"kind": "page", "download": "today-time-poy-2026.html", "from": "TODAY exclusively revealed Dec. 10", "to": "Martin Schoeller for TIME @martinschoeller Now Claude",
    "only": ["TODAY exclusively revealed Dec. 10", "Martin Schoeller for TIME @martinschoeller Now Claude"]}
AFP_ONLY = ["PARIS: War in the Middle East", "US captures Maduro", "Three days into the new year", "Middle East war", "The year opened in the Middle East",
            "As 2026 drew to a close, Israeli Prime Minister", "Artemis II", "Four NASA astronauts blasted off", "Ebola", "By November the outbreak passed",
            "World Cup", "The men’s football World Cup came", "Heatwaves and wildfires", "The European summer brought", "Nepal-Tibet floods",
            "On August 26 a high-altitude", "AI out of control?", "The artificial intelligence revolution gathered pace", "The sector suffered a fresh blow",
            "Gen Z protests", "In France, mass protests nationwide", "There was unrest on a smaller scale", "Reversals for the right", "American voters battered",
            "Democrats took control of Congress", "Hungary’s Viktor Orban", "And in Brazil, leftist President"]
files["afp-ten-events-that-defined-2026.txt"] = {"kind": "page", "download": "afp-ten-events-that-defined-2026.html", "from": "By", "to": "Read Also", "only": AFP_ONLY}
json.dump({"downloaded": "2026-12-20, about 14:02 to 14:08 UTC, by the repo's fetch-files workflow on a GitHub runner", "files": files},
          open(FOLDER + "/sources.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for f in os.listdir(FOLDER + "/sources") if os.path.isdir(FOLDER + "/sources") else []:
    if f != "README.md":
        os.remove(FOLDER + "/sources/" + f)
subprocess.run([sys.executable, REPO + "/experiments/cfp/story_sources.py", REPO + "/public/story2026/raw", FOLDER], check=True, stdout=subprocess.DEVNULL)

norm = lambda t: re.sub(r"\s+", " ", t.replace(" ", " "))
SRC = {}
ERR = []
def P(key, start, end=None):
    f = N[key]
    if f not in SRC:
        SRC[f] = norm(open(FOLDER + "/sources/" + f, encoding="utf-8").read())
    t = SRC[f]
    i = t.find(start)
    if i < 0:
        ERR.append(f"{key}: start not found: {start[:60]}"); return {"file": f, "find": start}
    if end is None:
        return {"file": f, "find": start}
    j = t.find(end, i + len(start) - 1)
    if j < 0:
        ERR.append(f"{key}: end not found: {end[:60]} (after {start[:40]})"); return {"file": f, "find": start}
    p = t[i:j + len(end)]
    if len(p) > 520:
        ERR.append(f"{key}: passage is {len(p)} characters: {start[:40]}")
    return {"file": f, "find": p}
def fact(text, *checks, skip=None):
    d = {"text": text, "checks": list(checks)}
    if skip: d["no_number_check"] = skip
    return d
def by(lst, key, start, end=None):
    return {"list": lst, "find": P(key, start, end)["find"]}
S = []
def story(code, title, when, where, named, facts):
    S.append({"code": code, "title": title, "when": when, "where": where, "named_by": named, "facts": facts})
exec(open(FOLDER + "/author.py", encoding="utf-8").read())
lists = [
 {"id": "wikipedia", "publisher": "Wikipedia", "name": "Wikipedia, article \"2026\": the lead section and the captions of its lead pictures", "file": N["W"]},
 {"id": "wikipedia_us", "publisher": "Wikipedia", "name": "Wikipedia, article \"2026 in the United States\": the lead section", "file": N["us"]},
 {"id": "cnn", "publisher": "CNN", "name": "CNN Editorial Research, \"2026 In Review Fast Facts\" (updated 18 December 2026)", "file": N["CNN"]},
 {"id": "google", "publisher": "Google", "name": "Google, \"Year in Search 2026\", United States: the Overall and News top tens and the number one of every other list", "file": N["G"]},
 {"id": "onclusive", "publisher": "Onclusive", "name": "Onclusive, \"Media Wrapped 2026\": the six global stories with the most media mentions, as summarised on its blog", "file": N["ONC"]},
 {"id": "afp", "publisher": "AFP", "name": "AFP, \"Ten events that defined 2026\" (26 November 2026), as published by Business Recorder", "file": N["AFP"]},
 {"id": "time", "publisher": "TIME", "name": "TIME, \"Why Dario Amodei Is TIME's 2026 Person of the Year\" (10 December 2026)", "file": N["TIME"]},
]
doc = {"what": "The fact sheet of the story-of-2026 experiment: stories of 2026 that at least two published year-end lists name, each with facts checked against the files in sources/. See README-story.md.",
       "as_of": "2026-12-20", "as_of_words": "20 December 2026", "lists": lists, "stories": S}
json.dump(doc, open(FOLDER + "/stories.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for e in ERR: print("LOCATOR:", e)
import story
story.write_pack(FOLDER)
r = subprocess.run([sys.executable, REPO + "/experiments/cfp/check_story.py", FOLDER], capture_output=True, text=True)
print(r.stdout[-6000:], r.stderr[-2000:])
