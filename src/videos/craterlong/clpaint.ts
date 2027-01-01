// Painted textures for the Crater of Diamonds long-form's new things: the city's window walls, the pipe cutaway face, the
// dry cracked soil, the papers (the Justice Department memo, the ARKANSAS folder, a letter, the state's check, Ford's offer,
// a notebook, the town plan), the headstone. Every word painted here is listed in factcheck.md's "On-screen text".
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

const SERIF = "'Times New Roman', Georgia, serif";
const scrib = (g: CanvasRenderingContext2D, r: () => number, x: number, y0: number, y1: number, step: number, w: number, a = 0.6) => {
  for (let y = y0; y < y1; y += step) { g.fillStyle = `rgba(42,31,22,${a})`; g.fillRect(x, y, w * (0.55 + 0.45 * r()), 8); } };

/** a city wall: rows of tall windows with sills and a cornice line, on brick or stone (repeat it over a facade) */
export const facadeTex = (key: string, wall: string, win: string, trim: string) => ctex("clFacade" + key, 512, 512, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + 0.04 * r()})`; g.fillRect(r() * 512, r() * 512, 6 + r() * 20, 3); }
  for (let cx = 0; cx < 4; cx++) for (let cy = 0; cy < 2; cy++) { const x = 34 + cx * 124, y = 40 + cy * 256;
    g.fillStyle = trim; g.fillRect(x - 8, y - 10, 72, 186); g.fillStyle = win; g.fillRect(x, y, 56, 166);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 4, y + 4, 14, 158); g.fillStyle = trim; g.fillRect(x, y + 78, 56, 7); g.fillRect(x + 25, y, 6, 166);
    g.fillRect(x - 14, y + 170, 84, 12); }
  g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, 230, 512, 8); g.fillRect(0, 486, 512, 8);
});

/** the pipe cutaway's face: layered rock beds cut by a carrot-shaped volcanic pipe of dark green-grey kimberlite, diamonds in
 *  it; drawn for a face CUT.w*2 wide and CUT.depth deep (the top edge is the ground) */
export const pipeTex = (pipeR: (y: number) => number, w: number, d: number) => ctex("clPipeFace", 2048, 2048, (g, r) => {
  const W = 2048, H = 2048, sx = W / (2 * w), sy = H / d;
  const beds = ["#b88a5a", "#a87850", "#c49a68", "#8e6a4a", "#b08458", "#9a7452", "#c2a070", "#7e6048", "#a48056", "#8a6c50"];
  let y = 0; for (let i = 0; y < H; i++) { const hh = 90 + 160 * r(); g.fillStyle = beds[i % beds.length]; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= W; x += 64) g.lineTo(x, y + 14 * Math.sin(x * 0.004 + i)); g.lineTo(W, y + hh + 30); g.lineTo(0, y + hh + 30); g.closePath(); g.fill(); y += hh; }
  // the topsoil band
  g.fillStyle = "#5a4430"; g.fillRect(0, 0, W, 34);
  // the pipe: a carrot narrowing downward
  g.fillStyle = "#4e5a52"; g.beginPath(); g.moveTo(W / 2 - pipeR(0) * sx, 30);
  for (let yy = 0; yy <= d; yy += 3) g.lineTo(W / 2 - pipeR(-yy) * sx + 6 * Math.sin(yy * 0.3), yy * sy);
  for (let yy = d; yy >= 0; yy -= 3) g.lineTo(W / 2 + pipeR(-yy) * sx + 6 * Math.sin(yy * 0.27 + 1), yy * sy);
  g.closePath(); g.fill();
  // its speckle (bits of rock carried up in it)
  for (let i = 0; i < 2600; i++) { const yy = r() * d, rr = pipeR(-yy) * (r() * 2 - 1) * 0.94; g.fillStyle = ["#6a766c", "#3a443e", "#7a7a62", "#5e6a5a"][i % 4]; g.fillRect(W / 2 + rr * sx, yy * sy, 4 + r() * 8, 4 + r() * 6); }
  g.strokeStyle = "#2a322c"; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2 - pipeR(0) * sx, 30); for (let yy = 0; yy <= d; yy += 3) g.lineTo(W / 2 - pipeR(-yy) * sx + 6 * Math.sin(yy * 0.3), yy * sy); g.stroke();
  g.beginPath(); g.moveTo(W / 2 + pipeR(0) * sx, 30); for (let yy = 0; yy <= d; yy += 3) g.lineTo(W / 2 + pipeR(-yy) * sx + 6 * Math.sin(yy * 0.27 + 1), yy * sy); g.stroke();
});

/** dry, cracked soil (the Depression on the field): a pale crust split into plates, soft edge */
export const crackTex = () => ctex("clCrack", 1024, 1024, (g, r) => {
  const gr = g.createRadialGradient(512, 512, 80, 512, 512, 510); gr.addColorStop(0, "rgba(196,170,128,1)"); gr.addColorStop(0.75, "rgba(190,164,122,0.95)"); gr.addColorStop(1, "rgba(190,164,122,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(70,50,32,0.85)"; g.lineWidth = 5;
  for (let i = 0; i < 160; i++) { let x = r() * 1024, y = r() * 1024; if (Math.hypot(x - 512, y - 512) > 440) continue; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
});

/** a Justice Department memo: the department's name across the top, MEMORANDUM, typed lines (nothing else legible) */
export const memoTex = () => ctex("clMemo", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4efe2");
  fitText(g, "DEPARTMENT OF JUSTICE", 320, 70, 46, 560, "#2a1f16", SERIF, "900");
  fitText(g, "MEMORANDUM", 320, 136, 54, 460, "#2a1f16", SERIF, "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 176, 540, 4);
  scrib(g, r, 64, 220, 760, 36, 470);
});
/** a file folder with ARKANSAS on its tab label */
export const folderTex = () => ctex("clFolder", 640, 820, (g, r) => {
  g.fillStyle = "#d8b878"; g.fillRect(0, 60, 640, 760); g.fillRect(40, 0, 300, 80);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,90,40,${0.05 * r()})`; g.fillRect(r() * 640, r() * 820, 14, 3); }
  g.fillStyle = "#f4efe2"; g.fillRect(140, 300, 360, 120); g.strokeStyle = "#2a1f16"; g.lineWidth = 5; g.strokeRect(140, 300, 360, 120);
  fitText(g, "ARKANSAS", 320, 362, 70, 320, "#2a1f16", SERIF, "900");
});
/** a handwritten letter (no legible words) */
export const letterTex = () => ctex("clLetter", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f2ead6");
  g.strokeStyle = "rgba(30,40,90,0.75)"; g.lineWidth = 5;
  for (let y = 110; y < 720; y += 44) { g.beginPath(); let x = 60; g.moveTo(x, y); while (x < 560 - r() * 60) { x += 18 + r() * 14; g.lineTo(x, y + (r() - 0.5) * 14); } g.stroke(); }
});
/** the state's check for the land, 1972: STATE OF ARKANSAS, $750,000 */
export const checkTex = () => ctex("clCheck", 900, 400, (g, r) => {
  g.fillStyle = "#dfe8d8"; g.fillRect(0, 0, 900, 400); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,120,90,${0.06 * r()})`; g.fillRect(r() * 900, r() * 400, 20, 2); }
  g.strokeStyle = "#3e5a44"; g.lineWidth = 10; g.strokeRect(14, 14, 872, 372);
  fitText(g, "STATE OF ARKANSAS", 330, 76, 50, 560, "#24362a", SERIF, "900");
  g.fillStyle = "#ffffff"; g.fillRect(560, 140, 300, 100); g.strokeStyle = "#24362a"; g.lineWidth = 5; g.strokeRect(560, 140, 300, 100);
  fitText(g, "$750,000", 710, 192, 70, 280, "#1a2a20", SERIF, "900");
  g.fillStyle = "rgba(36,54,42,0.6)"; g.fillRect(60, 280, 420, 6); g.fillRect(560, 330, 280, 5);
});
/** Ford's written offer: typed lines, a signature (no legible words) */
export const offerTex = () => ctex("clOffer", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f6f1e4"); g.fillStyle = "#2a1f16"; g.fillRect(60, 90, 520, 10);
  scrib(g, r, 64, 150, 600, 40, 480); g.strokeStyle = "#1f2a5a"; g.lineWidth = 7; g.beginPath(); g.moveTo(340, 700); g.bezierCurveTo(400, 640, 440, 740, 520, 670); g.stroke();
});
/** a researcher's notebook page: ruled, handwritten lines */
export const notebookTex = () => ctex("clNote", 640, 820, (g, r) => {
  g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 640, 820); g.strokeStyle = "rgba(60,90,150,0.4)"; g.lineWidth = 2; for (let y = 90; y < 800; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
  g.strokeStyle = "rgba(160,40,40,0.5)"; g.beginPath(); g.moveTo(80, 0); g.lineTo(80, 820); g.stroke();
  g.strokeStyle = "rgba(30,30,60,0.8)"; g.lineWidth = 4; for (let y = 125; y < 760; y += 40) { g.beginPath(); let x = 96; g.moveTo(x, y); while (x < 590 - r() * 120) { x += 14 + r() * 12; g.lineTo(x, y + (r() - 0.5) * 10); } g.stroke(); }
});
/** the new town's plan: a grid of street blocks cut into numbered-looking lots (no legible words), the first lot marked red */
export const planTex = () => ctex("clPlan", 1000, 720, (g, r) => {
  oldPaper(g, r, 1000, 720, "#efe6cc"); g.strokeStyle = "#2a3a5a"; g.lineWidth = 5;
  for (let bx = 0; bx < 4; bx++) for (let by = 0; by < 3; by++) { const x = 70 + bx * 220, y = 70 + by * 200; g.strokeRect(x, y, 180, 160); for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + k * 45, y); g.lineTo(x + k * 45, y + 160); g.stroke(); } g.beginPath(); g.moveTo(x, y + 80); g.lineTo(x + 180, y + 80); g.stroke(); }
  g.fillStyle = "rgba(190,40,40,0.7)"; g.fillRect(72, 72, 41, 76);
});
/** Huddleston's headstone face: HUDDLESTON and 1941 cut into grey granite */
export const stoneTex = () => ctex("clStone", 512, 600, (g, r) => {
  g.fillStyle = "#8e8c88"; g.fillRect(0, 0, 512, 600); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.05)`; g.fillRect(r() * 512, r() * 600, 3, 3); }
  fitText(g, "HUDDLESTON", 256, 250, 76, 440, "#3a3836", SERIF, "900"); fitText(g, "1941", 256, 360, 80, 300, "#3a3836", SERIF, "900");
});
/** rain streaks: thin pale slanted lines on clear */
export const rainTex = () => ctex("clRain", 512, 1024, (g, r) => {
  g.clearRect(0, 0, 512, 1024); g.strokeStyle = "rgba(230,236,245,0.55)"; g.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 1024, l = 40 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.12, y + l); g.stroke(); }
});
