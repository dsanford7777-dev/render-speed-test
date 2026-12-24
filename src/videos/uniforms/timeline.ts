// "4 AIs rank college football's most iconic uniforms" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen rank 12 home uniforms by name, then from real photos with nothing covered (run uniforms-2). Each AI's first try is shown;
// tries 2 and 3 are only used where the line says so. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four A.I. models ranked college football's most iconic uniforms, first by name, then from real photos. Michigan finished first both times. Ohio State finished fourth both times. And two of the four called Alabama overrated.", show: "4 AI models ranked college football's most iconic uniforms, first by name, then from real photos. Michigan finished first both times. Ohio State finished 4th both times. And 2 of the 4 called Alabama overrated." },
  { say: "The field is the twelve programs with the most wins ever. Claude, GPT, Grok and Gemini had to judge the uniform, not the team. Twelve points for a first place, one point for last.", show: "The field is the 12 programs with the most wins ever. Claude, GPT, Grok and Gemini had to judge the uniform, not the team. 12 points for a first place, 1 point for last." },
  { say: "Start with Alabama, third overall both times. From the photos, Grok put the Tide first: bold and timeless. Claude and Gemini named that same uniform the most overrated of the twelve. Claude said much of its reputation comes from the program's fame, not the design.", show: "Start with Alabama, third overall both times. From the photos, Grok put the Tide first: \"bold and timeless.\" Claude and Gemini named that same uniform the most overrated of the 12. Claude said much of its reputation comes from the program's fame, not the design." },
  { say: "Then there's Penn State. By name, Gemini called it the most overrated of all, a generic navy and white template. Then it saw the photo, called it pure minimalism, and moved it from tenth to fifth. Claude moved it from eleventh to fifth. GPT went the other way, fifth to tenth.", show: "Then there's Penn State. By name, Gemini called it the most overrated of all, a \"generic navy-and-white template.\" Then it saw the photo, called it \"pure minimalism,\" and moved it from 10th to 5th. Claude moved it from 11th to 5th. GPT went the other way, 5th to 10th." },
  { say: "Now L-S-U. From the photo, Grok put it dead last, because the white jersey isn't the classic purple home look. One problem. White at home is the L-S-U tradition, and it goes back to the nineteen fifties. Claude had it last too. Busy and mismatched, it said.", show: "Now LSU. From the photo, Grok put it dead last, because the white jersey isn't the classic purple home look. One problem. White at home is the LSU tradition, and it goes back to the 1950s. Claude had it last too. \"Busy and mismatched,\" it said." },
  { say: "Grok slipped on Notre Dame too. By name, it had the Irish first, for a simple green jersey. Their standard home jersey has been navy since nineteen eighty-four. Shown the photo, Grok wrote down navy, and moved them to second.", show: "Grok slipped on Notre Dame too. By name, it had the Irish first, for a \"simple green jersey.\" Their standard home jersey has been navy since 1984. Shown the photo, Grok wrote down navy, and moved them to second." },
  { say: "So is Michigan really that good? Gemini called the winged helmet one of the most recognizable designs in all of sports. Claude praised the block M on the helmet. There is no M on that helmet. From the photos, only Grok held out, with Michigan sixth: solid and straightforward.", show: "So is Michigan really that good? Gemini called the winged helmet one of the most recognizable designs in all of sports. Claude praised the block M on the helmet. There is no M on that helmet. From the photos, only Grok held out, with Michigan 6th: \"solid and straightforward.\"" },
  { say: "We asked for the photo list three times. Grok changed its number one every time, and once had Michigan last. One of Claude's lists had Oklahoma first. But Michigan still topped nine of the twelve photo lists.", show: "We asked for the photo list 3 times. Grok changed its number one every time, and once had Michigan last. One of Claude's lists had Oklahoma first. But Michigan still topped 9 of the 12 photo lists." },
  { say: "At the bottom, Tennessee finished last both times. GPT called the orange memorable, but the layout plain. Nebraska slid from seventh to tenth, and Gemini had it last both times.", show: "At the bottom, Tennessee finished last both times. GPT called the orange memorable, but the layout plain. Nebraska slid from 7th to 10th, and Gemini had it last both times." },
  { say: "So who got robbed: L-S-U, Tennessee, or Ohio State? Next, we ask which college has the best NFL receivers.", show: "So who got robbed: LSU, Tennessee, or Ohio State? Next, we ask which college has the best NFL receivers." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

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
