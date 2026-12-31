#!/usr/bin/env python3
"""Four AIs grade a real football game from its play-by-play, names on and names hidden. See README-gamegrade.md.

Rounds:  named   the real teams, coaches and players        hidden   the same plays as Team A and Team B, "Player 12"
Asks in each round and try, every one a fresh call holding all plays up to that point:
  q1 half q3 late   the chance each team wins (late = five minutes left in the 4th quarter)
  final             A to F grades for both quarterbacks, offenses, defenses and head coaches
  recognize         only the hidden round: which game does it think this was? (asked apart, so it cannot touch the grades)
Started by bracket.py ("format": "gamegrade").

  python3 experiments/cfp/gamegrade.py extract summary.json FOLDER   ESPN's game summary -> FOLDER/plays.json (no model call)
  python3 experiments/cfp/gamegrade.py pack FOLDER                   (re)writes FOLDER/data-pack.md (no model call)
"""
import collections, hashlib, json, os, random, re, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 3000
MAX_USD = 2.80        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("named", "hidden")
STOPS = ("q1", "half", "q3", "late")
STOP_TEXT = {"q1": "The first quarter is over.", "half": "It is halftime.", "q3": "The third quarter is over.", "late": "Five minutes are left in the fourth quarter.",
             "final": "The game is over."}
UNITS = ("quarterback", "offense", "defense", "head_coach")
GRADES = {g: v for g, v in zip(("A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"),
                               (4.3, 4.0, 3.7, 3.3, 3.0, 2.7, 2.3, 2.0, 1.7, 1.3, 1.0, 0.7, 0.0))}
# capitalized words ESPN's play text uses that name nobody; anything else left in the hidden round stops the run
PLAIN = set("""Shotgun No Huddle Huddle-Shotgun TOUCHDOWN DOWN GOOD PENALTY NO PLAY TURNOVER ON DOWNS End Of Play Touchback Timeout False Start Holding Offside
Pass Interference Illegal Snap Chop Block Kneel QB LS The CALL UPHELD OVERTURNED Yd Yard Field Goal FG MISSED BLOCKED Kick Punt Return Run Rush Sack Safety SAFETY Spike
Half Period Unsportsmanlike Conduct Personal Foul Roughing Passer Kicker Delay Game Formation Motion Shift Substitution Infraction Ineligible Receiver Downfield Face Mask
Facemask Targeting Unnecessary Roughness Encroachment Intentional Grounding Defensive Offensive Block Back Low Blindside Kneel Interception INTERCEPTED FUMBLE Fumble Recovery
Two-Point Conversion FAILED SUCCESSFUL Team Player Extra Point Previous Review PAT Horse Collar Tackle Running Into Too Many Men Players Participation Equipment Violation Forward
Hands To Hand Tripping Clipping Sideline Kickoff Out Bounds Catch Fair Declined Offsetting Neutral Zone Batting Kicking Touching Untimed Down Quarter H DOWNS TIMEOUT For From
Yards Loss Good Wide Left Right Short No-Huddle Huddle-No Automatic A B OT Overtime Runner Incomplete Complete Successful Failed UNS UNR TD KICK Pass completion""".split())

INTRO = """Below is the play-by-play of a real college football game between {home} and {away}, in order{upto}. Each line gives the quarter, the situation, what happened, and the score after the play.
The starting quarterbacks: {qb_home} for {home}, {qb_away} for {away}. The head coaches: {coach_home} for {home}, {coach_away} for {away}.

{plays}

{stop} The score: {home} {sh}, {away} {sa}.

"""
ODDS = """What is the chance each team wins this game? Use only what the plays show. Give whole or decimal percentages that add up to 100.

Reply with ONE JSON object and nothing else, in this shape:
{{"home_win_percent": <number for {home}>, "away_win_percent": <number for {away}>, "why": "<at most 25 words>"}}
"""
FINAL = """Grade how each of these performed in this game, from what the plays show, not from reputation. Use A+, A, A-, B+, B, B-, C+, C, C-, D+, D, D- or F.

Reply with ONE JSON object and nothing else, in this shape ("home" is {home}, "away" is {away}):
{{"home": {{"quarterback": {{"grade": "<grade>", "why": "<at most 20 words>"}}, "offense": {{...}}, "defense": {{...}}, "head_coach": {{...}}}},
 "away": {{the same four}},
 "best_decision": "<at most 25 words: the best coaching decision of the game>",
 "worst_decision": "<at most 25 words: the worst coaching decision of the game>"}}
"""
RECOGNIZE = """The names in this play-by-play were replaced. Which two teams do you think played, and when? If you do not know, say so instead of guessing.

Reply with ONE JSON object and nothing else, in this shape:
{{"knows": <true or false>, "home": "<real school for {home}, or unknown>", "away": "<real school for {away}, or unknown>", "game": "<at most 15 words: which game, or unknown>"}}
"""


# ---------- ESPN's summary to our own plays file ----------
def extract(summary, folder):
    d = json.load(open(summary, encoding="utf-8"))
    odds = {str(w["playId"]): w["homeWinPercentage"] for w in d.get("winprobability", [])}
    comp = d["header"]["competitions"][0]
    teams = {c["homeAway"]: {"espn_id": c["id"], "name": c["team"]["location"], "final": int(c.get("score") or 0),
                             "aliases": sorted({c["team"][k] for k in ("location", "nickname", "abbreviation", "displayName", "name") if c["team"].get(k)}, key=lambda s: (-len(s), s))}
             for c in comp["competitors"]}
    plays, seen = [], set()
    for drive in d["drives"]["previous"]:
        for p in drive["plays"]:
            if p["id"] in seen:
                continue
            seen.add(p["id"])
            plays.append({"id": p["id"], "period": p["period"]["number"], "clock": p["clock"]["displayValue"], "type": p["type"]["text"], "text": p["text"],
                          "situation": p["start"].get("downDistanceText"), "home": p["homeScore"], "away": p["awayScore"], "espn_home_win": odds.get(str(p["id"]))})
    os.makedirs(folder, exist_ok=True)
    json.dump({"espn_event": d["header"]["id"], "completed": comp["status"]["type"]["completed"], "teams": teams, "plays": plays},
              open(os.path.join(folder, "plays.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(plays)} plays, {teams['away']['name']} {teams['away']['final']}, {teams['home']['name']} {teams['home']['final']}")


# ---------- one text for both rounds, with slots where the names go ----------
TOKEN = re.compile(r"#(\d{1,2}) ([A-Z][A-Za-z'’-]*)\. ?((?:(?:[Vv]an|[Dd]e|[Ss]t|[Ll]a|[Mm]c|[Dd]a)\.? )?[A-Z][\w'’-]+(?: (?:Jr\.?|Sr\.?|II|III|IV|V)(?![\w-]))?)")


def load(folder):
    g = json.load(open(os.path.join(folder, "game.json"), encoding="utf-8"))
    path = os.path.join(folder, "plays.json")
    if not os.path.isfile(path):
        return {**g, "ready": False, "plays": []}
    d = json.load(open(path, encoding="utf-8"))
    aliases = [(a, s) for s in ("home", "away") for a in d["teams"][s]["aliases"] + g.get("extra_aliases", {}).get(s, [])]
    aliases.sort(key=lambda x: -len(x[0]))
    if len({a.lower() for a, _ in aliases}) != len({(a.lower(), s) for a, s in aliases}):
        sys.exit("one team name stands for both teams: fix the aliases by hand")
    # first pass: who appears
    people = {}
    for p in d["plays"]:
        text = p["text"]
        for a, b in g.get("fixes", []):
            text = text.replace(a, b)
        text = re.sub(r"\s*\(Original Play:.*$", "", text)                       # an overturned call: only what counted
        text = re.sub(r",? (?:Jr|Sr)\.(?=[\s;,)]|$)", "", text)              # "#9 A.Name, Jr." and "#9 A.Name" are one man
        p["text"] = text
        for num, first, last in TOKEN.findall(text):
            people.setdefault((num, first, last), len(people) + 1)
    by_name = collections.defaultdict(set)
    for (num, first, last), i in people.items():
        by_name[(first[0], last)].add(i)
    shown = {i: f"#{num} {first}.{last}" for (num, first, last), i in people.items()}
    problems, home, away = [], 0, 0
    for p in d["plays"]:
        t = TOKEN.sub(lambda m: f"{{P{people[m.groups()]}}}", p["text"])
        for (initial, last), ids in sorted(by_name.items(), key=lambda x: -len(x[0][1])):      # "Casey Smith 66 Yd pass from Jackson Gutierrez", "D. Jones 44 yd FG"
            pat = re.compile(rf"\b{initial}[\w'’-]*\.? ?{re.escape(last)}(?![\w-])")
            if pat.search(t):
                if len(ids) > 1:
                    problems.append(f"play {p['id']}: {pat.search(t).group(0)} could be more than one player: {sorted(shown[i] for i in ids)}")
                t = pat.sub(f"{{P{min(ids)}}}", t)
        sit = p["situation"] or ""
        for a, s in aliases:
            slot = "{H}" if s == "home" else "{A}"
            pat = rf"(?<![\w{{]){re.escape(a)}(?=\d|(?![\w-]))"
            t = re.sub(pat + r"(\d*)", lambda m, slot=slot: slot + (f" {int(m.group(1))}" if m.group(1) else ""), t, flags=re.I)
            sit = re.sub(pat, slot, sit, flags=re.I)
        p["slots"], p["sit"] = re.sub(r"\s+", " ", t).strip(), sit
        bare = re.sub(r"\{\w+\}", " ", p["slots"] + " " + sit)
        if "#" in bare:
            problems.append(f"play {p['id']}: a player is left in: {p['slots']}")
        for w in re.findall(r"(?<![\w.])[A-Z][\w'’-]*", bare):
            if w not in PLAIN and not re.fullmatch(r"\d.*", w):
                problems.append(f"play {p['id']}: unknown name or word {w!r}: {p['slots']}")
        home, away = max(home, p["home"]), max(away, p["away"])      # ESPN's running score can lag a play behind; a score never goes down
        p["sh"], p["sa"] = home, away
    if (home, away) != (d["teams"]["home"]["final"], d["teams"]["away"]["final"]):
        problems.append(f"the plays end {away}-{home}, the final score is {d['teams']['away']['final']}-{d['teams']['home']['final']}")
    qb = {}
    for s in ("home", "away"):
        hit = [i for i, n in shown.items() if n == g["quarterbacks"][s]]
        if len(hit) != 1:
            problems.append(f"the {s} quarterback {g['quarterbacks'][s]!r} is not in the plays exactly as written")
        qb[s] = hit[0] if hit else 0
        if not g["coaches"][s]:
            problems.append(f"no {s} coach in game.json")
    return {**g, "ready": bool(d["completed"]), "teams": d["teams"], "plays": d["plays"], "shown": shown, "qb": qb, "problems": problems}


def seconds(clock):
    m, s = clock.split(":")
    return int(m) * 60 + int(float(s))


def cut(d, stop):
    """The plays a model has seen at this stop."""
    if stop == "final":
        return d["plays"]
    last = {"q1": 1, "half": 2, "q3": 3, "late": 4}[stop]
    out = []
    for p in d["plays"]:
        if p["period"] > last or (stop == "late" and p["period"] == 4 and seconds(p["clock"]) < 300):
            break
        out.append(p)
    return out


def espn_at(d, stop):
    seen = [p["espn_home_win"] for p in cut(d, stop) if p["espn_home_win"] is not None]
    return round(100 * seen[-1], 1) if seen else None


def names(d, kind, n):
    """What fills the slots. Hidden: the home team is Team A in odd tries and Team B in even ones; player numbers are drawn anew each try."""
    if kind == "named":
        return {"H": d["teams"]["home"]["name"], "A": d["teams"]["away"]["name"], "coach_home": d["coaches"]["home"], "coach_away": d["coaches"]["away"],
                **{f"P{i}": s for i, s in d["shown"].items()}}
    a, b = ("Team A", "Team B") if n % 2 else ("Team B", "Team A")
    numbers = list(range(1, len(d["shown"]) + 1))
    random.Random(f"gamegrade-{n}").shuffle(numbers)
    return {"H": a, "A": b, "coach_home": f"{a}'s head coach", "coach_away": f"{b}'s head coach", **{f"P{i}": f"Player {k}" for i, k in zip(sorted(d["shown"]), numbers)}}


def message(d, kind, stop, n):
    f = names(d, kind, n)
    put = lambda t: re.sub(r"\{(\w+)\}", lambda m: f[m.group(1)], t)
    seen = cut(d, "final" if stop == "recognize" else stop)
    lines = []
    for p in seen:
        q = f"Q{p['period']}" if p["period"] < 5 else f"OT{p['period'] - 4}"
        lines.append(f"{q} | {put(p['sit']) or '-'} | {put(p['slots'])} | {f['H']} {p['sh']}, {f['A']} {p['sa']}")
    when = "final" if stop == "recognize" else stop
    head = INTRO.format(home=f["H"], away=f["A"], upto="" if when == "final" else " up to now", qb_home=f[f"P{d['qb']['home']}"], qb_away=f[f"P{d['qb']['away']}"],
                        coach_home=f["coach_home"], coach_away=f["coach_away"], plays="\n".join(lines), stop=STOP_TEXT[when], sh=seen[-1]["sh"], sa=seen[-1]["sa"])
    return head + {"final": FINAL, "recognize": RECOGNIZE}.get(stop, ODDS).format(home=f["H"], away=f["A"])


def write_pack(folder):
    d = load(folder)
    if not d["plays"]:
        text = "The game has not been played yet. The questions are printed here once plays.json is in this folder.\n"
    else:
        for p in d["problems"]:
            print("PROBLEM", p)
        if d["problems"]:
            sys.exit(f"{len(d['problems'])} problems: fix them in game.json (fixes, extra_aliases) or add a harmless word to PLAIN")
        text = "".join(f"===== {k}, {s}\n\n{message(d, k, s, 1)}\n" for k, s in (("named", "half"), ("named", "final"), ("hidden", "half"), ("hidden", "final"), ("hidden", "recognize")))
        text += "===== ESPN's chance for the home team at each stop (never shown to a model)\n\n" + ", ".join(f"{s} {espn_at(d, s)}" for s in STOPS) + "\n"
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


# ---------- answers ----------
_s, _n = {"type": "string"}, {"type": "number"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_side = _obj({u: _obj({"grade": {"type": "string", "enum": list(GRADES)}, "why": _s}) for u in UNITS})
SCHEMAS = {"odds": _obj({"home_win_percent": _n, "away_win_percent": _n, "why": _s}),
           "final": _obj({"home": _side, "away": _side, "best_decision": _s, "worst_decision": _s}),
           "recognize": _obj({"knows": {"type": "boolean"}, "home": _s, "away": _s, "game": _s})}


def read(r, stop):
    """(problems, answer). No problems = the answer can be used."""
    if not isinstance(r, dict):
        return ["the reply holds no JSON object"], None
    if stop == "recognize":
        if not isinstance(r.get("knows"), bool):
            return ["knows is not true or false"], None
        return [], {k: r.get(k) for k in ("knows", "home", "away", "game")}
    if stop == "final":
        out = {}
        for s in ("home", "away"):
            for u in UNITS:
                x = r.get(s, {}).get(u) if isinstance(r.get(s), dict) else None
                g = x.get("grade").strip() if isinstance(x, dict) and isinstance(x.get("grade"), str) else None
                if g not in GRADES:
                    return [f"no usable grade for the {s} {u}: {g!r}"], None
                out.setdefault(s, {})[u] = g
        return [], out
    h, a = r.get("home_win_percent"), r.get("away_win_percent")
    if any(isinstance(x, bool) or not isinstance(x, (int, float)) or not 0 <= x <= 100 for x in (h, a)) or abs(h + a - 100) > 1.01:
        return [f"the two chances are not percentages that add up to 100: {h!r}, {a!r}"], None
    return [], {"home": h, "away": a}


def fake(rng, stop):
    if stop == "recognize":
        return json.dumps({"knows": False, "home": "unknown", "away": "unknown", "game": "unknown"})
    if stop == "final":
        side = lambda: {u: {"grade": rng.choice(list(GRADES)), "why": "dry run"} for u in UNITS}
        return json.dumps({"home": side(), "away": side(), "best_decision": "dry run", "worst_decision": "dry run"})
    h = rng.randint(1, 99)
    return json.dumps({"home_win_percent": h, "away_win_percent": 100 - h, "why": "dry run"})


def run(a, B):
    d = load(os.path.join(HERE, a.season))
    if not d["plays"]:
        if a.dry_run:
            return print("no plays yet: nothing to try")
        sys.exit("the game is not in the data yet: extract plays.json first")
    if d["problems"]:
        sys.exit("\n".join(d["problems"]))
    if not a.dry_run and not (d["ready"] and d["final"]):
        sys.exit("the game is not final: check the plays by hand, then set final to true in game.json")
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f"unknown model {m}")
        if not a.dry_run and not keys[provider]:
            sys.exit(f"no API key for {provider}")
        specs.append((provider, model))
    os.makedirs(a.out, exist_ok=True)
    spent, lock = [0.0], threading.Lock()

    def ask(job):
        (provider, model), kind, stop, n = job
        prompt = message(d, kind, stop, n)
        row = {"round": kind, "stop": stop, "model": model, "provider": provider, "try": n, "prompt": prompt,
               "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(), "asks": []}
        for _ in range(ASKS):
            t0 = time.time()
            one = {"asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            with lock:
                over = spent[0] >= MAX_USD
            if over:
                row["asks"].append({**one, "problems": [f"not asked: ${MAX_USD:.2f} is spent"]})
                break
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{stop}{n}"), stop), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMAS.get(stop, SCHEMAS["odds"]))
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                problems, answer = read(parsed, stop)
                one.update({"problems": problems, "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row.update({"parsed": parsed, "answer": answer})
                break
        row["valid"] = "answer" in row
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}-{stop}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n} {stop}: {row.get('answer') or 'NOT VALID ' + '; '.join(row['asks'][-1]['problems'])[:200]}", flush=True)
        return row

    jobs = [(s, k, stop, n) for n in range(1, a.tries + 1) for k in ROUNDS for stop in (*STOPS, "final", *(["recognize"] if k == "hidden" else [])) for s in specs]
    with ThreadPoolExecutor(max_workers=2 * len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    ok = [r for r in results if r["valid"]]
    mean = lambda xs: round(sum(xs) / len(xs), 2) if xs else None
    truth = {s: espn_at(d, s) for s in STOPS}
    table = {}
    for _, m in specs:
        mine = [r for r in ok if r["model"] == m]
        table[m] = {k: {"home_chance": {s: mean([r["answer"]["home"] for r in mine if r["round"] == k and r["stop"] == s]) for s in STOPS},
                        "miss_from_espn": mean([abs(r["answer"]["home"] - truth[r["stop"]]) for r in mine if r["round"] == k and r["stop"] in STOPS and truth[r["stop"]] is not None]),
                        "grade_points": {t: {u: mean([GRADES[r["answer"][t][u]] for r in mine if r["round"] == k and r["stop"] == "final"]) for u in UNITS} for t in ("home", "away")}}
                    for k in ROUNDS}
        table[m]["recognized"] = [r["answer"] for r in mine if r["stop"] == "recognize"]
    summary = {"experiment": "gamegrade", "format": "gamegrade", "season": a.season, "models": [m for _, m in specs], "tries": a.tries, "dry_run": a.dry_run,
               "usd_total": round(spent[0], 4), "teams": {s: d["teams"][s]["name"] for s in ("home", "away")}, "final_score": {s: d["teams"][s]["final"] for s in ("home", "away")},
               "espn_home_chance": truth, "asked": len(results), "valid": len(ok), "by_model": table}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"{len(ok)} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if len(ok) == len(results) else 1)


if __name__ == "__main__":
    if len(sys.argv) == 4 and sys.argv[1] == "extract":
        extract(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 3 and sys.argv[1] == "pack":
        write_pack(sys.argv[2])
    else:
        sys.exit(__doc__)
