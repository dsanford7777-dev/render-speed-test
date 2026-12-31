// Painted faces for the careers video: signs, drawings and the notice boards (1200 x 800).
import { ctex } from "../bridge/paint";
import { page, bars, big, signTex, tileTex, asphaltTex, nightTex, speckTex, Board } from "../grocery/paint";
import { brickTex, waterTex, txt } from "../ambulance/paint";
export { page, bars, big, signTex, tileTex, asphaltTex, nightTex, speckTex, brickTex, waterTex, txt };
export type { Board };
type G2 = CanvasRenderingContext2D;
const INK = "#16121a", PAPER = "#fdf6e0";
const rect = (g: G2, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const head = (g: G2, title: string, col: string) => { rect(g, PAPER, 0, 0, 1200, 800); rect(g, col, 0, 0, 1200, 160); txt(g, title, 600, 86, 100, 1100, "#ffffff"); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 1184, 784); };
export type Line = { name: string; col: string; v: number[] };
/** savings minus debts, year by year: v = the value at the end of year 1, 2, 3...; `n` years drawn; lo..hi in thousands of dollars */
export const race = (key: string, title: string, lines: Line[], n: number, lo: number, hi: number, step: number, years = 10, mark = -1): Board => ({ key: `ra_${key}_${n}_${mark}`, tex: () => ctex(`caRace_${key}_${n}_${mark}`, 1200, 800, (g) => {
  head(g, title, INK);
  const X = (y: number) => 215 + (y / years) * 930, Y = (v: number) => 700 - ((v / 1000 - lo) / (hi - lo)) * 440;
  if (mark >= 0) rect(g, "#ffd23a", X(mark) - 26, 250, 52, 450);
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { rect(g, v === 0 ? INK : "#d8ccaa", 215, Y(v * 1000) - (v === 0 ? 4 : 2), 930, v === 0 ? 8 : 4); txt(g, v < 0 ? `-$${-v}K` : `$${v}K`, 200, Y(v * 1000), 46, 180, "#4a4234", "right"); }
  for (let y = 0; y <= years; y += years > 12 ? 4 : 2) txt(g, y ? `YR ${y}` : "START", X(y) - (y === years ? (years > 12 ? 40 : 26) : 0), 752, years > 12 ? 37 : 44, 130, "#4a4234");
  lines.forEach((l, i) => {
    g.strokeStyle = l.col; g.lineWidth = 18; g.lineJoin = "round"; g.lineCap = "round";
    g.beginPath(); g.moveTo(X(0), Y(0)); l.v.slice(0, n).forEach((v, k) => g.lineTo(X(k + 1), Y(v))); g.stroke();
    if (n > 0) { const m = Math.min(n, l.v.length); g.fillStyle = l.col; g.beginPath(); g.arc(X(m), Y(l.v[m - 1]), 22, 0, 6.3); g.fill(); }
    const x = 60 + i * (1100 / lines.length); rect(g, l.col, x, 182, 46, 46); txt(g, l.name, x + 62, 208, 54, 1100 / lines.length - 80, INK, "left");
  });
}) });
/** a drawing on a screen or a wall: 0 = a bridge, 1 = a machine part, 2 = a house plan, 3 = two rising lines */
export const planTex = (k: number, bg = "#1f4f8a") => ctex(`caPlan_${k}_${bg}`, 900, 560, (g) => {
  rect(g, bg, 0, 0, 900, 560); g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2;
  const P = (q: number[][], c = false) => { g.beginPath(); q.forEach(([x, y], i) => { if (i) g.lineTo(x, y); else g.moveTo(x, y); }); if (c) g.closePath(); g.stroke(); };
  const O = (x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.stroke(); };
  for (let i = 0; i < 19; i++) { P([[i * 50, 0], [i * 50, 560]]); P([[0, i * 50], [900, i * 50]]); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.lineJoin = "round";
  if (k === 0) { P([[60, 330], [840, 330]]); P([[60, 370], [840, 370]]); for (const x of [260, 640]) P([[x - 22, 370], [x - 34, 500], [x + 34, 500], [x + 22, 370]], true); for (let i = 0; i < 8; i++) P([[90 + i * 90, 330], [135 + i * 90, 190], [180 + i * 90, 330]]); P([[135, 190], [765, 190]]); }
  else if (k === 1) { O(300, 280, 170); O(300, 280, 62); for (let i = 0; i < 6; i++) O(300 + 115 * Math.cos(i * 1.047), 280 + 115 * Math.sin(i * 1.047), 20); P([[560, 110], [780, 110], [780, 450], [560, 450]], true); P([[560, 220], [780, 220]]); P([[560, 340], [780, 340]]); }
  else if (k === 3) { P([[90, 60], [90, 490], [840, 490]]); g.strokeStyle = "#7fe08a"; g.lineWidth = 16; P([[100, 470], [260, 440], [400, 380], [540, 300], [680, 200], [820, 90]]); g.strokeStyle = "#ffd23a"; P([[100, 470], [260, 480], [400, 470], [540, 420], [680, 330], [820, 230]]); }
  else { P([[90, 80], [810, 80], [810, 480], [90, 480]], true); P([[420, 80], [420, 300], [90, 300]]); P([[420, 380], [420, 480]]); P([[600, 480], [600, 280], [810, 280]]); }
});
