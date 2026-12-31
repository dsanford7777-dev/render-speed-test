#!/usr/bin/env python3
"""The $100,000 house, for the AIRunsEverything channel: four AIs each design a small house for the same lot at the edge of Oklahoma City.
Fixed code measures every design. See README-house.md.

  python3 experiments/cfp/house.py experiments/cfp/house-2027            (re)writes data-pack.md, no model call
  python3 experiments/cfp/house.py experiments/cfp/house-2027 --gate     the contractor's house and scripted houses, no model call

A paid run: bracket.json with "format": "house", "season": "house-2027", "tries": 3. Daniel's OK first.
The AIs' own totals are never used: price, owner hours, energy, upkeep and every test come from this file, house_energy.py and house.json.
"""
import copy, hashlib, json, math, os, random, sys, threading
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import house_energy as E

ENGINE = "house-1.0"
TASKS = {"painting": "inside paint", "flooring": "floor finish", "trim_and_doors": "trim, inside and outside doors", "insulation": "batts, blown insulation, foam board and air sealing (never spray foam)", "drywall": "hang and finish drywall",
         "siding": "siding on one-story walls", "cabinets": "kitchen cabinets", "fixtures": "connect the bathroom fixtures", "framing_help": "a quarter of the wood framing labor, beside a hired crew",
         "natural_walls": "half of the labor on straw bale, cob or earthbag walls", "drainage": "swale, gravel drain and gutters"}
CATS = ("construction", "maintenance", "durability", "energy", "hazards", "comfort", "ease")
_o = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_a = lambda i: {"type": "array", "items": i}
_s, _n, _b = {"type": "string"}, {"type": "number"}, {"type": "boolean"}
ROOM = _o({"name": _s, "kind": _s, "floor": _n, "x": _n, "y": _n, "w": _n, "d": _n})
FIELDS = {"name": _s, "idea": _s, "length_ft": _n, "width_ft": _n, "wall_height_ft": _n, "stories": _n, "walls": _s, "extra_foam_inches": _n, "bermed_sides": _s, "siding": _s, "roof": _s, "roof_cover": _s, "roof_color": _s,
          "roof_insulation": _s, "overhang_ft": _n, "foundation": _s, "slab_edge_foam": _b, "windows_north": _n, "windows_east": _n, "windows_south": _n, "windows_west": _n, "window_type": _s, "outside_doors": _n, "air_sealing": _s,
          "fresh_air_machine": _b, "heating_cooling": _s, "wood_stove": _b, "water_heater": _s, "solar_kw": _n, "battery_kwh": _n, "floor_finish": _s, "dryer": _b, "tornado_connections": _b, "storm_shelter": _b, "termite_treatment": _b,
          "gutters": _b, "drainage": _b, "rain_tank": _b, "owner_manages": _b, "owner_tasks": _a(_s), "rooms": _a(ROOM)}
DESIGN = _o({**FIELDS, "why": _s})
SIZE_SCHEMA = _o({"square_feet": _n, "why": _s})
ATTACK = _o({"attacks": _a(_o({"house": _s, "weakness": _s, "fix": _s}))})
VOTE = _o({"accept": _a(_s), "best": _s, "why": _s})
NAMES = {"claude-haiku-5-5": "Claude", "gpt-6-1-terra": "ChatGPT", "grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini"}


def load(folder):
    return json.load(open(os.path.join(folder, "house.json"), encoding="utf-8"))


# ------------------------------------------------------------------ reading a design

def read_design(P, d):
    """(clean design, list of problems). Nothing is filled in for the AI."""
    if not isinstance(d, dict): return None, ["no JSON object was found in the answer"]
    x, bad = {}, []
    for k, t in FIELDS.items():
        v = d.get(k)
        if k not in d: bad.append(f'"{k}" is missing'); continue
        if t is _n:
            try: v = float(v)
            except (TypeError, ValueError): bad.append(f'"{k}" must be a number'); continue
            if not math.isfinite(v) or v < 0: bad.append(f'"{k}" must be zero or more'); continue
        elif t is _b:
            if not isinstance(v, bool): bad.append(f'"{k}" must be true or false'); continue
        elif t is _s: v = str(v).strip()
        x[k] = v
    if bad: return None, bad
    pick = lambda k, table: x[k] in table or bad.append(f'"{k}" is "{x[k]}", which is not on the list')
    ok = [pick(k, P[t]) for k, t in (("walls", "walls"), ("siding", "siding"), ("roof", "roof"), ("roof_cover", "cover"), ("roof_insulation", "roof_insulation"), ("foundation", "foundation"), ("window_type", "windows"),
                                     ("heating_cooling", "hvac"), ("water_heater", "water_heater"), ("floor_finish", "floor_finish"))]
    if x["roof_color"] not in ("light", "dark"): bad.append('"roof_color" must be light or dark')
    if x["air_sealing"] not in ("standard", "tight", "very_tight"): bad.append('"air_sealing" must be standard, tight or very_tight')
    x["bermed_sides"] = "".join(c for c in "NESW" if c in x["bermed_sides"].upper()) if x["bermed_sides"].lower() not in ("none", "") else ""
    x["owner_tasks"] = sorted({str(t).strip() for t in x["owner_tasks"]}) if isinstance(x["owner_tasks"], list) else bad.append('"owner_tasks" must be a list')
    for t in x["owner_tasks"] or []:
        if t not in TASKS: bad.append(f'owner task "{t}" is not on the list')
    if bad: return None, bad
    w, L, B, S = P["walls"][x["walls"]], x["length_ft"], x["width_ft"], x["stories"]
    lim = [(8 <= B <= 40 and 12 <= L <= 80, "width must be 8 to 40 ft and length 12 to 80 ft"), (L >= B, "length must be at least the width"), (8 <= x["wall_height_ft"] <= 12, "wall_height_ft is per story, 8 to 12"), (S in (1, 2), "stories must be 1 or 2"),
           (x["overhang_ft"] <= 4, "overhang_ft can be at most 4"), (x["extra_foam_inches"] <= 4, "extra_foam_inches can be at most 4"), (x["solar_kw"] <= 12 and x["battery_kwh"] <= 40, "solar is limited to 12 kW and the battery to 40 kWh"),
           (1 <= x["outside_doors"] <= 4, "outside_doors must be 1 to 4")]
    bad += [m for good, m in lim if not good]
    if w.get("round") and (abs(L - B) > .01 or S != 1): bad.append("a dome is round: length and width must be the same (its diameter), one story")
    if w.get("only_width") and (B % 8 or L not in (20, 40)): bad.append("containers are 8 ft wide and 20 or 40 ft long: length_ft must be 20 or 40 and width_ft a multiple of 8")
    if bool(w.get("own_roof")) != (x["roof"] == "with_shell") or bool(w.get("own_roof")) != (x["roof_cover"] == "with_shell"): bad.append('roof and roof_cover must be "with_shell" for container, dome_kit and modular, and only for those')
    if (x["roof_insulation"] == "included") != (bool(w.get("own_roof")) or x["roof"] == "sip_roof"): bad.append('roof_insulation must be "included" for with_shell roofs and sip_roof, and only for those')
    if w["needs_siding"] and x["siding"] == "none": bad.append("these walls need siding")
    if not w["needs_siding"] and x["siding"] != "none": bad.append('these walls need no siding: use "none"')
    if x["bermed_sides"] and not (w.get("heavy") or x["walls"] == "earthbag"): bad.append("only concrete, block, printed, rammed earth and earthbag walls can have earth against them")
    if S == 2 and x["walls"] in ("cob", "earthbag", "dome_kit", "container"): bad.append("these walls are limited to one story here")
    if x["floor_finish"] == "polished_concrete" and P["foundation"][x["foundation"]]["kind"] != "slab": bad.append("polished_concrete needs a slab")
    if x["walls"] == "post_frame" and P["foundation"][x["foundation"]]["kind"] != "slab": bad.append("post_frame needs a slab foundation")
    if "natural_walls" in x["owner_tasks"] and x["walls"] not in ("straw_bale", "cob", "earthbag"): bad.append("natural_walls work exists only with straw_bale, cob or earthbag walls")
    if "siding" in x["owner_tasks"] and S == 2: bad.append("the owner may only side one-story walls")
    a = sqft(P, x)
    if a < P["min_sqft"]: bad.append(f"the house is {a:.0f} sq ft; at least {P['min_sqft']} is required")
    for side, ln in (("north", L), ("south", L), ("east", B), ("west", B)):
        n = x["windows_" + side] = int(round(x["windows_" + side]))
        if n * 3.5 > ln * S * .9: bad.append(f"{n} windows do not fit on the {side} wall")
        if n and side[0].upper() in x["bermed_sides"]: bad.append(f"the {side} wall has earth against it and cannot have windows")
    bad += read_rooms(P, x)
    return (x, []) if not bad else (None, bad)


def read_rooms(P, x):
    bad, rooms = [], []
    if not isinstance(x["rooms"], list): return ['"rooms" must be a list']
    for r in x["rooms"][:20]:
        try: q = {"name": str(r["name"])[:30], "kind": str(r["kind"]).strip().lower(), **{k: float(r[k]) for k in ("floor", "x", "y", "w", "d")}}
        except (KeyError, TypeError, ValueError): return ["every room needs name, kind, floor, x, y, w and d"]
        if q["kind"] not in ("living", "kitchen", "bedroom", "bath", "hall", "storage", "laundry", "stairs", "office"): bad.append(f'room kind "{q["kind"]}" is not on the list')
        if q["w"] <= 0 or q["d"] <= 0 or q["x"] < -.01 or q["y"] < -.01 or q["x"] + q["w"] > x["length_ft"] + .01 or q["y"] + q["d"] > x["width_ft"] + .01: bad.append(f'room "{q["name"]}" is outside the {x["length_ft"]:g} by {x["width_ft"]:g} ft floor')
        if q["floor"] not in range(1, int(x["stories"]) + 1): bad.append(f'room "{q["name"]}" is on a floor that does not exist')
        rooms.append(q)
    for i, a in enumerate(rooms):
        for b in rooms[i + 1:]:
            ow, od = min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]), min(a["y"] + a["d"], b["y"] + b["d"]) - max(a["y"], b["y"])
            if a["floor"] == b["floor"] and ow > .3 and od > .3: bad.append(f'rooms "{a["name"]}" and "{b["name"]}" overlap')
    plan = x["length_ft"] * x["width_ft"]
    for f in range(1, int(x["stories"]) + 1):
        share = sum(r["w"] * r["d"] for r in rooms if r["floor"] == f) / plan
        if share < .9: bad.append(f"the rooms on floor {f} fill only {100 * share:.0f} percent of the floor; at least 90 is required")
    kinds = {r["kind"] for r in rooms}
    for k, small in (("bath", 30), ("kitchen", 30)):
        if not any(r["kind"] == k and r["w"] * r["d"] >= small for r in rooms): bad.append(f"a {k} of at least {small} sq ft is required")
    if not kinds & {"bedroom", "living"}: bad.append("a bedroom or a living room to sleep in is required")
    if x["stories"] == 2 and sum(r["kind"] == "stairs" and r["w"] * r["d"] >= 30 for r in rooms) < 2: bad.append("a two-story house needs stairs of at least 30 sq ft on both floors")
    x["rooms"] = rooms
    return bad


def sqft(P, x):
    return (math.pi / 4 * x["length_ft"] ** 2 if P["walls"][x["walls"]].get("round") else x["length_ft"] * x["width_ft"]) * x["stories"]


# ------------------------------------------------------------------ measuring: sizes, price, owner hours, upkeep

def sizes(P, x):
    L, B, S, w = x["length_ft"], x["width_ft"], x["stories"], P["walls"][x["walls"]]
    foot = sqft(P, x) / S
    if w.get("round"):
        edge = math.pi * L; shell = 2 * foot                                   # a half sphere has twice the area of its floor
        wall, roof = shell, 0
    else:
        edge, wall = 2 * (L + B), 2 * (L + B) * (x["wall_height_ft"] * S + (S - 1))
        o = 1 + x["overhang_ft"]
        roof = foot if w.get("own_roof") else (L + 2 * o) * (B + 2 * o) * 1.083      # 5-in-12 slope
    n = sum(x["windows_" + s] for s in ("north", "east", "south", "west"))
    glass = n * P["rules"]["window_sqft"]
    net = max(0, wall - glass - 20 * x["outside_doors"])
    if x["walls"] == "container": net += roof                                  # the box's own roof is bought with the walls
    inner = 0.0                                                                # length of inside walls: room edges not on the outside, shared once
    for r in x["rooms"]:
        for a, b in ((r["w"], r["y"] > .3), (r["w"], r["y"] + r["d"] < B - .3), (r["d"], r["x"] > .3), (r["d"], r["x"] + r["w"] < L - .3)): inner += a / 2 * b
    open_ = sum(min(r["w"], r["d"]) for r in x["rooms"] if r["kind"] in ("kitchen", "hall"))      # kitchens and halls are open on one side
    inner = max(8, inner - open_)
    doors = sum(r["kind"] in ("bedroom", "bath", "laundry", "office", "storage") for r in x["rooms"])
    return {"sqft": foot * S, "foot": foot, "edge": edge, "wall": net, "gross_wall": wall, "roof": roof, "windows": n, "glass": glass, "inside": inner * x["wall_height_ft"], "inside_ft": inner, "doors": doors, "eave": 2 * L if not w.get("round") else edge}


def price(P, x, scale=None):
    """Every line of the bill. A line: name, group, quantity, unit, material $, labor $, the owner task that may cover it, years it lasts."""
    z, R, X, w = sizes(P, x), P["rules"], P["extra"], P["walls"][x["walls"]]
    out = []

    def add(name, group, q, it, task=None, share=1.0, shell=False, swap=True):
        if q <= 0 or it["mat"] + it["lab"] == 0: return
        out.append({"name": name, "group": group, "qty": round(q, 1), "unit": it.get("unit", "sq ft"), "mat": q * it["mat"], "lab": q * it["lab"], "task": task, "share": share, "life": it["life"], "shell": shell, "swap": swap})
    e = lambda k: X[k]
    mod, S = x["walls"] == "modular", x["stories"]
    fnd = P["foundation"][x["foundation"]]
    add(fnd["text"], "foundation", z["foot"], fnd, shell=True)
    if x["slab_edge_foam"] and fnd["kind"] == "slab": add(e("slab_edge")["text"], "foundation", z["edge"], e("slab_edge"), "insulation")
    if mod: add(w["text"], "shell", z["sqft"], {"mat": w["per_floor"][0], "lab": w["per_floor"][1], "life": 100, "unit": "sq ft floor"}, shell=True)
    else:
        nat = x["walls"] in ("straw_bale", "cob", "earthbag")
        add(w["text"], "shell", z["wall"], {**w, "unit": "sq ft wall"}, "natural_walls" if nat else "framing_help" if x["walls"].startswith("stud") else None, .5 if nat else .25, shell=True)
        if S == 2: add("second floor framing and stairs", "shell", z["foot"], {"mat": 6.5, "lab": 5.5, "life": 100, "unit": "sq ft floor"}, "framing_help", .25, shell=True)
        rf, cv, ri = P["roof"][x["roof"]], P["cover"][x["roof_cover"]], P["roof_insulation"][x["roof_insulation"]]
        add(rf["text"], "roof", z["roof"], rf, shell=True)
        add(cv["text"], "roof", z["roof"], cv, shell=True)
        add(ri["text"], "roof", z["foot"], ri, None if ri.get("pro") else "insulation")
        sd = P["siding"][x["siding"]]
        add(sd["text"], "shell", z["wall"], sd, "siding", shell=True)
        wn = P["windows"][x["window_type"]]
        add(wn["text"], "windows and doors", z["windows"], wn)
        add(e("outside_door")["text"], "windows and doors", x["outside_doors"], e("outside_door"), "trim_and_doors")
        add(e("inside_door")["text"], "windows and doors", z["doors"], e("inside_door"), "trim_and_doors")
        add(e("inside_walls")["text"], "inside", z["inside"], e("inside_walls"), "framing_help", .25)
        plaster = not w["needs_inside"]
        board = 2 * z["inside"] + z["foot"] * S + (0 if plaster else (z["gross_wall"] - z["glass"]))
        if x["walls"] == "dome_kit": board = 2 * z["inside"] + z["gross_wall"] - z["glass"]
        add(e("drywall")["text"], "inside", board, e("drywall"), "drywall")
        add(e("paint")["text"], "inside", board, e("paint"), "painting")
        add(e("trim")["text"], "inside", z["sqft"], e("trim"), "trim_and_doors")
        fl = P["floor_finish"][x["floor_finish"]]
        add(fl["text"], "inside", z["sqft"], fl, "flooring")
        add(e("electric")["text"], "electric", z["sqft"], e("electric"))
        add(e("pipes")["text"], "plumbing", z["sqft"], e("pipes")); add(e("bath_rough")["text"], "plumbing", 1, e("bath_rough"))
        add(e("bath_set")["text"], "plumbing", 1, e("bath_set"), "fixtures"); add(e("cabinets")["text"], "inside", 1, e("cabinets"), "cabinets")
        if x["air_sealing"] != "standard": add(e(x["air_sealing"])["text"], "shell", z["sqft"], e(x["air_sealing"]), "insulation")
        add(e("tornado_connections")["text"], "shell", z["sqft"] if x["tornado_connections"] else 0, e("tornado_connections"))
        if x["overhang_ft"]: add(e("overhang")["text"], "roof", z["eave"] * x["overhang_ft"] if not w.get("own_roof") else 0, e("overhang"))
    if mod:
        add(e("tornado_connections")["text"], "shell", z["sqft"] if x["tornado_connections"] else 0, e("tornado_connections"))
        if x["air_sealing"] != "standard": add(e(x["air_sealing"])["text"], "shell", z["sqft"], e(x["air_sealing"]))
    if x["extra_foam_inches"]: add(e("extra_foam")["text"], "shell", z["wall"] * x["extra_foam_inches"], e("extra_foam"), "insulation")
    if x["bermed_sides"]:
        add(e("berm")["text"], "shell", sum({"N": x["length_ft"], "S": x["length_ft"], "E": x["width_ft"], "W": x["width_ft"]}[s] for s in x["bermed_sides"]) * x["wall_height_ft"], e("berm"))
    add(e("panel")["text"], "electric", 1, e("panel"))
    hv, wt = P["hvac"][x["heating_cooling"]], P["water_heater"][x["water_heater"]]
    add(hv["text"], "heating and cooling", 1, hv); add(wt["text"], "plumbing", 1, wt)
    if x["fresh_air_machine"]: add(e("erv")["text"], "heating and cooling", 1, e("erv"))
    if x["wood_stove"]: add(e("wood_stove")["text"], "heating and cooling", 1, e("wood_stove"))
    add(e("solar")["text"], "solar", x["solar_kw"] * 1000, e("solar")); add(e("battery")["text"], "solar", x["battery_kwh"], e("battery"))
    add(e("appliances")["text"], "appliances", 1, e("appliances"))
    if x["dryer"]: add(e("dryer")["text"], "appliances", 1, e("dryer"))
    if x["storm_shelter"]: add(e("storm_shelter")["text"], "safety", 1, e("storm_shelter"))
    if x["termite_treatment"]: add(e("termite_treatment")["text"], "safety", z["edge"], e("termite_treatment"))
    if x["gutters"]: add(e("gutters")["text"], "water", z["eave"], e("gutters"), "drainage")
    if x["drainage"]: add(e("drainage")["text"], "water", z["edge"], e("drainage"), "drainage")
    if x["rain_tank"]: add(e("rain_tank")["text"], "water", 1, e("rain_tank"))
    for k, (t, usd, _) in P["fixed"].items(): out.append({"name": t, "group": "lot and permits", "qty": 1, "unit": "each", "mat": usd, "lab": 0, "task": None, "share": 1, "life": 100, "shell": False, "swap": False})
    if scale:
        for l in out:
            f = scale(l); l["mat"] *= f; l["lab"] *= f
    hours = 0.0
    for l in out:
        mine = l["lab"] * l["share"] if l["task"] in x["owner_tasks"] else 0
        l["owner_hours"] = mine / R["trade_rate"] * R["owner_slower"]
        l["full"] = l["mat"] + l["lab"]; l["cash"] = l["full"] - mine
        hours += l["owner_hours"]
    sub, full = sum(l["cash"] for l in out), sum(l["full"] for l in out)
    fee = 0 if x["owner_manages"] else R["builder_fee"] * sub
    if x["owner_manages"]: hours += R["manage_hours"]
    cont = R["contingency"] * (sub + fee)
    cash = sub + fee + cont
    pro_hours = sum(l["lab"] for l in out) / R["trade_rate"] - (hours - (R["manage_hours"] if x["owner_manages"] else 0)) / R["owner_slower"]
    return {"lines": out, "cash": round(cash), "builder_fee": round(fee), "contingency": round(cont), "owner_hours": round(hours), "owner_value": round(hours * R["owner_wage"]), "score_cost": round(cash + hours * R["owner_wage"]),
            "weeks": round(4 + pro_hours / 80 + hours / 20 + (4 if x["walls"] == "modular" else 0)), "contractor_price": round(full * (1 + R["builder_fee"]) * (1 + R["contingency"])), "sizes": {k: round(v, 1) for k, v in z.items()}}


def inside_a_factory_house(x):
    """The parts of a factory-built house, so that they wear out like the same parts of any other house."""
    return {**x, "walls": "stud_2x6", "siding": "vinyl", "roof": "truss", "roof_cover": "shingles", "roof_insulation": "r38"}


def upkeep(P, x, bill, years):
    """What wears out: replacements at today's price (hired out, 15% extra to remove the old), repainting, septic pumping. Constant prices."""
    R, z, rows = P["rules"], bill["sizes"], []
    bill = bill if x["walls"] != "modular" else price(P, inside_a_factory_house(x))
    for l in bill["lines"]:
        if not l["swap"] or l["life"] >= years: continue
        n = math.ceil(years / l["life"]) - 1
        if n > 0: rows.append({"name": l["name"], "every": l["life"], "times": n, "usd": round(n * l["full"] * R["replace_extra"])})
    coat = P["walls"][x["walls"]].get("coat", 0) or P["siding"][x["siding"]].get("coat", 0)
    if coat: rows.append({"name": "new coat of paint or plaster outside", "every": 10, "times": math.ceil(years / 10) - 1, "usd": round((math.ceil(years / 10) - 1) * coat * z["wall"])})
    rows.append({"name": "pumping the septic tank", "every": 4, "times": years // 4, "usd": round(years * R["septic_pump"])})
    return {"usd": sum(r["usd"] for r in rows), "rows": sorted(rows, key=lambda r: -r["usd"])}


# ------------------------------------------------------------------ measuring: energy and the stress tests

def thermal(P, x):
    z, w = sizes(P, x), P["walls"][x["walls"]]
    fnd, wn, hv = P["foundation"][x["foundation"]], P["windows"][x["window_type"]], P["hvac"][x["heating_cooling"]]
    L, B = x["length_ft"], x["width_ft"]
    if w.get("round"): L = B = math.sqrt(z["foot"])
    height = x["wall_height_ft"] * x["stories"]
    if w.get("round"): height = max(8, (z["gross_wall"] - z["foot"]) / (4 * L))
    vol = z["sqft"] * x["wall_height_ft"]
    leak = {"standard": 5, "tight": 3, "very_tight": 1.5}[x["air_sealing"]] / 20
    need = (.03 * z["sqft"] + 7.5 * (P["rules"]["people"])) * 60 / vol                 # fresh air for two people (ASHRAE 62.2 formula)
    ach = leak + .3 * max(0, need - leak) if x["fresh_air_machine"] else max(leak, need)
    roof_r = {"modular": 36, "container": 16, "dome_kit": w["r"]}.get(x["walls"]) or P["roof"][x["roof"]].get("r") or P["roof_insulation"][x["roof_insulation"]]["r"]
    ab = P["cover"][x["roof_cover"]].get("abs", .7)
    return {"length": L, "width": B, "height": height, "wall_r": w["r"] + 5 * x["extra_foam_inches"], "roof_r": roof_r, "floor": fnd["kind"], "floor_r": 21, "edge_r": 10 if x["slab_edge_foam"] else 0, "wall_mass": w["mass"],
            "slab_mass": 200 if fnd["kind"] == "slab" else 20, "glass": {s[0].upper(): x["windows_" + s] * P["rules"]["window_sqft"] for s in ("north", "east", "south", "west")}, "u": wn["uv"], "shgc": wn["shgc"],
            "overhang": x["overhang_ft"], "ach": ach / 1.7, "heat_w": hv["w"], "cool_w": hv["w"], "gains_w": sum(v for k, v in P["use_kwh"].items() if k != "dryer") / 8.76, "roof_abs": ab - (.25 if x["roof_color"] == "light" else 0),
            "wall_abs": .6, "berm": x["bermed_sides"]}


OFF = lambda: {"HAv": [0] * 8760, "CAv": [0] * 8760}
_cache, _clock = {}, threading.Lock()


def energy(P, x):
    """All simulator runs for one house. Cached by what the simulator sees."""
    T = thermal(P, x)
    key = json.dumps([T, x["solar_kw"], x["battery_kwh"], x["wood_stove"], x["water_heater"], x["dryer"], x["heating_cooling"]], sort_keys=True)
    with _clock:
        if key in _cache: return _cache[key]
    kind = P["hvac"][x["heating_cooling"]]["kind"]
    use = sum(v for k, v in P["use_kwh"].items() if k != "dryer" or x["dryer"]) + P["water_heater"][x["water_heater"]]["kwh"]
    day = [.6] * 6 + [1.2] * 3 + [.8] * 8 + [1.6] * 5 + [.9] * 2
    base = [use / 365 * day[h % 24] / sum(day) for h in range(24)]

    def meter(rows, wx, sun):                                                  # hour by hour: what the grid sells after the panels and the battery
        W, buy, used, soc, i0 = E.weather(wx), 0.0, 0.0, 0.0, None
        idx = {(w["m"], w["d"], w["h"]): i for i, w in enumerate(W)}
        hv = 0.0
        for r in rows:
            i = idx[r["m"], r["d"], r["h"]]
            k = r["heat"] / E.cop(W[i]["f"], True, kind) + r["cool"] / E.cop(W[i]["f"], False, kind)
            hv += k
            load = base[r["h"]] + k
            used += load
            net = load - sun[i]
            if net < 0: soc = min(x["battery_kwh"], soc - net * .95)
            else:
                g = min(soc, net); soc -= g; buy += net - g
        return {"used": used, "bought": buy, "hvac": hv}

    sun, sunx = E.solar_kwh("normal", x["solar_kw"]), E.solar_kwh("stress", x["solar_kw"])
    yr = E.simulate(T)
    m = meter(yr, "normal", sun)
    free = E.simulate(T, avail=OFF())
    out = {"kwh_used": round(m["used"]), "kwh_bought": round(m["bought"]), "kwh_heating_cooling": round(m["hvac"]), "kwh_solar": round(sum(sun)), "comfort_hours": round(100 * sum(66 <= r["f"] <= 79.5 for r in yr) / 8760, 1),
           "alone_hours": round(100 * sum(65 <= r["f"] <= 82 for r in free) / 8760, 1)}
    derate = lambda f, t: {**T, "cool_w": T["cool_w"] * f, "heat_w": T["heat_w"] * t}
    basic = kind != "minisplit"
    hot = E.simulate(derate(.9, 1), "stress", (((7, 1), (7, 30)),))
    mh = meter(hot, "stress", sunx)
    cold = E.simulate(derate(1, 1 if basic else .65), "stress", (((1, 8), (1, 16)),))
    cold_week = [r for r in cold if r["d"] >= 10]
    mc = meter(cold_week, "stress", sunx)
    e = P["rules"]["electric"]
    out["heat_month"] = {"max_f": round(max(r["f"] for r in hot), 1), "hours_over_80": sum(r["f"] > 80 for r in hot), "usd": round(mh["bought"] * e)}
    out["cold_week"] = {"min_f": round(min(r["f"] for r in cold_week), 1), "hours_under_65": sum(r["f"] < 65 for r in cold_week), "usd": round(mc["bought"] * e)}

    def outage(first, last, start, heating):
        """Seven days without the grid. Panels and battery (if any) run the refrigerator and lights first, then heating or cooling."""
        av, W = OFF(), E.weather("stress")
        idx = [i for i, w in enumerate(W) if w["m"] == first[0] and first[1] <= w["d"] < start[1]]
        for i in idx: av["HAv"][i] = av["CAv"][i] = 1                         # power is on until the outage starts
        hrs = [i for i, w in enumerate(W) if w["m"] == start[0] and start[1] <= w["d"] <= last[1]]
        H = derate(.9, 1 if basic else .65)
        ran = 0
        if x["battery_kwh"] > 0:
            full = {k: list(v) for k, v in av.items()}
            for i in hrs: full["HAv"][i] = full["CAv"][i] = 1
            want = {(r["m"], r["d"], r["h"]): r for r in E.simulate(H, "stress", ((first, last),), full)}
            soc = x["battery_kwh"]
            for i in hrs:
                r = want[W[i]["m"], W[i]["d"], W[i]["h"]]
                k = r["heat"] / E.cop(W[i]["f"], True, kind) + r["cool"] / E.cop(W[i]["f"], False, kind)
                soc = min(x["battery_kwh"], soc + sunx[i]) - .15
                if soc >= max(k, .05): soc -= k; av["HAv"][i] = av["CAv"][i] = 1; ran += 1
                soc = max(0, soc)
        if heating and x["wood_stove"]:
            for i in hrs: av["HAv"][i] = 1
            H = {**H, "heat_w": max(H["heat_w"], 8000)}
        rows = [r for r in E.simulate(H, "stress", ((first, last),), av) if r["d"] >= start[1]]
        if heating: return {"min_f": round(min(r["f"] for r in rows), 1), "unsafe_hours": sum(r["f"] < 50 for r in rows), "hours_with_power": ran}
        hi = [E.heat_index(r["air"], r["rh"]) for r in rows]
        return {"max_f": round(max(r["f"] for r in rows), 1), "max_heat_index": round(max(hi)), "unsafe_hours": sum(h >= 90 for h in hi), "hours_with_power": ran}
    out["outage_heat"] = outage((7, 10), (7, 30), (7, 24), False)
    out["outage_cold"] = outage((1, 3), (1, 16), (1, 10), True)
    with _clock: _cache[key] = out
    return out


def points_rain(P, x):
    earth = x["walls"] in ("straw_bale", "cob", "earthbag", "rammed_earth")
    p = 2 + 3 * x["gutters"] + 3 * x["drainage"] + 3 * bool(P["foundation"][x["foundation"]].get("raised")) + (4 if P["walls"][x["walls"]].get("own_roof") and x["walls"] != "container" else min(4, 2 * x["overhang_ft"]))
    if x["walls"] == "container": p -= 2                                       # flat steel roof
    if earth and x["overhang_ft"] < 2: p -= 6
    if x["bermed_sides"] and not x["drainage"]: p -= 5
    return max(0, min(15, p))


def points_termite(P, x):
    w = P["walls"][x["walls"]]
    wood = (w["termite"] == "wood") + bool(P["roof"][x["roof"]].get("wood")) * .3 + bool(P["foundation"][x["foundation"]].get("wood")) * .7
    return 10 if wood == 0 else round(max(0, 10 - 5 * wood) if not x["termite_treatment"] else 10 - 1.5 * wood, 1)


def wind(P, x):
    return 115 if not x["tornado_connections"] else 150 if P["walls"][x["walls"]].get("heavy") and x["walls"] != "rammed_earth" else 135


def measure(P, x, ref=None):
    """The full report card of one design. ref: the contractor's house, which sits at 50 points where a category compares with it."""
    b, z = price(P, x), sizes(P, x)
    en, u50, u30 = energy(P, x), upkeep(P, x, price(P, x), 50), upkeep(P, x, price(P, x), 30)
    e, a = P["rules"]["electric"], z["sqft"]
    bill = en["kwh_bought"] * e
    rain, term = points_rain(P, x), points_termite(P, x)
    parts = b["lines"] if x["walls"] != "modular" else price(P, inside_a_factory_house(x))["lines"]
    shell = [l for l in parts if l["shell"]]
    life = sum(l["full"] * min(1, l["life"] / 75) for l in shell) / sum(l["full"] for l in shell)
    left30 = sum(l["full"] for l in parts if l["life"] > 30 and l["swap"]) / sum(l["full"] for l in parts if l["swap"])
    r = {"sqft": round(a), "price": {k: v for k, v in b.items() if k != "lines"}, "cash": b["cash"], "owner_hours": b["owner_hours"], "contractor_price": b["contractor_price"], "energy": en, "bill_year": round(bill), "bill_up_50": round(bill * P["rules"]["electric_up"]),
         "upkeep_50": u50, "upkeep_30": u30["usd"], "upkeep_year": round(u50["usd"] / 50), "left_after_30": round(100 * left30), "wind_mph": wind(P, x), "rain_points": rain, "termite_points": term,
         "own": {str(y): round(b["cash"] + bill * y + upkeep(P, x, b, y)["usd"]) for y in (10, 30, 50)}, "over_budget": b["cash"] > P["budget"]}
    lin = lambda v, good, bad: max(0.0, min(1.0, (bad - v) / (bad - good)))
    ox, oc = en["outage_heat"], en["outage_cold"]
    r["hazard_parts"] = {"a month at 105": round(15 * lin(en["heat_month"]["max_f"], 80, 90), 1), "a week below zero": round(15 * lin(en["cold_week"]["min_f"], 65, 50) - (4 if P["foundation"][x["foundation"]].get("pipes_exposed") else 0), 1),
                         "a week without power in the heat": round(15 * (1 - ox["unsafe_hours"] / 168), 1), "a week without power in the cold": round(15 * (1 - oc["unsafe_hours"] / 168), 1),
                         "wind": {115: 4, 135: 9, 150: 11}[r["wind_mph"]] + 4 * x["storm_shelter"], "rain": rain, "termites": term}
    if ref is None: return r
    vs = lambda mine, his: max(0.0, min(100.0, 100 - 50 * mine / his))
    half = lambda f: (vs(f(r), f(ref)) + vs(f(r) / a, f(ref) / ref["sqft"])) / 2      # half on the whole house, half per square foot
    fnd = sum(v for v in r["hazard_parts"].values())
    bed = any(q["kind"] == "bedroom" for q in x["rooms"])
    fresh = 10 if x["fresh_air_machine"] else 5
    crew = P["walls"][x["walls"]]["crew"]
    s = {"construction": half(lambda q: q["price"]["score_cost"]), "maintenance": half(lambda q: q["upkeep_year"]), "durability": 70 * life + 15 * term / 10 + 15 * rain / 15, "energy": half(lambda q: max(1, q["energy"]["kwh_bought"])), "hazards": max(0, fnd),
         "comfort": 25 * en["alone_hours"] / 100 + 20 * en["comfort_hours"] / 100 + 25 * min(1, .2 + .8 * (a - 400) / 600) + 10 * min(1, z["glass"] / a / .08) + 10 * bed + fresh,
         "ease": 30 * max(0, 1 - b["weeks"] / (2 * ref["price"]["weeks"])) + 30 * (1 - min(1, b["owner_hours"] / P["rules"]["owner_max"])) + crew}
    r["scores"] = {k: round(max(0, min(100, v)), 1) for k, v in s.items()}
    r["total"] = round(sum(P["weights"][k] * v for k, v in s.items()) / 100, 1)
    return r


# ------------------------------------------------------------------ the contractor's house

def rooms_for(L, B):
    """A plain one-bedroom plan: bedroom and bath at one end, kitchen and living room at the other."""
    b = round(L * .4)
    return [{"name": "Bedroom", "kind": "bedroom", "floor": 1, "x": 0, "y": 0, "w": b, "d": B - 7}, {"name": "Bath", "kind": "bath", "floor": 1, "x": 0, "y": B - 7, "w": b, "d": 7},
            {"name": "Kitchen", "kind": "kitchen", "floor": 1, "x": b, "y": B - 9, "w": L - b, "d": 9}, {"name": "Living", "kind": "living", "floor": 1, "x": b, "y": 0, "w": L - b, "d": B - 9}]


def base_design(L, B, **k):
    d = {"name": "Contractor's house", "idea": "The normal way", "length_ft": L, "width_ft": B, "wall_height_ft": 8, "stories": 1, "walls": "stud_2x4", "extra_foam_inches": 0, "bermed_sides": "", "siding": "vinyl", "roof": "truss", "roof_cover": "shingles", "roof_color": "dark",
         "roof_insulation": "r38", "overhang_ft": 0, "foundation": "slab", "slab_edge_foam": False, "windows_north": 1, "windows_east": 1, "windows_south": 2, "windows_west": 1, "window_type": "double", "outside_doors": 2, "air_sealing": "standard", "fresh_air_machine": False,
         "heating_cooling": "minisplit_18k", "wood_stove": False, "water_heater": "electric_40", "solar_kw": 0, "battery_kwh": 0, "floor_finish": "vinyl_plank", "dryer": True, "tornado_connections": False, "storm_shelter": False, "termite_treatment": True, "gutters": False,
         "drainage": False, "rain_tank": False, "owner_manages": False, "owner_tasks": [], "rooms": rooms_for(L, B)}
    return {**d, **k}


def contractor(P, area):
    B = max(16, round(math.sqrt(area / 1.5)))
    return base_design(area / B, B)


def control(P):
    """The largest normal house the budget buys, or the smallest allowed one at its real price."""
    best = max((a for a in range(200, 1501, 5) if price(P, contractor(P, a))["cash"] <= P["budget"]), default=0)
    x = contractor(P, max(best, P["min_sqft"]))
    x, bad = read_design(P, x)
    if bad: raise SystemExit(f"the contractor's house is not a legal design: {bad}")
    return best, x, measure(P, x)


def scripted(P):
    """Test houses for the free checks, never results."""
    n = lambda **k: base_design(24, 20, **k)
    nice = dict(owner_manages=True, owner_tasks=["painting", "flooring", "trim_and_doors", "insulation"])
    return {"normal house, owner paints and manages": n(**nice),
            "tight wood house": n(walls="stud_2x6", extra_foam_inches=1, siding="steel", roof_cover="steel_panel", roof_color="light", roof_insulation="r60", air_sealing="tight", overhang_ft=2, tornado_connections=True, gutters=True, slab_edge_foam=True, water_heater="heat_pump_50", heating_cooling="minisplit_12k", **nice),
            "concrete form house": n(walls="icf", siding="stucco", roof_cover="steel_panel", roof_color="light", roof_insulation="r49", floor_finish="polished_concrete", tornado_connections=True, overhang_ft=1, heating_cooling="minisplit_12k", **nice),
            "straw bale by hand": n(walls="straw_bale", siding="none", overhang_ft=3, roof_cover="steel_panel", foundation="stem_slab", heating_cooling="minisplit_12k", owner_manages=True, owner_tasks=["natural_walls", "painting"]),
            "earthbag by hand": n(walls="earthbag", siding="none", overhang_ft=2, roof_cover="steel_panel", floor_finish="polished_concrete", owner_manages=True, owner_tasks=["natural_walls", "painting"]),
            "two containers": base_design(40, 16, walls="container", siding="none", roof="with_shell", roof_cover="with_shell", roof_insulation="included", foundation="piers", **nice),
            "factory house": n(walls="modular", siding="none", roof="with_shell", roof_cover="with_shell", roof_insulation="included", foundation="crawl", owner_manages=True),
            "barn house, big": base_design(32, 20, walls="post_frame", siding="none", roof_cover="steel_panel", roof_color="light", floor_finish="polished_concrete", heating_cooling="minisplit_18k", owner_manages=True, owner_tasks=["painting", "drywall", "insulation", "trim_and_doors", "cabinets"]),
            "solar first": n(walls="stud_2x6", solar_kw=4, battery_kwh=0, water_heater="heat_pump_50", heating_cooling="minisplit_12k", **nice),
            "bare minimum": base_design(20, 20, gutters=False, termite_treatment=False, heating_cooling="window_units", dryer=False, **nice)}


if __name__ == "__main__":
    P = load(sys.argv[1])
    best, cx, cr = control(P)
    print("contractor: biggest for budget", best, "|", cr["sqft"], "sq ft", cr["cash"], round(cr["cash"] / cr["sqft"]), "per sq ft", json.dumps(cr["energy"]))
    big = contractor(P, 1800); print("1,800 sq ft contractor", price(P, big)["cash"] / 1800)
    print(cr["upkeep_50"], cr["hazard_parts"], cr["own"])
    S = scripted(P)
    def go(kv):
        x, bad = read_design(P, copy.deepcopy(kv[1]))
        return kv[0], x, bad, (measure(P, x, cr) if x else None)
    with ThreadPoolExecutor(4) as ex:
        for k, x, bad, r in [(("CONTRACTOR"), cx, [], measure(P, cx, cr))] + list(ex.map(go, S.items())):
            if bad: print(k, bad); continue
            print(f"{k:40s} {r['sqft']:5d} sf cash {r['cash']:7d} h {r['owner_hours']:4d} wk {r['price']['weeks']:3d} kWh {r['energy']['kwh_bought']:5d} up/yr {r['upkeep_year']:4d} 50y {r['own']['50']} TOTAL {r['total']} {r['scores']} {r['hazard_parts']}")
