// Painted textures for the barcode world. No lettering anywhere (every on-screen word is a verified label or a caption).
import { ctex } from "../bridge/paint";

/** concentric black rings on white; `smear` drags the ink sideways in blots */
const rings = (g: CanvasRenderingContext2D, cx: number, cy: number, R: number) => { for (const [k, w] of [[1, 0.13], [0.72, 0.07], [0.5, 0.15], [0.22, 0.09]] as [number, number][]) { g.lineWidth = R * w; g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.stroke(); } };
/** the patent sheet: a ruled heading, the bull's-eye figure, small figure lines */
export const patentTex = () => ctex("bcPatent", 420, 540, (g) => {
  g.fillStyle = "#f4ecd4"; g.fillRect(0, 0, 420, 540); g.fillStyle = "#2a2430"; g.fillRect(60, 40, 300, 14); g.fillRect(110, 68, 200, 8);
  g.strokeStyle = "#120c16"; rings(g, 210, 270, 150);
  g.fillStyle = "rgba(42,36,48,0.6)"; for (let y = 450; y < 510; y += 20) g.fillRect(50, y, 320, 5);
  g.lineWidth = 10; g.strokeRect(5, 5, 410, 530);
});
/** a bank cheque: lines of writing, a flourish, a seal */
export const chequeTex = () => ctex("bcCheque", 640, 300, (g, r) => {
  g.fillStyle = "#cfe8d4"; g.fillRect(0, 0, 640, 300); g.strokeStyle = "#2a6a4a"; g.lineWidth = 16; g.strokeRect(14, 14, 612, 272);
  g.fillStyle = "#1e2a2a"; for (const [x, y, w] of [[50, 60, 220], [460, 60, 120], [50, 130, 520], [50, 180, 420]]) g.fillRect(x, y, w, 9);
  g.strokeStyle = "#1e2a4a"; g.lineWidth = 7; g.beginPath(); g.moveTo(330, 240); for (let x = 340; x < 570; x += 22) g.quadraticCurveTo(x - 10, 210 + r() * 40, x, 240); g.stroke();
  g.fillStyle = "#a82a22"; g.beginPath(); g.arc(100, 235, 34, 0, 7); g.fill();
});
/** a printed bull's-eye on a paper label: clean, then the ink dragged and blotted (smear 0..3) */
export const smearTex = (smear: number) => ctex("bcSmear" + smear, 512, 512, (g, r) => {
  g.fillStyle = "#f8f4e8"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#141018";
  rings(g, 256, 256, 210);
  for (let k = 1; k <= smear * 5; k++) { g.globalAlpha = 0.2; rings(g, 256 + k * 7, 256 + k * 1.5, 210); }
  g.globalAlpha = 1; g.fillStyle = "#141018";
  for (let k = 0; k < smear * 22; k++) { const x = 190 + r() * 290, y = 70 + r() * 370; g.beginPath(); g.ellipse(x, y, 14 + r() * 60, 6 + r() * 20, (r() - 0.5) * 0.3, 0, 7); g.fill(); }
});
/** straight bars for the drafting board (n drawn so far) */
export const BARS: [number, number][] = [[0, 26], [44, 10], [70, 34], [126, 12], [160, 12], [192, 28], [242, 10], [268, 40], [330, 14], [362, 26]];
export const barsTex = (n: number) => ctex("bcBars" + n, 512, 400, (g) => {
  g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 512, 400); g.fillStyle = "#141018";
  for (const [x, w] of BARS.slice(0, n)) g.fillRect(66 + x, 50, w, 300);
  g.strokeStyle = "#8a8478"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 392);
});
/** the gum pack's face: green wrapper stripes and a white patch with the code (straight bars, no brand, no figures) */
export const gumTex = () => ctex("bcGum", 768, 300, (g) => {
  g.fillStyle = "#f0c83c"; g.fillRect(0, 0, 768, 300); g.fillStyle = "#2e8a50"; g.fillRect(0, 0, 768, 46); g.fillRect(0, 254, 768, 46);
  g.fillStyle = "#e0503c"; g.beginPath(); g.ellipse(170, 150, 110, 70, 0, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(170, 150, 60, 34, 0, 0, 7); g.fill();
  g.fillStyle = "#ffffff"; g.fillRect(340, 66, 380, 170); g.fillStyle = "#141018";
  for (const [x, w] of BARS) g.fillRect(350 + x * 0.95, 80, w * 0.9, 142);
});
/** the chewing-gum pack's face: yellow wrapper, a red band at the torn end, a white patch with the code (no brand, no lettering) */
export const packTex = () => ctex("bcPack", 768, 292, (g) => {
  g.fillStyle = "#f4c62c"; g.fillRect(0, 0, 768, 292); g.fillStyle = "#e0432e"; g.beginPath(); g.moveTo(34, 0); g.lineTo(150, 0); g.lineTo(100, 292); g.lineTo(0, 292); g.lineTo(0, 0); g.fill();
  g.fillStyle = "#ffffff"; g.fillRect(186, 40, 412, 212); g.fillStyle = "#141018";
  for (const [x, w] of BARS) g.fillRect(198 + x, 60, w * 0.92, 172);
});
