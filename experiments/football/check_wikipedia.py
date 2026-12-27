#!/usr/bin/env python3
"""Second-source check for the football pool: every pool team's games, wins and points for and against, counted from
its Wikipedia season page (sources/wikipedia/<season>-<espn id>.txt, fetched Dec 10 2026), against the ESPN standings
table (data/fbs-standings-2004-2025.csv). Also reads the head coach named in the page's infobox.

    python3 experiments/football/check_wikipedia.py            exits 1 on any difference
"""
import csv, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SCORE = r"(?:\[\[[^\]|]*\|)?\s*(\d+)\s*[–—\-−]\s*(\d+)"


def games(text):
    """(w or l, first number, second number) for every game of the schedule table, in either of Wikipedia's two layouts.
    A vacated win is written "w/l = v" or "W (vacated)" by some pages: it counts as the win it was on the field."""
    out = []
    for m in re.finditer(r"\{\{CFB [Ss]chedule [Ee]ntry(.*?)\n\}\}", text, re.S):
        wl = re.search(r"\|\s*w/l\s*=\s*([a-zA-Z])", m.group(1)); sc = re.search(r"\|\s*score\s*=\s*" + SCORE, m.group(1))
        if wl and sc:
            out.append((wl.group(1).lower(), int(sc.group(1)), int(sc.group(2))))
    if not out:
        for m in re.finditer(r"\|\s*([WL])\s*" + SCORE, text):
            out.append((m.group(1).lower(), int(m.group(2)), int(m.group(3))))
    return out


def coach(text):
    m = re.search(r"\|\s*head[_ ]coach\s*=\s*(.+)", text)
    return re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", m.group(1)).strip() if m else None


def main():
    sys.path.insert(0, HERE)
    import pool
    st = {(r["season"], r["espn_id"]): r for r in pool.standings()}      # with data/corrections.json applied
    raw = {(r["season"], r["espn_id"]): r for r in csv.DictReader(open(os.path.join(HERE, "data", "fbs-standings-2004-2025.csv"), encoding="utf-8"))}
    for k, r in st.items():
        if (r["points_for"], r["points_against"]) != (raw[k]["points_for"], raw[k]["points_against"]):
            print(f"corrected (data/corrections.json): {k[0]} {r['team']}: ESPN {raw[k]['points_for']}-{raw[k]['points_against']}, kept {r['points_for']}-{r['points_against']}")
    bad, coaches, last = 0, {}, {}
    for p in sorted(glob.glob(os.path.join(HERE, "sources", "wikipedia", "*.txt"))):
        y, i = re.fullmatch(r"(\d{4})-(\d+)\.txt", os.path.basename(p)).groups()
        r, text = st[(y, i)], open(p, encoding="utf-8").read()
        g = games(text)
        # the team's own points: the larger number in a win, the smaller in a loss, whichever order the page writes them in
        won = [w != "l" for w, _, _ in g]
        pf = sum(max(a, b) if w else min(a, b) for w, (_, a, b) in zip(won, g)); pa = sum(min(a, b) if w else max(a, b) for w, (_, a, b) in zip(won, g))
        mine = (len(g), sum(won), pf, pa)
        espn = (int(r["wins"]) + int(r["losses"]), int(r["wins"]), int(r["points_for"]), int(r["points_against"]))
        coaches[f"{y} {r['team']}"] = coach(text)
        last[(int(y), int(i))] = g[-1] if g else None
        if mine != espn:
            bad += 1
            print(f"DIFFERENT {y} {r['team']}: ESPN games/wins/for/against {espn}, Wikipedia {mine}")
    print(f"{len(coaches) - bad} of {len(coaches)} teams: games, wins, points for and points against equal on ESPN and Wikipedia")
    for season, (champ, runner) in sorted(pool.TITLE_GAMES.items()):      # the title game: last game of both, one won, one lost, same score
        c, r = last.get((season, champ)), last.get((season, runner))
        if not c or not r or c[0] == "l" or r[0] != "l" or sorted(c[1:]) != sorted(r[1:]):
            bad += 1
            print(f"TITLE GAME {season}: the two pages' last games do not match: {c} and {r}")
    print("title games: each season's two teams end on the same game, champion won" if not bad else "see above")
    if "--coaches" in sys.argv:
        print(json.dumps(coaches, indent=1))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
