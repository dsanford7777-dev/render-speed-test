"""Voice for a cut-down of the showdown episode: joins the cut's frame ranges of public/showdown/voice.mp3.
usage: python3 scripts/showdown_cut_voice.py <folder> <Name> [episode]     e.g. showdowngpt ShowdownGpt
episode (default showdown): the folder the cut comes from, e.g. covid for covidgrok CovidGrok covid
Reads RANGES from src/videos/<folder>/<Name>.tsx (and the shared ranges from src/videos/showdown/Cut.tsx), checks that
every join falls in a pause of the voice (measured on the sound itself), writes public/<folder>/voice.mp3."""
import json, pathlib, re, subprocess, sys
folder, name = sys.argv[1], sys.argv[2]
EP = sys.argv[3] if len(sys.argv) > 3 else "showdown"
FPS = 30
cut = pathlib.Path(f"src/videos/{EP}/Cut.tsx").read_text()
shared = {m.group(1): json.loads(m.group(2)) for m in re.finditer(r"export const (\w+): Range\[\] = (\[\[.*?\]\]);", cut)}
src = pathlib.Path(f"src/videos/{folder}/{name}.tsx").read_text()
expr = re.search(r"export const RANGES: Range\[\] = \[(.*)\];", src).group(1)
expr = re.sub(r"\.\.\.(\w+)", lambda m: json.dumps(shared[m.group(1)])[1:-1], expr)
ranges = json.loads("[" + expr + "]")
tl = pathlib.Path(f"src/videos/{EP}/timeline.ts").read_text()
words = json.loads(re.search(r"export const WORDS: Word\[\] \| null = (\[.*?\]);", tl, re.S).group(1))
# Sound trims per range (seconds): the aligned word times are up to 0.1 s off the sound, so a few joins take a
# little more or less sound than their frames. pre: start that much earlier (mixed over the pause before it);
# post: end that much later (negative: stop early, before the next word's first sound).
TRIM = {(208, 323): (0, -0.05), (0, 323): (0, -0.05), (4359, 4541): (0.18, 0), (2341, 2483): (0, -0.02), (2483, 2954): (0.02, -0.12),
        (405, 1541): (0, -0.06), (3830, 4075): (0, -0.14),
        # showdown2 (the new format: parts reordered, no fine print, ends on the question)
        (0, 1541): (0, -0.06), (1541, 2341): (0.06, 0), (2341, 2954): (0, -0.12), (2954, 3590): (0.12, -0.06), (3590, 3830): (0.06, 0),
        (4127, 4359): (0, -0.2), (4359, 4445): (0.2, 0),
        # covid shorts (frames of public/covid/voice.mp3)
        (1098, 1793): (0, -0.13), (1793, 2426): (0.15, 0), (2426, 2981): (0.02, -0.05), (2981, 3641): (0.07, 0), (4410, 4509): (0.01, 0), (4410, 4584): (0.01, 0)}
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"public/{EP}/voice.mp3", "-f", "s16le", "-ac", "1", "-ar", "22050", "-"], capture_output=True, check=True).stdout
import struct, math
smp = struct.unpack("<%dh" % (len(raw) // 2), raw)
def rms(t0, t1):
    a, b = max(0, int(t0 * 22050)), min(len(smp), int(t1 * 22050))
    return math.sqrt(sum(x * x for x in smp[a:b]) / max(1, b - a)) if b > a else 0.0
total = sum(r[1] - r[0] for r in ranges)
fc, labels, at, bad = "", "", 0.0, 0
for i, r in enumerate(ranges):
    a, b = r[0], r[1]
    pre, post = TRIM.get((a, b), (0, 0))
    if i == 0: pre = 0
    t0, t1 = a / FPS - pre, min(b / FPS + post, len(smp) / 22050)
    l0, l1 = rms(t0, t0 + 0.02), rms(t1 - 0.02, t1)
    ok = (l0 < 150 or t0 == 0) and l1 < 150
    bad += 0 if ok else 1
    print(f"  range {a}-{b}: sound {t0:.2f}-{t1:.2f} s, level at start {l0:.0f}, at end {l1:.0f}" + ("" if ok else "   NOT IN A PAUSE"))
    d = t1 - t0
    fc += f"[0:a]atrim={t0:.4f}:{t1:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d - 0.02:.4f}:d=0.02,adelay={max(0, round((at - pre) * 1000))}:all=1[a{i}];"
    labels += f"[a{i}]"
    at += (b - a) / FPS
if bad: sys.exit("a join is not in a pause of the voice")
out = pathlib.Path(f"public/{folder}"); out.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"public/{EP}/voice.mp3", "-filter_complex", f"{fc}{labels}amix=inputs={len(ranges)}:duration=longest:normalize=0[o]",
                "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "192k", str(out / "voice.mp3")], check=True)
print(f"{folder}: {len(ranges)} ranges, {total} frames = {total / FPS:.2f} s -> {out / 'voice.mp3'}")
