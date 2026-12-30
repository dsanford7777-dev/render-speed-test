// "The Diamond Field Nobody Could Mine" (Paradox Town long-form, Dec 2026), 1920 x 1080: Crater of Diamonds, Arkansas, 1906-1972.
// Will be built on the Crater Short's world (src/videos/crater). Everything is timed from SEGMENTS (seconds);
// scripts/align.py rewrites SEG_TIMES and WORDS from the voice. Fact check: factcheck.md (lines 34-38 are Janine Roberts' account, keep them attributed).
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "In a field in Arkansas, there are diamonds in the dirt. And anyone who pays a small fee can dig them up and keep them.", show: "In a field in Arkansas, there are diamonds in the dirt. And anyone who pays a small fee can dig them up and keep them." },
  { say: "But for more than sixty years before that, every company that tried to mine this field lost money.", show: "But for more than 60 years before that, every company that tried to mine this field lost money." },
  { say: "Its plants burned in the night. A manager was accused of wrecking his own mine. Henry Ford wanted the diamonds, and reportedly the owners wouldn't sell.", show: "Its plants burned in the night. A manager was accused of wrecking his own mine. Henry Ford wanted the diamonds, and reportedly the owners wouldn't sell." },
  { say: "And a lawyer at the U.S. Justice Department wrote that the evidence pointed to a secret deal to sabotage it. If you like weird history, subscribe.", show: "And a lawyer at the U.S. Justice Department wrote that the evidence pointed to a secret deal to sabotage it. If you like weird history, subscribe." },
  { say: "It starts in nineteen oh-five, when a farmer named John Wesley Huddleston bought two hundred forty-three acres of rough land near Murfreesboro, in Pike County, for two thousand dollars.", show: "It starts in 1905, when a farmer named John Wesley Huddleston bought 243 acres of rough land near Murfreesboro, in Pike County, for $2,000." },
  { say: "He was hoping to find gold.", show: "He was hoping to find gold." },
  { say: "By his own account, in August nineteen oh-six, on a hot day, he was crawling across his land on his hands and knees when he picked up a pebble.", show: "By his own account, in August 1906, on a hot day, he was crawling across his land on his hands and knees when he picked up a pebble." },
  { say: "Later he said it had \"a fiery eye that blazed up at me every way I turned it.\"", show: "Later he said it had \"a fiery eye that blazed up at me every way I turned it.\"" },
  { say: "He rode his mule toward town to show someone. On the way, he spotted a second stone, lying in the lane.", show: "He rode his mule toward town to show someone. On the way, he spotted a second stone, lying in the lane." },
  { say: "On a local lawyer's advice, he sent the stones to a jeweler in Little Rock, and from there they went to New York. The answer came back. They were real diamonds.", show: "On a local lawyer's advice, he sent the stones to a jeweler in Little Rock, and from there they went to New York. The answer came back. They were real diamonds." },
  { say: "He was hailed as the first person outside South Africa to find diamonds at their volcanic source.", show: "He was hailed as the first person outside South Africa to find diamonds at their volcanic source." },
  { say: "His farm sat on top of an old volcanic pipe, about a hundred million years old. That's what had carried the diamonds up from deep underground.", show: "His farm sat on top of an old volcanic pipe, about 100 million years old. That's what had carried the diamonds up from deep underground." },
  { say: "Mining men came calling. In September, Huddleston agreed to sell the land for thirty-six thousand dollars, to a group led by a Little Rock banker named Samuel Reyburn.", show: "Mining men came calling. In September, Huddleston agreed to sell the land for $36,000, to a group led by a Little Rock banker named Samuel Reyburn." },
  { say: "Word got out, and fortune seekers poured into Pike County. Murfreesboro became a boom town.", show: "Word got out, and fortune seekers poured into Pike County. Murfreesboro became a boom town." },
  { say: "A local landowner, Millard Mawney, even laid out a brand-new town beside the diamond field. He called it Kimberley, after South Africa's diamond city.", show: "A local landowner, Millard Mauney, even laid out a brand-new town beside the diamond field. He called it Kimberley, after South Africa's diamond city." },
  { say: "At the big lot sale in January nineteen oh-nine, Huddleston himself bought the very first lot. A three-story hotel went up, along with a bank and a store.", show: "At the big lot sale in January 1909, Huddleston himself bought the very first lot. A three-story hotel went up, along with a bank and a store." },
  { say: "A year later, the investors gave up and walked away. The buildings were taken down, and the land went back to farms.", show: "A year later, the investors gave up and walked away. The buildings were taken down, and the land went back to farms." },
  { say: "Because the diamonds were real, but getting them out at a profit was another thing.", show: "Because the diamonds were real, but getting them out at a profit was another thing." },
  { say: "Reyburn's group, the Arkansas Diamond Company, hired a man who knew diamond mines. John Fuller, an engineer who had worked for De Beers, the giant South African diamond company.", show: "Reyburn's group, the Arkansas Diamond Company, hired a man who knew diamond mines. John Fuller, an engineer who had worked for De Beers, the giant South African diamond company." },
  { say: "Under Fuller, the money ran out, and in nineteen twelve the mine closed. Some locals reportedly suspected he had crippled it on purpose.", show: "Under Fuller, the money ran out, and in 1912 the mine closed. Some locals reportedly suspected he had crippled it on purpose." },
  { say: "Next door, other companies tried their luck. A father and son, Austin and Howard Millar, worked another part of the old volcano.", show: "Next door, other companies tried their luck. A father and son, Austin and Howard Millar, worked another part of the old volcano." },
  { say: "Then, on a single night in January nineteen nineteen, fires tore through two rival diamond plants.", show: "Then, on a single night in January 1919, fires tore through two rival diamond plants." },
  { say: "Buildings and machines were destroyed, and that was the end of the Millars' mining.", show: "Buildings and machines were destroyed, and that was the end of the Millars' mining." },
  { say: "The Millars reportedly blamed the big diamond dealers overseas, but they had no proof. And many people suspected arson.", show: "The Millars reportedly blamed the big diamond dealers overseas, but they had no proof. And many people suspected arson." },
  { say: "That same year, the Arkansas Diamond Company started over with a new man in charge, Stanley Zimmerman.", show: "That same year, the Arkansas Diamond Company started over with a new man in charge, Stanley Zimmerman." },
  { say: "His new plant was supposed to pull the diamonds out of the crushed rock. It recovered very few, and he called the mine hopeless.", show: "His new plant was supposed to pull the diamonds out of the crushed rock. It recovered very few, and he called the mine hopeless." },
  { say: "In nineteen twenty-four, a worker named Wesley Basham dug up a forty-carat stone. It was called Uncle Sam, and it's still the biggest diamond ever found in the United States.", show: "In 1924, a worker named Wesley Basham dug up a 40-carat stone. It was called Uncle Sam, and it's still the biggest diamond ever found in the United States." },
  { say: "Even that didn't save the mine.", show: "Even that didn't save the mine." },
  { say: "A few years later, Henry Ford reportedly offered more than a million dollars for the field. He wanted its diamonds for his factories. The owners reportedly turned him down.", show: "A few years later, Henry Ford reportedly offered more than a million dollars for the field. He wanted its diamonds for his factories. The owners reportedly turned him down." },
  { say: "And by nineteen thirty-two, the last commercial mining had stopped.", show: "And by 1932, the last commercial mining had stopped." },
  { say: "Then came World War Two. Factories needed industrial diamonds to cut and shape metal for the war.", show: "Then came World War 2. Factories needed industrial diamonds to cut and shape metal for the war." },
  { say: "And the world's diamond trade was controlled by a cartel run from London, led by Ernest Oppenheimer of De Beers.", show: "And the world's diamond trade was controlled by a cartel run from London, led by Ernest Oppenheimer of De Beers." },
  { say: "So the government tested the Arkansas field again. In nineteen forty-three and nineteen forty-four, the Bureau of Mines dug out hundreds of tons of rock. They found thirty-two diamonds.", show: "So the government tested the Arkansas field again. In 1943 and 1944, the Bureau of Mines dug out hundreds of tons of rock. They found 32 diamonds." },
  { say: "But the Justice Department was already asking questions about the cartel, and about Arkansas.", show: "But the Justice Department was already asking questions about the cartel, and about Arkansas." },
  { say: "In nineteen forty-two, according to a writer who later went through Justice Department files, an engineer named George Vitt told investigators that a worker ordered to destroy the mine's papers had hidden them under a building instead.", show: "In 1942, according to a writer who later went through Justice Department files, an engineer named George Vitt told investigators that a worker ordered to destroy the mine's papers had hidden them under a building instead." },
  { say: "Vitt also said the rock that Zimmerman's plant had thrown away as waste was rich in diamonds.", show: "Vitt also said the rock that Zimmerman's plant had thrown away as waste was rich in diamonds." },
  { say: "A Justice Department lawyer, Thomas Daly, wrote that the evidence indicated a secret sabotage deal with Oppenheimer.", show: "A Justice Department lawyer, Thomas Daly, wrote that the evidence indicated a secret sabotage deal with Oppenheimer." },
  { say: "He pointed to how secretly the mine had been shut, and to Arkansas diamonds being sold to a Fifth Avenue firm in New York.", show: "He pointed to how secretly the mine had been shut, and to Arkansas diamonds being sold to a Fifth Avenue firm in New York." },
  { say: "She writes that the lawyers thought it deserved a closer look, but it never got one. And the sabotage was never proven.", show: "She writes that the lawyers thought it deserved a closer look, but it never got one. And the sabotage was never proven." },
  { say: "If you want more stories like this one, subscribe.", show: "If you want more stories like this one, subscribe." },
  { say: "After the war, the owners found a new way to make money from the field. They charged tourists to dig.", show: "After the war, the owners found a new way to make money from the field. They charged tourists to dig." },
  { say: "In nineteen seventy-two, the state of Arkansas bought the land for seven hundred fifty thousand dollars and turned it into Crater of Diamonds State Park.", show: "In 1972, the state of Arkansas bought the land for $750,000 and turned it into Crater of Diamonds State Park." },
  { say: "And the rule stayed the same. Whatever you find is yours to keep.", show: "And the rule stayed the same. Whatever you find is yours to keep." },
  { say: "The park plows the field from time to time, and when heavy rain washes the dirt away, diamonds can turn up right on the surface.", show: "The park plows the field from time to time, and when heavy rain washes the dirt away, diamonds can turn up right on the surface." },
  { say: "In nineteen seventy-seven, a visitor found a four point two five carat canary-yellow diamond. In nineteen ninety-three, Hillary Clinton wore it in a ring to her husband's inaugural ball.", show: "In 1977, a visitor found a 4.25-carat canary-yellow diamond. In 1993, Hillary Clinton wore it in a ring to her husband's inaugural ball." },
  { say: "In nineteen ninety, a local woman named Shirley Strawn found a stone that was cut into one of the most perfect diamonds ever graded.", show: "In 1990, a local woman named Shirley Strawn found a stone that was cut into one of the most perfect diamonds ever graded." },
  { say: "And in twenty fifteen, a woman visiting from Colorado, Bobbie Oskarson, picked up a stone in the mud she thought was quartz. It was an eight point five two carat diamond.", show: "And in 2015, a woman visiting from Colorado, Bobbie Oskarson, picked up a stone in the mud she thought was quartz. It was an 8.52-carat diamond." },
  { say: "She named it Esperanza.", show: "She named it Esperanza." },
  { say: "Visitors have now found more than thirty-seven thousand diamonds here.", show: "Visitors have now found more than 37,000 diamonds here." },
  { say: "And the mining companies never stopped wondering what lies deeper down.", show: "And the mining companies never stopped wondering what lies deeper down." },
  { say: "In the nineteen nineties, they were allowed to drill test holes and run the rock through a plant. The holes mapped the old volcano hundreds of feet down.", show: "In the 1990s, they were allowed to drill test holes and run the rock through a plant. The holes mapped the old volcano hundreds of feet down." },
  { say: "But the tests found too few diamonds to pay. Again.", show: "But the tests found too few diamonds to pay. Again." },
  { say: "Soon after, Arkansas banned commercial mining tests at the park for twenty years, and lawmakers later made that ban permanent.", show: "Soon after, Arkansas banned commercial mining tests at the park for 20 years, and lawmakers later made that ban permanent." },
  { say: "As for Huddleston, later stories said the farmer threw his fortune away. Historians who checked the records found he put most of the money into land, moved his family to a bigger town and bought a car. Then the Depression came, and he gave up nearly all of his land.", show: "As for Huddleston, later stories said the farmer threw his fortune away. Historians who checked the records found he put most of the money into land, moved his family to a bigger town and bought a car. Then the Depression came, and he gave up nearly all of his land." },
  { say: "He died in nineteen forty-one, and he's buried three miles from the diamond field.", show: "He died in 1941, and he's buried 3 miles from the diamond field." },
  { say: "Bad luck, or sabotage? Either way, the companies lost. And the farmer's field ended up belonging to anyone with a shovel.", show: "Bad luck, or sabotage? Either way, the companies lost. And the farmer's field ended up belonging to anyone with a shovel." },
];

const WPS = 3.0, PAUSE = 0.35;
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
let _W: Word[] | null = null;
const allWords = () => (_W ??= words());
/** frame of a word's onset inside a segment (first match of `w`, case-insensitive), for cuts and reaction timing */
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
export const wordAt = (seg: number, w: string, fallbackU = 0.5) => {
  const ws = allWords().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
export const segAt = (seg: number) => Math.round(SEG_TIMES[seg][0] * FPS);

/** chapter tags (and the description's chapter list) */
export const CHAPTERS: { seg: number; num: string; title: string }[] = [
  { seg: 4, num: "1", title: "A farmer's pebble" },
  { seg: 14, num: "2", title: "The diamond town" },
  { seg: 17, num: "3", title: "The mine that never paid" },
  { seg: 21, num: "4", title: "Fire in the night" },
  { seg: 26, num: "5", title: "Uncle Sam" },
  { seg: 30, num: "6", title: "The investigation" },
  { seg: 40, num: "7", title: "Finders keepers" },
  { seg: 49, num: "8", title: "Deeper down" },
  { seg: 53, num: "END", title: "The farmer" },
];
