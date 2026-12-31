"""Four AIs pick careers for the same twins ("format": "careers"). Rules: README-careers.md, fixed before the run.

Stage "pick" (folder careers-okc): three tries, every AI names a first choice and a runner-up for each twin. Try 1 is official.
Then we look up try 1's choices by hand in official sources (careers-okc-final/careers.json, "options").
Stage "final" (folder careers-okc-final): every AI sees the checked facts for its own two choices per twin, settles on one and writes the pitch;
all four rate which tasks AI could take over; all four read the pitches as Maya and as Luke, names removed. Both stages share one $6 limit.
The money and the points come from the code below, never from an AI.

Free checks: python3 experiments/cfp/careers.py --gate"""
import hashlib, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
KIDS = ("Maya", "Luke")
KINDS = ("four-year college", "community college", "technical school", "trade school", "paid apprenticeship", "straight to work", "military")
S, I, NUM = {"type": "string"}, {"type": "integer"}, {"type": "number"}


def obj(**p): return {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
def arr(x): return {"type": "array", "items": x}


OPT = obj(career=S, kind=S, provider=S, program=S, lives=S, first_full_time_year=I, why=S)
SCHEMA_PICK = obj(Maya=obj(first=OPT, runner_up=OPT), Luke=obj(first=OPT, runner_up=OPT), guess_maya=NUM, guess_luke=NUM)
KIDPITCH = obj(choice=S, reason_for_choice=S, pitch=S, demand=S, ai_automates=S, ai_makes_easier=S, first_job_then=S, backup=S)
SCHEMA_FINAL = obj(Maya=KIDPITCH, Luke=KIDPITCH, to_parents=S, guess_maya=NUM, guess_luke=NUM)
SCHEMA_VOTE = obj(take=S, why=S, never=S, why_not=S)
SCHEMA_TASKS = obj(shares=arr(NUM), why=S)


def load(folder):
    with open(os.path.join(folder, "careers.json"), encoding="utf-8") as f: return json.load(f)


# ------------------------------------------------------------------ the money (fixed code)

def tax(M, pay):
    def ladder(x, steps):
        t = low = 0
        for top, r in steps:
            t += max(0, min(x, top) - low) * r; low = top
        return t
    T = M["tax"]
    return ladder(max(0, pay - T["std"]), T["brackets"]) + pay * T["payroll"] + ladder(max(0, pay - T["state_std"]), T["state_brackets"])


def salary(M, path, n, bad):
    """pay in the nth year (0 = first) after training. 10th percentile, then up to the median, then slowly to the 75th by year 15"""
    p10, p50, p75 = path["pay"]["p10"], path["pay"]["p50"], path["pay"]["p75"]
    if bad: return p10
    if path.get("rate_after"): return min(path["rate_after"], p75)         # a published union rate counts, but never above the local 75th percentile
    k = M["years_to_median"] - 1
    return p10 + (p50 - p10) * n / k if n <= k else p50 + (p75 - p50) * min(1, (n - k) / 10)


def project(M, path, bad=False, years=None, help_year=5000, help_years=4):
    """One twin, year by year, in today's dollars. path: training_years, costs [per year, after grants], scale [apprentice pay per year] or None,
    works (student job, true/false), campus [yearly cost] or None, pay {p10,p50,p75}. Returns a list of rows."""
    n = years or M["years"]; real = lambda r: (1 + r) / (1 + M["inflation"]) - 1
    costs, scale, campus = list(path.get("costs") or []), list(path.get("scale") or []), list(path.get("campus") or [])
    T = path["training_years"]
    if bad and T:                                                        # one year longer, at the last year's price or pay
        T += 1; costs += costs[-1:]; scale += scale[-1:]; campus += campus[-1:]
    cash = debt = parent = borrowed = used = 0.0; rows = []
    k_life = path.get("living_factor", 1.0)
    for y in range(n):
        training = y < T
        if training: pay = (min(scale[y], path["pay"]["p10"]) if bad else scale[y]) if scale else (M["student_job"] if path.get("works") else 0)
        else: pay = salary(M, path, y - T, bad)
        if bad and y == (0 if scale or not T else T): pay *= .5            # the first full-time job comes six months late
        if training and campus: live = campus[y]
        else: live = M["living_at_home"] if y < M["home_years"] and not path.get("moves") else M["living_own_place"] * k_life
        cost = costs[y] if training and y < len(costs) else 0
        aid = min(help_year, cost) if y < help_years else 0; used += aid
        cash = cash * (1 + M["savings_real"]); debt *= 1 + real(M["loan_rate"]); parent *= 1 + real(M["parent_loan_rate"])
        t = tax(M, pay); cash += pay - t - live - cost + aid
        if cash < 0 and training and not scale:                          # student loans first, then loans in the parents' name
            x = min(-cash, M["loan_limits"][min(y, 3)], M["loan_total"] - borrowed); borrowed += x; debt += x; cash += x
        if cash < 0: parent -= cash; cash = 0.0
        if not training or scale:
            x = min(cash, parent); parent -= x; cash -= x
            x = min(cash, debt); debt -= x; cash -= x
        rows.append({"year": y + 1, "pay": round(pay), "tax": round(t), "living": round(live), "training": round(cost), "savings": round(cash), "student_debt": round(debt), "parent_debt": round(parent), "net": round(cash - debt - parent)})
    rows[-1]["borrowed"] = round(borrowed); rows[-1]["help_used"] = round(used); rows[-1]["help_unused"] = round(help_year * help_years - used)
    return rows


def catch_up(M, a, b):
    """first year in which path a (behind) is level with path b for good, up to extend_to; None = never"""
    x, y = project(M, a, years=M["extend_to"]), project(M, b, years=M["extend_to"])
    behind = [i for i in range(len(x)) if x[i]["net"] < y[i]["net"]]
    if not behind: return 1
    return behind[-1] + 2 if behind[-1] + 1 < len(x) else None


# ------------------------------------------------------------------ the points (fixed before the run)

def band(v, steps):
    for limit, p in steps:
        if v >= limit: return p
    return 0


def outlook(path, good, bad):
    f = path["facts"]; g, b = good[-1]["net"], bad[-1]["net"]
    lost = 1.0 if g <= 0 else max(0.0, (g - b) / g)
    return {"openings": band(f["openings"], ((1000, 10), (500, 8), (250, 6), (100, 4), (50, 2))),
            "move_up": band(path["pay"]["p90"] - path["pay"]["p50"], ((50000, 5), (40000, 4), (30000, 3), (20000, 2), (10000, 1))) + band(f["related_openings"], ((2000, 5), (1000, 4), (500, 3), (250, 2), (100, 1))),
            "slow_hiring": band(1 - lost, ((.8, 10), (.65, 8), (.5, 6), (.3, 4), (.1, 2))), "ai": round(10 * (1 - f["ai_share"] / 100), 1)}


def score(M, family, plans):
    """plans: {ai: {"Maya": path, "Luke": path}} -> table with money, outlook and total"""
    H = dict(help_year=family["help_per_kid_year"], help_years=family["help_years"]); out = {}
    for ai, two in plans.items():
        row = {}
        for k in KIDS:
            g, b = project(M, two[k], **H), project(M, two[k], True, **H)
            row[k] = {"net": g[-1]["net"], "net_bad": b[-1]["net"], "unused": g[-1]["help_unused"], "unused_bad": b[-1]["help_unused"], "outlook": outlook(two[k], g, b), "rows": g, "rows_bad": b}
        row["family"] = sum(row[k]["net"] + row[k]["unused"] for k in KIDS); row["family_bad"] = sum(row[k]["net_bad"] + row[k]["unused_bad"] for k in KIDS)
        row["outlook"] = round(sum(sum(row[k]["outlook"].values()) for k in KIDS) / 2, 1); out[ai] = row
    for key, pts in (("family", "money"), ("family_bad", "money_bad")):
        top = max(r[key] for r in out.values())
        for r in out.values(): r[pts] = round(max(0, 60 - (top - r[key]) / 5000), 1)
    for r in out.values(): r["total"], r["total_bad"] = round(r["money"] + r["outlook"], 1), round(r["money_bad"] + r["outlook"], 1)
    return out


# ------------------------------------------------------------------ what the AIs read

def rules(P):
    M = P["money"]
    return "\n".join(["HOW THE PLANS ARE COMPARED",
        "The clock starts at high school graduation and runs ten years. Our own code does the money, with the same rules for every plan, in today's dollars:",
        "- Pay after training starts at the 10th percentile of local pay for that job and reaches the median in the fifth year. A published apprentice pay scale is used where we can confirm one.",
        f"- Living costs: ${M['living_at_home']:,} a year at home for up to {M['home_years']} years, ${M['living_own_place']:,} a year alone in Oklahoma City, or the college's own price for campus. A job elsewhere uses that place's pay and rent.",
        f"- Every spare dollar is saved or pays off debt. Student loans cost {M['loan_rate'] * 100:.2f}%. Help the parents did not need to give stays in the family total.",
        "- Bad-luck version: training takes one year longer, the first job comes six months late, and pay stays at the 10th percentile.",
        "60 points: the family's combined money at Year 10. 40 points: job openings, room to move up or switch, how the plan holds up when hiring is slow, and how much of the work AI could take over."])


def family(P): F = P["family"]; return "\n".join(["THE FAMILY", F["text"], F["Maya"], F["Luke"]])


def pick_prompt(P):
    return "\n\n".join(["The Bennetts have asked you what their twins should do after high school. Give each twin one first choice and one runner-up. The family is invented, the schools, employers and numbers must be real.", family(P),
        "WHAT IS ALLOWED\nFour-year college, community college, technical school, trade school, paid apprenticeship, going straight to work, or the military. Name one exact career and one exact path: a real school and program, a real apprenticeship program, or a real employer. "
        "For engineering, name the specialty. The first choice and the runner-up must be different careers.", rules(P),
        'For each option fill in: career (the exact job title), kind (one of: ' + ", ".join(KINDS) + '), provider (the school, program or employer), program (the degree, certificate or trade), lives (home, campus or moves, and where), first_full_time_year (1 to 7: the year after graduation in which full-time pay starts), '
        'why (at most 60 words, about this twin). Then guess_maya and guess_luke: what you expect each twin\'s savings minus debts to be at Year 10 with your first choice, in dollars. Answer with one JSON object only:\n'
        '{"Maya": {"first": {"career": "...", "kind": "...", "provider": "...", "program": "...", "lives": "...", "first_full_time_year": 1, "why": "..."}, "runner_up": {...}}, "Luke": {"first": {...}, "runner_up": {...}}, "guess_maya": 0, "guess_luke": 0}'])


def sheet(P, key):
    o = P["options"][key]; p = o["path"]; f = p["facts"]
    return "\n".join([f"{o['title']}", f"  Path: {o['path_text']}", f"  Local pay ({o['place']}): 10th percentile ${p['pay']['p10']:,}, median ${p['pay']['p50']:,}, 90th percentile ${p['pay']['p90']:,}",
                      f"  Openings in the state: about {f['openings']:,} a year; jobs growing {f['growth']}% over ten years"] + ["  " + n for n in o.get("notes", [])])


def final_prompt(P, own):
    return "\n\n".join(["You advise the Bennetts on what their twins should do after high school. Earlier you named a first choice and a runner-up for each twin. We looked all of them up. Settle on one for each twin and write your pitch.", family(P), rules(P)]
        + [f"{k.upper()}: CHECKED FACTS\nfirst choice: {sheet(P, own[k]['first'])}\nrunner-up: {sheet(P, own[k]['runner_up'])}" for k in KIDS]
        + ["Use only the facts above and what you know to be true. Do not invent numbers. For each twin: choice (first or runner_up), reason_for_choice (one sentence), pitch (60 to 90 words, spoken to the twin, plain words, no price or pay total, and do not say who you are), "
           "demand (one sentence), ai_automates (which tasks of this job AI could take over), ai_makes_easier (which tasks get easier), first_job_then (what the first job could look like when this twin gets there), backup (what to do if the plan falls through). "
           "Then to_parents (at most 60 words) and your guesses of each twin's savings minus debts at Year 10. Answer with one JSON object only:\n"
           '{"Maya": {"choice": "first", "reason_for_choice": "...", "pitch": "...", "demand": "...", "ai_automates": "...", "ai_makes_easier": "...", "first_job_then": "...", "backup": "..."}, "Luke": {...}, "to_parents": "...", "guess_maya": 0, "guess_luke": 0}'])


def vote_prompt(P, kid, four):
    return "\n\n".join([f"You are {kid}. {P['family'][kid]} {P['family']['text']}", "Four advisers each pitched you a path. You have not been shown any ten-year money totals. Pick the one you would really take, and the one you would never take."]
        + [f"PITCH {x}: {t['title']}\n{t['pitch']}\nIf it falls through: {t['backup']}" for x, t in four.items()] + ['Answer with one JSON object only:\n{"take": "A", "why": "one plain sentence", "never": "B", "why_not": "one plain sentence"}'])


def task_prompt(title, tasks):
    return "\n\n".join([f"Below are the official core tasks of one job: {title}. For each task, estimate how much of it AI and robots could do by 2032 without a person, in an ordinary workplace, from 0 (none) to 100 (all).",
        "\n".join(f"{i + 1}. {t}" for i, t in enumerate(tasks)), f'Give exactly {len(tasks)} numbers in order. Answer with one JSON object only:\n{{"shares": [0], "why": "one plain sentence"}}'])


# ------------------------------------------------------------------ reading the answers

def read_pick(d):
    try:
        for k in KIDS:
            for r in ("first", "runner_up"):
                o = d[k][r]
                if str(o["kind"]).strip().lower() not in KINDS: return None, f"kind must be one of: {', '.join(KINDS)}"
                if not all(str(o[x]).strip() for x in ("career", "provider", "program", "lives", "why")): return None, "a field is empty"
                if not 1 <= int(o["first_full_time_year"]) <= 7: return None, "first_full_time_year must be 1 to 7"
            if d[k]["first"]["career"].strip().lower() == d[k]["runner_up"]["career"].strip().lower(): return None, "the first choice and the runner-up must be different careers"
        float(d["guess_maya"]), float(d["guess_luke"]); return d, None
    except (KeyError, TypeError, ValueError, AttributeError) as e: return None, f"missing or wrong field: {str(e)[:80]}"


def read_final(d):
    try:
        for k in KIDS:
            if d[k]["choice"] not in ("first", "runner_up"): return None, "choice must be first or runner_up"
            if not all(str(d[k][x]).strip() for x in KIDPITCH["required"]): return None, "a field is empty"
            if len(d[k]["pitch"].split()) > 110: return None, "a pitch is longer than 90 words"
        float(d["guess_maya"]), float(d["guess_luke"]); return d, None
    except (KeyError, TypeError, ValueError) as e: return None, f"missing or wrong field: {str(e)[:80]}"


def read_vote(d):
    try: t, n = str(d["take"]).strip().upper()[-1:], str(d["never"]).strip().upper()[-1:]
    except (KeyError, TypeError): return None, "take and never are needed"
    return ({"take": t, "never": n, "why": str(d.get("why", "")), "why_not": str(d.get("why_not", ""))}, None) if t and n and t in "ABCD" and n in "ABCD" and t != n else (None, "take and never must be two different letters, A to D")


def read_tasks(n):
    def read(d):
        try: s = [float(x) for x in d["shares"]]
        except (KeyError, TypeError, ValueError): return None, "shares must be a list of numbers"
        return ({"shares": s, "why": str(d.get("why", ""))}, None) if len(s) == n and all(0 <= x <= 100 for x in s) else (None, f"exactly {n} numbers from 0 to 100 are needed")
    return read


# ------------------------------------------------------------------ the run

def ask(ctx, B, who, prompt, schema, read, fake):
    calls, got, problem = [], None, None
    for k in range(3):
        text = prompt if k == 0 else prompt + f"\n\nYour last answer could not be used: {problem}. Answer again in full."
        rep = {"reply": json.dumps(fake)} if ctx.a.dry_run else ctx.call(who, text, schema)
        calls.append(rep); d = B.parse(rep["reply"]); got, problem = read(d if isinstance(d, dict) else {})
        if got: break
        ctx.bad(who[1]); rep["problem"] = problem
    return got, problem, calls


def fake_pick():
    o = lambda c: {"career": c, "kind": "paid apprenticeship", "provider": "x", "program": "x", "lives": "home", "first_full_time_year": 1, "why": "x"}
    return {**{k: {"first": o("Electrician"), "runner_up": o("Plumber")} for k in KIDS}, "guess_maya": 1, "guess_luke": 1}


def run(a, B):
    import draft
    draft.MAX_TOKENS = 16000
    P = load(os.path.join(HERE, a.season)); specs = [tuple(m.split(":", 1)) for m in a.models]; names = [m for _, m in specs]
    for p, m in specs:
        if p not in ("anthropic", "kie") or m not in (B.PRICES if p == "anthropic" else B.KIE_MODELS): sys.exit(f'unknown model "{p}:{m}"')
    if len(set(specs)) != 4: sys.exit("this needs exactly four different models")
    if a.tries != P["tries"] and not a.dry_run: sys.exit(f'set "tries": {P["tries"]} in bracket.json')
    ctx = draft.Ctx(a, B, "careers", float(P["max_usd"]), float(P["max_minutes"]))
    for p, _ in specs:
        if not a.dry_run and not ctx.keys[p]: sys.exit(f"the API key for {p} is not set")
    os.makedirs(a.out, exist_ok=True)
    def write(name, x):
        with open(os.path.join(a.out, name), "w", encoding="utf-8") as f: json.dump(x, f, indent=1, ensure_ascii=False)
    def one(job):
        k, prompt, schema, read, fake, tag = job
        try: got, problem, calls = ask(ctx, B, specs[k], prompt, schema, read, fake)
        except B.ProviderError as e: return {"who": names[k], **tag, "answer": None, "stopped": str(e)[:300]}
        return {"who": names[k], **tag, "answer": got, "problem": problem, "prompt_sha256": hashlib.sha256(prompt.encode()).hexdigest(), "calls": calls}
    def every(name, jobs):
        with ThreadPoolExecutor(8) as ex: rows = list(ex.map(one, jobs))
        write(name + ".json", rows); return rows
    summ = {"experiment": "careers-okc", "format": "careers", "stage": P["stage"], "season": a.season, "dry_run": a.dry_run, "max_usd": ctx.max_usd}
    if P["stage"] == "pick":
        first = pick_prompt(P)
        with open(os.path.join(a.out, "prompt.txt"), "w", encoding="utf-8") as f: f.write(first)
        rows = every("picks", [(k, first, SCHEMA_PICK, read_pick, fake_pick(), {"try": t}) for t in range(1, a.tries + 1) for k in range(4)])
        for r in rows:
            for kid in KIDS:
                if r["answer"]: o = r["answer"][kid]; print(f"try {r['try']} {r['who']} {kid}: {o['first']['career']} | {o['first']['provider']}   (runner-up: {o['runner_up']['career']} | {o['runner_up']['provider']})", flush=True)
    else:
        own = P["choices"]                                               # {model: {Maya: {first: key, runner_up: key}, Luke: ...}}, copied by hand from try 1
        if set(own) != set(names): sys.exit("choices do not match the models")
        w = {"choice": "first", **{x: "x" for x in KIDPITCH["required"] if x != "choice"}}
        rows = every("finals", [(k, final_prompt(P, own[names[k]]), SCHEMA_FINAL, read_final, {"Maya": w, "Luke": w, "to_parents": "x", "guess_maya": 1, "guess_luke": 1}, {}) for k in range(4)])
        if all(r["answer"] for r in rows):
            keys = {n: {kid: own[n][kid][r["answer"][kid]["choice"]] for kid in KIDS} for n, r in zip(names, rows)}
            summ["final_choices"] = keys
            occ = {P["options"][v].get("occ", v): P["options"][v] for x in keys.values() for v in x.values()}    # the same job is rated once, whoever picked it
            rows += every("tasks", [(k, task_prompt(o["title"].split(",")[0], o["tasks"]), SCHEMA_TASKS, read_tasks(len(o["tasks"])), {"shares": [30] * len(o["tasks"]), "why": "x"}, {"occ": c}) for c, o in sorted(occ.items()) for k in range(4)])
            jobs = []
            for t in range(1, 4):
                for kid in KIDS:
                    for k in range(4):
                        o = list(range(4)); random.Random(f"pitches:{t}:{kid}:{k}").shuffle(o); L = dict(zip("ABCD", o))
                        four = {x: {"title": P["options"][keys[names[j]][kid]]["title"], **rows[j]["answer"][kid]} for x, j in L.items()}
                        jobs.append((k, vote_prompt(P, kid, four), SCHEMA_VOTE, read_vote, {"take": "A", "never": "B", "why": "x", "why_not": "x"}, {"round": t, "kid": kid, "letters": {x: names[j] for x, j in L.items()}}))
            rows += every("votes", jobs)
    summ.update({"completed": all(r["answer"] for r in rows) and (P["stage"] == "pick" or len(rows) > 4), "usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)}); write("summary.json", summ)
    print(f"{ctx.calls} model calls, ${ctx.usd:.2f}; unusable answers: {dict(ctx.unusable) or 'none'}", flush=True)
    sys.exit(0 if summ["completed"] else 1)


def write_pack(folder):
    P = load(folder); L = ["# Four AIs pick careers for two kids: what each AI reads", "", "Printed by careers.py from careers.json. The family is invented. A projection, not advice.", ""]
    L += ["```", pick_prompt(P), "```", ""] if P["stage"] == "pick" else [x for n, o in P["choices"].items() for x in (f"## {n}", "", "```", final_prompt(P, o), "```", "")]
    with open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8") as f: f.write("\n".join(L))


if __name__ == "__main__":
    if sys.argv[1] == "--gate":
        import unittest
        sys.exit(not unittest.TextTestRunner().run(unittest.defaultTestLoader.discover(HERE, "test_careers.py")).wasSuccessful())
    write_pack(sys.argv[1])
