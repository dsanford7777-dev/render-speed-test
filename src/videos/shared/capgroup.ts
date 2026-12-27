// Caption grouping for every Short (pure: no React, so a world's story.ts can snap its cuts onto the same group starts).
export type CapWord = { w: string; s: number; e: number; seg: number };
/** brk (tidy only): the word indices a caption may start a second line at (between phrases, never inside one) */
export type Group = { ws: CapWord[]; s: number; e: number; brk?: number[] };
const PUNCT = /[.,?!:]$|\.\.\.$/;
const capW = (w: string) => /^[A-Z][a-z]/.test(w);
/** `tidy` (opt-in, fdny reviews 1-3, Dec 12): groups are packed from phrases, not single words, so a group never ends inside a
 *  name ("NEW / YORK CITY", "THE METROPOLITAN / FIRE DEPARTMENT"), on a small joining word ("AND DOUBLED AS") or between an
 *  article and its noun, and no short word is left alone in a group of its own. `keep`: phrases never split across groups
 *  (case-insensitive; "|" marks where its caption may start a second line). `size`/`width`: every group is set at one font
 *  size (px; a group only shrinks below it, by at most ~15 %, when a whole name needs it) on at most two lines of `width` px;
 *  long passages become more groups instead of smaller letters. Other Shorts (tidy off) group exactly as before */
export type Tidy = boolean | { keep?: string[]; size?: number; width?: number };
export const groupWords = (all: CapWord[], mute: [number, number][], fps: number, tidy: Tidy = false): Group[] => {
  if (tidy) { const o = typeof tidy === "object" ? tidy : {}; return finish(tidyGroups(all, o.keep ?? [], o.size ?? TIDY_SIZE, o.width ?? TIDY_WIDTH, fps), mute, fps); }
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
const PREP = /^(from|of|to|in|on|at|by|with|into|through|for)$/i;
const bare = (w: string) => w.toLowerCase().replace(/[^\w']/g, "");
/** a short word (4 letters or fewer; an all-capitals acronym such as MFD is a name, not a short word) */
const shortW = (w: string) => w.replace(/[^\w]/g, "").length <= 4 && !/^[A-Z]{2,}[^a-z]*$/.test(w);
export const TIDY_SIZE = 64, TIDY_WIDTH = 690;
const tidyGroups = (all: CapWord[], keep: string[], size: number, width: number, fps: number): Group[] => {
  // a keep phrase may mark with "|" where its caption may start a second line ("pushed | a new city charter")
  const keepsRaw = keep.map((k) => k.trim().split(/\s+/)), keeps = keepsRaw.map((k) => k.filter((x) => x !== "|").map(bare));
  const keepBr = keepsRaw.map((k) => { const o: number[] = []; let n = 0; for (const x of k) { if (x === "|") o.push(n); else n++; } return o; });
  // the longest keep phrase that starts at word i (no punctuation inside it, one narration line)
  const keepAt = (i: number) => { let best = -1; keeps.forEach((k, q) => { if (k.every((x, j) => all[i + j] && all[i + j].seg === all[i].seg && bare(all[i + j].w) === x && (j === k.length - 1 || !PUNCT.test(all[i + j].w))) && (best < 0 || k.length > keeps[best].length)) best = q; }); return best; };
  const okBreak = new Set<CapWord>();
  // 1. phrases: a glue word joins the next word; a run of capitalised words is one name; a `keep` phrase is one piece
  const chunks: CapWord[][] = [];
  const join = (a: CapWord, b: CapWord | undefined) => !!b && b.seg === a.seg && !PUNCT.test(a.w) && (GLUE.test(bare(a.w)) || (capW(a.w) && capW(b.w)));
  for (let i = 0; i < all.length;) {
    let j = i, hasKeep = false;
    const take = () => { const q = keepAt(j); if (q >= 0) { const c0 = j; for (const n of keepBr[q]) okBreak.add(all[c0 + n]); j += keeps[q].length; hasKeep = true; } else j++; };
    take();
    while (j < all.length && join(all[j - 1], all[j])) take();
    const c = all.slice(i, j);
    if (!hasKeep && c.length >= 4) for (let n = 2; n <= c.length - 2; n++) if (!GLUE.test(bare(c[n - 1].w))) okBreak.add(c[n]);
    // a second line may also start after a preposition ("COME FROM / SOMEWHERE ELSE"), never after an article or inside a name
    if (!hasKeep) for (let n = 1; n < c.length; n++) if (PREP.test(bare(c[n - 1].w)) && !(capW(c[n - 1].w) && capW(c[n].w))) okBreak.add(c[n]);
    if (i > 0 && !GLUE.test(bare(all[i - 1].w))) okBreak.add(c[0]);
    if (!hasKeep && (c.length > 4 || chars(c) > 22)) {
      // a long run of capitalised words that is no known name: split it at its non-glue joins
      let cur: CapWord[] = [];
      for (const w of c) { if (cur.length && !GLUE.test(bare(cur[cur.length - 1].w))) { chunks.push(cur); cur = []; } cur.push(w); }
      if (cur.length) chunks.push(cur);
    } else chunks.push(c);
    i = j;
  }
  // 2. runs: a group always ends at punctuation, at a new narration line and at a pause
  const runs: CapWord[][][] = [];
  let run: CapWord[][] = [];
  for (const c of chunks) {
    const lc = run[run.length - 1], lw = lc?.[lc.length - 1];
    if (lw && (lw.seg !== c[0].seg || PUNCT.test(lw.w) || c[0].s - lw.e > 0.5)) { runs.push(run); run = []; }
    run.push(c);
  }
  if (run.length) runs.push(run);
  // 3. each run is cut into groups (whole phrases only) by the cheapest split: every group sits on one or two lines at the
  //    video's one size; a smaller size, a lone short word, a crowded group or a flash-short one costs
  const floor = Math.round(size * 0.87);
  const brkOf = (ws: CapWord[]) => ws.map((_, k) => k).filter((k) => k > 0 && okBreak.has(ws[k]));
  const cost = (ws: CapWord[]) => {
    const L = tidyLayout(ws.map((w) => w.w.toUpperCase()), width, brkOf(ws), size);
    let c = 40;
    c += L.size < floor ? 300 + (floor - L.size) * 60 : (size - L.size) * 12;
    if (L.lines.length > 1) c += 25;
    if (ws.length === 1 && shortW(ws[0].w)) c += 1500;
    if (ws.length === 4) c += 30; else if (ws.length > 4) c += 200 * (ws.length - 4);
    if ((ws[ws.length - 1].e - ws[0].s) * fps < 7) c += 60;
    return c;
  };
  const gs: CapWord[][] = [];
  for (const r of runs) {
    const n = r.length, best: number[] = [0], from: number[] = [0];
    for (let j = 1; j <= n; j++) {
      best[j] = Infinity;
      for (let i = Math.max(0, j - 6); i < j; i++) { const v = best[i] + cost(r.slice(i, j).flat()); if (v < best[j]) { best[j] = v; from[j] = i; } }
    }
    const cut: CapWord[][] = [];
    for (let j = n; j > 0; j = from[j]) cut.unshift(r.slice(from[j], j).flat());
    gs.push(...cut);
  }
  // 4. no short word alone: a run that is one short word joins the group before it when the same line and it fits
  for (let i = 1; i < gs.length; i++) {
    const g = gs[i], p = gs[i - 1];
    if (g.length !== 1 || !shortW(g[0].w) || p[0].seg !== g[0].seg || PUNCT.test(p[p.length - 1].w) || g[0].s - p[p.length - 1].e > 0.5) continue;
    const m = [...p, ...g];
    if (tidyLayout(m.map((w) => w.w.toUpperCase()), width, brkOf(m), size).size >= floor) { p.push(g[0]); gs.splice(i--, 1); }
  }
  return gs.map((ws) => ({ ws, s: ws[0].s, e: ws[ws.length - 1].e, brk: brkOf(ws) }));
};
const chars = (ws: CapWord[]) => ws.reduce((n, x) => n + x.w.replace(/[^\w'-]/g, "").length + 1, -1);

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
