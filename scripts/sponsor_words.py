"""Caption timings for a sponsor line (the spot's captions, SponsorSpot.tsx).
Usage: python3 scripts/sponsor_words.py <sponsor id>
Reads public/sponsors/<id>/line.mp3, trims it exactly as scripts/sponsor_mix.py does (at tempo 1), finds the speech
and its pauses with ffmpeg, and spreads the words of the sponsor's `say` (sponsors.ts) over it: phrase by phrase when
the pauses match the commas, else over the whole line, each word weighted by its letters. An estimate (no speech
recogniser runs here), good to a word or so. Prints the `words` array to paste into sponsors.ts. Needs ffmpeg."""
import json, pathlib, re, subprocess, sys, tempfile
sid = sys.argv[1]
src = pathlib.Path("src/videos/shared/sponsors.ts").read_text()
block = src[src.index(f"  {sid}: {{"):]
say = re.search(r'say: "([^"]+)"', block).group(1)
line = pathlib.Path("public/sponsors") / sid / "line.mp3"
TRIM = ("silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.3:stop_threshold=-35dB:"
        "detection=rms:stop_silence=0.3")   # = sponsor_mix.py, without the tempo and loudness steps
with tempfile.TemporaryDirectory() as tmp:
    w = pathlib.Path(tmp) / "l.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(line), "-af", TRIM, "-ar", "44100", "-ac", "1", str(w)], check=True)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(w)]))
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(w), "-af", "silencedetect=n=-35dB:d=0.12", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
s0 = sil[0][1] if sil and sil[0][0] <= 0.02 else 0.0
s1 = sil[-1][0] if sil and sil[-1][1] >= dur - 0.02 else dur
inner = [(a, b) for a, b in sil if a > s0 + 0.05 and b < s1 - 0.05]
phrases = [p.split() for p in re.split(r"(?<=,)\s+", say)]
if len(inner) == len(phrases) - 1:
    spans, cur = [], s0
    for a, b in inner:
        spans.append((cur, a)); cur = b
    spans.append((cur, s1))
else:
    print(f"note: {len(inner)} pauses for {len(phrases) - 1} commas: spreading over the whole line", file=sys.stderr)
    phrases, spans = [say.split()], [(s0, s1)]
out = []
for ws, (a, b) in zip(phrases, spans):
    wt = [len(re.sub(r"[^\w]", "", x)) + 1.5 for x in ws]
    t = a
    for x, k in zip(ws, wt):
        d = (b - a) * k / sum(wt)
        out.append([x, round(t, 2), round(t + d, 2)]); t += d
print(f"{sid}: speech {s0:.2f}-{s1:.2f} s of {dur:.2f} s, {len(inner)} pauses", file=sys.stderr)
print("words: " + json.dumps(out) + ",")
