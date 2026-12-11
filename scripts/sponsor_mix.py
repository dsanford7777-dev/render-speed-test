"""Splice a sponsor spot into an episode's soundtrack and print where the spot goes.
Usage: python3 scripts/sponsor_mix.py <Composition> <sponsor id> <segment> <tempo>
  segment: the spot goes in the pause before this segment of src/videos/<comp>/timeline.ts (the reveal)
  tempo:   the episode voice's tempo from its align run ("tempo 1.119..." in the Align log), so the sponsor line
           is read at the same speed as the narration
Reads public/<comp>/voice.mp3 and public/sponsors/<id>/line.mp3 (the raw ElevenLabs take) and writes
public/<comp>/mix.m4a: the voice up to the spot, the line (pauses tightened, sped up and loudness-matched the same
way align.yml treats a voice) starting 3 frames into the spot with 0.25 s after it, so the narration runs straight on into the reveal, then the rest of the
voice. render.yml muxes mix.m4a in place of voice.mp3 when it exists.
Prints `at len`: put them in the composition as sponsorBreak("<id>", SEG_TIMES, <segment>, <len>) (at is computed
there the same way). Run again whenever align rewrites SEG_TIMES. Needs ffmpeg."""
import json, math, pathlib, re, subprocess, sys, tempfile
comp, sid, k, tempo = sys.argv[1].lower(), sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
FPS, LEAD, TAIL = 30, 3, 0.25   # LEAD = LINE_LEAD in sponsors.ts; no dead pause after the line (Daniel, Dec 10)
tl = (pathlib.Path("src/videos") / comp / "timeline.ts").read_text()
seg = json.loads(re.search(r"export const SEG_TIMES: \[number, number\]\[\] = (\[.*?\]);", tl, re.S).group(1))
if not 1 <= k < len(seg):
    sys.exit("the spot needs a segment before and after it")
at = math.floor((seg[k - 1][1] + seg[k][0]) / 2 * FPS + 0.5)   # = Math.round in sponsorBreak()
voice = pathlib.Path("public") / comp / "voice.mp3"
line = pathlib.Path("public/sponsors") / sid / "line.mp3"
out = pathlib.Path("public") / comp / "mix.m4a"
for p in (voice, line):
    if not p.exists():
        sys.exit(f"missing {p}")
dur = lambda p: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))
with tempfile.TemporaryDirectory() as tmp:
    fitted = pathlib.Path(tmp) / "line.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(line), "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.3:stop_threshold=-35dB:"
                    f"detection=rms:stop_silence=0.3,atempo={tempo},loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1", str(fitted)], check=True)
    d = dur(fitted)
    ln = math.ceil((LEAD / FPS + d + TAIL) * FPS)
    a, gap = at / FPS, ln / FPS
    fc = (f"[0:a]atrim=0:{a},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[v1];"
          f"[0:a]atrim=start={a},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[v2];"
          f"[1:a]aresample=44100,aformat=channel_layouts=mono,adelay={round(LEAD / FPS * 1000)},apad,atrim=0:{gap}[s];"
          f"[v1][s][v2]concat=n=3:v=0:a=1[out]")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(voice), "-i", str(fitted), "-filter_complex", fc,
                    "-map", "[out]", "-c:a", "aac", "-b:a", "192k", str(out)], check=True)
print(f"{out}: {dur(out):.2f} s (voice {dur(voice):.2f} s; spot {a:.2f}-{a + gap:.2f} s, line {d:.2f} s at tempo {tempo})", file=sys.stderr)
print(at, ln)
