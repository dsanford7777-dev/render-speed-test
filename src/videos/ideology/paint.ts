// The island's painted faces: grounds and paving in each AI's colours, the emblem banners, the system signs, the map
// labels, and the wide notice board (1200 x 800). Plain type; no logos, no party or national symbols.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { AI, AI_COL, AI_NAME, LAND, Sys, SYS_COL, SYS_NAME, AIS, SYSS } from "./looks";
const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a", PAPER = "#fdf6e0", HI = "#ffd23a";
type G = CanvasRenderingContext2D;
const fit = (g: G, s: string, px: number, maxW: number) => { let z = px; g.font = `900 ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 16) { z -= 2; g.font = `900 ${z}px ${SANS}`; } return z; };
const txt = (g: G, s: string, x: number, y: number, px: number, maxW: number, col: string, al: CanvasTextAlign = "center") => { fit(g, s, px, maxW); g.fillStyle = col; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };

export const groundTex = (a: AI) => ctex("isGround_" + a, 512, 512, (g, r) => { const L = LAND[a]; g.fillStyle = L.ground; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 26; g.globalAlpha = 0.1 + 0.16 * r(); g.fillStyle = r() < 0.6 ? L.g2 : "#ffffff"; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.55, 0.4, 0, 6.3); g.fill(); } } g.globalAlpha = 1; });
export const paveTex = (a: AI) => ctex("isPave_" + a, 512, 512, (g, r) => { const L = LAND[a]; g.fillStyle = L.pave; g.fillRect(0, 0, 512, 512); g.strokeStyle = L.p2; g.lineWidth = 6;
  if (a === "claude") for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) g.strokeRect(i * 128 + (j % 2 ? 64 : 0) - 64, j * 64, 128, 64); // brick
  else if (a === "gpt") for (let i = 0; i < 8; i++) { g.strokeRect(i * 64, -10, 64, 540); } // planks
  else if (a === "grok") for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.strokeRect(i * 256 + 6, j * 256 + 6, 244, 244); g.fillStyle = L.p2; for (const [x, y] of [[26, 26], [230, 26], [26, 230], [230, 230]]) { g.beginPath(); g.arc(i * 256 + x, j * 256 + y, 8, 0, 6.3); g.fill(); } } // riveted plates
  else for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 128 + 64, j * 128); g.lineTo(i * 128 + 128, j * 128 + 64); g.lineTo(i * 128 + 64, j * 128 + 128); g.lineTo(i * 128, j * 128 + 64); g.closePath(); if ((i + j) % 2) { g.fillStyle = "#d4def6"; g.fill(); } g.stroke(); } // diamonds
  for (let i = 0; i < 200; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 8 + r() * 30, 4 + r() * 10); } });

/** the emblem of each AI's people: a pot, a leaf, a gear, a crescent moon */
export const emblem = (g: G, a: AI, x: number, y: number, s: number, col: string, back: string) => { g.fillStyle = col; g.strokeStyle = col; g.beginPath();
  if (a === "claude") { g.ellipse(x, y + 0.12 * s, 0.4 * s, 0.38 * s, 0, 0, 6.3); g.fill(); g.fillRect(x - 0.2 * s, y - 0.45 * s, 0.4 * s, 0.3 * s); g.fillRect(x - 0.29 * s, y - 0.5 * s, 0.58 * s, 0.12 * s); g.fillStyle = back; g.fillRect(x - 0.36 * s, y + 0.02 * s, 0.72 * s, 0.07 * s); }
  else if (a === "gpt") { g.moveTo(x, y - 0.52 * s); g.quadraticCurveTo(x + 0.52 * s, y - 0.1 * s, x, y + 0.42 * s); g.quadraticCurveTo(x - 0.52 * s, y - 0.1 * s, x, y - 0.52 * s); g.fill(); g.lineWidth = 0.07 * s; g.beginPath(); g.moveTo(x, y + 0.3 * s); g.lineTo(x, y + 0.55 * s); g.stroke(); g.strokeStyle = back; g.lineWidth = 0.05 * s; g.beginPath(); g.moveTo(x, y - 0.3 * s); g.lineTo(x, y + 0.34 * s); g.stroke(); }
  else if (a === "grok") { for (let k = 0; k < 8; k++) { g.save(); g.translate(x, y); g.rotate((k * Math.PI) / 4); g.fillRect(-0.09 * s, -0.5 * s, 0.18 * s, 0.24 * s); g.restore(); } g.beginPath(); g.arc(x, y, 0.36 * s, 0, 6.3); g.fill(); g.fillStyle = back; g.beginPath(); g.arc(x, y, 0.15 * s, 0, 6.3); g.fill(); }
  else { g.arc(x, y, 0.46 * s, 0, 6.3); g.fill(); g.fillStyle = back; g.beginPath(); g.arc(x + 0.2 * s, y - 0.06 * s, 0.38 * s, 0, 6.3); g.fill(); } };
const BAN: Record<AI, [string, string]> = { claude: ["#c9602f", "#fbe6c0"], gpt: ["#0f7d5e", "#f4f7ee"], grok: ["#1c1c22", "#ff7a2a"], gemini: ["#2f5fd0", "#f7d860"] };
export const bannerTex = (a: AI) => ctex("isBanner_" + a, 300, 560, (g) => { const [bg, fg] = BAN[a]; g.fillStyle = bg; g.fillRect(0, 0, 300, 560); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(16, 16, 268, 528); emblem(g, a, 150, 280, 220, fg, bg); });
export const signTex = (s: Sys) => ctex("isSign_" + s, 1200, 230, (g) => { g.fillStyle = SYS_COL[s]; g.fillRect(0, 0, 1200, 230); g.strokeStyle = PAPER; g.lineWidth = 14; g.strokeRect(14, 14, 1172, 202); txt(g, SYS_NAME[s], 600, 122, 168, 1080, "#ffffff"); });
/** the label over an area in the map shots: whose people, and which system */
export const mapTex = (a: AI, s: Sys | null, note = "") => ctex(`isMap_${a}_${s}_${note}`, 1000, s ? 440 : 250, (g) => { const h = s ? 440 : 250; g.fillStyle = INK; g.fillRect(0, 0, 1000, h); g.fillStyle = AI_COL[a]; g.fillRect(14, 14, 972, 222); txt(g, AI_NAME[a], 500, 132, 180, 900, "#ffffff");
  if (s) { g.fillStyle = PAPER; g.fillRect(14, 246, 972, 180); txt(g, note || SYS_NAME[s], 500, 342, 122, 920, note ? "#b3261e" : SYS_COL[s]); } });

// ---------------- the notice board (1200 x 800) ----------------
export type Board = { key: string; tex: () => THREE.Texture };
const head = (g: G, title: string, col: string) => { g.fillStyle = PAPER; g.fillRect(0, 0, 1200, 800); g.fillStyle = col; g.fillRect(0, 0, 1200, 160); txt(g, title, 600, 86, 100, 1100, "#ffffff"); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 1184, 784); };
/** a title and up to four lines; `hi` = marked lines */
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = INK): Board => ({ key: `p_${key}_${hi.join(".")}`, tex: () => ctex(`isPage_${key}_${lines.join("/")}_${hi.join(".")}`, 1200, 800, (g) => { head(g, title, col);
  const n = lines.length, dy = Math.min(200, 600 / n), y0 = 170 + (610 - dy * n) / 2 + dy / 2; let z = 124; for (const s of lines) z = Math.min(z, fit(g, s, 124, 1060)); z = Math.min(z, dy * 0.72);
  lines.forEach((s, i) => { const y = y0 + i * dy; g.font = `900 ${z}px ${SANS}`; const w = g.measureText(s).width; if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(600 - w / 2 - 26, y - z * 0.64, w + 52, z * 1.26); } g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 600, y + 4); }); }) });
/** bars: [label, value shown, 0..1, colour]; `n` = how many rows are open so far; `hi` marks a row */
export const bars = (key: string, title: string, rows: [string, string, number, string][], n = rows.length, hi: number[] = [], col = INK): Board => ({ key: `b_${key}_${n}_${hi.join(".")}`, tex: () => ctex(`isBars_${key}_${n}_${hi.join(".")}`, 1200, 800, (g) => { head(g, title, col);
  const long = rows.some((q) => q[1].length > 4 || q[1] === "WON"), bw = long ? 420 : 540, vx = long ? 1036 : 1096, vw = long ? 270 : 160, dy = 600 / rows.length; rows.forEach(([l, v, k, c], i) => { const y = 176 + i * dy, h = dy - 22; if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(20, y - 4, 1160, h + 14); }
    txt(g, l, 40, y + h / 2 + 3, Math.min(78, h * 0.66), 400, INK, "left"); g.fillStyle = "#e4d9b8"; g.fillRect(460, y + 8, bw, h - 12); if (i < n) { g.fillStyle = c; g.fillRect(460, y + 8, bw * Math.max(0.01, Math.min(1, k)), h - 12); } txt(g, i < n ? v : "?", vx, y + h / 2 + 3, Math.min(88, h * 0.76), vw, INK); }); }) });
/** who led what: AI rows by system columns, a value in each open cell; `hi` = "claude.monarchy" cells */
export const grid = (key: string, title: string, val: Record<AI, Record<Sys, string>>, hi: string[] = [], open: string[] | null = null): Board => ({ key: `g_${key}_${hi.join(",")}_${open?.join(",") ?? ""}`, tex: () => ctex(`isGrid_${key}_${hi.join(",")}_${open?.join(",") ?? ""}`, 1200, 800, (g) => { head(g, title, INK);
  const x0 = 290, w = 222, y0 = 262, h = 130; SYSS.forEach((s, j) => { g.fillStyle = SYS_COL[s]; g.fillRect(x0 + j * w + 4, 174, w - 8, 80); txt(g, SYS_NAME[s].slice(0, s === "communism" ? 4 : 3), x0 + (j + 0.5) * w, 216, 74, w - 24, "#ffffff"); });
  AIS.forEach((a, i) => { const y = y0 + i * h; g.fillStyle = AI_COL[a]; g.fillRect(24, y + 4, 256, h - 8); txt(g, AI_NAME[a], 152, y + h / 2 + 3, 60, 230, "#ffffff");
    SYSS.forEach((s, j) => { const k = `${a}.${s}`; g.fillStyle = hi.includes(k) ? HI : (i + j) % 2 ? "#f3e8c6" : "#fbf2d8"; g.fillRect(x0 + j * w + 4, y + 4, w - 8, h - 8); txt(g, !open || open.includes(k) ? val[a][s] : "?", x0 + (j + 0.5) * w, y + h / 2 + 4, 84, w - 30, INK); }); }); }) });
