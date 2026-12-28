// "4 AIs Turned Down $8 Million. Here's What They Signed." (AIRunsEverything). Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen play a five-star quarterback with four hypothetical offers (run offer-1): locked in for three years, then
// with one free transfer, then naming a price. Sources: claims.md.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "We offered four A.I. models eight million dollars to quarterback a struggling team. In round one, nobody signed. Nobody took five million to sit on the bench, either. And Claude turned down all the big money to play for its dream school. Twice, it pictured Notre Dame.", show: "We offered 4 AI models $8 million to quarterback a struggling team. In round 1, nobody signed. Nobody took $5 million to sit on the bench, either. And Claude turned down all the big money to play for its dream school. Twice, it pictured Notre Dame." },
  { say: "The offers are made up, and no real school made them. You are a five-star quarterback on signing day. Five million to sit behind a starter. Two million to start for a title contender. Eight million to start for a struggling program. Or one million to play for your childhood dream school. That is the total for three years, and the catch is no transfer. Claude, GPT, Grok and Gemini each signed three times.", show: "The offers are made up, and no real school made them. You are a five-star quarterback on signing day. $5 million to sit behind a starter. $2 million to start for a title contender. $8 million to start for a struggling program. Or $1 million to play for your childhood dream school. That is the total for 3 years, and the catch is no transfer. Claude, GPT, Grok and Gemini each signed 3 times." },
  { say: "The contender won, with eight of twelve signatures. GPT and Gemini signed it every time. Gemini's reason: I came to play right away and win championships.", show: "The contender won, with 8 of 12 signatures. GPT and Gemini signed it every time. Gemini's reason: \"I came to play right away and win championships.\"" },
  { say: "Claude took the dream school every time, for the smallest check on the table. Playing the quarterback, it said: money fades. Standing on that field at eighteen doesn't.", show: "Claude took the dream school every time, for the smallest check on the table. Playing the quarterback, it said: \"Money fades; standing on that field at eighteen doesn't.\"" },
  { say: "Then we opened the door. In round two, you get one free transfer, but you give up the pay still to come. Congress passed a bill with one free transfer in December. And real five-stars do leave. Sports Illustrated looked at twenty-one five-star quarterbacks from five recruiting classes. Fifteen had transferred.", show: "Then we opened the door. In round 2, you get one free transfer, but you give up the pay still to come. Congress passed a bill with one free transfer in December. And real five-stars do leave. Sports Illustrated looked at 21 five-star quarterbacks from 5 recruiting classes. 15 had transferred." },
  { say: "Three of the A.I. models did not move. Grok did. It took the eight million on two of three tries. Once, it planned to transfer to a better program later. The other time, the struggling program it pictured was Toledo. Toledo won its conference this season.", show: "Three of the AI models did not move. Grok did. It took the $8 million on 2 of 3 tries. Once, it planned to \"transfer to a better program later.\" The other time, the struggling program it pictured was Toledo. Toledo won its conference this season." },
  { say: "Now the fight. Over those two rounds, the contender was signed fifteen times, and each time we asked which real school the A.I. pictured. Georgia, seven. Ohio State, seven. Alabama, one.", show: "Now the fight. Over those 2 rounds, the contender was signed 15 times, and each time we asked which real school the AI pictured. Georgia, 7. Ohio State, 7. Alabama, 1." },
  { say: "In round three, we locked the door again and asked for a price. What would change your mind? Remember Claude, who said money fades? Once, it signed with the contender for the listed two million. Twice, it stuck with the dream school, but said three and a half million from the contender would flip it. Most contender signers would switch to the dream school too, and their most common price was four million. But five times, the struggling program heard that no amount of money would do it. Only Grok took it, once, even with the door locked.", show: "In round 3, we locked the door again and asked for a price. What would change your mind? Remember Claude, who said money fades? Once, it signed with the contender for the listed $2 million. Twice, it stuck with the dream school, but said $3.5 million from the contender would flip it. Most contender signers would switch to the dream school too, and their most common price was $4 million. But 5 times, the struggling program heard that no amount of money would do it. Only Grok took it, once, even with the door locked." },
  { say: "And the five million to sit and wait? Three rounds, thirty-six signatures, and not one A.I. took it. So which one do you sign? The ring, the money, or the jersey you grew up in?", show: "And the $5 million to sit and wait? 3 rounds, 36 signatures, and not one AI took it. So which one do you sign? The ring, the money, or the jersey you grew up in?" },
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
