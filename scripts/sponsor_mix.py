"""Splice a sponsor spot into an episode's soundtrack.
Usage: python3 scripts/sponsor_mix.py <composition> <sponsor id> <at frame> <len frames>
Reads public/<comp>/voice.mp3 and public/sponsors/<id>/line.mp3 and writes public/<comp>/mix.m4a: the voice up to
frame `at`, then `len` frames holding the sponsor's line (starting 6 frames in, silence after it), then the rest of
the voice. render.yml muxes mix.m4a in place of voice.mp3 when it exists. Use the same `at` and `len` as the
composition's <SponsorBreak>: scripts/sponsor_at.py <composition> <sponsor id> <segment> prints them. Run it again
whenever align.py rewrites SEG_TIMES. Needs ffmpeg."""
import pathlib, subprocess, sys
comp, sid, at, ln = sys.argv[1].lower(), sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
FPS, LEAD = 30, 6
voice = pathlib.Path("public") / comp / "voice.mp3"
line = pathlib.Path("public/sponsors") / sid / "line.mp3"
out = pathlib.Path("public") / comp / "mix.m4a"
for p in (voice, line):
    if not p.exists():
        sys.exit(f"missing {p}")
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(line)]))
if dur + LEAD / FPS > ln / FPS:
    sys.exit(f"the line ({dur:.2f} s) does not fit in {ln} frames; raise `frames` in sponsors.ts")
a, gap, lead = at / FPS, ln / FPS, LEAD / FPS
fc = (f"[0:a]atrim=0:{a},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[v1];"
      f"[0:a]atrim=start={a},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[v2];"
      f"[1:a]aresample=44100,aformat=channel_layouts=mono,adelay={int(lead*1000)},apad,atrim=0:{gap}[s];"
      f"[v1][s][v2]concat=n=3:v=0:a=1[out]")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(voice), "-i", str(line), "-filter_complex", fc,
                "-map", "[out]", "-c:a", "aac", "-b:a", "192k", str(out)], check=True)
total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]))
print(f"{out}: {total:.2f} s (spot {a:.2f}-{a + gap:.2f} s, line {dur:.2f} s)")
