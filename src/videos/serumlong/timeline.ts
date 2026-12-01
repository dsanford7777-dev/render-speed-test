// The 1925 Serum Run (Paradox Town Explained), 1920 x 1080: Balto got the statue for the last 55 miles; Togo ran 261 over the worst ice.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "In New York's Central Park, there's a bronze statue of a sled dog. His name is Balto, and for a hundred years he's been the hero of the most famous dog run in history.", show: "In New York's Central Park, there's a bronze statue of a sled dog. His name is Balto, and for a hundred years he's been the hero of the most famous dog run in history." },
  { say: "But Balto ran the last fifty-five miles. Another dog ran two hundred and sixty-one, over the worst ice on the trail... and for decades, almost nobody knew his name.", show: "But Balto ran the last 55 miles. Another dog ran 261, over the worst ice on the trail... and for decades, almost nobody knew his name." },
  { say: "If you like weird history, subscribe. This is the real story of the serum run to Nome.", show: "If you like weird history, subscribe. This is the real story of the serum run to Nome." },
  { say: "In the winter of nineteen twenty-five, Nome was an old gold rush town on the edge of the Bering Sea. About fourteen hundred people, just south of the Arctic Circle.", show: "In the winter of 1925, Nome was an old gold rush town on the edge of the Bering Sea. About 1,400 people, just south of the Arctic Circle." },
  { say: "From fall to spring, the sea froze solid, and no ship could get in. The last steamer of the year had already gone.", show: "From fall to spring, the sea froze solid, and no ship could get in. The last steamer of the year had already gone." },
  { say: "Nome had one doctor, Curtis Welch, and a small hospital with four nurses.", show: "Nome had one doctor, Curtis Welch, and a small hospital with four nurses." },
  { say: "In January, Welch started seeing children with sore throats. At first he thought it was tonsillitis. Then he recognized what it really was. Diphtheria.", show: "In January, Welch started seeing children with sore throats. At first he thought it was tonsillitis. Then he recognized what it really was. Diphtheria." },
  { say: "Diphtheria spreads fast, and in those days it was one of the deadliest diseases a child could catch. The treatment was an antitoxin serum. Welch had some. But all of it had expired.", show: "Diphtheria spreads fast, and in those days it was one of the deadliest diseases a child could catch. The treatment was an antitoxin serum. Welch had some. But all of it had expired." },
  { say: "He had ordered fresh serum the summer before. It never came before the ice closed the port.", show: "He had ordered fresh serum the summer before. It never came before the ice closed the port." },
  { say: "So he sent a telegram to the outside world. An epidemic of diphtheria is almost inevitable here. I am in urgent need of one million units of antitoxin.", show: "So he sent a telegram to the outside world: \"An epidemic of diphtheria is almost inevitable here. I am in urgent need of one million units of antitoxin.\"" },
  { say: "A hospital in Anchorage found three hundred thousand units, enough to start. The railroad could carry it as far as Nenana. From there to Nome was six hundred and seventy-four miles of frozen wilderness.", show: "A hospital in Anchorage found 300,000 units, enough to start. The railroad could carry it as far as Nenana. From there to Nome was 674 miles of frozen wilderness." },
  { say: "Some people wanted to fly it. But planes were new in Alaska. The few there were had been taken apart for the winter, and their open cockpits weren't built for fifty below. The governor said no.", show: "Some people wanted to fly it. But planes were new in Alaska. The few there were had been taken apart for the winter, and their open cockpits weren't built for 50 below. The governor said no." },
  { say: "So it would go the way the mail went every winter. By dog sled. And the fastest anyone had ever made that trip was nine days.", show: "So it would go the way the mail went every winter. By dog sled. And the fastest anyone had ever made that trip was 9 days." },
  { say: "The plan was a relay. Twenty mushers and about a hundred and fifty dogs, waiting at roadhouses along the trail, ready to pass the serum on like a baton, day and night.", show: "The plan was a relay. 20 mushers and about 150 dogs, waiting at roadhouses along the trail, ready to pass the serum on like a baton, day and night." },
  { say: "On the night of January twenty-seventh, a train pulled into Nenana with a twenty-pound package wrapped in canvas and fur. Wild Bill Shannon tied it to his sled and set off into fifty below.", show: "On the night of January 27, a train pulled into Nenana with a 20-pound package wrapped in canvas and fur. Wild Bill Shannon tied it to his sled and set off into 50 below." },
  { say: "By the end of his run, his face was black with frostbite.", show: "By the end of his run, his face was black with frostbite." },
  { say: "Many of the men on the trail were Alaska Native mail carriers, Athabaskan mushers who knew these trails better than anyone. A twenty-one-year-old named Edgar Kallands took the serum next.", show: "Many of the men on the trail were Alaska Native mail carriers, Athabaskan mushers who knew these trails better than anyone. A 21-year-old named Edgar Kallands took the serum next." },
  { say: "Team after team, it moved west along the frozen Yukon River. At the roadhouses, the mushers warmed the package by the stove, so the serum wouldn't freeze solid.", show: "Team after team, it moved west along the frozen Yukon River. At the roadhouses, the mushers warmed the package by the stove, so the serum wouldn't freeze solid." },
  { say: "In Nome, everyone agreed on who should run the hardest part. Leonhard Seppala, a Norwegian who had won Alaska's biggest dog race three years in a row.", show: "In Nome, everyone agreed on who should run the hardest part. Leonhard Seppala, a Norwegian who had won Alaska's biggest dog race three years in a row." },
  { say: "His lead dog was Togo, a small Siberian husky. As a puppy, Togo had been so much trouble that Seppala gave him away. Togo jumped through a window and ran home.", show: "His lead dog was Togo, a small Siberian husky. As a puppy, Togo had been so much trouble that Seppala gave him away. Togo jumped through a window and ran home." },
  { say: "By nineteen twenty-five, Togo was twelve years old. Old for a sled dog. He was still the best leader Seppala had.", show: "By 1925, Togo was 12 years old. Old for a sled dog. He was still the best leader Seppala had." },
  { say: "Seppala set out east to meet the serum. He thought he'd have to go halfway. But while he was gone, more teams were added to speed things up, and nobody could get word to him.", show: "Seppala set out east to meet the serum. He thought he'd have to go halfway. But while he was gone, more teams were added to speed things up, and nobody could get word to him." },
  { say: "On January thirty-first, near Shaktoolik, he passed a team coming the other way. The musher, Henry Ivanoff, shouted after him. The serum! I have it here!", show: "On January 31, near Shaktoolik, he passed a team coming the other way. The musher, Henry Ivanoff, shouted after him: \"The serum! I have it here!\"" },
  { say: "Seppala had already run a hundred and seventy miles. He turned his team around on the spot.", show: "Seppala had already run 170 miles. He turned his team around on the spot." },
  { say: "Now he had a choice. Go the long way, around the shore of Norton Sound. Or cut straight across the frozen sea, and save most of a day.", show: "Now he had a choice. Go the long way, around the shore of Norton Sound. Or cut straight across the frozen sea, and save most of a day." },
  { say: "The sea ice was moving. A storm was coming in, and night was falling. With the wind, it felt like eighty-five below.", show: "The sea ice was moving. A storm was coming in, and night was falling. With the wind, it felt like 85 below." },
  { say: "He went across. In the dark, Seppala couldn't see the trail. Togo found it, mile after mile, over ice the wind was trying to break apart.", show: "He went across. In the dark, Seppala couldn't see the trail. Togo found it, mile after mile, over ice the wind was trying to break apart." },
  { say: "They made it to the far shore. A few hours later, the ice they had crossed broke up and blew out to sea.", show: "They made it to the far shore. A few hours later, the ice they had crossed broke up and blew out to sea." },
  { say: "That day, they ran eighty-four miles. The next day, Togo led them up over a mountain and down to Golovin, where Seppala handed the serum on. In all, they had run two hundred and sixty-one miles.", show: "That day, they ran 84 miles. The next day, Togo led them up over a mountain and down to Golovin, where Seppala handed the serum on. In all, they had run 261 miles." },
  { say: "From Golovin, Charlie Olson took it twenty-five miles to Bluff. There, Gunnar Kaasen was waiting with thirteen of Seppala's spare dogs.", show: "From Golovin, Charlie Olson took it 25 miles to Bluff. There, Gunnar Kaasen was waiting with 13 of Seppala's spare dogs." },
  { say: "His lead dog was Balto. Seppala had left him behind, as a freight dog he didn't think much of.", show: "His lead dog was Balto. Seppala had left him behind, as a freight dog he didn't think much of." },
  { say: "Kaasen set out into a blizzard so thick he couldn't see his own dogs. The wind flipped his sled, and the serum fell into the snow. He dug for it with his bare hands, and found it.", show: "Kaasen set out into a blizzard so thick he couldn't see his own dogs. The wind flipped his sled, and the serum fell into the snow. He dug for it with his bare hands, and found it." },
  { say: "At Point Safety, the next musher was asleep. With the storm, nobody expected Kaasen so soon. He didn't wait. He kept going.", show: "At Point Safety, the next musher was asleep. With the storm, nobody expected Kaasen so soon. He didn't wait. He kept going." },
  { say: "At five thirty in the morning, on February second, Balto led the team down Front Street in Nome. The serum was frozen solid... but not one vial was broken.", show: "At 5:30 in the morning, on February 2, Balto led the team down Front Street in Nome. The serum was frozen solid... but not one vial was broken." },
  { say: "Six hundred and seventy-four miles, in five and a half days. Nobody had ever done it faster.", show: "674 miles, in 5 and a half days. Nobody had ever done it faster." },
  { say: "The whole country had been following the race in the papers. And when it ended, there was one dog in the photographs. Balto.", show: "The whole country had been following the race in the papers. And when it ended, there was one dog in the photographs. Balto." },
  { say: "Within weeks, Balto had a movie deal. That December, a bronze statue of him was unveiled in Central Park, and Balto was there to see it.", show: "Within weeks, Balto had a movie deal. That December, a bronze statue of him was unveiled in Central Park, and Balto was there to see it." },
  { say: "Seppala was bitter. He called Balto the newspaper dog. Togo had done the hardest work, and the papers barely mentioned him.", show: "Seppala was bitter. He called Balto \"the newspaper dog.\" Togo had done the hardest work, and the papers barely mentioned him." },
  { say: "And the Native mushers who carried the serum across the interior? Most of their names never made the papers at all.", show: "And the Native mushers who carried the serum across the interior? Most of their names never made the papers at all." },
  { say: "The serum worked. Officially, at least five people died in Nome. Welch believed there were more cases in the Native camps outside town that were never counted.", show: "The serum worked. Officially, at least five people died in Nome. Welch believed there were more cases in the Native camps outside town that were never counted." },
  { say: "And it wasn't over. A second, bigger shipment came by dog sled too, with many of the same mushers. It reached Nome on February fifteenth.", show: "And it wasn't over. A second, bigger shipment came by dog sled too, with many of the same mushers. It reached Nome on February 15." },
  { say: "Balto's fame didn't last. Two years later, he and his team turned up chained in a cheap sideshow in Los Angeles.", show: "Balto's fame didn't last. Two years later, he and his team turned up chained in a cheap sideshow in Los Angeles." },
  { say: "A businessman from Cleveland was so upset that he raised the money to buy them in ten days. Balto lived out his life at the Cleveland zoo.", show: "A businessman from Cleveland was so upset that he raised the money to buy them in 10 days. Balto lived out his life at the Cleveland zoo." },
  { say: "Togo retired to a kennel in Maine, and died in nineteen twenty-nine, at sixteen.", show: "Togo retired to a kennel in Maine, and died in 1929, at 16." },
  { say: "Today, Balto stands in the Cleveland Museum of Natural History. Togo stands in a glass case at the Iditarod headquarters in Alaska. In two thousand one, he finally got his own statue in New York, in a small park downtown.", show: "Today, Balto stands in the Cleveland Museum of Natural History. Togo stands in a glass case at the Iditarod headquarters in Alaska. In 2001, he finally got his own statue in New York, in a small park downtown." },
  { say: "And this year, his skeleton, kept for decades in a museum at Yale, was sent home to Alaska, to the university museum in Fairbanks.", show: "And this year, his skeleton, kept for decades in a museum at Yale, was sent home to Alaska, to the university museum in Fairbanks." },
  { say: "If you like stories like this, subscribe. We find a new one every day.", show: "If you like stories like this, subscribe. We find a new one every day." },
  { say: "So who was the real hero? The dog at the finish line... the dog who ran the farthest... or the mushers whose names nobody wrote down?", show: "So who was the real hero? The dog at the finish line... the dog who ran the farthest... or the mushers whose names nobody wrote down?" },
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

export const CHAPTERS: { seg: number; num: string; title: string; right?: boolean; delay?: number; len?: number }[] = [];

// ---------------- shots ----------------
/** k: "3d" = rendered scene (story3d.ts), "2d" = motion graphic (boards.tsx). A shot starts at segment `s` (or at word
 *  `w` inside it) and runs until the next shot. g = graphic / shot key. */
export type Kind = "3d" | "2d";
type RawShot = { s: number; w: string | null; k: Kind; g: string };
const D3 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "3d", g }), D2 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "2d", g });
const raw: RawShot[] = [D3(0, null, "hook")];
export type ShotDef = RawShot & { id: number; a: number; b: number };
export const SHOTS: ShotDef[] = raw.map((r, i) => ({ ...r, id: i + 1, a: 0, b: 0 }));
SHOTS.forEach((s, i) => { s.a = i === 0 ? 0 : (s.w ? wordAt(s.s, s.w) : segAt(s.s)) - 2; }); // cuts land ~2 f before the word
SHOTS.forEach((s, i) => { s.b = i === SHOTS.length - 1 ? VOICE_END : SHOTS[i + 1].a; });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? null;
/** chapter-start crossfade (frames) */
export const XFADE = 10;
export const CHAPTER_SHOTS = new Set(CHAPTERS.map((c) => SHOTS.find((s) => s.s >= c.seg)!.id));
