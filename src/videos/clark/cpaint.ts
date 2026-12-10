// Painted textures for the John J. Clark world: the desert skies (midday, late afternoon), the room's signs and window, the
// papers people hold (the enlistment paper, the fever chart, the discharge, the route map), the park's marker and its
// entrance sign. Big lettering only where it must be read; body text is drawn as lines.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const SERIF = "Georgia, 'DejaVu Serif', serif", TIMES = "'Times New Roman', Georgia, serif";

/** the desert sky all round: gradient, a few soft clouds, two far grey-violet ranges with rounded crests (no spikes), the
 *  haze at the horizon. Drawn so its left/right edges meet (mirrored repeat) */
export const desertSkyTex = (kind: "day" | "late" | "today") => ctex("clSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 880;
  const [a, b, c] = kind === "late" ? ["#5a74a4", "#d6a884", "#f2cc98"] : kind === "today" ? ["#3c7cc6", "#92c0e6", "#eaeee8"] : ["#4a86c8", "#a2c8e6", "#f0ecdf"];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const x = 120 + r() * (W - 240), y = 150 + r() * 330, w = 120 + r() * 220; for (let k = 0; k < 5; k++) { g.fillStyle = kind === "late" ? (k % 2 ? "rgba(255,236,214,0.36)" : "rgba(250,220,196,0.28)") : (k % 2 ? "rgba(255,255,255,0.4)" : "rgba(236,240,246,0.3)"); g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.6, y + (r() - 0.5) * 22, w * (0.3 + 0.3 * r()), 12 + r() * 14, 0, 0, 6.3); g.fill(); } }
  const range = (y0: number, amp: number, col: string, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) { const u = (x / W) * Math.PI * 2, y = y0 - amp * (0.55 + 0.25 * Math.sin(u * 3 + seed) + 0.15 * Math.sin(u * 7 + seed * 2) + 0.05 * Math.sin(u * 13 + seed)); g.lineTo(x, y); }
    g.lineTo(W, H); g.closePath(); g.fill(); };
  range(HZ - 6, 120, kind === "late" ? "#a88c90" : "#aaa2b4", 1.3);
  range(HZ + 12, 74, kind === "late" ? "#a07c6e" : "#a28e88", 4.1);
  const gg = g.createLinearGradient(0, HZ - 70, 0, HZ + 40); gg.addColorStop(0, "rgba(240,232,220,0)"); gg.addColorStop(1, "rgba(240,230,216,0.55)"); g.fillStyle = gg; g.fillRect(0, HZ - 70, W, 110);
  g.fillStyle = kind === "late" ? "#b88a6a" : "#c09a78"; g.fillRect(0, HZ + 40, W, H - HZ - 40);
});

/** a painted sign board: a frame line, one or two lines of lettering */
export const signTex = (text: string, sub = "", bg = "#efe2c2", fg = "#2a1f16", w = 1536, h = 384) => ctex("clSign_" + text + sub + bg + w, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(18, 18, w - 36, h - 36);
  if (sub) { fitText(g, text, w / 2, h * 0.4, h * 0.34, w - 160, fg, SERIF, "700"); fitText(g, sub, w / 2, h * 0.74, h * 0.2, w - 200, fg, SERIF, "700"); }
  else fitText(g, text, w / 2, h / 2 + 4, h * 0.5, w - 140, fg, SERIF, "700");
});

/** a glazed window: sky-pale at the top, darker below, a glare streak, white sash bars and a frame */
export const windowTex = () => ctex("clWindow", 256, 288, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#a8c0d0"); gr.addColorStop(0.55, "#6a8090"); gr.addColorStop(1, "#4e6070"); g.fillStyle = gr; g.fillRect(0, 0, 256, 288);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(30, 288); g.lineTo(110, 0); g.lineTo(150, 0); g.lineTo(70, 288); g.closePath(); g.fill();
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 270, 256, 18); g.fillRect(0, 0, 18, 288); g.fillRect(238, 0, 18, 288); g.fillRect(120, 0, 16, 288); g.fillRect(0, 136, 256, 16);
  g.strokeStyle = "rgba(40,30,24,0.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 285);
});

/** a held paper: aged sheet, a big heading, a second line, ruled lines of writing, a signature */
const paper = (key: string, head: string, sub: string, extra?: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4eedc");
  fitText(g, head, 320, 96, 96, 560, "#2a1f16", TIMES, "900");
  fitText(g, sub, 320, 186, 50, 560, "#2a1f16", TIMES, "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 224, 540, 5);
  for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(60, 270 + k * 40, 360 + r() * 150, 8); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 660); g.bezierCurveTo(140, 600, 180, 700, 240, 640); g.bezierCurveTo(280, 610, 300, 680, 360, 650); g.stroke();
  g.fillStyle = "#2a1f16"; g.fillRect(70, 684, 320, 4);
  extra?.(g, r);
});
/** 1862: the enlistment paper (VOLUNTEER ENLISTMENT, STATE OF NEW YORK) */
export const enlistTex = () => paper("clEnlist", "ENLISTMENT", "NEW YORK VOLUNTEERS");
/** 1863: the discharge (HONORABLE DISCHARGE, the sergeant's name), with an eagle-blue seal */
export const dischargeTex = () => paper("clDischarge", "DISCHARGE", "SGT. JOHN J. CLARK", (g) => {
  g.fillStyle = "#2a3a6a"; g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = k % 2 ? 70 : 84; g.lineTo(510 + rr * Math.cos(a), 660 + rr * Math.sin(a)); } g.closePath(); g.fill();
  g.strokeStyle = "#f4eedc"; g.lineWidth = 5; g.beginPath(); g.arc(510, 660, 50, 0, 6.3); g.stroke(); });
/** the hospital's fever chart on a board: FEVER heading, a temperature line climbing across a grid */
export const chartTex = () => ctex("clChart", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4f0e2");
  fitText(g, "FEVER", 320, 100, 110, 520, "#2a1f16", TIMES, "900");
  g.strokeStyle = "rgba(60,80,120,0.45)"; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(70, 230 + k * 55); g.lineTo(570, 230 + k * 55); g.stroke(); g.beginPath(); g.moveTo(70 + k * 62.5, 230); g.lineTo(70 + k * 62.5, 670); g.stroke(); }
  g.strokeStyle = "#c0302a"; g.lineWidth = 10; g.lineJoin = "round"; g.beginPath(); [560, 520, 470, 430, 360, 330, 300, 280, 270].forEach((y, k) => (k ? g.lineTo(70 + k * 62.5, y) : g.moveTo(70, y))); g.stroke();
});
/** 1915: Clark's route on a folded map: two towns joined by a dashed red line across the desert */
export const mapTex = () => ctex("clMap", 820, 640, (g, r) => {
  oldPaper(g, r, 820, 640, "#efe6cc");
  g.fillStyle = "rgba(190,160,110,0.35)"; g.beginPath(); g.moveTo(0, 640); g.bezierCurveTo(200, 520, 300, 300, 820, 240); g.lineTo(820, 640); g.closePath(); g.fill();
  g.strokeStyle = "rgba(90,70,50,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(410, 0); g.lineTo(410, 640); g.stroke();
  const A: [number, number] = [150, 470], Bp: [number, number] = [660, 150];
  g.strokeStyle = "#c0302a"; g.lineWidth = 12; g.setLineDash([30, 22]); g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(330, 430, 520, 330, Bp[0], Bp[1]); g.stroke(); g.setLineDash([]);
  for (const p of [A, Bp]) { g.fillStyle = "#2a1f16"; g.beginPath(); g.arc(p[0], p[1], 20, 0, 6.3); g.fill(); }
  fitText(g, "BAKERSFIELD", 220, 560, 64, 400, "#2a1f16", TIMES, "900");
  fitText(g, "SALT LAKE CITY", 560, 70, 64, 480, "#2a1f16", TIMES, "900");
});
/** the park's marker: a brown routed board, IN MEMORY OF / SERGEANT JOHN J. CLARK in big cream letters, the story in lines below */
export const markerTex = () => ctex("clMarker", 1536, 980, (g, r) => {
  g.fillStyle = "#5a3a24"; g.fillRect(0, 0, 1536, 980);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(30,18,10,${(0.05 + 0.08 * r()).toFixed(2)})`; g.fillRect(0, r() * 980, 1536, 2 + r() * 4); }
  g.strokeStyle = "#e8d8b0"; g.lineWidth = 12; g.strokeRect(30, 30, 1476, 920);
  fitText(g, "IN MEMORY OF", 768, 150, 120, 1300, "#f0e2bc", SERIF, "900");
  fitText(g, "SERGEANT JOHN J. CLARK", 768, 300, 130, 1380, "#f0e2bc", SERIF, "900");
  g.fillStyle = "#e8d8b0"; g.fillRect(160, 375, 1216, 6);
  for (let k = 0; k < 9; k++) { g.fillStyle = "rgba(240,226,188,0.55)"; g.fillRect(120, 440 + k * 52, 1180 + (k === 8 ? -600 : r() * 110), 14); }
});
/** the park's entrance sign */
export const parkSignTex = () => ctex("clParkSign", 1536, 384, (g) => {
  g.fillStyle = "#5a3a24"; g.fillRect(0, 0, 1536, 384); g.strokeStyle = "#e8d8b0"; g.lineWidth = 12; g.strokeRect(22, 22, 1492, 340);
  fitText(g, "VALLEY OF FIRE", 768, 150, 150, 1380, "#f0e2bc", SERIF, "900");
  fitText(g, "STATE PARK", 768, 290, 96, 1000, "#f0e2bc", SERIF, "900");
});
/** the bronze plaque on the memorial's column */
export const plaqueTex = () => ctex("clPlaque", 512, 384, (g) => {
  g.fillStyle = "#6a5430"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#c8a860"; g.lineWidth = 14; g.strokeRect(14, 14, 484, 356);
  for (let k = 0; k < 5; k++) { g.fillStyle = "rgba(220,190,120,0.7)"; g.fillRect(70, 80 + k * 52, 372 - (k % 2) * 60, 16); }
});
