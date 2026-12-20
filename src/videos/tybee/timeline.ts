// The lost Mark 15 hydrogen bomb in Wassaw Sound off Tybee Island, Georgia (Feb 5, 1958), and why the Air Force left it.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
// "Wah-saw" in say = Wassaw (said WAH-saw); the caption shows the real spelling.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "There's a hydrogen bomb in the mud off a Georgia beach... and the Air Force chose to leave it.", show: "There's a hydrogen bomb in the mud off a Georgia beach... and the Air Force chose to leave it." },
  { say: "You see, one winter night in nineteen fifty-eight, a B-forty-seven bomber on a practice mission carried a Mark fifteen.", show: "You see, one winter night in 1958, a B-47 bomber on a practice mission carried a Mark 15." },
  { say: "A fighter jet on a training flight clipped its wing.", show: "A fighter jet on a training flight clipped its wing." },
  { say: "The fighter pilot ejected and survived.", show: "The fighter pilot ejected and survived." },
  { say: "Pilot Howard Richardson had a crippled plane and almost four tons of bomb.", show: "Pilot Howard Richardson had a crippled plane and almost four tons of bomb." },
  { say: "He feared it would tear through the plane on landing.", show: "He feared it would tear through the plane on landing." },
  { say: "So over Wah-saw Sound, off Tybee Island, he let it go.", show: "So over Wassaw Sound, off Tybee Island, he let it go." },
  { say: "He landed the bomber in Savannah and won the Distinguished Flying Cross.", show: "He landed the bomber in Savannah and won the Distinguished Flying Cross." },
  { say: "About a hundred Navy men searched with hand-held sonar for nearly ten weeks.", show: "About 100 Navy men searched with hand-held sonar for nearly 10 weeks." },
  { say: "The bomb was declared irretrievably lost.", show: "The bomb was declared irretrievably lost." },
  { say: "It's probably buried up to fifteen feet in silt.", show: "It's probably buried up to 15 feet in silt." },
  { say: "Here's the strange part: two official papers disagree on what's inside.", show: "Here's the strange part: two official papers disagree on what's inside." },
  { say: "The pilot's receipt for the bomb has the word \"simulated\" written on it.", show: "The pilot's receipt for the bomb has the word \"simulated\" written on it." },
  { say: "The Air Force says no nuclear capsule was on board, so it can't go nuclear.", show: "The Air Force says no nuclear capsule was on board, so it can't go nuclear." },
  { say: "But in nineteen sixty-six, a Pentagon official wrote to Congress that it was a complete weapon, capsule and all.", show: "But in 1966, a Pentagon official wrote to Congress that it was a complete weapon, capsule and all." },
  { say: "He reportedly later said he'd been mistaken.", show: "He reportedly later said he'd been mistaken." },
  { say: "In two thousand four, a retired pilot's radiation detectors found unusual radiation in the sound.", show: "In 2004, a retired pilot's radiation detectors found unusual radiation in the sound." },
  { say: "The Air Force traced it to natural minerals.", show: "The Air Force traced it to natural minerals." },
  { say: "Dud or not, it's still down there.", show: "Dud or not, it's still down there." },
  { say: "Should they dig it up, or leave it alone?", show: "Should they dig it up, or leave it alone?" },
];
// Word count (say): 238

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film runs on 100 frames past it into the loop shot, where the subscribe card plays */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 100;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = null;
// __END_WORDS__
export const words = (): Word[] => {
  if (WORDS) return WORDS;
  const out: Word[] = [];
  SEGMENTS.forEach((sg, i) => {
    const [a, b] = SEG_TIMES[i], ws = sg.show.split(/\s+/).filter(Boolean);
    const wt = ws.map((w) => 1.2 + w.replace(/[^\w]/g, "").length * (/^\d/.test(w) ? 0.9 : 0.35) + (/[.,?!:]$/.test(w) ? 0.8 : 0));
    const sum = wt.reduce((x, y) => x + y, 0);
    let t = a;
    ws.forEach((w, k) => { const d = ((b - a) * wt[k]) / sum; out.push({ w, s: t, e: t + d, seg: i }); t += d; });
  });
  return out;
};
/** frame of a word's onset inside a segment (first match of `w`, case-insensitive), for cuts and reaction timing */
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
export const wordAt = (seg: number, w: string, fallbackU = 0.5) => {
  const ws = words().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
