// "Lost for Two Years: Bomber Mountain" (Paradox Town long-form, Dec 2026), 1920 x 1080: the B-17 lost over Wyoming, June 28, 1943, found Aug 12, 1945.
// Built on the Bomber Short's world (src/videos/bomber). Everything is timed from SEGMENTS (seconds);
// scripts/align.py rewrites SEG_TIMES and WORDS from the voice. Fact check: factcheck.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "In August, nineteen forty-five, while America celebrated the end of World War Two, a group of soldiers were climbing a ridge almost thirteen thousand feet up in Wyoming. They had no idea the war was over.", show: "In August, 1945, while America celebrated the end of World War 2, a group of soldiers were climbing a ridge almost 13,000 feet up in Wyoming. They had no idea the war was over." },
  { say: "They were climbing to a bomber that had been missing for two years. With ten men still on board.", show: "They were climbing to a bomber that had been missing for two years. With ten men still on board." },
  { say: "The Army had searched for it twice. Planes, climbers, three whole mountain ranges. In the end, it was found by two cowboys and one flash of light.", show: "The Army had searched for it twice. Planes, climbers, 3 whole mountain ranges. In the end, it was found by 2 cowboys and 1 flash of light." },
  { say: "And how it stayed hidden for so long is the strangest part. If you like weird history, subscribe.", show: "And how it stayed hidden for so long is the strangest part. If you like weird history, subscribe." },
  { say: "It starts with a brand-new B-seventeen Flying Fortress. Built in California, flown to Texas for changes, then on to Pendleton, Oregon.", show: "It starts with a brand-new B-17 Flying Fortress. Built in California, flown to Texas for changes, then on to Pendleton, Oregon." },
  { say: "Its crew got there on the afternoon of June twenty-eighth, nineteen forty-three. And most of them had barely met.", show: "Its crew got there on the afternoon of June 28th, 1943. And most of them had barely met." },
  { say: "They'd been picked to fill the last slot in a group of thirty bombers, after another crew couldn't make the trip.", show: "They'd been picked to fill the last slot in a group of 30 bombers, after another crew couldn't make the trip." },
  { say: "And they were being rushed. Crews were needed in Europe, and parts of their training had been cut short. One historian who studied them put it simply: they didn't have enough time.", show: "And they were being rushed. Crews were needed in Europe, and parts of their training had been cut short. One historian who studied them put it simply: they didn't have enough time." },
  { say: "The pilot was Billy Ronnahan, twenty-four. Before the war, he was a New York City cop in the Bronx. He already flew his own small plane, and after Pearl Harbor, he signed up along with his two older brothers.", show: "The pilot was Billy Ronaghan, 24. Before the war, he was a New York City cop in the Bronx. He already flew his own small plane, and after Pearl Harbor, he signed up along with his 2 older brothers." },
  { say: "His co-pilot, Tony Tih-lotta, had fixed airplanes in Houston. He had a little boy at home, and his wife Elsie was expecting their second.", show: "His co-pilot, Tony Tilotta, had fixed airplanes in Houston. He had a little boy at home, and his wife Elsie was expecting their second." },
  { say: "The navigator, Leonard Phillips, had been in the Army since nineteen forty. The bombardier, Charles Suppes, loved drama and art, and drew cartoons in his spare time.", show: "The navigator, Leonard Phillips, had been in the Army since 1940. The bombardier, Charles Suppes, loved drama and art, and drew cartoons in his spare time." },
  { say: "The flight engineer, James Hinds, was twenty-five, the oldest man on board.", show: "The flight engineer, James Hinds, was 25, the oldest man on board." },
  { say: "His assistant, Vaughn Miller, had tried to marry his sweetheart, Ruth, on his last leave home. A washed-out bridge stopped the wedding.", show: "His assistant, Vaughn Miller, had tried to marry his sweetheart, Ruth, on his last leave home. A washed-out bridge stopped the wedding." },
  { say: "Ferguson Bell, from Alabama, ran the radio. His assistant, Junior Newburn, from Oklahoma, had just bought his mother a new set of dishes.", show: "Ferguson Bell, from Alabama, ran the radio. His assistant, Junior Newburn, from Oklahoma, had just bought his mother a new set of dishes." },
  { say: "Jake Penick, a gunner from Texas, had planted trees in a national forest before the war. And Lewis Shepard, six foot three and the oldest of five boys, wrote to his mother that he'd just met the pilot, and that he seemed responsible.", show: "Jake Penick, a gunner from Texas, had planted trees in a national forest before the war. And Lewis Shepard, 6 foot 3 and the oldest of 5 boys, wrote to his mother that he'd just met the pilot, and that he seemed responsible." },
  { say: "Ten men. Most of them twenty-one or twenty-two.", show: "10 men. Most of them 21 or 22." },
  { say: "Their orders were to fly to Grand Island, Nebraska, and join their group. After that, almost certainly, the war in Europe.", show: "Their orders were to fly to Grand Island, Nebraska, and join their group. After that, almost certainly, the war in Europe." },
  { say: "At about nine that night, they took off. The plan was four hours, straight east, at fifteen thousand feet.", show: "At about 9 that night, they took off. The plan was 4 hours, straight east, at 15,000 feet." },
  { say: "A second bomber was meant to fly with them. But they were ten minutes late taking off, and only one of the two reached Nebraska.", show: "A second bomber was meant to fly with them. But they were 10 minutes late taking off, and only 1 of the 2 reached Nebraska." },
  { say: "Around midnight, Ronnahan came on the radio. He gave his position: near the Powder River, in Wyoming.", show: "Around midnight, Ronaghan came on the radio. He gave his position: near the Powder River, in Wyoming." },
  { say: "It was the last thing anyone ever heard from that plane.", show: "It was the last thing anyone ever heard from that plane." },
  { say: "There was no moon that night, and the weather was bad. In Nebraska, the bomber never landed.", show: "There was no moon that night, and the weather was bad. In Nebraska, the bomber never landed." },
  { say: "The next day, the search began. Searchers out of Casper covered central Wyoming, from the Idaho line all the way to South Dakota.", show: "The next day, the search began. Searchers out of Casper covered central Wyoming, from the Idaho line all the way to South Dakota." },
  { say: "For a week, they found nothing. Then the search was called off, and in July, ten families got the same news. Missing.", show: "For a week, they found nothing. Then the search was called off, and in July, 10 families got the same news. Missing." },
  { say: "A year went by, and the plane still hadn't turned up. So the Army tried again.", show: "A year went by, and the plane still hadn't turned up. So the Army tried again." },
  { say: "This time they went after the mountains. The Wind River Range, the Ab-sorka Range and the Bighorns, with a mountain and ski team from Utah helping on the ground.", show: "This time they went after the mountains. The Wind River Range, the Absaroka Range and the Bighorns, with a mountain and ski team from Utah helping on the ground." },
  { say: "The Bighorn forest supervisor even told them the one place nobody had checked: the area within five miles of Cloud Peak, the highest point in the range.", show: "The Bighorn forest supervisor even told them the one place nobody had checked: the area within 5 miles of Cloud Peak, the highest point in the range." },
  { say: "And still, they found nothing.", show: "And still, they found nothing." },
  { say: "So how do you lose a bomber with wings more than a hundred feet across?", show: "So how do you lose a bomber with wings more than 100 feet across?" },
  { say: "First, it was in the wrong place. More than a hundred miles off its route.", show: "First, it was in the wrong place. More than 100 miles off its route." },
  { say: "Second, it hit way up above the tree line. There were no snapped trees and no burned forest to point the way.", show: "Second, it hit way up above the tree line. There were no snapped trees and no burned forest to point the way." },
  { say: "And third, its own paint. On a gray ridge of broken rock, the bomber's paint blended right in. It looked like more rock.", show: "And third, its own paint. On a gray ridge of broken rock, the bomber's paint blended right in. It looked like more rock." },
  { say: "Then came Sunday, August twelfth, nineteen forty-five. Two cowboys, Burl Bayder and Albert Kirkpatrick, were up in the Bighorns working cattle.", show: "Then came Sunday, August 12th, 1945. 2 cowboys, Berl Bader and Albert Kirkpatrick, were up in the Bighorns working cattle." },
  { say: "And high on the skyline, something flashed.", show: "And high on the skyline, something flashed." },
  { say: "Two years of sun, wind and snow had worn the paint away. The bare aluminum underneath was shining.", show: "2 years of sun, wind and snow had worn the paint away. The bare aluminum underneath was shining." },
  { say: "The two men climbed up, and they found the wreck. Then they went to the nearest Forest Service work site to report it.", show: "The 2 men climbed up, and they found the wreck. Then they went to the nearest Forest Service work site to report it." },
  { say: "The Army moved fast. By the next day, men from the air base at Rapid City and from Air Force headquarters in Colorado were on their way.", show: "The Army moved fast. By the next day, men from the air base at Rapid City and from Air Force headquarters in Colorado were on their way." },
  { say: "They rode horses up to Misty Moon Lake, then climbed through boulder fields to the ridge. Hikers in the mountains were asked to help carry the men down.", show: "They rode horses up to Misty Moon Lake, then climbed through boulder fields to the ridge. Hikers in the mountains were asked to help carry the men down." },
  { say: "The wreck was spread across about a third of a mile. The recovery crew worked to make sure every family got something of their son back.", show: "The wreck was spread across about a third of a mile. The recovery crew worked to make sure every family got something of their son back." },
  { say: "And while they were up there, Japan surrendered. The war those ten men had been flying toward was over. The recovery crew only found out when they came back down.", show: "And while they were up there, Japan surrendered. The war those 10 men had been flying toward was over. The recovery crew only found out when they came back down." },
  { say: "Within days, the families finally had their answer. And the ten men went home, to be buried in their own towns.", show: "Within days, the families finally had their answer. And the 10 men went home, to be buried in their own towns." },
  { say: "If you want more stories like this one, subscribe.", show: "If you want more stories like this one, subscribe." },
  { say: "So what happened that night? The Army's report never named a cause.", show: "So what happened that night? The Army's report never named a cause." },
  { say: "There is one clue. One of the men was found wearing an oxygen mask. That suggests the plane was climbing.", show: "There is one clue. One of the men was found wearing an oxygen mask. That suggests the plane was climbing." },
  { say: "The best guess is that in the dark and the bad weather, Ronnahan saw the ridge at the last second, and pulled the nose up.", show: "The best guess is that in the dark and the bad weather, Ronaghan saw the ridge at the last second, and pulled the nose up." },
  { say: "He almost made it. By one estimate, he needed just fifty to a hundred more feet.", show: "He almost made it. By one estimate, he needed just 50 to 100 more feet." },
  { say: "The tail hit the top, and the plane came apart over the ridge. The report says all ten were killed instantly.", show: "The tail hit the top, and the plane came apart over the ridge. The report says all 10 were killed instantly." },
  { say: "Was it the weather? A bad compass? A crew that never had enough time to train together? Nobody knows.", show: "Was it the weather? A bad compass? A crew that never had enough time to train together? Nobody knows." },
  { say: "And the stories people tell, about a lone survivor, or gold on board? The historian who has studied this crash says neither is true. As she put it, you didn't send payroll with a bombing crew.", show: "And the stories people tell, about a lone survivor, or gold on board? The historian who has studied this crash says neither is true. As she put it, you didn't send payroll with a bombing crew." },
  { say: "A local group called the War Dads put up a plaque for the crew near Florence Lake, below the ridge.", show: "A local group called the War Dads put up a plaque for the crew near Florence Lake, below the ridge." },
  { say: "And on August twenty-second, nineteen forty-six, the Forest Service gave that unnamed ridge a name. Bomber Mountain.", show: "And on August 22nd, 1946, the Forest Service gave that unnamed ridge a name. Bomber Mountain." },
  { say: "The wreck is still up there today. The engines and pieces of the plane, still lying on the rocks.", show: "The wreck is still up there today. The engines and pieces of the plane, still lying on the rocks." },
  { say: "Over the years, people hauled off pieces. Some of them, propeller blades and machine guns, were left at a museum in Buffalo, Wyoming, with no name attached.", show: "Over the years, people hauled off pieces. Some of them, propeller blades and machine guns, were left at a museum in Buffalo, Wyoming, with no name attached." },
  { say: "And if you stand below the ridge when the sun is just right, you might still catch a flash. The same flash that brought them home.", show: "And if you stand below the ridge when the sun is just right, you might still catch a flash. The same flash that brought them home." },
  { say: "So, what do you think sent them more than a hundred miles off course?", show: "So, what do you think sent them more than 100 miles off course?" },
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
  { seg: 4, num: "1", title: "A brand-new plane" },
  { seg: 8, num: "2", title: "Ten men" },
  { seg: 16, num: "3", title: "The last call" },
  { seg: 22, num: "4", title: "The search" },
  { seg: 28, num: "5", title: "Hiding in plain sight" },
  { seg: 32, num: "6", title: "The glint" },
  { seg: 36, num: "7", title: "Bringing them home" },
  { seg: 42, num: "8", title: "What happened?" },
  { seg: 49, num: "END", title: "Bomber Mountain" },
];
