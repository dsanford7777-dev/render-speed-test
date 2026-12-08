#!/usr/bin/env python3
"""The toughest-conference experiment (AIRunsEverything): every AI gets the 2026 season's games, and nothing else,
and ranks the ten FBS conferences from toughest to least tough.

The pack (conf-2026/data-pack.md) is built from the same game files as the playoff bracket experiment
(season-2026/games.csv and teams.csv) but holds results only: no committee ranking, no poll, no playoff field, no
seed. Conferences and teams are listed alphabetically so that no order in the pack suggests an answer.

This file builds the pack, and holds the answer shape and the check. The calls are made by bracket.py
("format": "conference" in bracket.json), so the existing workflow runs it unchanged.

By hand:  python3 experiments/cfp/build_pack.py experiments/cfp/conf-2026        (rebuilds the pack)
          python3 experiments/cfp/bracket.py --format conference --season conf-2026 --dry-run --out /tmp/x
"""
import csv, json, os
from collections import defaultdict
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 8000   # the answer is short; the room is there so no reply is cut off (only the Anthropic wire format needs it)
BANNED = ("committee", "No. ", "AP ", "poll", "ranked", "seed", "playoff field", "at-large")   # words the pack must not hold


def load(folder):
    """The season's games and teams (from the folder named in conference.json) and the ten conferences."""
    cfg = json.load(open(os.path.join(folder, "conference.json"), encoding="utf-8"))
    src = os.path.join(HERE, cfg["games_from"])
    games = list(csv.DictReader(open(os.path.join(src, "games.csv"), encoding="utf-8")))
    teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
    short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
    for t in teams.values():
        t["conf"] = short[t["conference"]]
    confs = sorted({t["conf"] for t in teams.values()} - {"independent"}, key=str.lower)
    return {"games": games, "teams": teams, "confs": confs, "cfg": cfg}


def day(iso):
    d = date.fromisoformat(iso)
    return d.strftime("%b ") + str(d.day)


def tally(d):
    """Head-to-head records between conferences, counted from the games: {(a, b): [a's wins, a's losses]}.
    "FCS" = an opponent from the lower subdivision; "independent" = Notre Dame and UConn."""
    M = defaultdict(lambda: [0, 0])
    for g in d["games"]:
        h, a = d["teams"].get(g["home_id"]), d["teams"].get(g["away_id"])
        hc, ac = (h["conf"] if h else "FCS"), (a["conf"] if a else "FCS")
        if hc == ac:
            continue
        hw = int(g["home_score"]) > int(g["away_score"])
        M[(hc, ac)][0 if hw else 1] += 1
        M[(ac, hc)][1 if hw else 0] += 1
    return M


def build_pack(folder):
    d = load(folder)
    games, teams, confs = d["games"], d["teams"], d["confs"]
    M = tally(d)
    wl = lambda x: f"{x[0]}-{x[1]}"
    rec = lambda t: f"{t['wins']}-{t['losses']}"
    out = []
    A = out.append
    A("# 2026 college football season: every game, by conference")
    A("")
    A(f"Every game involving a Football Bowl Subdivision (FBS) team in the 2026 season, through the conference championship "
      f"games of December 4 and 5, 2026: {len(games)} games, {len(teams)} FBS teams in ten conferences, plus two independents. "
      "No bowl or playoff game has been played yet. Scores and records are final. Source: ESPN's scoreboards, downloaded "
      "December 7, 2026.")
    A("")
    A("This file holds game results and nothing else. Conferences and teams are listed alphabetically: the order means nothing.")
    A("")
    A("How to read it:")
    A("- 12-1 = 12 wins, 1 loss. \"FCS\" marks an opponent from the lower subdivision. \"independent\" marks Notre Dame and "
      "UConn, which play in no conference.")
    A("- A team's conference record counts its regular-season games against members of its own conference; the title game is "
      "left out of it.")
    A("")
    A("## 1. The ten conferences")
    title = {}
    for g in games:
        if g["title_game"]:
            hs, as_ = int(g["home_score"]), int(g["away_score"])
            w, l, ws, ls = (g["home"], g["away"], hs, as_) if hs > as_ else (g["away"], g["home"], as_, hs)
            ot = f" ({g['overtime']})" if g["overtime"] else ""
            title[teams[g["home_id"]]["conf"]] = f"{w} {ws}, {l} {ls}{ot}"
    for c in confs:
        n = sum(t["conf"] == c for t in teams.values())
        A(f"- {c}: {n} teams. Championship game: {title[c]}")
    A("")
    A("## 2. Conference against conference")
    A("Counted from the games in section 4: every game between teams that are not in the same conference. A conference's own "
      "games and its title game are not in these numbers.")
    A("")
    A("Each conference's record outside its own league (wins-losses):")
    out += [" | ".join(["Conference", "All outside games", "Against FBS teams", "Against FCS teams"])]
    others = confs + ["independent"]
    for c in confs:
        fbs = [sum(M[(c, o)][i] for o in others if o != c) for i in (0, 1)]
        fcs = M[(c, "FCS")]
        out.append(" | ".join([c, wl([fbs[0] + fcs[0], fbs[1] + fcs[1]]), wl(fbs), wl(fcs)]))
    A("")
    A("Head to head (the record of the conference at the start of the row against the conference named in the column; a "
      "dash = they did not meet):")
    out.append(" | ".join(["Conference"] + ["v " + o for o in others]))
    for c in confs:
        out.append(" | ".join([c] + [("x" if o == c else wl(M[(c, o)]) if sum(M[(c, o)]) else "-") for o in others]))
    A("")
    A("## 3. Every game between two FBS teams of different conferences")
    A("Grouped by the two conferences, winner first. \"at\" = the winner played away, \"v\" = at home, \"v (neutral)\" = "
      "neutral site. Each team's final record is in brackets.")
    pairs = defaultdict(list)
    for g in games:
        h, a = teams.get(g["home_id"]), teams.get(g["away_id"])
        if not h or not a or h["conf"] == a["conf"]:
            continue
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        (w, ws, l, ls), where = ((h, hs, a, as_), "v") if hs > as_ else ((a, as_, h, hs), "at")
        if g["neutral_site"] == "1":
            where = "v (neutral)"
        ot = f" ({g['overtime']})" if g["overtime"] else ""
        key = tuple(sorted((h["conf"], a["conf"]), key=lambda c: (c == "independent", c.lower())))
        pairs[key].append(f"{day(g['date']):<6} {w['team']} ({w['conf']}, {rec(w)}) {ws}, {where} {l['team']} ({l['conf']}, {rec(l)}) {ls}{ot}")
    for key in sorted(pairs, key=lambda k: [(c == "independent", c.lower()) for c in k]):
        A("")
        A(f"### {key[0]} and {key[1]}: {key[0]} {wl(M[key])}")
        out.extend(pairs[key])
    A("")
    A("## 4. Every FBS team, every game")
    A("Each line: date, win or loss, the team's score first, where it was played (home, away or neutral site), the opponent "
      "with its conference and final record.")
    lines = defaultdict(list); pts = defaultdict(lambda: [0, 0])
    for g in games:
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        ot = f" ({g['overtime']})" if g["overtime"] else ""
        tg = f" [{g['title_game'].replace('Edward Jones ', '')}]" if g["title_game"] else ""
        neutral = g["neutral_site"] == "1"
        for me, opp, name, ms, os_, where in ((g["home_id"], g["away_id"], g["away"], hs, as_, "neutral" if neutral else "home"),
                                              (g["away_id"], g["home_id"], g["home"], as_, hs, "neutral" if neutral else "away")):
            if me in teams:
                o = teams.get(opp)
                tag = f"{name} ({o['conf']}, {rec(o)})" if o else f"{name} (FCS)"
                pts[me][0] += ms; pts[me][1] += os_
                lines[me].append(f"{day(g['date']):<6} {'W' if ms > os_ else 'L'} {ms}-{os_}{ot}  {where:<7} {tag}{tg}")
    for c in confs + ["independent"]:
        members = sorted((t for t in teams.values() if t["conf"] == c), key=lambda t: t["team"].lower())
        A("")
        A(f"### {c} ({len(members)} teams)" if c != "independent" else "### Independents (2 teams, no conference)")
        for t in members:
            cr = "" if c == "independent" else f", conference {t['conf_wins']}-{t['conf_losses']}"
            A("")
            A(f"{t['team']}: {rec(t)}{cr}, points {pts[t['espn_id']][0]}-{pts[t['espn_id']][1]}")
            out.extend(lines[t["espn_id"]])
            if len(lines[t["espn_id"]]) != int(t["wins"]) + int(t["losses"]):
                raise SystemExit(f"{t['team']}: game lines do not add up to its record")
    text = "\n".join(out) + "\n"
    hit = [w for w in BANNED if w in text]
    if hit:
        raise SystemExit(f"the pack holds a word it must not: {hit}")
    return text


def write_pack(folder):
    text = build_pack(folder)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters, {text.count(chr(10)):,} lines")


# ---- the answer ----
_s = {"type": "string"}
_obj = lambda req, props: {"type": "object", "additionalProperties": False, "required": req, "properties": props}
SCHEMA = _obj(["ranking", "toughest", "toughest_case", "what_toughest_means", "case_against", "best_at_the_top", "deepest",
               "hardest_schedule", "summary"], {
    "ranking": {"type": "array", "items": _obj(["rank", "conference", "why"], {"rank": {"type": "integer"}, "conference": _s, "why": _s})},
    "toughest": _s, "toughest_case": _s, "what_toughest_means": _s, "case_against": _s,
    "best_at_the_top": _obj(["conference", "why"], {"conference": _s, "why": _s}),
    "deepest": _obj(["conference", "why"], {"conference": _s, "why": _s}),
    "hardest_schedule": _obj(["team", "why"], {"team": _s, "why": _s}),
    "summary": _s})


def check(d, confs, teams):
    """Why a reply is not a usable ranking (empty list = it is one). confs: the ten names; teams: every team name."""
    if d is None:
        return ["the reply holds no JSON object"]
    r = d.get("ranking")
    if not isinstance(r, list) or not all(isinstance(x, dict) for x in r):
        return ["no ranking list"]
    bad = []
    if [x.get("rank") for x in r] != list(range(1, len(confs) + 1)):
        bad.append(f"ranks are not 1 to {len(confs)} in order")
    names = [x.get("conference") for x in r]
    bad += [f"not one of the ten conferences: {n}" for n in names if n not in confs]
    if len(set(map(str, names))) != len(names):
        bad.append("a conference is ranked twice")
    if not bad and d.get("toughest") != names[0]:
        bad.append("\"toughest\" is not the conference ranked 1")
    for k in ("best_at_the_top", "deepest"):
        x = d.get(k)
        if not isinstance(x, dict) or x.get("conference") not in confs:
            bad.append(f"{k}: not one of the ten conferences: {x.get('conference') if isinstance(x, dict) else x}")
    h = d.get("hardest_schedule")
    said = h.get("team") if isinstance(h, dict) else None
    if not (isinstance(said, str) and (said in teams or said.split(" (")[0] in teams)):
        bad.append(f"hardest_schedule: not a team in the data: {said}")
    return bad


def fake(confs, teams, rng):
    order = list(confs); rng.shuffle(order)
    return json.dumps({"ranking": [{"rank": i + 1, "conference": c, "why": "dry run"} for i, c in enumerate(order)], "toughest": order[0],
                       "toughest_case": "dry run", "what_toughest_means": "dry run", "case_against": "dry run",
                       "best_at_the_top": {"conference": rng.choice(order), "why": "dry run"},
                       "deepest": {"conference": rng.choice(order), "why": "dry run"},
                       "hardest_schedule": {"team": rng.choice(sorted(teams)), "why": "dry run"}, "summary": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "conference"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    d = load(folder)
    confs, teams = d["confs"], {t["team"] for t in d["teams"].values()}
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one the season files give: run build_pack.py on the folder")
    prompt = open(os.path.join(HERE, "prompt-conference.md"), encoding="utf-8").read() + pack
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format conference; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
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
        rows = []
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        for n in range(1, a.tries + 1):
            t0 = time.time()
            row = {"model": model, "provider": provider, "try": n, "prompt_sha256": sha,
                   "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
            try:
                if a.dry_run:
                    text, tin, tout, usd, usage = fake(confs, teams, random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                p = B.parse(text)
                problems = check(p, confs, teams)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            p = row.get("parsed") or {}
            row["ranking"] = [x.get("conference") for x in p["ranking"]] if row["valid"] else None
            row["picks"] = {"best_at_the_top": p["best_at_the_top"]["conference"], "deepest": p["deepest"]["conference"],
                            "hardest_schedule": p["hardest_schedule"]["team"]} if row["valid"] else None
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (" > ".join(row["ranking"]) + f" | {row['picks']}" if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "toughest-conference", "format": "conference", "max_tokens": MAX_TOKENS, "season": a.season,
               "prompt_sha256": sha, "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "conferences": confs, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "ranking", "picks")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)
