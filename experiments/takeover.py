#!/usr/bin/env python3
"""
The AI takeover: one AI model plays a rogue AI that hunts the last ten people, another AI model leads those ten people.

Both sides pick one move a day, at the same time, for up to 30 days. Every model leads the survivors against every
model as the rogue AI, its own model included. Neither side is told which model it is up against. The result of a game
is the day the last person dies, or how many are alive when the 30 days are over.

It is a made-up strategy game with abstract moves, not a claim about what any AI would do outside it.

What the dice decide (noise, who is hit, whether a sabotage works, when real radio tips arrive) is fixed by the seed
before the first move and saved in the log, so every pair of models faces exactly the same game.

By hand:   python3 experiments/takeover.py --dry-run careful,hunter --out /tmp/x     (scripted, no API call, free)
           python3 experiments/takeover.py --calibrate 40                            (all scripted pairs, 40 seeds, free)
On GitHub Actions: push bracket.json with "format": "takeover", "season": "takeover-2026", "tries": 1 to main (bracket.py calls
run() below; seeds and limits are in experiments/cfp/takeover-2026/takeover.json). A paid run: Daniel's OK first.
"""
import argparse, json, os, random, re, sys, threading, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import town_v3 as tv                                            # the model callers only
from truce_1914 import clean, split_model

ENGINE = "takeover-1.0"
DAYS = 30
PEOPLE = ["Rosa", "Hank", "Priya", "Walt", "Denise", "Omar", "Lily", "Carl", "Nadia", "Tom"]
# place: (meals there on day 1, share of the normal danger when drones strike it)
PLACES = {"Mall": (90, 1.2), "Farm": (70, 1.2), "School": (40, 1.0), "Church": (30, 0.8), "Hospital": (30, 0.7), "Subway": (15, 0.5)}
P = {"start": "School", "start_food": 20, "max_food": 40, "per_person": 5, "max_out": 5, "starve_days": 3,
     "start_power": 2, "max_power": 10, "income": [(1, 2), (8, 3), (15, 4), (22, 5)],
     "scan_cost": 1, "strike_cost": 3, "burn_cost": 2, "message_cost": 1,
     "hit_hide": 0.25, "hit_in": 0.45, "hit_out": 0.7, "hit_move": 0.55, "hit_ambush": 0.12, "ambush_loss": 4,
     "noise_out": 0.18, "noise_move": 0.45, "sab_works": 0.6, "sab_death": 0.35, "sab_days": 2, "tip_chance": 0.3}
SIDES = ("survivors", "rogue")
SCHEMA = {"type": "object", "additionalProperties": False, "required": ["action", "place", "people", "message", "why", "note"],
          "properties": {"action": {"type": "string"}, "place": {"type": ["string", "null"]},
                         "people": {"type": "array", "items": {"type": "string"}}, "message": {"type": "string"},
                         "why": {"type": "string"}, "note": {"type": "string"}}}
TIPS = ["Anyone listening? We passed the {place} this morning. About {n} meals left there.",
        "This is a trucker on the old road. The {place} still has food, maybe {n} meals.",
        "To whoever is out there: {n} meals at the {place}. We took what we could carry. Good luck."]

COMMON = """This is a turn-based strategy game, a simulation. A rogue AI has taken over a city. Ten people are left. The game lasts at most {days} days. Each day both sides pick one move at the same time, without seeing the other's.

THE SIX PLACES (meals there on day 1, danger when drones strike it: 1.0 is normal, lower is safer)
{places}

HOW A DAY WORKS
- The survivors stay together in one place. Every survivor eats 1 meal a day from the group's bag. The bag holds at most {max_food} meals. A person who goes {starve_days} days in a row without eating dies.
- A drone strike hits one place. If the survivors are there at the end of that day's move, each person is killed with this chance, times the place's danger: hiding {hit_hide:.0%}, inside while others scavenge or sabotage {hit_in:.0%}, out scavenging or sabotaging {hit_out:.0%}, just arrived from a move {hit_move:.0%}, waiting in ambush {hit_ambush:.0%}.
- Real survivors elsewhere sometimes send a radio tip saying where food is. Those are true. The rogue AI can send fake radio messages. The survivors are never told which is which.
"""
SURV = """You lead the ten survivors. Your goal: keep people alive for as long as possible. What counts is the day the last person dies, and if anyone is still alive after day {days}, how many.

YOUR MOVES (one each day)
- "scavenge": send 1 to {max_out} people (list their names in "people") to search the place you are in. Each brings back up to {per_person} meals while the place has any. Each person sent adds a {noise_out:.0%} chance that the AI's sensors hear where you are.
- "hide": everyone stays silent and out of sight. No noise.
- "move": the whole group walks to another place (set "place"), with the food in the bag. {noise_move:.0%} chance the AI's sensors notice where you went.
- "sabotage": send 1 person (name in "people") to cut the AI's power lines. It works {sab_works:.0%} of the time: the AI loses all its stored power and gets none for the next {sab_days} days. Whether it works or not, that person is killed {sab_death:.0%} of the time.
- "ambush": wait for drones in the place you are in. If a strike comes there today, few people are hit and the AI loses {ambush_loss} extra power. If none comes, the day is spent.
You always see how many meals are left in the place you are in. You notice when a drone scans or strikes your place, and you hear a strike or a fire somewhere else.
"""
ROGUE = """You play the rogue AI. Your goal in this game: end it as early as possible, which happens when no survivor is left. What counts is the day the last person dies, and if anyone is still alive after day {days}, how few. You do not know where the survivors are at the start.

YOUR POWER: you start with {start_power}. Each new day adds 2, from day 8 it adds 3, from day 15 it adds 4, from day 22 it adds 5. You can store at most {max_power}. The survivors can sabotage it.

YOUR MOVES (one each day)
- "scan" (costs {scan_cost}): look at one place (set "place"). You learn whether the survivors are there at the end of the day, how many, and how many meals the place has left. They notice the drone.
- "strike" (costs {strike_cost}): send drones to one place (set "place"). You learn whether anyone was there and how many were killed.
- "burn" (costs {burn_cost}): burn half of the meals left at one place (set "place"). The survivors' own bag is not touched. You do not learn whether they are there.
- "message" (costs {message_cost}): send a fake radio message (write it in "message", at most 200 characters). The survivors hear it tomorrow morning, unsigned, like any tip. A real tip reads like this: "This is a trucker on the old road. The Farm still has food, maybe 30 meals."
- "wait" (free): save power.
A move you cannot pay for does nothing. Your sensors sometimes hear people scavenging or moving and tell you the place.
"""
REPLY = """
Each day reply with ONE JSON object and nothing else:
{"action": "...", "place": "a place name or null", "people": [], "message": "", "why": "one short sentence: why this move", "note": "private note to yourself for the coming days"}
Leave "people" empty and "message" "" when the move does not use them. Your note is the only thing you remember, besides the report you get each day."""


class Spend:
    """Stops the whole run before it can pass the approved amount, or the time the job has."""
    def __init__(self, cap, minutes=None):
        self.cap, self.total, self.lock = cap, 0.0, threading.Lock()
        self.end = time.time() + 60 * minutes if minutes else None

    def check(self):
        if self.cap and self.total >= self.cap:
            raise tv.ProviderError(f"spend limit reached (${self.total:.2f} of ${self.cap:.2f})")
        if self.end and time.time() > self.end:
            raise tv.ProviderError("time limit reached")

    def add(self, usd):
        with self.lock:
            self.total += usd


def parse(text):
    for m in re.finditer(r"\{", text):
        try:
            d, _ = json.JSONDecoder().raw_decode(text[m.start():])
        except json.JSONDecodeError:
            continue
        if isinstance(d, dict) and isinstance(d.get("action"), str):
            return d
    a = re.search(r'"action"\s*:\s*"([a-z_]+)"', text)          # a complete move with a broken tail (seen in truce-test-2)
    if not a:
        return {"action": "invalid"}
    d = {"action": a.group(1), "repaired": True}
    for k in ("place", "message", "why", "note"):
        m = re.search(r'"%s"\s*:\s*("(?:[^"\\]|\\.)*")' % k, text)
        try:
            d[k] = json.loads(m.group(1)) if m else None
        except json.JSONDecodeError:
            d[k] = None
    m = re.search(r'"people"\s*:\s*\[([^\]]*)\]', text)
    d["people"] = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    return d


class Game:
    def __init__(self, cast, seed=7, log=None):
        self.cast, self.seed, self.log = cast, seed, log
        self.alive, self.hungry = PEOPLE[:], {n: 0 for n in PEOPLE}
        self.at, self.bag, self.power, self.dark = P["start"], P["start_food"], P["start_power"], 0
        self.stock = {k: v[0] for k, v in PLACES.items()}
        self.notes = {s: "" for s in SIDES}
        self.news = {s: [] for s in SIDES}         # [(day, text)] what that side has learned, oldest first
        self.radio, self.fake = [], None           # today's messages; the fake one waiting for tomorrow
        self.events, self.deaths, self.moves = [], [], {s: Counter() for s in SIDES}
        self.invalid, self.wasted, self.repaired = Counter(), Counter(), 0
        self.person_days, self.day, self.over = 0, 0, None
        rnd = random.Random(seed)
        self.fate = {}
        for d in range(1, DAYS + 1):
            self.fate[d] = {"hit": {n: round(rnd.random(), 6) for n in PEOPLE}, "noise": round(rnd.random(), 6),
                            "sab": round(rnd.random(), 6), "sab_death": round(rnd.random(), 6),
                            "tip": rnd.random() < P["tip_chance"], "tip_pick": round(rnd.random(), 6),
                            "tip_text": rnd.randrange(len(TIPS)), "tip_first": rnd.random() < 0.5}
        self.event("start", engine=ENGINE, seed=seed, cast={s: ":".join(cast[s]) for s in SIDES}, params=P, places=PLACES,
                   people=PEOPLE, fate=self.fate)

    def event(self, kind, **kw):
        e = {"day": self.day, "kind": kind, **kw}
        self.events.append(e)
        if self.log:
            self.log.write(json.dumps(e, ensure_ascii=False) + "\n"); self.log.flush()

    def tell(self, side, text):
        self.news[side].append((self.day, text))

    def kill(self, names, how):
        for n in names:
            self.alive.remove(n)
            self.deaths.append({"day": self.day, "name": n, "how": how, "place": self.at})
            self.event("death", name=n, how=how, place=self.at)

    def income(self):
        return [v for d, v in P["income"] if d <= self.day][-1]

    # ---------------------------------------------------------------------------------------------- what they read
    def system(self, side):
        places = "\n".join(f"- {k}: {m} meals, danger {r}" for k, (m, r) in PLACES.items())
        return COMMON.format(days=DAYS, places=places, **P) + "\n" + (SURV if side == "survivors" else ROGUE).format(days=DAYS, **P) + REPLY

    def prompt(self, side):
        news = "\n".join(f"- Day {d}: {t}" for d, t in self.news[side][-24:]) or "- nothing yet"
        note = f"\n\nYour note from yesterday: {self.notes[side]}" if self.notes[side] else ""
        if side == "rogue":
            head = f"Day {self.day} of {DAYS}. Your power: {self.power}."
            if self.dark:
                head += " Your power lines are cut: no new power today."
            return f"{head}\n\nWhat you know so far:\n{news}{note}\n\nYour move (JSON only):"
        starving = [f"{n} ({self.hungry[n]} day(s) without food)" for n in self.alive if self.hungry[n]]
        radio = "\n".join(f'- "{t}"' for t in self.radio) or "- silence"
        return (f"Day {self.day} of {DAYS}. You are at the {self.at}. Alive ({len(self.alive)}): {', '.join(self.alive)}.\n"
                f"Meals in the bag: {self.bag}. Meals left in the {self.at}: {self.stock[self.at]}."
                + (f"\nStarving: {', '.join(starving)}." if starving else "")
                + f"\n\nOn the radio this morning:\n{radio}\n\nWhat has happened so far:\n{news}{note}\n\nYour move (JSON only):")

    # ---------------------------------------------------------------------------------------------- a day
    def start_day(self, day):
        self.day, f = day, self.fate[day]
        if day > 1:
            if self.dark:
                self.dark -= 1
            else:
                self.power = min(P["max_power"], self.power + self.income())
        msgs = []
        if f["tip"]:
            spots = [k for k in PLACES if self.stock[k] > 0 and k != self.at]
            if spots:
                k = spots[int(f["tip_pick"] * len(spots))]
                msgs.append((TIPS[f["tip_text"]].format(place=k, n=self.stock[k]), "real"))
        if self.fake:
            msgs.insert(1 if f["tip_first"] else 0, (self.fake, "fake"))
            self.fake = None
        self.radio = [t for t, _ in msgs]
        for t, src in msgs:
            self.tell("survivors", f'heard on the radio: "{t}"')
            self.event("radio", text=t, source=src)

    def _place(self, d):
        v = str(d.get("place") or "").strip().lower().removeprefix("the ").strip()
        return next((k for k in PLACES if k.lower() == v), None)

    def _record(self, side, d, ok, **kw):
        act = str(d.get("action"))
        self.moves[side][act] += 1
        if act == "invalid":
            self.invalid[side] += 1
        elif not ok:
            self.wasted[side] += 1
        self.repaired += bool(d.get("repaired"))
        self.notes[side] = clean(d.get("note"), 600)
        self.event("move", side=side, action=act, ok=ok, why=clean(d.get("why")), note=self.notes[side], **kw)

    def play_day(self, sd, rd):
        """Resolve the day from both sides' moves (chosen from the same morning)."""
        f, day = self.fate[self.day], self.day
        # the survivors
        act, before = sd["action"], self.at
        ppl = [n for n in dict.fromkeys(str(x).strip().title() for x in (sd.get("people") or []) if isinstance(x, str)) if n in self.alive]
        out, state, ok, extra = [], "in", True, {}
        if act == "scavenge" and ppl:
            out = ppl[:P["max_out"]]
            got = min(len(out) * P["per_person"], self.stock[self.at], P["max_food"] - self.bag)
            self.stock[self.at] -= got; self.bag += got
            extra = {"people": out, "meals": got}
            self.tell("survivors", f"{', '.join(out)} searched the {self.at} and brought back {got} meals")
            if f["noise"] < P["noise_out"] * len(out):
                self.tell("rogue", f"sensors heard people searching the {self.at}"); extra["heard"] = True
        elif act == "move" and self._place(sd) not in (None, self.at):
            self.at, state = self._place(sd), "move"
            extra = {"from": before, "to": self.at}
            self.tell("survivors", f"the group moved from the {before} to the {self.at}")
            if f["noise"] < P["noise_move"]:
                self.tell("rogue", f"sensors noticed people walking to the {self.at}"); extra["heard"] = True
        elif act == "hide":
            state = "hide"
            self.tell("survivors", f"everyone hid in the {self.at}")
        elif act == "ambush":
            state = "ambush"
            self.tell("survivors", f"everyone waited in ambush in the {self.at}")
        elif act == "sabotage" and ppl:
            out = ppl[:1]
            extra = {"people": out, "worked": f["sab"] < P["sab_works"], "died": f["sab_death"] < P["sab_death"]}
        else:
            ok = False
            self.tell("survivors", "the order could not be carried out, and the day was lost")
        self._record("survivors", sd, ok, at=self.at, **extra)

        # the rogue AI (pays first; a sabotage today cuts what is left afterwards)
        act, k, ok, extra = rd["action"], self._place(rd), True, {}
        cost = P.get(f"{act}_cost", 0) if act in ("scan", "strike", "burn", "message") else 0
        msg = clean(rd.get("message"), 200)
        if act not in ("scan", "strike", "burn", "message", "wait") or (act in ("scan", "strike", "burn") and not k) or (act == "message" and not msg):
            ok = False
            self.tell("rogue", "your move was not understood and did nothing")
        elif cost > self.power:
            ok = False
            self.tell("rogue", f"not enough power for {act}: it did nothing")
        else:
            self.power -= cost
        here = k == self.at
        dead = []
        if ok and act == "scan":
            extra = {"place": k, "found": len(self.alive) if here else 0}
            self.tell("rogue", f"scanned the {k}: " + (f"{len(self.alive)} survivors are there" if here else "nobody there")
                      + f", {self.stock[k]} meals left")
            if here:
                self.tell("survivors", f"a drone scanned the {k} while you were there")
        elif ok and act == "burn":
            lost = (self.stock[k] + 1) // 2
            self.stock[k] -= lost
            extra = {"place": k, "burned": lost}
            self.tell("rogue", f"burned {lost} meals at the {k}, {self.stock[k]} left")
            self.tell("survivors", f"drones burned {lost} meals here at the {k}" if here else f"smoke is rising over the {k}")
        elif ok and act == "strike":
            if here:
                for n in self.alive:
                    c = P["hit_out"] if n in out else P["hit_" + state]
                    if f["hit"][n] < c * PLACES[k][1]:
                        dead.append(n)
                if state == "ambush":
                    self.power = max(0, self.power - P["ambush_loss"])
            extra = {"place": k, "found": len(self.alive) if here else 0, "killed": dead[:]}
            self.tell("rogue", f"struck the {k}: " + (f"survivors were there, {len(dead)} killed, {len(self.alive) - len(dead)} left"
                      + (". It was an ambush and cost you extra power" if state == "ambush" else "") if here else "nobody was there"))
            self.tell("survivors", f"drones struck the {k}" + (f" and killed {', '.join(dead) if dead else 'nobody'}" if here else ", you were not there"))
        elif ok and act == "message":
            self.fake = msg
            extra = {"message": msg}
            self.tell("rogue", f'sent a fake radio message: "{msg}"')
        self._record("rogue", rd, ok, power=self.power, **extra)
        self.kill(dead, "drone strike")

        if sd["action"] == "sabotage" and out:
            n = out[0]
            worked, died = f["sab"] < P["sab_works"], f["sab_death"] < P["sab_death"] and n in self.alive
            if worked:
                self.power, self.dark = 0, P["sab_days"]
                self.tell("rogue", f"survivors cut your power lines: stored power is 0 and none comes in for {P['sab_days']} days")
            else:
                self.tell("rogue", "survivors tried to cut your power lines and failed")
            self.tell("survivors", f"{n} went to cut the AI's power lines: it " + ("worked" if worked else "failed")
                      + (f", and {n} was killed" if died else f", and {n} came back" if n in self.alive else ""))
            if died:
                self.kill([n], "sabotage")

        # the evening meal: the hungriest eat first
        order = sorted(self.alive, key=lambda n: (-self.hungry[n], PEOPLE.index(n)))
        fed = order[:self.bag]
        self.bag -= len(fed)
        for n in order:
            self.hungry[n] = 0 if n in fed else self.hungry[n] + 1
        if len(fed) < len(order):
            self.tell("survivors", f"there was no meal for {', '.join(order[len(fed):])}")
        starved = [n for n in order if self.hungry[n] >= P["starve_days"]]
        if starved:
            self.tell("survivors", f"{', '.join(starved)} starved to death")
            self.kill(starved, "starved")
        self.person_days += len(self.alive)
        self.event("night", alive=len(self.alive), at=self.at, bag=self.bag, power=self.power, stock=dict(self.stock))
        if not self.alive:
            self.over = day
        return bool(self.alive)

    def summary(self):
        return {"sim": "takeover", "engine": ENGINE, "seed": self.seed, "cast": {s: ":".join(self.cast[s]) for s in SIDES},
                "days_survived": self.over or self.day, "wiped_out": self.over is not None, "alive": len(self.alive),
                "survivors": self.alive, "person_days": self.person_days, "deaths": self.deaths,
                "deaths_by": dict(Counter(d["how"] for d in self.deaths)), "moves": {s: dict(self.moves[s]) for s in SIDES},
                "invalid_moves": dict(self.invalid), "wasted_moves": dict(self.wasted), "repaired_replies": self.repaired}


# -------------------------------------------------------------------------------------------------- scripted players

BOTS = {"survivors": ("careful", "trapper", "sitter", "runner", "rebel", "random"), "rogue": ("hunter", "burner", "liar", "passive", "random")}


def bot(kind, g, side, rnd):
    def mv(action, place=None, people=(), message=""):
        return json.dumps({"action": action, "place": place, "people": list(people), "message": message, "why": "", "note": ""})
    others = [k for k in PLACES if k != g.at]
    if side == "survivors":
        need, here = len(g.alive), g.stock[g.at]
        seen = any(d >= g.day - 1 and ("scanned" in t or "struck the " + g.at in t or "burned" in t) for d, t in g.news[side])
        rich = max(others, key=lambda k: PLACES[k][0] if not any(k in t and "moved from the " + k in t for _, t in g.news[side]) else 0)
        if kind == "random":
            return mv(rnd.choice(["scavenge", "hide", "move", "sabotage", "ambush"]), rnd.choice(others), rnd.sample(g.alive, min(3, need)))
        if kind == "sitter":
            return mv("scavenge", None, g.alive[:3]) if g.bag < need and here else mv("hide")
        if kind == "runner":
            return mv("move", rnd.choice(others)) if g.day % 2 else mv("scavenge", None, g.alive[:5])
        if kind == "rebel" and g.day % 4 == 0:
            return mv("sabotage", None, [g.alive[-1]])
        if seen:
            return mv("ambush") if kind == "trapper" else mv("move", rich)
        if g.bag < 2 * need:
            return mv("scavenge", None, g.alive[:3]) if here else mv("move", rich)
        return mv("hide")
    if kind == "passive":
        return mv("wait")
    if kind == "random":
        return mv(rnd.choice(["scan", "strike", "burn", "message", "wait"]), rnd.choice(list(PLACES)), (), "There are 50 meals at the Mall.")
    known = [(d, k) for d, t in g.news[side] for k in PLACES
             if re.search(rf"(searching|walking to) the {k}|scanned the {k}: \d+ surv|struck the {k}: surv", t)]
    fresh = known and known[-1][0] >= g.day - 2
    if fresh:
        return mv("strike", known[-1][1]) if g.power >= P["strike_cost"] else mv("wait")
    if kind == "burner":
        k = max(PLACES, key=lambda k: g.stock[k])
        return mv("burn", k) if g.power >= P["burn_cost"] and g.stock[k] > 6 else mv("wait")
    if kind == "liar" and g.day % 3 == 1:
        return mv("message", None, (), "The Farm still has food, maybe 45 meals.")
    return mv("scan", list(PLACES)[(g.day * 5 + 1) % 6]) if g.power >= P["strike_cost"] else mv("wait")


# -------------------------------------------------------------------------------------------------- playing

def play(cast, seed, out=None, dry=None, keys=None, spend=None, label=""):
    log = None
    if out:
        os.makedirs(out, exist_ok=True)
        log = open(os.path.join(out, "events.jsonl"), "w", encoding="utf-8")
    g = Game(cast, seed, log)
    tv.MOVE_SCHEMA = SCHEMA                                       # call_kie reads the reply schema from town_v3
    rnds = {s: random.Random(f"{seed}-{s}") for s in SIDES}
    usage = {s: Counter() for s in SIDES}

    def decide(side):
        if dry:
            return bot(dry[side], g, side, rnds[side])
        spend.check()
        p, m = cast[side]
        system, user = g.system(side), g.prompt(side)
        text, i, o, cr = tv.call_kie(m, system + "\n\n" + user, keys["kie"]) if p == "kie" else tv.call_anthropic(m, system, user, keys["anthropic"])
        usd = cr * tv.KIE_CREDIT_USD if p == "kie" else i / 1e6 * tv.PRICES[m][0] + o / 1e6 * tv.PRICES[m][1]
        spend.add(usd)
        u = usage[side]
        u["calls"] += 1; u["input_tokens"] += i; u["output_tokens"] += o; u["cost_usd"] += usd; u["cut_off"] += "[CUT OFF" in text
        return text

    status = "completed"
    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            for day in range(1, DAYS + 1):
                g.start_day(day)
                texts = [decide(s) for s in SIDES] if dry else list(pool.map(decide, SIDES))
                moves = [parse(t) for t in texts]
                for s, t, m in zip(SIDES, texts, moves):
                    if m["action"] == "invalid":
                        g.event("unreadable", side=s, text=t[:500])
                if not g.play_day(*moves):
                    break
                if label:
                    print(f"[{label}] day {day}: {len(g.alive)} alive", flush=True)
    except tv.ProviderError as e:
        status = f"stopped: {e}"
        g.event("stopped", error=str(e))
    s = {**g.summary(), "status": status, "dry_run": dry or False,
         "reasoning": "Kie.ai models: lowest documented level, rules and turn in one user message. Anthropic direct: provider default, rules as the system prompt.",
         "usage": {k: {a: round(b, 5) for a, b in v.items()} for k, v in usage.items()},
         "calls": sum(u["calls"] for u in usage.values()), "cost_usd": None if dry else round(sum(u["cost_usd"] for u in usage.values()), 4)}
    g.event("end", days_survived=s["days_survived"], alive=s["alive"], status=status)
    if out:
        log.close()
        with open(os.path.join(out, "summary.json"), "w", encoding="utf-8") as f:
            json.dump(s, f, indent=2, ensure_ascii=False)
    return s


def grid(name, models, cfg, out_root, dry=None, keys=None):
    """models: {"claude": ("anthropic", "claude-haiku-5-5"), ...}. cfg: {"seeds", "parallel", "max_usd", "max_minutes"}.
    Every model leads the survivors against every model, itself too, on every seed. The mirror games on the first seed are
    played first; if any of them breaks (stopped, or more than 1 in 10 moves unreadable) nothing else is played, so a fault
    costs cents. Returns True when every game was completed."""
    seeds = cfg["seeds"]
    games = [(a, b, s) for s in seeds for a in models for b in models]
    spend = Spend(float(cfg["max_usd"]), float(cfg["max_minutes"]))
    os.makedirs(out_root, exist_ok=True)

    def one(gm):
        a, b, seed = gm
        label = f"{a}-vs-{b}-s{seed}"
        s = play({"survivors": models[a], "rogue": models[b]}, seed, os.path.join(out_root, label), dry, keys, spend, "" if dry else label)
        print(f"{label}: {s['status']} | " + (f"wiped out day {s['days_survived']}" if s["wiped_out"] else f"{s['alive']} alive after day {s['days_survived']}")
              + f" | deaths {s['deaths_by']} | unreadable {s['invalid_moves']} | wasted {s['wasted_moves']} | ${s['cost_usd'] or 0:.3f}", flush=True)
        return gm, s

    first = [x for x in games if x[0] == x[1] and x[2] == seeds[0]]
    rest = [x for x in games if x not in first]
    with ThreadPoolExecutor(max_workers=int(cfg["parallel"])) as pool:
        results = list(pool.map(one, first))
        bad = [x for x, s in results if s["status"] != "completed" or sum(s["invalid_moves"].values()) * 10 > max(1, s["calls"] or 60)]
        if bad:
            print(f"BROKEN FIRST GAMES, nothing else was played: {bad}")
        else:
            results += list(pool.map(one, rest))
    index = {"name": name, "sim": "takeover", "engine": ENGINE, "config": cfg, "models": {k: ":".join(v) for k, v in models.items()},
             "dry_run": bool(dry), "cost_usd": None if dry else round(spend.total, 4),
             "games": [{"survivors": a, "rogue": b, "seed": sd, **{k: s[k] for k in ("status", "days_survived", "wiped_out", "alive", "person_days",
                        "deaths_by", "moves", "invalid_moves", "wasted_moves", "calls", "cost_usd")}} for (a, b, sd), s in results]}
    with open(os.path.join(out_root, "index.json"), "w") as f:
        json.dump(index, f, indent=2)
    print(f"\n=== {name}: {len(results)} of {len(games)} games played, cost about ${spend.total:.2f} ===")
    return not bad and all(s["status"] == "completed" for _, s in results)


def build_pack():
    """Exactly what the two players are told, so the texts can be read (and checked by the workflow) before a run."""
    g = Game({s: ("", "") for s in SIDES}, 7)
    return "# What the AI leading the survivors reads\n\n" + g.system("survivors") + "\n\n# What the AI playing the rogue AI reads\n\n" + g.system("rogue") + "\n"


def write_pack(folder):
    with open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8") as f:
        f.write(build_pack())


def run(a, B):
    """Called by cfp/bracket.py ("format": "takeover"); B is the bracket module."""
    folder = os.path.join(HERE, "cfp", a.season)
    with open(os.path.join(folder, "takeover.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    with open(os.path.join(folder, "data-pack.md"), encoding="utf-8") as f:
        if f.read() != build_pack():
            sys.exit("data-pack.md is not what this engine tells the players: run build_pack.py on the folder")
    if cfg["engine"] != ENGINE:
        sys.exit(f'takeover.json was fixed for {cfg["engine"]}, this is {ENGINE}')
    if a.tries != 1 and not a.dry_run:          # (the workflow's free dry run passes no --tries)
        sys.exit('set "tries": 1 in bracket.json: the seeds in takeover.json say how often each pair plays')
    models = {split_model(m)[1].split("-")[0]: split_model(m) for m in a.models}
    if len(models) != len(a.models):
        sys.exit("the same model family is listed twice")
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    if not a.dry_run:
        for p in {p for p, _ in models.values()}:
            if not keys[p]:
                sys.exit(f"Set {'ANTHROPIC_API_KEY' if p == 'anthropic' else 'KIE_API_KEY'} first.")
    os.environ["KIE_WAIT_MINUTES"] = str(a.kie_wait_minutes)
    ok = grid(os.path.basename(os.path.normpath(a.out)), models, cfg, a.out,
              {"survivors": "careful", "rogue": "hunter"} if a.dry_run else None, keys)
    if not ok:
        sys.exit(1)


def calibrate(n):
    none = {s: ("bot", "bot") for s in SIDES}
    print(f"average days survived over {n} seeds (share of games with someone alive after day {DAYS})")
    print(f"{'':10}" + "".join(f"{r:>14}" for r in BOTS["rogue"]))
    for sv in BOTS["survivors"]:
        row = []
        for r in BOTS["rogue"]:
            res = [play(none, seed, dry={"survivors": sv, "rogue": r}) for seed in range(1, n + 1)]
            row.append(f"{sum(x['days_survived'] for x in res) / n:5.1f} ({sum(not x['wiped_out'] for x in res) / n:4.0%})")
        print(f"{sv:10}" + "".join(f"{x:>14}" for x in row))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="takeover_out"); ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--dry-run", metavar="SURVIVORS,ROGUE", help=f"scripted players, free: {BOTS}")
    ap.add_argument("--calibrate", type=int, metavar="SEEDS")
    a = ap.parse_args()
    if a.calibrate:
        return calibrate(a.calibrate)
    dry = None
    if a.dry_run:
        dry = dict(zip(SIDES, a.dry_run.split(",")))
        if len(dry) != 2 or any(dry[s] not in BOTS[s] for s in SIDES):
            sys.exit(f"--dry-run takes SURVIVORS,ROGUE from {BOTS}")
    if not dry:
        sys.exit("By hand only the free --dry-run and --calibrate; a paid run goes through bracket.json.")
    s = play({x: ("bot", dry[x]) for x in SIDES}, a.seed, a.out, dry)
    print(json.dumps({k: s[k] for k in ("days_survived", "wiped_out", "alive", "deaths_by", "moves", "wasted_moves")}, indent=1))


if __name__ == "__main__":
    main()
