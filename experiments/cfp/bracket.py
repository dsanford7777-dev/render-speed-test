#!/usr/bin/env python3
"""Playoff bracket experiment for the AIRunsEverything channel: every AI gets the same season record and builds
its own 12-team College Football Playoff bracket. Not a town: one question, asked a few times per model.

Runs on GitHub Actions: push bracket.json to main (see .github/workflows/bracket.yml), for example
  {"name": "cfp-bracket-1", "season": "season-2026", "tries": 3,
   "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}
By hand:   python3 experiments/cfp/bracket.py --dry-run --out /tmp/x          (no API call, costs nothing)

A "format" "cfp12nr" (season folder season-2026-norank, prompt-norank.md) is the 12-team question again with every
ranking taken out of the data: see "The no-rankings question" in README.md.

"cfp12easy" (season-2026-easywins, prompt-easywins.md, README-easywins.md) is the no-rankings bracket with every win over
a team without a winning record deleted from the season; every loss stays.
"cfp12full" (season-2026-full, prompt-full.md, README-full.md) is the no-rankings bracket asked from a much fuller
pack: points by quarter, team statistics, head-to-head, awards and the ten seasons before, after a viewer's comment.
Two more for the SEC bias episode (README-secbias.md), both with no rankings: "cfp12sec" (season-2026-norank,
prompt-secbias.md: the same question with one binding rule, a loss by an SEC team counts as 60% of a normal loss) and
"cfp12blind" (season-2026-blind, prompt-blind.md: the same pack with every team and conference name replaced by a
code; the key, blind-key.json, is never part of the prompt; summary.json also gives each bracket in real names).

Two questions ("format"): "cfp12" (the default: build a 12-team bracket, prompt.md) and "cfp24" (pick and seed 24 teams
under the format that starts with the 2027 season and play all 23 games to a champion, prompt-24.md). The workflow
passes no format, so without --format the runner reads "format" from bracket.json at the repo root.

A third "format", "heisman" (season folder heisman-2026), is not a bracket at all: two questions about the 2026
Heisman Trophy, each asked in its own fresh call (see heisman.py and README-heisman.md).

A fourth, "conference" (season folder conf-2026): rank the ten conferences from toughest to least tough, from game
results alone (see conference.py and README-conference.md).

A sixth, "coach" (folder coach-2026): two questions about the 2026 coach of the year, each asked in its own fresh call
(see coach.py and README-coach.md).

A fifth, "christmas" (folder christmas-2026), is not football: "Is Christmas idol worship?", each AI's own verdict on five
exhibits from one evidence sheet (see christmas.py and README-christmas.md).

A sixth, "cfppicks" (season folder season-2026, the first run's pack byte for byte): pick the winner and score of all 11
games of the real playoff before any is played, to be scored against the results (see picks.py and README-picks.md).

"cfpswapin" (same season folder) is "cfppicks" with one team changed: "replacement" in bracket.json (for example "Alabama")
plays as the 12 seed in place of Boise State (see swapin.py and README-swapin.md).

After the real first round, "cfprepicks" (same season folder and pack): each AI sees the four real results and its own
official picks from cfp-picks-1 and picks the seven games left again (see repicks.py and README-repicks.md). The run
refuses to start until the four results are in picks-2026.json.

A sixth, "country" (folder country-2026), is not football either: every AI builds the same made-up country, governs it
through a crisis and scores the others, in three stages (see country.py and README-country.md).

Another, "swap" (folder swap-2026): what if certain teams had played in another conference? The no-rankings pack plus
a few "trades" of two teams' schedules; each AI replays them and builds its bracket again (see swap.py and
README-swap.md).

Another, "hires" (folder hires-2026): grade every head-coach hire of the 2026-27 cycle for fit, from one sheet of
checked facts (see hires.py and README-hires.md).

Another, "story" (folder story-2026), is not football: "Which story of 2026 was the biggest?", each AI's own top five from
one sheet of checked facts (see story.py and README-story.md).

Another, "zombies" (folder zombies-26), is a survival game: four AIs share one fire station and one is secretly bitten (see
zombies.py and README-zombies.md).
Another, "hideout" (folder hideout-2027), is the survival tournament: each AI hides one human for seven days and hunts the other
three, then all four agree on one plan (see hideout.py and README-hideout.md).
Another, "house" (folder house-2027), is the $100,000 house: each AI designs a home, fixed code measures it (see house.py and README-house.md).
Another, "grocery" (folder grocery-mv), is 30 days of food for a family of four: each AI plans, fixed code writes the receipt (see grocery.py and README-grocery.md).

Another, "dream" (folder dream-2026): a college champion against the NFL's worst team of the same season, four games,
each AI coaching each side once, on the football draft's engine and coaching code (see dream.py and README-dream.md).

Another, "draft" (folder draft-2026), is a game: four AIs snake-draft units from the 44 teams of the 2004 to 2025 title
games and coach them through a seeded drive-by-drive tournament (see draft.py and README-draft.md). "tries" must be 1.

"mascots" (folders mascots-*): which mascot is the dumbest, by a rulebook each AI writes itself; the only format that sends
photos (see mascots.py and README-mascots.md).

"uniforms" (folder uniforms-12): the most iconic home uniform, by name and by covered picture (see uniforms.py and README-uniforms.md).

"alltime" (folder alltime-four): four undefeated champions of different seasons in a four-team playoff, with and without
their names (see alltime.py and README-alltime.md).
"relegation" (folder relegation-2026): losing NFL teams with and without relegation (see relegation.py and README-relegation.md).

"dominant" (folder dominant-26): rank the most dominant of 26 college football seasons, with the names hidden, with the
bowls added and with the names shown (see dominant.py and README-dominant.md).

"takeover" (folder takeover-2026): the AI takeover, every model against every model (see ../takeover.py and README-takeover.md).
"qbtiers" (folder qb-26): sort 26 quarterbacks into tiers, then again when championships do not count (see qbtiers.py and
README-qbtiers.md).
"greatcoach" (folder coaches-16): rank 16 college football coaches, then again with what each one inherited, then pick one for
a single game (see greatcoach.py and README-greatcoach.md).
"heisrob" (folder heisman-robbed): vote again in eight Heisman races, before and after the bowl games (see heisrob.py and
README-heisrob.md).
"movies" (folder movies-10): ten movie futures, and three villains judged as an AI and as a human (see movies.py and README-movies.md).
"flips" (folder flips-12): twelve recruiting flips, which one hurt the old school most, and one undo (see flips.py and README-flips.md).
"electric" (folder electric-16): a 16-player bracket for the most electrifying college football player, voted head to head
(see electric.py and README-electric.md).
"offer" (folder signing-offers): which of four offers a five-star quarterback signs, locked in, with a transfer, and at what
price he would change his mind (see offer.py and README-offer.md).
"dreamoff" (folder dream-offenses): points for two dream offenses against one defense, with the quarterbacks as posted, swapped
and real (see dreamoff.py and README-dreamoff.md).
"gamegrade" (folder title-2027): odds and grades for a real game from its play-by-play, names on and hidden (see gamegrade.py and
README-gamegrade.md).
"champs" (folder champs-2100): every champion until 2100, then again when all schools have the same money (see champs.py and
README-champs.md).

And "bowls" (folder bowls-2026): pick the winner of each of the 36 bowl games from both teams' season results;
the picks are saved to be scored as the games are played (see bowls.py, bowls_score.py and README-bowls.md).

Every model gets one user message: experiments/cfp/prompt.md followed by <season>/data-pack.md, byte for byte the
same for all of them (saved as prompt.txt with its SHA-256). Models are called the way the town runs call them:
Claude straight from Anthropic with default settings, the others through Kie.ai with reasoning at its lowest
documented level. Each try is a fresh call that knows nothing of the others.

What is saved in --out: prompt.txt, and per model <model>/try-N.json (the reply exactly as it came, the parsed
bracket, whether it is a valid bracket and why not, tokens, cost, seconds), then summary.json. A reply that is not a
valid bracket is kept and reported, never asked again: a model gets exactly "tries" tries. Never prints a key.
"""
import argparse, csv, hashlib, json, os, random, re, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
API_URL = "https://api.anthropic.com/v1/messages"
PRICES = {  # USD per 1M tokens (input, output), direct Anthropic calls. Same table as town_v3.py (checked 2026-12-03).
    "claude-haiku-5-5": (0.10, 0.50), "claude-sonnet-5-5": (2.00, 10.00), "claude-opus-5-5": (4.00, 20.00),
}
PRICES_LONG = {"claude-haiku-5-5": (100_000, 0.50, 2.50)}   # a prompt over 100,000 tokens is charged at these rates (Claude API model table dated 2026-11-03); only the cost this file logs depends on it
KIE = "https://api.kie.ai"
KIE_CREDIT_USD = 0.005
KIE_MODELS = {  # same table as town_v3.py
    "claude-haiku-5-5": ("anthropic", "/claude/v1/messages"),
    "claude-sonnet-5-5": ("anthropic", "/claude/v1/messages"),
    "gpt-6-1-terra": ("responses", "/codex/v1/responses"),
    "gpt-6-2-sol": ("responses", "/codex/v1/responses"),
    "gemini-3-8-flash": ("chat", "/gemini-3-8-flash-openai/v1/chat/completions"),
    "gemini-4-hydrogen": ("chat", "/gemini-4-hydrogen-openai/v1/chat/completions"),
    "grok-4-7": ("responses", "/grok/v1/responses"),
    "grok-4-3": ("responses", "/grok/v1/responses"),
}
MAX_TOKENS = 6000   # room for the whole answer; only the Anthropic wire format needs the number (cfp24: MAX_TOKENS_24)
MAX_TOKENS_HEISMAN = 8000   # the Heisman answers are short; the room is there so no reply is cut off
MAX_TOKENS_24 = 16000   # 24 seeds and 23 games; cfp-bracket-1 showed 6,000 can cut a 12-team answer short
_pick = {"type": "object", "additionalProperties": False, "required": ["team", "why"],
         "properties": {"team": {"type": "string"}, "why": {"type": "string"}}}
SCHEMA = {"type": "object", "additionalProperties": False,
          "required": ["bracket", "first_four_out", "followed_automatic_bid_rules", "rules_note", "biggest_disagreement",
                       "champion", "champion_why", "summary"],
          "properties": {
              "bracket": {"type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["seed", "team", "why"],
                                                     "properties": {"seed": {"type": "integer"}, "team": {"type": "string"}, "why": {"type": "string"}}}},
              "first_four_out": {"type": "array", "items": _pick},
              "followed_automatic_bid_rules": {"type": "boolean"}, "rules_note": {"type": "string"},
              "biggest_disagreement": {"type": "string"}, "champion": {"type": "string"}, "champion_why": {"type": "string"},
              "summary": {"type": "string"}}}


# cfp12nr: the same bracket; "biggest_disagreement" (with a committee the model is not shown) gives way to two questions
SCHEMA_NR = {"type": "object", "additionalProperties": False,
             "required": [k if k != "biggest_disagreement" else "what_decided_it" for k in SCHEMA["required"]] + ["hardest_call"],
             "properties": {**{k: v for k, v in SCHEMA["properties"].items() if k != "biggest_disagreement"},
                            "what_decided_it": {"type": "string"}, "hardest_call": {"type": "string"}}}


# cfp12sec: the same, plus what the SEC rule changed
SCHEMA_SEC = {"type": "object", "additionalProperties": False, "required": SCHEMA_NR["required"] + ["sec_rule_effect"],
              "properties": {**SCHEMA_NR["properties"], "sec_rule_effect": {"type": "string"}}}
# cfp12full: the no-rankings bracket from the full-data pack, plus what the added data changed
SCHEMA_FULL = {"type": "object", "additionalProperties": False, "required": SCHEMA_NR["required"] + ["stats_effect", "history_effect", "awards_effect"],
               "properties": {**SCHEMA_NR["properties"], "stats_effect": {"type": "string"}, "history_effect": {"type": "string"}, "awards_effect": {"type": "string"}}}
NR_FORMATS = {"cfp12nr": "prompt-norank.md", "cfp12sec": "prompt-secbias.md", "cfp12blind": "prompt-blind.md"}
FORMATS = ("cfp12", "cfp12nr", "cfp12sec", "cfp12blind", "cfp12full", "cfp12easy", "cfp24", "heisman", "conference", "christmas", "swap", "country", "coach", "hires", "story", "draft", "cfppicks", "cfpswapin", "cfprepicks", "dream", "bowls", "fiesta", "crossing", "mascots", "alltime", "dominant", "uniforms", "qbtiers", "greatcoach", "relegation", "takeover", "street", "zombies", "virus", "heisrob", "electric", "offer", "dreamoff", "island", "crime", "ambulance", "champs", "flips", "undefeated", "movies", "gamegrade", "hideout", "house", "grocery", "careers")


SCHEMA24 = {"type": "object", "additionalProperties": False,
            "required": ["field", "first_four_out", "followed_automatic_bid_rules", "rules_note", "games", "champion", "champion_why",
                         "biggest_upset", "summary"],
            "properties": {
                "field": SCHEMA["properties"]["bracket"], "first_four_out": {"type": "array", "items": _pick},
                "followed_automatic_bid_rules": {"type": "boolean"}, "rules_note": {"type": "string"},
                "games": {"type": "array", "items": {"type": "object", "additionalProperties": False,
                                                     "required": ["game", "winner", "loser", "score", "why"],
                                                     "properties": {k: {"type": "string"} for k in ("game", "winner", "loser", "score", "why")}}},
                "champion": {"type": "string"}, "champion_why": {"type": "string"}, "biggest_upset": {"type": "string"},
                "summary": {"type": "string"}}}
# The 24-team bracket (collegefootballplayoff.com, "About the 24-Team CFP Format", Nov 9 2026): game id -> its two sides.
# A side is a seed number or the id of the game whose winner plays here.
GAMES24 = ([(f"R1-{a}v{33 - a}", a, 33 - a) for a in range(9, 17)]
           + [(f"R2-{k}", k, f"R1-{17 - k}v{16 + k}") for k in range(1, 9)]
           + [("QF-1v8", "R2-1", "R2-8"), ("QF-4v5", "R2-4", "R2-5"), ("QF-3v6", "R2-3", "R2-6"), ("QF-2v7", "R2-2", "R2-7"),
              ("SF-A", "QF-1v8", "QF-4v5"), ("SF-B", "QF-3v6", "QF-2v7"), ("FINAL", "SF-A", "SF-B")])


class ProviderError(Exception):
    pass


def post(url, headers, body, timeout=600):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def call_anthropic(model, prompt, key, max_tokens=MAX_TOKENS, images=None, effort=None):
    """Returns (text, input_tokens, output_tokens, usd, raw usage). images: [(label, media type, base64, url or None)], shown after the prompt."""
    content = prompt
    if images:
        content = [{"type": "text", "text": prompt}]
        for label, media, b64, _ in images:
            content += [{"type": "text", "text": label}, {"type": "image", "source": {"type": "base64", "media_type": media, "data": b64}}]
    body = {"model": model, "max_tokens": max_tokens, "messages": [{"role": "user", "content": content}]}
    if effort:                                             # left out, the model uses its own default (medium for claude-haiku-5-5); thinking counts against max_tokens
        body["output_config"] = {"effort": effort}
    last = ""
    for attempt in range(7):
        try:
            d = post(API_URL, {"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"}, body)
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read().decode(errors='replace')[:200]}"
            if e.code not in (408, 429, 500, 502, 503, 504, 529):
                raise ProviderError(f"Anthropic refused the request for {model}: {last}")
            time.sleep(min(2 ** attempt, 30)); continue
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            last = repr(e)[:200]; time.sleep(min(2 ** attempt, 30)); continue
        text = "".join(b.get("text", "") for b in d.get("content", []) if isinstance(b, dict))
        if d.get("stop_reason") == "max_tokens":
            text += "\n[CUT OFF AT MAX_TOKENS]"
        u = d.get("usage", {})
        tin = u.get("input_tokens", 0) + u.get("cache_creation_input_tokens", 0) + u.get("cache_read_input_tokens", 0)
        pin, pout = PRICES_LONG[model][1:] if model in PRICES_LONG and tin > PRICES_LONG[model][0] else PRICES[model]
        return text, tin, u.get("output_tokens", 0), (tin * pin + u.get("output_tokens", 0) * pout) / 1e6, u
    raise ProviderError(f"Anthropic kept failing for {model}: {last}")


def call_kie(model, prompt, key, wait_minutes, max_tokens=MAX_TOKENS, schema=SCHEMA, images=None):
    """images: as in call_anthropic; sent as the url when it has one, else as a data URI. Returns (text, input_tokens, output_tokens, usd, raw usage). Same wire handling as town_v3.py: one user
    message, reasoning at its lowest documented level. Kie.ai reports many errors inside an HTTP 200 body."""
    fmt, path = KIE_MODELS[model]
    if fmt == "anthropic":
        body = {"model": model, "max_tokens": max_tokens, "stream": False, "thinkingFlag": False,
                "messages": [{"role": "user", "content": prompt}]}
    elif fmt == "responses":
        body = {"model": model, "stream": False, "reasoning": {"effort": "low"},
                "input": [{"role": "user", "content": [{"type": "input_text", "text": prompt}]}],
                "text": {"format": {"type": "json_schema", "name": "bracket", "strict": True, "schema": schema}}}
    else:
        body = {"stream": False, "reasoning_effort": "low",
                "messages": [{"role": "user", "content": [{"type": "text", "text": prompt}]}]}
    if images:
        if fmt == "anthropic":
            raise ProviderError("photos to a Claude model go straight to Anthropic, not here")
        parts = body["input"][0]["content"] if fmt == "responses" else body["messages"][0]["content"]
        for label, media, b64, url in images:
            src = url or f"data:{media};base64,{b64}"
            parts += ([{"type": "input_text", "text": label}, {"type": "input_image", "image_url": src}] if fmt == "responses"
                      else [{"type": "text", "text": label}, {"type": "image_url", "image_url": {"url": src}}])
    give_up, attempt, last = time.time() + 60 * wait_minutes, 0, ""
    while attempt < 8 or time.time() < give_up:
        attempt += 1
        try:
            d = post(KIE + path, {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}, body)
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read().decode(errors='replace')[:200]}"
            if e.code in (400, 401, 402, 404, 422):
                raise ProviderError(f"Kie.ai refused the request for {model}: {last}")
            time.sleep(min(2 ** attempt, 30)); continue
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            last = repr(e)[:200]; time.sleep(min(2 ** attempt, 30)); continue
        has_result = isinstance(d, dict) and any(k in d for k in ("choices", "output", "content"))
        if isinstance(d, dict) and not has_result and d.get("code") not in (200, None):
            last = f"code {d.get('code')}: {str(d.get('msg'))[:200]}"
            if d.get("code") in (400, 401, 402, 404, 422, 505):
                raise ProviderError(f"Kie.ai refused the request for {model}: {last}")
            time.sleep(min(2 ** attempt, 30)); continue
        if not has_result:
            last = ("error: " + str(d.get("error"))[:200]) if isinstance(d, dict) and d.get("error") else "no result in body: " + json.dumps(d)[:200]
            time.sleep(min(2 ** attempt, 30)); continue
        u = d.get("usage") or {}
        usd = float(d.get("credits_consumed") or 0) * KIE_CREDIT_USD
        if fmt == "anthropic":
            text = "".join(b.get("text", "") for b in d.get("content", []) if isinstance(b, dict))
            if d.get("stop_reason") == "max_tokens":
                text += "\n[CUT OFF AT MAX_TOKENS]"
            return text, u.get("input_tokens", 0), u.get("output_tokens", 0), usd, u
        if fmt == "responses":
            text = "".join(c.get("text", "") for it in d.get("output", []) if it.get("type") == "message"
                           for c in it.get("content", []) if c.get("type") == "output_text")
            if d.get("status") not in ("completed", None):
                text += f"\n[STATUS {d.get('status')}]"
            return text, u.get("input_tokens", 0), u.get("output_tokens", 0), usd, u
        ch = (d.get("choices") or [{}])[0]
        text = (ch.get("message") or {}).get("content") or ""
        if isinstance(text, list):
            text = "".join(p.get("text", "") for p in text if isinstance(p, dict))
        if ch.get("finish_reason") == "length":
            text += "\n[CUT OFF AT MAX_TOKENS]"
        return text, u.get("prompt_tokens", 0), u.get("completion_tokens", 0), usd, u
    raise ProviderError(f"Kie.ai kept failing for {model}: {last}")


def parse(text):
    """The first JSON object in the reply, or None."""
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        return None
    try:
        d = json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
    return d if isinstance(d, dict) else None


def check(d, teams):
    """Why a reply is not a usable bracket (empty list = it is one). Team names must be the data's own."""
    if d is None:
        return ["the reply holds no JSON object"]
    bad = []
    b = d.get("bracket")
    if not isinstance(b, list) or not all(isinstance(x, dict) for x in b):
        return ["no bracket list"]
    if [x.get("seed") for x in b] != list(range(1, 13)):
        bad.append("seeds are not 1 to 12 in order")
    names = [x.get("team") for x in b]
    bad += [f"unknown team: {n}" for n in names if n not in teams]
    if len(set(names)) != len(names):
        bad.append("a team is in the bracket twice")
    out = d.get("first_four_out")
    if not isinstance(out, list) or not all(isinstance(x, dict) for x in out):
        bad.append("no first_four_out list")
    else:
        bad += [f"unknown team left out: {x.get('team')}" for x in out if x.get("team") not in teams]
        bad += [f"left out but also in the bracket: {x.get('team')}" for x in out if x.get("team") in names]
    if d.get("champion") not in names:
        bad.append("the champion is not in the bracket")
    return bad


def check24(d, teams):
    """Why a reply is not a usable 24-team playoff (empty list = it is one): 24 seeded teams from the data, and 23
    games in the bracket's order, each between the two teams the bracket and the earlier results put there."""
    if d is None:
        return ["the reply holds no JSON object"]
    bad = []
    f = d.get("field")
    if not isinstance(f, list) or not all(isinstance(x, dict) for x in f):
        return ["no field list"]
    if [x.get("seed") for x in f] != list(range(1, 25)):
        return ["seeds are not 1 to 24 in order"]
    names = [x.get("team") for x in f]
    bad += [f"unknown team: {n}" for n in names if n not in teams]
    if len(set(names)) != len(names):
        bad.append("a team is in the field twice")
    out = d.get("first_four_out")
    if not isinstance(out, list) or not all(isinstance(x, dict) for x in out):
        bad.append("no first_four_out list")
    else:
        bad += [f"unknown team left out: {x.get('team')}" for x in out if x.get("team") not in teams]
        bad += [f"left out but also in the field: {x.get('team')}" for x in out if x.get("team") in names]
    g = d.get("games")
    if not isinstance(g, list) or not all(isinstance(x, dict) for x in g):
        return bad + ["no games list"]
    if [x.get("game") for x in g] != [gid for gid, _, _ in GAMES24]:
        return bad + ["the games are not the 23 games of the bracket, in order"]
    won = {}
    for x, (gid, a, b) in zip(g, GAMES24):
        sides = {names[s - 1] if isinstance(s, int) else won.get(s) for s in (a, b)}
        if {x.get("winner"), x.get("loser")} != sides or x.get("winner") == x.get("loser"):
            bad.append(f"{gid}: should be {' v '.join(sorted(str(t) for t in sides))}, the reply has {x.get('winner')} over {x.get('loser')}")
        m = re.fullmatch(r"\s*(\d{1,3})\s*-\s*(\d{1,3})\s*", str(x.get("score", "")))
        if not m or int(m.group(1)) <= int(m.group(2)):
            bad.append(f"{gid}: the score {x.get('score')!r} is not <winner's points>-<loser's points>")
        won[gid] = x.get("winner")
    if d.get("champion") != won.get("FINAL"):
        bad.append("the champion is not the winner of the FINAL")
    return bad


def fake_reply24(teams, rng):
    """--dry-run: a made-up 24-team playoff (the committee's top 24, shuffled a little, coin-flip games)."""
    pool = teams[:25]; rng.shuffle(pool)
    names, won, games = pool[:24], {}, []
    for gid, a, b in GAMES24:
        t = [names[s - 1] if isinstance(s, int) else won[s] for s in (a, b)]; rng.shuffle(t)
        won[gid] = t[0]; lose = rng.randint(3, 30)
        games.append({"game": gid, "winner": t[0], "loser": t[1], "score": f"{lose + rng.randint(1, 21)}-{lose}", "why": "dry run"})
    return json.dumps({"field": [{"seed": i + 1, "team": t, "why": "dry run"} for i, t in enumerate(names)],
                       "first_four_out": [{"team": t, "why": "dry run"} for t in pool[24:25]],
                       "followed_automatic_bid_rules": False, "rules_note": "dry run", "games": games, "champion": won["FINAL"],
                       "champion_why": "dry run", "biggest_upset": "dry run", "summary": "dry run"})


def fake_reply(teams, rng):
    """--dry-run: a made-up bracket from the committee's own order, shuffled a little. Exercises the plumbing only."""
    pool = teams[:16]; rng.shuffle(pool)
    return json.dumps({"bracket": [{"seed": i + 1, "team": t, "why": "dry run"} for i, t in enumerate(pool[:12])],
                       "first_four_out": [{"team": t, "why": "dry run"} for t in pool[12:16]],
                       "followed_automatic_bid_rules": False, "rules_note": "dry run", "biggest_disagreement": "dry run",
                       "champion": pool[0], "champion_why": "dry run", "summary": "dry run"})


def run_heisman(a):
    """Two questions per model per try, each a fresh call: "open" (the whole player pool, never told the finalists)
    and "finalists" (the four real finalists). Saved as <model>/open-try-N.json and <model>/finalists-try-N.json."""
    sys.path.insert(0, HERE)
    import heisman
    folder = os.path.join(HERE, a.season)
    d = heisman.load(folder)
    players = {r["player"]: r["team"] for r in d["players"]}
    four = [f["player"] for f in d["finalists"]["finalists"]]
    rd = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
    packs = {"open": rd(folder, "data-pack.md"), "finalists": rd(folder, "finalists-pack.md")}
    if packs["open"] != heisman.build_open_pack(folder) or packs["finalists"] != heisman.build_finalists_pack(folder):
        sys.exit("a pack on disk is not the one the season files give: run build_pack.py on the folder")
    Q = {"open": (rd(HERE, "prompt-heisman-open.md") + packs["open"], heisman.SCHEMA_OPEN, lambda x: heisman.check_open(x, players),
                  lambda rng: heisman.fake_open(d["players"], rng), "top_four"),
         "finalists": (rd(HERE, "prompt-heisman-finalists.md") + packs["finalists"], heisman.SCHEMA_FINALISTS, lambda x: heisman.check_finalists(x, four),
                       lambda rng: heisman.fake_finalists(four, rng), "ranking")}
    sha = {q: hashlib.sha256(Q[q][0].encode()).hexdigest() for q in Q}
    os.makedirs(a.out, exist_ok=True)
    for q in Q:
        open(os.path.join(a.out, f"prompt-{q}.txt"), "w", encoding="utf-8").write(Q[q][0])
        print(f"heisman, question {q}: {len(Q[q][0]):,} characters, sha256 {sha[q][:16]}", flush=True)
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (PRICES if provider == "anthropic" else KIE_MODELS):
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
            for q, (prompt, schema, checker, faker, listkey) in Q.items():
                t0 = time.time()
                row = {"model": model, "provider": provider, "question": q, "try": n, "prompt_sha256": sha[q],
                       "asked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
                try:
                    if a.dry_run:
                        text, tin, tout, usd, usage = faker(random.Random(f"{model}{q}{n}")), 0, 0, 0.0, {}
                    elif provider == "anthropic":
                        text, tin, tout, usd, usage = call_anthropic(model, prompt, keys["anthropic"], MAX_TOKENS_HEISMAN)
                    else:
                        text, tin, tout, usd, usage = call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, MAX_TOKENS_HEISMAN, schema)
                    p = parse(text)
                    problems = checker(p)
                    row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": p,
                                "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
                except ProviderError as e:
                    row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
                row["seconds"] = round(time.time() - t0, 1)
                json.dump(row, open(os.path.join(a.out, model, f"{q}-try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
                row["picks"] = [x.get("player") for x in row["parsed"][listkey]] if row["valid"] else None
                print(f"{model} {q} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: "
                      f"{', '.join(row['picks']) if row['valid'] else '; '.join(row['problems'])}", flush=True)
                rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]
    summary = {"experiment": "heisman", "format": "heisman", "max_tokens": MAX_TOKENS_HEISMAN, "season": a.season, "prompt_sha256": sha,
               "prompt_characters": {q: len(Q[q][0]) for q in Q}, "tries_per_model": a.tries, "dry_run": a.dry_run,
               "kie_wait_minutes": a.kie_wait_minutes, "finalists": four, "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{k: r.get(k) for k in ("model", "provider", "question", "try", "answered", "valid", "problems", "usd", "seconds",
                                                 "input_tokens", "output_tokens", "picks")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


def kie_reachable(a):
    """Stop before anything is asked or saved if a Kie.ai model is listed and Kie.ai's address does not resolve. Run
    conf-toughest-1 (Dec 8 2026) met this: the domain was gone from DNS, every Kie.ai call waited its full 20 minutes,
    and the run took an hour to return Claude's answers alone. Stopping here leaves the run name unused."""
    if a.dry_run or not any(str(m).startswith("kie:") for m in a.models):
        return
    import socket
    host = KIE.split("//", 1)[1]
    for attempt in range(4):
        try:
            socket.getaddrinfo(host, 443)
            return
        except socket.gaierror as e:
            last = e
            time.sleep(5 * (attempt + 1))
    sys.exit(f"{host} does not resolve ({last}): Kie.ai cannot be reached. Nothing was asked and nothing was saved; "
             "run again under the same name when it is back.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--season", default="season-2026")
    ap.add_argument("--models", nargs="+", default=["anthropic:claude-haiku-5-5"])
    ap.add_argument("--tries", type=int, default=3)
    ap.add_argument("--kie-wait-minutes", type=float, default=20)
    ap.add_argument("--out", required=True)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--format", choices=FORMATS, help='default: "format" in bracket.json at the repo root, else cfp12')
    ap.add_argument("--replacement", help='format cfpswapin: the team put in the 12 seed; default: "replacement" in bracket.json')
    a = ap.parse_args()
    if not a.format:
        cfg = os.path.join(HERE, "..", "..", "bracket.json")
        a.format = (json.load(open(cfg, encoding="utf-8")).get("format") if os.path.isfile(cfg) else None) or "cfp12"
        if a.format not in FORMATS:
            sys.exit('bracket.json "format" must be one of ' + ", ".join(f'"{f}"' for f in FORMATS))
    kie_reachable(a)
    if a.format == "heisman":
        return run_heisman(a)
    if a.format == "conference":
        sys.path.insert(0, HERE)
        import conference
        return conference.run(a, sys.modules[__name__])
    if a.format == "christmas":
        sys.path.insert(0, HERE)
        import christmas
        return christmas.run(a, sys.modules[__name__])
    if a.format == "cfppicks":
        sys.path.insert(0, HERE)
        import picks
        return picks.run(a, sys.modules[__name__])
    if a.format == "cfpswapin":
        sys.path.insert(0, HERE)
        import swapin
        return swapin.run(a, sys.modules[__name__])
    if a.format == "cfprepicks":
        sys.path.insert(0, HERE)
        import repicks
        return repicks.run(a, sys.modules[__name__])
    if a.format == "coach":
        sys.path.insert(0, HERE)
        import coach
        return coach.run(a, sys.modules[__name__])
    if a.format == "country":
        sys.path.insert(0, HERE)
        import country
        return country.run(a, sys.modules[__name__])
    if a.format == "swap":
        sys.path.insert(0, HERE)
        import swap
        return swap.run(a, sys.modules[__name__])
    if a.format == "hires":
        sys.path.insert(0, HERE)
        import hires
        return hires.run(a, sys.modules[__name__])
    if a.format == "story":
        sys.path.insert(0, HERE)
        import story
        return story.run(a, sys.modules[__name__])
    if a.format == "draft":
        sys.path.insert(0, HERE)
        import draft
        return draft.run(a, sys.modules[__name__])
    if a.format == "dream":
        sys.path.insert(0, HERE)
        import dream
        return dream.run(a, sys.modules[__name__])
    if a.format == "bowls":
        sys.path.insert(0, HERE)
        import bowls
        return bowls.run(a, sys.modules[__name__])
    if a.format == "undefeated":
        sys.path.insert(0, HERE)
        import undefeated
        return undefeated.run(a, sys.modules[__name__])
    if a.format == "fiesta":
        sys.path.insert(0, HERE)
        import fiesta
        return fiesta.run(a, sys.modules[__name__])
    if a.format == "crossing":
        sys.path.insert(0, HERE)
        import crossing
        return crossing.run(a, sys.modules[__name__])
    if a.format == "takeover":
        sys.path.insert(0, os.path.join(HERE, ".."))
        import takeover
        return takeover.run(a, sys.modules[__name__])
    if a.format == "virus":
        sys.path.insert(0, HERE)
        import virus
        return virus.run(a, sys.modules[__name__])
    if a.format == "island":
        sys.path.insert(0, HERE)
        import island
        return island.run(a, sys.modules[__name__])
    if a.format == "gamegrade":
        sys.path.insert(0, HERE)
        import gamegrade
        return gamegrade.run(a, sys.modules[__name__])
    if a.format == "champs":
        sys.path.insert(0, HERE)
        import champs
        return champs.run(a, sys.modules[__name__])
    if a.format == "ambulance":
        sys.path.insert(0, HERE)
        import ambulance
        return ambulance.run(a, sys.modules[__name__])
    if a.format == "crime":
        sys.path.insert(0, HERE)
        import crime
        return crime.run(a, sys.modules[__name__])
    if a.format == "relegation":
        sys.path.insert(0, HERE)
        import relegation
        return relegation.run(a, sys.modules[__name__])
    if a.format == "careers":
        sys.path.insert(0, HERE)
        import careers
        return careers.run(a, sys.modules[__name__])
    if a.format == "grocery":
        sys.path.insert(0, HERE)
        import grocery
        return grocery.run(a, sys.modules[__name__])
    if a.format == "house":
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import house
        return house.run(a, sys.modules[__name__])
    if a.format == "hideout":
        sys.path.insert(0, HERE)
        import hideout
        return hideout.run(a, sys.modules[__name__])
    if a.format == "zombies":
        sys.path.insert(0, HERE)
        import zombies
        return zombies.run(a, sys.modules[__name__])
    if a.format == "uniforms":
        sys.path.insert(0, HERE)
        import uniforms
        return uniforms.run(a, sys.modules[__name__])
    if a.format == "alltime":
        sys.path.insert(0, HERE)
        import alltime
        return alltime.run(a, sys.modules[__name__])
    if a.format == "mascots":
        sys.path.insert(0, HERE)
        import mascots
        return mascots.run(a, sys.modules[__name__])
    if a.format == "qbtiers":
        sys.path.insert(0, HERE)
        import qbtiers
        return qbtiers.run(a, sys.modules[__name__])
    if a.format == "offer":
        sys.path.insert(0, HERE)
        import offer
        return offer.run(a, sys.modules[__name__])
    if a.format == "dreamoff":
        sys.path.insert(0, HERE)
        import dreamoff
        return dreamoff.run(a, sys.modules[__name__])
    if a.format == "electric":
        sys.path.insert(0, HERE)
        import electric
        return electric.run(a, sys.modules[__name__])
    if a.format == "movies":
        sys.path.insert(0, HERE)
        import movies
        return movies.run(a, sys.modules[__name__])
    if a.format == "flips":
        sys.path.insert(0, HERE)
        import flips
        return flips.run(a, sys.modules[__name__])
    if a.format == "heisrob":
        sys.path.insert(0, HERE)
        import heisrob
        return heisrob.run(a, sys.modules[__name__])
    if a.format == "greatcoach":
        sys.path.insert(0, HERE)
        import greatcoach
        return greatcoach.run(a, sys.modules[__name__])
    if a.format == "dominant":
        sys.path.insert(0, HERE)
        import dominant
        return dominant.run(a, sys.modules[__name__])
    if a.format == "street":        # the blackout street: a survival game, not a question (experiments/blackout_street.py)
        sys.path.insert(0, os.path.join(HERE, ".."))
        import blackout_street
        return blackout_street.run_bracket(a, sys.modules[__name__])
    big = a.format == "cfp24"
    max_tokens, schema, checker, faker, listkey = (MAX_TOKENS_24, SCHEMA24, check24, fake_reply24, "field") if big else (MAX_TOKENS, SCHEMA, check, fake_reply, "bracket")

    folder = os.path.join(HERE, a.season)
    full = os.path.isfile(os.path.join(folder, "full.json"))
    if full != (a.format == "cfp12full"):
        sys.exit('"format": "cfp12full" goes with the full-data season folder (one that holds full.json), and only with one')
    easy = os.path.isfile(os.path.join(folder, "easywins.json"))
    if easy != (a.format == "cfp12easy"):
        sys.exit('"format": "cfp12easy" goes with the easy-wins season folder (one that holds easywins.json), and only with one')
    norank = os.path.isfile(os.path.join(folder, "norank.json"))
    if norank != (a.format in NR_FORMATS):
        sys.exit('"format": "cfp12nr", "cfp12sec" or "cfp12blind" goes with a no-rankings season folder (one that holds norank.json), and only with one')
    blind = norank and bool(json.load(open(os.path.join(folder, "norank.json"), encoding="utf-8")).get("blind"))
    if blind != (a.format == "cfp12blind"):
        sys.exit('"format": "cfp12blind" goes with a blind season folder (season-2026-blind), and only with one')
    real = None     # blind runs: code -> real team name (never part of the prompt)
    if norank or full or easy:      # the pack was built without the rankings file; this run never opens it either
        max_tokens, schema = MAX_TOKENS_24, (SCHEMA_FULL if full else SCHEMA_SEC if a.format == "cfp12sec" else SCHEMA_NR)
        source = os.path.join(HERE, json.load(open(os.path.join(folder, "full.json" if full else "easywins.json" if easy else "norank.json"), encoding="utf-8"))["source"])
        rows = list(csv.DictReader(open(os.path.join(source, "teams.csv"), encoding="utf-8")))
        if easy:            # only the teams the pack lists can be picked
            rows = [t for t in rows if int(t["wins"]) > int(t["losses"])]
        teams = [t["team"] for t in rows]
        ranked = [t["team"] for t in sorted(rows, key=lambda t: (-int(t["wins"]), int(t["losses"]), t["team"]))]   # --dry-run only
        if blind:
            real = json.load(open(os.path.join(folder, "blind-key.json"), encoding="utf-8"))["teams"]
            code = {v: k for k, v in real.items()}
            teams, ranked = [code[t] for t in teams], [code[t] for t in ranked]
    else:
        teams = [t["team"] for t in csv.DictReader(open(os.path.join(folder, "teams.csv"), encoding="utf-8"))]
        ranked = [t["team"] for t in json.load(open(os.path.join(folder, "rankings.json"), encoding="utf-8"))["cfp_top25"]["teams"]]
    prompt = open(os.path.join(HERE, "prompt-full.md" if full else "prompt-easywins.md" if easy else NR_FORMATS[a.format] if norank else "prompt-24.md" if big else "prompt.md"), encoding="utf-8").read() + open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if full and "(to be added when they are announced)" in prompt and not a.dry_run:
        sys.exit("the full-data pack has no awards section yet (awards.json): not asking any model")
    sha = hashlib.sha256(prompt.encode()).hexdigest()
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8").write(prompt)
    print(f"format {a.format}; prompt: {len(prompt):,} characters, sha256 {sha[:16]}", flush=True)

    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (PRICES if provider == "anthropic" else KIE_MODELS):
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
                    text, tin, tout, usd, usage = faker(list(ranked), random.Random(f"{model}{n}")), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = call_anthropic(model, prompt, keys["anthropic"], max_tokens)
                else:
                    text, tin, tout, usd, usage = call_kie(model, prompt, keys["kie"], a.kie_wait_minutes, max_tokens, schema)
                d = parse(text)
                problems = checker(d, set(teams))
                row.update({"answered": True, "valid": not problems, "problems": problems, "reply": text, "parsed": d,
                            "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except ProviderError as e:
                row.update({"answered": False, "valid": False, "problems": [str(e)[:300]], "usd": 0.0})
            row["seconds"] = round(time.time() - t0, 1)
            json.dump(row, open(os.path.join(a.out, model, f"try-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            field = ", ".join(x.get("team", "?") for x in (row.get("parsed") or {}).get(listkey, [])) if row["valid"] else "; ".join(row["problems"])
            if big and row["valid"]:
                field += f" | champion {row['parsed']['champion']}"
            print(f"{model} try {n}: {'valid' if row['valid'] else 'NOT VALID'} in {row['seconds']} s, ${row['usd']:.4f}: {field}", flush=True)
            rows.append(row)
        return rows

    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = [r for rows in pool.map(run_model, specs) for r in rows]

    summary = {"experiment": "cfp-bracket", "format": a.format, "max_tokens": max_tokens, "season": a.season, "prompt_sha256": sha, "prompt_characters": len(prompt),
               "tries_per_model": a.tries, "dry_run": a.dry_run, "kie_wait_minutes": a.kie_wait_minutes,
               "usd_total": round(sum(r["usd"] for r in results), 4),
               "tries": [{"model": r["model"], "provider": r["provider"], "try": r["try"], "answered": r["answered"], "valid": r["valid"],
                          "problems": r["problems"], "usd": r["usd"], "seconds": r["seconds"],
                          "input_tokens": r.get("input_tokens"), "output_tokens": r.get("output_tokens"),
                          "bracket": [x.get("team") for x in (r.get("parsed") or {}).get(listkey, [])] if r["valid"] else None,
                          "games": [[x["game"], x["winner"], x["loser"], x["score"]] for x in r["parsed"]["games"]] if big and r["valid"] else None,
                          "first_four_out": [x.get("team") for x in (r.get("parsed") or {}).get("first_four_out", [])] if r["valid"] else None,
                          "champion": (r.get("parsed") or {}).get("champion") if r["valid"] else None} for r in results]}
    if real:        # blind: the same answers in real names, for reading (the models only ever saw the codes)
        for t in summary["tries"]:
            for k in ("bracket", "first_four_out"):
                if t[k]:
                    t[k + "_real"] = [real.get(x, x) for x in t[k]]
            if t["champion"]:
                t["champion_real"] = real.get(t["champion"], t["champion"])
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} tries gave a valid bracket; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    main()
