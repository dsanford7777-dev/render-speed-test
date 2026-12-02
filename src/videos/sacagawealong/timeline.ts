// "Did Sacagawea Really Die in 1812? Her Grave Says 1884" (Paradox Town Explained), 1920 x 1080.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Sacagawea has a granite headstone on the Wind River Reservation in Wyoming. It says she died on April ninth, eighteen eighty-four.", show: "Sacagawea has a granite headstone on the Wind River Reservation in Wyoming. It says she died on April 9th, 1884." },
  { say: "But seventy-two years before that date, a fur-post clerk more than four hundred miles away wrote that she had just died.", show: "But 72 years before that date, a fur-post clerk more than 400 miles away wrote that she had just died." },
  { say: "And a third people, the Hidatsa, say both of those are wrong.", show: "And a third people, the Hidatsa, say both of those are wrong." },
  { say: "So where did her story really end? If you like history that doesn't add up, subscribe. Let's start with what everybody agrees on.", show: "So where did her story really end? If you like history that doesn't add up, subscribe. Let's start with what everybody agrees on." },
  { say: "In the winter of eighteen oh four, Lewis and Clark hired a French-Canadian trader named Toussaint Charbonneau as an interpreter.", show: "In the winter of 1804, Lewis and Clark hired a French-Canadian trader named Toussaint Charbonneau as an interpreter." },
  { say: "The captains wrote that he had two Shoshone wives. One of them, a teenager called Sacagawea, came along, carrying a baby boy born that winter.", show: "The captains wrote that he had two Shoshone wives. One of them, a teenager called Sacagawea, came along, carrying a baby boy born that winter." },
  { say: "For the next year and a half she crossed the continent with more than thirty men, to the Pacific and back. When it was over, Charbonneau was paid five hundred dollars and thirty-three cents. She was paid nothing.", show: "For the next year and a half she crossed the continent with more than 30 men, to the Pacific and back. When it was over, Charbonneau was paid $500.33. She was paid nothing." },
  { say: "She was not the guide of the legend. But when the expedition needed horses to cross the mountains, it was the Shoshone they bought them from, and she helped do the talking.", show: "She was not the guide of the legend. But when the expedition needed horses to cross the mountains, it was the Shoshone they bought them from, and she helped do the talking." },
  { say: "And Clark noticed something else. A woman with a party of men, he wrote, is a token of peace.", show: "And Clark noticed something else. A woman with a party of men, he wrote, is a token of peace." },
  { say: "He grew fond of her little boy, nicknamed him Pomp, and offered to raise and educate him.", show: "He grew fond of her little boy, nicknamed him Pomp, and offered to raise and educate him." },
  { say: "In eighteen oh nine the family took him up on it, and came down to St. Louis. Two years later, a traveler on a Missouri riverboat met Charbonneau's wife heading back north. He wrote that she had become sickly, and longed to see her own country again.", show: "In 1809 the family took him up on it, and came down to St. Louis. Two years later, a traveler on a Missouri riverboat met Charbonneau's wife heading back north. He wrote that she had become sickly, and longed to see her own country again." },
  { say: "In the summer of eighteen twelve, Charbonneau signed on with the Missouri Fur Company and went upriver to a new trading post, Fort Manuel.", show: "In the summer of 1812, Charbonneau signed on with the Missouri Fur Company and went upriver to a new trading post, Fort Manuel." },
  { say: "It stood on a bluff above the Missouri, near where North and South Dakota meet today. The fort's clerk, John Luttig, kept a daily journal.", show: "It stood on a bluff above the Missouri, near where North and South Dakota meet today. The fort's clerk, John Luttig, kept a daily journal." },
  { say: "On Sunday, December twentieth, he wrote: this evening the wife of Charbonneau died of a putrid fever. She was a good and the best woman in the fort, aged about twenty-five. She left a fine infant girl.", show: "On Sunday, December 20th, he wrote: this evening the wife of Charbonneau died of a putrid fever. She was a good and the best woman in the fort, aged about 25. She left a fine infant girl." },
  { say: "A few months later, the fort was abandoned. No grave was ever marked.", show: "A few months later, the fort was abandoned. No grave was ever marked." },
  { say: "The next summer, a court in St. Louis named a guardian for the Charbonneau children: William Clark.", show: "The next summer, a court in St. Louis named a guardian for the Charbonneau children: William Clark." },
  { say: "And some time between eighteen twenty-five and eighteen twenty-eight, Clark went down the list of everyone who had made the journey, and wrote what had become of them. Next to her name he wrote one word. Dead.", show: "And some time between 1825 and 1828, Clark went down the list of everyone who had made the journey, and wrote what had become of them. Next to her name he wrote one word. Dead." },
  { say: "For most historians, that settles it. A journal written that night, and the word of the man who knew her.", show: "For most historians, that settles it. A journal written that night, and the word of the man who knew her." },
  { say: "But read the journal again. Luttig never wrote a name. He wrote: the wife of Charbonneau. And Charbonneau had two.", show: "But read the journal again. Luttig never wrote a name. He wrote: the wife of Charbonneau. And Charbonneau had two." },
  { say: "The journal itself sat unpublished until nineteen twenty.", show: "The journal itself sat unpublished until 1920." },
  { say: "By then, Sacagawea had become a national heroine. Statues were going up. And in Wyoming, people believed they knew where she was buried.", show: "By then, Sacagawea had become a national heroine. Statues were going up. And in Wyoming, people believed they knew where she was buried." },
  { say: "On the Wind River Reservation, the Eastern Shoshone remembered a very old woman they called Po-ree-vo. Chief Woman.", show: "On the Wind River Reservation, the Eastern Shoshone remembered a very old woman they called Porivo. Chief Woman." },
  { say: "They said she had left Charbonneau, lived for years among the Comanche, and finally come home to her own people at Fort Bridger.", show: "They said she had left Charbonneau, lived for years among the Comanche, and finally come home to her own people at Fort Bridger." },
  { say: "And she told stories. About a long journey with white men, all the way to the great water.", show: "And she told stories. About a long journey with white men, all the way to the great water." },
  { say: "She was found dead on the morning of April ninth, eighteen eighty-four. The mission's priest, John Roberts, buried her, and wrote it in his book: Bazil's mother. Shoshone. Age, one hundred.", show: "She was found dead on the morning of April 9th, 1884. The mission's priest, John Roberts, buried her, and wrote it in his book: Bazil's mother. Shoshone. Age, 100." },
  { say: "In nineteen oh seven, a University of Wyoming professor named Grace Hebard was searching for Sacagawea, and the priest pointed to that grave.", show: "In 1907, a University of Wyoming professor named Grace Hebard was searching for Sacagawea, and the priest pointed to that grave." },
  { say: "Two years later a marker went up. In nineteen twenty-five the government sent its own investigator, Doctor Charles Eastman, a Dakota physician. He interviewed elders in several tribes, and reported that Po-ree-vo was Sacagawea.", show: "Two years later a marker went up. In 1925 the government sent its own investigator, Dr. Charles Eastman, a Dakota physician. He interviewed elders in several tribes, and reported that Porivo was Sacagawea." },
  { say: "Critics point out that much of what he was told was second or third hand. But in nineteen sixty-three the granite headstone was set over the grave, and it is still there.", show: "Critics point out that much of what he was told was second or third hand. But in 1963 the granite headstone was set over the grave, and it is still there." },
  { say: "There is a problem, though. The Wind River account says her son Baptiste lived and died there too. Records show Jean Baptiste Charbonneau died in Oregon, in eighteen sixty-six.", show: "There is a problem, though. The Wind River account says her son Baptiste lived and died there too. Records show Jean Baptiste Charbonneau died in Oregon, in 1866." },
  { say: "And there is one more account. In nineteen twenty-three, on the Fort Berthold Reservation in North Dakota, a Hidatsa elder named Bulls Eye asked to speak with an Army officer.", show: "And there is one more account. In 1923, on the Fort Berthold Reservation in North Dakota, a Hidatsa elder named Bulls Eye asked to speak with an Army officer." },
  { say: "He said the white men had it wrong. Sacagawea was his grandmother. She was Hidatsa, not Shoshone. And she had not died young.", show: "He said the white men had it wrong. Sacagawea was his grandmother. She was Hidatsa, not Shoshone. And she had not died young." },
  { say: "In his telling, the woman who died at Fort Manuel was Charbonneau's other wife.", show: "In his telling, the woman who died at Fort Manuel was Charbonneau's other wife." },
  { say: "He said she lived until eighteen sixty-nine, and died after an attack on their wagon party in Montana. He was a small boy, and he was there.", show: "He said she lived until 1869, and died after an attack on their wagon party in Montana. He was a small boy, and he was there." },
  { say: "In twenty twenty-one, the Mandan, Hidatsa and Arikara Nation published that history as a book. Its subtitle is: They Got It Wrong.", show: "In 2021, the Mandan, Hidatsa and Arikara Nation published that history as a book. Its subtitle is: They Got It Wrong." },
  { say: "So today there are three endings. Eighteen twelve, on the Missouri. Eighteen sixty-nine, in Montana. Eighteen eighty-four, in Wyoming.", show: "So today there are three endings. 1812, on the Missouri. 1869, in Montana. 1884, in Wyoming." },
  { say: "Near Mobridge, South Dakota, a monument paid for by schoolchildren says her grave is somewhere near old Fort Manuel. At Fort Washakie, the headstone says she is right here.", show: "Near Mobridge, South Dakota, a monument paid for by schoolchildren says her grave is somewhere near old Fort Manuel. At Fort Washakie, the headstone says she is right here." },
  { say: "No one has ever identified her remains at any of them. Most historians still side with the clerk's journal. The Shoshone and the Hidatsa stand by their own.", show: "No one has ever identified her remains at any of them. Most historians still side with the clerk's journal. The Shoshone and the Hidatsa stand by their own." },
  { say: "If you enjoyed this, subscribe for a new weird history story every day.", show: "If you enjoyed this, subscribe for a new weird history story every day." },
  { say: "So here's my question. When a written record and a people's memory disagree... which one do you trust?", show: "So here's my question. When a written record and a people's memory disagree... which one do you trust?" },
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
  { seg: 4, num: "1", title: "THE INTERPRETER'S WIFE" },
  { seg: 10, num: "2", title: "FORT MANUEL" },
  { seg: 15, num: "3", title: "ONE WORD" },
  { seg: 18, num: "4", title: "NO NAME" },
  { seg: 21, num: "5", title: "PORIVO" },
  { seg: 25, num: "6", title: "THE HEADSTONE" },
  { seg: 29, num: "7", title: "A THIRD ANSWER" },
  { seg: 34, num: "8", title: "THREE ENDINGS" },
];

// ---------------- shots ----------------
/** k: "3d" = rendered scene (story3d.ts), "2d" = motion graphic (boards.tsx). A shot starts at segment `s` (or at word
 *  `w` inside it) and runs until the next shot. g = graphic / shot key. */
export type Kind = "3d" | "2d";
type RawShot = { s: number; w: string | null; k: Kind; g: string };
const D3 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "3d", g }), D2 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "2d", g });
const raw: RawShot[] = [
  // cold open
  D3(0, null, "hook"), D3(0, "it", "stone84"),
  D3(1, null, "clerk"), D2(1, "more", "n440"),
  D3(2, null, "elder"), D2(2, "both", "bothwrong"),
  D3(3, null, "three"), D3(3, "if", "windL"),
  // 1 the interpreter's wife
  D3(4, null, "fort2"), D2(4, "toussaint", "charb"),
  D3(5, null, "wives"), D3(5, "one", "sac"), D2(5, "carrying", "baby"),
  D2(6, null, "journey"), D2(6, "when", "pay"),
  D3(7, null, "sac2"), D2(7, "horses", "horses"),
  D2(8, null, "peace"),
  D3(9, null, "clarkL"), D2(9, "nicknamed", "pomp"),
  // 2 Fort Manuel
  D2(10, null, "stl"), D3(10, "two", "couple"), D2(10, "sickly", "sickly"),
  D3(11, null, "fort"), D3(11, "upriver", "river"),
  D3(12, null, "fort3"), D3(12, "clerk", "write"),
  D3(13, null, "journal"), D3(13, "died", "window"), D3(13, "she", "best"), D2(13, "left", "girl"),
  D3(14, null, "fortdusk"), D2(14, "no", "nograve"),
  // 3 one word
  D2(15, null, "guardian"), D3(15, "william", "clark"),
  D3(16, null, "clarkL"), D3(16, "next", "dead"),
  D2(17, null, "settles"),
  // 4 no name
  D3(18, null, "noname"), D3(18, "and", "wives"),
  D2(19, null, "n1920"),
  D2(20, null, "heroine"), D3(20, "wyoming", "windriver"),
  // 5 Porivo
  D3(21, null, "porivo"), D2(21, "chief", "chief"),
  D2(22, null, "life"),
  D3(23, null, "tale"),
  D3(24, null, "burial"), D3(24, "wrote", "book"),
  // 6 the headstone
  D3(25, null, "said"), D2(25, "grace", "hebard"),
  D2(26, null, "grave"), D3(26, "he", "porivo2"),
  D2(27, null, "critics"), D3(27, "but", "raised"),
  D2(28, null, "baptiste"),
  // 7 a third answer
  D2(29, null, "n1923"), D3(29, "hidatsa", "elder"),
  D3(30, null, "council"), D2(30, "she", "hidatsa"),
  D3(31, null, "wives2"),
  D3(32, null, "map3"), D3(32, "small", "elder2"),
  D2(33, null, "thebook"),
  // 8 three endings
  D2(34, null, "endings"),
  D2(35, null, "mobridge"), D3(35, "at", "stoneR"),
  D2(36, null, "remains"), D3(36, "most", "clerk2"), D3(36, "the", "three2"),
  D3(37, null, "windR"),
  D2(38, null, "endq"),
];
export type ShotDef = RawShot & { id: number; a: number; b: number };
export const SHOTS: ShotDef[] = raw.map((r, i) => ({ ...r, id: i + 1, a: 0, b: 0 }));
SHOTS.forEach((s, i) => { s.a = i === 0 ? 0 : (s.w ? wordAt(s.s, s.w) : segAt(s.s)) - 2; }); // cuts land ~2 f before the word
SHOTS.forEach((s, i) => { s.b = i === SHOTS.length - 1 ? VOICE_END : SHOTS[i + 1].a; });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? null;
/** chapter-start crossfade (frames) */
export const XFADE = 10;
export const CHAPTER_SHOTS = new Set(CHAPTERS.map((c) => SHOTS.find((s) => s.s >= c.seg)!.id));
