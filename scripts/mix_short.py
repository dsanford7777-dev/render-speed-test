# Background music and transition effects for a Short (Stage 10 of the Dec 9, 2026 workflow; Daniel, Dec 9: "yes background
# music"). Voice + one music bed ducked under the narration + a whoosh on every whip cut and a thud on every stamp, mastered
# to -14 LUFS. Output public/<folder>/mix.m4a, which render.yml uses in place of voice.mp3 when it is there.
#   node scripts/plancheck.mjs <folder>                      (writes public/<folder>/timing.json: cuts, whips, labels)
#   python3 scripts/mix_short.py <folder> [bed] [--out file] [--bed-db N] [--sfx-dir DIR] [--no-scene]  (bed: one of BEDS below, default m2_history;
#   --bed-db: the bed's level before ducking, default -7. A loud bed sits only ~9-10 dB under the voice at -7 (fdny review 4);
#   lower it until the printed "MUSIC IS N dB UNDER THE VOICE" reads about 16; under 12 the script refuses the mix)
# Run it after the voice is aligned (public/<folder>/norender) and before render.json is pushed. Listen to it once.
# Music and effects: YouTube Audio Library (public/molasseslong/audio/CREDITS.md).
# Scene sounds (Daniel, Dec 31 2026: "Yes, add scene sounds", for the long-forms): if public/<folder>/scene.json exists, its
# cues are laid on top of the bed and the cut effects, ducked under the voice like the music. Without scene.json (or with
# --no-scene) the mix is exactly what it was before. scene.json is a list of cues:
#   {"sound": "fire_crackle", "shot": "fires", "to": "machines", "offset": 0, "dur": 4.5, "gain": -22, "loop": true}
#   sound: public/sfx/<sound>.mp3 (the shared library; public/sfx/NEEDED.json lists what each one is; --sfx-dir DIR for another)
#   shot: a shot name ("g") from timing.json, or "t": seconds from the start instead; "to": optional last shot of a run
#   offset: seconds into the shot (default 0); dur: seconds (default: to the end of the shot, or of "to", for a loop;
#   the clip's own length for a one-shot); gain: dB (default -23, keep it about -20 to -26); loop: true for an ambience
#   (repeated with a crossfade, faded in and out over 0.3 s at the shot edges), false for a one-shot (plays once).
#   A cue whose file is missing is skipped and listed; the script prints how many cues it placed.
import json, os, subprocess, sys
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = ROOT + "/public/molasseslong/audio/"
BEDS = {  # what each bed suits
    "m1_coldopen": "eerie, a mystery", "m2_history": "curious, walking pace (default)", "m3_warning": "uneasy, a warning",
    "m4_disaster": "tense, a disaster", "m5_aftermath": "quiet, sad", "m6_court": "searching, an investigation", "m7_ending": "hopeful, warm",
}
_val = {"--out", "--bed-db", "--sfx-dir"}
args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] not in _val]
bed_db = float(sys.argv[sys.argv.index("--bed-db") + 1]) if "--bed-db" in sys.argv else -7.0
if not args: sys.exit("usage: python3 scripts/mix_short.py <folder> [bed] [--out file] [--bed-db N] [--sfx-dir DIR] [--no-scene]\nbeds: " + ", ".join(f"{k} ({v})" for k, v in BEDS.items()))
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
# trim the bed's silent head and tail, so a loop never leaves a hole in the music (Crater, Dec 31: m2_history starts with
# 0.72 s of silence, and the third pass of the loop put 0.3 s of dead air in a pause of the voice)
loud = np.nonzero(np.abs(m).max(axis=1) > db(-60))[0]
if len(loud): m = m[loud[0]:loud[-1] + 1]
xf = int(1.0 * SR); one = m
while len(m) < N:
    ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
    m = np.concatenate([m[:-xf], m[-xf:] * (1 - ramp) + one[:xf] * ramp, one[xf:]])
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
# scene sounds from public/<folder>/scene.json (see the top): each cue is built here and ducked and added after the voice
# envelope exists; nothing below changes when there is no scene.json
scene_path = f"{ROOT}/public/{folder}/scene.json"
SFX_DIR = (sys.argv[sys.argv.index("--sfx-dir") + 1] if "--sfx-dir" in sys.argv else ROOT + "/public/sfx").rstrip("/") + "/"
cues = []; missing = []; bad = []
if os.path.exists(scene_path) and "--no-scene" not in sys.argv:
    shot_at = {s["g"]: s for s in T["shots"]}; clips = {}
    def shot_of(t):  # the shot playing at t seconds
        return next((s for s in T["shots"] if s["a"] / FPS <= t < s["b"] / FPS), T["shots"][-1])
    def looped(clip, n, xf=int(0.25 * SR)):  # repeat a clip to n samples, crossfading each seam
        if len(clip) <= 2 * xf: xf = len(clip) // 4
        out = clip.copy(); ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None] if xf else None
        while len(out) < n:
            if xf: out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + clip[:xf] * ramp, clip[xf:]])
            else: out = np.concatenate([out, clip])
        return out[:n]
    for k, c in enumerate(json.load(open(scene_path))):
        name = c.get("sound"); loop = bool(c.get("loop", False)); gain = float(c.get("gain", -23))
        if "shot" in c:
            if c["shot"] not in shot_at or ("to" in c and c["to"] not in shot_at):
                bad.append(f"cue {k + 1} ({name}): no shot {c['shot'] if c['shot'] not in shot_at else c['to']} in timing.json"); continue
            s0 = shot_at[c["shot"]]; end = shot_at[c.get("to", c["shot"])]["b"] / FPS
            t0 = s0["a"] / FPS + float(c.get("offset", 0))
        elif "t" in c:
            t0 = float(c["t"]) + float(c.get("offset", 0)); end = shot_of(t0)["b"] / FPS
        else:
            bad.append(f"cue {k + 1} ({name}): needs \"shot\" or \"t\""); continue
        f = SFX_DIR + f"{name}.mp3"
        if not os.path.exists(f):
            if name not in missing: missing.append(name)
            continue
        if name not in clips: clips[name] = load(f)
        clip = clips[name]
        dur = float(c["dur"]) if "dur" in c else (end - t0 if loop else len(clip) / SR)
        n = min(int(dur * SR), N - int(t0 * SR))
        if n <= 0: bad.append(f"cue {k + 1} ({name}): starts after the end"); continue
        if loop: sig = looped(clip, n); fin = fout = 0.3
        else: sig = clip[:n]; fin, fout = 0.005, (0.3 if len(clip) > n else 0.05)
        sig = sig * db(gain); m = len(sig); env = np.ones(m, np.float32)
        a, b = min(int(fin * SR), m // 2), min(int(fout * SR), m // 2)
        if a: env[:a] = np.linspace(0, 1, a)
        if b: env[-b:] *= np.linspace(1, 0, b)
        cues.append((int(t0 * SR), (sig * env[:, None]).astype(np.float32), name, c.get("shot", f"t={t0:.1f}")))
# duck the music under the voice: an envelope follower on the voice, music 9 dB down while he talks
a = np.abs(voice).max(axis=1); win = int(0.05 * SR)
env = np.convolve(a, np.ones(win) / win, mode="same"); speech = (env > 0.02).astype(np.float32)
k_att, k_rel = 1 - np.exp(-1 / (0.06 * SR)), 1 - np.exp(-1 / (0.4 * SR))
g = np.empty_like(speech); s = 0.0
for i in range(0, len(speech), 240):
    tgt = speech[i:i + 240].max(); s += ((k_att if tgt > s else k_rel) * 240) * (tgt - s); s = min(max(s, 0.0), 1.0); g[i:i + 240] = s
music *= (1.0 - g * (1 - db(-9)))[:, None]
scene = None; worst = []
if cues or missing or bad:
    # the scene sounds duck under the voice like the music (9 dB), and each cue's level while he talks is checked
    duck = (1.0 - g * (1 - db(-9)))
    scene = np.zeros((N, 2), np.float32)
    for i, sig, name, where in cues:
        m = min(len(sig), N - i); sig = sig[:m] * duck[i:i + m, None]; scene[i:i + m] += sig
        msk = g[i:i + m] > 0.9
        if msk.any():
            vv = float(20 * np.log10(np.sqrt((voice[i:i + m][msk] ** 2).mean()) + 1e-9))
            ss = float(20 * np.log10(np.sqrt((sig[msk] ** 2).mean()) + 1e-9)); worst.append((round(vv - ss, 1), name, where))
mix = voice + music + sfx
if scene is not None: mix = mix + scene
peak = float(np.abs(mix).max())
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
if scene is not None:
    print(f"scene sounds: {len(cues)} cues placed from {scene_path}" + (f", {len(missing)} sounds missing from {SFX_DIR}: {', '.join(missing)}" if missing else ""))
    for b_ in bad: print("  SKIPPED " + b_)
    if worst:
        worst.sort(); print(f"SCENE SOUNDS ARE AT LEAST {worst[0][0]} dB UNDER THE VOICE while he talks (loudest: {worst[0][1]} on {worst[0][2]}; aim for 18 or more)")
        for gp, nm, wh in worst:
            if gp < 15: print(f"  TOO LOUD: {nm} on {wh} is only {gp} dB under the voice; lower its gain in scene.json")
# Hibbing, Dec 2026: a builder read "music under voice -14.6 dB" (an absolute level) as "14.6 dB under the voice" and
# raised the bed to +8 dB, so the music played louder than the narration on the published Short. Refuse that mix.
if gap is not None and gap < 12:
    os.remove(out_path)
    sys.exit(f"REFUSED: the music is only {gap} dB under the voice. Lower --bed-db (each dB lower = 1 dB more gap) and run again.")
