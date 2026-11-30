// "Damn the torpedoes" (Paradox Town Explained), 1920 x 1080: Mobile Bay, 1864, and the order nobody printed for 14 years.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Damn the torpedoes! Full speed ahead! It's one of the most famous orders in American history.", show: "Damn the torpedoes! Full speed ahead! It's one of the most famous orders in American history." },
  { say: "An admiral, tied into the rigging of his flagship, sends her straight across a minefield.", show: "An admiral, tied into the rigging of his flagship, sends her straight across a minefield." },
  { say: "The minefield was real. The rigging was real. But the words? Nobody put them in print for fourteen years.", show: "The minefield was real. The rigging was real. But the words? Nobody put them in print for 14 years." },
  { say: "If you like weird history, subscribe. Here's what really happened at Mobile Bay.", show: "If you like weird history, subscribe. Here's what really happened at Mobile Bay." },
  { say: "By the summer of eighteen sixty-four, the Union navy had shut nearly every Confederate port on the Gulf of Mexico. Mobile, Alabama, was the most important one left.", show: "By the summer of 1864, the Union navy had shut nearly every Confederate port on the Gulf of Mexico. Mobile, Alabama, was the most important one left." },
  { say: "Blockade runners still slipped in and out of the bay, with cotton going out and supplies coming in.", show: "Blockade runners still slipped in and out of the bay, with cotton going out and supplies coming in." },
  { say: "The man sent to close it was Rear Admiral David Farragut. He was sixty-three years old, and he had been in the navy since he was nine.", show: "The man sent to close it was Rear Admiral David Farragut. He was 63 years old, and he had been in the navy since he was 9." },
  { say: "Mobile Bay has a narrow mouth. On the east side sat Fort Morgan, a brick fort shaped like a star, with heavy guns pointed at the channel.", show: "Mobile Bay has a narrow mouth. On the east side sat Fort Morgan, a brick fort shaped like a star, with heavy guns pointed at the channel." },
  { say: "Across the shallows, the Confederates drove rows of wooden pilings. And in the deep water that was left, they anchored torpedoes.", show: "Across the shallows, the Confederates drove rows of wooden pilings. And in the deep water that was left, they anchored torpedoes." },
  { say: "In eighteen sixty-four, a torpedo wasn't something you fired. It was a floating mine. A tin cone or a tarred keg, packed with gunpowder, waiting for a hull to bump it.", show: "In 1864, a torpedo wasn't something you fired. It was a floating mine. A tin cone or a tarred keg, packed with gunpowder, waiting for a hull to bump it." },
  { say: "They left one gap, right under the fort's guns, so their own ships could get through. A black buoy marked the edge of the field.", show: "They left one gap, right under the fort's guns, so their own ships could get through. A black buoy marked the edge of the field." },
  { say: "Farragut had eighteen ships. Four were ironclad monitors, and they would go in first, closest to the fort.", show: "Farragut had 18 ships. Four were ironclad monitors, and they would go in first, closest to the fort." },
  { say: "The fourteen wooden ships were lashed together in pairs. If one lost her engines, her partner could drag her through.", show: "The 14 wooden ships were lashed together in pairs. If one lost her engines, her partner could drag her through." },
  { say: "At dawn on August fifth, they steamed in. To see over the gun smoke, Farragut climbed the rigging of his flagship, the Hartford. As the smoke rose, he climbed higher.", show: "At dawn on August 5, they steamed in. To see over the gun smoke, Farragut climbed the rigging of his flagship, the Hartford. As the smoke rose, he climbed higher." },
  { say: "His captain sent a sailor up with a rope, to tie the admiral on in case he was hit.", show: "His captain sent a sailor up with a rope, to tie the admiral on in case he was hit." },
  { say: "The lead monitor was the Tecumseh. Her captain, Tunis Craven, saw the Confederate ironclad Tennessee beyond the mines, and turned to go after her.", show: "The lead monitor was the Tecumseh. Her captain, Tunis Craven, saw the Confederate ironclad Tennessee beyond the mines, and turned to go after her." },
  { say: "That took him to the wrong side of the black buoy. At about half past seven, a torpedo went off under the Tecumseh. She rolled over and sank in less than half a minute.", show: "That took him to the wrong side of the black buoy. At about 7:30, a torpedo went off under the Tecumseh. She rolled over and sank in less than half a minute." },
  { say: "Her pilot lived to tell one story. He and Craven reached the escape ladder at the same moment. Craven stepped back and said, After you, pilot.", show: "Her pilot lived to tell one story. He and Craven reached the escape ladder at the same moment. Craven stepped back and said, \"After you, pilot.\"" },
  { say: "The pilot got out. Craven did not. Of about a hundred and fourteen men aboard, more than ninety were lost.", show: "The pilot got out. Craven did not. Of about 114 men aboard, more than 90 were lost." },
  { say: "Then it got worse. The wooden ship at the head of the line, the Brooklyn, saw the monitor go down, and stopped.", show: "Then it got worse. The wooden ship at the head of the line, the Brooklyn, saw the monitor go down, and stopped." },
  { say: "Behind her, the ships kept coming. The whole fleet began to bunch up, right under Fort Morgan's guns.", show: "Behind her, the ships kept coming. The whole fleet began to bunch up, right under Fort Morgan's guns." },
  { say: "Up in the rigging, Farragut had two choices. Back out, and lose the battle. Or go around the Brooklyn... straight across the torpedoes that had just sunk his best monitor.", show: "Up in the rigging, Farragut had two choices. Back out, and lose the battle. Or go around the Brooklyn... straight across the torpedoes that had just sunk his best monitor." },
  { say: "He went around. The Hartford swung out of line and steamed across the minefield, and the fleet followed her.", show: "He went around. The Hartford swung out of line and steamed across the minefield, and the fleet followed her." },
  { say: "Men below decks said afterward that they heard torpedoes bumping along the hull, and the primers snapping. Not one exploded.", show: "Men below decks said afterward that they heard torpedoes bumping along the hull, and the primers snapping. Not one exploded." },
  { say: "Many of them had been in the water for months. Their cases leaked, and the powder was most likely soaked. It was a gamble. It paid off.", show: "Many of them had been in the water for months. Their cases leaked, and the powder was most likely soaked. It was a gamble. It paid off." },
  { say: "Past the fort, one enemy was left. The Tennessee, one of the strongest ironclads the Confederacy ever built, came on alone against the whole fleet.", show: "Past the fort, one enemy was left. The Tennessee, one of the strongest ironclads the Confederacy ever built, came on alone against the whole fleet." },
  { say: "They rammed her three times. The monitors pounded her at close range. Her smokestack was shot away, and her steering chains were cut.", show: "They rammed her 3 times. The monitors pounded her at close range. Her smokestack was shot away, and her steering chains were cut." },
  { say: "At ten o'clock, she raised a white flag. The forts held out for a few more weeks. But Mobile was finished as a port.", show: "At 10 o'clock, she raised a white flag. The forts held out for a few more weeks. But Mobile was finished as a port." },
  { say: "So where does Damn the torpedoes come in? Thirteen days after the battle, a New Orleans newspaper printed what Farragut shouted when the Brooklyn stopped.", show: "So where does \"Damn the torpedoes\" come in? 13 days after the battle, a New Orleans newspaper printed what Farragut shouted when the Brooklyn stopped." },
  { say: "Give her one bell! Give her two bells! Give her eight bells! Bells were the signal to the engine room. Four bells meant full speed.", show: "\"Give her one bell! Give her two bells! Give her eight bells!\" Bells were the signal to the engine room. Four bells meant full speed." },
  { say: "No damn. No torpedoes. And the officers who wrote letters in the days after the battle didn't mention the line either.", show: "No damn. No torpedoes. And the officers who wrote letters in the days after the battle didn't mention the line either." },
  { say: "Farragut died in eighteen seventy. The famous words first show up in print in eighteen seventy-eight, in a book about the battle. The book doesn't say who heard them.", show: "Farragut died in 1870. The famous words first show up in print in 1878, in a book about the battle. The book doesn't say who heard them." },
  { say: "After that, the witnesses started to remember. One heard, Damn the torpedoes, go on. Another heard, Go ahead.", show: "After that, the witnesses started to remember. One heard, \"Damn the torpedoes, go on.\" Another heard, \"Go ahead.\"" },
  { say: "The chief engineer remembered asking if he should ring four bells. And the admiral yelling back: Four bells, eight bells, sixteen bells... damn it, I don't care how many bells you ring!", show: "The chief engineer remembered asking if he should ring four bells. And the admiral yelling back: \"Four bells, eight bells, sixteen bells... damn it, I don't care how many bells you ring!\"" },
  { say: "And an army signal officer who stood on that deck wrote that the battle was so loud, no shout could have carried from one ship to another.", show: "And an army signal officer who stood on that deck wrote that the battle was so loud, no shout could have carried from one ship to another." },
  { say: "So did he say it? Probably something like it, to the men right beside him. The tidy version we all know came together years afterward.", show: "So did he say it? Probably something like it, to the men right beside him. The tidy version we all know came together years afterward." },
  { say: "By the First World War, Damn the torpedoes was on a Navy recruiting poster.", show: "By the First World War, \"Damn the torpedoes\" was on a Navy recruiting poster." },
  { say: "Today, Fort Morgan still stands at the mouth of the bay. Just offshore, a buoy marks the spot where the Tecumseh still lies.", show: "Today, Fort Morgan still stands at the mouth of the bay. Just offshore, a buoy marks the spot where the Tecumseh still lies." },
  { say: "Here's what we know for sure. He was sixty-three. He was tied to the rigging. And he took the lead through the minefield himself.", show: "Here's what we know for sure. He was 63. He was tied to the rigging. And he took the lead through the minefield himself." },
  { say: "If you want more stories like this, subscribe. We find a new one every day.", show: "If you want more stories like this, subscribe. We find a new one every day." },
  { say: "So here's the question. Does it matter whether he said it... if he did it?", show: "So here's the question. Does it matter whether he said it... if he did it?" },
];

const WPS = 3.4, PAUSE = 0.3;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__


/** seconds of end card after the last line (room for YouTube end-screen elements) */
export const TAIL = 8;
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.6) * FPS);
export const TOTAL = VOICE_END + TAIL * FPS;

/** caption words with times (seconds) */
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
let _W: Word[] | null = null;
const allWords = () => (_W ??= words());

/** frame of a word's onset inside a segment (first match of `w` in the caption text, case-insensitive) */
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
export const wordAt = (seg: number, w: string, fallbackU = 0.5) => {
  const ws = allWords().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
export const segAt = (seg: number) => Math.round(SEG_TIMES[seg][0] * FPS);

export const CHAPTERS: { seg: number; num: string; title: string; right?: boolean; delay?: number; len?: number }[] = [
  { seg: 4, num: "1", title: "THE LAST BIG PORT" },
  { seg: 7, num: "2", title: "THE GATE" },
  { seg: 11, num: "3", title: "THE PLAN", right: true },
  { seg: 15, num: "4", title: "THE TECUMSEH" },
  { seg: 19, num: "5", title: "THE STOP" },
  { seg: 22, num: "6", title: "INTO THE MINEFIELD" },
  { seg: 25, num: "7", title: "THE IRONCLAD" },
  { seg: 28, num: "8", title: "WHAT HE REALLY SAID", right: true },
  { seg: 35, num: "9", title: "WHY IT STUCK" },
];

// ---------------- shots ----------------
/** k: "3d" = rendered scene (story3d.ts), "2d" = motion graphic (boards.tsx). A shot starts at segment `s` (or at word
 *  `w` inside it) and runs until the next shot. g = graphic / shot key. */
export type Kind = "3d" | "2d";
type RawShot = { s: number; w: string | null; k: Kind; g: string };
const D3 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "3d", g }), D2 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "2d", g });
const raw: RawShot[] = [
  // cold open
  D3(0, null, "hook"), D3(0, "it's", "order"),
  D3(1, null, "age"), D3(1, "sends", "into"),
  D2(2, null, "title"),
  D3(3, null, "hookL"),
  // 1 the last big port
  D3(4, null, "fleet"), D2(4, "mobile", "lastport"),
  D2(5, null, "runners"),
  D3(6, null, "admiral"), D2(6, "63", "age63"),
  // 2 the gate
  D3(7, null, "bay"), D3(7, "fort", "fort"),
  D3(8, null, "piles"), D3(8, "anchored", "torps"),
  D3(9, null, "mines"), D2(9, "tin", "torpedo"),
  D3(10, null, "gap"), D3(10, "black", "buoyT"),
  // 3 the plan
  D2(11, null, "eighteen"), D3(11, "four", "monsT"),
  D3(12, null, "ships"), D3(12, "if", "pairT"),
  D3(13, null, "fleet2"), D3(13, "farragut", "age2"), D3(13, "as", "smoke"),
  D3(14, null, "tied"),
  // 4 the Tecumseh
  D3(15, null, "tec"), D3(15, "saw", "ramT"),
  D3(16, null, "wrongside"), D3(16, "torpedo", "hit"), D3(16, "she", "sank"),
  D2(17, null, "afteryou"),
  D2(18, null, "lost"),
  // 5 the stop
  D3(19, null, "stop"),
  D3(20, null, "pile"),
  D3(21, null, "never"), D2(21, "back", "choices"),
  // 6 into the minefield
  D3(22, null, "swing"), D3(22, "steamed", "into2"),
  D3(23, null, "hear"), D3(23, "torpedoes", "knock"), D3(23, "primers", "snap"), D3(23, "not", "none"),
  D3(24, null, "salt"), D2(24, "it", "gamble"),
  // 7 the ironclad
  D3(25, null, "charge"),
  D3(26, null, "ramhit"), D3(26, "monitors", "pound"), D2(26, "her", "damage"),
  D3(27, null, "won"), D3(27, "forts", "fortT"), D3(27, "but", "bayhis"),
  // 8 what he really said
  D2(28, null, "q1"), D3(28, "13", "twist"), D3(28, "printed", "paper"),
  D3(29, null, "bell1"), D3(29, "two", "bell2"), D3(29, "eight", "bell8"), D2(29, "were", "fourbells"),
  D3(30, null, "nodamn"), D3(30, "torpedoes", "notorp"), D2(30, "and", "letters"),
  D2(31, null, "died1870"), D3(31, "famous", "book"), D3(31, "1878", "page"),
  D2(32, null, "versions"),
  D3(33, null, "engineerT"), D2(33, "admiral", "bellsquote"),
  D3(34, null, "officer"), D3(34, "battle", "loud"), D3(34, "no", "heard"),
  // 9 why it stuck
  D3(35, null, "beside"), D2(35, "tidy", "tidy"),
  D3(36, null, "poster"),
  D3(37, null, "fortToday"), D3(37, "just", "buoyToday"),
  D2(38, null, "sure"),
  D3(39, null, "hookR"),
  D2(40, null, "endq"),
];
export type ShotDef = RawShot & { id: number; a: number; b: number };
export const SHOTS: ShotDef[] = raw.map((r, i) => ({ ...r, id: i + 1, a: 0, b: 0 }));
SHOTS.forEach((s, i) => { s.a = i === 0 ? 0 : (s.w ? wordAt(s.s, s.w) : segAt(s.s)) - 2; }); // cuts land ~2 f before the word
SHOTS.forEach((s, i) => { s.b = i === SHOTS.length - 1 ? VOICE_END : SHOTS[i + 1].a; });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? null;
/** chapter-start crossfade (frames) */
export const XFADE = 10;
export const CHAPTER_SHOTS = new Set(CHAPTERS.map((c) => SHOTS.find((s) => s.s >= c.seg)!.id));
