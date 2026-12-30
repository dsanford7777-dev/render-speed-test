// The city's painted faces: grounds and paving in each AI's colours, banners, the signs on the buildings, the map labels, the
// night sky, asphalt, paper, and the wide notice board (1200 x 800): pages, bars, paired bars and the 20-year line chart.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { AI, AI_COL, AI_NAME, LAND, Sys, SYS_COL, SYS_NAME } from "./looks";
import { START } from "./data";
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
export const signTex = (s: Sys) => ctex("ecSign_" + s, 1200, 230, (g) => { g.fillStyle = SYS_COL[s]; g.fillRect(0, 0, 1200, 230); g.strokeStyle = PAPER; g.lineWidth = 14; g.strokeRect(14, 14, 1172, 202); txt(g, SYS_NAME[s], 600, 122, 168, 1080, "#ffffff"); });
/** the label over an area in the map shots: whose people, and which system */
export const mapTex = (a: AI, note = "") => ctex(`ecMap_${a}_${note}`, 1000, note ? 440 : 250, (g) => { const h = note ? 440 : 250; g.fillStyle = INK; g.fillRect(0, 0, 1000, h); g.fillStyle = AI_COL[a]; g.fillRect(14, 14, 972, 222); txt(g, AI_NAME[a], 500, 132, 180, 900, "#ffffff");
  if (note) { g.fillStyle = PAPER; g.fillRect(14, 246, 972, 180); txt(g, note, 500, 342, 150, 920, INK); } });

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
/** the two numbers of the video: what the police wrote down, and what really happened */
export const PAPER_COL = "#2f6fd6", REAL_COL = "#d2262a";
const num = (n: number) => n.toLocaleString("en-US");
/** pairs of bars per AI: the police number over the real number; `n` rows open; `both` = the real bars are shown too */
export const duo = (key: string, title: string, rows: [AI, number, number][], n: number, both: boolean, max = 9000): Board => ({ key: `d_${key}_${n}_${both}`, tex: () => ctex(`ecDuo_${key}_${n}_${both}`, 1200, 800, (g) => { head(g, title, INK);
  g.fillStyle = PAPER_COL; g.fillRect(300, 178, 44, 44); txt(g, "POLICE NUMBER", 362, 202, 40, 340, INK, "left"); if (both) { g.fillStyle = REAL_COL; g.fillRect(760, 178, 44, 44); txt(g, "REAL CRIMES", 822, 202, 40, 330, INK, "left"); }
  const dy = 545 / rows.length; rows.forEach(([a, p, q], i) => { const y = 240 + i * dy; g.fillStyle = AI_COL[a]; g.fillRect(24, y, 250, dy - 14); txt(g, AI_NAME[a], 149, y + dy / 2 - 5, 58, 226, "#ffffff");
    const bar = (v: number, yy: number, h: number, col: string, on: boolean) => { g.fillStyle = "#e4d9b8"; g.fillRect(292, yy, 640, h); if (on) { g.fillStyle = col; g.fillRect(292, yy, 640 * Math.min(1, v / max), h); } txt(g, on ? num(v) : "?", 1060, yy + h / 2 + 3, Math.min(74, h * 1.1), 230, on ? col : INK); };
    if (both) { bar(p, y + 2, dy / 2 - 12, PAPER_COL, true); bar(q, y + dy / 2 - 4, dy / 2 - 12, REAL_COL, i < n); } else bar(p, y + 14, dy - 42, PAPER_COL, i < n); }); }) });
/** twenty years in two lines: the police number (blue) and the real crimes (red), drawn up to year n; year 0 is the start */
export const chart = (key: string, title: string, ys: [number, number][], n: number, o: { real?: boolean; mark?: number; graded?: boolean } = {}): Board => { const real = o.real !== false; return { key: `c_${key}_${n}_${real}_${o.mark ?? 0}`, tex: () => ctex(`ecChart_${key}_${n}_${real}_${o.mark ?? 0}`, 1200, 800, (g) => { head(g, title, INK);
  const pts: [number, number][] = [START, ...ys], X = (t: number) => 120 + t * 41, Y = (v: number) => 700 - (v / 14000) * 510;
  if (o.graded) { g.fillStyle = "#ffe9a0"; g.fillRect(X(15.5), 176, X(20.5) - X(15.5), 524); txt(g, "GRADED", X(18), 200, 40, 200, "#8a6a10"); }
  g.strokeStyle = "#cfc3a0"; g.lineWidth = 4; for (const v of [0, 5000, 10000]) { g.beginPath(); g.moveTo(X(0), Y(v)); g.lineTo(X(20.5), Y(v)); g.stroke(); txt(g, v ? `${v / 1000}K` : "0", 62, Y(v), 46, 100, "#6a6048"); }
  for (const t of [1, 5, 10, 15, 20]) txt(g, String(t), X(t), 752, 50, 80, "#6a6048"); txt(g, "YEAR", 66, 752, 36, 90, "#6a6048");
  if (o.mark) { g.setLineDash([14, 12]); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(X(o.mark), 176); g.lineTo(X(o.mark), 700); g.stroke(); g.setLineDash([]); }
  const line = (k: 0 | 1, col: string, nm: string, dy: number) => { g.strokeStyle = col; g.lineWidth = 15; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); for (let t = 0; t <= n; t++) (t ? g.lineTo : g.moveTo).call(g, X(t), Y(pts[t][k])); if (!n) g.lineTo(X(0) + 0.1, Y(pts[0][k])); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(X(n), Y(pts[n][k]), 17, 0, 6.3); g.fill(); g.textAlign = "left"; if (o.mark && n < o.mark) txt(g, num(pts[n][k]), X(n) - 20, Y(pts[n][k]) + 44, 62, 180, col, "right"); else txt(g, num(pts[n][k]), Math.min(X(n) + 26, 1000), Y(pts[n][k]) + (Y(pts[n][k]) < 260 ? 12 : dy), 62, 180, col, "left"); void nm; };
  if (real) line(1, REAL_COL, "REAL", -44); line(0, PAPER_COL, "POLICE", n && Y(pts[n][0]) - Y(pts[n][1]) < 78 ? 34 : -44);
  g.fillStyle = PAPER_COL; g.fillRect(150, 180, 40, 40); txt(g, "POLICE", 204, 202, 46, 220, INK, "left"); if (real) { g.fillStyle = REAL_COL; g.fillRect(430, 180, 40, 40); txt(g, "REAL", 484, 202, 46, 200, INK, "left"); } }) }; };

// ---------------- the city ----------------
export const asphaltTex = () => ctex("ecAsphalt", 512, 512, (g, r) => { g.fillStyle = "#4d4e57"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "#565761" : "#44454d"; g.fillRect(r() * 512, r() * 512, 3 + r() * 6, 2 + r() * 4); } });
/** the country round the cities: fields and woods, seen from high up */
export const plainTex = () => ctex("ecPlain", 1024, 1024, (g, r) => { g.fillStyle = "#8fae6a"; g.fillRect(0, 0, 1024, 1024); const c = ["#a3bd74", "#7f9f5c", "#c2bf7a", "#94b36e", "#6f9158"]; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = c[Math.floor(r() * 5)]; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } });
export const nightTex = () => ctex("ecSky_night", 2048, 1024, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, "#0b1230"); gr.addColorStop(0.65, "#1c2a58"); gr.addColorStop(1, "#4a4a80"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * r()})`; const z = 1 + r() * 2.4; g.fillRect(r() * 2048, r() * 720, z, z); } g.fillStyle = "#1a2344"; g.beginPath(); g.moveTo(0, 1024); for (let i = 0; i <= 64; i++) g.lineTo(i * 32, 890 - 14 * Math.sin((i / 64) * 6.2832 * 5)); g.lineTo(2048, 1024); g.fill(); });
/** the side of a pile of paper: one sheet over another */
export const sheetsTex = (k: string, base: string, line: string) => ctex("ecSheets_" + k, 256, 256, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) { g.fillStyle = line; g.fillRect(0, y, 256, 3); g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(r() * 200, y + 3, 30 + r() * 80, 13); } });
export const reportTex = () => ctex("ecReport", 256, 340, (g) => { g.fillStyle = "#fdf9ec"; g.fillRect(0, 0, 256, 340); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 248, 332); txt(g, "REPORT", 128, 46, 46, 220, "#1f3f8a"); g.fillStyle = "#8a8678"; for (let y = 92; y < 300; y += 34) g.fillRect(28, y, y > 250 ? 110 : 200, 12); });
export const cardTex = (n: string, label: string, col: string) => ctex(`ecCard_${n}_${label}`, 700, 330, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 700, 330); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 684, 314); txt(g, n, 350, 122, 170, 640, col); g.fillStyle = col; g.fillRect(16, 224, 668, 90); txt(g, label, 350, 271, 66, 630, "#ffffff"); });
export const plateTex = (s: string, bg: string, fg = "#ffffff") => ctex(`ecPlate_${s}_${bg}`, 1024, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 128); g.strokeStyle = PAPER; g.lineWidth = 8; g.strokeRect(8, 8, 1008, 112); txt(g, s, 512, 68, 92, 960, fg); });
