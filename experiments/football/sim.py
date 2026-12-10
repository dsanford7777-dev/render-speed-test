#!/usr/bin/env python3
"""A drive-by-drive college football game between two teams built from rated units. Standard library only.

It knows nothing about any one episode: a team is plain data (see TEAM FORMAT), the random numbers come from one
seed, and every coaching decision is asked of a "coach" object, so the same engine plays the football draft
(experiments/cfp/draft.py), a dream matchup, or a test with the built-in chart coach.

    from sim import play_game, ChartCoach
    result = play_game(team_a, team_b, seed=7, coach_a=ChartCoach(), coach_b=ChartCoach())
    result["score"], result["drives"], result["decisions"]

Same teams + same seed + same decisions = the same game, play for play (replay() re-runs a saved game from its
decisions and is how a run's log is checked).

TEAM FORMAT (all ratings are open-ended, 0 = an average FBS team of the unit's own season; nothing is capped or
rescaled to a pool, so a unit from another level can sit above the college range):
    {"name": "Claude",
     "offense": {"label": "2019 LSU offense",     "rating": 19.6, "run_share": 0.475},
     "defense": {"label": "2011 Alabama defense", "rating": 20.1},
     "special": {"label": "2008 Florida special teams", "rating": 3.1},
     "staff":   {"label": "2013 Auburn staff", "rating": 6.5, "run_share": 0.72, "plays_per_game": 71.0}}
  offense.rating   points scored per game above the average team
  offense.run_share  share of its real plays that were runs: what the unit is built to do
  defense.rating   points allowed per game below the average team
  special.rating   special teams, in points per game (kicking, punting, returns)
  staff.rating     situational rating: used on fourth-down tries and two-point tries only
  staff.run_share / plays_per_game   the playbook the staff calls (run/pass mix and pace)

HOW A GAME RUNS (the numbers are in P below)
  Two 30-minute halves. A drive is a string of "series" (a set of downs). Before each drive the offense's coach picks
  an approach (run, balanced, pass) and a tempo (hurry, normal, slow) and the defense's coach picks what to key on
  (run, balanced, pass). Each series ends in a first down, a long touchdown, a turnover, or fourth down. On fourth
  down the offense's coach decides: go, punt or field_goal. After a touchdown the scoring coach decides: kick or two.
  A team trailing in the last five minutes decides each kickoff: deep or onside.
  The offense's chance on every series comes from one number, its edge, in points per game:
      edge = offense.rating - defense.rating                      (the units)
             - fit penalty  (how far the called approach is from what the offense is built for and from its staff's
                             playbook; an offense and a staff with different run shares always pay something)
             + guess        (the defense keyed on the wrong thing: plus; on the right thing: minus)
             - hurry penalty (smaller for a staff that really played fast)
  Passing gains more and scores from far out more often but turns the ball over more and uses less clock; running is
  the reverse. Special teams move field-goal and extra-point chances, punts and kick returns.
  Overtime is college overtime: each side a possession from the 25; from the second overtime a touchdown must be
  followed by a two-point try; from the third, alternating two-point plays.
"""
import copy, json, math, random

RULES_VERSION = "1"
P = {  # every tunable number of the engine; saved with each game
    "half_seconds": 1800,
    "approach_run_share": {"run": 0.70, "balanced": 0.56, "pass": 0.42},
    "fit_points_per_share": 18.0,      # fit penalty = this x (|approach - offense run share| + |approach - staff run share|) / 2
    "guess_points": 4.0,               # defense keyed on the approach called: -4; keyed on the opposite: +4
    "guess_vs_balanced": 1.3,          # a balanced offense against a defense that keyed on either: +1.3
    "hurry_penalty": [(75.0, 1.0), (70.0, 2.0), (0.0, 3.0)],   # staff plays per game at least X: penalty in points
    "conv_logit0": 1.08, "conv_logit_per_point": 0.056,        # a series ends in a first down: sigmoid(l0 + by approach + k x edge)
    "conv_logit_approach": {"run": 0.06, "balanced": 0.0, "pass": -0.085},   # so that, fit aside, no approach is simply better
    "extra_yards_mean": {"run": 6.0, "balanced": 8.0, "pass": 10.0},   # a first-down series gains 10 + this (exponential)
    "turnover": {"run": 0.033, "balanced": 0.042, "pass": 0.052}, "turnover_per_point": -0.03,
    "long_td": {"run": 0.022, "balanced": 0.029, "pass": 0.037}, "long_td_per_point": 0.04,
    "togo_values": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15],
    "togo_weights": {"run": [14, 13, 12, 11, 10, 9, 8, 7, 6, 6, 3, 1], "balanced": [10, 10, 10, 10, 10, 9, 9, 8, 8, 10, 4, 2],
                     "pass": [7, 8, 8, 9, 9, 9, 9, 9, 9, 14, 6, 3]},
    "series_seconds": {"run": 71.0, "balanced": 60.0, "pass": 50.0}, "tempo_mult": {"hurry": 0.6, "normal": 1.0, "slow": 1.2},
    "go_base": [(1, 0.72), (2, 0.62), (3, 0.55), (4, 0.50), (5, 0.46), (6, 0.42), (7, 0.39), (8, 0.36), (9, 0.33), (10, 0.30),
                (12, 0.24), (15, 0.17)],
    "go_logit_per_point": 0.030, "staff_logit_per_point": 0.050, "two_point_base": 0.42,
    "fg_mid": 50.0, "fg_scale": 6.0, "fg_logit_per_st": 0.28, "xp_base": 0.965, "xp_per_st": 0.008,
    "punt_net": 38.0, "punt_sd": 8.0, "punt_per_st": 1.3, "punt_return_td": 0.008, "punt_block": 0.01,
    "kick_start": 25.0, "kick_sd": 5.0, "kick_per_st": 1.3, "kick_touchback": 0.6, "kick_return_td": 0.004,
    "onside_recover": 0.15, "defensive_td": 0.04, "return_td_per_st": 0.2,
}
APPROACHES, TEMPOS, FOCUS = ("run", "balanced", "pass"), ("hurry", "normal", "slow"), ("run", "balanced", "pass")
CALLS = {"drive": None, "defense": FOCUS, "fourth_down": ("go", "punt", "field_goal"), "after_td": ("kick", "two"),
         "kickoff": ("deep", "onside")}


def sig(x):
    return 1.0 / (1.0 + math.exp(-x))


def logit(p):
    return math.log(p / (1.0 - p))


def check_team(t):
    """Raises ValueError unless t is a usable team (see TEAM FORMAT)."""
    try:
        float(t["offense"]["rating"]); float(t["defense"]["rating"]); float(t["special"]["rating"]); float(t["staff"]["rating"])
        for u in (t["offense"], t["staff"]):
            if not 0.0 <= float(u["run_share"]) <= 1.0:
                raise ValueError("run_share must be between 0 and 1")
        if not 30.0 <= float(t["staff"]["plays_per_game"]) <= 120.0:
            raise ValueError("plays_per_game is out of range")
        str(t["name"])
    except (KeyError, TypeError) as e:
        raise ValueError(f"not a team: {e!r}")


def valid_call(kind, call):
    """True if call is a well-formed answer to a decision of this kind."""
    if not isinstance(call, dict):
        return False
    if kind == "drive":
        return call.get("approach") in APPROACHES and call.get("tempo") in TEMPOS
    return call.get("call") in CALLS[kind]


class ChartCoach:
    """A fixed, by-the-book coach: the default, the fallback when another coach's answer is not usable, and the
    opponent in tests. It reads the same state every coach gets."""

    def decide(self, kind, s):
        lead, left = s["score"]["me"] - s["score"]["opp"], s["seconds_left_in_game"]
        if kind == "drive":
            me = s["my_team"]
            cost = {a: abs(f - me["offense"]["run_share"]) + abs(f - me["staff"]["run_share"]) for a, f in P["approach_run_share"].items()}
            tempo = "normal"
            if not s["overtime"]:
                if (lead < 0 and s["half"] == 2 and left < 360) or (s["half"] == 1 and s["seconds_left_in_half"] < 100):
                    tempo = "hurry"
                elif lead > 0 and s["half"] == 2 and left < 480:
                    tempo = "slow"
            return {"approach": min(cost, key=cost.get), "tempo": tempo}
        if kind == "defense":
            return {"call": "balanced"}
        if kind == "fourth_down":
            y, d = s["yards_to_goal"], s["to_go"]
            if s["overtime"]:
                need = s.get("overtime_need")          # points the other side already scored this period, None if it goes second
                return {"call": "go" if (need is not None and need > 3) or y > 35 else "field_goal"}
            desperate = s["half"] == 2 and lead < 0 and left < 240
            if desperate and (lead < -3 or y > 38):
                return {"call": "go"}
            if d <= 1 and y <= 60:
                return {"call": "go"}
            if d <= 2 and 35 < y <= 50:
                return {"call": "go"}
            if y <= 35:
                return {"call": "field_goal"}
            return {"call": "punt"}
        if kind == "after_td":
            if s["must_go_for_two"]:
                return {"call": "two"}
            late = s["overtime"] or (s["half"] == 2 and left < 600)
            return {"call": "two" if late and lead in (-2, -5, 1, 5) else "kick"}
        if kind == "kickoff":
            return {"call": "onside" if lead < 0 and left < 150 else "deep"}
        raise ValueError(kind)


class ReplayCoach:
    """Answers from a saved list of decisions, in order (see replay())."""

    def __init__(self, calls):
        self.calls = list(calls)

    def decide(self, kind, s):
        k, call = self.calls.pop(0)
        if k != kind:
            raise RuntimeError(f"replay out of step: saved {k}, asked {kind}")
        return call


class Game:
    def __init__(self, team_a, team_b, seed, coach_a, coach_b, receive_first=None):
        for t in (team_a, team_b):
            check_team(t)
        self.teams = [copy.deepcopy(team_a), copy.deepcopy(team_b)]
        self.coaches = [coach_a, coach_b]
        self.rng = random.Random(f"football-{RULES_VERSION}-{seed}")
        self.seed = seed
        self.score = [0, 0]
        self.half, self.clock, self.ot = 1, P["half_seconds"], 0
        self.drives, self.decisions, self.notes = [], [], []
        toss = self.rng.randrange(2)                      # always drawn, so a replay with receive_first given stays in step
        self.receive_first = toss if receive_first is None else receive_first
        self.ot_need, self.kick_note = None, None

    # ---- helpers
    def left_in_game(self):
        return 0 if self.ot else self.clock + (P["half_seconds"] if self.half == 1 else 0)

    def clock_text(self):
        if self.ot:
            return f"OT{self.ot}"
        q = (1 if self.clock > 900 else 2) + (0 if self.half == 1 else 2)
        c = self.clock - 900 if self.clock > 900 else self.clock
        return f"Q{q} {int(c) // 60}:{int(c) % 60:02d}"

    def state(self, i, kind, **extra):
        s = {"kind": kind, "me": self.teams[i]["name"], "opponent": self.teams[1 - i]["name"],
             "score": {"me": self.score[i], "opp": self.score[1 - i]}, "half": self.half, "overtime": self.ot,
             "clock": self.clock_text(), "seconds_left_in_half": 0 if self.ot else int(self.clock),
             "seconds_left_in_game": int(self.left_in_game()), "my_team": self.teams[i], "opp_team": self.teams[1 - i],
             "drives": self.drives, "overtime_need": self.ot_need if self.ot else None}
        s.update(extra)
        return s

    def ask(self, i, kind, **extra):
        s = self.state(i, kind, **extra)
        fallback, why = False, None
        try:
            call = self.coaches[i].decide(kind, s)
        except StopGame:
            raise
        except Exception as e:      # a coach that cannot answer does not stop the game: the chart coach answers, and it is logged
            call, why = None, repr(e)[:200]
        if not valid_call(kind, call) or (kind == "after_td" and s["must_go_for_two"] and call.get("call") != "two"):
            bad, call, fallback = call, ChartCoach().decide(kind, s), True
            why = why or f"not a valid call: {json.dumps(bad, default=str)[:200]}"
        rec = {"n": len(self.decisions) + 1, "team": i, "kind": kind, "clock": s["clock"], "score": [self.score[0], self.score[1]],
               "call": {k: v for k, v in call.items() if k in ("approach", "tempo", "call")}, "why": str(call.get("why", ""))[:400],
               "fallback": fallback}
        if why:
            rec["fallback_reason"] = why
        for k in ("yards_to_goal", "to_go", "field_goal_distance"):
            if k in extra:
                rec[k] = extra[k]
        self.decisions.append(rec)
        return rec["call"]

    def st(self, i):
        return float(self.teams[i]["special"]["rating"])

    def edge(self, o, approach, focus, tempo):
        """The offense's edge on this drive, in points per game, and its parts."""
        off, d = self.teams[o], self.teams[1 - o]
        f = P["approach_run_share"][approach]
        fit = P["fit_points_per_share"] * (abs(f - float(off["offense"]["run_share"])) + abs(f - float(off["staff"]["run_share"]))) / 2
        if focus == "balanced":
            guess = 0.0
        elif approach == "balanced":
            guess = P["guess_vs_balanced"]
        else:
            guess = -P["guess_points"] if focus == approach else P["guess_points"]
        hurry = 0.0
        if tempo == "hurry":
            hurry = next(pen for least, pen in P["hurry_penalty"] if float(off["staff"]["plays_per_game"]) >= least)
        base = float(off["offense"]["rating"]) - float(d["defense"]["rating"])
        return base - fit + guess - hurry, {"units": round(base, 2), "fit": round(-fit, 2), "guess": round(guess, 2), "hurry": round(-hurry, 2)}

    def add(self, i, pts):
        self.score[i] += pts

    # ---- kicks
    def kickoff(self, k):
        """Team k kicks off. Returns (team with the ball, its yards to goal), or (None, None) if it was run back."""
        r, onside = 1 - k, False
        lead = self.score[k] - self.score[r]
        if not self.ot and self.half == 2 and lead < 0 and self.left_in_game() <= 300:
            onside = self.ask(k, "kickoff")["call"] == "onside"
        self.clock -= 5
        self.kick_note = None
        if onside:
            if self.rng.random() < P["onside_recover"]:
                self.notes.append({"at": self.clock_text(), "note": f"{self.teams[k]['name']} recovers its onside kick"})
                self.kick_note = "onside kick, recovered by the kicking team"
                return k, 53
            self.kick_note = "onside kick, recovered by the receiving team"
            return r, 47
        if self.rng.random() < P["kick_touchback"]:
            return r, 75
        self.clock -= 7
        d = self.st(r) - self.st(k)
        if self.rng.random() < max(0.0005, P["kick_return_td"] * (1 + P["return_td_per_st"] * d)):
            self.special_td(r, "kickoff return")
            return None, None
        start = min(45, max(10, round(self.rng.gauss(P["kick_start"] + P["kick_per_st"] * d, P["kick_sd"]))))
        return r, 100 - start

    def special_td(self, i, what):
        self.add(i, 6)
        d = {"n": len(self.drives) + 1, "offense": i, "clock": self.clock_text(), "start": None, "calls": None, "series": [],
             "result": f"touchdown ({what})", "points": 6}
        self.drives.append(d)
        self.after_td(i, d)
        d["score"] = list(self.score)

    def after_td(self, i, drive):
        must = self.ot >= 2
        call = self.ask(i, "after_td", must_go_for_two=must)["call"]
        if call == "two":
            # the two-point try is one play at the edge of the two units, the staff's situational rating added
            off, d = self.teams[i], self.teams[1 - i]
            e = float(off["offense"]["rating"]) - float(d["defense"]["rating"])
            p = sig(logit(P["two_point_base"]) + P["go_logit_per_point"] * e + P["staff_logit_per_point"] * (float(off["staff"]["rating"]) - float(d["staff"]["rating"])))
            good = self.rng.random() < p
            pts = 2 if good else 0
        else:
            good = self.rng.random() < min(0.995, max(0.90, P["xp_base"] + P["xp_per_st"] * self.st(i)))
            pts = 1 if good else 0
        self.add(i, pts)
        drive["points"] += pts
        drive["try"] = {"call": call, "good": good}

    def field_goal(self, o, y):
        dist = y + 17
        return self.rng.random() < sig((P["fg_mid"] - dist) / P["fg_scale"] + P["fg_logit_per_st"] * self.st(o)), dist

    # ---- one drive
    def drive(self, o, y, timed=True):
        """Team o has the ball y yards from the goal. Returns (team that gets the ball next, its yards to goal, kickoff),
        where kickoff is the team that must kick off next (after a score) or None."""
        d_ = 1 - o
        call = self.ask(o, "drive", yards_to_goal=y)
        focus = self.ask(d_, "defense", yards_to_goal=y)["call"]
        approach, tempo = call["approach"], call["tempo"] if timed else "normal"      # no clock in overtime, so no hurry penalty
        e, parts = self.edge(o, approach, focus, tempo)
        drive = {"n": len(self.drives) + 1, "offense": o, "clock": self.clock_text(), "start": y,
                 "calls": {"approach": approach, "tempo": tempo, "defense": focus}, "edge": round(e, 2), "edge_parts": parts,
                 "series": [], "result": None, "points": 0}
        if self.kick_note and timed:             # this drive began with an onside kick: say so on its record
            drive["kick"] = self.kick_note
        self.kick_note = None
        self.drives.append(drive)
        rng = self.rng

        def done(result, nxt, ny, kick=None, pts=0):
            drive["result"] = result
            drive["points"] += pts
            if pts:
                self.add(o, pts)
            drive["end_clock"], drive["score"] = self.clock_text(), list(self.score)
            return nxt, ny, kick

        def touchdown(how):
            self.add(o, 6)
            drive["points"] += 6
            drive["result"] = how
            self.after_td(o, drive)
            drive["end_clock"], drive["score"] = self.clock_text(), list(self.score)
            return None, None, o

        def turnover(spot_y, how):
            ny = min(99, max(1, 100 - spot_y))
            if rng.random() < P["defensive_td"]:
                drive["result"] = how + ", returned for a touchdown"
                drive["end_clock"] = self.clock_text()
                self.special_td(d_, how + " return")
                drive["score"] = list(self.score)
                return None, None, d_
            return done(how, d_, ny)

        def last_play(yy):
            """No time for another series: a field goal that can tie or win (or any makeable one before halftime),
            otherwise a heave to the end zone when a touchdown can still tie or win."""
            self.clock = 0
            diff = self.score[o] - self.score[d_]
            want_fg = yy <= 38 and (self.half == 1 or -3 <= diff <= 0)
            if want_fg:
                good, dist = self.field_goal(o, yy)
                drive["series"].append({"type": "field goal on the last play", "distance": dist, "good": good})
                return done("field goal" if good else "missed field goal", None, None, None, 3 if good else 0)
            if (self.half == 1 or -8 <= diff <= 0) and yy <= 65:
                if rng.random() < 0.02 + 0.06 * (65 - yy) / 65:
                    drive["series"].append({"type": "heave to the end zone", "good": True})
                    touchdown("touchdown on the last play")
                    return None, None, None
                drive["series"].append({"type": "heave to the end zone", "good": False})
            return done("end of half" if self.half == 1 else "end of game", None, None)

        while True:
            if timed and self.clock <= 5:
                return last_play(y)
            need = P["series_seconds"][approach] * P["tempo_mult"][tempo] * rng.uniform(0.85, 1.15)
            u, conv, togo_i, extra = rng.random(), rng.random(), rng.random(), rng.expovariate(1.0 / P["extra_yards_mean"][approach])
            frac, spot = rng.uniform(0.2, 1.0), rng.uniform(-5, 15)
            if timed and need >= self.clock:      # not enough clock for the whole series
                if rng.random() >= self.clock / need:
                    return last_play(y)
                need = max(0.0, self.clock - 4)      # it plays out and leaves one last play
            p_td = min(0.12, max(0.002, P["long_td"][approach] * math.exp(P["long_td_per_point"] * e)))
            p_to = min(0.10, max(0.005, P["turnover"][approach] * math.exp(P["turnover_per_point"] * e)))
            goal_to_go = y <= 10
            if u < p_td:
                self.clock -= need * frac if timed else 0
                drive["series"].append({"from": y, "type": "long touchdown", "yards": y})
                return touchdown("touchdown")
            if u < p_td + p_to:
                self.clock -= need * frac if timed else 0
                sy = min(99, max(1, round(y - spot)))
                drive["series"].append({"from": y, "type": "turnover", "at": sy})
                return turnover(sy, "turnover")
            self.clock -= need if timed else 0
            if conv < sig(P["conv_logit0"] + P["conv_logit_approach"][approach] + P["conv_logit_per_point"] * e):
                gain = y if goal_to_go else 10 + int(extra)
                if gain >= y:
                    drive["series"].append({"from": y, "type": "touchdown", "yards": y})
                    return touchdown("touchdown")
                drive["series"].append({"from": y, "type": "first down", "yards": gain})
                y -= gain
                continue
            # fourth down
            w = P["togo_weights"][approach]
            pick, acc, togo = togo_i * sum(w), 0.0, P["togo_values"][-1]
            for v, wt in zip(P["togo_values"], w):
                acc += wt
                if pick < acc:
                    togo = v
                    break
            if goal_to_go:
                y4 = min(y + 5, max(1, round(y * togo / 10)))
                togo = y4
            else:
                y4 = min(99, y - (10 - togo))
                togo = min(togo, y4)
            y = y4
            dist = y + 17
            if timed and self.clock <= 0:
                drive["series"].append({"from": y, "type": "fourth down as time expires", "to_go": togo})
                return last_play(y)
            call4 = self.ask(o, "fourth_down", yards_to_goal=y, to_go=togo, field_goal_distance=dist)["call"]
            ser = {"from": y, "type": "fourth down", "to_go": togo, "call": call4}
            drive["series"].append(ser)
            if call4 == "field_goal":
                self.clock -= 5 if timed else 0
                good, dist = self.field_goal(o, y)
                ser.update({"distance": dist, "good": good})
                if good:
                    return done("field goal", None, None, o, 3)
                return done("missed field goal", d_, min(99, max(1, 100 - max(y + 7, 20))))
            if call4 == "punt":
                self.clock -= 8 if timed else 0
                dst = self.st(o) - self.st(d_)
                r1, r2, net = rng.random(), rng.random(), rng.gauss(P["punt_net"] + P["punt_per_st"] * dst, P["punt_sd"])
                if r1 < P["punt_block"]:
                    ser["blocked"] = True
                    return done("punt blocked", d_, min(99, max(1, 100 - min(99, y + 10))))
                if r2 < max(0.0005, P["punt_return_td"] * (1 - P["return_td_per_st"] * dst)):
                    drive["result"], drive["end_clock"] = "punt returned for a touchdown", self.clock_text()
                    self.special_td(d_, "punt return")
                    drive["score"] = list(self.score)
                    return None, None, d_
                land = y - max(5, round(net))
                ser["net"] = y - land if land > 0 else y - 20
                return done("punt", d_, 80 if land <= 0 else min(99, 100 - land))
            # go for it
            self.clock -= 8 * P["tempo_mult"][tempo] if timed else 0
            base = P["go_base"][-1][1]
            for dd, pp in P["go_base"]:
                if togo <= dd:
                    base = pp
                    break
            stf = float(self.teams[o]["staff"]["rating"]) - float(self.teams[d_]["staff"]["rating"])
            ok, more = rng.random() < sig(logit(base) + P["go_logit_per_point"] * e + P["staff_logit_per_point"] * stf), rng.expovariate(1 / 4.0)
            ser["good"] = ok
            if not ok:
                return done("turnover on downs", d_, min(99, max(1, 100 - y)))
            gain = togo + int(more)
            if gain >= y:
                ser["yards"] = y
                return touchdown("touchdown")
            ser["yards"] = gain
            y -= gain

    # ---- the game
    def play(self):
        for half in (1, 2):
            self.half, self.clock = half, P["half_seconds"]
            kicker = 1 - self.receive_first if half == 1 else self.receive_first
            ball, y = self.kickoff(kicker)
            while ball is None:                       # kickoff run back for a touchdown: the scoring team kicks off
                kicker = 1 - kicker
                ball, y = self.kickoff(kicker)
            while self.clock > 0:
                nxt, ny, kick = self.drive(ball, y)
                if self.clock <= 0:
                    break
                if kick is not None:
                    ball, y = self.kickoff(kick)
                    while ball is None and self.clock > 0:
                        kick = 1 - kick
                        ball, y = self.kickoff(kick)
                    if ball is None:
                        break
                else:
                    ball, y = nxt, ny
        first = self.rng.randrange(2)                  # overtime coin toss: this team has the ball first
        while self.score[0] == self.score[1]:
            self.ot += 1
            if self.ot > 60:
                raise RuntimeError("overtime did not end")
            order = (first, 1 - first) if self.ot % 2 else (1 - first, first)
            self.ot_need = None
            start = list(self.score)
            for i in order:
                if self.ot >= 3:
                    d = {"n": len(self.drives) + 1, "offense": i, "clock": self.clock_text(), "start": 3, "calls": None, "series": [],
                         "result": None, "points": 0}
                    self.drives.append(d)
                    self.after_td(i, d)
                    d["result"] = "two-point play " + ("good" if d["points"] else "no good")
                    d["score"] = list(self.score)
                else:
                    self.drive(i, 25, timed=False)
                self.ot_need = self.score[i] - start[i]
        w = 0 if self.score[0] > self.score[1] else 1
        return {"rules_version": RULES_VERSION, "seed": self.seed, "teams": [t["name"] for t in self.teams], "score": list(self.score),
                "winner": w, "winner_name": self.teams[w]["name"], "overtimes": self.ot, "received_first": self.receive_first,
                "overtime_first": first if self.ot else None, "drives": self.drives, "decisions": self.decisions, "notes": self.notes,
                "params": P}


class StopGame(Exception):
    """A coach raises this to abandon the game (a provider that stays down): it is not turned into a fallback call."""


def play_game(team_a, team_b, seed, coach_a=None, coach_b=None, receive_first=None):
    """Play one game on a neutral field. Returns the result dict (score, winner, drives, decisions, params)."""
    return Game(team_a, team_b, seed, coach_a or ChartCoach(), coach_b or ChartCoach(), receive_first).play()


def replay(team_a, team_b, result):
    """Re-run a saved game from its seed and saved decisions; returns the new result (compare drives and score)."""
    calls = [[], []]
    for d in result["decisions"]:
        calls[d["team"]].append((d["kind"], dict(d["call"])))
    return play_game(team_a, team_b, result["seed"], ReplayCoach(calls[0]), ReplayCoach(calls[1]), result["received_first"])


def box(result):
    """A short text line per drive, for logs and prompts."""
    out = []
    for d in result["drives"] if isinstance(result, dict) else result:
        name = d["offense"]
        c = d["calls"]
        calls = f"{c['approach']}/{c['tempo']} vs D keyed {c['defense']}" if c else "-"
        sc = d.get("score")
        out.append(f"{d['n']:>2} {d['clock']:<8} team {name} from {d['start']}: {calls}: {d['result']}" + (f" [{sc[0]}-{sc[1]}]" if sc else ""))
    return out


if __name__ == "__main__":
    avg = lambda n: {"name": n, "offense": {"label": "avg", "rating": 0, "run_share": 0.56}, "defense": {"label": "avg", "rating": 0},
                     "special": {"label": "avg", "rating": 0}, "staff": {"label": "avg", "rating": 0, "run_share": 0.56, "plays_per_game": 70}}
    r = play_game(avg("A"), avg("B"), 1)
    print("\n".join(box(r)))
    print(r["teams"], r["score"])
