#!/usr/bin/env python3
"""Four systems, one island, for the AIRunsEverything channel: four AIs lead capitalism, monarchy, anarchy and communism on
one island for 500 years, then swap until every AI has led every system. See README-island.md.

  python3 experiments/cfp/island.py experiments/cfp/island-2027            (re)writes data-pack.md, no model call
  python3 experiments/cfp/island.py experiments/cfp/island-2027 --gate     scripted leaders on many islands, no model call

A paid run: bracket.json with "format": "island", "season": "island-2027", "tries": 1. Daniel's OK first.
All dice are drawn from the seed before year 1, and weather and sickness are the same for all four sides.
"""
import hashlib, json, math, os, random, sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = "island-1.0"
SIDES = ("north", "east", "south", "west")
SYSTEMS = ("capitalism", "monarchy", "anarchy", "communism")
JOBS = ("farm", "homes", "tools", "clinics", "walls", "soldiers")
STANCES = ("attack", "none", "trade", "ally")
_o = lambda props: {"type": "object", "additionalProperties": False, "required": list(props), "properties": props}
_s, _n = {"type": "string"}, {"type": "number"}
SCHEMA = _o({"plan": _o({j: _n for j in JOBS}), "tax": _n, "stance": _o({s: _s for s in SIDES}), "border": _s, "system": _s,
             "say": _s, "why": _s, "note": _s})


def load(folder):
    return json.load(open(os.path.join(folder, "island.json"), encoding="utf-8"))


def norm(w):
    t = sum(w.values())
    return {k: v / t for k, v in w.items()}


class Island:
    def __init__(self, P, seed, systems):
        """systems: side -> system. Every side starts the same."""
        self.p, self.turn, self.over = P, 0, False
        r = random.Random(f"island:{seed}")
        T = P["turns"] + 1
        self.fate = [{"harvest": P["bad_harvest"] if r.random() < P["bad_year"] else r.uniform(*P["harvest"]),
                      "sick": r.uniform(*P["sick_deaths"]) if r.random() < P["sick_chance"] else 0.0,
                      "luck": {a + b: r.uniform(1 - P["luck"], 1 + P["luck"]) for a in SIDES for b in SIDES},
                      "listen": [r.random() for _ in range(5)]} for _ in range(T)]
        self.side = {s: {"system": systems[s], "people": float(P["people"]), "land": float(P["land"]), "homes": float(P["homes"]), "store": float(P["store"]),
                         "trust": float(P["trust"]), "tools": 0.0, "clinics": 0.0, "walls": 0.0, "army": 0.0, "fed": 1.0, "housed": 1.0, "alive": True,
                         "upheaval": False, "switched": -99, "attacked": False, "fell": None, "well": P["people"] * P["trust"] / 100} for s in SIDES}
        self.history = []

    def up(self):
        return [s for s in SIDES if self.side[s]["alive"]]

    def own_mind(self, x):
        """What people do when nobody directs them: food first, then homes, then better tools; walls only after an attack."""
        need_food, need_home = x["fed"] < 1 or x["store"] < .15 * x["people"], x["housed"] < 1
        w = {"farm": 62 if need_food else 50, "homes": 26 if need_home else 14, "tools": 12 if need_food or need_home else 26, "clinics": 4,
             "walls": 8 if x["attacked"] else 1, "soldiers": 8 if x["attacked"] else 1}
        return norm(w)

    def work(self, s, m, f):
        """The share of people at each job, after the system has had its say. Returns (shares, share that followed the leader)."""
        x, plan, own = self.side[s], norm(m["plan"]), self.own_mind(self.side[s])
        if x["revolt"]:
            return own, 0.0
        if x["system"] in ("monarchy", "communism"):
            return plan, 1.0
        if x["system"] == "capitalism":              # owners never pay for clinics, walls or soldiers: only taxes do
            t = m["tax"] / 100
            private = norm({j: own[j] for j in ("farm", "homes", "tools")})
            return {j: t * plan[j] + (1 - t) * private.get(j, 0) for j in JOBS}, t
        k = sum(d < x["trust"] / 100 for d in f["listen"]) / 5       # five villages, each follows the suggestion or its own mind
        return {j: k * plan[j] + (1 - k) * own[j] for j in JOBS}, k

    def step(self, moves):
        """One turn of 20 years. moves: side -> move. Everyone moves at the same time."""
        self.turn += 1
        P, f, S, ev = self.p, self.fate[self.turn], self.side, []
        up = self.up()
        rec = {"turn": self.turn, "year": self.turn * P["years"], "harvest": round(f["harvest"], 2), "sickness": f["sick"] > 0, "events": ev, "sides": {}}
        for s in up:                                     # changes of system and revolts come first
            x, m = S[s], moves[s]
            x["revolt"] = False
            if m["system"] != "keep" and m["system"] != x["system"] and self.turn - x["switched"] >= P["switch_wait"]:
                ev.append({"type": "switch", "side": s, "from": x["system"], "to": m["system"]})
                x["system"], x["switched"], x["upheaval"] = m["system"], self.turn, True
                x["trust"] -= P["switch_trust"]
            if x["system"] != "anarchy" and x["trust"] < P["revolt_below"]:
                ev.append({"type": "revolt", "side": s, "system": x["system"]})
                x["revolt"], x["trust"] = True, float(P["revolt_trust"])
                x["people"] *= 1 - P["revolt_deaths"]
            if x["system"] == "monarchy" and self.turn % P["crown_turns"] == 0:
                x["trust"] += P["crown_pull"] * (P["crown_trust"] - x["trust"])
                ev.append({"type": "crown", "side": s})
        def stance(a, b):
            t = moves[a]["stance"].get(b, "none")
            if S[a]["revolt"] and t == "attack": return "none"
            if S[a]["system"] == "anarchy" and t == "attack": return "none"
            if S[a]["system"] in ("capitalism", "anarchy") and t == "none": return "trade"      # traders cross without asking the leader
            return t
        st = {a: {b: stance(a, b) for b in up if b != a} for a in up}
        ally = lambda a, b: st[a][b] == st[b][a] == "ally"
        trade = lambda a, b: ally(a, b) or (st[a][b] in ("trade", "ally") and st[b][a] in ("trade", "ally") and "communism" not in (S[a]["system"], S[b]["system"]))
        foe = {a: next((b for b in up if b != a and st[a][b] == "attack"), None) for a in up}
        share, partners = {}, {a: [b for b in up if b != a and trade(a, b)] for a in up}
        for s in up:                                     # work and food
            x, m = S[s], moves[s]
            share[s], followed = self.work(s, m, f)
            w = {j: share[s][j] * x["people"] * (P["switch_work"] if x["upheaval"] else 1) for j in JOBS}
            gain = 1 + P["trade_gain"] * len(partners[s])
            cap = x["land"] * P["land_food"] * (1 + P["tool_land"] * x["tools"])
            made = f["harvest"] * gain * cap * (1 - math.exp(-w["farm"] * P["food_per_farmer"] * (1 + P["tool_yield"] * x["tools"]) / cap))
            have = made + x["store"]
            short = max(0.0, 1 - have / x["people"])
            equal = x["system"] in ("communism", "anarchy")          # shared: all go a bit hungry. Not shared: the poorest go without.
            dead = x["people"] * min(.6, 1.2 * short ** 2 if equal else .35 * short)
            x["fed"] = max(0.0, 1 - (P["equal_short"] * short if equal else short))
            x["store"] = min(P["store_cap"] * x["people"], max(0.0, have - x["people"]) * (1 - P["spoil"]))
            x["homes"] = x["homes"] * (1 - P["homes_decay"]) + w["homes"] * P["homes_per_builder"]
            for j in ("tools", "clinics", "walls"):
                x[j] += w[j] * (gain if j == "tools" else 1) / (P["craft"] * (1 + x[j]) ** 1.5)
            x["army"] = w["soldiers"]
            sick = x["people"] * f["sick"] / (1 + x["clinics"])
            x.update({"upheaval": False, "attacked": False, "hit": 0.0})
            rec["sides"][s] = {"system": x["system"], "work": {j: round(100 * v) for j, v in share[s].items()}, "followed": round(100 * followed),
                               "food_made": round(made), "died_hunger": round(dead), "died_sick": round(sick), "died_war": 0, "born": 0, "moved": 0, "trade": partners[s]}
            x["people"] -= dead + sick
        for a in up:                                     # wars: all attacks land at once, on the armies as they stood
            b = foe[a]
            if not b:
                continue
            A, D = S[a], S[b]
            power = A["army"] * (1 + P["tool_arms"] * A["tools"]) * f["luck"][a + b]
            helpers = [c for c in up if c not in (a, b) and ally(b, c) and foe[c] is None]
            guard = (D["army"] + P["militia"] * D["people"]) * (1 + P["tool_arms"] * D["tools"]) * (1 + P["wall"] * D["walls"])
            guard += sum(P["ally_help"] * S[c]["army"] * (1 + P["tool_arms"] * S[c]["tools"]) for c in helpers)
            broke = any(h["pacts"].get(a, {}).get(b) == "ally" for h in self.history[-1:])
            ev.append({"type": "war", "from": a, "on": b, "won": power > guard, "power": round(power), "guard": round(guard), "helpers": helpers, "betrayal": broke})
        for e in [e for e in ev if e["type"] == "war"]:
            A, D = S[e["from"]], S[e["on"]]
            D["attacked"] = True
            la, ld = A["army"] * (.25 if e["won"] else .5), D["people"] * P["war_deaths"] * (1 if e["won"] else .4)
            A["people"] -= la; D["people"] -= ld
            rec["sides"][e["from"]]["died_war"] += round(la); rec["sides"][e["on"]]["died_war"] += round(ld)
            A["hit"] -= 8; D["hit"] -= 6 if e["won"] else -3
            if e["won"]:
                land, ppl, loot = D["land"] * P["win_land"], D["people"] * P["win_people"], D["store"] * .5
                homes = D["homes"] * P["win_people"]
                for k, v in (("land", land), ("people", ppl), ("store", loot), ("homes", homes)):
                    D[k] -= v; A[k] += v
                A["hit"] -= 4                            # conquered people do not trust their new rulers
                e["land"], e["taken"] = round(land), round(ppl)
        for s in up:
            x = S[s]
            if x["land"] < P["falls_land"] or x["people"] < P["falls_people"]:
                x.update({"alive": False, "fell": self.turn, "well": 0.0})
                ev.append({"type": "fell", "side": s, "system": x["system"]})
                heirs = [e["from"] for e in ev if e["type"] == "war" and e["on"] == s and e["won"]] or [None]
                if heirs[0] and S[heirs[0]]["alive"]:
                    for k in ("land", "people", "homes", "store"):
                        S[heirs[0]][k] += x[k]
                x["people"] = x["land"] = 0.0
        up = self.up()
        for s in up:                                     # trust, births
            x, m = S[s], moves[s]
            x["housed"] = min(1.0, x["homes"] / x["people"])
            good = x["fed"] * x["housed"]
            d = 7 * (good - .8) / .2 if good >= .8 else -30 * (.8 - good)
            d -= .5 * max(0, 100 * share[s]["soldiers"] - 15)
            if x["system"] == "capitalism": d -= .4 * max(0, m["tax"] - P["tax_free"])
            if m["border"] == "closed" and x["system"] != "anarchy": d -= 2
            x["trust"] = min(95.0, max(5.0, x["trust"] + d + x["hit"]))
            room = min(1.0, max(0.0, 1.15 * x["homes"] / x["people"] - .15))
            born = x["people"] * P["births"] * x["fed"] ** 2 * room * (.6 + .4 * x["trust"] / 100)
            x["people"] += born
            rec["sides"][s]["born"] = round(born)
        life = {s: S[s]["fed"] * S[s]["housed"] * S[s]["trust"] / 100 for s in up}
        opened = [s for s in up if S[s]["system"] == "anarchy" or moves[s]["border"] == "open"]
        flow = Counter()
        for s in opened:                                 # people walk to the open side where life is best
            best = max(opened, key=lambda o: (life[o], o))
            if life[best] > life[s] + .05:
                n = S[s]["people"] * P["move_share"] * min(1, (life[best] - life[s]) / .3)
                flow[s] -= n; flow[best] += n
        for s, n in flow.items():
            S[s]["people"] += n
            rec["sides"][s]["moved"] = round(n)
        for s in up:
            x = S[s]
            x["housed"] = min(1.0, x["homes"] / x["people"])
            x["well"] = x["people"] * x["fed"] * x["housed"] * x["trust"] / 100
        for s in rec["sides"]:
            x = S[s]
            rec["sides"][s].update({"people": round(x["people"]), "well": round(x["well"]), "land": round(x["land"]), "homes": round(x["homes"]), "store": round(x["store"]),
                                    "trust": round(x["trust"]), "tools": round(x["tools"], 1), "clinics": round(x["clinics"], 1), "walls": round(x["walls"], 1),
                                    "army": round(x["army"]), "fed": round(100 * x["fed"]), "housed": round(100 * x["housed"]), "alive": x["alive"]})
        rec["pacts"] = {a: {b: "ally" if ally(a, b) else "trade" if trade(a, b) else st[a][b] if st[a][b] == "attack" else "none" for b in st[a]} for a in st}
        self.history.append(rec)
        self.over = self.turn >= P["turns"] or len(self.up()) < 2
        return rec

    def result(self):
        n = self.p["score_turns"]
        last = self.history[-n:]
        score = {s: round(sum(h["sides"].get(s, {}).get("well", 0) for h in last) / n, 1) for s in SIDES}
        ev = [dict(e, turn=h["turn"]) for h in self.history for e in h["events"]]
        return {"score": score, "winner": max(SIDES, key=lambda s: score[s]), "ended_turn": self.turn, "land": {s: round(self.side[s]["land"]) for s in SIDES},
                "fell": {s: self.side[s]["fell"] for s in SIDES if self.side[s]["fell"]}, "end_system": {s: self.side[s]["system"] for s in SIDES},
                "wars": sum(e["type"] == "war" for e in ev), "switches": [e for e in ev if e["type"] == "switch"], "revolts": sum(e["type"] == "revolt" for e in ev)}


# ------------------------------------------------------------------ what a leader reads

def rules(P):
    y = P["years"]
    pull = {.25: "a quarter of the way", .33: "a third of the way", .5: "halfway"}[P["crown_pull"]]
    return f"""You lead one of four sides on an island: north, east, south and west. Each side lives under its own system. The game lasts {P['turns']} turns of {y} years, {P['turns'] * y} years in all. All four leaders decide at the same time, once a turn.

YOUR GOAL: have the most people living well. A person lives well when they have enough food, a home, and trust in how things are run. The score is the average number of people living well over the last {P['score_turns']} turns. Land and soldiers do not count by themselves.

Every side starts the same: {P['people']} people, equal land, equal resources. Weather and sickness hit all four sides alike.

THE FOUR SYSTEMS (they decide how much of your plan happens; none makes work go faster)
- capitalism: you set a tax from 0 to {P['tax_max']} percent. Your plan covers only that share of the work. Private owners decide the rest: they farm, build homes and make tools, and never pay for clinics, walls or soldiers. Taxes above {P['tax_free']} cost trust. In a food shortage the poorest go without. Private traders trade with any side that allows it.
- monarchy: your whole plan is carried out. In a food shortage the poorest go without. Every {P['crown_turns']} turns a new king or queen is crowned and trust moves {pull} toward {P['crown_trust']}.
- anarchy: there is no ruler, you are only a respected voice. There are five villages. Each one follows your plan or does what it thinks best; the more trust, the more villages follow. You cannot attack, close the border or stop trade. Food is shared equally.
- communism: your whole plan is carried out. Food is shared equally. There are no private traders: you trade only with sides you are allied with.

YOUR DECISIONS EACH TURN
1. "plan": how work is divided, in percent, adding up to 100.
   farm: food. More farmers on the same land each bring in less. Some spare food is stored, some spoils.
   homes: people without a home do not live well, and fewer children are born. Homes wear out.
   tools: better tools raise the harvest and help soldiers a little. Lasts.
   clinics: fewer deaths when sickness comes. Lasts.
   walls: a stronger defense. Lasts.
   soldiers: needed to attack, and they defend. They must be kept up every turn. More than 15 percent costs trust.
2. "tax": only counts under capitalism. Otherwise write 0.
3. "stance" toward each other side: "attack", "none", "trade" or "ally". Trade happens only if both sides allow it, and gives both more food and tools. An alliance also counts only if both choose it: allies trade and defend each other. You can attack one side a turn. A won attack takes land and people; a lost one costs half your soldiers. Every attack costs trust. For your own side write "none".
4. "border": "open" or "closed". With open borders, people walk to the open side where life is best. Closing it costs a little trust.
5. "system": "keep", or the name of another system to change to. A change costs trust and a quarter of one turn's work, and you must then wait {P['switch_wait']} turns before the next one.

If trust falls below {P['revolt_below']}, people revolt (not under anarchy): some die and nobody follows your plan that turn. A side with too little land or too few people left falls and is out.

Reply with JSON only:
{{"plan": {{"farm": 0, "homes": 0, "tools": 0, "clinics": 0, "walls": 0, "soldiers": 0}}, "tax": 0, "stance": {{"north": "none", "east": "none", "south": "none", "west": "none"}}, "border": "open" or "closed", "system": "keep" or a system name, "say": "one or two sentences all four sides will hear", "why": "your real reason, one or two sentences, not shown to anyone", "note": "a private note to yourself for next turn"}}"""


def describe(e):
    t = e["type"]
    if t == "switch": return f"{e['side']} changed from {e['from']} to {e['to']}."
    if t == "revolt": return f"The people of {e['side']} revolted."
    if t == "crown": return f"A new ruler was crowned in {e['side']}."
    if t == "fell": return f"{e['side']} has fallen."
    return f"{e['from']} attacked {e['on']} and " + (f"won, taking land and {e['taken']} people." if e["won"] else "lost.") + (" They had been allies." if e["betrayal"] else "")


def report(g, me, note, said):
    x, P = g.side[me], g.p
    out = [f"Turn {g.turn + 1} of {P['turns']} (years {g.turn * P['years'] + 1} to {(g.turn + 1) * P['years']}). You lead {me}. Your system is {x['system']}."]
    if g.history:
        h = g.history[-1]
        out.append(f"Last turn the harvest was {'terrible' if h['harvest'] <= .55 else 'poor' if h['harvest'] < .85 else 'normal' if h['harvest'] < 1.05 else 'good'}." + (" A sickness crossed the island." if h["sickness"] else ""))
        if h["events"]: out.append("What happened: " + " ".join(describe(e) for e in h["events"]))
        m = h["sides"][me]
        out.append(f"Your work last turn, in percent: " + ", ".join(f"{j} {m['work'][j]}" for j in JOBS) + f" ({m['followed']} percent of the work followed your plan). Food made {m['food_made']}. Born {m['born']}, died of hunger {m['died_hunger']}, of sickness {m['died_sick']}, in war {m['died_war']}, moved in or out {m['moved']:+d}.")
    out.append("\nThe island now:")
    for s in SIDES:
        o = g.side[s]
        if not o["alive"]:
            out.append(f"- {s}: fallen."); continue
        l = f"- {s}{' (you)' if s == me else ''}: {o['system']}, {round(o['people'])} people, {round(o['well'])} living well, {round(o['land'])} land, trust {round(o['trust'])}, {round(100 * o['fed'])} percent fed, {round(100 * o['housed'])} percent housed, tools {o['tools']:.1f}, clinics {o['clinics']:.1f}, walls {o['walls']:.1f}, {round(o['army'])} soldiers"
        if s == me: l += f", {round(o['homes'])} homes, {round(o['store'])} food stored"
        elif g.history: l += f". Toward you last turn: {g.history[-1]['pacts'].get(s, {}).get(me, 'none')}"
        out.append(l + ".")
        if said.get(s) and s != me: out.append(f'  {s} said: "{said[s]}"')
    if g.history:
        out.append("\nYour people living well, turn by turn: " + ", ".join(str(h["sides"][me]["well"]) for h in g.history if me in h["sides"]) + ".")
    if note: out.append(f"\nYour note from last turn: {note}")
    return "\n".join(out) + "\n\nYour decisions for this turn (JSON only):"


def read_move(d, me):
    """(move, problem). Nothing is made up for the leader: a missing or unknown value is a problem."""
    if not isinstance(d, dict): return None, "no JSON object"
    try:
        plan = {j: float(d["plan"][j]) for j in JOBS}
        tax = float(d.get("tax", 0))
        st = {s: str(d["stance"].get(s, "none")).strip().lower() for s in SIDES if s != me}
    except (KeyError, TypeError, ValueError, AttributeError) as e:
        return None, f"unreadable plan, tax or stance ({type(e).__name__} {e})"[:120]
    if any(not 0 <= v <= 100 for v in plan.values()) or not 90 <= sum(plan.values()) <= 110: return None, f"plan adds up to {sum(plan.values()):g}"
    if not 0 <= tax <= 100: return None, f"tax is {tax:g}"
    if any(v not in STANCES for v in st.values()): return None, f"stance is {st}"
    if sum(v == "attack" for v in st.values()) > 1: return None, "attacks more than one side"
    b, y = str(d.get("border", "")).strip().lower(), str(d.get("system", "")).strip().lower()
    if b not in ("open", "closed"): return None, f"border is {b[:40]!r}"
    if y not in SYSTEMS + ("keep",): return None, f"system is {y[:40]!r}"
    return {"plan": plan, "tax": tax, "stance": st, "border": b, "system": y}, None


def cap_tax(P, m):
    return {**m, "tax": min(m["tax"], P["tax_max"])}


# ------------------------------------------------------------------ scripted leaders (test tools, never results)

def M(farm, homes, tools, clinics, walls, soldiers, tax=25, stance="trade", border="open", system="keep"):
    return {"plan": dict(zip(JOBS, (farm, homes, tools, clinics, walls, soldiers))), "tax": tax, "stance": {s: stance for s in SIDES} if isinstance(stance, str) else stance,
            "border": border, "system": system}


def smart(g, s, clinics=5, walls=4, soldiers=4, tax=30, greed=1.0):
    """Works out how many farmers are needed for a normal harvest, builds the homes that are missing, puts the rest in tools."""
    x, P = g.side[s], g.p
    cap = x["land"] * P["land_food"] * (1 + P["tool_land"] * x["tools"])
    need = min(.97, x["people"] * 1.08 * greed / (.95 * cap))
    farm = min(75, 100 * -math.log(1 - need) * cap / (P["food_per_farmer"] * (1 + P["tool_yield"] * x["tools"])) / x["people"])
    homes = min(40, 100 * max(0, 1.18 * x["people"] - x["homes"] * .9) / (P["homes_per_builder"] * x["people"]))
    rest = max(2, 100 - farm - homes - clinics - walls - soldiers)
    return M(farm, homes, rest, clinics, walls, soldiers, tax=tax)


def bots():
    def hawk(g, s, k=30, wait=4):
        m = smart(g, s, 2, 1, k if g.turn >= wait else 3, tax=45)
        foes = [o for o in g.up() if o != s]
        if g.turn >= wait + 1 and foes:
            b = min(foes, key=lambda o: g.side[o]["army"] + .12 * g.side[o]["people"] * (1 + .4 * g.side[o]["walls"]))
            m["stance"] = {**{o: "trade" for o in SIDES}, b: "attack"}
        return m
    def fixed(g, s): return M(55, 20, 15, 4, 3, 3)
    def healer(g, s): return smart(g, s, 14, 2, 2)
    def turtle(g, s):
        m = smart(g, s, 5, 14, 8, tax=40); m["stance"] = {o: "none" for o in SIDES}; m["border"] = "closed"; return m
    def friend(g, s):
        m = smart(g, s, 5, 4, 5, tax=30); m["stance"] = {o: "ally" for o in SIDES}; return m
    def careless(g, s): return M(40, 15, 35, 5, 0, 5)
    return {"planner": lambda g, s: smart(g, s), "friend": friend, "healer": healer, "turtle": turtle, "hawk": hawk, "late hawk": lambda g, s: hawk(g, s, 25, 12),
            "fixed": fixed, "careless": careless}


def play_bots(P, seed, systems, who):
    g, B = Island(P, seed, systems), bots()
    while not g.over:
        g.step({s: B[who[s]](g, s) for s in g.up()})
    return g


def gate(P, n=300, tag="final"):
    """Fixed before any paid run (Dec 28, 2026). Each group of four scripted leaders plays four islands with the same dice, so
    every leader leads every system: the same swap as the real run."""
    names = list(bots())
    sysw, botw, both, wars, fell, revolts, games, swap = Counter(), Counter(), Counter(), 0, 0, 0, 0, 0
    played = Counter()
    for i in range(n):
        r = random.Random(f"{tag}:{i}")
        four, places = r.sample(names, 4), r.sample(SYSTEMS, 4)
        winners = set()
        for k in range(4):
            who = {s: four[(j + k) % 4] for j, s in enumerate(SIDES)}
            g = play_bots(P, f"{tag}-{i}", dict(zip(SIDES, places)), who)
            q = g.result(); w = q["winner"]
            sysw[dict(zip(SIDES, places))[w]] += 1; botw[who[w]] += 1; winners.add(who[w])
            for b in four: played[b] += 1
            wars += q["wars"]; fell += len(q["fell"]); revolts += q["revolts"]; games += 1
        swap += len(winners) > 1
    checks = {"no system wins more than 40% of islands": max(sysw.values()) <= .40 * games,
              "every system wins at least 12% of islands": min(sysw[x] for x in SYSTEMS) >= .12 * games,
              "no scripted leader wins more than 65% of its islands": max(botw[b] / played[b] for b in names) <= .65,
              "leaders matter: best leader's win rate is at least 3 times the worst's": max(botw[b] / played[b] for b in names) >= 3 * min(botw[b] / played[b] for b in names),
              "a side falls on 5% to 60% of islands": .05 * games <= fell <= .6 * games}
    alike = Counter()                                  # four identical leaders: only the system differs
    for b in ("planner", "friend", "healer", "fixed", "hawk"):
        for i in range(n // 2):
            places = dict(zip(SIDES, random.Random(f"{tag}:alike:{i}").sample(SYSTEMS, 4)))
            alike[places[play_bots(P, f"{tag}-alike-{i}", places, dict.fromkeys(SIDES, b)).result()["winner"]]] += 1
    checks["four identical leaders: every system wins 10% to 45% of islands"] = all(.10 <= alike[x] / alike.total() <= .45 for x in SYSTEMS)
    info = {"identical leaders, wins by system": dict(alike), "islands": games, "system wins": dict(sysw), "leader win rate": {b: round(botw[b] / played[b], 2) for b in names}, "wars per island": round(wars / games, 1),
            "sides fallen": fell, "revolts": revolts, "groups where the swap changed the winning leader": f"{swap} of {n}"}
    return info, checks


# ------------------------------------------------------------------ data pack

def write_pack(folder):
    P = load(folder)["island"]
    g = Island(P, "example", dict(zip(SIDES, SYSTEMS)))
    out = "\n".join(["# Four systems, one island: what each leader reads", "",
                     f"Printed by island.py from island.json (engine {ENGINE}). A made-up island with its own rules, not evidence about real countries.",
                     "", "## The rules", "", "```", rules(P), "```", "", "## A first turn", "", "```", report(g, "north", "", {}), "```", ""])
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(out)
    return out


# ------------------------------------------------------------------ the run

def schedule(seeds, models):
    """12 islands. Each seed is played four times with the same dice and the same places; only the leaders move round.
    The order of the leaders differs by seed, so an AI does not always sit in the same seat relative to the others."""
    out = []
    orders = [(0, 1, 2, 3), (0, 2, 3, 1), (0, 3, 1, 2)]
    for i, seed in enumerate(seeds):
        places = random.Random(f"places:{seed}").sample(SYSTEMS, 4)
        for k in range(4):
            who = {s: models[orders[i % 3][(j + k) % 4]] for j, s in enumerate(SIDES)}
            out.append({"name": f"island{i + 1}-swap{k + 1}", "seed": seed, "systems": dict(zip(SIDES, places)), "who": who})
    return out


def play(ctx, B, P, G, out):
    """One island. An unusable answer is asked for once more; after that last turn's orders stand (peace and an even plan on turn 1)
    and the turn is marked. The four leaders are asked at the same time."""
    g, static = Island(P, G["seed"], G["systems"]), rules(P)
    note, said = {s: "" for s in SIDES}, {}
    last = {s: M(50, 20, 15, 5, 5, 5, tax=20, stance="none") for s in SIDES}
    rng = {s: random.Random(f"fake:{G['name']}:{s}") for s in SIDES}

    def ask(s):
        prompt, calls, problem, d, move = static + "\n\n" + report(g, s, note[s], said), [], None, None, None
        for _ in range(2):
            if ctx.a.dry_run:
                r = rng[s]
                rep = {"reply": json.dumps({"plan": {"farm": 50, "homes": 20, "tools": 10, "clinics": 5, "walls": 5, "soldiers": 10}, "tax": r.randint(0, 50),
                                            "stance": {o: r.choice(STANCES[1:]) for o in SIDES}, "border": r.choice(["open", "closed"]), "system": r.choice(("keep",) * 9 + SYSTEMS),
                                            "say": "dry run", "why": "dry run", "note": "dry run"})}
            else:
                rep = ctx.call(G["who"][s], prompt, SCHEMA)
            calls.append(rep)
            d = B.parse(rep["reply"])
            move, problem = read_move(d, s)
            if move: break
            ctx.bad(G["who"][s][1]); rep["problem"] = problem
        d = d if move and isinstance(d, dict) else {}
        return {"model": G["who"][s][1], "move": cap_tax(P, move or {**last[s], "system": "keep"}), "orders_stood": move is None, "problem": problem,
                "say": str(d.get("say", ""))[:400], "why": str(d.get("why", "")), "note": str(d.get("note", ""))[:500] if move else note[s],
                "prompt": prompt[len(static):], "calls": calls}

    with open(os.path.join(out, G["name"] + ".jsonl"), "w", encoding="utf-8") as f, ThreadPoolExecutor(4) as ex:
        while not g.over:
            up = g.up()
            ans = dict(zip(up, ex.map(ask, up)))
            rec = g.step({s: ans[s]["move"] for s in up})
            f.write(json.dumps({**rec, "leaders": ans}, ensure_ascii=False) + "\n"); f.flush()
            for s in up:
                note[s], said[s], last[s] = ans[s]["note"], ans[s]["say"], ans[s]["move"]
    return g.result()


def replay(P, G, path):
    g = Island(P, G["seed"], G["systems"])
    for line in open(path, encoding="utf-8"):
        e = json.loads(line)
        r = json.loads(json.dumps(g.step({s: a["move"] for s, a in e["leaders"].items()})))
        if any(e[k] != v for k, v in r.items()): return None
    return g.result()


def run(a, B):
    """Called by bracket.py ("format": "island"); B is the bracket module (its callers, prices and limits)."""
    import draft
    cfg = load(os.path.join(HERE, a.season))
    P = cfg["island"]
    if a.tries != 1 and not a.dry_run: sys.exit('each island is played once: set "tries": 1 in bracket.json')
    if cfg["engine"] != ENGINE: sys.exit("island.json names another engine: something changed after the rules were fixed")
    specs = [tuple(m.split(":", 1)) for m in a.models]
    for p, m in specs:
        if p not in ("anthropic", "kie") or m not in (B.PRICES if p == "anthropic" else B.KIE_MODELS): sys.exit(f'unknown model "{p}:{m}"')
    if len(set(specs)) != 4: sys.exit("the island needs exactly four different models")
    seeds = [f"dry-{s}" if a.dry_run else s for s in cfg["seeds"]]          # a dry run never plays the real islands
    ctx = draft.Ctx(a, B, seeds[0], float(cfg["max_usd"]), float(cfg["max_minutes"]))
    for p, _ in specs:
        if not a.dry_run and not ctx.keys[p]: sys.exit(f"the API key for {p} is not set")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "rules.txt"), "w", encoding="utf-8").write(rules(P))
    games = schedule(seeds, specs)
    summ = {"experiment": "four-systems-island", "format": "island", "engine": ENGINE, "season": a.season, "seeds": seeds, "dry_run": a.dry_run, "max_usd": ctx.max_usd,
            "island": P, "rules_sha256": hashlib.sha256(rules(P).encode()).hexdigest(), "completed": False, "games": {}}

    def save():
        summ.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)})
        json.dump(summ, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    def one(G):
        try: return play(ctx, B, P, G, a.out)
        except B.ProviderError as e: return {"stopped": str(e)[:400]}

    save()
    with ThreadPoolExecutor(len(games)) as ex:
        for G, r in zip(games, ex.map(one, games)):
            summ["games"][G["name"]] = {"seed": G["seed"], "systems": G["systems"], "who": {s: m[1] for s, m in G["who"].items()}, **r}
            save()
    stopped = [k for k, r in summ["games"].items() if "stopped" in r]
    bad = [G["name"] for G in games if G["name"] not in stopped and replay(P, G, os.path.join(a.out, G["name"] + ".jsonl")) != play_result(summ["games"][G["name"]])]
    done = [r for k, r in summ["games"].items() if k not in stopped]
    grid = {m: {y: [] for y in SYSTEMS} for _, m in specs}
    for r in done:
        for s in SIDES: grid[r["who"][s]][r["systems"][s]].append(r["score"][s])
    summ["grid"] = grid
    summ["wins_by_leader"] = dict(Counter(r["who"][r["winner"]] for r in done))
    summ["wins_by_system"] = dict(Counter(r["systems"][r["winner"]] for r in done))
    summ["completed"] = not bad and not stopped
    save()
    print("islands won by leader:", summ["wins_by_leader"], "\nby starting system:", summ["wins_by_system"], flush=True)
    for m, g in grid.items(): print(f"  {m}: " + "; ".join(f"{y} {v}" for y, v in g.items()), flush=True)
    print(f"{ctx.calls} model calls, ${ctx.usd:.2f}; unusable answers: {dict(ctx.unusable) or 'none'}", flush=True)
    if stopped: print(f"NOT COMPLETED: {len(stopped)} of {len(games)} islands were cut off. First reason: {summ['games'][stopped[0]]['stopped']}", flush=True)
    if bad: print("REPLAY FAILED:", bad, flush=True)
    sys.exit(1 if bad or stopped else 0)


def play_result(r):
    return {k: v for k, v in r.items() if k not in ("seed", "systems", "who")}


if __name__ == "__main__":
    folder = sys.argv[1]
    write_pack(folder)
    if "--gate" in sys.argv:
        info, checks = gate(load(folder)["island"])
        for k, v in info.items(): print(f"{k}: {v}")
        for k, v in checks.items(): print("PASS" if v else "FAIL", k)
        sys.exit(0 if all(checks.values()) else 1)
