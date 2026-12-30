// "4 AIs Ranked the Biggest Decommitments. Then They Undid One." (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7
// and Gemini 4 Hydrogen rank 12 real recruiting flips by how much they hurt the old school, then undo one (run flips-1).
// Counts are over 12 answers a question. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We gave four A.I. models twelve of college football's biggest decommitments, and asked which one hurt the most. It isn't Johnny Manziel. It isn't Travis Hunter. It's the receiver Georgia lost to Alabama, DeVonta Smith.", show: "We gave 4 AI models 12 of college football's biggest decommitments, and asked which one hurt the most. It isn't Johnny Manziel. It isn't Travis Hunter. It's the receiver Georgia lost to Alabama, DeVonta Smith." },
  { say: "Each player committed to one school, backed out, and signed with another. Claude, GPT, Grok and Gemini saw what he did in college, and how the old school did in those same seasons. Every A.I. ranked a top five, three separate times. Then it got to undo one flip.", show: "Each player committed to one school, backed out, and signed with another. Claude, GPT, Grok and Gemini saw what he did in college, and how the old school did in those same seasons. Every AI ranked a top 5, 3 separate times. Then it got to undo one flip." },
  { say: "Smith left Georgia and signed with Alabama. In his first season, the two teams met for the national title. In overtime, Smith caught a forty-one yard touchdown, and Georgia lost, twenty-six to twenty-three. He made all twelve lists, and he was first on eight.", show: "Smith left Georgia and signed with Alabama. In his first season, the two teams met for the national title. In overtime, Smith caught a 41-yard touchdown, and Georgia lost, 26 to 23. He made all 12 lists, and he was first on 8." },
  { say: "Here's the strange part. Georgia's quarterback that night was Jake Fromm, and he had flipped from Alabama. Not one A.I. put Fromm in a top five.", show: "Here's the strange part. Georgia's quarterback that night was Jake Fromm, and he had flipped from Alabama. Not one AI put Fromm in a top 5." },
  { say: "Second is Bryce Young. He left U-S-C for Alabama and won the Heisman. That same season, U-S-C went four and eight. Third is Georgia again, with Derrick Henry. He won the Heisman and a national title at Alabama, and beat Georgia thirty-eight to ten on the way.", show: "Second is Bryce Young. He left USC for Alabama and won the Heisman. That same season, USC went 4 and 8. Third is Georgia again, with Derrick Henry. He won the Heisman and a national title at Alabama, and beat Georgia 38 to 10 on the way." },
  { say: "Hunter came fourth. He left Florida State for Jackson State, and later won the Heisman at Colorado. Fifth is Teddy Bridgewater, who picked Louisville over Miami. Then he played Miami in a bowl, threw for four hundred forty-seven yards, and won thirty-six to nine. Gemini said he humiliated them.", show: "Hunter came 4th. He left Florida State for Jackson State, and later won the Heisman at Colorado. Fifth is Teddy Bridgewater, who picked Louisville over Miami. Then he played Miami in a bowl, threw for 447 yards, and won 36 to 9. Gemini said he \"humiliated them.\"" },
  { say: "Manziel made only two lists out of twelve. He won a Heisman at Texas A and M, but Oregon went thirty-five and five in those same three years. GPT said that made the loss less damaging.", show: "Manziel made only 2 lists out of 12. He won a Heisman at Texas A&M, but Oregon went 35 and 5 in those same three years. GPT said that made the loss \"less damaging.\"" },
  { say: "Now the undo. Every A.I. sends one player back, and says if his old school wins a title it missed. These are opinions, not a simulation. Nine answers out of twelve sent Smith back to Georgia, and all nine gave Georgia the title it lost to Alabama. Gemini's reason: keeping him in Athens flips that title to Georgia.", show: "Now the undo. Every AI sends one player back, and says if his old school wins a title it missed. These are opinions, not a simulation. 9 answers out of 12 sent Smith back to Georgia, and all 9 gave Georgia the title it lost to Alabama. Gemini's reason: \"Keeping him in Athens flips that title to Georgia.\"" },
  { say: "Claude and Grok each sent Hunter back to Florida State once, for the twenty twenty-three title. That team was unbeaten, and the playoff left it out. Grok's last answer sent Henry back to Georgia, for twenty fifteen. They could all say no new title. Nobody did.", show: "Claude and Grok each sent Hunter back to Florida State once, for the 2023 title. That team was unbeaten, and the playoff left it out. Grok's last answer sent Henry back to Georgia, for 2015. They could all say no new title. Nobody did." },
  { say: "So does Georgia win it all, with Fromm throwing to Smith? Or did your school lose somebody worse? Next, we offer every A.I. a signing day deal.", show: "So does Georgia win it all, with Fromm throwing to Smith? Or did your school lose somebody worse? Next, we offer every AI a signing day deal." },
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
