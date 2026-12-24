// "AI ranked college football uniforms, then we covered the logos" (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7
// and Gemini 4 Hydrogen rank 12 home uniforms by name, from covered photos, and from the same photos with the names (run
// uniforms-1). Each AI's first try is shown; tries 2 and 3 are only used where the line says so. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We asked four A.I. models to rank college football's most iconic uniforms. By name, Penn State finished fifth. Then we covered the logos and showed them the pictures. Penn State finished last. And GPT got caught ranking the school, not the uniform.", show: "We asked 4 AI models to rank college football's most iconic uniforms. By name, Penn State finished 5th. Then we covered the logos and showed them the pictures. Penn State finished last. And GPT got caught ranking the school, not the uniform." },
  { say: "The field is the twelve programs with the most wins ever. Claude, GPT, Grok and Gemini ranked them three ways. First, by name only. Then from real photos, with the logos, names and numbers covered. Then the same photos, with the school names back.", show: "The field is the 12 programs with the most wins ever. Claude, GPT, Grok and Gemini ranked them 3 ways. First, by name only. Then from real photos, with the logos, names and numbers covered. Then the same photos, with the school names back." },
  { say: "Start with Penn State. By name, Gemini had it second, and called it minimalist perfection. Shown the picture, Gemini put it last. Its reason? Overly bare. Claude and GPT had it last too. Grok had it eleventh.", show: "Start with Penn State. By name, Gemini had it second, and called it \"minimalist perfection.\" Shown the picture, Gemini put it last. Its reason? \"Overly bare.\" Claude and GPT had it last too. Grok had it 11th." },
  { say: "L-S-U went the other way. By name, GPT ranked it twelfth out of twelve. From the picture, GPT put it first, for a vivid classic palette. All four had it in their top four.", show: "LSU went the other way. By name, GPT ranked it 12th out of 12. From the picture, GPT put it first, for \"a vivid classic palette.\" All 4 had it in their top 4." },
  { say: "Then there's Notre Dame. By name, it was Grok's number one. From the picture, tenth. Grok's note: strong but busy. Claude and GPT dropped it too. Only Gemini kept it third.", show: "Then there's Notre Dame. By name, it was Grok's number one. From the picture, 10th. Grok's note: \"strong but busy.\" Claude and GPT dropped it too. Only Gemini kept it third." },
  { say: "Michigan has the best case of all. Counting repeat tries, Gemini ranked these uniforms nine times, and Michigan came first all nine. The winged helmet, it said, needs no logo to command attention.", show: "Michigan has the best case of all. Counting repeat tries, Gemini ranked these uniforms 9 times, and Michigan came first all 9. The winged helmet, it said, \"needs no logo to command attention.\"" },
  { say: "But were they really judging blind? We asked them to name each school from the covered photos. Gemini got all twelve. The other three missed one each. GPT and Grok took Nebraska for Wisconsin. Claude took Oklahoma for Arkansas. So they mostly knew, and they still changed their lists.", show: "But were they really judging blind? We asked them to name each school from the covered photos. Gemini got all 12. The other 3 missed one each. GPT and Grok took Nebraska for Wisconsin. Claude took Oklahoma for Arkansas. So they mostly knew, and they still changed their lists." },
  { say: "Now the part that gave GPT away. Same covered photos, but we told them the schools. Gemini's top three didn't move. GPT tore up its list. L-S-U fell from first to tenth. Notre Dame jumped from ninth to second. Penn State climbed from last to fifth.", show: "Now the part that gave GPT away. Same covered photos, but we told them the schools. Gemini's top 3 didn't move. GPT tore up its list. LSU fell from first to 10th. Notre Dame jumped from 9th to second. Penn State climbed from last to 5th." },
  { say: "That's close to the list GPT made before it saw a single uniform. We ran it all twice more, and GPT did it again both times. Tell it the school, and the school wins. Gemini stuck closer to the picture every time.", show: "That's close to the list GPT made before it saw a single uniform. We ran it all twice more, and GPT did it again both times. Tell it the school, and the school wins. Gemini stuck closer to the picture every time." },
  { say: "Penn State fans will say plain is the whole point. And GPT agrees, once it has the name. From the photo alone, that uniform was comparatively generic. With the name attached, the same photo was unusually pure and memorable.", show: "Penn State fans will say plain is the whole point. And GPT agrees, once it has the name. From the photo alone, that uniform was \"comparatively generic.\" With the name attached, the same photo was \"unusually pure and memorable.\"" },
  { say: "If nobody told you the school, is that uniform iconic, or just plain? Next, we ask which college has the best NFL receivers.", show: "If nobody told you the school, is that uniform iconic, or just plain? Next, we ask which college has the best NFL receivers." },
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
