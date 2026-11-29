// "The Lost Dutchman" (Paradox Town Explained), 1920 x 1080: the mine nobody found, and the gold at the mountain's foot.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Every year, people hike into the Superstition Mountains in Arizona, looking for a gold mine that nobody has ever found.", show: "Every year, people hike into the Superstition Mountains in Arizona, looking for a gold mine that nobody has ever found." },
  { say: "It's called the Lost Dutchman Mine. People have been searching for it for more than a hundred years, and some of them never came back.", show: "It's called the Lost Dutchman Mine. People have been searching for it for more than 100 years, and some of them never came back." },
  { say: "But here's the strange part. The big gold strike around here wasn't up in those mountains at all. It was at the bottom.", show: "But here's the strange part. The big gold strike around here wasn't up in those mountains at all. It was at the bottom." },
  { say: "If you like weird history, subscribe. Because this story is half legend and half fact, and the fun is pulling them apart.", show: "If you like weird history, subscribe. Because this story is half legend and half fact, and the fun is pulling them apart." },
  { say: "Start with what's real. Jacob Waltz was a real man, born in Germany around eighteen ten. His name is on naturalization papers, census records, even grain receipts.", show: "Start with what's real. Jacob Waltz was a real man, born in Germany around 1810. His name is on naturalization papers, census records, even grain receipts." },
  { say: "He wasn't Dutch, by the way. Back then, Americans often called Germans Dutchmen, from Deutsch, the German word for German.", show: "He wasn't Dutch, by the way. Back then, Americans often called Germans Dutchmen, from Deutsch, the German word for German." },
  { say: "By the eighteen-seventies, he had a homestead near the Salt River, in Phoenix. He prospected, he farmed... and he had gold. Very rich gold ore.", show: "By the 1870s, he had a homestead near the Salt River, in Phoenix. He prospected, he farmed... and he had gold. Very rich gold ore." },
  { say: "Where did it come from? He never said. Not clearly, anyway. And that silence is where the legend begins.", show: "Where did it come from? He never said. Not clearly, anyway. And that silence is where the legend begins." },
  { say: "In February of eighteen ninety-one, the Salt River rose higher than anyone had ever seen. It was the biggest flood on record there, and it wrecked Waltz's place. He was around eighty.", show: "In February of 1891, the Salt River rose higher than anyone had ever seen. It was the biggest flood on record there, and it wrecked Waltz's place. He was around 80." },
  { say: "A neighbor took him in. Her name was Julia Thomas. She was a Black woman, born in Louisiana to German parents, so she spoke his language. She ran a business in Phoenix, and she nursed him for months.", show: "A neighbor took him in. Her name was Julia Thomas. She was a Black woman, born in Louisiana to German parents, so she spoke his language. She ran a business in Phoenix, and she nursed him for months." },
  { say: "On October twenty-fifth, eighteen ninety-one, Jacob Waltz died of pneumonia at her place.", show: "On October 25, 1891, Jacob Waltz died of pneumonia at her place." },
  { say: "Under his bed was a candle box full of gold ore. About forty-eight pounds of it, by the accounts of people who were there.", show: "Under his bed was a candle box full of gold ore. About 48 pounds of it, by the accounts of people who were there." },
  { say: "An assayer who looked at that ore said it was the richest he had ever studied closely.", show: "An assayer who looked at that ore said it was the richest he had ever studied closely." },
  { say: "And one of the men there that morning, Dick Holmes, walked out with the box. He said Waltz had given it to him.", show: "And one of the men there that morning, Dick Holmes, walked out with the box. He said Waltz had given it to him." },
  { say: "Julia was sure there was a mine. Waltz had talked about the Superstition Mountains, east of town. So in August of eighteen ninety-two, she went looking, with two brothers, Rhinehart and Herman Petrasch.", show: "Julia was sure there was a mine. Waltz had talked about the Superstition Mountains, east of town. So in August of 1892, she went looking, with two brothers, Rhinehart and Herman Petrasch." },
  { say: "August. In the Arizona desert. They found nothing.", show: "August. In the Arizona desert. They found nothing." },
  { say: "Julia had spent nearly everything on that search. So she did something clever. She drew maps to the mine she couldn't find... and sold copies.", show: "Julia had spent nearly everything on that search. So she did something clever. She drew maps to the mine she couldn't find... and sold copies." },
  { say: "Then the story found a writer. Pierpont Bicknell was known around Arizona for his tall tales.", show: "Then the story found a writer. Pierpont Bicknell was known around Arizona for his tall tales." },
  { say: "In January of eighteen ninety-five, the San Francisco Chronicle ran his story: A Mine in the Superstition Mountains. Many historians think Julia sold him what she knew.", show: "In January of 1895, the San Francisco Chronicle ran his story: \"A Mine in the Superstition Mountains.\" Many historians think Julia sold him what she knew." },
  { say: "Bicknell tied it all together: Waltz, a lost Mexican mine of the Peralta family, and a tall rock spire called Weaver's Needle. Nobody had linked those before.", show: "Bicknell tied it all together: Waltz, a lost Mexican mine of the Peralta family, and a tall rock spire called Weaver's Needle. Nobody had linked those before." },
  { say: "A Peralta family really did run a successful mine in the eighteen-sixties. In California.", show: "A Peralta family really did run a successful mine in the 1860s. In California." },
  { say: "Over the years, people kept adding pieces. Massacres. Curses. Maps carved in stone. And the Lost Dutchman became the most famous lost mine in America.", show: "Over the years, people kept adding pieces. Massacres. Curses. Maps carved in stone. And the Lost Dutchman became the most famous lost mine in America." },
  { say: "Which brings us to nineteen thirty-one. Adolph Ruth was a retired government worker from Washington, D.C. He'd chased lost mines for years, and he had a map.", show: "Which brings us to 1931. Adolph Ruth was a retired government worker from Washington, D.C. He'd chased lost mines for years, and he had a map." },
  { say: "On June thirteenth, two cowboys packed him into the mountains, to a camp in West Boulder Canyon. He was not a young man, and he walked with a cane.", show: "On June 13, two cowboys packed him into the mountains, to a camp in West Boulder Canyon. He was not a young man, and he walked with a cane." },
  { say: "A few days later, he was gone. Searchers looked for months.", show: "A few days later, he was gone. Searchers looked for months." },
  { say: "His remains were found that winter, a long way from his camp. People still argue over whether he was shot. It was never solved.", show: "His remains were found that winter, a long way from his camp. People still argue over whether he was shot. It was never solved." },
  { say: "The story made headlines all over the country. And since then, thousands of people have gone looking. Some have died out there.", show: "The story made headlines all over the country. And since then, thousands of people have gone looking. Some have died out there." },
  { say: "Now here's the twist. Geologists don't think the mine is up there at all.", show: "Now here's the twist. Geologists don't think the mine is up there at all." },
  { say: "The Superstition Mountains are what's left of ancient volcanoes. Huge ones, that blew between about fifteen and twenty-five million years ago, and buried the land in layers of ash that hardened into rock.", show: "The Superstition Mountains are what's left of ancient volcanoes. Huge ones, that blew between about 15 and 25 million years ago, and buried the land in layers of ash that hardened into rock." },
  { say: "That's not the kind of rock where rich gold veins usually form. There's a little loose gold in the washes. But a hidden bonanza up on the mountain? Geologists say it's the wrong place to look.", show: "That's not the kind of rock where rich gold veins usually form. There's a little loose gold in the washes. But a hidden bonanza up on the mountain? Geologists say it's the wrong place to look." },
  { say: "But right at the foot of the mountain, it's a different story.", show: "But right at the foot of the mountain, it's a different story." },
  { say: "In November of eighteen ninety-two, about a year after Waltz died, prospectors staked a gold claim at the edge of the range. Then, in April of eighteen ninety-three, after a flash flood, miners found the Mammoth Mine.", show: "In November of 1892, about a year after Waltz died, prospectors staked a gold claim at the edge of the range. Then, in April of 1893, after a flash flood, miners found the Mammoth Mine." },
  { say: "The Mammoth turned out more than three million dollars in gold in about four years. A town sprang up around it, and they called it Goldfield.", show: "The Mammoth turned out more than $3 million in gold in about 4 years. A town sprang up around it, and they called it Goldfield." },
  { say: "Then, by eighteen ninety-seven, the gold was gone. The miners left, and Goldfield emptied out.", show: "Then, by 1897, the gold was gone. The miners left, and Goldfield emptied out." },
  { say: "So where did Jacob Waltz's gold come from? Nobody knows for sure.", show: "So where did Jacob Waltz's gold come from? Nobody knows for sure." },
  { say: "Some researchers think he found gold in those same rocks at the foot of the mountain, years before anyone else. Others think he bought ore that had been stolen from other mines.", show: "Some researchers think he found gold in those same rocks at the foot of the mountain, years before anyone else. Others think he bought ore that had been stolen from other mines." },
  { say: "That assayer had worked at the big Vulture Mine, and he said Waltz's ore didn't come from there. So the mystery stays.", show: "That assayer had worked at the big Vulture Mine, and he said Waltz's ore didn't come from there. So the mystery stays." },
  { say: "Either way, the one big gold strike anyone ever proved at the Superstitions was at the bottom, not up top.", show: "Either way, the one big gold strike anyone ever proved at the Superstitions was at the bottom, not up top." },
  { say: "Today, Goldfield is a ghost town, and the road to the trailheads runs right past it. So every year, people drive by the place where the gold really was... on their way up the mountain to look for it.", show: "Today, Goldfield is a ghost town, and the road to the trailheads runs right past it. So every year, people drive by the place where the gold really was... on their way up the mountain to look for it." },
  { say: "If you like weird history, subscribe. We find a new one every day.", show: "If you like weird history, subscribe. We find a new one every day." },
  { say: "So what do you think? Did the Dutchman have a secret mine... or just a secret?", show: "So what do you think? Did the Dutchman have a secret mine... or just a secret?" },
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

export const CHAPTERS: { seg: number; num: string; title: string }[] = [
  { seg: 4, num: "1", title: "THE DUTCHMAN" },
  { seg: 8, num: "2", title: "THE FLOOD" },
  { seg: 10, num: "3", title: "THE BOX UNDER THE BED" },
  { seg: 14, num: "4", title: "THE FIRST TREASURE HUNTER" },
  { seg: 17, num: "5", title: "THE NEWSPAPER" },
  { seg: 22, num: "6", title: "THE MAN WITH THE MAP" },
  { seg: 27, num: "7", title: "THE WRONG ROCK" },
  { seg: 30, num: "8", title: "GOLD AT THE BOTTOM" },
  { seg: 34, num: "9", title: "WHERE DID HIS GOLD COME FROM?" },
];

// ---------------- shots ----------------
/** k: "3d" = rendered scene (story3d.ts), "2d" = motion graphic (boards.tsx). A shot starts at segment `s` (or at word
 *  `w` inside it) and runs until the next shot. g = graphic / shot key. */
export type Kind = "3d" | "2d";
type RawShot = { s: number; w: string | null; k: Kind; g: string };
const D3 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "3d", g }), D2 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "2d", g });
const raw: RawShot[] = [
  // cold open
  D3(0, null, "upT"), D3(0, "gold", "mountain"),
  D2(1, null, "title"), D3(1, "some", "gone"),
  D3(2, null, "born"), D3(2, "bottom", "bottom"),
  D3(3, null, "hookL"),
  // 1 the Dutchman
  D3(4, null, "waltz"), D2(4, "his", "papers"),
  D2(5, null, "deutsch"),
  D3(6, null, "homeT"), D3(6, "gold", "stash"),
  D3(7, null, "never"), D3(7, "and", "dutchman"),
  // 2 the flood
  D3(8, null, "flood"), D2(8, "biggest", "flood1891"),
  D3(9, null, "julia"), D2(9, "black", "juliacard"), D3(9, "nursed", "bedside"),
  // 3 the box under the bed
  D3(10, null, "died"),
  D3(11, null, "box"), D2(11, "48", "lbs"),
  D3(12, null, "assay"),
  D3(13, null, "holmes"),
  // 4 the first treasure hunter
  D3(14, null, "sure"), D3(14, "august", "looking"),
  D3(15, null, "heat"), D3(15, "nothing", "nothing"),
  D3(16, null, "maps"),
  // 5 the newspaper
  D3(17, null, "writer"),
  D3(18, null, "chronicle"),
  D2(19, null, "tied"), D3(19, "weaver's", "needleT"),
  D2(20, null, "california"),
  D2(21, null, "addons"), D3(21, "lost", "born2"),
  // 6 the man with the map
  D3(22, null, "ruth"), D3(22, "map", "map"),
  D3(23, null, "packin"),
  D3(24, null, "gone"),
  D2(25, null, "unsolved"),
  D3(26, null, "thousands"),
  // 7 the wrong rock
  D3(27, null, "twist"),
  D3(28, null, "volcano"), D3(28, "buried", "wrong"),
  D2(29, null, "wrongplace"),
  // 8 gold at the bottom
  D3(30, null, "foot"),
  D2(31, null, "dates"), D3(31, "after", "year"),
  D3(32, null, "mammoth"), D2(32, "4", "threem"), D3(32, "town", "town1893"),
  D3(33, null, "dry"),
  // 9 where did his gold come from?
  D3(34, null, "q"),
  D2(35, null, "theories"),
  D2(36, null, "vulture"),
  D3(37, null, "foot2"),
  D3(38, null, "today"), D3(38, "so", "drive"), D3(38, "on", "up"),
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
