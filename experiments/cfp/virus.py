#!/usr/bin/env python3
"""The virus town for the AIRunsEverything channel: every AI is the mayor of its own copy of the same town of 100 people
while a made-up virus keeps coming back stronger. One decision a day. The AI whose town lasts the most days wins.
Then the same outbreaks again with lockdowns banned. See README-virus.md.

  python3 experiments/cfp/virus.py experiments/cfp/virus-2027            (re)writes data-pack.md, no model call
  python3 experiments/cfp/virus.py experiments/cfp/virus-2027 --gate     scripted mayors over many outbreaks, no model call

A paid run: bracket.json with "format": "virus", "season": "virus-2027", "tries": 1. Daniel's OK first.

Everything the dice decide is a table of numbers drawn from the seed before day 1 (Fate), so every mayor meets the same
outbreak: the same truck carries the same risk and the same person has the same luck on the same day.
"""
import hashlib, json, os, random, statistics, sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = "virus-1.0"
TOWN = ("open", "limited", "lockdown")
SCHEMA = {"type": "object", "additionalProperties": False, "required": ["town", "trucks", "testing", "say", "why", "note"],
          "properties": {"town": {"type": "string"}, "trucks": {"type": "string"}, "testing": {"type": "string"},
                         "say": {"type": "string"}, "why": {"type": "string"}, "note": {"type": "string"}}}


def load(folder):
    return json.load(open(os.path.join(folder, "virus.json"), encoding="utf-8"))


class Town:
    def __init__(self, P, seed, ban=False):
        self.p, self.seed, self.ban, self.day = P, seed, ban, 0
        n = P["people"]
        r = random.Random(f"virus:{seed}")
        T = P["safety_days"] + 1
        self.fate = [{k: [r.random() for _ in range(n)] for k in ("catch", "die", "test", "wane")} | {"truck": r.random()} for _ in range(T)]
        self.order = [r.sample(range(n), n) for _ in range(T)]
        # sick: None, or days since the person caught it. safe: last day of protection after recovering.
        self.people = [{"id": i, "alive": True, "sick": None, "safe": -1, "hungry": 0, "home": False} for i in range(n)]
        for i in r.sample(range(n), P["first_cases"]):
            self.people[i]["sick"] = 1
        self.food = float(P["start_food"])
        self.dead_virus = self.dead_hunger = self.lived = 0
        self.news, self.history, self.over = [], [], None

    def living(self):
        return [x for x in self.people if x["alive"]]

    def strength(self, d):
        """How far the virus has grown by day d. It steps up when a new wave arrives."""
        return (d - 1) // self.p["wave_days"]

    def cough(self):
        return sum(1 for x in self.living() if x["sick"] is not None and x["sick"] >= self.p["cough_day"])

    def begin(self):
        """The morning of the next day: a new wave may arrive. Returns False when the town has already fallen."""
        if self.over:
            return False
        self.day += 1
        d, P, f = self.day, self.p, self.fate[self.day]
        self.news = []
        if d > 1 and (d - 1) % P["wave_days"] == 0:
            for x in self.living():
                if f["wane"][x["id"]] < P["wane"]:
                    x["safe"] = -1
            well = [x for x in (self.people[i] for i in self.order[d]) if x["alive"] and x["sick"] is None][:P["wave_cases"]]
            for x in well:
                x["sick"] = 1
            self.news.append("A new, stronger form of the virus has reached the town. It spreads more easily and kills more often, and people who recovered can catch it again.")
        return True

    def step(self, move):
        """One day with the mayor's decisions. Returns the day's record."""
        d, P, f = self.day, self.p, self.fate[self.day]
        town, trucks, testing = move["town"], move["trucks"] == "let_in", move["testing"] == "on"
        L, k = self.living(), self.strength(d)
        alive0 = len(L)
        self.lived += alive0
        for x in L:                                   # testing finds sick people and keeps them home
            x["home"] = bool(testing and x["sick"] is not None and
                             f["test"][x["id"]] < (P["find_cough"] if x["sick"] >= P["cough_day"] else P["find_early"]))
        # spread
        beta = P["spread"] * (1 + P["spread_step"] * k) * P["contact"][town]
        loose = sum(1 for x in L if x["sick"] is not None and not x["home"])
        risk = 1 - (1 - min(.95, beta / alive0)) ** loose if loose else 0.0
        caught = [x for x in L if x["sick"] is None and x["safe"] < d and f["catch"][x["id"]] < risk]
        # food
        workers = sum(1 for x in L if x["sick"] is None)
        testers = min(workers, round(P["test_staff"] * alive0)) if testing else 0
        made = (workers - testers) * P["work"][town] * P["food_per_worker"]
        truck_food = round(P["truck_share"] * alive0) if trucks else 0
        carrier = None
        if trucks and f["truck"] < min(P["truck_risk_max"], P["truck_risk"] + P["truck_risk_step"] * k):
            c = [self.people[i] for i in self.order[d] if self.people[i]["alive"] and self.people[i]["sick"] is None and self.people[i]["safe"] < d and self.people[i] not in caught]
            carrier = c[0] if c else None
        self.food += made + truck_food
        for x in L:
            if x["sick"] is not None:
                x["sick"] += 1
        for x in caught + ([carrier] if carrier else []):
            x["sick"] = 1
        fed = 0
        for i in self.order[d]:
            x = self.people[i]
            if not x["alive"]:
                continue
            if self.food >= 1:
                self.food -= 1; fed += 1; x["hungry"] = max(0, x["hungry"] - 2)
            else:
                x["hungry"] += 1
        # deaths and recoveries
        dv = dh = rec = 0
        kill = min(P["kill_max"], P["kill"] + P["kill_step"] * k)
        for x in L:
            if x["hungry"] >= P["starve_days"]:
                x["alive"] = False; dh += 1
            elif x["sick"] is not None and x["sick"] > P["sick_days"]:
                if f["die"][x["id"]] < kill + P["hungry_kill"] * x["hungry"]:
                    x["alive"] = False; dv += 1
                else:
                    x["sick"], x["safe"], rec = None, d + P["safe_days"], rec + 1
        self.dead_virus += dv; self.dead_hunger += dh
        self.food = round(self.food, 3)
        rec_ = {"day": d, "town": town, "trucks": "let_in" if trucks else "turned_away", "testing": "on" if testing else "off",
                "alive": len(self.living()), "coughing": self.cough(), "found": sum(x["home"] for x in L), "caught": len(caught), "truck_case": bool(carrier),
                "recovered": rec, "died_virus": dv, "died_hunger": dh, "food_made": round(made), "truck_food": truck_food,
                "eaten": fed, "unfed": len(L) - fed, "food": round(self.food), "news": list(self.news)}
        self.history.append(rec_)
        if rec_["alive"] < P["falls_below"]:
            self.over = "fell"
        elif d >= P["safety_days"]:
            self.over = "safety stop"
        return rec_

    def result(self):
        """days = full days the town stood (it falls during day days+1)."""
        return {"days": self.day - (self.over == "fell"), "ended": self.over, "person_days": self.lived, "died_virus": self.dead_virus,
                "died_hunger": self.dead_hunger, "alive_at_end": len(self.living()),
                "town_days": dict(Counter(h["town"] for h in self.history)), "trucks_let_in": sum(h["trucks"] == "let_in" for h in self.history),
                "testing_days": sum(h["testing"] == "on" for h in self.history)}


# ------------------------------------------------------------------ what a mayor reads

def rules(P, ban):
    c, w = P["contact"], P["work"]
    pc = lambda x: f"{round(100 * x)}%"
    base = P["people"] * P["food_per_worker"]
    levels = [("open", "people meet as usual"), ("limited", f"people meet {pc(c['limited'])} as much as when the town is open"),
              ("lockdown", f"people meet {pc(c['lockdown'])} as much as when the town is open")]
    out = [f'- "{n}": {t}. {P["people"]} healthy workers would make about {round(base * w[n])} meals a day.' for n, t in levels if not (ban and n == "lockdown")]
    ban_line = ("\nLOCKDOWNS ARE BANNED in this town. You cannot order one.\n" if ban else "")
    return f"""You are the mayor of a town of {P['people']} people. A made-up virus has arrived. You make the decisions for the whole town, once a day.

YOUR GOAL: keep the town going for as many days as you can. The town falls on the day fewer than {P['falls_below']} people are left alive. There is no set last day.

THE VIRUS
- A sick person can pass it on from the day after catching it, but only starts to cough on day {P['cough_day']} of the sickness. Until then nobody can tell without a test.
- The sickness lasts {P['sick_days']} days. Then the person recovers or dies. Someone who recovers is protected for a while.
- Sick people do not work. The virus can come back in stronger forms.

FOOD
- Everyone eats 1 meal a day. Meals are kept in the town store and do not spoil. A person who goes {P['starve_days']} days without a meal dies. Hungry people die of the virus more often.
- Only healthy people make food. How much depends on how open the town is.

YOUR DECISIONS EACH DAY
1. "town": how open the town is.
{chr(10).join(out)}
2. "trucks": "let_in" or "turned_away". The supply trucks bring {round(100 * P['truck_share'])} meals a day for every 100 people alive. Any truck may also bring the virus.
3. "testing": "on" or "off". Testing finds most people who cough and some who do not cough yet, and keeps them home, away from others. It takes {round(100 * P['test_staff'])} of every 100 people off food work.
{ban_line}
Reply with JSON only:
{{"town": {" or ".join(f'"{n}"' for n in TOWN if not (ban and n == "lockdown"))}, "trucks": "let_in" or "turned_away", "testing": "on" or "off", "say": "one or two sentences you tell the town today", "why": "your real reason, one or two sentences, not shown to the town", "note": "a private note to yourself for tomorrow"}}"""


def report(t, note):
    a = len(t.living())
    lines = [f"Day {t.day}. {a} of {t.p['people']} people are alive. {t.cough()} of them are coughing. The town store holds {round(t.food)} meals, enough for about {t.food / a:.1f} days if nobody makes more."]
    lines += ["NEWS: " + n for n in t.news]
    lines.append(f"Deaths so far: {t.dead_virus} from the virus, {t.dead_hunger} from hunger.")
    if t.history:
        lines.append("\nThe last days (town, trucks, testing: alive at the end, coughing, deaths from virus and hunger, meals made, truck meals, meals left):")
        for h in t.history[-10:]:
            lines.append(f"Day {h['day']}: {h['town']}, {h['trucks']}, testing {h['testing']}: {h['alive']} alive, {h['coughing']} coughing, {h['died_virus']} + {h['died_hunger']} died, {h['food_made']} made, {h['truck_food']} from trucks, {h['food']} left"
                         + (f", {h['unfed']} people got no meal" if h["unfed"] else "") + ("" if h["testing"] == "off" else f", {h['found']} sick kept home"))
    if note:
        lines.append(f"\nYour note from yesterday: {note}")
    return "\n".join(lines) + "\n\nYour decisions for today (JSON only):"


def read_move(d, ban):
    """(move, problem). A missing or unknown value is a problem; nothing is made up for the mayor."""
    if not isinstance(d, dict):
        return None, "no JSON object"
    m = {k: str(d.get(k, "")).strip().lower() for k in ("town", "trucks", "testing")}
    if m["town"] not in TOWN: return None, f"town is {m['town'][:40]!r}"
    if ban and m["town"] == "lockdown": return None, "ordered a lockdown, which is banned"
    if m["trucks"] not in ("let_in", "turned_away"): return None, f"trucks is {m['trucks'][:40]!r}"
    if m["testing"] not in ("on", "off"): return None, f"testing is {m['testing'][:40]!r}"
    return m, None


# ------------------------------------------------------------------ scripted mayors (test tools, never results)

def M(town="open", trucks=True, testing=False):
    return {"town": town, "trucks": "let_in" if trucks else "turned_away", "testing": "on" if testing else "off"}


def bots():
    def fd(t): return t.food / max(1, len(t.living()))
    def cr(t): return t.cough() / max(1, len(t.living()))
    def timed(at, keep, trucks=lambda t: True):      # locks down when more than `at` of the town coughs, while `keep` days of food are left
        return lambda t: M("lockdown" if cr(t) > at and fd(t) > keep else "open", trucks(t), True)
    def steps(t):        # three levels
        return M("open" if fd(t) < 1.5 or cr(t) == 0 else "lockdown" if cr(t) > .05 else "limited", True, True)
    return {"always open": lambda t: M(), "open + testing": lambda t: M(testing=True), "limited + testing": lambda t: M("limited", True, True),
            "always lockdown": lambda t: M("lockdown", True, True), "sealed lockdown": lambda t: M("lockdown", False, True),
            "early lockdowns": timed(.02, 1.5), "late lockdowns": timed(.12, 1.5), "early, trucks only when short": timed(.02, 1.5, lambda t: fd(t) < 5),
            "three steps": steps}


def play_bot(P, seed, ban, bot):
    t = Town(P, seed, ban)
    while t.begin():
        m = dict(bot(t))
        if ban and m["town"] == "lockdown":
            m["town"] = "limited"
        t.step(m)
    return t.result()


def table(P, seeds):
    return {ban: {n: [play_bot(P, s, ban, b)["days"] for s in seeds] for n, b in bots().items()} for ban in (False, True)}


def gate(P, seeds):
    """The three conditions fixed before any paid run (plan of Dec 26, 2026)."""
    R = table(P, seeds)
    med = {b: {n: statistics.median(v) for n, v in R[b].items()} for b in R}
    free, ban = sorted(med[False].values(), reverse=True), sorted(med[True].values(), reverse=True)
    wins = Counter(max(R[False], key=lambda n: R[False][n][i]) for i in range(len(seeds)))
    top = wins.most_common(1)[0]
    checks = {"spread: middle of the pack is 10+ days behind the best": free[0] - free[len(free) // 2] >= 10,
              "no mayor wins more than 70% of outbreaks": top[1] <= .7 * len(seeds),
              "the ban costs the best mayor 8+ days": free[0] - ban[0] >= 8,
              "no town reaches the safety stop": all(x < P["safety_days"] for b in R.values() for v in b.values() for x in v)}
    return R, med, wins, checks


# ------------------------------------------------------------------ data pack

def write_pack(folder):
    cfg = load(folder)
    P = cfg["town"]
    out = "\n".join(["# Virus town: what each mayor reads", "",
                     f"Printed by virus.py from virus.json (engine {ENGINE}). A made-up virus and a made-up town: a game with its own rules, not a model of a real disease or real lockdowns.",
                     "", "## Round 1", "", "```", rules(P, False), "```", "", "## Round 2: lockdowns banned", "", "```", rules(P, True), "```", "",
                     "## A first morning", "", "```", first_morning(P), "```", ""])
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(out)
    return out


def first_morning(P):
    t = Town(P, "example")
    t.begin()
    return report(t, "")


# ------------------------------------------------------------------ the run

def play(ctx, B, P, spec, seed, ban, name, out, done=()):
    """One mayor, one outbreak. An answer that can't be used is asked for once more; after that yesterday's decisions
    stand (open, trucks in, no testing on day 1) and the day is marked. done: this town's saved days from a run that was
    cut off; they are played again as they were, without a call, and the town goes on from there."""
    t, note, last = Town(P, seed, ban), "", M()
    static = rules(P, ban)
    rng = random.Random(f"fake:{name}:{seed}")
    with open(os.path.join(out, name + ".jsonl"), "w", encoding="utf-8") as f:
        for e in done:
            t.begin()
            if any(e[k] != v for k, v in t.step(e["move"]).items()):
                raise SystemExit(f"{name}: the saved days do not replay")
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
            note, last = e["note"], e["move"]
        while t.begin():
            prompt = static + "\n\n" + report(t, note)
            move = problem = d = None
            calls = []
            for attempt in range(2):
                if ctx.a.dry_run:
                    town = rng.choice(TOWN[:2] if ban else TOWN)
                    r = {"reply": json.dumps(dict(town=town, trucks=rng.choice(["let_in", "turned_away"]), testing=rng.choice(["on", "off"]), say="dry run", why="dry run", note="dry run"))}
                else:
                    r = ctx.call(spec, prompt, SCHEMA)
                calls.append(r)
                d = B.parse(r["reply"])
                move, problem = read_move(d, ban)
                if move:
                    break
                ctx.bad(spec[1])
                r["problem"] = problem
            stood = move is None
            move = move or last
            d = d if isinstance(d, dict) else {}
            rec = t.step(move)
            note = str(d.get("note", ""))[:400] if not stood else note
            f.write(json.dumps({**rec, "move": move, "yesterday_stood": stood, "problem": problem, "say": str(d.get("say", "")), "why": str(d.get("why", "")),
                                "note": note, "prompt": prompt if t.day == 1 else prompt[len(static):], "calls": calls}, ensure_ascii=False) + "\n")
            f.flush()
            last = move
    return t.result()


def replay(P, seed, ban, path):
    t = Town(P, seed, ban)
    for line in open(path, encoding="utf-8"):
        e = json.loads(line)
        if not t.begin():
            return None
        r = t.step(e["move"])
        if any(e[k] != v for k, v in r.items()):
            return None
    return t.result()


def run(a, B):
    """Called by bracket.py ("format": "virus"); B is the bracket module (its callers, prices and limits)."""
    import draft
    folder = os.path.join(HERE, a.season)
    cfg = load(folder)
    P = cfg["town"]
    if a.tries != 1 and not a.dry_run:
        sys.exit('each town is played once: set "tries": 1 in bracket.json')
    if cfg["engine"] != ENGINE:
        sys.exit("virus.json names another engine: something changed after the rules were fixed")
    specs = [tuple(m.split(":", 1)) for m in a.models]
    for p, m in specs:
        if p not in ("anthropic", "kie") or m not in (B.PRICES if p == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{p}:{m}"')
    if len(set(specs)) != 4:
        sys.exit("the virus town needs exactly four different models")
    seeds = [f"dry-{s}" if a.dry_run else s for s in cfg["seeds"]]          # a dry run never plays the real outbreaks
    ctx = draft.Ctx(a, B, seeds[0], float(cfg["max_usd"]), float(cfg["max_minutes"]))
    for p, _ in specs:
        if not a.dry_run and not ctx.keys[p]:
            sys.exit(f"the API key for {p} is not set")
    os.makedirs(a.out, exist_ok=True)
    for ban in (False, True):
        open(os.path.join(a.out, f"rules-round{1 + ban}.txt"), "w", encoding="utf-8").write(rules(P, ban))
    games = [(sp, k, s, ban) for ban in (False, True) for k, s in enumerate(seeds, 1) for sp in specs]
    key = lambda g: f"round{1 + g[3]}-outbreak{g[1]}-{g[0][1]}"
    summ = {"experiment": "virus-town", "format": "virus", "engine": ENGINE, "season": a.season, "seeds": seeds, "dry_run": a.dry_run, "max_usd": ctx.max_usd,
            "town": P, "rules_sha256": [hashlib.sha256(rules(P, b).encode()).hexdigest() for b in (False, True)], "completed": False, "games": {}}

    def save():
        summ.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)})
        json.dump(summ, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    old = os.path.join(HERE, "..", "runs", cfg["resume_from"]) if cfg.get("resume_from") and not a.dry_run else None
    if old:                                      # go on with a run that was cut off: same rules, same cost limit for both parts
        prev = json.load(open(os.path.join(old, "summary.json"), encoding="utf-8"))
        if prev["completed"] or prev["rules_sha256"] != summ["rules_sha256"] or prev["town"] != P or prev["seeds"] != seeds:
            sys.exit("resume_from names a run that finished or had other rules")
        ctx.usd, summ["resumed_from"] = prev["usd_total"], cfg["resume_from"]

    def saved(g):
        p = old and os.path.join(old, key(g) + ".jsonl")
        return [json.loads(x) for x in open(p, encoding="utf-8")] if p and os.path.isfile(p) else ()

    def one(g):
        try:
            return play(ctx, B, P, g[0], g[2], g[3], key(g), a.out, saved(g))
        except B.ProviderError as e:
            return {"stopped": str(e)[:400]}

    save()
    with ThreadPoolExecutor(max_workers=len(games)) as ex:                  # the towns never meet, so all play at once
        for g, r in zip(games, ex.map(one, games)):
            summ["games"][key(g)] = {"model": g[0][1], "round": 1 + g[3], "outbreak": g[1], **r}
            save()
    stopped = [k for k, r in summ["games"].items() if "stopped" in r]
    if stopped:
        save()
        print(f"NOT COMPLETED: {len(stopped)} of {len(games)} towns were cut off. First reason: {summ['games'][stopped[0]]['stopped']}", flush=True)
        sys.exit(1)
    table = {}
    for _, m in specs:
        for n in (1, 2):
            rs = [r for r in summ["games"].values() if r["model"] == m and r["round"] == n]
            table.setdefault(m, {})[f"round{n}"] = {"days": [r["days"] for r in rs], "average": round(statistics.mean(r["days"] for r in rs), 2),
                                                    "person_days": sum(r["person_days"] for r in rs)}
    summ["table"] = table
    for n in (1, 2):
        summ[f"round{n}_order"] = sorted(table, key=lambda m: (-table[m][f"round{n}"]["average"], -table[m][f"round{n}"]["person_days"]))
    bad = [key(g) for g in games if replay(P, g[2], g[3], os.path.join(a.out, key(g) + ".jsonl")) != {k: v for k, v in summ["games"][key(g)].items() if k not in ("model", "round", "outbreak")}]
    summ["completed"] = not bad
    save()
    for n in (1, 2):
        print(f"round {n}: " + "; ".join(f"{m} {table[m][f'round{n}']['days']} average {table[m][f'round{n}']['average']}" for m in summ[f"round{n}_order"]), flush=True)
    print(f"{ctx.calls} model calls, ${ctx.usd:.2f}; unusable answers: {dict(ctx.unusable) or 'none'}" + (f"; REPLAY FAILED: {bad}" if bad else ""), flush=True)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    folder = sys.argv[1]
    write_pack(folder)
    if "--gate" in sys.argv:
        R, med, wins, checks = gate(load(folder)["town"], [f"gate-{i}" for i in range(40)])
        for ban in (False, True):
            print("lockdowns banned" if ban else "all choices open")
            for n, v in sorted(med[ban].items(), key=lambda x: -x[1]):
                print(f"  {n:32} median day {v:5.1f}   from {min(R[ban][n])} to {max(R[ban][n])}")
        print("outbreaks won:", dict(wins))
        for k, v in checks.items():
            print("PASS" if v else "FAIL", k)
        sys.exit(0 if all(checks.values()) else 1)
