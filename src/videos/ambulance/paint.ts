// Painted faces for the San Francisco ambulance video: the street map, signs, map labels, screens and the boards (1200 x 800).
// Pages and bars come from the city kit; new here: the three-tries board, before/after pairs, one big number, a day by the clock.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { page, bars, asphaltTex, nightTex, Board } from "../endcrime/paint";
import { AI, AI_COL, AI_NAME } from "../endcrime/looks";
import GEO from "./geo.json";
export { page, bars, asphaltTex, nightTex };
export type { Board };
const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a", PAPER = "#fdf6e0", HI = "#ffd23a";
type G2 = CanvasRenderingContext2D;
const fit = (g: G2, s: string, px: number, maxW: number) => { let z = px; g.font = `900 ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 16) { z -= 2; g.font = `900 ${z}px ${SANS}`; } return z; };
export const txt = (g: G2, s: string, x: number, y: number, px: number, maxW: number, col: string, al: CanvasTextAlign = "center") => { fit(g, s, px, maxW); g.fillStyle = col; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
const rect = (g: G2, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

/** the map sheet: km from the map centre, a square of MW km whose lower-left corner is (MX, MY) */
export const MX = -6.9, MY = -5.9, MW = 14.6;
type Geo = { nb: { n: string; p: number[][] }[]; major: number[][]; minor: number[][] };
export const GEOD = GEO as unknown as Geo;
const line = (g: G2, l: number[], k: number) => { g.moveTo((l[0] - MX) * k, (MY + MW - l[1]) * k); for (let i = 2; i < l.length; i += 2) g.lineTo((l[i] - MX) * k, (MY + MW - l[i + 1]) * k); };
export const streetsTex = () => ctex("amStreets", 4096, 4096, (g) => { const k = 4096 / MW; rect(g, "#d2d2d2", 0, 0, 4096, 4096); g.lineJoin = g.lineCap = "round";
  g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.beginPath(); for (const l of GEOD.minor) line(g, l, k); g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 15; g.beginPath(); for (const l of GEOD.major) line(g, l, k); g.stroke();
  g.strokeStyle = "#57525e"; g.lineWidth = 7; g.beginPath(); for (const n of GEOD.nb) for (const p of n.p) { line(g, p, k); g.closePath(); } g.stroke(); });
/** the same city flat on a wall screen */
export const wallMapTex = () => ctex("amWallMap", 1500, 1200, (g) => { const k = 1200 / 13.8, X = (x: number) => (x + 6.6) * k + 140, Y = (y: number) => 1200 - (y + 5.75) * k; rect(g, "#0f2a3c", 0, 0, 1500, 1200); g.strokeStyle = "rgba(120,190,220,0.18)"; g.lineWidth = 2; for (let i = 0; i < 1500; i += 75) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1200); g.moveTo(0, i); g.lineTo(1500, i); g.stroke(); }
  const P = (l: number[]) => { g.moveTo(X(l[0]), Y(l[1])); for (let i = 2; i < l.length; i += 2) g.lineTo(X(l[i]), Y(l[i + 1])); }; g.fillStyle = "#1f5a72"; g.strokeStyle = "#7fe0f0"; g.lineWidth = 4; for (const n of GEOD.nb) for (const p of n.p) { g.beginPath(); P(p); g.closePath(); g.fill(); g.stroke(); } g.strokeStyle = "rgba(200,245,255,0.4)"; g.lineWidth = 2; g.beginPath(); for (const l of GEOD.major) P(l); g.stroke(); });
export const clockTex = () => ctex("amClock", 900, 600, (g) => { rect(g, "#101820", 0, 0, 900, 600); txt(g, "GOAL", 450, 110, 92, 700, "#9fd8e8"); txt(g, "10:00", 450, 320, 280, 820, "#ffd23a"); txt(g, "MINUTES", 450, 510, 84, 700, "#9fd8e8"); });
export const callTex = () => ctex("amCall", 900, 600, (g) => { rect(g, "#101820", 0, 0, 900, 600); txt(g, "911", 450, 170, 220, 800, "#ff7a5a"); g.strokeStyle = "#7fe0f0"; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 80; i++) { const y = 430 + 90 * Math.sin(i * 0.9) * Math.sin(i * 0.17 + 0.4); if (i) g.lineTo(70 + i * 9.5, y); else g.moveTo(70, y); } g.stroke(); });
/** a flat sign: up to three lines */
export const signTex = (lines: string[], bg: string, fg = "#ffffff", w = 1024, h = 256) => ctex(`amSign_${lines.join("/")}_${bg}_${w}x${h}`, w, h, (g) => { rect(g, bg, 0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); const n = lines.length; lines.forEach((s, i) => txt(g, s, w / 2, h * ((i + 0.5) / n) * 0.86 + h * 0.07 + 4, (h / n) * 0.66, w - 90, fg)); });
/** lettering with no frame (the side of an ambulance) */
export const letterTex = (s: string, bg: string, fg: string) => ctex(`amLet_${s}_${bg}`, 1024, 160, (g) => { rect(g, bg, 0, 0, 1024, 160); txt(g, s, 512, 84, 130, 980, fg); });
/** a name plate over a place on the map */
export const plateTex = (s: string, bg: string, fg = "#ffffff") => ctex(`amPlate_${s}_${bg}`, 1024, 200, (g) => { rect(g, INK, 0, 0, 1024, 200); rect(g, bg, 12, 12, 1000, 176); txt(g, s, 512, 106, 128, 930, fg); });
/** a numbered waiting place */
export const pinTex = (n: number, col: string) => ctex(`amPin_${n}_${col}`, 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 126, 0, 6.3); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(128, 128, 108, 0, 6.3); g.fill(); txt(g, String(n), 128, 138, 150, 180, "#ffffff"); });
export const tileTex = (key: string, base: string, line2: string) => ctex("amTile_" + key, 512, 512, (g) => { rect(g, base, 0, 0, 512, 512); g.strokeStyle = line2; g.lineWidth = 6; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.strokeRect(i * 128, j * 128, 128, 128); });
export const brickTex = (key: string, base: string, line2: string) => ctex("amBrick_" + key, 512, 512, (g, r) => { rect(g, base, 0, 0, 512, 512); g.strokeStyle = line2; g.lineWidth = 5; for (let j = 0; j < 12; j++) for (let i = -1; i < 6; i++) { const x = i * 96 + (j % 2 ? 48 : 0), y = j * 42.7; if (r() < 0.2) rect(g, "rgba(0,0,0,0.08)", x, y, 96, 42); g.strokeRect(x, y, 96, 42.7); } });
export const speckTex = (key: string, base: string, cols: string[]) => ctex("amSpeck_" + key, 512, 512, (g, r) => { rect(g, base, 0, 0, 512, 512); for (let i = 0; i < 460; i++) { g.globalAlpha = 0.2 + 0.3 * r(); g.fillStyle = cols[Math.floor(r() * cols.length)]; const x = r() * 512, y = r() * 512, s = 4 + r() * 20; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.5, 0.4, 0, 6.3); g.fill(); } } g.globalAlpha = 1; });
export const waterTex = () => ctex("amWater", 512, 512, (g, r) => { rect(g, "#3f86b4", 0, 0, 512, 512); g.lineCap = "round"; for (let i = 0; i < 90; i++) { g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.16)" : "rgba(16,60,100,0.16)"; g.lineWidth = 4 + 4 * r(); const x = r() * 512, y = r() * 512, w = 20 + r() * 50; for (const dx of [-512, 0, 512]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + w / 2, y - 9, x + dx + w, y); g.stroke(); } } });

// ---------------- the notice board (1200 x 800) ----------------
const head = (g: G2, title: string, col: string) => { rect(g, PAPER, 0, 0, 1200, 800); rect(g, col, 0, 0, 1200, 160); txt(g, title, 600, 86, 100, 1100, "#ffffff"); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 1184, 784); };
const TODAY = 84.0, good = "#1f8a4c", bad = "#b3261e";
/** the three final scores of each AI (green = above today's 84.0 in the replay) and the average; `n` rows open */
export const tries = (key: string, title: string, rows: [AI, number[], number][], n: number): Board => ({ key: `tr_${key}_${n}`, tex: () => ctex(`amTries_${key}_${n}`, 1200, 800, (g) => { head(g, title, INK); txt(g, "GREEN = BEAT TODAY'S 84.0", 600, 204, 60, 1100, good); ["TRY 1", "TRY 2", "TRY 3", "AVERAGE"].forEach((s, i) => txt(g, s, [410, 600, 790, 1035][i], 266, 46, 220, "#6a6048"));
  const dy = 485 / rows.length; rows.forEach(([a, v, m], i) => { const y = 296 + i * dy, h = dy - 14, on = i < n; rect(g, AI_COL[a], 26, y, 280, h); txt(g, AI_NAME[a], 166, y + h / 2 + 3, 62, 250, "#ffffff"); v.forEach((x, k) => { rect(g, on ? (x > TODAY ? good : bad) : "#e4d9b8", 322 + k * 190, y, 176, h); txt(g, on ? x.toFixed(1) : "?", 410 + k * 190, y + h / 2 + 3, 62, 160, on ? "#ffffff" : INK); }); rect(g, on ? INK : "#e4d9b8", 900, y, 270, h); txt(g, on ? m.toFixed(1) : "?", 1035, y + h / 2 + 3, 84, 240, on ? HI : INK); }); }) });
/** two bars a row: [label, first, second]; the colours and names of the two at the top */
export const pair = (key: string, title: string, names: [string, string], cols: [string, string], rows: [string, number, number][], n: number, max = 100, unit = "%"): Board => ({ key: `pa_${key}_${n}`, tex: () => ctex(`amPair_${key}_${n}`, 1200, 800, (g) => { head(g, title, INK); rect(g, cols[0], 60, 180, 44, 44); txt(g, names[0], 120, 204, 44, 430, INK, "left"); rect(g, cols[1], 640, 180, 44, 44); txt(g, names[1], 700, 204, 44, 430, INK, "left");
  const dy = 545 / rows.length; rows.forEach(([l, a, b], i) => { const y = 240 + i * dy, h = Math.min(92, (dy - 22) / 2), y1 = y + (dy - 2 * h - 8) / 2; txt(g, l, 40, y + dy / 2, 62, 350, INK, "left"); const bar = (v: number, yy: number, c: string, on: boolean) => { rect(g, "#e4d9b8", 410, yy, 540, h); if (on) rect(g, c, 410, yy, (540 * v) / max, h); txt(g, on ? v + unit : "?", 1070, yy + h / 2 + 3, Math.min(76, h * 0.9), 210, on ? c : INK); }; bar(a, y1, cols[0], n > 2 * i); bar(b, y1 + h + 8, cols[1], n > 2 * i + 1); }); }) });
/** one number, as big as the board allows */
export const big = (key: string, title: string, num: string, sub: string, col = INK, on = true): Board => ({ key: `bg_${key}_${on}`, tex: () => ctex(`amBig_${key}_${on}`, 1200, 800, (g) => { head(g, title, col); txt(g, on ? num : "?", 600, sub ? 420 : 480, 360, 1080, col === INK ? "#b3261e" : col); if (sub) txt(g, sub, 600, 680, 92, 1080, INK); }) });
/** ambulances on duty through one day (24 numbers), up to two plans: outline = the first, filled = the second */
export const day = (key: string, title: string, a: number[], b: number[] | null, names: [string, string], max = 30): Board => ({ key: `dy_${key}_${!!b}`, tex: () => ctex(`amDay_${key}_${!!b}`, 1200, 800, (g) => { head(g, title, INK); const X = (h: number) => 110 + h * 43.5, Y = (v: number) => 690 - (v / max) * 420; for (const v of [0, 10, 20, 30]) { rect(g, "#cfc3a0", 110, Y(v) - 2, 1044, 4); txt(g, String(v), 62, Y(v), 46, 90, "#6a6048"); }
  const fill = (d: number[], c: string) => d.forEach((v, h) => rect(g, c, X(h) + 2, Y(v), 40, 690 - Y(v))); if (b) fill(b, bad); else fill(a, "#2f6fd6");
  if (b) { g.strokeStyle = "#2f6fd6"; g.lineWidth = 12; g.beginPath(); a.forEach((v, h) => { if (h) g.lineTo(X(h), Y(v)); else g.moveTo(X(h), Y(v)); g.lineTo(X(h + 1), Y(v)); }); g.stroke(); }
  rect(g, "#2f6fd6", 130, 186, 44, 44); txt(g, names[0], 190, 210, 44, 380, INK, "left"); if (b) { rect(g, bad, 640, 186, 44, 44); txt(g, names[1], 700, 210, 44, 420, INK, "left"); } ["MIDNIGHT", "8 AM", "4 PM", "MIDNIGHT"].forEach((s, i) => txt(g, s, X(i * 8) + (i === 0 ? 40 : i === 3 ? -95 : 0), 742, 38, 200, "#6a6048")); }) });
