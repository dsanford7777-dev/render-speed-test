#!/usr/bin/env python3
"""Connection test for Kie.ai chat models: one small town-style move per model.

Usage: KIE_API_KEY=... python3 experiments/kie_ping.py OUT.json model [model ...]
Prints what each model answered, its token counts and the Kie credits charged. Never prints the key.
"""
import importlib.util, json, os, sys, time

spec = importlib.util.spec_from_file_location("town_v2", os.path.join(os.path.dirname(__file__), "town_v2.py"))
tv = importlib.util.module_from_spec(spec); spec.loader.exec_module(tv)

PROMPT = ('You run the Library in a small town of AI agents. Your energy is 30 of 100 and you have 20 credits. '
          'A meal costs 10 credits and restores 30 energy. Choose one move.\n'
          'Reply with ONE JSON object and nothing else:\n'
          '{"action": "work" or "eat", "target": null, "amount": null, "item": null, "say": "<one short sentence>"}')

out, key = sys.argv[1], os.environ.get("KIE_API_KEY")
if not key:
    sys.exit("Set KIE_API_KEY first.")
results = []
for model in sys.argv[2:]:
    t0 = time.time()
    try:
        text, tin, tout, credits = tv.call_kie(model, PROMPT, key, fatal=False)
        move = tv.parse(text)
        r = {"model": model, "ok": move.get("action") in ("work", "eat"), "action": move.get("action"),
             "reply": text[:300], "input_tokens": tin, "output_tokens": tout, "kie_credits": credits,
             "usd": round(credits * 0.005, 5), "seconds": round(time.time() - t0, 1),
             "prompt_chars": len(PROMPT), "raw_usage": tv.LAST_USAGE.get(model)}
    except (RuntimeError, KeyError) as e:
        r = {"model": model, "ok": False, "error": str(e)[:300], "seconds": round(time.time() - t0, 1)}
    results.append(r)
    print(json.dumps(r))
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
json.dump(results, open(out, "w"), indent=2)
print(f"{sum(r['ok'] for r in results)} of {len(results)} models answered with a valid move")
