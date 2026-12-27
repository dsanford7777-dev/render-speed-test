#!/usr/bin/env python3
"""Point a video's camera shake at the shared setting (src/videos/shared/shake.ts).

Usage: python3 scripts/calm_shake.py src/videos/<name> [more dirs or .ts files...]

Every 3D kit in this repo carries its own copy of kick() and of the hand-held sway. This rewrites, in place:
  - the kick jolt  `(e % 2 ? -1 : 1) * k * (1 - e / 7)`  ->  `kickWave(e, k)`
  - the sway size  `sw = 0.0032 * Math.min(d, 60)` (and the 0.0026/0.0028/... and `* d` forms)  ->  `SHAKE.sway * ...`
and adds the import. Files already done are left alone. Writes shared/shake.ts too if this checkout lacks it.
Prints what it changed; exit code 1 if nothing matched.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def shared_for(path):
    """src/videos/shared/shake.ts of the checkout the file is in"""
    d = os.path.dirname(os.path.abspath(path))
    while d != os.path.dirname(d):
        if os.path.basename(d) == "videos" and os.path.basename(os.path.dirname(d)) == "src":
            return os.path.join(d, "shared", "shake.ts")
        d = os.path.dirname(d)
    sys.exit("not under src/videos: " + path)
KICK = "(e % 2 ? -1 : 1) * k * (1 - e / 7)"
SWAY = re.compile(r"(\bsw = (?:[^;,]*?\? 0 : )?(?:\([^;]*?\) \* )?)(0\.00[23]\d \* (?:Math\.min\(dd?, \d+\)|dd?\b))")


def files(args):
    for a in args:
        if os.path.isdir(a):
            for dp, _, fs in os.walk(a):
                for f in sorted(fs):
                    if f.endswith((".ts", ".tsx")):
                        yield os.path.join(dp, f)
        else:
            yield a


def main(args):
    touched = 0
    for p in files(args):
        SHARED = shared_for(p)
        if os.path.abspath(p) == SHARED:
            continue
        if not os.path.exists(SHARED):
            os.makedirs(os.path.dirname(SHARED), exist_ok=True)
            open(SHARED, "w", encoding="utf-8").write(open(os.path.join(HERE, "src", "videos", "shared", "shake.ts"), encoding="utf-8").read())
            print("wrote " + SHARED)
        s = open(p, encoding="utf-8").read()
        n_kick = s.count(KICK)
        s2 = s.replace(KICK, "kickWave(e, k)")
        s2, n_sway = SWAY.subn(lambda m: m.group(1) + "SHAKE.sway * " + m.group(2), s2)
        if not n_kick and not n_sway:
            continue
        names = [n for n, c in (("SHAKE", n_sway or "SHAKE." in s2), ("kickWave", n_kick or "kickWave(" in s2)) if c]
        rel = os.path.relpath(os.path.splitext(SHARED)[0], os.path.dirname(os.path.abspath(p))).replace(os.sep, "/")
        if not rel.startswith("."):
            rel = "./" + rel
        imp = 'import { %s } from "%s";\n' % (", ".join(names), rel)
        if "shared/shake\"" not in s2:
            last = None
            for m in re.finditer(r'^import [^;]*?;\n', s2, re.M | re.S):
                last = m
            at = last.end() if last else 0
            s2 = s2[:at] + imp + s2[at:]
        open(p, "w", encoding="utf-8").write(s2)
        touched += 1
        print(f"{p}: kick x{n_kick}, sway x{n_sway}")
    if not touched:
        print("nothing to change")
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1:])
