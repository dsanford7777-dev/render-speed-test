#!/usr/bin/env python3
"""The bowl-picks experiment (AIRunsEverything): every AI gets the 36 bowl games of the 2026-27 season and both teams'
full 2026 seasons, and picks every game. The picks are saved so that later episodes can score them as the real games
are played (see bowls_score.py and README-bowls.md).

The pack (bowls-2026/data-pack.md) is built from bowls-2026/bowls.json (the matchups, from ESPN's postseason
scoreboard, checked against NCAA.com) and the checked game files of the bracket experiment (season-2026/games.csv
and teams.csv). It holds results only: no ranking, no poll, no betting line, no playoff field.

This file builds the pack and holds the answer shape and the check. The calls are made by bracket.py
("format": "bowls" in bracket.json), so the existing workflow runs it unchanged.

By hand:  python3 experiments/cfp/build_pack.py experiments/cfp/bowls-2026        (rebuilds the pack)
          python3 experiments/cfp/bracket.py --format bowls --season bowls-2026 --dry-run --out /tmp/x
"""
import csv, json, os, re
from collections import defaultdict
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 16000   # 36 picks with a reason each; the room is there so no reply is cut off (only the Anthropic wire format needs it)
BANNED = ("committee", "No. ", "AP ", "poll", "ranked", "ranking", "seed", "at-large", "odds", "favorite", "favored", "underdog",
          "spread", "point line")   # words the pack must not hold


def load(folder):
    """The 36 bowls, and the season's games and teams (from the folder named in bowls.json)."""
    cfg = json.load(open(os.path.join(folder, "bowls.json"), encoding="utf-8"))
    src = os.path.join(HERE, cfg["games_from"])
    games = list(csv.DictReader(open(os.path.join(src, "games.csv"), encoding="utf-8")))
    teams = {t["espn_id"]: t for t in csv.DictReader(open(os.path.join(src, "teams.csv"), encoding="utf-8"))}
    short = json.load(open(os.path.join(src, "format.json"), encoding="utf-8"))["conference_short"]
    for t in teams.values():
        t["conf"] = short[t["conference"]]
    return {"bowls": cfg["bowls"], "games": games, "teams": teams}


def day(iso, weekday=False):
    d = date.fromisoformat(iso)
    return (d.strftime("%a ") if weekday else "") + d.strftime("%b ") + str(d.day)


def season_rows(d):
    """One row per team per game: (opponent id, opponent name, my points, their points, where, the game)."""
    rows = defaultdict(list)
    for g in d["games"]:
        hs, as_ = int(g["home_score"]), int(g["away_score"])
        neutral = g["neutral_site"] == "1"
        if g["home_id"] in d["teams"]:
            rows[g["home_id"]].append((g["away_id"], g["away"], hs, as_, "neutral" if neutral else "home", g))
        if g["away_id"] in d["teams"]:
            rows[g["away_id"]].append((g["home_id"], g["home"], as_, hs, "neutral" if neutral else "away", g))
    return rows


def build_pack(folder):
    d = load(folder)
    bowls, games, teams = d["bowls"], d["games"], d["teams"]
    rows = season_rows(d)
    W = {tid: int(t["wins"]) for tid, t in teams.items()}
    L = {tid: int(t["losses"]) for tid, t in teams.items()}
    rec = lambda t: f"{t['wins']}-{t['losses']}"
    wl = lambda x: f"{x[0]}-{x[1]}"
    for tid in teams:
        if sum(r[2] > r[3] for r in rows[tid]) != W[tid] or sum(r[2] < r[3] for r in rows[tid]) != L[tid]:
            raise SystemExit(f"{teams[tid]['team']}: game lines do not add up to its record")
    h2h = defaultdict(lambda: [0, 0])            # (team, opponent) -> the team's wins and losses against that opponent
    for tid, rs in rows.items():
        for r in rs:
            h2h[(tid, r[0])][0 if r[2] > r[3] else 1] += 1

    def opp_record(tid):
        """Combined final record of the team's FBS opponents (one count per game played), leaving out their games against it."""
        w = l = 0
        for r in rows[tid]:
            if r[0] in teams:
                w += W[r[0]] - h2h[(r[0], tid)][0]; l += L[r[0]] - h2h[(r[0], tid)][1]
        return w, l

    def split(tid, test):
        return sum(1 for r in rows[tid] if test(r) and r[2] > r[3]), sum(1 for r in rows[tid] if test(r) and r[2] < r[3])

    def line(r):
        o = teams.get(r[0]); g = r[5]
        tag = f"{r[1]} ({o['conf']}, {rec(o)})" if o else f"{r[1]} (FCS)"
        ot = f" ({g['overtime']})" if g["overtime"] else ""
        tg = f" [{g['title_game'].replace('Edward Jones ', '')}]" if g["title_game"] else ""
        return f"{day(g['date']):<6} {'W' if r[2] > r[3] else 'L'} {r[2]}-{r[3]}{ot}  {r[4]:<7} {tag}{tg}"

    out = []
    A = out.append
    A("# The 2026-27 bowl games: 36 matchups and both teams' full seasons")
    A("")
    A(f"The 36 bowl games of the 2026-27 college football season that are not part of the national championship tournament, in "
      f"kickoff order (December 15, 2026 to January 2, 2027), and every game the {2 * len(bowls)} teams in them played in the 2026 "
      "season, through the conference championship games of December 4 and 5, 2026. No bowl has been played yet. Sources: "
      "matchups, dates and sites from ESPN's postseason schedule (downloaded December 10, 2026); season results from ESPN's "
      "scoreboards (downloaded December 7, 2026).")
    A("")
    A("This file holds matchups and game results and nothing else. The two teams of a bowl are always written in alphabetical "
      "order: the order means nothing.")
    A("")
    A("How to read it:")
    A("- 9-3 = 9 wins, 3 losses. \"FCS\" marks an opponent from the lower subdivision. \"independent\" marks Notre Dame and UConn, "
      "which play in no conference.")
    A("- A team's conference record counts its regular-season games against members of its own conference; a conference title "
      "game is left out of it and is marked on its game line.")
    A("- Army's record does not include its game against Navy on December 12, 2026, which had not been played when this file was made.")
    A("")
    A("## 1. The 36 bowl games")
    A("Bowl id | Bowl | Date | Played in | The two teams (conference, record)")
    for b in bowls:
        a, c = (teams[t["espn_id"]] for t in b["teams"])
        site = f"{b['city']}, {b['state']}" + (f" ({b['home_stadium_of']}'s home stadium)" if b["home_stadium_of"] else "")
        A(f"{b['id']} | {b['name']} | {day(b['date'], True)} | {site} | {a['team']} ({a['conf']}, {rec(a)}) v {c['team']} ({c['conf']}, {rec(c)})")
    A("")
    A("## 2. Each bowl: both teams' seasons")
    A("Under each team's name is a summary line counted from its games: record, conference record, points scored and allowed; its "
      "record at home, away and at neutral sites; its record against FBS teams that finished with more wins than losses, against "
      "the other FBS teams, and against FCS teams; the combined final record of its FBS opponents (one count for each game "
      "played, leaving out their games against this team); and its last five results, oldest first.")
    A("Each game line: date, win or loss, the team's score first, where it was played (home, away or neutral site), and the "
      "opponent with its conference and final record.")
    for b in bowls:
        ids = [t["espn_id"] for t in b["teams"]]
        a, c = (teams[i] for i in ids)
        A("")
        A(f"### {b['id']} {b['name']}: {a['team']} v {c['team']}")
        site = f"{b['city']}, {b['state']}" + (f", {b['home_stadium_of']}'s home stadium" if b["home_stadium_of"] else "")
        A(f"{day(b['date'], True)}, {site}.")
        met = [r for r in rows[ids[0]] if r[0] == ids[1]]
        if met:
            A("They met this season: " + "; ".join(f"{day(r[5]['date'])}, {a['team']} {r[2]}, {c['team']} {r[3]} ({r[4]} for {a['team']})" for r in met) + ".")
        else:
            A("They did not meet this season.")
        common = sorted({r[1] for r in rows[ids[0]]} & {r[1] for r in rows[ids[1]]}, key=str.lower)
        if common:
            parts = []
            for name in common:
                res = lambda tid: ", ".join(f"{'W' if r[2] > r[3] else 'L'} {r[2]}-{r[3]}" for r in rows[tid] if r[1] == name)
                parts.append(f"{name} ({a['team']} {res(ids[0])}; {c['team']} {res(ids[1])})")
            A("Opponents both played: " + "; ".join(parts) + ".")
        else:
            A("Opponents both played: none.")
        for tid in ids:
            t = teams[tid]
            pf, pa = sum(r[2] for r in rows[tid]), sum(r[3] for r in rows[tid])
            cr = "" if t["conf"] == "independent" else f", conference {t['conf_wins']}-{t['conf_losses']}"
            win = split(tid, lambda r: r[0] in teams and W[r[0]] > L[r[0]])
            rest = split(tid, lambda r: r[0] in teams and W[r[0]] <= L[r[0]])
            fcs = split(tid, lambda r: r[0] not in teams)
            last = " ".join("W" if r[2] > r[3] else "L" for r in rows[tid][-5:])
            A("")
            A(f"{t['team']} ({t['conf']}): {rec(t)}{cr}, points {pf}-{pa}")
            A(f"  home {wl(split(tid, lambda r: r[4] == 'home'))}, away {wl(split(tid, lambda r: r[4] == 'away'))}, neutral "
              f"{wl(split(tid, lambda r: r[4] == 'neutral'))}; against winning FBS teams {wl(win)}, other FBS teams {wl(rest)}, FCS teams "
              f"{wl(fcs)}; opponents' combined record {wl(opp_record(tid))}; last five: {last}")
            out.extend(line(r) for r in rows[tid])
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
SCHEMA = _obj(["picks", "upset_special", "closest_game", "how_i_picked", "summary"], {
    "picks": {"type": "array", "items": _obj(["bowl", "winner", "loser", "score", "why"], {k: _s for k in ("bowl", "winner", "loser", "score", "why")})},
    "upset_special": _obj(["bowl", "team", "why"], {"bowl": _s, "team": _s, "why": _s}),
    "closest_game": _obj(["bowl", "why"], {"bowl": _s, "why": _s}),
    "how_i_picked": _s, "summary": _s})


def bowl_id(x):
    """"B7", "b07", "B07 Famous Idaho Potato Bowl" -> "B07"; anything else -> None."""
    m = re.match(r"\s*[Bb]0*(\d{1,2})\b", str(x))
    return f"B{int(m.group(1)):02d}" if m else None


def normal(x, two):
    """A model may copy the pack's cell, "Tulsa (American, 7-5)": then the name is what stands before " (". A whole
    string that is one of the two names ("Miami (OH)") is kept as it is."""
    x = str(x).strip()
    while x not in two and " (" in x:
        x = x.rsplit(" (", 1)[0].strip()
    return x


def check(d, bowls):
    """Why a reply is not a usable set of picks (empty list = it is one). bowls: {id: (team, team)}."""
    if d is None:
        return ["the reply holds no JSON object"]
    p = d.get("picks")
    if not isinstance(p, list) or not all(isinstance(x, dict) for x in p):
        return ["no picks list"]
    bad = []
    ids = [bowl_id(x.get("bowl")) for x in p]
    if sorted(i or "" for i in ids) != sorted(bowls):
        missing = sorted(set(bowls) - set(ids)); twice = sorted({i for i in ids if i and ids.count(i) > 1})
        return [f"the picks are not the 36 bowls, each once ({len(p)} picks; missing {missing or 'none'}; twice {twice or 'none'}; "
                f"unknown {[x.get('bowl') for x, i in zip(p, ids) if i not in bowls] or 'none'})"]
    won = {}
    for x, i in zip(p, ids):
        two = bowls[i]
        w, l = normal(x.get("winner"), two), normal(x.get("loser"), two)
        if {w, l} != set(two):
            bad.append(f"{i}: should be {' v '.join(two)}, the reply has {x.get('winner')} over {x.get('loser')}")
        m = re.fullmatch(r"\s*(\d{1,3})\s*-\s*(\d{1,3})\s*", str(x.get("score", "")))
        if not m or int(m.group(1)) <= int(m.group(2)):
            bad.append(f"{i}: the score {x.get('score')!r} is not <winner's points>-<loser's points>")
        won[i] = w
    u = d.get("upset_special")
    ui = bowl_id(u.get("bowl")) if isinstance(u, dict) else None
    if ui not in bowls:
        bad.append(f"upset_special: not one of the 36 bowls: {u.get('bowl') if isinstance(u, dict) else u}")
    elif normal(u.get("team"), bowls[ui]) != won.get(ui):
        bad.append(f"upset_special: {u.get('team')} is not the team the reply picked to win {ui}")
    c = d.get("closest_game")
    if not isinstance(c, dict) or bowl_id(c.get("bowl")) not in bowls:
        bad.append(f"closest_game: not one of the 36 bowls: {c.get('bowl') if isinstance(c, dict) else c}")
    return bad


def picks_of(d, bowls):
    """A valid reply as scorable rows, in the reply's own order (most confident first):
    [{"bowl", "winner", "loser", "score", "confidence"}]; confidence 36 for the first pick down to 1 for the last."""
    n = len(d["picks"])
    return [{"bowl": bowl_id(x["bowl"]), "winner": normal(x["winner"], bowls[bowl_id(x["bowl"])]),
             "loser": normal(x["loser"], bowls[bowl_id(x["bowl"])]), "score": re.sub(r"\s", "", x["score"]), "confidence": n - k}
            for k, x in enumerate(d["picks"])]


def fake(bowls, rng):
    order = sorted(bowls); rng.shuffle(order)
    picks = []
    for i in order:
        two = list(bowls[i]); rng.shuffle(two); lose = rng.randint(3, 30)
        picks.append({"bowl": i, "winner": two[0], "loser": two[1], "score": f"{lose + rng.randint(1, 21)}-{lose}", "why": "dry run"})
    u = rng.choice(picks)
    return json.dumps({"picks": picks, "upset_special": {"bowl": u["bowl"], "team": u["winner"], "why": "dry run"},
                       "closest_game": {"bowl": rng.choice(order), "why": "dry run"}, "how_i_picked": "dry run", "summary": "dry run"})


def run(a, B):
    """Called by bracket.py ("format": "bowls"); B is the bracket module (its callers, prices and limits).
    One question per model per try, each a fresh call. Saved as <model>/try-N.json, then summary.json."""
    import hashlib, random, sys, time
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    folder = os.path.join(HERE, a.season)
    d = load(folder)
    bowls = {b["id"]: tuple(t["team"] for t in b["teams"]) for b in d["bowls"]}
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != build_pack(folder):
        sys.exit("the pack on disk is not the one the season files give: run build_pack.py on the folder")
    prompt = open(os.path.join(HERE, "prompt-bowls.md"), encoding="utf-8").read() + pack
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format bowls; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)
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
                    text, tin, tout, usd, usage = fake(bowls, random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, SCHEMA)
                p = B.parse(text)
                problems = check(p, bowls)
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            row["picks"] = picks_of(row["parsed"], bowls) if row["valid"] else None
            row["upset_special"] = bowl_id(row["parsed"]["upset_special"]["bowl"]) if row["valid"] else None
            row["closest_game"] = bowl_id(row["parsed"]["closest_game"]["bowl"]) if row["valid"] else None
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                  + (", ".join(f"{x['bowl']} {x['winner']}" for x in sorted(row["picks"], key=lambda x: x["bowl"]))
                     if row["valid"] else "; ".join(row["problems"])), flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "bowl-picks", "format": "bowls", "max_tokens": MAX_TOKENS, "season": a.season,
               "prompt_sha256": sha, "prompt_characters": len(prompt), "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "bowls": {i: list(two) for i, two in bowls.items()},
               "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "picks", "upset_special", "closest_game")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)
