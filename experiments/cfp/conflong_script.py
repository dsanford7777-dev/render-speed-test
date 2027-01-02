#!/usr/bin/env python3
"""ConfLong (16:9, "Which conference is the toughest?"): the script, and the bowl numbers in it.
Show text (captions, digits) -> say text (what the voice reads). Every claim: src/videos/conflong/claims.md; check_video_conflong.py.
  python3 experiments/cfp/conflong_script.py [--write]     --write puts the lines into src/videos/conflong/timeline.ts
Markup: {say|show}. 31-3 is read "thirty-one and three"; write scores as "43 to 10".
TEST holds MADE-UP results for the bowls not played when this was written. A real result in bowls-2026/results.json or
picks-2026.json always wins over it; `--final` refuses to run while any TEST result is still in use. Read the bowl lines
(section "bowls" on) again by hand once the results are real: their wording was written for the test results."""
import csv, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
J = lambda p: json.load(open(os.path.join(HERE, p), encoding="utf-8"))
P4 = ("SEC", "Big Ten", "Big 12", "ACC")

TEST = {"B22": "Virginia Tech", "B23": "Arizona", "B24": "South Carolina", "B25": "Clemson", "B26": "Oregon", "B27": "Auburn", "B28": "Penn State",
        "B29": "Florida", "B30": "UCLA", "B31": "Ole Miss", "B32": "Missouri", "B33": "Oklahoma", "B34": "Memphis", "B35": "North Dakota State", "B36": "LSU",
        "QF-FIESTA": "Utah", "QF-COTTON": "Notre Dame", "QF-PEACH": "Georgia", "QF-ROSE": "Wake Forest"}

def conferences():
    short = J("season-2026/format.json")["conference_short"]
    return {t["team"]: short[t["conference"]] for t in csv.DictReader(open(os.path.join(HERE, "season-2026/teams.csv"), encoding="utf-8"))}

def postseason():
    """[(game id, winner, loser, score or None)] of every bowl and playoff game through the quarterfinals"""
    res, picks, out, test = J("bowls-2026/results.json"), J("picks-2026.json"), [], []
    for b in J("bowls-2026/bowls.json")["bowls"]:
        two, r = [t["team"] for t in b["teams"]], res.get(b["id"])
        w = r["winner"] if r else TEST[b["id"]]
        if not r: test.append(b["id"])
        assert w in two, (b["id"], w, two)
        out.append((b["id"], w, two[1 - two.index(w)], r["score"] if r else None))
    won = {}
    for g in picks["games"]:
        if g["round"] not in ("first round", "quarterfinal"): continue
        r = picks["results"].get(g["id"]); two = [won.get(g[k], g[k]) for k in "ab"]
        w = r["winner"] if r else TEST[g["id"]]
        if not r: test.append(g["id"])
        assert w in two, (g["id"], w, two)
        won[g["id"]] = w; out.append((g["id"], w, two[1 - two.index(w)], r["score"] if r else None))
    return out, test

def numbers():
    conf, (games, test) = conferences(), postseason()
    def r(a, against=None):
        W = sum(conf[w] == a and conf[l] != a and (against is None or conf[l] in against) for _, w, l, _ in games)
        L = sum(conf[l] == a and conf[w] != a and (against is None or conf[w] in against) for _, w, l, _ in games)
        return W, L
    return {"conf": conf, "games": games, "test": test, "r": r}

N = numbers(); r = N["r"]
wl = lambda t: f"{t[0]}-{t[1]}"
SEASON_P4 = {"SEC": (13, 3), "Big Ten": (4, 7), "Big 12": (5, 7), "ACC": (7, 12)}   # check_video_conflong.py counts these from games.csv
both = {c: tuple(a + b for a, b in zip(SEASON_P4[c], r(c, P4))) for c in P4}

LINES = [
# hook
"Which conference is the toughest in college football? We asked 4 AI models, 12 times. All 12 times, they said the SEC.",
"But the hardest schedule in the country? That went to a team that finished 3-9. And it isn't in the SEC. It's Purdue.",
"So we made the models argue against their own pick. Then the bowl games came, and the SEC had to prove it.",
# setup
"The 4 models: Claude, GPT, Grok and Gemini. Each one read all 901 games of this season, through the conference title games. So until we get to the bowls, every record is from before them.",
"No polls. No rankings. Nothing about who made the playoff. Just the scores.",
"The job was to rank all 10 conferences, from toughest to least tough. And each model had to decide for itself what tough means.",
"Each one answered 3 times. So that's 12 rankings.",
# the ranking
"The SEC was {first|1st}, 12 times out of 12. And the ACC was {fourth|4th}, 12 times out of 12. The fight is over everything else.",
"Start with the number every single answer used. Against FBS teams from outside the conference, the SEC went 31-3.",
"Nobody else was close. The Big 12 went 24-8. The Big Ten, 31-11. The ACC, 20-19.",
"The SEC played teams from all 9 of the other conferences. It had a winning record against every one of them.",
"We counted it one more way. Take the 4 power conferences, and only the games they played against each other.",
"The ACC went 7-12. The Big Ten, 4-7. The Big 12, 5-7. And the SEC went 13-3.",
"Only one of the 4 had a winning record. So the case for the SEC is real.",
# the case against
"But we also asked every model for the best argument against its own pick. And that's where it gets good.",
"GPT's first answer just wouldn't do it. We asked for the case against the SEC, and it gave us the SEC's record again.",
"The others found real holes. In 8 of the 12 answers, the hole had the same name. Utah.",
"Utah was 13-0. The only unbeaten team in the country. And it played one SEC team all season. Arkansas. Utah won, 43 to 10.",
"The SEC only lost 3 games like that all season. This was the worst one.",
"Hole number 2. The SEC's full record was 45-3. But Gemini pointed out that 14 of those wins were against FCS teams, from the division below.",
"That's true. It's also true of everybody. The 4 power conferences played 59 of those games, and won all 59.",
"Hole number 3, we found ourselves. Go back to those 13 wins over power conference teams. 5 of them were by 4 points or less.",
"Texas beat Ohio State by 1. Auburn beat Baylor by 1. Kentucky beat Louisville by 3, and so did Ole Miss. Vanderbilt beat NC State by 4.",
"Flip those 5 games, and 13-3 turns into 8-8. To be fair, the SEC lost a close one too. But that's how thin it was.",
"And hole number 4. The bottom of the league. Arkansas, Texas A&M and Vanderbilt all went 4-8. Claude used that against the SEC in its first answer.",
"So we looked it up. 4 SEC teams had losing records. Against FBS teams from outside the SEC, those 4 went 7-1.",
"The Big Ten had 4 losing teams too. Theirs went 3-6.",
"Texas A&M was 4-8, and it beat Arizona State by 28. So the bottom of the SEC isn't the problem.",
# number 2
"Now the real argument. Who's number 2?",
"8 answers said the Big 12. 4 said the Big Ten.",
"The case for the Big 12 is the top. Utah, 13-0. Texas Tech, 11-2. BYU, 10-2. Together, that's 34-4. The SEC's best 3, Georgia, Tennessee and Texas, were 32-6.",
"The case for the Big Ten is everybody else. 14 of its 18 teams won at least half their games.",
"And when they played each other, the Big Ten won 2 out of 3. Iowa beat Iowa State. Northwestern beat Colorado by 34. The Big 12's only win was Oklahoma State, over Oregon.",
"So why not the Big Ten? Part of it is that the record had some help. 11 of its 31 wins came against the MAC.",
"Ohio State beat Kent State, 59 to 3. But Michigan needed everything it had to beat Western Michigan, 13 to 12. And Rutgers lost to UMass.",
"Claude had a word for it. It said going 11-1 against the MAC \"pads it.\"",
"So take the MAC out. The Big Ten drops from 31-11 to 20-10. The Big 12, without the MAC, is 22-8.",
# the ACC
"If you're an ACC fan, this next part is for you. The ACC played the Big Ten 5 times this season. It won 4 of them.",
"And all 12 answers still put the ACC behind the Big Ten.",
"There are 2 reasons. First, the ACC went 1-8 against the SEC.",
"And second, look at who it beat. Rutgers, 3-9. Purdue, 3-9. Maryland, 4-8. Illinois, 6-6. That's not the part of the Big Ten anybody's afraid of.",
# what tough means
"But maybe {number one|number 1} is the wrong question. Tough can mean 3 different things. So we asked about all 3.",
"First. Whose best teams are the best? The SEC almost lost this one. 7 answers said the SEC. 5 said the Big 12. Gemini said the Big 12 every time.",
"Second. Which conference is hardest from top to bottom? This time the SEC did lose. The Big Ten got 6 votes. The Big 12 got 3. And the SEC got 3.",
"Think about that. Half of the answers said the Big Ten was the deepest conference in the country. The same Big Ten whose losing teams went 3-6. And not one answer made it number 1. Hey, real quick. If you're enjoying this, a subscribe really helps. Our next long one takes 16 of the greatest coaches ever, and asks if it was the coach or the school.",
"And third. Which team played the hardest schedule in the country? Half of the answers said Texas.",
"That's a good pick. Texas played 10 teams with winning records. Nobody in the country played more.",
"But Gemini picked a team that went 3-9. It picked it all 3 times. Purdue.",
"Look at this schedule. Wake Forest, 12-1. Notre Dame, 11-1. Indiana, 11-2. Iowa, 10-2. UCLA, 10-3. No other team had to play 5 teams with 10 wins.",
"So we checked all 138 teams. Add up the records of every FBS team on the schedule, and Purdue's opponents won 69% of their games. That's the most in the country. Texas was {seventh|7th}.",
"Some of those records come from the team's own games. Leave those out, and Purdue is still number 1. Texas moves up to {third|3rd}.",
"And Purdue took Wake Forest to double overtime. It lost by 2.",
# the swap
"There's one more way to test a conference. Don't rank it. Make somebody else play in it.",
"So in a second experiment, the same 4 models traded some teams. Utah, Indiana and Boise State each got an SEC team's schedule. Georgia went to the Big 12, Texas to the Big Ten, and Alabama to the Pac-12.",
"We got 10 usable answers. For real, the 3 new teams went a combined 32-4 in the regular season. In the SEC, the models had them at 27-9, on average.",
"The 3 SEC teams went the other way. From 30-6, to 34-2.",
"And look at the titles. The teams that left the SEC won their new conference 29 times out of 30. The teams that joined won the SEC 5 times out of 30. All 5 were Utah.",
"Those games never happened, so call it a guess. But it points the same way. In that guess, the SEC was the hardest place to win.",
# the smaller conferences
"Now, the smaller conferences have this argument too. Who's the best of the rest?",
"9 answers said the Mountain West. GPT said the Pac-12, all 3 times.",
"And GPT had something there. Those 2 conferences played each other 3 times. The Pac-12 won all 3.",
"But against the power conferences, the Pac-12 went 0-12. The Mountain West got one win. UNLV beat California.",
"And last place? 10 answers said the MAC. 2 said Conference USA.",
# bowls
"So that's what the models said. Then the real bowl games came, and none of the models had seen them.",
f"Start at the bottom. Conference USA played 5 bowl games. It lost all 5. The MAC went {wl(r('MAC'))}.",
f"Best of the rest? The Mountain West went {wl(r('Mountain West'))}. The Pac-12 went {wl(r('Pac-12'))}. And when UNLV played San Diego State, the Mountain West won, 47 to 25.",
f"Now the ACC. It owned the Big Ten in the regular season. In the bowls, they met 3 times, and the Big Ten won {r('Big Ten', ('ACC',))[0]}.",
f"Who's number 2? The Big Ten and the Big 12 met 4 times, counting the playoff. The Big Ten won {r('Big Ten', ('Big 12',))[0]}, and the Big 12 won {r('Big 12', ('Big Ten',))[0]}.",
f"And the SEC? It played the Big Ten 5 times. Those are the games it hardly had all season. It won {r('SEC', ('Big Ten',))[0]} of the 5.",
"The one that hurt was in the playoff. Tennessee, at home, against Iowa. Iowa won by 1.",
f"Through the playoff quarterfinals, the SEC is {wl(r('SEC'))}. The Big Ten is {wl(r('Big Ten'))}. The Big 12, {wl(r('Big 12'))}. The ACC, {wl(r('ACC'))}.",
f"Put that together with the season, power conferences only, and the SEC goes from 13-3 to {wl(both['SEC'])}.",
# verdict
"So, which conference is the toughest?",
"If you mean the best record against everybody else, it's the SEC. 12 answers out of 12, and the scores back it up.",
"If you mean the best 3 teams, the Big 12 has a real case. If you mean week after week, with no easy games, half of these answers said the Big Ten.",
"And if you mean the worst schedule to be handed, don't ask Texas. Ask Purdue.",
"So tell us what tough means to you. And tell us who's number 2. Next, 16 great coaches. Was it the coach, or the school?",
]

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " and " + words(n % 100))
    raise ValueError(n)
def plain(t):
    t = re.sub(r"\b(\d+)-(\d+)\b", lambda m: words(int(m[1])).replace("zero", "oh") + " and " + words(int(m[2])).replace("zero", "oh"), t)
    t = re.sub(r"(\d+)%", lambda m: words(int(m[1])) + " percent", t)
    t = re.sub(r"\b\d+\b", lambda m: words(int(m[0])), t)
    for a, b in (("SEC", "S-E-C"), ("ACC", "A-C-C"), ("FBS", "F-B-S"), ("FCS", "F-C-S"), ("UCLA", "U-C-L-A"), ("UNLV", "U-N-L-V"), ("NC State", "N-C State"), ("MAC", "Mac"), ("AI", "A.I."), ("Pac-twelve", "Pac-Twelve"), ("Big twelve", "Big Twelve")):
        t = re.sub(rf"\b{a}\b", b, t)
    return t.replace("Texas A&M", "Texas A and M").replace("UMass", "U-Mass")
def to_say(s):
    s = re.sub(r"\{([^|}]*)\|[^}]*\}", r"\1", s) if "{" in s else s
    s = plain(s)
    return re.sub(r"(^|[.?!:]\"? )([a-z])", lambda m: m[1] + m[2].upper(), re.sub(r"A\.I\.\.", "A.I.", s)).replace("A.I. Models", "A.I. models")
to_show = lambda s: re.sub(r"\{[^|}]*\|([^}]*)\}", r"\1", s)
SEGS = [{"say": to_say(s), "show": to_show(s)} for s in LINES]

if __name__ == "__main__":
    for i, g in enumerate(SEGS): assert not re.search(r"\d|\bAIs?\b", g["say"]), (i, g["say"])
    print(f"{len(SEGS)} lines, {sum(len(g['say'].split()) for g in SEGS)} words, {sum(len(g['say']) for g in SEGS)} characters", file=sys.stderr)
    if N["test"]: print("MADE-UP RESULTS STILL IN USE:", " ".join(N["test"]), file=sys.stderr)
    if "--final" in sys.argv and N["test"]: sys.exit(1)
    if "--write" in sys.argv:
        p = os.path.join(ROOT, "src/videos/conflong/timeline.ts"); t = open(p, encoding="utf-8").read()
        body = "".join(f"  {{ say: {json.dumps(g['say'], ensure_ascii=False)}, show: {json.dumps(g['show'], ensure_ascii=False)} }},\n" for g in SEGS)
        t, n = re.subn(r"(export const SEGMENTS: Segment\[\] = \[\n).*?(\];)", lambda m: m[1] + body + m[2], t, count=1, flags=re.S); assert n == 1
        open(p, "w", encoding="utf-8").write(t)
    else:
        for i, g in enumerate(SEGS): print(i, g["show"], "\n     ", g["say"])
