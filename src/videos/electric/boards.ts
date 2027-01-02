// The electrifying bracket's boards (880 x 1100): a matchup's 12 ballots, and rows of [label, value]. Every number is in
// experiments/runs/electric-1 or the checked table (experiments/cfp/electric-16); each video's claims.md says which.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import type { Board } from "../mascotfb/paint";
import { MEN, Name, colOf } from "./players";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
type G = CanvasRenderingContext2D;
const T = (g: G, s: string, x: number, y: number, px: number, maxW: number, col: string, w = "900") => fitText(g, s, x, y, px, maxW, col, SANS, w);
/** white or ink, whichever reads on the color */
const on = (h: string) => { const n = parseInt(h.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140 ? INK : "#ffffff"; };
const paper = (g: G, title: string, col: string) => { g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 150); T(g, title, 440, 80, 84, 810, on(col)); };
/** a matchup's 12 ballots, one box each, the better score on yellow; `n` 0 = names only, 1 = the count */
export const vote = (a: Name, na: number, b: Name, nb: number, n: number, title = "12 BALLOTS"): Board => { const key = `${a}${na}.${b}${nb}.${n}.${title}`; return { key: "elv" + key,
  tex: () => ctex("elVote_" + key, 880, 1100, (g) => { paper(g, title, "#1c2a4a");
    ([[a, na, 170], [b, nb, 635]] as [Name, number, number][]).forEach(([p, v, y], k) => { const c = colOf(p);
      g.fillStyle = n && v > (k ? na : nb) ? "#ffd84a" : "#efe5c9"; g.fillRect(16, y, 848, 445);
      g.fillStyle = c; g.fillRect(16, y, 560, 170); T(g, MEN[p].label, 296, y + 90, 100, 520, on(c)); if (n) T(g, String(v), 720, y + 92, 170, 260, INK);
      for (let i = 0; i < 12; i++) { const x = 60 + (i % 6) * 130, yy = y + 210 + Math.floor(i / 6) * 110;
        g.fillStyle = n && i < v ? c : "#fffdf4"; g.fillRect(x, yy, 110, 92); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x, yy, 110, 92); } }); }) }; };
/** rows of [label, value, the label's color]; `n`: rows filled so far (the rest are left empty), `hi`: rows on yellow */
export const rows = (key: string, title: string, rs: [string, string, string][], n = rs.length, hi: number[] = [], col = INK): Board => ({ key: "elr" + key + n + hi.join("."),
  tex: () => ctex("elRows_" + key + n + "_" + hi.join("."), 880, 1100, (g) => { paper(g, title, col);
    const dy = 910 / rs.length, h = Math.min(200, dy - 24);
    rs.forEach(([l, v, c], i) => { const y = 170 + i * dy + (dy - h) / 2, bare = !v, w = bare ? 832 : 440;
      g.fillStyle = hi.includes(i) && i < n ? "#ffd84a" : "#fffdf4"; g.fillRect(24, y, 832, h);
      g.fillStyle = c; g.fillRect(24, y, w, h); T(g, l, 24 + w / 2, y + h / 2 + 4, 84, w - 40, on(c));
      if (!bare && i < n) T(g, v, 662, y + h / 2 + 4, 112, 360, INK); }); }) });
