// Bathtub paper and picture textures. No words that repeat a caption except where the caption group is muted (the receipt's
// "simulated"); every other mark is unreadable at phone size on purpose (form lines, typed lines, a signature).
import { ctex } from "../bridge/paint";

const INK = "#120c16";
const lines = (g: CanvasRenderingContext2D, r: () => number, x0: number, y0: number, y1: number, step: number, w: number, col = "#3a3a44", lw = 5) => {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
  for (let y = y0; y < y1; y += step) { const len = w * (0.6 + 0.4 * r()); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y); g.stroke(); } };

/** the pilot's custody receipt (Feb 1958): a buff printed form, a heavy title band, boxed rows, and in one box the word
 *  "simulated" written by hand in blue ink, big enough to read (its caption group is muted while it is on screen) */
export const receiptTex = (circled = false) => ctex(circled ? "tyReceiptC" : "tyReceipt", 432, 558, (g, r) => {
  g.fillStyle = "#efe6c8"; g.fillRect(0, 0, 432, 558); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.fillStyle = "#2a2a30"; g.fillRect(40, 34, 352, 26); g.fillRect(90, 70, 252, 12);
  g.strokeStyle = "#4a4a52"; g.lineWidth = 3;
  for (let k = 0; k < 7; k++) { const y = 110 + k * 46; g.strokeRect(36, y, 360, 40); g.beginPath(); g.moveTo(110, y); g.lineTo(110, y + 40); g.stroke(); }
  for (let k = 0; k < 7; k++) if (k !== 3) lines(g, r, 122, 132 + k * 46, 133 + k * 46, 10, 200, "#5a5a64", 4);
  // row C: the hand-written word
  g.fillStyle = "#1e3a9a"; g.font = "italic 900 58px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("simulated", 255, 110 + 3 * 46 + 20, 270);
  g.fillStyle = "#2a2a30"; g.font = "900 30px sans-serif"; g.fillText("C", 72, 110 + 3 * 46 + 21);
  if (circled) { g.strokeStyle = "#d02a2a"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.ellipse(255, 110 + 3 * 46 + 21, 148, 33, -0.04, 0.35, Math.PI * 2 + 0.2); g.stroke(); }
  // the signature
  g.strokeStyle = "#1e3a9a"; g.lineWidth = 5; g.beginPath(); g.moveTo(200, 488); g.bezierCurveTo(230, 450, 260, 520, 290, 476); g.bezierCurveTo(310, 456, 340, 500, 380, 480); g.stroke();
  g.strokeStyle = "#4a4a52"; g.lineWidth = 3; g.beginPath(); g.moveTo(190, 505); g.lineTo(396, 505); g.stroke();
});

/** the 1966 letter to Congress: a white page, a dark letterhead block with a round seal, typed lines, a signature */
export const letter66Tex = () => ctex("tyLetter66", 432, 558, (g, r) => {
  g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 432, 558); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.fillStyle = "#1e2a4a"; g.beginPath(); g.arc(216, 64, 30, 0, 7); g.fill(); g.fillStyle = "#c8a040"; g.beginPath(); g.arc(216, 64, 18, 0, 7); g.fill();
  g.fillStyle = "#1e2a4a"; g.fillRect(120, 104, 192, 10);
  lines(g, r, 48, 150, 420, 22, 320, "#2a2a34", 5);
  g.strokeStyle = "#1a1a3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(240, 490); g.bezierCurveTo(268, 450, 300, 520, 330, 474); g.bezierCurveTo(350, 456, 372, 500, 392, 484); g.stroke();
});

/** the 1958 report that ends the search: a white page, typed lines, a big red rubber-stamp box across it (no words in it) */
export const lostTex = () => ctex("tyLost", 432, 558, (g, r) => {
  g.fillStyle = "#f4f0e4"; g.fillRect(0, 0, 432, 558); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.fillStyle = "#2a2a30"; g.fillRect(60, 46, 230, 14);
  lines(g, r, 52, 100, 470, 24, 320, "#2a2a34", 5);
  g.save(); g.translate(216, 300); g.rotate(-0.18); g.strokeStyle = "#c8282a"; g.lineWidth = 14; g.strokeRect(-150, -56, 300, 112);
  g.fillStyle = "rgba(200,40,42,0.85)"; for (let k = 0; k < 3; k++) g.fillRect(-120, -30 + k * 26, 240 - k * 40, 14); g.restore();
});

/** the radiation detector's dial: a pale face, a scale arc, the needle far over in the red */
export const dialTex = () => ctex("tyDial", 256, 256, (g) => {
  g.fillStyle = "#f2efe4"; g.fillRect(0, 0, 256, 256); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 246, 246);
  g.lineWidth = 8; g.strokeStyle = "#3a3a3e"; g.beginPath(); g.arc(128, 190, 100, Math.PI * 1.15, Math.PI * 1.65); g.stroke();
  g.strokeStyle = "#d02a2a"; g.beginPath(); g.arc(128, 190, 100, Math.PI * 1.65, Math.PI * 1.85); g.stroke();
  for (let k = 0; k <= 8; k++) { const a = Math.PI * (1.15 + 0.7 * k / 8); g.lineWidth = 5; g.strokeStyle = k > 5 ? "#d02a2a" : "#3a3a3e"; g.beginPath(); g.moveTo(128 + Math.cos(a) * 86, 190 + Math.sin(a) * 86); g.lineTo(128 + Math.cos(a) * 108, 190 + Math.sin(a) * 108); g.stroke(); }
  const a = Math.PI * 1.78; g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 190); g.lineTo(128 + Math.cos(a) * 104, 190 + Math.sin(a) * 104); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(128, 190, 14, 0, 7); g.fill();
});

/** the Air Force's board: the bomb drawn side-on, its middle cut open, and the empty place where a capsule would go shown as a
 *  dashed circle crossed out in red (no words) */
export const boardTex = () => ctex("tyBoard5", 1024, 640, (g) => {
  g.fillStyle = "#f4f2ea"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#3a2a1e"; g.lineWidth = 22; g.strokeRect(11, 11, 1002, 618);
  g.save(); g.translate(-40, 0);   // the drawing sits toward the left of the board, within a presenter's arm reach
  // the bomb outline
  g.fillStyle = "#9a9e86"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(150, 250); g.lineTo(700, 250); g.quadraticCurveTo(900, 250, 900, 320); g.quadraticCurveTo(900, 390, 700, 390); g.lineTo(150, 390); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(150, 260); g.lineTo(70, 200); g.lineTo(70, 440); g.lineTo(150, 380); g.closePath(); g.fill(); g.stroke();
  // the cut-open middle and the empty dashed circle
  g.fillStyle = "#e8e6dc"; g.fillRect(165, 262, 220, 116); g.strokeRect(165, 262, 220, 116);
  g.setLineDash([22, 16]); g.lineWidth = 10; g.beginPath(); g.arc(285, 320, 44, 0, 7); g.stroke(); g.setLineDash([]);
  g.strokeStyle = "#d02a2a"; g.lineWidth = 18; g.lineCap = "round"; g.beginPath(); g.moveTo(225, 260); g.lineTo(345, 380); g.moveTo(345, 260); g.lineTo(225, 380); g.stroke();
  g.restore();
  // an arrow coming down from above onto the empty place
  g.strokeStyle = "#2a3a6a"; g.lineWidth = 12; g.beginPath(); g.moveTo(245, 70); g.lineTo(245, 200); g.stroke(); g.fillStyle = "#2a3a6a"; g.beginPath(); g.moveTo(215, 186); g.lineTo(245, 236); g.lineTo(275, 186); g.fill();
});

/** a framed painting of a B-47 in flight over clouds (the Air Force office's wall) */
export const b47PicTex = () => ctex("tyB47Pic", 512, 360, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#6a92c0"); gr.addColorStop(1, "#c8dcec"); g.fillStyle = gr; g.fillRect(0, 0, 512, 360);
  g.fillStyle = "#f4f6f8"; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(40 + k * 60, 300 + (k % 3) * 10, 70, 26, 0, 0, 7); g.fill(); }
  g.fillStyle = "#9aa0a8"; g.strokeStyle = "#2a2e36"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(100, 170); g.lineTo(420, 160); g.quadraticCurveTo(450, 165, 420, 176); g.lineTo(100, 184); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(270, 170); g.lineTo(170, 240); g.lineTo(200, 240); g.lineTo(320, 176); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(270, 166); g.lineTo(200, 110); g.lineTo(228, 110); g.lineTo(320, 164); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(120, 172); g.lineTo(95, 120); g.lineTo(112, 120); g.lineTo(150, 171); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a7088"; g.beginPath(); g.ellipse(380, 160, 26, 7, -0.03, Math.PI, 0); g.fill();
});

/** an instrument panel: dark grey, two rows of round dials with white faces and needles, a few switches */
export const panelTex = () => ctex("tyPanel", 768, 384, (g, r) => {
  g.fillStyle = "#2e3236"; g.fillRect(0, 0, 768, 384);
  for (let row = 0; row < 2; row++) for (let k = 0; k < 5; k++) { const x = 90 + k * 148, y = 100 + row * 170, R = 58;
    g.fillStyle = "#16181a"; g.beginPath(); g.arc(x, y, R + 8, 0, 7); g.fill(); g.fillStyle = "#e8e6de"; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.strokeStyle = "#3a3a3e"; g.lineWidth = 4; for (let t = 0; t < 12; t++) { const a = (t / 12) * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78); g.lineTo(x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95); g.stroke(); }
    const a = r() * Math.PI * 2; g.strokeStyle = "#d02a2a"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.75); g.stroke(); }
});

/** a beach sign is not used; the sample jar's label is a plain white band */
export const jarTex = () => ctex("tyJar", 128, 128, (g) => { g.fillStyle = "#c8b48a"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#a8925e"; for (let k = 0; k < 120; k++) g.fillRect((k * 37) % 128, (k * 53) % 128, 4, 3); g.fillStyle = "#f4f2ea"; g.fillRect(0, 44, 128, 30); });

/** Wassaw Island across the sound and the far shore, painted for the cut-away's backdrop: a pale sky, a low tree line */
export const farShoreTex = () => ctex("tyFarShore", 1024, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#9cc0dc"); gr.addColorStop(1, "#d8e6ee"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#e2d4b0"; g.fillRect(0, 214, 1024, 42);
  g.fillStyle = "#4a6a46"; g.beginPath(); g.moveTo(0, 220); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 196 - 22 * r() - 12 * Math.sin(x * 0.01)); g.lineTo(1024, 220); g.closePath(); g.fill();
});

/** a brass wall plaque with one word in dark capitals (a room sign: PENTAGON; its caption group is muted while it is on screen) */
export const plaqueTex = (word: string) => ctex("tyPlaque" + word, 512, 128, (g) => {
  g.fillStyle = "#3a2a14"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#c9a24e"; g.fillRect(8, 8, 496, 112); g.strokeStyle = "#7a5a1c"; g.lineWidth = 4; g.strokeRect(16, 16, 480, 96);
  g.fillStyle = "#2a1c08"; g.font = "900 78px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 256, 68, 450); });

/** the B-47's fuselage side seen from outside (cockpit set, near wall): a pale metal skin with thin panel lines and a star-and-bar roundel
 *  (blue disc, white star, white bars with a red edge); 3.4 m long x 2.45 m high, no lettering */
export const fuselageTex = () => ctex("tyFuselage", 1024, 740, (g) => {
  const W = 1024, H = 740; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#c4cad2"); gr.addColorStop(1, "#9aa2ac"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(60,66,76,0.55)"; g.lineWidth = 3; for (const y of [210, 520]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.lineWidth = 2.5; for (const x of [150, 420, 700, 930]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  // the roundel, middle-lower on the skin
  const cx = 540, cy = 270, R = 100;
  g.fillStyle = "#f4f2ea"; g.fillRect(cx - R * 2.05, cy - R * 0.36, R * 1.1, R * 0.72); g.fillRect(cx + R * 0.95, cy - R * 0.36, R * 1.1, R * 0.72);
  g.fillStyle = "#c8282a"; g.fillRect(cx - R * 2.05, cy - R * 0.36, R * 1.1, R * 0.1); g.fillRect(cx - R * 2.05, cy + R * 0.26, R * 1.1, R * 0.1); g.fillRect(cx + R * 0.95, cy - R * 0.36, R * 1.1, R * 0.1); g.fillRect(cx + R * 0.95, cy + R * 0.26, R * 1.1, R * 0.1);
  g.fillStyle = "#26356a"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = "#f4f2ea"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? R * 0.36 : R * 0.82; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill();
  g.strokeStyle = "#1a2040"; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
});
