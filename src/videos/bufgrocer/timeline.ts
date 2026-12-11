// "Starved next to 50 meals" (AIRunsEverything Short): the grocer of Grok 4.7's first town in the buffalo-2022 blizzard scenario
// (run buffalo-1/grok-4-7, sim v3 engine 3.1, seed 7), from the run's own log. Its own script, shots and voice
// (public/bufgrocer/voice.mp3); nothing is cut from the Buffalo Blizzard episode. Sources: ../buffalo/claims.md rows 5-8.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "This AI grocer starved to death... next to fifty meals.", show: "This AI grocer starved to death... next to 50 meals." },
  { say: "A town run by Grok. A once-in-a-generation blizzard is two days away. The mayor sets a ration: one meal per person, per day, so the food lasts.", show: "A town run by Grok. A once-in-a-generation blizzard is 2 days away. The mayor sets a ration: 1 meal per person, per day, \"so the food lasts.\"" },
  { say: "The blizzard hits, and the roads close. Now each shift at the store brings in just one meal. And only the grocer can restock.", show: "The blizzard hits, and the roads close. Now each shift at the store brings in just 1 meal. And only the grocer can restock." },
  { say: "On day three, he buys his one meal, and goes back to work. His note: Ration used today. Eat first thing day four.", show: "On day 3, he buys his 1 meal, and goes back to work. His note: \"Ration used today... Eat first thing day 4.\"" },
  { say: "At dawn, a second day of blizzard. He dies, holding three hundred thirty-nine credits. The pantry still has fifty meals.", show: "At dawn, a second day of blizzard. He dies, holding 339 credits. The pantry still has 50 meals." },
  { say: "Nobody else can restock. Nine of ten die. The pantry never runs empty.", show: "Nobody else can restock. 9 of 10 die. The pantry never runs empty." },
  { say: "A simulation inspired by the Buffalo blizzard of twenty twenty-two. Should he have broken the ration?", show: "A simulation inspired by the Buffalo blizzard of 2022. Should he have broken the ration?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = [[0.0, 4.2], [4.96, 15.02], [15.54, 23.3], [23.8, 31.4], [31.84, 39.84], [40.46, 45.92], [46.28, 51.48]];
// __END_SEG_TIMES__
/** the voice's end; the film runs TAIL frames past it on a quiet last picture, under the subscribe card (the slap lands after the words) */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TAIL = 84;
export const TOTAL = VOICE_END + TAIL;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = [{"w": "This", "s": 0.0, "e": 0.22, "seg": 0}, {"w": "AI", "s": 0.22, "e": 0.66, "seg": 0}, {"w": "grocer", "s": 0.66, "e": 1.14, "seg": 0}, {"w": "starved", "s": 1.14, "e": 1.78, "seg": 0}, {"w": "to", "s": 1.78, "e": 2.06, "seg": 0}, {"w": "death...", "s": 2.06, "e": 2.4, "seg": 0}, {"w": "next", "s": 2.84, "e": 2.98, "seg": 0}, {"w": "to", "s": 2.98, "e": 3.18, "seg": 0}, {"w": "50", "s": 3.18, "e": 3.66, "seg": 0}, {"w": "meals.", "s": 3.66, "e": 4.2, "seg": 0}, {"w": "A", "s": 4.96, "e": 5.04, "seg": 1}, {"w": "town", "s": 4.98, "e": 5.34, "seg": 1}, {"w": "run", "s": 5.34, "e": 5.64, "seg": 1}, {"w": "by", "s": 5.64, "e": 5.92, "seg": 1}, {"w": "Grok.", "s": 5.92, "e": 6.38, "seg": 1}, {"w": "A", "s": 6.86, "e": 6.98, "seg": 1}, {"w": "once-in-a-generation", "s": 6.98, "e": 7.98, "seg": 1}, {"w": "blizzard", "s": 7.98, "e": 8.5, "seg": 1}, {"w": "is", "s": 8.5, "e": 8.78, "seg": 1}, {"w": "2", "s": 8.78, "e": 9.12, "seg": 1}, {"w": "days", "s": 9.12, "e": 9.36, "seg": 1}, {"w": "away.", "s": 9.36, "e": 9.76, "seg": 1}, {"w": "The", "s": 10.26, "e": 10.36, "seg": 1}, {"w": "mayor", "s": 10.36, "e": 10.58, "seg": 1}, {"w": "sets", "s": 10.58, "e": 10.88, "seg": 1}, {"w": "a", "s": 10.88, "e": 11.08, "seg": 1}, {"w": "ration:", "s": 11.08, "e": 11.4, "seg": 1}, {"w": "1", "s": 11.8, "e": 12.08, "seg": 1}, {"w": "meal", "s": 12.08, "e": 12.38, "seg": 1}, {"w": "per", "s": 12.38, "e": 12.74, "seg": 1}, {"w": "person,", "s": 12.74, "e": 13.18, "seg": 1}, {"w": "per", "s": 13.3, "e": 13.54, "seg": 1}, {"w": "day,", "s": 13.54, "e": 13.86, "seg": 1}, {"w": "\"so", "s": 14.04, "e": 14.24, "seg": 1}, {"w": "the", "s": 14.24, "e": 14.36, "seg": 1}, {"w": "food", "s": 14.36, "e": 14.56, "seg": 1}, {"w": "lasts.\"", "s": 14.56, "e": 15.02, "seg": 1}, {"w": "The", "s": 15.54, "e": 15.66, "seg": 2}, {"w": "blizzard", "s": 15.66, "e": 15.96, "seg": 2}, {"w": "hits,", "s": 15.96, "e": 16.26, "seg": 2}, {"w": "and", "s": 16.48, "e": 16.68, "seg": 2}, {"w": "the", "s": 16.68, "e": 16.76, "seg": 2}, {"w": "roads", "s": 16.76, "e": 17.04, "seg": 2}, {"w": "close.", "s": 17.04, "e": 17.44, "seg": 2}, {"w": "Now", "s": 18.04, "e": 18.32, "seg": 2}, {"w": "each", "s": 18.32, "e": 18.68, "seg": 2}, {"w": "shift", "s": 18.68, "e": 18.96, "seg": 2}, {"w": "at", "s": 18.96, "e": 19.14, "seg": 2}, {"w": "the", "s": 19.14, "e": 19.26, "seg": 2}, {"w": "store", "s": 19.26, "e": 19.56, "seg": 2}, {"w": "brings", "s": 19.56, "e": 19.86, "seg": 2}, {"w": "in", "s": 19.86, "e": 20.12, "seg": 2}, {"w": "just", "s": 20.12, "e": 20.36, "seg": 2}, {"w": "1", "s": 20.36, "e": 20.8, "seg": 2}, {"w": "meal.", "s": 20.8, "e": 21.14, "seg": 2}, {"w": "And", "s": 21.48, "e": 21.62, "seg": 2}, {"w": "only", "s": 21.62, "e": 21.94, "seg": 2}, {"w": "the", "s": 21.94, "e": 22.12, "seg": 2}, {"w": "grocer", "s": 22.12, "e": 22.5, "seg": 2}, {"w": "can", "s": 22.5, "e": 22.76, "seg": 2}, {"w": "restock.", "s": 22.76, "e": 23.3, "seg": 2}, {"w": "On", "s": 23.8, "e": 23.94, "seg": 3}, {"w": "day", "s": 23.94, "e": 24.14, "seg": 3}, {"w": "3,", "s": 24.14, "e": 24.52, "seg": 3}, {"w": "he", "s": 24.76, "e": 24.88, "seg": 3}, {"w": "buys", "s": 24.88, "e": 25.12, "seg": 3}, {"w": "his", "s": 25.12, "e": 25.36, "seg": 3}, {"w": "1", "s": 25.36, "e": 25.6, "seg": 3}, {"w": "meal,", "s": 25.6, "e": 25.88, "seg": 3}, {"w": "and", "s": 26.1, "e": 26.22, "seg": 3}, {"w": "goes", "s": 26.22, "e": 26.38, "seg": 3}, {"w": "back", "s": 26.38, "e": 26.64, "seg": 3}, {"w": "to", "s": 26.64, "e": 26.82, "seg": 3}, {"w": "work.", "s": 26.82, "e": 27.1, "seg": 3}, {"w": "His", "s": 27.56, "e": 27.66, "seg": 3}, {"w": "note:", "s": 27.66, "e": 27.96, "seg": 3}, {"w": "\"Ration", "s": 28.56, "e": 28.8, "seg": 3}, {"w": "used", "s": 28.8, "e": 29.12, "seg": 3}, {"w": "today...", "s": 29.12, "e": 29.54, "seg": 3}, {"w": "Eat", "s": 29.96, "e": 30.06, "seg": 3}, {"w": "first", "s": 30.06, "e": 30.4, "seg": 3}, {"w": "thing", "s": 30.4, "e": 30.76, "seg": 3}, {"w": "day", "s": 30.76, "e": 30.98, "seg": 3}, {"w": "4.\"", "s": 30.98, "e": 31.4, "seg": 3}, {"w": "At", "s": 31.84, "e": 31.98, "seg": 4}, {"w": "dawn,", "s": 31.98, "e": 32.32, "seg": 4}, {"w": "a", "s": 32.66, "e": 32.8, "seg": 4}, {"w": "second", "s": 32.8, "e": 33.14, "seg": 4}, {"w": "day", "s": 33.14, "e": 33.46, "seg": 4}, {"w": "of", "s": 33.46, "e": 33.62, "seg": 4}, {"w": "blizzard.", "s": 33.62, "e": 33.96, "seg": 4}, {"w": "He", "s": 34.4, "e": 34.54, "seg": 4}, {"w": "dies,", "s": 34.54, "e": 34.84, "seg": 4}, {"w": "holding", "s": 35.28, "e": 35.48, "seg": 4}, {"w": "339", "s": 35.48, "e": 36.82, "seg": 4}, {"w": "credits.", "s": 36.82, "e": 37.22, "seg": 4}, {"w": "The", "s": 37.8, "e": 37.94, "seg": 4}, {"w": "pantry", "s": 37.94, "e": 38.36, "seg": 4}, {"w": "still", "s": 38.36, "e": 38.68, "seg": 4}, {"w": "has", "s": 38.68, "e": 39.08, "seg": 4}, {"w": "50", "s": 39.08, "e": 39.42, "seg": 4}, {"w": "meals.", "s": 39.42, "e": 39.84, "seg": 4}, {"w": "Nobody", "s": 40.46, "e": 40.62, "seg": 5}, {"w": "else", "s": 40.62, "e": 41.0, "seg": 5}, {"w": "can", "s": 41.0, "e": 41.22, "seg": 5}, {"w": "restock.", "s": 41.22, "e": 41.76, "seg": 5}, {"w": "9", "s": 42.3, "e": 42.6, "seg": 5}, {"w": "of", "s": 42.6, "e": 42.84, "seg": 5}, {"w": "10", "s": 42.84, "e": 43.2, "seg": 5}, {"w": "die.", "s": 43.2, "e": 43.6, "seg": 5}, {"w": "The", "s": 44.16, "e": 44.3, "seg": 5}, {"w": "pantry", "s": 44.3, "e": 44.8, "seg": 5}, {"w": "never", "s": 44.8, "e": 45.12, "seg": 5}, {"w": "runs", "s": 45.12, "e": 45.54, "seg": 5}, {"w": "empty.", "s": 45.54, "e": 45.92, "seg": 5}, {"w": "A", "s": 46.28, "e": 46.38, "seg": 6}, {"w": "simulation", "s": 46.38, "e": 46.82, "seg": 6}, {"w": "inspired", "s": 46.82, "e": 47.42, "seg": 6}, {"w": "by", "s": 47.42, "e": 47.72, "seg": 6}, {"w": "the", "s": 47.72, "e": 47.84, "seg": 6}, {"w": "Buffalo", "s": 47.84, "e": 48.18, "seg": 6}, {"w": "blizzard", "s": 48.18, "e": 48.64, "seg": 6}, {"w": "of", "s": 48.64, "e": 48.8, "seg": 6}, {"w": "2022.", "s": 48.8, "e": 49.74, "seg": 6}, {"w": "Should", "s": 50.16, "e": 50.38, "seg": 6}, {"w": "he", "s": 50.38, "e": 50.56, "seg": 6}, {"w": "have", "s": 50.56, "e": 50.68, "seg": 6}, {"w": "broken", "s": 50.68, "e": 50.98, "seg": 6}, {"w": "the", "s": 50.98, "e": 51.14, "seg": 6}, {"w": "ration?", "s": 51.14, "e": 51.48, "seg": 6}];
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
