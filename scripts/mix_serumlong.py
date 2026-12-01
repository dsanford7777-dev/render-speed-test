# Serum Run long-form audio mix: voice + ducked music beds + a few effects anchored to the shot timeline.
# Output: public/serumlong/mix.m4a (voice + 8 s end card), -15 LUFS. Same YouTube Audio Library files as long-form #1.
#   python3 scripts/mix_serumlong.py   (run from the repo root after the timeline is aligned; needs npx tsx for the shot list)
import subprocess, numpy as np, json, re, math, os
SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = ROOT + "/public/molasseslong/audio/"
VOICE = ROOT + "/public/serumlong/voice.mp3"
_ts = open(ROOT + "/src/videos/serumlong/timeline.ts").read()
ST = json.loads(re.search(r"export const SEG_TIMES: \[number, number\]\[\] = (\[.*?\]);", _ts, re.S).group(1))
VOICE_END = math.ceil((ST[-1][1] + 0.6) * 30)
TOTAL = (VOICE_END + 8 * 30) / 30
# the shot list (start frame and spec name) straight from the timeline module
_js = 'import { SHOTS } from "' + ROOT + '/src/videos/serumlong/timeline"; console.log(JSON.stringify(SHOTS.map((s) => [s.g, s.a])));'
open("/tmp/sl_shots.ts", "w").write(_js)
subprocess.run(["npx", "esbuild", "/tmp/sl_shots.ts", "--bundle", "--platform=node", "--outfile=/tmp/sl_shots.js", "--log-level=error"], cwd=ROOT, check=True)
SHOTS = [(g, a / 30) for g, a in json.loads(subprocess.run(["node", "/tmp/sl_shots.js"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])]
def S0(seg): return ST[seg][0]
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def db(x): return 10 ** (x / 20)
N = int(TOTAL * SR)
voice = load(VOICE)[:N]
out_v = np.zeros((N, 2), np.float32); out_v[:len(voice)] = voice
music = np.zeros((N, 2), np.float32); sfx = np.zeros((N, 2), np.float32)
def place(buf, clip, t, gain_db=0.0, dur=None, fin=0.01, fout=0.15, src=0.0):
    c = clip[int(src * SR):]
    if dur is not None: c = c[:int(dur * SR)]
    c = c * db(gain_db); n = len(c)
    if n == 0: return
    env = np.ones(n, np.float32); a, b = int(fin * SR), int(fout * SR)
    if a: env[:min(a, n)] = np.linspace(0, 1, min(a, n))
    if b: env[-min(b, n):] *= np.linspace(1, 0, min(b, n))
    c = c * env[:, None]; i = int(t * SR)
    if i >= N: return
    m = min(n, N - i); buf[i:i + m] += c[:m]
M = {k: load(A + f"{k}.mp3") for k in ["m1_coldopen", "m2_history", "m3_warning", "m4_disaster", "m5_aftermath", "m6_court", "m7_ending"]}
S = {k: load(A + f"sfx_{k}.mp3") for k in ["whoosh", "impact", "paper", "stamp", "riser", "wind", "rumble", "creak_beam"]}
CH = {k: S0(i) for k, i in [("ch1", 3), ("ch2", 10), ("ch3", 13), ("ch4", 18), ("ch5", 24), ("ch6", 29), ("ch7", 35), ("ch8", 39), ("ch9", 44)]}
# a bold open; Nome iced in and the plan (history); Seppala (warning, building); the sea ice and the last leg (disaster:
# the storm); the newspaper dog (the court bed: weighing who deserved it); what happened next (aftermath); a warm close
BEDS = [("m1_coldopen", 0.0, CH["ch1"], -12, 0.2, 2.0, 0), ("m2_history", CH["ch1"], CH["ch4"], -12, 2.0, 2.5, 0),
        ("m3_warning", CH["ch4"], CH["ch5"], -13, 1.5, 2.5, 0), ("m4_disaster", CH["ch5"], CH["ch7"], -14, 1.5, 2.5, 0),
        ("m6_court", CH["ch7"], CH["ch8"], -13, 1.5, 2.5, 0), ("m5_aftermath", CH["ch8"], CH["ch9"], -13, 1.5, 2.5, 0), ("m7_ending", CH["ch9"], TOTAL, -10, 1.5, 4.0, 0)]
for k, a, b, g, fi, fo, src in BEDS: place(music, M[k], a, g, dur=b - a + fo * 0.5, fin=fi, fout=fo, src=src)
FX = {"title": ("stamp", -12, None), "dip": ("stamp", -12, None), "dipfacts": ("paper", -12, 1.5), "ordered": ("stamp", -12, None), "telegram": ("paper", -12, 1.5),
      "units": ("stamp", -12, None), "train": ("rumble", -14, 3.0), "route": ("whoosh", -14, None), "govno": ("stamp", -12, None), "nine": ("stamp", -12, None), "relaymap": ("whoosh", -14, None),
      "races": ("paper", -12, 1.5), "puppy": ("paper", -12, 1.5), "added": ("whoosh", -14, None), "shout": ("stamp", -12, None), "m170": ("stamp", -12, None), "shortcut": ("whoosh", -14, None),
      "stormWide": ("wind", -12, 4.0), "m85": ("stamp", -12, None), "cross2": ("wind", -12, 3.0), "later": ("creak_beam", -14, 2.5), "blew": ("rumble", -14, 2.0), "m84": ("stamp", -12, None), "m261": ("stamp", -12, None),
      "legmap": ("whoosh", -14, None), "blizzard": ("wind", -12, 3.0), "flip": ("impact", -11, None), "record": ("stamp", -12, None), "paperB": ("paper", -12, 1.5), "moviedeal": ("stamp", -12, None),
      "barely": ("stamp", -12, None), "names": ("paper", -12, 1.5), "dead": ("paper", -12, 1.5), "second": ("whoosh", -14, None), "cleveland": ("stamp", -12, None), "togoend": ("paper", -12, 1.5), "endq": ("whoosh", -13, None)}
seen = set()
for g, t in SHOTS:
    if g in FX and (g, round(t)) not in seen: seen.add((g, round(t))); k, gain, dur = FX[g]; place(sfx, S[k], t + 0.05, gain, dur=dur, fin=0.02, fout=0.5)
v = np.abs(out_v).max(axis=1); win = int(0.05 * SR)
env = np.convolve(v, np.ones(win) / win, mode="same"); speech = (env > 0.02).astype(np.float32)
k_att, k_rel = 1 - np.exp(-1 / (0.06 * SR)), 1 - np.exp(-1 / (0.4 * SR))
g = np.empty_like(speech); s = 0.0
for i in range(0, len(speech), 240):
    target = speech[i:i + 240].max(); s += ((k_att if target > s else k_rel) * 240) * (target - s); s = min(max(s, 0.0), 1.0); g[i:i + 240] = s
music *= (1.0 - g * (1 - db(-9)))[:, None]
mix = out_v + music + sfx; peak = float(np.abs(mix).max())
mix = np.tanh(mix * 1.1) / np.tanh(1.1) if peak > 0.98 else mix
mix = mix * (0.93 / max(0.93, float(np.abs(mix).max())))
os.makedirs("/tmp/slm", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "/tmp/slm/mix.wav"], input=mix.astype(np.float32).tobytes(), check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/slm/mix.wav", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", ROOT + "/public/serumlong/mix.m4a"], check=True)
sp = g > 0.9
def rms(x, m): return 20 * np.log10(np.sqrt((x[m] ** 2).mean()) + 1e-9)
print("total", round(TOTAL, 1), "peak", round(peak, 3), "voice", round(rms(out_v, sp), 1), "music under voice", round(rms(music, sp), 1), "music in gaps", round(rms(music, ~sp), 1), "fx", len(seen), "shots", len(SHOTS))
