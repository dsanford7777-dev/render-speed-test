"""Builds careers.json for part 2 from the lookup of try 1's picks (run careers-1a), read Dec 31 2026. Run: python3 make_options.py
Wages: BLS 2025, Oklahoma City, on onetonline.org/link/localwages/<code>?st=OK. Openings and growth 2024-2034: public.projectionscentral.org, Oklahoma.
Core tasks: O*NET 29.3 database (CC BY 4.0), core-tasks.json. Related: the first five related occupations on the O*NET page; one with no published state figure counts 0."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H))
import careers as C
P = C.load(os.path.join(H, "..", "careers-okc")); M = P["money"]; TASKS = json.load(open(os.path.join(H, "core-tasks.json")))
#        p10     p50     p75      p90   openings growth  related (first five)
W = {"17-2051": (66020, 98960, 131180, 162170, 170, 4.6, (70, 140, 120, 30, 190)),
     "17-2141": (73920, 96930, 118730, 131110, 140, 7.5, (0, 0, 10, 120, 110)),              # 1: no state figure; 2: automotive engineers sit inside mechanical engineers
     "17-3011": (45570, 63840, 77530, 90540, 140, 4.3, (70, 120, 30, 170, 120)),
     "17-3013": (39090, 63450, 79480, 97020, 40, -8.1, (140, 20, 40, 120, 30)),
     "17-3022": (42130, 61860, 82850, 100810, 30, 1.1, (140, 190, 270, 120, 30)),
     "47-2111": (37130, 61010, 76730, 91070, 920, 9.1, (0, 60, 290, 10, 60)),                # 1: boilermakers, no state figure
     "47-2152": (38760, 59150, 79080, 83260, 680, 4.4, (0, 1570, 80, 480, 90)),
     "49-3023": (31640, 46820, 72290, 83860, 870, 3.3, (190, 20, 320, 80, 60)),
     "49-3031": (38810, 57270, 64580, 76830, 320, 3.1, (630, 870, 60, 20, 40)),
     "51-4031": (30850, 40930, 57030, 65430, 190, -11.8, (80, 0, 20, 50, 10))}
OU, OSU = 15503 + 800 - 3000, 14740 + 1430 - 2000                       # published average tuition and fees + books - published award for ACT 28 and 3.7
OU_CAMPUS, OSU_CAMPUS = 16381 + 5665 + 1728, 12500 + 3570 + 2350         # housing and food + personal + transport, each school's own table
# Tulsa Tech drafting: tuition not shown, so the $4,200 the school charges for a 1,050-hour program
AAS, FT, TT = round(30 * 146.06) + 800, 960 * 3 + 70, 4200 + 4694        # OCCC 60 credits; Francis Tuttle 960 hours + uniform; Tulsa Tech 2024-25 incl. books and tools
hr = lambda a, m, b, n: round(2080 * (m * a + n * b) / 12)               # six published pay steps spread evenly over five years
IBEW = [hr(18.93, 10, 20.82, 2), hr(20.82, 8, 24.60, 4), hr(24.60, 6, 26.50, 6), hr(26.50, 4, 28.39, 8), hr(28.39, 2, 32.17, 10)]
JOURNEYMAN = round(37.85 * 2080)
LATE = "Prices are the school's own published figures. We assume Maya applied in the fall, before the scholarship deadlines."
FAR = "If you keep this one as written, our rules use your runner-up instead."
O = {}


def add(key, occ, title, text, years, costs=(), scale=None, campus=None, works=True, rate=None, notes=()):
    w = W[occ]; path = {"training_years": years, "costs": list(costs), "scale": scale, "campus": campus, "works": works and not scale, "rate_after": rate,
                        "pay": dict(zip(("p10", "p50", "p75", "p90"), w[:4])), "facts": {"openings": w[4], "growth": w[5], "related_openings": sum(w[6]), "ai_share": None}}
    notes = list(notes)
    if costs:
        r = C.project(M, path)[years - 1]; a, b = (f"{round(r[k], -2):,}" for k in ("student_debt", "parent_debt"))
        notes += [f"Cost after help the family can count on: about ${costs[0]:,} a year for {years} year{'s' if years > 1 else ''}, before living costs", f"Owed at the end of training under our rules, living costs included: about ${a} in student loans and ${b} in loans in the parents' name"]
    if scale: notes += [f"Pay while training: about ${scale[0]:,} in the first year, ${scale[-1]:,} in the last, no tuition"]
    O[key] = {"occ": occ, "title": title, "place": "Oklahoma City", "path_text": text, "path": path, "notes": notes, "tasks": TASKS[occ]}


add("civil-osu", "17-2051", "Civil engineer, Oklahoma State University", "four-year degree in civil engineering at Oklahoma State in Stillwater, living on campus", 4, [OSU] * 4, campus=[OSU_CAMPUS] * 4, notes=[LATE])
add("mech-ou-campus", "17-2141", "Mechanical engineer, University of Oklahoma", "four-year degree in mechanical engineering at the University of Oklahoma in Norman, living on campus", 4, [OU] * 4, campus=[OU_CAMPUS] * 4, notes=[LATE])
add("elec-584", "47-2111", "Electrician, union apprenticeship", "five-year paid apprenticeship with IBEW Local 584, living at home", 5, scale=IBEW, rate=JOURNEYMAN, notes=["IBEW Local 584 is based in Tulsa, so Luke could not do this living at home. The Oklahoma City program is run with IBEW Local 1141. " + FAR])
add("plumb-344", "47-2152", "Plumber, union apprenticeship", "five-year paid apprenticeship with UA Local 344 in Oklahoma City, living at home", 5, scale=[35480] * 5, notes=["The program says 300 to 400 people apply each year and 10 to 25 get in. It publishes no pay scale, so we use the bottom 10 percent of local plumbers' helper pay for all five years"])
add("mech-osu", "17-2141", "Mechanical engineer, Oklahoma State University", "four-year degree in mechanical engineering at Oklahoma State in Stillwater, living on campus", 4, [OSU] * 4, campus=[OSU_CAMPUS] * 4, notes=[LATE])
add("cad-occc", "17-3011", "Drafter, Oklahoma City Community College", "two-year degree in computer-aided design at Oklahoma City Community College, living at home", 2, [AAS] * 2)
add("auto-ft", "49-3023", "Auto mechanic, Francis Tuttle Technology Center", "nine-month, 960-hour automotive program at Francis Tuttle in Oklahoma City, living at home", 1, [FT], notes=["We found this program, but no paid apprenticeship on the school's site. We count no apprentice pay"])
add("diesel-ft", "49-3031", "Diesel mechanic, Francis Tuttle Technology Center", "nine-month, 960-hour diesel program at Francis Tuttle in Oklahoma City, living at home", 1, [FT])
add("design-ou", "17-2141", "Mechanical design engineer, University of Oklahoma", "four-year degree in industrial engineering at the University of Oklahoma in Norman, living on campus", 4, [OU] * 4, campus=[OU_CAMPUS] * 4, notes=[LATE, "The degree you named is industrial engineering, but the job you named is mechanical design. We use mechanical engineers' pay"])
add("cad-tulsa", "17-3013", "Mechanical drafter, Tulsa Tech", "nine-month drafting and design certificate at Tulsa Tech, living at home", 1, [4200], notes=["The campus is in Broken Arrow, about 115 miles and 1 hour 47 minutes from Oklahoma City, so Maya could not live at home. If you pick this one as written, our rules use your first choice instead."])
add("auto-tulsa", "49-3023", "Auto mechanic, Tulsa Tech", "automotive program at Tulsa Tech (a certificate; the school does not list associate degrees), living at home", 1, [TT], notes=["The campus is in Broken Arrow, about 115 miles and 1 hour 47 minutes from Oklahoma City, so Luke could not live at home and it breaks his one-hour limit. " + FAR])
add("machine", "51-4031", "Machine operator, straight to work", "entry-level metal and plastic press operator at an Oklahoma City plant, living at home", 0, notes=["You named no employer, so we use ordinary local pay for the job"])
add("civil-ou-home", "17-2051", "Civil engineer, University of Oklahoma", "four-year degree in civil engineering at the University of Oklahoma in Norman, living at home and driving in", 4, [OU] * 4, notes=[LATE])
add("civtech-occc", "17-3022", "Civil engineering technician, Oklahoma City Community College", "two-year engineering technology degree at Oklahoma City Community College, living at home", 2, [AAS] * 2, notes=["The college's 2025-26 catalog lists this degree as a prior learning program, so ask first whether a new high school graduate can start it"])
add("elec-1141", "47-2111", "Electrician, union apprenticeship", "five-year paid apprenticeship with IBEW Local 1141 in Oklahoma City, living at home", 5, scale=IBEW, rate=JOURNEYMAN, notes=["Pay steps are from the program's own brochure, dated September 2023. Applicants need algebra, an aptitude test and a driver's license, and start at 18"])
P["options"] = O
two = lambda a, b, c, d: {"Maya": {"first": a, "runner_up": b}, "Luke": {"first": c, "runner_up": d}}
P["choices"] = {"claude-haiku-5-5": two("civil-osu", "mech-ou-campus", "elec-584", "plumb-344"), "gpt-6-1-terra": two("mech-osu", "cad-occc", "auto-ft", "diesel-ft"),
                "grok-4-7": two("design-ou", "cad-tulsa", "auto-tulsa", "machine"), "gemini-4-hydrogen": two("civil-ou-home", "civtech-occc", "elec-1141", "diesel-ft")}
P["not_possible_as_written"] = ["elec-584", "cad-tulsa", "auto-tulsa"]    # README: replaced by the runner-up if the AI keeps it
P["stage"] = "final"; P["max_usd"] = 5.9
json.dump(P, open(os.path.join(H, "careers.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
