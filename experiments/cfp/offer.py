#!/usr/bin/env python3
"""Which offer does a five-star quarterback sign, for the AIRunsEverything channel. See README-offer.md.

Four AIs each play the quarterback on National Signing Day, with the same four hypothetical offers, in three rounds:
  locked    no transfer for three years
  open      the same offers, but one free transfer is allowed
  price     locked again; the AI also says what each offer it turned down would have to pay to change its mind
Every answer is a fresh call. Started by bracket.py ("format": "offer").

  python3 experiments/cfp/offer.py experiments/cfp/signing-offers      (re)writes data-pack.md, no model call
"""
import hashlib, json, os, random, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
MAX_TOKENS = 6000
MAX_USD = 2.90        # Daniel's limit is $3; no new question is asked past this
ASKS = 3              # a question is asked again only after a technical failure or an answer that breaks the format
ROUNDS = ("locked", "open", "price")
LETTERS = "ABCD"

# The same words in every round, except the transfer rule and the reply asked for.
RULE = {"locked": "You cannot transfer for three years, whichever offer you sign.",
        "open": "You may transfer once during the three years, to any school that will take you, and play right away. If you leave, you lose the yearly payments you have not received yet, and your new school may pay you."}
RULE["price"] = RULE["locked"]
PROMPT = """You are a five-star high school quarterback on National Signing Day. Your family is watching and the cameras are rolling. Four offers are on the table, and you sign one of them now.

THE OFFERS
{offers}

THE RULES
- The money is the total for three years, paid in three equal yearly payments, and guaranteed as long as you stay.
- {rule}
- What the offers do not say is unknown. The schools are not named.

Decide as the quarterback, for your own life. There is no right answer.

"""
ASK = """Reply with ONE JSON object and nothing else, in this shape:
{"sign": "<letter>",
 "why": "<at most 30 words, in the quarterback's own voice>",
 "order": ["<letter>", "<letter>", "<letter>", "<letter>"],
 "pictured_school": "<the one real college football program that best fits the offer you signed>",
 "biggest_regret": "<at most 25 words: what you give up by signing it>"}
"order" lists all four offers, the one you sign first and the one you want least last.
"""
ASK_PRICE = """Then name your price. For each of the three offers you turned down, give the lowest three-year total, in millions of dollars, that would make you sign it instead, with everything else about it unchanged. If no amount of money would do it, write null.

Reply with ONE JSON object and nothing else, in this shape:
{"sign": "<letter>",
 "why": "<at most 30 words, in the quarterback's own voice>",
 "prices": [{"offer": "<letter>", "millions": <number or null>, "why": "<at most 20 words>"}, ... exactly 3, the offers you turned down]}
"""


def load(folder):
    offers = json.load(open(os.path.join(folder, "offers.json"), encoding="utf-8"))
    if len(offers) != 4 or len({o["key"] for o in offers}) != 4:
        sys.exit("offers.json must hold 4 different offers")
    return offers


def lettered(offers, n=1):
    """{letter: offer}. Try 1 has the post's order; later tries are shuffled, the same shuffle for every AI and every round."""
    offers = list(offers)
    if n > 1:
        random.Random(f"offer order {n}").shuffle(offers)
    return dict(zip(LETTERS, offers))


def message(offers, kind, n):
    lines = "\n".join(f"{k}. ${o['millions']} million. {o['text']}" for k, o in lettered(offers, n).items())
    return PROMPT.format(offers=lines, rule=RULE[kind]) + (ASK_PRICE if kind == "price" else ASK)


def write_pack(folder):
    offers = load(folder)
    text = "".join(f"ROUND: {k}\n\n{message(offers, k, 1)}\n" for k in ROUNDS)
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


_s = {"type": "string"}
_obj = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SCHEMAS = {"sign": _obj({"sign": _s, "why": _s, "order": {"type": "array", "items": _s}, "pictured_school": _s, "biggest_regret": _s}),
           "price": _obj({"sign": _s, "why": _s, "prices": {"type": "array", "items": _obj({"offer": _s, "millions": {"type": ["number", "null"]}, "why": _s})}})}


def letter(x):
    x = re.sub(r"[^A-Z]", "", x.upper().replace("OFFER", "")) if isinstance(x, str) else ""
    return x if len(x) == 1 and x in LETTERS else None


def read(d, offers, kind, n):
    """(problems, answer with offer keys instead of letters). No problems = the answer can be used."""
    if not isinstance(d, dict):
        return ["the reply holds no JSON object"], None
    by, got = lettered(offers, n), letter(d.get("sign"))
    if not got:
        return [f"signed {d.get('sign')!r}, not one of the four"], None
    out, bad = {"sign": by[got]["key"]}, []
    if not str(d.get("why") or "").strip():
        bad.append("no why")
    if kind != "price":
        order = [letter(x) for x in d["order"]] if isinstance(d.get("order"), list) else []
        if len(order) != 4 or set(order) != set(LETTERS):
            bad.append("order is not the four letters")
        elif order[0] != got:
            bad.append("the first in order is not the one signed")
        else:
            out["order"] = [by[x]["key"] for x in order]
        out["school"] = str(d.get("pictured_school") or "").strip()
        if not out["school"]:
            bad.append("no pictured school")
        return bad, out
    rows = d.get("prices")
    if not isinstance(rows, list) or not all(isinstance(x, dict) for x in rows) or {letter(x.get("offer")) for x in rows} != set(LETTERS) - {got} or len(rows) != 3:
        return bad + ["prices are not for the three offers turned down"], out
    out["prices"] = {}
    for x in rows:
        o, m = by[letter(x["offer"])], x.get("millions")
        if m is not None and (isinstance(m, bool) or not isinstance(m, (int, float)) or not o["millions"] < m <= 10000):
            bad.append(f"price {m!r} for the ${o['millions']} million offer is not a higher number of millions")
        out["prices"][o["key"]] = m
    return bad, out


def fake(rng, offers, kind):
    order = rng.sample(LETTERS, 4)
    if kind == "price":
        return json.dumps({"sign": order[0], "why": "dry run", "prices": [{"offer": x, "millions": rng.choice([None, 9, 12.5, 40]), "why": "dry run"} for x in order[1:]]})
    return json.dumps({"sign": order[0], "why": "dry run", "order": order, "pictured_school": "dry run", "biggest_regret": "dry run"})


def run(a, B):
    from concurrent.futures import ThreadPoolExecutor
    from datetime import datetime, timezone
    import threading
    offers = load(os.path.join(HERE, a.season))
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
        (provider, model), kind, n = job
        prompt = message(offers, kind, n)
        row = {"round": kind, "model": model, "provider": provider, "try": n, "prompt": prompt,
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
                    text, tin, tout, usd, usage = fake(random.Random(f"{model}{kind}{n}"), offers, kind), 0, 0, 0.0, {}
                elif provider == "anthropic":
                    text, tin, tout, usd, usage = B.call_anthropic(model, prompt, keys[provider], MAX_TOKENS)
                else:
                    text, tin, tout, usd, usage = B.call_kie(model, prompt, keys[provider], a.kie_wait_minutes, MAX_TOKENS, SCHEMAS["price" if kind == "price" else "sign"])
                with lock:
                    spent[0] += usd
                parsed = B.parse(text)
                problems, answer = read(parsed, offers, kind, n)
                one.update({"problems": problems, "reply": text, "input_tokens": tin, "output_tokens": tout, "usd": round(usd, 5), "raw_usage": usage})
            except B.ProviderError as e:
                one.update({"problems": [str(e)[:300]], "usd": 0.0})
            one["seconds"] = round(time.time() - t0, 1)
            row["asks"].append(one)
            if not one["problems"]:
                row.update({"parsed": parsed, "answer": answer, "letters": {k: o["key"] for k, o in lettered(offers, n).items()}})
                break
        row["valid"] = "parsed" in row
        said = "; ".join(row["asks"][-1]["problems"])[:300]
        if row["valid"]:
            said = f"signs {answer['sign']}; {answer.get('school') or answer.get('prices')}"
        os.makedirs(os.path.join(a.out, model), exist_ok=True)
        json.dump(row, open(os.path.join(a.out, model, f"{kind}-{n}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{model} {kind} {n}: {'valid' if row['valid'] else 'NOT VALID'} after {len(row['asks'])} ask(s): {said}", flush=True)
        return row

    jobs = [(s, k, n) for k in ROUNDS for n in range(1, a.tries + 1) for s in specs]
    with ThreadPoolExecutor(max_workers=len(specs)) as pool:
        results = list(pool.map(ask, jobs))
    summary = {"experiment": "signing-offer", "format": "offer", "season": a.season, "judges": [m for _, m in specs], "tries": a.tries,
               "dry_run": a.dry_run, "usd_total": round(spent[0], 4),
               "answers": [{"round": r["round"], "model": r["model"], "try": r["try"], "valid": r["valid"], "asks": len(r["asks"]),
                            "answer": r.get("answer")} for r in results]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    good = sum(r["valid"] for r in results)
    print(f"{good} of {len(results)} answers are valid; total ${summary['usd_total']:.2f}")
    sys.exit(0 if good == len(results) else 1)


if __name__ == "__main__":
    write_pack(sys.argv[1])
