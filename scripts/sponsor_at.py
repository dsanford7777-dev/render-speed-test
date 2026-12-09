"""Print `at len` for a sponsor spot placed before segment <segment> of src/videos/<comp>/timeline.ts, the same way
sponsorBreak() in src/videos/shared/SponsorSpot.tsx computes them (middle of the pause before that segment; len =
the sponsor's `frames` in sponsors.ts). Usage: python3 scripts/sponsor_at.py <composition> <sponsor id> <segment>"""
import json, pathlib, re, sys
comp, sid, k = sys.argv[1].lower(), sys.argv[2], int(sys.argv[3])
tl = (pathlib.Path("src/videos") / comp / "timeline.ts").read_text()
seg = json.loads(re.search(r"export const SEG_TIMES: \[number, number\]\[\] = (\[.*?\]);", tl, re.S).group(1))
sp = pathlib.Path("src/videos/shared/sponsors.ts").read_text()
frames = int(re.search(rf'\n  {sid}: \{{.*?frames: (\d+),', sp, re.S).group(1))
if not 1 <= k < len(seg):
    sys.exit("the spot needs a segment before and after it")
# JS Math.round: halves round up
import math
print(math.floor((seg[k - 1][1] + seg[k][0]) / 2 * 30 + 0.5), frames)
