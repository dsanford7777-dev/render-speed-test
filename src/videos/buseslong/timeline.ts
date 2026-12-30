// "Why School Buses Are Yellow" (Paradox Town long-form, Dec 2026), 1920 x 1080: Frank Cyr's 1939 conference and what came before and after.
// Built on the School Buses Short's world (src/videos/buses, copied here). Everything is timed from SEGMENTS (seconds);
// scripts/align.py rewrites SEG_TIMES and WORDS from the voice. Fact check: factcheck.md (VERIFIED).
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "In April, nineteen thirty-nine, fifty strips of paint hung on one wall in New York. Lemon yellow at one end. Deep orange-red at the other.", show: "In April, 1939, 50 strips of paint hung on one wall in New York. Lemon yellow at one end. Deep orange-red at the other." },
  { say: "In front of them sat officials from every state in the country, bus builders and paint experts. One of their jobs was to pick the color of every school bus in America.", show: "In front of them sat officials from every state in the country, bus builders and paint experts. One of their jobs was to pick the color of every school bus in America." },
  { say: "You know which one they picked. But here's the strange part. Almost ninety years later, there's still no federal law that says a school bus has to be yellow.", show: "You know which one they picked. But here's the strange part. Almost 90 years later, there's still no federal law that says a school bus has to be yellow." },
  { say: "So how did one color end up on about half a million buses?", show: "So how did one color end up on about half a million buses?" },
  { say: "If you like weird history, subscribe.", show: "If you like weird history, subscribe." },
  { say: "Before there were school buses, there were kid hacks.", show: "Before there were school buses, there were kid hacks." },
  { say: "In the late eighteen hundreds, children who lived too far from school to walk rode in wagons pulled by horses.", show: "In the late 1800s, children who lived too far from school to walk rode in wagons pulled by horses." },
  { say: "In eighteen sixty-nine, Massachusetts became the first state to pay to carry children to school.", show: "In 1869, Massachusetts became the first state to pay to carry children to school." },
  { say: "In eighteen ninety-two, an Indiana company called Wayne Works built a horse-drawn school car, with wooden benches along the sides.", show: "In 1892, an Indiana company called Wayne Works built a horse-drawn school car, with wooden benches along the sides." },
  { say: "Then came engines. Builders lifted wagon bodies onto truck frames. And by nineteen nineteen, all forty-eight states were paying to get children to school.", show: "Then came engines. Builders lifted wagon bodies onto truck frames. And by 1919, all 48 states were paying to get children to school." },
  { say: "In nineteen twenty-seven, a Georgia car dealer named A. L. Luce built a bus body with a steel frame, on a Ford Model T truck. His company became Blue Bird.", show: "In 1927, a Georgia car dealer named A. L. Luce built a bus body with a steel frame, on a Ford Model T truck. His company became Blue Bird." },
  { say: "Around nineteen thirty, builders like Wayne began making buses all of steel.", show: "Around 1930, builders like Wayne began making buses all of steel." },
  { say: "But every district bought whatever it liked.", show: "But every district bought whatever it liked." },
  { say: "In Wyoming, some children rode to school in covered wagons with engines. One New York town ran purple buses. Remember that one. And in five states, buses were painted red, white and blue.", show: "In Wyoming, some children rode to school in covered wagons with engines. One New York town ran purple buses. Remember that one. And in 5 states, buses were painted red, white and blue." },
  { say: "There was no standard size, no standard door, and no standard color. And the earliest buses could barely go twenty miles an hour.", show: "There was no standard size, no standard door, and no standard color. And the earliest buses could barely go 20 miles an hour." },
  { say: "The man who fixed it grew up a long way from New York.", show: "The man who fixed it grew up a long way from New York." },
  { say: "Frank Cyr was born in nineteen hundred, in a sod house in Nebraska's Republican River Valley.", show: "Frank Cyr was born in 1900, in a sod house in Nebraska's Republican River Valley." },
  { say: "He ran the schools in a small Nebraska town called Chappell, then became a professor of rural education at Teachers College, Columbia University, in New York.", show: "He ran the schools in a small Nebraska town called Chappell, then became a professor of rural education at Teachers College, Columbia University, in New York." },
  { say: "In the nineteen thirties, he set out to learn how country children actually got to school.", show: "In the 1930s, he set out to learn how country children actually got to school." },
  { say: "Children rode in trucks, and in buses of all different colors. In one Kansas district, children rode in horse-drawn wheat wagons.", show: "Children rode in trucks, and in buses of all different colors. In one Kansas district, children rode in horse-drawn wheat wagons." },
  { say: "And everyone had a problem. Every state kept changing its own rules, which Cyr said was expensive. One state wanted a bus door twenty-four inches wide, and another state wanted thirty. One standard would let builders mass-produce buses. And safety was a growing worry.", show: "And everyone had a problem. Every state kept changing its own rules, which Cyr said was expensive. One state wanted a bus door 24 inches wide, and another state wanted 30. One standard would let builders mass-produce buses. And safety was a growing worry." },
  { say: "Cyr's answer was simple. Get everyone into one room. When he told a Columbia engineering dean, the dean laughed at him. He had once tried to standardize the light bulbs in car turn signals.", show: "Cyr's answer was simple. Get everyone into one room. When he told a Columbia engineering dean, the dean laughed at him. He had once tried to standardize the light bulbs in car turn signals." },
  { say: "With a five thousand dollar Rockefeller grant, he sent out the invitations.", show: "With a $5,000 Rockefeller grant, he sent out the invitations." },
  { say: "In April, nineteen thirty-nine, transportation officials from all forty-eight states came to Teachers College. So did bus makers, and paint experts.", show: "In April, 1939, transportation officials from all 48 states came to Teachers College. So did bus makers, and paint experts." },
  { say: "They met in the Grace Dodge Room. And for seven days, they worked through every detail.", show: "They met in the Grace Dodge Room. And for 7 days, they worked through every detail." },
  { say: "How long should a bus be? How high should the ceiling be? How wide should the aisle be? Where should the door go?", show: "How long should a bus be? How high should the ceiling be? How wide should the aisle be? Where should the door go?" },
  { say: "Cyr remembered that one question came up more than any other: will this standard improve safety?", show: "Cyr remembered that one question came up more than any other: will this standard improve safety?" },
  { say: "\"Nobody got anything out of it,\" Cyr said, \"except solving a common problem.\"", show: "\"Nobody got anything out of it,\" Cyr said, \"except solving a common problem.\"" },
  { say: "By the end of the week, they had agreed on forty-four standards.", show: "By the end of the week, they had agreed on 44 standards." },
  { say: "And one of them was about something you can't measure with a ruler. The color.", show: "And one of them was about something you can't measure with a ruler. The color." },
  { say: "Cyr hung strips of paint on the wall. Fifty shades, from lemon yellow to deep orange-red.", show: "Cyr hung strips of paint on the wall. 50 shades, from lemon yellow to deep orange-red." },
  { say: "They weren't looking for the prettiest one. They wanted the one you'd see first, in the dim light of early morning and late afternoon.", show: "They weren't looking for the prettiest one. They wanted the one you'd see first, in the dim light of early morning and late afternoon." },
  { say: "The winner was a yellow, with black letters on it.", show: "The winner was a yellow, with black letters on it." },
  { say: "\"It wasn't because we thought it was beautiful,\" Cyr said later.", show: "\"It wasn't because we thought it was beautiful,\" Cyr said later." },
  { say: "And those red, white and blue buses? \"Red, white and blue was camouflage,\" he said, \"if you think about it.\"", show: "And those red, white and blue buses? \"Red, white and blue was camouflage,\" he said, \"if you think about it.\"" },
  { say: "In the end, they allowed three slightly different shades of yellow.", show: "In the end, they allowed 3 slightly different shades of yellow." },
  { say: "The color got an official name: National School Bus Chrome. Today, it's called National School Bus Glossy Yellow.", show: "The color got an official name: National School Bus Chrome. Today, it's called National School Bus Glossy Yellow." },
  { say: "So did every bus in America turn yellow overnight? Not even close.", show: "So did every bus in America turn yellow overnight? Not even close." },
  { say: "The conference couldn't make a law. Each state decided for itself. Utah didn't even wait. It adopted the standards before the final report came out, and state after state followed.", show: "The conference couldn't make a law. Each state decided for itself. Utah didn't even wait. It adopted the standards before the final report came out, and state after state followed." },
  { say: "Years later, a Blue Bird executive put it this way: \"Without that structure, there never would have been a viable school-bus industry.\"", show: "Years later, a Blue Bird executive put it this way: \"Without that structure, there never would have been a viable school-bus industry.\"" },
  { say: "But one state held out. Minnesota kept its own color, Minnesota Golden Orange... until the nineteen seventies, when it became the last state to switch.", show: "But one state held out. Minnesota kept its own color, Minnesota Golden Orange... until the 1970s, when it became the last state to switch." },
  { say: "The color stuck. Almost everything else about the bus kept changing.", show: "The color stuck. Almost everything else about the bus kept changing." },
  { say: "In nineteen seventy-four, Congress ordered federal safety rules just for school buses. And in nineteen seventy-seven came tall padded seats, set close together, so children are boxed in like eggs in a carton.", show: "In 1974, Congress ordered federal safety rules just for school buses. And in 1977 came tall padded seats, set close together, so children are boxed in like eggs in a carton." },
  { say: "Buses got flashing red warning lights, and a stop arm that swings out from the side. In nineteen ninety-two, federal rules required a stop arm on every new school bus.", show: "Buses got flashing red warning lights, and a stop arm that swings out from the side. In 1992, federal rules required a stop arm on every new school bus." },
  { say: "Then came the crossing arm, which swings out in front of the bumper, so children crossing in front of the bus stay where the driver can see them.", show: "Then came the crossing arm, which swings out in front of the bumper, so children crossing in front of the bus stay where the driver can see them." },
  { say: "But here's the twist.", show: "But here's the twist." },
  { say: "No federal law says a school bus has to be yellow.", show: "No federal law says a school bus has to be yellow." },
  { say: "The National Highway Traffic Safety Administration only recommends it, in a guideline. The states make the rules.", show: "The National Highway Traffic Safety Administration only recommends it, in a guideline. The states make the rules." },
  { say: "And yet, about half a million yellow school buses still carry around twenty-six million children every school day... in the color picked from one wall, in one room, in nineteen thirty-nine.", show: "And yet, about half a million yellow school buses still carry around 26 million children every school day... in the color picked from one wall, in one room, in 1939." },
  { say: "Fifty years later, in nineteen eighty-nine, Frank Cyr went back to Teachers College, for a lunch marking fifty years since the conference.", show: "50 years later, in 1989, Frank Cyr went back to Teachers College, for a lunch marking 50 years since the conference." },
  { say: "He spent his last years in Stamford, a small town in the Catskill Mountains of New York. The same town that, back in the nineteen thirties, ran purple school buses.", show: "He spent his last years in Stamford, a small town in the Catskill Mountains of New York. The same town that, back in the 1930s, ran purple school buses." },
  { say: "He died there in nineteen ninety-five, at ninety-five years old.", show: "He died there in 1995, at 95 years old." },
  { say: "And he always said the color everyone calls school bus yellow... looked more orange to him.", show: "And he always said the color everyone calls school bus yellow... looked more orange to him." },
  { say: "If you liked this one, subscribe. There's a new weird history story every day.", show: "If you liked this one, subscribe. There's a new weird history story every day." },
  { say: "So what do you see? Yellow... or orange?", show: "So what do you see? Yellow... or orange?" },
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
  { seg: 5, num: "1", title: "Before the yellow" },
  { seg: 15, num: "2", title: "The man from the sod house" },
  { seg: 22, num: "3", title: "Seven days in New York" },
  { seg: 30, num: "4", title: "Fifty shades" },
  { seg: 37, num: "5", title: "State by state" },
  { seg: 41, num: "6", title: "Everything else changed" },
  { seg: 45, num: "END", title: "The twist" },
];
