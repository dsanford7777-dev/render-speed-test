// NORAD Tracks Santa: a 1955 call meant for Santa reached CONAD (Col. Harry Shoup); nobody agrees how (misprint or misdial).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "A phone rang inside America's air defense command, and a small voice asked, \"Is this Santa Claus?\"", show: "A phone rang inside America's air defense command, and a small voice asked, \"Is this Santa Claus?\"" },
  { say: "You see, in nineteen fifty-five, a Sears ad in a Colorado Springs paper told kids to call Santa direct.", show: "You see, in 1955, a Sears ad in a Colorado Springs paper told kids to call Santa direct." },
  { say: "But the call reached Conn-add, the Continental Air Defense Command, watching the skies for a Soviet attack.", show: "But the call reached CONAD, the Continental Air Defense Command, watching the skies for a Soviet attack." },
  { say: "The colonel on duty, Harry Showp, thought it was a prank.", show: "The colonel on duty, Harry Shoup, thought it was a prank." },
  { say: "His family says it was a private line to the Pentagon, and the child started to cry.", show: "His family says it was a private line to the Pentagon, and the child started to cry." },
  { say: "In their telling, Showp played along. He went \"Ho, ho, ho,\" and asked if the child had been good.", show: "In their telling, Shoup played along. He went \"Ho, ho, ho,\" and asked if the child had been good." },
  { say: "They say more kids called, so he put airmen on the phones to play Santa.", show: "They say more kids called, so he put airmen on the phones to play Santa." },
  { say: "At Christmas, someone drew a sleigh on the glass board where Conn-add tracked unknown aircraft.", show: "At Christmas, someone drew a sleigh on the glass board where CONAD tracked unknown aircraft." },
  { say: "Instead of erasing it, his command told reporters it would track and guard Santa's sleigh.", show: "Instead of erasing it, his command told reporters it would track and guard Santa's sleigh." },
  { say: "In nineteen fifty-eight, a new American and Canadian command took over the job: NORAD.", show: "In 1958, a new American and Canadian command took over the job: NORAD." },
  { say: "But nobody agrees how that first call happened.", show: "But nobody agrees how that first call happened." },
  { say: "Some accounts say the paper misprinted the number. Others say one child simply misdialed.", show: "Some accounts say the paper misprinted the number. Others say one child simply misdialed." },
  { say: "Even the date is disputed: November thirtieth, or Christmas Eve.", show: "Even the date is disputed: November 30th, or Christmas Eve." },
  { say: "And here's the twist: the ad itself warned kids, \"Be sure and dial the correct number.\"", show: "And here's the twist: the ad itself warned kids, \"Be sure and dial the correct number.\"" },
  { say: "Every Christmas Eve, volunteers at NORAD still answer that call, telling kids where Santa is.", show: "Every Christmas Eve, volunteers at NORAD still answer that call, telling kids where Santa is." },
  { say: "So: misprint, or misdial? Which do you believe?", show: "So: misprint, or misdial? Which do you believe?" },
];
// Word count (say): 234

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
