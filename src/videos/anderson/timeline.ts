// Lt. Francis Coleman Anderson: the Navy pilot who ditched with Clint Eastwood aboard (Sept 30, 1951), survived a catapult
// failure off USS Kearsarge (Oct 5, 1952), and vanished on a night mission over North Korea (Jan 28, 1953).
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
// "KEER-sarj" in say = Kearsarge; "Shmid" in say = Schmid; the caption shows the real spelling.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This Navy pilot went into the ocean twice and lived both times... then one night, he vanished.", show: "This Navy pilot went into the ocean twice and lived both times... then one night, he vanished." },
  { say: "The first time, his passenger was a hitchhiking soldier: Clint Eastwood.", show: "The first time, his passenger was a hitchhiking soldier: Clint Eastwood." },
  { say: "Out of fuel off California, he set the plane down on the sea, and both men made for shore in life rafts.", show: "Out of fuel off California, he set the plane down on the sea, and both men made for shore in life rafts." },
  { say: "The second time, a catapult failed as his plane left an aircraft carrier, and it went into the sea.", show: "The second time, a catapult failed as his plane left an aircraft carrier, and it went into the sea." },
  { say: "You see, his name was Francis Coleman Anderson, a Navy pilot from South Dakota.", show: "You see, his name was Francis Coleman Anderson, a Navy pilot from South Dakota." },
  { say: "That first crash was in September nineteen fifty-one. Waves pulled the two rafts apart, but both men reached land unhurt.", show: "That first crash was in September 1951. Waves pulled the two rafts apart, but both men reached land unhurt." },
  { say: "Eastwood went on to Hollywood. Anderson went to war.", show: "Eastwood went on to Hollywood. Anderson went to war." },
  { say: "A year later, he was flying Skyraiders off the aircraft carrier KEER-sarj, near Korea.", show: "A year later, he was flying Skyraiders off the aircraft carrier Kearsarge, near Korea." },
  { say: "When the catapult failed there, rescuers pulled him and his crewman out unharmed.", show: "When the catapult failed there, rescuers pulled him and his crewman out unharmed." },
  { say: "Then, on January twenty-eighth, nineteen fifty-three, he and his crewman, John Shmid, took off on a night attack over North Korea.", show: "Then, on January 28, 1953, he and his crewman, John Schmid, took off on a night attack over North Korea." },
  { say: "Their Skyraider never made it back to the ship.", show: "Their Skyraider never made it back to the ship." },
  { say: "Searchers found no wreck, and no trace of either man.", show: "Searchers found no wreck, and no trace of either man." },
  { say: "Eastwood lived to ninety-six. Anderson never came home.", show: "Eastwood lived to 96. Anderson never came home." },
  { say: "His name is on the Courts of the Missing in Hawaii, and the Defense Department still lists both men as unaccounted for.", show: "His name is on the Courts of the Missing in Hawaii, and the Defense Department still lists both men as unaccounted for." },
  { say: "The pilot who beat the sea twice has never been found.", show: "The pilot who beat the sea twice has never been found." },
  { say: "Do you think he ever will be?", show: "Do you think he ever will be?" },
];
// Word count (say): 227

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 4.96], [5.48, 8.56], [8.78, 12.82], [13.2, 16.68], [17.04, 20.98], [21.34, 24.36], [24.58, 26.82], [27.2, 29.6], [29.6, 33.46], [33.82, 37.28], [37.66, 42.88], [43.2, 44.98], [45.44, 47.86], [48.22, 50.86], [51.18, 55.9], [56.08, 58.52], [58.84, 59.7]];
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
