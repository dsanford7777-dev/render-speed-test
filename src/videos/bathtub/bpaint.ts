// Bathtub textures: the mahogany, the lead lining, the 1840s wallpaper and brick, and the papers people hold. Papers carry
// no readable words (grey type lines, dark mastheads): every word the viewer reads is a verified label or a caption.
import { ctex } from "../bridge/paint";

const INK = "#120c16";
const lines = (g: CanvasRenderingContext2D, r: () => number, x0: number, y0: number, y1: number, step: number, w: number, col = "#4a4a52", lw = 4) => {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
  for (let y = y0; y < y1; y += step) { const len = w * (0.62 + 0.38 * r()); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y); g.stroke(); } };

/** polished Nicaragua mahogany: a deep red-brown with long soft grain streaks running along u (the tub's length) */
export const mahoganyTex = () => ctex("btMahog", 512, 256, (g, r) => {
  g.fillStyle = "#7a3a22"; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 70; k++) { const y = r() * 256, a = 0.08 + 0.14 * r(); g.strokeStyle = r() < 0.5 ? `rgba(60,20,10,${a})` : `rgba(160,80,44,${a})`; g.lineWidth = 2 + r() * 6;
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + 5 * Math.sin(x * 0.012 + k) + 3 * Math.sin(x * 0.031 + k * 2)); g.stroke(); }
  // a soft sheen band
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,200,160,0)"); gr.addColorStop(0.35, "rgba(255,200,160,0.1)"); gr.addColorStop(0.5, "rgba(255,200,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
});
/** sheet lead: a dull blue-grey with faint soldered seams */
export const leadTex = () => ctex("btLead", 256, 256, (g, r) => {
  g.fillStyle = "#8a9096"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 400; k++) { g.fillStyle = r() < 0.5 ? "rgba(70,76,84,0.12)" : "rgba(190,196,202,0.12)"; g.fillRect(r() * 256, r() * 256, 3 + r() * 10, 2 + r() * 6); }
  g.strokeStyle = "rgba(200,204,208,0.55)"; g.lineWidth = 4; for (const x of [86, 172]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
});
/** 1840s wallpaper: a warm deep red with a small gold diamond figure (soft, no stripes) */
export const wallpaperTex = () => ctex("btPaper", 256, 256, (g) => {
  g.fillStyle = "#8a3a30"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(220,180,110,0.35)";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.beginPath(); g.moveTo(cx, cy - 12); g.lineTo(cx + 8, cy); g.lineTo(cx, cy + 12); g.lineTo(cx - 8, cy); g.closePath(); g.fill(); }
});
/** the White House room: a pale blue-grey paper with a faint cream figure */
export const whPaperTex = () => ctex("btWhPaper", 256, 256, (g) => {
  g.fillStyle = "#b4c2cc"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(250,246,232,0.32)";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.beginPath(); g.ellipse(cx, cy, 7, 12, 0, 0, 7); g.fill(); }
});
/** soft red brick in a running bond: rounded mottled bricks, pale mortar (no hard ruled lines) */
export const brickTex = () => ctex("btBrick", 256, 256, (g, r) => {
  g.fillStyle = "#c8b8a0"; g.fillRect(0, 0, 256, 256);
  const bw = 64, bh = 28;
  for (let row = 0; row < 10; row++) for (let c = -1; c < 5; c++) { const x = c * bw + (row % 2 ? bw / 2 : 0) + 3, y = row * bh + 3, t = r();
    g.fillStyle = t < 0.33 ? "#9a4a36" : t < 0.66 ? "#a8563e" : "#8e4230"; g.beginPath(); g.roundRect(x, y, bw - 6, bh - 6, 5); g.fill(); }
});

/** a newspaper page with the bathtub drawn big in the middle: a dark masthead bar, columns of grey type, the tub picture
 *  framed in a box (the made-up history as it ran) */
const drawTub = (g: CanvasRenderingContext2D, x: number, y: number, w: number) => {
  const h = w * 0.42;
  g.fillStyle = "#6a3a24"; g.strokeStyle = INK; g.lineWidth = Math.max(3, w * 0.025);
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w * 0.92, y + h); g.lineTo(x + w * 0.08, y + h); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#9aa0a6"; g.fillRect(x + w * 0.04, y - w * 0.03, w * 0.92, w * 0.05); g.strokeRect(x + w * 0.04, y - w * 0.03, w * 0.92, w * 0.05);
  for (const fx of [0.14, 0.86]) { g.fillStyle = "#4a2414"; g.fillRect(x + w * fx - w * 0.04, y + h, w * 0.08, w * 0.07); }
  g.strokeStyle = "rgba(240,200,160,0.5)"; g.lineWidth = Math.max(2, w * 0.012); g.beginPath(); g.moveTo(x + w * 0.12, y + h * 0.4); g.lineTo(x + w * 0.88, y + h * 0.4); g.stroke();
};
export const newsTubTex = (key = "btNewsTub", tint = "#efe8d6") => ctex(key, 464, 640, (g, r) => {
  g.fillStyle = tint; g.fillRect(0, 0, 464, 640); g.strokeStyle = "#8a8478"; g.lineWidth = 4; g.strokeRect(2, 2, 460, 636);
  g.fillStyle = "#1e1c20"; g.fillRect(36, 30, 392, 46); g.fillRect(36, 86, 392, 5); g.fillRect(36, 96, 392, 2);
  g.fillStyle = "#2a2a30"; g.fillRect(60, 116, 344, 22);
  g.fillStyle = "#fbf6ea"; g.fillRect(82, 160, 300, 190); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(82, 160, 300, 190);
  drawTub(g, 120, 225, 224);
  for (let c = 0; c < 3; c++) lines(g, r, 40 + c * 134, 380, 616, 14, 118, "#5a5a62", 4);
  lines(g, r, 40, 166, 344, 14, 30, "#5a5a62", 3); lines(g, r, 394, 166, 344, 14, 30, "#5a5a62", 3);
});
/** the confession page (1926): the masthead, a wide headline bar and a long column of type, no picture */
export const confessTex = () => ctex("btConfess", 464, 640, (g, r) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 464, 640); g.strokeStyle = "#8a8478"; g.lineWidth = 4; g.strokeRect(2, 2, 460, 636);
  g.fillStyle = "#1e1c20"; g.fillRect(36, 30, 392, 46); g.fillRect(36, 86, 392, 5);
  g.fillStyle = "#2a2a30"; g.fillRect(48, 112, 368, 34); g.fillRect(90, 156, 284, 16);
  for (let c = 0; c < 3; c++) lines(g, r, 40 + c * 134, 196, 616, 14, 118, "#5a5a62", 4);
});
/** an open medical journal: two cream pages in a dark cover, type on the left, the tub engraving on the right */
export const journalTex = () => ctex("btJournal", 640, 440, (g, r) => {
  g.fillStyle = "#3a2a22"; g.beginPath(); g.roundRect(0, 0, 640, 440, 18); g.fill();
  g.fillStyle = "#f2ead6"; g.fillRect(16, 16, 300, 408); g.fillRect(324, 16, 300, 408);
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(310, 16, 20, 408);
  lines(g, r, 40, 50, 400, 16, 240, "#5a5a62", 4);
  g.fillStyle = "#2a2a30"; g.fillRect(350, 44, 200, 14); drawTub(g, 362, 150, 224); lines(g, r, 350, 300, 400, 16, 240, "#5a5a62", 4);
});
/** a nailed-up notice (1845): a cream sheet, a heavy black top band, a hand of grey lines, a red wax seal */
export const noticeTex = () => ctex("btNotice", 432, 560, (g, r) => {
  g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 432, 560); g.strokeStyle = "#6a5a40"; g.lineWidth = 6; g.strokeRect(3, 3, 426, 554);
  g.fillStyle = "#1e1c20"; g.fillRect(40, 40, 352, 44); g.fillRect(90, 98, 252, 14);
  drawTub(g, 120, 160, 192); g.strokeStyle = "#c02a22"; g.lineWidth = 14; g.beginPath(); g.moveTo(108, 140); g.lineTo(324, 260); g.moveTo(324, 140); g.lineTo(108, 260); g.stroke();
  lines(g, r, 48, 300, 470, 20, 330, "#4a4a52", 5);
  g.fillStyle = "#a82a22"; g.beginPath(); g.arc(344, 510, 26, 0, 7); g.fill();
});
/** a tax bill (1843): a small buff slip, a printed band, a few lines and a scrawled sum mark (no numbers: the pill says $30) */
export const billTex = () => ctex("btBill", 432, 300, (g, r) => {
  g.fillStyle = "#efe4c4"; g.fillRect(0, 0, 432, 300); g.strokeStyle = "#6a5a40"; g.lineWidth = 6; g.strokeRect(3, 3, 426, 294);
  g.fillStyle = "#2a2a30"; g.fillRect(40, 30, 352, 26); lines(g, r, 40, 90, 230, 24, 320, "#4a4a52", 5);
  g.strokeStyle = "#1e3a9a"; g.lineWidth = 6; g.beginPath(); g.moveTo(230, 260); g.bezierCurveTo(260, 230, 290, 285, 330, 250); g.stroke();
});
/** a thick reference book standing open: two pages with type and a small tub engraving */
export const refbookTex = () => ctex("btRefbook", 640, 440, (g, r) => {
  g.fillStyle = "#2a3a5a"; g.beginPath(); g.roundRect(0, 0, 640, 440, 18); g.fill();
  g.fillStyle = "#f4eedc"; g.fillRect(16, 16, 300, 408); g.fillRect(324, 16, 300, 408); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(310, 16, 20, 408);
  g.fillStyle = "#2a2a30"; g.fillRect(40, 40, 120, 18); lines(g, r, 40, 80, 400, 15, 250, "#5a5a62", 4);
  drawTub(g, 380, 70, 190); lines(g, r, 350, 200, 400, 15, 250, "#5a5a62", 4);
});
/** the picture on Truman's easel (1952): a framed drawing of the tub on cream */
export const tubBoardTex = () => ctex("btTubBoard", 1024, 640, (g) => {
  g.fillStyle = "#f2ead4"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 626);
  drawTub(g, 232, 250, 560);
});
/** a 1917 wartime poster: a flag waving over a cream field, a blue border (no words) */
export const posterTex = () => ctex("btPoster", 400, 560, (g) => {
  g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 400, 560); g.strokeStyle = "#26356a"; g.lineWidth = 22; g.strokeRect(11, 11, 378, 538);
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "#f4f2ea" : "#b8283a"; g.beginPath(); for (let x = 60; x <= 340; x += 10) { const y = 140 + k * 34 + 14 * Math.sin(x * 0.025); if (x === 60) g.moveTo(x, y); else g.lineTo(x, y); } for (let x = 340; x >= 60; x -= 10) g.lineTo(x, 140 + (k + 1) * 34 + 14 * Math.sin(x * 0.025)); g.fill(); }
  g.fillStyle = "#26356a"; g.beginPath(); g.moveTo(60, 140 + 14 * Math.sin(1.5)); for (let x = 60; x <= 180; x += 10) g.lineTo(x, 140 + 14 * Math.sin(x * 0.025)); g.lineTo(180, 260); g.lineTo(60, 260); g.fill();
  g.strokeStyle = "#5a3a22"; g.lineWidth = 10; g.beginPath(); g.moveTo(56, 110); g.lineTo(56, 470); g.stroke();
});
/** a framed painted portrait for the White House wall: a dark oval of a seated figure, no face detail */
export const portraitTex = () => ctex("btPortrait", 300, 380, (g) => {
  g.fillStyle = "#2e2a26"; g.fillRect(0, 0, 300, 380); g.fillStyle = "#5a4a3a"; g.beginPath(); g.ellipse(150, 190, 120, 160, 0, 0, 7); g.fill();
  g.fillStyle = "#1e1a18"; g.beginPath(); g.ellipse(150, 290, 80, 70, 0, 0, 7); g.fill(); g.fillStyle = "#c8a080"; g.beginPath(); g.ellipse(150, 170, 34, 42, 0, 0, 7); g.fill();
});
