"""Four AIs redesign San Francisco's ambulances ("format": "ambulance", folder ambulance-sf). This file only asks for the plans and checks
that they can be used. The replay of the 2026 calls happens afterwards, for free, in experiments/ambulance_sim/.

Per try (three tries): 1. every AI writes a plan from the same 2025 facts; 2. every AI reviews the other three, names removed; 3. every AI
reads the three reviews of its own plan and may change it once; 4. every AI writes a second plan with no limit on hours, which must reach
90% with as few hours as it can. The rules and the scoring were fixed in README-ambulance.md before the run.

By hand: python3 experiments/cfp/bracket.py --format ambulance --season ambulance-sf --dry-run --out /tmp/x   (no API call, costs nothing)"""
import hashlib, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
BLOCKS = ["00-04", "04-08", "08-12", "12-16", "16-20", "20-24"]
DAYS = {"all": 7, "weekday": 5, "weekend": 2}
LENGTHS = (8, 10, 12)
S, I, NUM, BOOL = {"type": "string"}, {"type": "integer"}, {"type": "number"}, {"type": "boolean"}


def obj(**p): return {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
def arr(x): return {"type": "array", "items": x}


PLAN = dict(plan_name=S, big_idea=S, shifts=arr(obj(start=I, hours=I, ambulances=I, days=S)), posts=obj(**{f"b{b[:2]}": arr(S) for b in BLOCKS}),
            reserve=I, move_up=BOOL, why=S, weak_spot=S, expected_percent=NUM)
SCHEMA_PLAN = obj(**PLAN)
SCHEMA_REVIEW = obj(reviews=arr(obj(plan=S, best_part=S, biggest_flaw=S)), best_plan=S, why_best=S)
SCHEMA_REVISE = obj(changed=BOOL, what_changed=S, criticism_accepted=S, criticism_rejected=S, **PLAN)


def load(folder):
    with open(os.path.join(folder, "ambulance.json"), encoding="utf-8") as f: return json.load(f)


# ------------------------------------------------------------------ what the AIs read

def facts(P):
    f = P["facts"]; nb = f["neighborhoods"]; L = []
    L += [f"FACTS FROM 2025 (San Francisco's public dispatch records; {f['calls']:,} calls that got an ambulance)",
          f"Life-threatening calls: {f['urgent']:,}. First ambulance there within 10 minutes of being sent: {f['pct10']}%. The city's target is 90%. Median {f['median']} minutes; one in ten took longer than {f['p90']}.",
          f"After it reaches a patient, an ambulance is busy for a median of {f['job_minutes']} more minutes. {f['taken_to_hospital']}% of patients are taken to a hospital, and the ambulance comes free there.", "",
          "BY HOUR (average day). urgent = life-threatening calls starting in that hour, other = all other ambulance calls. busy = city ambulances tied up on calls. on duty = city ambulances working now, today's roster.",
          "private = private ambulances also working; they take part of the calls, they stay as they are and are not yours to plan.",
          "hour | weekday: urgent, other, busy, on duty, private | weekend: urgent, other, busy, on duty, private"]
    for a, b in zip(*f["hours"]): L.append(f"{a['hour']:02d} | " + " | ".join(", ".join(str(x[k]) for k in ("urgent", "other", "busy", "duty", "private")) for x in (a, b)))
    L += ["", "BY NEIGHBORHOOD. urgent and other = calls a week. Then urgent calls a week in each part of the day (00-04, 04-08, 08-12, 12-16, 16-20, 20-24). Last: share reached within 10 minutes in 2025 and median minutes."]
    for i, n in enumerate(nb): L.append(f"N{i + 1} {n['name']} | {n['urgent']}, {n['other']} | {', '.join(map(str, n['blocks']))} | {n['pct10']:.0f}%, {n['median']}")
    L += ["", "WAITING PLACES you can use, with typical drive minutes with lights and sirens at midday to the calls of each neighborhood, in the order N1 to N" + str(len(nb)) + "."]
    for p in f["places"]: L.append(f"{p['code']} ({p['kind']}, {p['area']}) | " + " ".join(f"{m:.0f}" for m in p["minutes"]))
    return "\n".join(L)


def how(P, free):
    lim = (f"There is no limit on hours. At most {P['max_on_duty_free']} city ambulances may be on duty at once." if free else
           f"Limit: {P['hours_limit']:,} scheduled ambulance hours a week in total, about what the city's own crews work now. At most {P['max_on_duty']} city ambulances may be on duty at once.")
    return "\n".join([
        "HOW A PLAN WORKS",
        "1. shifts: a list of rows. start = the hour a shift begins (0 to 23), hours = its length (8, 10 or 12), ambulances = how many start then, days = \"all\", \"weekday\" or \"weekend\". " +
        "Hours a week = hours x ambulances x 7 (all), 5 (weekday) or 2 (weekend), added up over the rows. A shift that starts late runs past midnight.",
        lim,
        "2. posts: where free ambulances wait. One ranked list for each part of the day: b00 = midnight to 4 AM, b04, b08, b12, b16, b20. Use only the codes of the waiting places. The first free ambulance covers the first place, " +
        "and so on down the list; a place may be listed twice if you want two ambulances there. When an ambulance comes free, it drives to the highest place on the list that nobody covers. " +
        "If every place on the list is covered it stays where it is, so list at least as many places as you expect to have free.",
        "3. reserve: 0 to 15. A call that is not life-threatening waits while this many ambulances or fewer are free, for 30 minutes at most. Life-threatening calls never wait for this.",
        "4. move_up: true or false. If true, when an ambulance leaves a high place on the list, the one waiting at the lowest place moves up to fill it.",
        "The closest free ambulance is sent, life-threatening calls first. Crews start and end at Station 49 (code S49). A crew on a call at the end of its shift finishes the call. If nobody is free, the call waits, and the wait counts."])


def goal(free):
    test = ("Your plan will be replayed by a computer against every ambulance call San Francisco had in 2026. You have not seen those calls. Score = the share of life-threatening calls where the first ambulance " +
            "arrives within 10 minutes of the call being ready to send. All plans meet exactly the same calls and the same luck. It is a simulation: nothing you write changes the real city.")
    return test + (" This time the aim is to reach 90% or more with as few ambulance hours a week as you can. A plan under 90% fails. Among the plans that reach 90%, the one with the fewest hours wins." if free else
                   " The highest score wins. The plan is also tested on bad days, and we will show which neighborhood waits longest.")


SAY = ('Fill in: plan_name (at most five words), big_idea (one plain sentence a viewer can follow), shifts, posts, reserve, move_up, why (at most 80 words), weak_spot (the part you trust least, one sentence), '
       'expected_percent (the score you expect). Answer with one JSON object only:\n'
       '{"plan_name": "...", "big_idea": "...", "shifts": [{"start": 0, "hours": 0, "ambulances": 0, "days": "all"}], "posts": {"b00": ["..."], "b04": ["..."], "b08": ["..."], "b12": ["..."], "b16": ["..."], "b20": ["..."]}, '
       '"reserve": 0, "move_up": false, "why": "...", "weak_spot": "...", "expected_percent": 0}')


def plan_prompt(P, free=False, own=None):
    head = "You are redesigning how San Francisco's ambulances work." + ("" if not free else " Earlier you wrote the plan at the end of this message, with a limit on hours. This time there is no limit.")
    return "\n\n".join([head, goal(free), how(P, free), facts(P)] + (["YOUR EARLIER PLAN\n" + show(own)] if own else []) + [SAY])


def show(p, extra=False):
    keep = ("shifts", "posts", "reserve", "move_up", "big_idea", "why") + (("plan_name",) if extra else ())
    return json.dumps({k: p[k] for k in keep}, ensure_ascii=False)


def review_prompt(P, three):
    return "\n\n".join(["Three other planners redesigned how San Francisco's ambulances work. Review their plans. They will read what you write and may change their plan once.", goal(False), how(P, False), facts(P)]
                       + [f"PLAN {k} ({hours(p):,} hours a week)\n{show(p)}" for k, p in three.items()]
                       + ['For each plan write best_part and biggest_flaw: one or two plain sentences each, specific, with a place, an hour or a number. Then best_plan (A, B or C) and why_best (one sentence). Answer with one JSON object only:\n'
                          '{"reviews": [{"plan": "A", "best_part": "...", "biggest_flaw": "..."}, {"plan": "B", "best_part": "...", "biggest_flaw": "..."}, {"plan": "C", "best_part": "...", "biggest_flaw": "..."}], "best_plan": "A", "why_best": "..."}'])


def revise_prompt(P, own, notes):
    return "\n\n".join(["You are redesigning how San Francisco's ambulances work. You wrote the plan below. Three other planners reviewed it. You may change it once, or keep it.", goal(False), how(P, False), facts(P),
                        f"YOUR PLAN ({hours(own):,} hours a week)\n" + show(own), "WHAT THE THREE REVIEWERS WROTE\n" + "\n".join(f"Reviewer {i + 1}. Best part: {n['best_part']} Biggest flaw: {n['biggest_flaw']}" for i, n in enumerate(notes)),
                        "Write your final plan in full, also if nothing changes. Add: changed (true or false), what_changed, criticism_accepted and criticism_rejected (one plain sentence each).",
                        SAY.replace('{"plan_name"', '{"changed": false, "what_changed": "...", "criticism_accepted": "...", "criticism_rejected": "...", "plan_name"')])


# ------------------------------------------------------------------ checking a plan

def hours(p): return sum(r["hours"] * r["ambulances"] * DAYS[r["days"]] for r in p["shifts"])


def peak(p):
    """most ambulances on duty at once, over a week"""
    c = [0] * 168
    for r in p["shifts"]:
        for d in range(7):
            if r["days"] == "all" or (r["days"] == "weekend") == (d >= 5):
                for h in range(r["hours"]): c[(d * 24 + r["start"] + h) % 168] += r["ambulances"]
    return max(c)


def read_plan(P, free=False):
    codes = {p["code"].lower(): p["code"] for p in P["facts"]["places"]}

    def read(d):
        if not isinstance(d, dict): return None, "the reply holds no complete JSON object"
        try:
            rows = [{"start": int(r["start"]) % 24, "hours": int(r["hours"]), "ambulances": int(r["ambulances"]), "days": str(r["days"]).strip().lower()} for r in d["shifts"]]
            posts = {k: [codes[str(x).strip().lower()] for x in d["posts"][k]] for k in (f"b{b[:2]}" for b in BLOCKS)}
            p = {"shifts": [r for r in rows if r["ambulances"] > 0], "posts": posts, "reserve": int(d["reserve"]), "move_up": bool(d["move_up"]),
                 **{k: str(d.get(k, "")) for k in ("plan_name", "big_idea", "why", "weak_spot")}, "expected_percent": d.get("expected_percent")}
        except KeyError as e: return None, f"missing or unknown name: {e}"
        except (TypeError, ValueError) as e: return None, f"a value has the wrong form: {str(e)[:100]}"
        for r in p["shifts"]:
            if r["hours"] not in LENGTHS: return None, f"a shift has {r['hours']} hours; only 8, 10 or 12 are allowed"
            if r["days"] not in DAYS: return None, f"days is {r['days']!r}; use all, weekday or weekend"
        if not p["shifts"]: return None, "there are no shifts"
        if not all(posts.values()): return None, "a posts list is empty"
        if not 0 <= p["reserve"] <= 15: return None, "reserve must be 0 to 15"
        h, m = hours(p), peak(p)
        if not free and h > P["hours_limit"]: return None, f"the shifts add up to {h:,} hours a week; the limit is {P['hours_limit']:,}"
        top = P["max_on_duty_free" if free else "max_on_duty"]
        if m > top: return None, f"{m} ambulances are on duty at once at the busiest hour; the limit is {top}"
        return p, None
    return read


def read_review(d):
    try:
        got = {str(r["plan"]).strip().upper()[-1:]: {"best_part": str(r["best_part"]), "biggest_flaw": str(r["biggest_flaw"])} for r in d["reviews"]}
        best = str(d["best_plan"]).strip().upper()[-1:]
    except (TypeError, KeyError): return None, "the review is incomplete"
    return ({"reviews": got, "best_plan": best, "why_best": str(d.get("why_best", ""))}, None) if set(got) == set("ABC") and best in "ABC" and best else (None, "the review must cover A, B and C")


# ------------------------------------------------------------------ scripted plans (dry run and tests)

def scripted(P, rng, free=False):
    codes = [p["code"] for p in P["facts"]["places"]]; k = 9 if free else 8
    return {"plan_name": "Dry run", "big_idea": "x", "shifts": [{"start": s, "hours": 12, "ambulances": k, "days": "all"} for s in rng.sample((0, 6, 8, 10, 12, 18), 5)], "posts": {f"b{b[:2]}": rng.sample(codes, 25) for b in BLOCKS},
            "reserve": rng.randint(0, 4), "move_up": rng.random() < .5, "why": "x", "weak_spot": "x", "expected_percent": 88}


def write_pack(folder):
    P = load(folder)
    ex = {"shifts": [], "posts": {}, "reserve": 0, "move_up": False, "big_idea": "...", "why": "..."}
    out = "\n".join(["# Four AIs redesign San Francisco's ambulances: what each AI reads", "", "Printed by ambulance.py from ambulance.json. A simulation, not advice to the city.", "",
                     "## Step 1: the plan", "", "```", plan_prompt(P), "```", "", "## Step 2: the review (same rules and facts, then three plans)", "", "```", review_prompt(P, {"A": ex}).split("PLAN A")[1], "```", "",
                     "## Step 3: the one change", "", "```", revise_prompt(P, ex, [{"best_part": "...", "biggest_flaw": "..."}]).split("YOUR PLAN")[1], "```", "", "## Step 4: no limit on hours", "", "```", goal(True), "", how(P, True), "```", ""])
    with open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8") as f: f.write(out)
    return out


# ------------------------------------------------------------------ the run

def ask(ctx, B, who, prompt, schema, read, fake):
    """One question. A plan that cannot be used is sent back once more, up to twice, with the reason."""
    calls, got, problem, d = [], None, None, None
    for k in range(3):
        text = prompt if k == 0 else prompt + f"\n\nYour last answer could not be used: {problem}. Answer again in full."
        rep = {"reply": json.dumps(fake)} if ctx.a.dry_run else ctx.call(who, text, schema)
        calls.append(rep); d = B.parse(rep["reply"]); got, problem = read(d)
        if got: break
        ctx.bad(who[1]); rep["problem"] = problem
    return d if isinstance(d, dict) else {}, got, problem, calls


def run(a, B):
    import draft
    draft.MAX_TOKENS = 16000                               # a full plan is about 2,500 tokens; the room is for thinking
    P = load(os.path.join(HERE, a.season)); specs = [tuple(m.split(":", 1)) for m in a.models]
    for p, m in specs:
        if p not in ("anthropic", "kie") or m not in (B.PRICES if p == "anthropic" else B.KIE_MODELS): sys.exit(f'unknown model "{p}:{m}"')
    if len(set(specs)) != 4: sys.exit("this needs exactly four different models")
    if a.tries != P["tries"]: sys.exit(f'set "tries": {P["tries"]} in bracket.json')
    ctx = draft.Ctx(a, B, "ambulance", float(P["max_usd"]), float(P["max_minutes"]))
    for p, _ in specs:
        if not a.dry_run and not ctx.keys[p]: sys.exit(f"the API key for {p} is not set")
    os.makedirs(a.out, exist_ok=True)
    names = [m for _, m in specs]; first = plan_prompt(P)
    with open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8") as f: f.write(first)
    summ = {"experiment": "ambulance-sf", "format": "ambulance", "season": a.season, "dry_run": a.dry_run, "max_usd": ctx.max_usd, "hours_limit": P["hours_limit"], "prompt_sha256": hashlib.sha256(first.encode()).hexdigest(), "completed": False, "tries": []}

    def save(t, step, rows):
        with open(os.path.join(a.out, f"try{t}-{step}.json"), "w", encoding="utf-8") as f: json.dump(rows, f, indent=1, ensure_ascii=False)
        summ.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)})
        with open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8") as f: json.dump(summ, f, indent=1, ensure_ascii=False)

    def every(t, step, prompts, schema, reader):
        def one(k):
            if prompts[k] is None: return {"who": names[k], "plan": None, "skipped": "no usable first plan"}
            fake = scripted(P, random.Random(f"{t}-{step}-{k}"), step == "4-no-limit")
            if step == "2-review": fake = {"reviews": [{"plan": x, "best_part": "x", "biggest_flaw": "y"} for x in "ABC"], "best_plan": "B", "why_best": "z"}
            if step == "3-final": fake.update(changed=True, what_changed="x", criticism_accepted="x", criticism_rejected="x")
            try: d, got, problem, calls = ask(ctx, B, specs[k], prompts[k], schema, reader, fake)
            except B.ProviderError as e: return {"who": names[k], "plan": None, "stopped": str(e)[:300]}
            return {"who": names[k], "plan": got, "problem": problem, "said": {x: d.get(x) for x in ("changed", "what_changed", "criticism_accepted", "criticism_rejected") if x in d}, "calls": calls}
        with ThreadPoolExecutor(4) as ex: rows = list(ex.map(one, range(4)))
        save(t, step, rows); return rows

    def attempt(t):
        p1 = every(t, "1-plan", [first] * 4, SCHEMA_PLAN, read_plan(P)); plans = [r["plan"] for r in p1]
        letters = []
        for k in range(4):
            o = [j for j in range(4) if j != k]; random.Random(f"letters:{t}:{k}").shuffle(o); letters.append(dict(zip("ABC", o)))
        ok = all(plans)
        rv = every(t, "2-review", [review_prompt(P, {x: plans[j] for x, j in letters[k].items()}) if ok else None for k in range(4)], SCHEMA_REVIEW, read_review)
        notes = [[rv[k]["plan"]["reviews"][x] for k in range(4) if rv[k]["plan"] for x, j in letters[k].items() if j == me] for me in range(4)]
        p3 = every(t, "3-final", [revise_prompt(P, plans[k], notes[k]) if plans[k] and notes[k] else None for k in range(4)], SCHEMA_REVISE, read_plan(P))
        final = [p3[k]["plan"] or plans[k] for k in range(4)]                       # an unusable change leaves the first plan standing
        p4 = every(t, "4-no-limit", [plan_prompt(P, True, final[k]) if final[k] else None for k in range(4)], SCHEMA_PLAN, read_plan(P, True))
        return {"try": t, "letters": [{x: names[j] for x, j in L.items()} for L in letters], "best_votes": [names[letters[k][rv[k]["plan"]["best_plan"]]] if rv[k]["plan"] else None for k in range(4)],
                "plans": {names[k]: {"first": plans[k], "final": final[k], "said": p3[k].get("said"), "no_limit": p4[k]["plan"]} for k in range(4)}}

    with ThreadPoolExecutor(3) as ex: summ["tries"] = list(ex.map(attempt, range(1, a.tries + 1)))
    miss = [(t["try"], n, k) for t in summ["tries"] for n, v in t["plans"].items() for k in ("first", "final", "no_limit") if not v[k]]
    summ["completed"], summ["missing"] = not miss and all(all(t["best_votes"]) for t in summ["tries"]), miss
    save(0, "done", [])
    os.remove(os.path.join(a.out, "try0-done.json"))
    for t in summ["tries"]:
        for n, v in t["plans"].items():
            if v["final"] and v["no_limit"]: print(f"try {t['try']} {n}: {hours(v['final']):,} h/week, reserve {v['final']['reserve']}, move up {v['final']['move_up']}; no limit {hours(v['no_limit']):,} h; {v['final']['plan_name']}", flush=True)
    print(f"{ctx.calls} model calls, ${ctx.usd:.2f}; unusable answers: {dict(ctx.unusable) or 'none'}", flush=True)
    if not summ["completed"]: print("NOT COMPLETED:", miss, flush=True)
    sys.exit(0 if summ["completed"] else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
