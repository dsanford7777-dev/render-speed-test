// Painted faces for the house video: siding, roofs, floors with the room names, ground, the notice board (page and bars come
// from the crime episode's kit) and the 2D floor plans on it.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { page, bars, Board } from "../endcrime/paint";
import type { Room } from "./data";
export { page, bars };
export type { Board };
const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a", PAPER = "#fdf6e0";
type G = CanvasRenderingContext2D;
const fit = (g: G, s: string, px: number, maxW: number) => { let z = px; g.font = `900 ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 16) { z -= 2; g.font = `900 ${z}px ${SANS}`; } return z; };
export const txt = (g: G, s: string, x: number, y: number, px: number, maxW: number, col: string, al: CanvasTextAlign = "center") => { fit(g, s, px, maxW); g.fillStyle = col; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
export const ROOM_COL: Record<Room[5], string> = { living: "#e8c48c", bedroom: "#a9c3ea", kitchen: "#f0a987", bath: "#9adcd2", hall: "#d8cdb6", laundry: "#cdb4e4" };

export const lapTex = (col: string, gap = 40) => ctex(`hsLap_${col}_${gap}`, 256, 320, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 320); for (let y = 0; y < 320; y += gap) { g.fillStyle = "rgba(40,30,30,0.26)"; g.fillRect(0, y, 256, 4); g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(0, y + 4, 256, 4); } });
export const roofTex = (k: "shingle" | "light" | "steel") => ctex("hsRoof_" + k, 512, 512, (g, r) => { const c = { shingle: "#4b4650", light: "#c9ccd0", steel: "#aebccc" }[k]; g.fillStyle = c; g.fillRect(0, 0, 512, 512);
  if (k === "steel") for (let x = 0; x < 512; x += 64) { g.fillStyle = "#8596aa"; g.fillRect(x, 0, 7, 512); g.fillStyle = "#dbe4ee"; g.fillRect(x + 7, 0, 5, 512); }
  else for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.12)"; g.fillRect(i * 64 - (j % 2) * 32, j * 32, 62, 30); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, j * 32, 512, 3); } });
/** a room's floor seen from above, its name and size in the half next to the camera */
export const floorTex = (n: string, kind: Room[5], w: number, d: number, flip = false) => ctex(`hsFloor_${n}_${w}_${d}_${flip}`, Math.round(w * 64), Math.round(d * 64), (g) => { const W = w * 64, H = d * 64; g.fillStyle = ROOM_COL[kind]; g.fillRect(0, 0, W, H); g.strokeStyle = "rgba(60,40,30,0.16)"; g.lineWidth = 3; for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  });
export const landTex = (snow: boolean) => ctex("hsLand_" + snow, 1024, 1024, (g, r) => { g.fillStyle = snow ? "#e9eff6" : "#a9b25c"; g.fillRect(0, 0, 1024, 1024); const c = snow ? ["#dbe4ef", "#f6f9fc", "#cfdae8"] : ["#b9b866", "#96a552", "#c8bd74", "#88984a"];
  for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.35; g.fillStyle = c[Math.floor(r() * c.length)]; const x = r() * 1024, y = r() * 1024, w = 8 + r() * 46, h = 3 + r() * 9; for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) g.fillRect(x + dx, y + dy, w, h); } g.globalAlpha = 1; });
export const gravelTex = () => ctex("hsGravel", 512, 512, (g, r) => { g.fillStyle = "#c2b49a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1300; i++) { g.fillStyle = ["#d4c8b0", "#aa9c82", "#b8a88c", "#ded4c0"][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, 6.3); g.fill(); } });
/** a floor plan on the notice board, drawn to scale; north up. `red` = the names of rooms that clash */
export const plan = (key: string, title: string, l: number, w: number, rooms: Room[], col = INK, red = false): Board => ({ key: `plan_${key}_${red}`, tex: () => ctex(`hsPlan_${key}_${red}`, 1200, 800, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 1200, 800); g.fillStyle = col; g.fillRect(0, 0, 1200, 150); txt(g, title, 600, 80, 96, 1100, "#ffffff");
  const k = Math.min(1050 / l, 580 / w), x0 = 600 - (l * k) / 2, y0 = 475 + (w * k) / 2; for (const [n, x, y, rw, d, kind] of rooms) { const X = x0 + x * k, Y = y0 - (y + d) * k, bad = red && (n === "KITCHEN" || n === "BATH"); g.globalAlpha = bad ? 0.72 : 1; g.fillStyle = bad ? "#e0332e" : ROOM_COL[kind]; g.fillRect(X, Y, rw * k, d * k); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(X, Y, rw * k, d * k); txt(g, n, X + (rw * k) / 2 - (bad && n === "KITCHEN" ? rw * k * 0.28 : 0), Y + (d * k) / 2, 70, rw * k * (bad && n === "KITCHEN" ? 0.4 : 0.86), bad ? "#ffffff" : INK); }
  g.strokeStyle = INK; g.lineWidth = 18; g.strokeRect(x0, y0 - w * k, l * k, w * k); g.lineWidth = 16; g.strokeRect(8, 8, 1184, 784); }) });
/** two rooms drawn on the same floor: the back strip of the plan, each room's width marked above it, the shared part red once `red` */
export const clash = (key: string, title: string, rooms: Room[], a: string, b: string, col = INK, red = false): Board => ({ key: `clash_${key}_${red}`, tex: () => ctex(`hsClash_${key}_${red}`, 1200, 800, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 1200, 800); g.fillStyle = col; g.fillRect(0, 0, 1200, 150); txt(g, title, 600, 80, 96, 1100, "#ffffff");
  const k = 54, x0 = 60, y0 = 752, back = rooms.filter((r) => r[2] > 0), A = back.find((r) => r[0] === a)!, C = back.find((r) => r[0] === b)!; for (const [n, x, , rw, d, kind] of back) { if (n === b) continue; g.fillStyle = ROOM_COL[kind]; g.fillRect(x0 + x * k, y0 - d * k, rw * k, d * k); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(x0 + x * k, y0 - d * k, rw * k, d * k); if (n !== a) txt(g, n, x0 + (x + rw / 2) * k, y0 - (d * k) / 2, 84, rw * k * 0.86, INK); }
  g.fillStyle = red ? "#e0332e" : ROOM_COL[C[5]]; g.fillRect(x0 + C[1] * k, y0 - C[4] * k, C[3] * k, C[4] * k); g.strokeRect(x0 + C[1] * k, y0 - C[4] * k, C[3] * k, C[4] * k);
  const mark = (r: Room, y: number) => { const p = x0 + r[1] * k, q = p + r[3] * k; g.lineWidth = 9; g.beginPath(); g.moveTo(p, y + 34); g.lineTo(p, y); g.lineTo(q, y); g.lineTo(q, y + 34); g.stroke(); const w = Math.min(330, (r[3] * k) * 0.8); g.fillStyle = PAPER; g.fillRect((p + q) / 2 - w / 2, y - 34, w, 68); txt(g, r[0], (p + q) / 2, y + 3, 70, w - 16, INK); };
  mark(A, 200); mark(C, 306); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 1184, 784); }) });
/** the round face of the big thermometer */
export const tempTex = (v: number) => ctex(`hsTemp_${v}`, 420, 300, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, 420, 300); g.strokeStyle = INK; g.lineWidth = 18; g.strokeRect(9, 9, 402, 282); txt(g, `${v}°F`, 210, 158, 170, 370, v <= 40 ? "#1f56b8" : v >= 90 ? "#c8261c" : "#1f7a3c"); });
export const plateTex = (s: string, bg = INK, fg = "#ffffff") => ctex(`hsPlate_${s}_${bg}`, 1024, 240, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 240); g.strokeStyle = PAPER; g.lineWidth = 12; g.strokeRect(12, 12, 1000, 216); txt(g, s, 512, 126, 150, 940, fg); });
export const cashTex = () => ctex("hsCash", 256, 128, (g) => { g.fillStyle = "#8fbf86"; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 128; y += 16) { g.fillStyle = "#5f945a"; g.fillRect(0, y, 256, 4); } g.fillStyle = "#f4eed8"; g.fillRect(100, 0, 56, 128); });
export const logTex = () => ctex("hsStraw", 256, 256, (g, r) => { g.fillStyle = "#e2bf62"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.strokeStyle = ["#c79b3e", "#f2d888", "#b0852e"][Math.floor(r() * 3)]; g.lineWidth = 3; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24 - r() * 48, y + 8 - r() * 16); g.stroke(); } g.fillStyle = "#8a6420"; for (const y of [0, 128]) g.fillRect(0, y, 256, 7); for (let j = 0; j < 2; j++) g.fillRect(j ? 64 : 192, j * 128, 7, 128); });
export const blockTex = () => ctex("hsBlock", 256, 256, (g) => { g.fillStyle = "#a9a9ac"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#7f7f84"; g.lineWidth = 7; for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) g.strokeRect(i * 128 + (j % 2) * 64, j * 64, 128, 64); });
void THREE;
