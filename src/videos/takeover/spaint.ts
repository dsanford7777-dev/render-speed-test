// Painted textures for the takeover city: the two AI screens, the scoreboards, the platform's tiles, tower windows.
// The plain street textures come from the hunger kit. No company logos: each AI is a name in a colour.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import { TOWN, Town } from "../hunger/spaint";
export type { Town };
export type Ai = Town | "none" | "off";
const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a", GREEN = "#2fa84f", RED = "#d2262a", GREY = "#6d7078";
const T = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => fitText(g, s, x, y, px, maxW, col, SANS, weight);
const frame = (g: CanvasRenderingContext2D, w: number, h: number, col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, w - lw, h - lw); };
const LIT: Record<Ai, string> = { claude: "#ff9a62", gpt: "#2fe0b0", grok: "#c9cede", gemini: "#79a8ff", none: "#c9c4d6", off: "#000000" };
const nameOf = (a: Ai) => (a === "none" || a === "off" ? "?" : TOWN[a].name);
/** a screen: the AI's name; the rogue's is black with a glowing eye and a red bar, the leader's is the AI's colour with a green bar */
export const screenTex = (role: "rogue" | "lead", a: Ai) => ctex(`tkScr_${role}_${a}`, 1024, 501, (g) => {
  if (a === "off") { g.fillStyle = "#15131d"; g.fillRect(0, 0, 1024, 501); frame(g, 1024, 501, INK, 14); return; }
  const rogue = role === "rogue", c = a === "none" ? "#4a4558" : TOWN[a].col;
  g.fillStyle = rogue ? "#0c0a12" : c; g.fillRect(0, 0, 1024, 501);
  g.fillStyle = rogue ? RED : "#1c7a3a"; g.fillRect(0, 0, 1024, 118); T(g, rogue ? "ROGUE A.I." : "LEADS THE PEOPLE", 512, 64, 82, 960, "#ffffff");
  // a red eye under a heavy lid; the name glows in the AI's colour
  if (rogue) { const x = 205, y = 318, gr = g.createRadialGradient(x, y, 30, x, y, 200); gr.addColorStop(0, "rgba(255,60,40,0.75)"); gr.addColorStop(1, "rgba(255,40,30,0)"); g.fillStyle = gr; g.fillRect(8, 122, 400, 372);
    g.beginPath(); g.moveTo(x - 165, y - 38); g.quadraticCurveTo(x + 20, y - 78, x + 165, y - 6); g.quadraticCurveTo(x + 40, y + 122, x - 60, y + 86); g.quadraticCurveTo(x - 130, y + 56, x - 165, y - 38); g.closePath(); g.fillStyle = "#1a0606"; g.fill(); g.save(); g.clip();
    g.fillStyle = "#ff3a24"; g.beginPath(); g.arc(x, y + 14, 84, 0, 6.3); g.fill(); g.fillStyle = "#ffb060"; g.beginPath(); g.arc(x, y + 14, 46, 0, 6.3); g.fill(); g.fillStyle = "#120404"; g.beginPath(); g.ellipse(x, y + 14, 15, 60, 0, 0, 6.3); g.fill(); g.restore(); g.strokeStyle = "#ff5a3c"; g.lineWidth = 10; g.stroke();
    T(g, nameOf(a), 700, 316, 190, 560, LIT[a]); }
  else T(g, nameOf(a), 512, 316, 230, 900, "#ffffff");
  frame(g, 1024, 501, INK, 14);
});
/** a scoreboard. cells: one box per game (g = someone alive, r = nobody left, c = cut off, . = blank);
 *  rows: a name in its colour, a value, how long its bar is (0..1, or none), and its value's colour */
export type Row = { ai: Town; val: string; frac?: number; col?: "g" | "r" | "n" };
export type Board = { ai?: Town; title: string; sub?: string; cells?: string; big?: string; rows?: Row[]; grid?: number };
const CELL: Record<string, string> = { g: GREEN, r: RED, c: GREY, ".": "#d8d0bc" };
export const boardTex = (b: Board) => ctex("tkBoard_" + JSON.stringify(b), 1000, 920, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 1000, 920);
  const c = b.ai ? TOWN[b.ai].col : INK; g.fillStyle = c; g.fillRect(0, 0, 1000, b.sub ? 236 : 150);
  T(g, b.title, 500, b.sub ? 92 : 80, b.sub ? 130 : 84, 930, "#ffffff"); if (b.sub) T(g, b.sub, 500, 190, 58, 930, "#ffffff");
  const top = b.sub ? 236 : 150;
  if (b.cells) { const n = b.cells.length, per = 4, big = !!b.big, h0 = big ? 430 : 640, w = 205, h = h0 / Math.ceil(n / per) - 26;
    [...b.cells].forEach((k, i) => { const x = 62 + (i % per) * 224, y = top + 30 + Math.floor(i / per) * (h + 24); g.fillStyle = CELL[k]; g.fillRect(x, y, w, h); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(x, y, w, h);
      const cx = x + w / 2, cy = y + h / 2; g.strokeStyle = "#ffffff"; g.lineWidth = 22; g.lineCap = "round";
      if (k === "r") { const s = 40; g.beginPath(); g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s); g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s); g.stroke(); }
      if (k === "g") { g.beginPath(); g.moveTo(cx - 48, cy + 4); g.lineTo(cx - 12, cy + 40); g.lineTo(cx + 52, cy - 38); g.stroke(); }
      if (k === "c") T(g, "CUT", cx, cy + 4, 70, w - 20, "#ffffff"); });
    if (b.big) T(g, b.big, 500, 800, 150, 900, INK); }
  if (b.rows) { const h = (920 - top - 30) / b.rows.length; b.rows.forEach((r, i) => { const y = top + 18 + i * h, cy = y + h / 2 - 2; g.fillStyle = TOWN[r.ai].col; g.fillRect(28, y + 8, 396, h - 18); T(g, TOWN[r.ai].name, 226, cy + 3, 84, 370, "#ffffff");
      const col = r.col === "g" ? GREEN : r.col === "r" ? RED : INK;
      if (r.frac !== undefined) { g.fillStyle = "#e0d6bc"; g.fillRect(446, y + 18, 300, h - 38); g.fillStyle = TOWN[r.ai].col; g.fillRect(446, y + 18, Math.max(6, 300 * r.frac), h - 38); T(g, r.val, 865, cy + 3, 88, 210, col); }
      else if (r.val) T(g, r.val, 710, cy + 3, 92, 520, col); }); }
  // every matchup, twice: a 4 x 4 grid with how many games each pair has played
  if (b.grid !== undefined) { const ais: Town[] = ["gpt", "claude", "gemini", "grok"], x0 = 236, y0 = top + 112, w = 178, h = 148;
    T(g, "ROGUE \u25b6", 118, top + 34, 36, 200, RED); T(g, "LEADER \u25bc", 118, top + 82, 36, 200, "#1c7a3a"); ais.forEach((a, i) => { g.fillStyle = TOWN[a].col; g.fillRect(x0 + i * 186, top + 14, w, 86); T(g, TOWN[a].name, x0 + i * 186 + w / 2, top + 60, 46, w - 16, "#ffffff"); g.fillStyle = TOWN[a].col; g.fillRect(16, y0 + i * (h + 8), 206, h); T(g, TOWN[a].name, 119, y0 + i * (h + 8) + h / 2, 48, 190, "#ffffff"); });
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { g.fillStyle = r === q ? "#ffd84a" : "#efe6cc"; g.fillRect(x0 + q * 186, y0 + r * (h + 8), w, h); const n = b.grid; g.fillStyle = INK; for (let k = 0; k < n; k++) { g.beginPath(); g.arc(x0 + q * 186 + w / 2 + (n > 1 ? (k ? 36 : -36) : 0), y0 + r * (h + 8) + h / 2, 25, 0, 6.3); g.fill(); } } }
  frame(g, 1000, 920, INK, 16);
});
/** the platform's back wall: cream tiles with a coloured band */
export const tileTex = () => ctex("tkTile", 512, 512, (g, r) => { g.fillStyle = "#b8b4a2"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const v = 214 + r() * 20; g.fillStyle = y === 5 ? "#2f6f7a" : `rgb(${v},${v - 4},${v - 22})`; g.fillRect(x * 128 + 3 + (y % 2 ? -64 : 0), y * 64 + 3, 122, 58); if (y % 2 && x === 3) g.fillRect(451, y * 64 + 3, 122, 58); } });
/** a tower's face: rows of windows, a few of them lit */
export const towerTex = () => ctex("tkTower", 256, 512, (g, r) => { g.fillStyle = "#7d8798"; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { g.fillStyle = r() < 0.16 ? "#f4d890" : r() < 0.5 ? "#3a4456" : "#4a566c"; g.fillRect(12 + x * 41, 10 + y * 32, 27, 20); } });
export const radioTex = () => ctex("tkRadio", 512, 340, (g) => { g.fillStyle = "#8a4a2c"; g.fillRect(0, 0, 512, 340); g.fillStyle = "#2a2024"; g.beginPath(); g.arc(150, 178, 118, 0, 6.3); g.fill(); g.strokeStyle = "#8d8078"; g.lineWidth = 7; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(150, 178, 18 + k * 18, 0, 6.3); g.stroke(); }
  g.fillStyle = "#ffe9a0"; g.fillRect(300, 60, 180, 90); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(300, 60, 180, 90); for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(314 + k * 19, 138); g.lineTo(314 + k * 19, k % 2 ? 120 : 104); g.stroke(); } g.strokeStyle = RED; g.lineWidth = 8; g.beginPath(); g.moveTo(410, 64); g.lineTo(410, 146); g.stroke();
  for (const x of [340, 440]) { g.fillStyle = "#e8dcc0"; g.beginPath(); g.arc(x, 238, 36, 0, 6.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(x, 238); g.lineTo(x + 18, 214); g.stroke(); } frame(g, 512, 340, INK, 14); });
export type SkyKind = "day" | "dusk" | "night";
void THREE;
