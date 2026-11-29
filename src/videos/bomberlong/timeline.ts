// "Lost for Two Years" (Paradox Town Explained), 1920 x 1080: the B-17 lost over Wyoming, June 28, 1943, found Aug 12, 1945.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "There's a ridge in Wyoming where, if the sun hits it just right, something on top flashes back at you.", show: "There's a ridge in Wyoming where, if the sun hits it just right, something on top flashes back at you." },
  { say: "It's the tail of a bomber. And for two whole years, nobody could find it.", show: "It's the tail of a bomber. And for two whole years, nobody could find it." },
  { say: "Not the Army. Not search planes. Not climbers sent up to look. In the end, it took two cowboys and one lucky glint.", show: "Not the Army. Not search planes. Not climbers sent up to look. In the end, it took two cowboys and one lucky glint." },
  { say: "If you like weird history, subscribe. Because this one gets stranger the closer you look.", show: "If you like weird history, subscribe. Because this one gets stranger the closer you look." },
  { say: "It starts with a brand-new plane. A B-seventeen Flying Fortress, built in California, flown to Texas for changes, then on to Pendleton, Oregon.", show: "It starts with a brand-new plane. A B-17 Flying Fortress, built in California, flown to Texas for changes, then on to Pendleton, Oregon." },
  { say: "Its crew got there at four in the afternoon on June twenty-eighth, nineteen forty-three. And they had barely met.", show: "Its crew got there at 4 in the afternoon on June 28, 1943. And they had barely met." },
  { say: "They'd been picked to fill the last slot in a group of thirty bombers, after another crew couldn't make the trip.", show: "They'd been picked to fill the last slot in a group of 30 bombers, after another crew couldn't make the trip." },
  { say: "The pilot was Billy Ronnahan. Twenty-four. A New York City cop before the war, who already owned his own plane.", show: "The pilot was Billy Ronaghan. 24. A New York City cop before the war, who already owned his own plane." },
  { say: "His co-pilot, Tony Tih-lotta, had a little boy at home and another baby on the way.", show: "His co-pilot, Tony Tilotta, had a little boy at home and another baby on the way." },
  { say: "One of the gunners, Lewis Shepard, had written to his mother that he'd only just met the pilot.", show: "One of the gunners, Lewis Shepard, had written to his mother that he'd only just met the pilot." },
  { say: "Ten men in all, most of them twenty-one or twenty-two. Their orders: fly to Grand Island, Nebraska, join the group, and then, almost certainly, the war in Europe.", show: "10 men in all, most of them 21 or 22. Their orders: fly to Grand Island, Nebraska, join the group, and then, almost certainly, the war in Europe." },
  { say: "At nine that night, they took off. The plan was simple. Four hours, straight east, at fifteen thousand feet.", show: "At 9 that night, they took off. The plan was simple. 4 hours, straight east, at 15,000 feet." },
  { say: "A second bomber was meant to fly with them. Accounts don't agree on whether it did. But only one of the two ever reached Nebraska.", show: "A second bomber was meant to fly with them. Accounts don't agree on whether it did. But only one of the two ever reached Nebraska." },
  { say: "Around midnight, Ronnahan came on the radio. He gave his position: near the Powder River, in Wyoming, about forty miles from Casper.", show: "Around midnight, Ronaghan came on the radio. He gave his position: near the Powder River, in Wyoming, about 40 miles from Casper." },
  { say: "It was the last thing anyone ever heard from that plane.", show: "It was the last thing anyone ever heard from that plane." },
  { say: "There was no moon that night, and the weather was bad. In Nebraska, midnight came and went. The bomber never landed.", show: "There was no moon that night, and the weather was bad. In Nebraska, midnight came and went. The bomber never landed." },
  { say: "The next day, the search began. Planes out of Casper flew over central Wyoming, from the Idaho line all the way to South Dakota.", show: "The next day, the search began. Planes out of Casper flew over central Wyoming, from the Idaho line all the way to South Dakota." },
  { say: "For a week, they found nothing. The search was called off, and in July, ten families got the same telegram. Missing.", show: "For a week, they found nothing. The search was called off, and in July, 10 families got the same telegram. Missing." },
  { say: "A year later, the plane still hadn't turned up. So the Army tried again.", show: "A year later, the plane still hadn't turned up. So the Army tried again." },
  { say: "This time they went after the mountains. The Wind River Range, the Ab-sorka Range, and the Bighorns, with a mountain rescue team from Utah helping on the ground.", show: "This time they went after the mountains. The Wind River Range, the Absaroka Range, and the Bighorns, with a mountain rescue team from Utah helping on the ground." },
  { say: "The Bighorn forest supervisor even told them the one place nobody had checked: a ring about five miles around Cloud Peak, the highest point in the range.", show: "The Bighorn forest supervisor even told them the one place nobody had checked: a ring about 5 miles around Cloud Peak, the highest point in the range." },
  { say: "They searched. And still, nothing.", show: "They searched. And still, nothing." },
  { say: "So how do you lose a bomber with a wingspan of more than a hundred feet?", show: "So how do you lose a bomber with a wingspan of more than 100 feet?" },
  { say: "It was more than a hundred miles off its route, and far north of where Ronnahan said he was.", show: "It was more than 100 miles off its route, and far north of where Ronaghan said he was." },
  { say: "It was way up above the tree line, near the top of the range, so there were no snapped trees to point the way. And snow covered it.", show: "It was way up above the tree line, near the top of the range, so there were no snapped trees to point the way. And snow covered it." },
  { say: "And the plane was painted dull, to be hard to see from the air. On a gray ridge of broken rock, it looked like more rock.", show: "And the plane was painted dull, to be hard to see from the air. On a gray ridge of broken rock, it looked like more rock." },
  { say: "Then came Sunday, August twelfth, nineteen forty-five. Two cowboys, Burl Bayder and Albert Kirkpatrick, were up in the Bighorns working cattle.", show: "Then came Sunday, August 12, 1945. Two cowboys, Berl Bader and Albert Kirkpatrick, were up in the Bighorns working cattle." },
  { say: "And high on the skyline, something flashed.", show: "And high on the skyline, something flashed." },
  { say: "Two winters of snow and two summers of sun had stripped the paint away. The bare aluminum underneath was shining like a mirror.", show: "Two winters of snow and two summers of sun had stripped the paint away. The bare aluminum underneath was shining like a mirror." },
  { say: "The two men climbed the ridge, and they found it. Then they rode for the nearest Forest Service camp and reported what they'd seen.", show: "The two men climbed the ridge, and they found it. Then they rode for the nearest Forest Service camp and reported what they'd seen." },
  { say: "The Army moved fast. By the next day, men from the air base at Rapid City and from Air Force headquarters in Colorado were on their way.", show: "The Army moved fast. By the next day, men from the air base at Rapid City and from Air Force headquarters in Colorado were on their way." },
  { say: "They rode horses up to Misty Moon Lake, then climbed through boulder fields to almost thirteen thousand feet. Local hikers were asked to help carry the men down.", show: "They rode horses up to Misty Moon Lake, then climbed through boulder fields to almost 13,000 feet. Local hikers were asked to help carry the men down." },
  { say: "It was slow, hard work. And while they were up on that ridge, the world changed.", show: "It was slow, hard work. And while they were up on that ridge, the world changed." },
  { say: "Japan surrendered. The war those ten men had been flying to was over. And the recovery crew didn't find out until they came back down.", show: "Japan surrendered. The war those 10 men had been flying to was over. And the recovery crew didn't find out until they came back down." },
  { say: "Within days, the families finally had their answer. And the crew went home, to be buried in their own towns.", show: "Within days, the families finally had their answer. And the crew went home, to be buried in their own towns." },
  { say: "So what happened that night? The Army's report never named a cause.", show: "So what happened that night? The Army's report never named a cause." },
  { say: "The best guess is that in the dark and the bad weather, Ronnahan saw the ridge at the very last second. He pushed the throttles forward and pulled the nose up.", show: "The best guess is that in the dark and the bad weather, Ronaghan saw the ridge at the very last second. He pushed the throttles forward and pulled the nose up." },
  { say: "He almost made it. Investigators thought he needed somewhere between fifty and a hundred more feet.", show: "He almost made it. Investigators thought he needed somewhere between 50 and 100 more feet." },
  { say: "The tail clipped the top, and the plane came apart over the ridge.", show: "The tail clipped the top, and the plane came apart over the ridge." },
  { say: "Was it the weather? A bad compass? Flying too low? Nobody knows.", show: "Was it the weather? A bad compass? Flying too low? Nobody knows." },
  { say: "And the stories people tell, about a survivor, or gold bars on board? The historians who studied the crash say those aren't true.", show: "And the stories people tell, about a survivor, or gold bars on board? The historians who studied the crash say those aren't true." },
  { say: "If you want more mysteries like this one, subscribe.", show: "If you want more mysteries like this one, subscribe." },
  { say: "Right after the crew was found, the local War Dads put up a plaque with all ten names, on the shore of Florence Lake, below the ridge.", show: "Right after the crew was found, the local War Dads put up a plaque with all 10 names, on the shore of Florence Lake, below the ridge." },
  { say: "And on August twenty-second, nineteen forty-six, the Forest Service gave that unnamed ridge a name. Bomber Mountain.", show: "And on August 22, 1946, the Forest Service gave that unnamed ridge a name. Bomber Mountain." },
  { say: "The wreck is still up there today. The engines, and the tail, still clinging to the rocks.", show: "The wreck is still up there today. The engines, and the tail, still clinging to the rocks." },
  { say: "Over the years, people hauled off pieces. Some of them, propeller blades and machine guns, turned up at a museum in Buffalo, Wyoming, left with no name attached.", show: "Over the years, people hauled off pieces. Some of them, propeller blades and machine guns, turned up at a museum in Buffalo, Wyoming, left with no name attached." },
  { say: "And if you stand below the western slope when the sun is just right, you'll still see it flash. The same flash that brought them home.", show: "And if you stand below the western slope when the sun is just right, you'll still see it flash. The same flash that brought them home." },
  { say: "So here's my question. What do you think sent them more than a hundred miles off course?", show: "So here's my question. What do you think sent them more than 100 miles off course?" },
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
  { seg: 4, num: "1", title: "A BRAND-NEW PLANE" },
  { seg: 7, num: "2", title: "TEN MEN" },
  { seg: 11, num: "3", title: "THE LAST CALL" },
  { seg: 16, num: "4", title: "THE SEARCH" },
  { seg: 22, num: "5", title: "HIDING IN PLAIN SIGHT" },
  { seg: 26, num: "6", title: "THE GLINT" },
  { seg: 30, num: "7", title: "BRINGING THEM HOME" },
  { seg: 35, num: "8", title: "WHAT HAPPENED?" },
  { seg: 42, num: "9", title: "BOMBER MOUNTAIN" },
];

// ---------------- shots ----------------
/** k: "3d" = rendered scene (story3d.ts), "2d" = motion graphic (boards.tsx). A shot starts at segment `s` (or at word
 *  `w` inside it) and runs until the next shot. g = graphic / shot key. */
export type Kind = "3d" | "2d";
type RawShot = { s: number; w: string | null; k: Kind; g: string };
const D3 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "3d", g }), D2 = (s: number, w: string | null, g: string): RawShot => ({ s, w, k: "2d", g });
const raw: RawShot[] = [
  // cold open
  D3(0, null, "today"), D3(0, "something", "shines"),
  D3(1, null, "tailT"), D2(1, "two", "twoyears"),
  D3(2, null, "week"), D3(2, "search", "ranges"), D3(2, "climbers", "climbers"), D3(2, "two", "cowboys"), D3(2, "glint", "flash"),
  D3(3, null, "hookL"),
  // 1 a brand-new plane
  D3(4, null, "new"), D2(4, "built", "built"),
  D3(5, null, "fieldday"), D3(5, "barely", "crewwalk"),
  D2(6, null, "n30"),
  // 2 ten men
  D3(7, null, "pilotT"), D2(7, "new", "pilotcard"),
  D3(8, null, "tilotta"),
  D3(9, null, "shepard"),
  D3(10, null, "ten"), D2(10, "most", "ages"), D3(10, "orders", "route"),
  // 3 the last call
  D3(11, null, "takeoff"), D2(11, "four", "plan"),
  D3(12, null, "two"), D2(12, "only", "onlyone"),
  D3(13, null, "cockpit"), D3(13, "powder", "powder"),
  D3(14, null, "radio"),
  D3(15, null, "nightfly"), D3(15, "nebraska", "radio2"),
  // 4 the search
  D3(16, null, "week"), D3(16, "idaho", "nothing"),
  D2(17, null, "aweek"), D3(17, "telegram", "parlour"),
  D3(18, null, "mountain"),
  D2(19, null, "ranges3"), D3(19, "utah", "climbers"),
  D3(20, null, "ring"), D3(20, "ring", "ringc"),
  D3(21, null, "still"),
  // 5 hiding in plain sight
  D2(22, null, "wingspan"),
  D2(23, null, "offroute"),
  D3(24, null, "trees"), D3(24, "snow", "snow"),
  D3(25, null, "painted"), D3(25, "gray", "rocks"),
  // 6 the glint
  D3(26, null, "cowboys"), D3(26, "kirkpatrick", "names"), D3(26, "working", "cattle"),
  D3(27, null, "look"), D3(27, "flashed", "flash"),
  D3(28, null, "worn"), D3(28, "bare", "bare"),
  D3(29, null, "found"), D3(29, "rode", "campride"),
  // 7 bringing them home
  D3(30, null, "twist"),
  D3(31, null, "ride"),
  D3(32, null, "ride2"),
  D3(33, null, "down"), D3(33, "war", "over"), D3(33, "recovery", "ended"),
  D3(34, null, "parlour2"), D3(34, "crew", "plaque"),
  // 8 what happened?
  D2(35, null, "nocause"),
  D3(36, null, "course"), D3(36, "pushed", "cockpit2"),
  D2(37, null, "feet"),
  D3(38, null, "because"),
  D2(39, null, "why"),
  D2(40, null, "myths"),
  D3(41, null, "hookR"),
  // 9 Bomber Mountain
  D3(42, null, "plaque"),
  D2(43, null, "named"), D3(43, "bomber", "today2"),
  D3(44, null, "tailT"),
  D3(45, null, "museum"),
  D3(46, null, "hiker"), D3(46, "flash", "shines"),
  D2(47, null, "endq"),
];
export type ShotDef = RawShot & { id: number; a: number; b: number };
export const SHOTS: ShotDef[] = raw.map((r, i) => ({ ...r, id: i + 1, a: 0, b: 0 }));
SHOTS.forEach((s, i) => { s.a = i === 0 ? 0 : (s.w ? wordAt(s.s, s.w) : segAt(s.s)) - 2; }); // cuts land ~2 f before the word
SHOTS.forEach((s, i) => { s.b = i === SHOTS.length - 1 ? VOICE_END : SHOTS[i + 1].a; });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? null;
/** chapter-start crossfade (frames) */
export const XFADE = 10;
export const CHAPTER_SHOTS = new Set(CHAPTERS.map((c) => SHOTS.find((s) => s.s >= c.seg)!.id));
