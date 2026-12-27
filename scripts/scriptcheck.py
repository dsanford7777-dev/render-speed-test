#!/usr/bin/env python3
"""Free check of an AIRunsEverything script before narration is paid for. See AI-CHANNEL.md, "Script".

  python3 scripts/scriptcheck.py <folder> [<folder> ...]     reads src/videos/<folder>/timeline.ts

FAIL (exit 1): a wording rule is broken. WARN: worth a look, never blocks. A 16:9 long-form is only checked for wording.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STR = r'"((?:[^"\\]|\\.)*)"'
PROVIDER = re.compile(r"\bkie(\.ai)?\b|third[- ]party (model |api )?provider|api reseller", re.I)
SPONSOR = re.compile(r"brought to you by|axon learning|healthcare ready|four pines", re.I)
YEAR_FIRST = re.compile(r"^(in )?((19|20)\d\d|(nineteen|twenty) \w+)\b", re.I)
LONG_WORDS = 900  # above this it is a long-form: the length rules for short episodes do not apply


def segments(text):
    """[(say, show)] from SEGMENTS; accepts either order of the two fields."""
    out = []
    for body in re.findall(r"\{((?:\s*(?:say|show):\s*" + STR.replace("(", "(?:", 1) + r"\s*,?)+)\s*\}", text):
        f = dict(re.findall(r"(say|show):\s*" + STR, body))
        if "say" in f:
            out.append((f["say"], f.get("show", f["say"])))
    return out


def sponsor_files(folder):
    """Files of the video that still place a sponsor spot or brand poster (AI-CHANNEL.md, "No sponsors")."""
    return [f.name for f in sorted(folder.glob("*.ts*"))
            if re.search(r"^(?!\s*//).*(\bsponsorBreak\(|\bbrandsFor:|\bbrandPicks\()", f.read_text(), re.M)]


def check(segs):
    fails, warns = [], []
    for i, (say, show) in enumerate(segs):
        if re.search(r"\bAIs?\b", say):
            fails.append(f'line {i}: "AI" in `say` must be written "A.I." or the voice misreads it')
        if PROVIDER.search(say) or PROVIDER.search(show):
            fails.append(f"line {i}: mentions a third-party model provider")
        if SPONSOR.search(show):
            fails.append(f"line {i}: names a sponsor")
    words = sum(len(show.split()) for _, show in segs)
    if words <= LONG_WORDS:
        hook = segs[0][1]
        n = len(hook.split())
        if n > 45:
            warns.append(f"hook is {n} words (aim for 45 or fewer)")
        if YEAR_FIRST.match(hook):
            warns.append("hook opens on a year")
        if not 330 <= words <= 460:
            warns.append(f"{words} words (episodes that held viewers: 426 and 448; shorts are shorter on purpose)")
    return fails, warns, words


def main(folders):
    if not folders:
        sys.exit(__doc__)
    bad = False
    for d in folders:
        p = ROOT / "src/videos" / d / "timeline.ts"
        if not p.exists():
            print(f"{d}: FAIL  no {p.relative_to(ROOT)}")
            bad = True
            continue
        segs = segments(p.read_text())
        if not segs:
            print(f"{d}: FAIL  found no {{ say, show }} lines in {p.relative_to(ROOT)}")
            bad = True
            continue
        fails, warns, words = check(segs)
        fails += [f"{f}: still has a sponsor spot or brand poster" for f in sponsor_files(p.parent)]
        bad |= bool(fails)
        print(f"{d}: {'FAIL' if fails else 'PASS'}  {len(segs)} lines, {words} words")
        for x in fails:
            print("  FAIL", x)
        for x in warns:
            print("  warn", x)
        print("  hook:", segs[0][1])
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1:])
