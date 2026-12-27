# Background music and transition effects for a Short (Stage 10 of the Dec 9, 2026 workflow; Daniel, Dec 9: "yes background
# music"). Voice + one music bed ducked under the narration + a whoosh on every whip cut and a thud on every stamp, mastered
# to -14 LUFS. Output public/<folder>/mix.m4a, which render.yml uses in place of voice.mp3 when it is there.
#   node scripts/plancheck.mjs <folder>                      (writes public/<folder>/timing.json: cuts, whips, labels)
#   python3 scripts/mix_short.py <folder> [bed] [--out file] [--bed-db N]  (bed: one of BEDS below, default m2_history;
#   --bed-db: the bed's level before ducking, default -7. A loud bed sits only ~9-10 dB under the voice at -7 (fdny review 4);
#   lower it until the printed "MUSIC IS N dB UNDER THE VOICE" reads about 16; under 12 the script refuses the mix)
# Run it after the voice is aligned (public/<folder>/norender) and before render.json is pushed. Listen to it once.
# Music and effects: YouTube Audio Library (public/molasseslong/audio/CREDITS.md).
import json, os, subprocess, sys
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = ROOT + "/public/molasseslong/audio/"
BEDS = {  # what each bed suits
    "m1_coldopen": "eerie, a mystery", "m2_history": "curious, walking pace (default)", "m3_warning": "uneasy, a warning",
    "m4_disaster": "tense, a disaster", "m5_aftermath": "quiet, sad", "m6_court": "searching, an investigation", "m7_ending": "hopeful, warm",
}
_val = {"--out", "--bed-db"}
args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] not in _val]
bed_db = float(sys.argv[sys.argv.index("--bed-db") + 1]) if "--bed-db" in sys.argv else -7.0
if not args: sys.exit("usage: python3 scripts/mix_short.py <folder> [bed] [--out file] [--bed-db N]\nbeds: " + ", ".join(f"{k} ({v})" for k, v in BEDS.items()))
folder, bed = args[0], (args[1] if len(args) > 1 else "m2_history")
if bed not in BEDS: sys.exit(f"unknown bed {bed}; pick one of {', '.join(BEDS)}")
out_path = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else f"{ROOT}/public/{folder}/mix.m4a"
T = json.load(open(f"{ROOT}/public/{folder}/timing.json"))
FPS = T["fps"]; TOTAL = T["shots"][-1]["b"] / FPS; N = int(TOTAL * SR)

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def db(x): return 10 ** (x / 20)
def place(buf, clip, t, gain_db=0.0, dur=None, fin=0.01, fout=0.15):
    c = clip if dur is None else clip[:int(dur * SR)]
    c = c * db(gain_db); n = len(c)
    if n == 0: return
    env = np.ones(n, np.float32); a, b = min(int(fin * SR), n), min(int(fout * SR), n)
    if a: env[:a] = np.linspace(0, 1, a)
    if b: env[-b:] *= np.linspace(1, 0, b)
    i = int(t * SR)
    if i >= N: return
    m = min(n, N - i); buf[i:i + m] += (c * env[:, None])[:m]

voice = np.zeros((N, 2), np.float32); v = load(f"{ROOT}/public/{folder}/voice.mp3")[:N]; voice[:len(v)] = v
music = np.zeros((N, 2), np.float32); sfx = np.zeros((N, 2), np.float32)
# the bed: from frame 0 to the end, looped if it is shorter, faded in fast (the hook starts at once) and out over the end card
m = load(LIB + bed + ".mp3")
while len(m) < N: m = np.concatenate([m, m])
place(music, m, 0.0, bed_db, dur=TOTAL, fin=0.3, fout=2.5)
# transitions: a whoosh on each whip cut, a thud on each stamp as it slams in (never two within 0.4 s)
whoosh, thud = load(LIB + "sfx_whoosh.mp3"), load(LIB + "sfx_stamp.mp3")
hits = sorted([(s["a"] / FPS, "w") for s in T["shots"] if s.get("whip")] + [(l["f0"] / FPS, "s") for l in T["labels"] if l["kind"] == "stamp"])
last = -9.0; nfx = 0
for t, k in hits:
    if t - last < 0.4: continue
    last = t; nfx += 1
    if k == "w": place(sfx, whoosh, max(0.0, t - 0.08), -15, dur=0.7, fin=0.01, fout=0.3)
    else: place(sfx, thud, t + 0.03, -14, dur=0.6, fin=0.005, fout=0.3)
# duck the music under the voice: an envelope follower on the voice, music 9 dB down while he talks
a = np.abs(voice).max(axis=1); win = int(0.05 * SR)
env = np.convolve(a, np.ones(win) / win, mode="same"); speech = (env > 0.02).astype(np.float32)
k_att, k_rel = 1 - np.exp(-1 / (0.06 * SR)), 1 - np.exp(-1 / (0.4 * SR))
g = np.empty_like(speech); s = 0.0
for i in range(0, len(speech), 240):
    tgt = speech[i:i + 240].max(); s += ((k_att if tgt > s else k_rel) * 240) * (tgt - s); s = min(max(s, 0.0), 1.0); g[i:i + 240] = s
music *= (1.0 - g * (1 - db(-9)))[:, None]
mix = voice + music + sfx; peak = float(np.abs(mix).max())
if peak > 0.98: mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix * (0.93 / max(0.93, float(np.abs(mix).max())))
tmp = f"/tmp/mix_short_{folder}.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", tmp], input=mix.astype(np.float32).tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", out_path], check=True)
sp = g > 0.9
def rms(x, msk): return round(float(20 * np.log10(np.sqrt((x[msk] ** 2).mean()) + 1e-9)), 1) if msk.any() else None
vo, mu, mg = rms(voice, sp), rms(music, sp), rms(music, ~sp)
gap = round(vo - mu, 1) if vo is not None and mu is not None else None
print(f"{out_path}: {TOTAL:.1f} s, bed {bed} at {bed_db:g} dB, {nfx} effects; voice {vo} dB, music while he talks {mu} dB, music in gaps {mg} dB")
print(f"MUSIC IS {gap} dB UNDER THE VOICE (aim for about 16; it must be at least 12)")
# Hibbing, Dec 2026: a builder read "music under voice -14.6 dB" (an absolute level) as "14.6 dB under the voice" and
# raised the bed to +8 dB, so the music played louder than the narration on the published Short. Refuse that mix.
if gap is not None and gap < 12:
    os.remove(out_path)
    sys.exit(f"REFUSED: the music is only {gap} dB under the voice. Lower --bed-db (each dB lower = 1 dB more gap) and run again.")
