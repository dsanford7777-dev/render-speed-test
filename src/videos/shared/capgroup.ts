// Caption grouping for every Short (pure: no React, so a world's story.ts can snap its cuts onto the same group starts).
export type CapWord = { w: string; s: number; e: number; seg: number };
/** brk (tidy only): the word indices a caption may start a second line at (between phrases, never inside one) */
export type Group = { ws: CapWord[]; s: number; e: number; brk?: number[] };
const PUNCT = /[.,?!:]$|\.\.\.$/;
const capW = (w: string) => /^[A-Z][a-z]/.test(w);
/** `tidy` (opt-in, fdny reviews 1 and 2, Dec 12): groups are packed from phrases, not single words, so a group that has to break
 *  for length never ends inside a name ("NEW / YORK CITY"), on a small joining word ("AND DOUBLED AS", "THEM AWAY FROM": the
 *  word goes on with what it joins) or between an article and its noun ("PUSHED A NEW / CITY CHARTER"), and no short word is
 *  left alone in a group of its own. `keep`: extra phrases never split. Other Shorts (tidy off) group exactly as before */
export type Tidy = boolean | { keep?: string[] };
export const groupWords = (all: CapWord[], mute: [number, number][], fps: number, tidy: Tidy = false): Group[] => {
  if (tidy) return finish(tidyGroups(all, typeof tidy === "object" ? tidy.keep ?? [] : []), mute, fps);
  const out: Group[] = [];
  let cur: CapWord[] = [];
  const flush = () => { if (cur.length) out.push({ ws: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  for (const w of all) {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 16 || cur[0].seg !== w.seg)) flush();
    cur.push(w);
    if (PUNCT.test(w.w)) flush();
  }
  flush();
  return finish(out, mute, fps);
};
const finish = (out: Group[], mute: [number, number][], fps: number): Group[] => {
  // each group stays up until the next one starts (no flicker in short gaps)
  for (let i = 0; i < out.length - 1; i++) if (out[i + 1].s - out[i].e < 0.6) out[i].e = out[i + 1].s;
  // a group never stays up into a stretch where a label speaks in the captions' place
  for (const g of out) for (const [a] of mute) { const ta = a / fps; if (g.s < ta && g.e > ta) g.e = ta; }
  return out;
};

/** small words that lean on the word after them (a group never ends on one) */
const GLUE = /^(a|an|the|as|for|from|of|to|in|on|at|by|with|into|through|and|or|but|nor|his|her|their|its|my|our|your)$/i;
const bare = (w: string) => w.toLowerCase().replace(/[^\w']/g, "");
const chars = (ws: CapWord[]) => ws.reduce((n, x) => n + x.w.replace(/[^\w'-]/g, "").length + 1, -1);
const short = (ws: CapWord[]) => ws.length === 1 && ws[0].w.replace(/[^\w]/g, "").length <= 4;
const MAXW = 3, MAXC = 16, CHUNKW = 4, CHUNKC = 22;
const tidyGroups = (all: CapWord[], keep: string[]): Group[] => {
  // a keep phrase may mark with "|" where its caption may start a second line ("pushed | a new city charter")
  const keepsRaw = keep.map((k) => k.split(/\s+/)), keeps = keepsRaw.map((k) => k.filter((x) => x !== "|").map(bare));
  const keepBr = keepsRaw.map((k) => { const o: number[] = []; let n = 0; for (const x of k) { if (x === "|") o.push(n); else n++; } return o; });
  const okBreak = new Set<CapWord>();
  // 1. phrases: a glue word joins the next word; a run of capitalised words is one name; a `keep` phrase is one piece
  const chunks: CapWord[][] = [];
  for (let i = 0; i < all.length;) {
    const kp = keeps.find((k) => k.every((x, j) => all[i + j] && all[i + j].seg === all[i].seg && bare(all[i + j].w) === x && (j === k.length - 1 || !PUNCT.test(all[i + j].w))));
    let j = i + (kp ? kp.length : 1);
    const join = (a: CapWord, b: CapWord | undefined) => !!b && b.seg === a.seg && !PUNCT.test(a.w) && (GLUE.test(bare(a.w)) || (capW(a.w) && capW(b.w)));
    while (join(all[j - 1], all[j])) { const k2 = keeps.find((k) => k.every((x, q) => all[j + q] && bare(all[j + q].w) === x)); j += k2 ? k2.length : 1; }
    const c = all.slice(i, j);
    if (kp) for (const n of keepBr[keeps.indexOf(kp)]) okBreak.add(c[n]);
    else if (c.length >= 4) for (let n = 2; n <= c.length - 2; n++) if (!GLUE.test(bare(c[n - 1].w))) okBreak.add(c[n]);
    if (i > 0 && !GLUE.test(bare(all[i - 1].w))) okBreak.add(c[0]);
    if (!kp && (c.length > CHUNKW || chars(c) > CHUNKC)) { for (const w of c) chunks.push([w]); } else chunks.push(c);
    i = j;
  }
  // 2. pack phrases into groups: at most 3 words / 16 letters (a phrase longer than that is a group alone); a group ends at
  //    punctuation and at a new narration line
  const gs: CapWord[][] = [];
  let cur: CapWord[] = [];
  for (const c of chunks) {
    if (cur.length && (cur[0].seg !== c[0].seg || PUNCT.test(cur[cur.length - 1].w) || cur.length + c.length > MAXW || chars([...cur, ...c]) > MAXC)) { gs.push(cur); cur = []; }
    cur = [...cur, ...c];
  }
  if (cur.length) gs.push(cur);
  // 3. no short word alone: it joins the group before it (same line, no punctuation between) or the one after it
  for (let i = 0; i < gs.length; i++) {
    if (!short(gs[i])) continue;
    const p = gs[i - 1], n = gs[i + 1], w = gs[i][0];
    const fits = (ws: CapWord[]) => ws.length <= CHUNKW && chars(ws) <= CHUNKC;
    if (p && p[0].seg === w.seg && !PUNCT.test(p[p.length - 1].w) && !GLUE.test(bare(w.w)) && fits([...p, w])) { p.push(w); gs.splice(i--, 1); continue; }
    if (n && n[0].seg === w.seg && !PUNCT.test(w.w) && fits([w, ...n])) { n.unshift(w); gs.splice(i--, 1); continue; }
    // the group before gives up its last word to keep this one company
    if (p && p.length > 1 && p[0].seg === w.seg && !PUNCT.test(p[p.length - 1].w) && !GLUE.test(bare(p[p.length - 2].w))) { gs[i].unshift(p.pop()!); }
  }
  return gs.map((ws) => ({ ws, s: ws[0].s, e: ws[ws.length - 1].e, brk: ws.map((_, k) => k).filter((k) => k > 0 && okBreak.has(ws[k])) }));
};

/** Montserrat 900 advance widths (em) for the tidy layout: a group is sized to sit on one line, or (when that would make it
 *  small) on two balanced lines, never with one short word alone on a line */
const EM: Record<string, number> = { A: 0.806, B: 0.773, C: 0.737, D: 0.826, E: 0.673, F: 0.644, G: 0.769, H: 0.804, I: 0.35, J: 0.574, K: 0.765, L: 0.617, M: 0.954, N: 0.804, O: 0.848, P: 0.743, Q: 0.848, R: 0.745, S: 0.657, T: 0.654, U: 0.784, V: 0.786, W: 1.206, X: 0.762, Y: 0.71, Z: 0.687, "0": 0.692, "1": 0.418, "2": 0.608, "3": 0.614, "4": 0.712, "5": 0.619, "6": 0.661, "7": 0.645, "8": 0.678, "9": 0.661, "'": 0.254, "-": 0.39, ".": 0.304 };
const emOf = (t: string) => [...t.toUpperCase()].reduce((n, ch) => n + (EM[ch] ?? 0.75), 0);
/** words (as shown) -> lines (word indices) and a font size that fits maxWidth (gap: px between words; ls: letter spacing) */
export const tidyLayout = (shown: string[], maxWidth: number, brk?: number[], maxSize = 96, gap = 26, ls = 1): { lines: number[][]; size: number } => {
  const fit = (ix: number[]) => { const em = ix.reduce((n, i) => n + emOf(shown[i]), 0), fixed = gap * (ix.length - 1) + ls * ix.reduce((n, i) => n + shown[i].length, 0) + 16; return Math.floor((maxWidth - fixed) / (em * 1.02)); };
  const all = shown.map((_, i) => i), one = Math.min(maxSize, fit(all));
  if (shown.length < 2) return { lines: [all], size: one };
  // two lines only when that makes the words clearly bigger
  let best = { lines: [all], size: Math.ceil(one * 1.15) }, two = false;
  for (let k = 1; k < shown.length; k++) {
    if (brk ? !brk.includes(k) : GLUE.test(bare(shown[k - 1]))) continue;
    const a = all.slice(0, k), b = all.slice(k), lone = (l: number[]) => l.length === 1 && shown[l[0]].replace(/[^\w]/g, "").length <= 4;
    if (lone(a) || lone(b)) continue;
    const sz = Math.min(maxSize, fit(a), fit(b));
    if (sz > best.size) { best = { lines: [a, b], size: sz }; two = true; }
  }
  return two ? best : { lines: [all], size: one };
};
