// Caption grouping for every Short (pure: no React, so a world's story.ts can snap its cuts onto the same group starts).
export type CapWord = { w: string; s: number; e: number; seg: number };
export type Group = { ws: CapWord[]; s: number; e: number };
const ARTICLE = /^(a|an|the)$/i;
const PUNCT = /[.,?!:]$|\.\.\.$/;
const capW = (w: string) => /^[A-Z][a-z]/.test(w);
/** `tidy` (opt-in, fdny review 1, Dec 12): a group that has to break for length never ends inside a name ("NEW / YORK CITY",
 *  "TAMMANY / HALL") or on a lone article ("WARDENS FOR / A"): the name's first words (and an article in front of them) move
 *  on to the next group, as long as the group left behind keeps at least one word; a name that cannot fit whole in one group
 *  is broken as before */
export const groupWords = (all: CapWord[], mute: [number, number][], fps: number, tidy = false): Group[] => {
  const out: Group[] = [];
  let cur: CapWord[] = [];
  const flush = () => { if (cur.length) out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  const lenOf = (ws: CapWord[]) => ws.reduce((n, x) => n + x.w.length + 1, -1);
  let hold = 0; // words of a carried name still to come: the name stays in one group
  for (let i = 0; i < all.length; i++) {
    const w = all[i];
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (hold > 0 ? cur[0].seg !== w.seg : cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) {
      let k = cur.length;
      if (tidy && cur[0].seg === w.seg) {
        // the rest of the name that w continues (up to its punctuation)
        let run: CapWord[] = [];
        if (capW(w.w) && capW(cur[k - 1].w) && !PUNCT.test(cur[k - 1].w)) {
          while (k > 0 && capW(cur[k - 1].w) && !PUNCT.test(cur[k - 1].w)) k--;
          run = [w]; for (let j = i + 1; j < all.length && !PUNCT.test(run[run.length - 1].w) && capW(all[j].w) && all[j].seg === w.seg; j++) run.push(all[j]);
        }
        if (k > 0 && ARTICLE.test(cur[k - 1].w)) k--;
        const moved = [...cur.slice(k), ...run];
        if (k === 0 || moved.length > 3 || lenOf(moved) > 20) k = cur.length; else hold = run.length;
      }
      const carry = cur.slice(k); cur = cur.slice(0, k); flush(); cur = carry;
    }
    cur.push(w); if (hold > 0) hold--;
    if (PUNCT.test(w.w)) { flush(); hold = 0; }
  }
  flush();
  // each group stays up until the next one starts (no flicker in short gaps)
  for (let i = 0; i < out.length - 1; i++) if (out[i + 1].s - out[i].e < 0.6) out[i].e = out[i + 1].s;
  // a group never stays up into a stretch where a label speaks in the captions' place
  for (const g of out) for (const [a] of mute) { const ta = a / fps; if (g.s < ta && g.e > ta) g.e = ta; }
  return out;
};
