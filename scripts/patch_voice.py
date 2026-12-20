"""Swap re-voiced lines into an already-rendered video's soundtrack, without re-rendering the picture.

usage: python scripts/patch_voice.py <rendered.mp4> <timeline.ts> <out mix.m4a> <seg>=<new take.mp3> [<seg>=<take> ...]

Made Dec 19 2026 to fix how the narrator said "AI" (now written "A.I." in `say`, see the shared spelling list).
For each listed segment of timeline.ts (index into SEG_TIMES): the old line is found in the rendered video's own
soundtrack (speech edges = the silences nearest the segment's SEG_TIMES start/end), cut out between the middles of
those silences, and replaced by the new take: its own pauses cut to 0.3 s (as align.yml does), time-fitted to the
old line's length (pitch kept), loudness-matched to the old line and limited. Everything else (other lines, music,
sponsor spot, subscribe slap) is the rendered audio untouched, so shots and captions stay in step.
The result is written as an .m4a for remux.yml (public/<composition lower case>/mix.m4a + remux.json).
"""
import json
import re
import subprocess
import sys
import tempfile

SR = 44100


def run(*a):
    return subprocess.run(a, check=True, capture_output=True, text=True)


def dur(p):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p).stdout)


def lufs(p, ss=None, to=None):
    args = ["ffmpeg", "-hide_banner", "-i", p] + (["-ss", str(ss), "-to", str(to)] if ss is not None else [])
    err = subprocess.run(args + ["-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(json.loads(err[err.rindex("{"):])["input_i"])


def atempo(t):
    out = []
    while t > 2.0:
        out.append("atempo=2.0"); t /= 2.0
    while t < 0.5:
        out.append("atempo=0.5"); t /= 0.5
    return ",".join(out + [f"atempo={t:.6f}"])


def silences(p, spec):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", f"silencedetect={spec}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(st, en + [dur(p)] * (len(st) - len(en))))


def main():
    video, timeline, out = sys.argv[1:4]
    jobs = sorted((int(a.split("=", 1)[0]), a.split("=", 1)[1]) for a in sys.argv[4:])
    seg = json.loads(re.search(r"SEG_TIMES[^=]*=\s*(\[\[.*?\]\]);", open(timeline).read(), re.S).group(1))
    tmp = tempfile.mkdtemp()
    run("ffmpeg", "-y", "-i", video, "-vn", "-ar", str(SR), "-ac", "1", f"{tmp}/a.wav")
    total = dur(f"{tmp}/a.wav")
    # strict first; a looser pass finds the short gaps between lines that run together
    sils = [silences(f"{tmp}/a.wav", "n=-40dB:d=0.12"), silences(f"{tmp}/a.wav", "n=-35dB:d=0.08")]

    def edge(t, start):
        # the silence nearest t (within 0.8 s); speech starts at its end / stops at its start
        near = []
        for sil in sils:
            near = near or [s for s in sil if s[0] - 0.8 <= t <= s[1] + 0.8]
        if not near:
            if start and t < 0.3:
                return 0.0, 0.0
            raise SystemExit(f"no silence near {t:.2f}s")
        s = min(near, key=lambda s: abs((s[1] if start else s[0]) - t))
        return ((s[0] + s[1]) / 2, s[1]) if start else (s[0], (s[0] + s[1]) / 2)

    pieces, pos = [], 0.0
    for k, (i, take) in enumerate(jobs):
        a, b = seg[i]
        ca, sa = edge(a, True)
        sb, cb = edge(b, False)
        if ca < pos - 1e-6:
            raise SystemExit(f"segment {i} overlaps the previous patch")
        target = lufs(f"{tmp}/a.wav", sa, sb)
        run("ffmpeg", "-y", "-i", take, "-ar", str(SR), "-ac", "1", "-af",
            "silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-35dB:detection=rms:stop_silence=0.3,"
            "silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse",
            f"{tmp}/c{k}.wav")
        t = dur(f"{tmp}/c{k}.wav") / (sb - sa)
        run("ffmpeg", "-y", "-i", f"{tmp}/c{k}.wav", "-af", atempo(t), f"{tmp}/f{k}.wav")
        gain = target - lufs(f"{tmp}/f{k}.wav")
        run("ffmpeg", "-y", "-i", f"{tmp}/f{k}.wav", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:level=disabled,apad=whole_dur={sb - sa:.5f},atrim=0:{sb - sa:.5f}", f"{tmp}/g{k}.wav")
        print(f"segment {i}: old line {sa:.2f}-{sb:.2f}s (cut {ca:.2f}-{cb:.2f}), new take tempo {t:.3f}, gain {gain:+.1f} dB")
        pieces += [("old", pos, ca), ("sil", ca, sa), ("new", k, None), ("sil", sb, cb)]
        pos = cb
    pieces.append(("old", pos, total))
    lst = []
    for j, (kind, a, b) in enumerate(pieces):
        p = f"{tmp}/p{j}.wav"
        if kind == "old":
            if b - a < 0.001:
                continue
            run("ffmpeg", "-y", "-i", f"{tmp}/a.wav", "-af", f"atrim={a:.5f}:{b:.5f},asetpts=PTS-STARTPTS", p)
        elif kind == "sil":
            if b - a < 0.001:
                continue
            run("ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-af", f"atrim=0:{b - a:.5f}", p)
        else:
            p = f"{tmp}/g{a}.wav"
        lst.append(f"file '{p}'")
    open(f"{tmp}/l.txt", "w").write("\n".join(lst))
    run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/l.txt", "-af", f"apad=whole_dur={total:.4f}",
        "-t", f"{total:.4f}", "-c:a", "aac", "-b:a", "256k", out)
    print(f"soundtrack {total:.3f}s -> {dur(out):.3f}s: {out}")


if __name__ == "__main__":
    main()
