// Desmond Doss (Paradox Town Short #28): the medic who would not carry a weapon and lowered about 75 wounded men off the Maeda Escarpment, Okinawa, May 1945.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This soldier refused to touch a gun... and then saved seventy-five men off a single cliff.", show: "This soldier refused to touch a gun... and then saved 75 men off a single cliff." },
  { say: "You see, Desmond Doss was a Seventh-day Adventist from Virginia.", show: "You see, Desmond Doss was a Seventh-day Adventist from Virginia." },
  { say: "He entered the Army in nineteen forty-two as a medic, and swore he would never carry a weapon.", show: "He entered the Army in 1942 as a medic, and swore he would never carry a weapon." },
  { say: "The other soldiers hated it. They threw shoes at him while he prayed.", show: "The other soldiers hated it. They threw shoes at him while he prayed." },
  { say: "His officers tried to get him discharged.", show: "His officers tried to get him discharged." },
  { say: "His own captain, Jack Glover, tried to have him transferred.", show: "His own captain, Jack Glover, tried to have him transferred." },
  { say: "Then came Okinawa. May, nineteen forty-five.", show: "Then came Okinawa. May, 1945." },
  { say: "His battalion attacked a four-hundred-foot escarpment the soldiers called Hacksaw Ridge.", show: "His battalion attacked a 400-foot escarpment the soldiers called Hacksaw Ridge." },
  { say: "At the top, the fire was so heavy that the order came down: retreat.", show: "At the top, the fire was so heavy that the order came down: retreat." },
  { say: "Everyone who could climb down, did.", show: "Everyone who could climb down, did." },
  { say: "About seventy-five wounded men were left up there. And one medic. Doss stayed.", show: "About 75 wounded men were left up there. And one medic. Doss stayed." },
  { say: "With no weapon, under fire, he dragged each man to the edge, tied him into a rope sling, and lowered him down the cliff. Alone.", show: "With no weapon, under fire, he dragged each man to the edge, tied him into a rope sling, and lowered him down the cliff. Alone." },
  { say: "And every time, he prayed the same thing: Lord, help me get one more.", show: "And every time, he prayed the same thing: Lord, help me get one more." },
  { say: "Hours later, they were all down.", show: "Hours later, they were all down." },
  { say: "And one of the men he saved on Okinawa... was Captain Glover.", show: "And one of the men he saved on Okinawa... was Captain Glover." },
  { say: "That October, President Truman gave him the Medal of Honor.", show: "That October, President Truman gave him the Medal of Honor." },
  { say: "The first ever given to a conscientious objector.", show: "The first ever given to a conscientious objector." },
  { say: "But here's the twist. Nobody knows how many men he really saved.", show: "But here's the twist. Nobody knows how many men he really saved." },
  { say: "The Army said a hundred. Doss said fifty.", show: "The Army said 100. Doss said 50." },
  { say: "So they split the difference... and wrote down seventy-five.", show: "So they split the difference... and wrote down 75." },
  { say: "So... who do you believe? The Army, or the man who was there?", show: "So... who do you believe? The Army, or the man who was there?" },
];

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
