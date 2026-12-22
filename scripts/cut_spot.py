#!/usr/bin/env python3
"""Cut the sponsor spot out of a rendered episode, without a new render.

    python3 scripts/cut_spot.py <rendered.mp4> <at> <len> <out.mp4>

<at> and <len> are the frames of the episode's sponsorBreak(...) (src/videos/shared/SponsorSpot.tsx):
at = round((SEG_TIMES[before-1][1] + SEG_TIMES[before][0]) / 2 * 30), len = its 4th argument. SponsorBreak inserts
exactly those frames and the episode goes on from the frame it stopped at, so removing [at, at + len) from picture
and sound gives back the episode without the spot. Everything after it (subscribe slap included) moves up together.
"""
import subprocess
import sys

FPS = 30


def frames(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames",
                          "-of", "csv=p=0", p], capture_output=True, text=True, check=True).stdout
    return int(out.strip().strip(","))


def main():
    if len(sys.argv) != 5:
        raise SystemExit(__doc__)
    src, at, n, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    total = frames(src)
    if not 0 < at < at + n < total:
        raise SystemExit(f"the spot ({at} + {n}) is not inside the video ({total} frames)")
    a, b = at / FPS, (at + n) / FPS
    fc = (f"[0:v]select='not(between(n,{at},{at + n - 1}))',setpts=N/({FPS}*TB)[v];"
          f"[0:a]asplit[x][y];[x]atrim=0:{a:.6f},asetpts=PTS-STARTPTS[p];"
          f"[y]atrim={b:.6f},asetpts=PTS-STARTPTS[q];[p][q]concat=n=2:v=0:a=1[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                    "-r", str(FPS), "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
                    "-color_range", "tv", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1",
                    "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out], check=True)
    got = frames(out)
    if got != total - n:
        raise SystemExit(f"{out} has {got} frames, expected {total - n}")
    print(f"{src}: {total} -> {got} frames, cut {a:.2f}-{b:.2f} s: {out}")


if __name__ == "__main__":
    main()
