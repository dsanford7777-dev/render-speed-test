#!/usr/bin/env python3
"""The coach-of-the-year experiment (AIRunsEverything): two questions, each asked in its own fresh call.

  "open"       every model gets all 138 FBS head coaches of 2026 with their teams' records for 2026, 2025 and 2024 and
               every game of the season (coach-2026/data-pack.md) and names the five it judges did the best coaching
               job, in order. It is never told who the real finalists are.
  "finalists"  every model gets the 11 real finalists for the Eddie Robinson Coach of the Year Award with the same
               records and every game their teams played (coach-2026/finalists-pack.md) and ranks all 11.

This file builds the two packs, and holds the answer shapes and the checks. The calls are made by bracket.py
("format": "coach" in bracket.json), so the existing workflow runs it unchanged.

By hand:  python3 experiments/cfp/build_pack.py experiments/cfp/coach-2026        (rebuilds both packs)
          python3 experiments/cfp/bracket.py --format coach --season coach-2026 --dry-run --out /tmp/x
"""
import csv, json, os
from collections import defaultdict
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000   # the answers are short; the room is there so no reply is cut off (only the Anthropic wire format needs it)
# words neither pack may hold: no poll, ranking, playoff place or award list reaches the models
BANNED = ("committee", "No. ", "AP ", "poll", "ranked", "seed", "playoff field", "at-large", "CFP", "Playoff")
BANNED_OPEN = BANNED + ("finalist", "Eddie Robinson")
ORD = lambda n: f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def load(folder):
    cfg = json.load(open(os.path.join(folder, "finalists.json"), encoding="utf-8"))
    src = os.path.join(HERE, "season-2026")
    games = list(csv.DictReader(open(os.path.join(src, "games.csv"), encoding="utf-8")))
    teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
    short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
    for t in teams.values():
        t["conf"] = short[t["conference"]]
    coaches = {c["espn_id"]: c for c in csv.DictReader(open(os.path.join(folder, "coaches.csv"), encoding="utf-8"))}
    if set(coaches) != set(teams):
        raise SystemExit("coaches.csv does not hold the season's 138 teams")
    return {"games": games, "teams": teams, "coaches": coaches, "finalists": cfg}


def day(iso):
    d = date.fromisoformat(iso)
    return d.strftime("%b ") + str(d.day)


def rec(t):
    return f"{t['wins']}-{t['losses']}"


def game_lines(d):
    """Every team's games as text lines, its points for and against, and its title-game line if it played one."""
    teams = d["teams"]
    lines = defaultdict(list); pts = defaultdict(lambda: [0, 0]); title = {}
    for g in d["games"]:
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        ot = f" ({g['overtime']})" if g["overtime"] else ""
        tg = g["title_game"].replace("Edward Jones ", "")
        neutral = g["neutral_site"] == "1"
        for me, opp, name, ms, os_, where in ((g["home_id"], g["away_id"], g["away"], hs, as_, "neutral" if neutral else "home"),
                                              (g["away_id"], g["home_id"], g["home"], as_, hs, "neutral" if neutral else "away")):
            if me in teams:
                o = teams.get(opp)
                tag = f"{name} ({o['conf']}, {rec(o)})" if o else f"{name} (FCS)"
                pts[me][0] += ms; pts[me][1] += os_
                lines[me].append(f"{day(g['date']):<6} {'W' if ms > os_ else 'L'} {ms}-{os_}{ot}  {where:<7} {tag}" + (f" [{tg} game]" if tg else ""))
                if tg:
                    title[me] = f"{'won' if ms > os_ else 'lost'} the {tg} game, {ms}-{os_}{ot} against {name}"
    for tid, t in teams.items():
        if len(lines[tid]) != int(t["wins"]) + int(t["losses"]):
            raise SystemExit(f"{t['team']}: game lines do not add up to its record")
    return lines, pts, title


def coach_cell(c):
    return c["coach"] + (f" ({c['note']})" if c["note"] else "")


def build_open_pack(folder):
    d = load(folder)
    teams, coaches = d["teams"], d["coaches"]
    lines, pts, title = game_lines(d)
    order = sorted(teams.values(), key=lambda t: t["team"].lower())
    out = []
    A = out.append
    A("# 2026 college football season: every head coach, every team, every game")
    A("")
    A(f"All {len(teams)} Football Bowl Subdivision (FBS) teams of the 2026 season, through the conference championship games of "
      f"December 4 and 5, 2026: who coached each team, its record this season and in the two seasons before, and every game it "
      f"played ({len(d['games'])} games). No bowl game has been played yet. Sources: ESPN's scoreboards and standings; head "
      "coaches from ESPN and Wikipedia, checked against each other on December 10, 2026.")
    A("")
    A("This file holds names, records and game results and nothing else. Teams are listed alphabetically: the order means nothing.")
    A("")
    A("How to read it:")
    A("- 12-1 = 12 wins, 1 loss. Scores and 2026 records are final for the regular season and the conference championship games.")
    A("- Head coach = who coached the team in the 2026 regular season. A note in brackets says if he was fired or left before "
      "the regular season ended, and who finished it.")
    A("- New in 2026 = yes if he had not been this team's head coach in any regular-season game before 2026.")
    A("- 2025 and 2024 are the team's final records in those seasons, bowl games included, whoever coached it then. "
      "\"FCS\" = the team played in the lower subdivision that year.")
    A("- In the game lists, \"FCS\" marks an opponent from the lower subdivision and \"independent\" marks Notre Dame and UConn, "
      "which play in no conference. A team's conference record leaves out the conference championship game.")
    A("")
    A("## 1. The head coaches")
    A(" | ".join(["Team", "Conference", "Head coach", "New in 2026", "2026 record", "2026 conference record", "2025 record", "2024 record"]))
    for t in order:
        c = coaches[t["espn_id"]]
        cr = "-" if t["conf"] == "independent" else f"{t['conf_wins']}-{t['conf_losses']}"
        A(" | ".join([t["team"], t["conf"], coach_cell(c), c["new_in_2026"], rec(t), cr, c["record_2025"], c["record_2024"]]))
    A("")
    A("## 2. Every team, every game")
    A("Each line: date, win or loss, the team's score first, where it was played (home, away or neutral site), the opponent "
      "with its conference and final record.")
    for t in order:
        c = coaches[t["espn_id"]]
        cr = "" if t["conf"] == "independent" else f", conference {t['conf_wins']}-{t['conf_losses']}"
        A("")
        A(f"{t['team']} ({t['conf']}), head coach {c['coach']}: {rec(t)}{cr}, points {pts[t['espn_id']][0]}-{pts[t['espn_id']][1]}")
        out.extend(lines[t["espn_id"]])
    text = "\n".join(out) + "\n"
    hit = [w for w in BANNED_OPEN if w in text]
    if hit:
        raise SystemExit(f"the open pack holds a word it must not: {hit}")
    return text


def build_finalists_pack(folder):
    d = load(folder)
    teams, coaches, F = d["teams"], d["coaches"], d["finalists"]
    by_name = {t["team"]: t for t in teams.values()}
    lines, pts, title = game_lines(d)
    out = []
    A = out.append
    A("# The 11 finalists for the 2026 Eddie Robinson Coach of the Year Award")
    A("")
    A("Named by the Football Writers Association of America on December 8, 2026, listed here alphabetically by last name. The "
      "winner is announced on December 17, 2026. The award is for the regular season, conference championship games included. "
      "Records and scores are final through the conference championship games of December 4 and 5, 2026 (source: ESPN). "
      "No bowl game has been played yet.")
    A("")
    A("How to read it:")
    A("- 12-1 = 12 wins, 1 loss. A team's conference record leaves out the conference championship game.")
    A("- The 2025 and 2024 lines are the team's final records in those seasons, bowl games included, and say whether this "
      "coach was its head coach then.")
    A("- Each game line: date, win or loss, the team's score first, where it was played (home, away or neutral site), the "
      "opponent with its conference and final record. \"FCS\" marks an opponent from the lower subdivision; \"independent\" "
      "marks a team that plays in no conference.")
    for f in F["finalists"]:
        t = by_name[f["team"]]; c = coaches[t["espn_id"]]
        if c["coach"] != f["coach"]:
            raise SystemExit(f"{f['team']}: coaches.csv says {c['coach']}, finalists.json says {f['coach']}")
        if (f["season"] == 1) != (c["new_in_2026"] == "yes"):
            raise SystemExit(f"{f['coach']}: season {f['season']} does not agree with new_in_2026 = {c['new_in_2026']}")
        first = 2026 - f["season"] + 1
        A("")
        A(f"## {f['coach']}, {t['team']} ({t['conf']})")
        A(f"2026 was his {ORD(f['season'])} season as {t['team']}'s head coach" + (f" ({f['took_over']})" if f["took_over"] else "") + ".")
        cr = "" if t["conf"] == "independent" else f", conference {t['conf_wins']}-{t['conf_losses']}"
        tg = f"; {title[t['espn_id']]}" if t["espn_id"] in title else "; did not play in a conference championship game"
        if t["conf"] == "independent":
            tg = "; an independent, so no conference championship game"
        A(f"2026: {rec(t)}{cr}, points {pts[t['espn_id']][0]}-{pts[t['espn_id']][1]}{tg}.")
        for y, col in ((2025, "record_2025"), (2024, "record_2024")):
            A(f"{y}: {c[col]} ({'under him' if y >= first else 'before he was head coach'}).")
        out.extend(lines[t["espn_id"]])
    text = "\n".join(out) + "\n"
    hit = [w for w in BANNED if w in text]
    if hit:
        raise SystemExit(f"the finalists pack holds a word it must not: {hit}")
    return text


def write_packs(folder):
    a, b = build_open_pack(folder), build_finalists_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(a)
    open(os.path.join(folder, "finalists-pack.md"), "w", encoding="utf-8").write(b)
    print(f"data-pack.md: {len(a):,} characters; finalists-pack.md: {len(b):,} characters")


# ---- the answers ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA_OPEN = _obj(["top_five", "winner_case", "next_two_out", "what_mattered_most", "summary"], {
    "top_five": {"type": "array", "items": _obj(["rank", "coach", "team", "why"], {"rank": {"type": "integer"}, "coach": _s, "team": _s, "why": _s})},
    "winner_case": _s,
    "next_two_out": {"type": "array", "items": _obj(["coach", "team", "why"], {"coach": _s, "team": _s, "why": _s})},
    "what_mattered_most": _s, "summary": _s})
SCHEMA_FINALISTS = _obj(["ranking", "winner", "winner_case", "case_against", "what_mattered_most", "summary"], {
    "ranking": {"type": "array", "items": _obj(["rank", "coach", "why"], {"rank": {"type": "integer"}, "coach": _s, "why": _s})},
    "winner": _s, "winner_case": _s, "case_against": _s, "what_mattered_most": _s, "summary": _s})


def who(said, names):
    """Which of the names a reply means: the name itself, or the name followed by a comma or a bracket (the packs print
    "Bob Chesney, UCLA (Big Ten)" and "Mike Locksley (fired October 21; ...)"). None if it is none of them. Decided
    before the run, after heisman-1 showed that models copy the pack's whole cell."""
    if not isinstance(said, str):
        return None
    s = said.strip()
    for n in sorted(names, key=len, reverse=True):
        if s == n or s.startswith(n + ",") or s.startswith(n + " ("):
            return n
    return None


def check_open(d, coach_of):
    """Why a reply is not a usable top five (empty list = it is one). coach_of: {team: head coach} for all 138 teams."""
    if d is None:
        return ["the reply holds no JSON object"]
    t = d.get("top_five")
    if not isinstance(t, list) or not all(isinstance(x, dict) for x in t):
        return ["no top_five list"]
    bad = []
    if [x.get("rank") for x in t] != [1, 2, 3, 4, 5]:
        bad.append("ranks are not 1 to 5 in order")
    picked = []
    for x in t:
        team = who(x.get("team"), coach_of)
        if team is None:
            bad.append(f"not a team in the data: {x.get('team')}")
        elif who(x.get("coach"), [coach_of[team]]) is None:
            bad.append(f"{team}'s head coach is {coach_of[team]}, the reply says {x.get('coach')}")
        picked.append(team)
    if len(set(picked)) != len(picked):
        bad.append("a team is listed twice")
    o = d.get("next_two_out")
    if not isinstance(o, list) or not all(isinstance(x, dict) for x in o):
        bad.append("no next_two_out list")
    else:
        for x in o:
            team = who(x.get("team"), coach_of)
            if team is None:
                bad.append(f"next_two_out: not a team in the data: {x.get('team')}")
            elif team in picked:
                bad.append(f"next_two_out but also in the top five: {team}")
    return bad


def check_finalists(d, names):
    """Why a reply is not a usable ranking of the finalists (empty list = it is one). names: the 11 coaches."""
    if d is None:
        return ["the reply holds no JSON object"]
    t = d.get("ranking")
    if not isinstance(t, list) or not all(isinstance(x, dict) for x in t):
        return ["no ranking list"]
    bad = []
    if [x.get("rank") for x in t] != list(range(1, len(names) + 1)):
        bad.append(f"ranks are not 1 to {len(names)} in order")
    got = [who(x.get("coach"), names) for x in t]
    if None in got or sorted(got) != sorted(names):
        bad.append(f"the ranking is not the {len(names)} finalists, each once: {[x.get('coach') for x in t]}")
    elif who(d.get("winner"), names) != got[0]:
        bad.append("the winner is not the coach ranked 1")
    return bad


def fake_open(rows, rng):
    pick = rng.sample(rows, 7)
    return json.dumps({"top_five": [{"rank": i + 1, "coach": r["coach"], "team": r["team"], "why": "dry run"} for i, r in enumerate(pick[:5])],
                       "winner_case": "dry run", "next_two_out": [{"coach": r["coach"], "team": r["team"], "why": "dry run"} for r in pick[5:]],
                       "what_mattered_most": "dry run", "summary": "dry run"})


def fake_finalists(names, rng):
    order = list(names); rng.shuffle(order)
    return json.dumps({"ranking": [{"rank": i + 1, "coach": p, "why": "dry run"} for i, p in enumerate(order)], "winner": order[0],
                       "winner_case": "dry run", "case_against": "dry run", "what_mattered_most": "dry run", "summary": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "coach"); B is the bracket module (its callers, prices and limits). Two questions
    per model per try, each a fresh call. Saved as <model>/open-try-N.json and <model>/finalists-try-N.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    d = load(folder)
    rows = [{"team": d["teams"][tid]["team"], "coach": c["coach"]} for tid, c in d["coaches"].items()]
    coach_of = {r["team"]: r["coach"] for r in rows}
    names = [f["coach"] for f in d["finalists"]["finalists"]]
    rd = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
    packs = {"open": rd(folder, "data-pack.md"), "finalists": rd(folder, "finalists-pack.md")}
    if packs["open"] != build_open_pack(folder) or packs["finalists"] != build_finalists_pack(folder):
        sys.exit("a pack on disk is not the one the season files give: run build_pack.py on the folder")
    Q = {"open": (rd(HERE, "prompt-coach-open.md") + packs["open"], SCHEMA_OPEN, lambda x: check_open(x, coach_of),
                  lambda rng: fake_open(rows, rng), lambda p: [who(x.get("team"), coach_of) for x in p["top_five"]]),
         "finalists": (rd(HERE, "prompt-coach-finalists.md") + packs["finalists"], SCHEMA_FINALISTS, lambda x: check_finalists(x, names),
                       lambda rng: fake_finalists(names, rng), lambda p: [who(x.get("coach"), names) for x in p["ranking"]])}
    sha = {q: hashlib.sha256(Q[q][0].encode()).hexdigest() for q in Q}
    os.makedirs(a.out, exist_ok=True)
    for q in Q:
        open(os.path.join(a.out, f"prompt-{q}.txt"), "w", encoding="utf-8").write(Q[q][0])
        print(f"coach, question {q}: {len(Q[q][0]):,} characters, sha256 {sha[q][:16]}", flush=True)
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}": write it as anthropic:<model> or kie:<model>')
        if not a.dry_run and not keys[provider]:
            sys.exit(f"Set {'ANTHROPIC_API_KEY' if provider == 'anthropic' else 'KIE_API_KEY'} first.")
        specs.append((provider, model))
    if len({m for _, m in specs}) != len(specs):
        sys.exit("the same model is listed twice")

    def run_model(spec):
        provider, model = spec
        res = []
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        for n in range(1, a.tries + 1):
            for q, (prompt, schema, checker, faker, picks) in Q.items():
                t0 = time.time()
                row = {"model": model, "provider": provider, "question": q, "try": n, "prompt_sha256": sha[q],
                       "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
                try:
                    if a.dry_run:
                        text, tin, tout, usd, usage = faker(random.Random(f"{model}{q}{n}")), 0, 0, 0.0, {}
                    elif provider == "anthropic":
                        text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                    else:
                        text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, schema)
                    p = B.parse(text)
                    problems = checker(p)
                    row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                                "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
                except B.ProviderError as e:
                    row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
                row["seconds"] = round(time.time() - t0, 1)
                json.dump(row, open(os.path.join(a.out, model, f"{q}-try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
                row["picks"] = picks(row["parsed"]) if row["valid"] else None
                print(f"{model} {q} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                      f"{', '.join(row['picks']) if row['valid'] else '; '.join(row['problems'])}", flush=True)
                res.append(row)
        return res

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rs in pool.map(run_model, specs) for r in rs]
    summary = {"experiment": "coach-of-the-year", "format": "coach", "max_tokens": MAX_TOKENS, "season": a.season, "prompt_sha256": sha,
               "prompt_characters": {q: len(Q[q][0]) for q in Q}, "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "finalists": names, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "question", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "picks")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)
