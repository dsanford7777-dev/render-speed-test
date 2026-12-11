// Painted textures for the Crater of Diamonds world: the skies (day, night), the signs, the ledger, the investigator's
// report, the wall board, the flame and smoke cards, the sparkle on a diamond.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

/** the sky all round (day): gradient, soft flat-bottomed clouds, a far band of low wooded hills (the Ouachita foothills),
 *  kept low and smooth so nothing on the skyline sits behind a head. Drawn wrapped at its left/right edges (mirrored repeat) */
export const daySkyTex = () => ctex("crSkyDay", 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 860;
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, "#3d7ac2"); gr.addColorStop(0.62, "#8fbde6"); gr.addColorStop(1, "#dfeaee"); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  for (let i = 0; i < 12; i++) { const x = 120 + r() * (W - 240), y = 280 + r() * 330, w = 150 + r() * 240;
    for (let q = 0; q < 7; q++) { g.fillStyle = q % 2 ? "rgba(255,255,255,0.72)" : "rgba(228,236,246,0.58)";
      g.beginPath(); g.ellipse(x + (q - 3) * w * 0.14, y - Math.sin((q / 6) * Math.PI) * w * 0.09, w * 0.17, w * 0.07, 0, 0, 6.3); g.fill(); } }
  g.fillStyle = "#8ea39a"; g.beginPath(); g.moveTo(0, HZ + 4);
  for (let x = 0; x <= W; x += 8) g.lineTo(x, HZ - 26 - 16 * Math.sin((x / W) * Math.PI * 4) - 7 * Math.sin((x / W) * Math.PI * 10 + 1));
  g.lineTo(W, HZ + 4); g.closePath(); g.fill();
  g.fillStyle = "#5f7a4a"; g.fillRect(0, HZ, W, H - HZ);
});
/** the night sky (January 1919): deep blue, never near-black, a few stars, low dark hills; a faint orange glow near the
 *  horizon is left to the fire's own light */
export const nightSkyTex = () => ctex("crSkyNight", 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 860;
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, "#2c3c70"); gr.addColorStop(0.7, "#4a5e96"); gr.addColorStop(1, "#6a76a4"); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  for (let i = 0; i < 240; i++) { const x = r() * W, y = r() * HZ * 0.75, s = 0.8 + r() * 1.8; g.fillStyle = `rgba(255,250,235,${0.35 + 0.5 * r()})`; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); }
  g.fillStyle = "#3e4a74"; g.beginPath(); g.moveTo(0, HZ + 4);
  for (let x = 0; x <= W; x += 8) g.lineTo(x, HZ - 24 - 15 * Math.sin((x / W) * Math.PI * 4) - 6 * Math.sin((x / W) * Math.PI * 10 + 1));
  g.lineTo(W, HZ + 4); g.closePath(); g.fill();
  g.fillStyle = "#363f62"; g.fillRect(0, HZ, W, H - HZ);
});

/** a painted sign board: dark letters on a cream board with a dark border; `sub` a smaller second line */
export const signTex = (text: string, sub = "", bg = "#efe2c2", fg = "#2a1f16", w = 1536, h = 384) => ctex("crSign_" + text + sub + bg + w, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(18, 18, w - 36, h - 36);
  if (sub) { fitText(g, text, w / 2, h * 0.4, h * 0.34, w - 160, fg, "Georgia, 'DejaVu Serif', serif", "700"); fitText(g, sub, w / 2, h * 0.74, h * 0.2, w - 200, fg, "Georgia, 'DejaVu Serif', serif", "700"); }
  else fitText(g, text, w / 2, h / 2 + 4, h * 0.5, w - 140, fg, "Georgia, 'DejaVu Serif', serif", "700");
});

/** the company's ledger page (held up): a heading, ruled rows of figures, the totals in red, a red LOSS ringed */
export const ledgerTex = () => ctex("crLedger", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f2ead6");
  fitText(g, "LEDGER", 320, 70, 64, 520, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  g.fillStyle = "#2a1f16"; g.fillRect(40, 112, 560, 5);
  g.strokeStyle = "rgba(60,90,140,0.45)"; g.lineWidth = 2; for (let y = 160; y < 640; y += 40) { g.beginPath(); g.moveTo(40, y); g.lineTo(600, y); g.stroke(); }
  g.strokeStyle = "rgba(160,40,40,0.5)"; g.beginPath(); g.moveTo(420, 120); g.lineTo(420, 660); g.stroke();
  for (let y = 150; y < 630; y += 40) { g.fillStyle = "rgba(42,31,22,0.7)"; g.fillRect(56, y - 12, 220 + r() * 120, 7); g.fillStyle = "rgba(170,40,36,0.85)"; g.fillRect(440, y - 12, 90 + r() * 60, 8); }
  fitText(g, "LOSS", 320, 730, 120, 420, "#b8282a", "Georgia, 'DejaVu Serif', serif", "900");
  g.strokeStyle = "#b8282a"; g.lineWidth = 9; g.beginPath(); g.ellipse(320, 730, 200, 72, -0.04, 0, 6.3); g.stroke();
});

/** the bank's overdue notice (held up by the banker): BANK heading, a few typed lines, PAST DUE stamped in red */
export const billTex = () => ctex("crBill", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4efe2");
  fitText(g, "BANK NOTICE", 320, 80, 64, 540, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  g.fillStyle = "#2a1f16"; g.fillRect(40, 124, 560, 5);
  for (let y = 190; y < 470; y += 46) { g.fillStyle = "rgba(42,31,22,0.7)"; g.fillRect(60, y, 300 + r() * 200, 8); }
  g.save(); g.translate(320, 640); g.rotate(-0.12);
  g.strokeStyle = "#b8282a"; g.lineWidth = 12; g.strokeRect(-250, -90, 500, 180);
  fitText(g, "PAST DUE", 0, 0, 120, 440, "#b8282a", "Georgia, 'DejaVu Serif', serif", "900"); g.restore();
});

/** the investigator's report (held up): a federal heading, typed lines, DIAMOND SYNDICATE, a red rubber stamp */
export const reportTex = () => ctex("crReport", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4efe2");
  fitText(g, "DEPARTMENT OF JUSTICE", 320, 70, 46, 560, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  fitText(g, "REPORT", 320, 132, 56, 400, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 170, 540, 4);
  for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(42,31,22,0.6)"; g.fillRect(60, 210 + k * 34, 380 + r() * 140, 8); }
  fitText(g, "DIAMOND SYNDICATE", 320, 380, 58, 540, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(42,31,22,0.6)"; g.fillRect(60, 440 + k * 34, 360 + r() * 160, 8); }
  g.save(); g.translate(330, 720); g.rotate(-0.12); g.strokeStyle = "#c0302a"; g.lineWidth = 10; g.strokeRect(-190, -52, 380, 104);
  fitText(g, "CONFIDENTIAL", 0, 2, 58, 340, "#c0302a", "Georgia, 'DejaVu Serif', serif", "900"); g.restore();
});

/** the wall board: a map of the Atlantic with London and Arkansas, a red arrow between them, a photo-card of the London
 *  syndicate's office ("DIAMOND SYNDICATE, LONDON") and the mine's card, a question mark */
export const boardTex = () => ctex("crBoard", 1300, 880, (g, r) => {
  // cork
  g.fillStyle = "#b48a5a"; g.fillRect(0, 0, 1300, 880);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,60,30,0.16)" : "rgba(230,200,150,0.14)"; g.beginPath(); g.arc(r() * 1300, r() * 880, 2 + r() * 5, 0, 6.3); g.fill(); }
  // two cards: the syndicate (left) and the mine (right), pinned; a thick red arrow from left to right with "?" over it
  const card = (x: number, y: number, w: number, h: number, t1: string, t2: string, col: string) => {
    g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + 10, y + 12, w, h); g.fillStyle = "#f6f0e0"; g.fillRect(x, y, w, h); g.strokeStyle = "#2a1f16"; g.lineWidth = 6; g.strokeRect(x, y, w, h);
    fitText(g, t1, x + w / 2, y + h * 0.36, 92, w - 50, col, "'Times New Roman', Georgia, serif", "900");
    fitText(g, t2, x + w / 2, y + h * 0.72, 62, w - 50, "#2a1f16", "'Times New Roman', Georgia, serif", "700");
    g.fillStyle = "#c0302a"; g.beginPath(); g.arc(x + w / 2, y + 26, 14, 0, 6.3); g.fill(); };
  card(70, 170, 500, 300, "DIAMOND", "SYNDICATE, LONDON", "#2a1f16");
  card(760, 170, 470, 300, "ARKANSAS", "DIAMOND MINE", "#2a1f16");
  g.strokeStyle = "#c0302a"; g.fillStyle = "#c0302a"; g.lineWidth = 26; g.lineCap = "round";
  g.beginPath(); g.moveTo(330, 560); g.quadraticCurveTo(660, 760, 960, 520); g.stroke();
  g.beginPath(); g.moveTo(1010, 480); g.lineTo(915, 500); g.lineTo(985, 575); g.closePath(); g.fill();
  fitText(g, "?", 650, 590, 190, 200, "#c0302a", "Georgia, 'DejaVu Serif', serif", "900");
});

/** a flame (transparent card, bottom = base): several ragged tongues, a white-yellow core to orange to a red tip; the base
 *  fades out softly (Crater review 1: the straight bottom edge of each card showed as a dash where a roof cut it) */
export const flameTex = () => ctex("crFlame2", 256, 512, (g) => {
  g.clearRect(0, 0, 256, 512);
  const tongue = (cx: number, w: number, top: number, col: string, a: number, lean = 0) => { g.fillStyle = col; g.globalAlpha = a; g.beginPath(); g.moveTo(cx - w, 470);
    g.bezierCurveTo(cx - w * 1.15, 360, cx - w * 0.3 + lean * 0.5, 280, cx + lean, top); g.bezierCurveTo(cx + w * 0.35 + lean * 0.5, 280, cx + w * 1.2, 340, cx + w, 470);
    g.bezierCurveTo(cx + w * 0.6, 512, cx - w * 0.6, 512, cx - w, 470); g.closePath(); g.fill(); };
  tongue(128, 112, 40, "#d8381a", 0.9); tongue(76, 50, 150, "#e2401c", 0.9, -18); tongue(186, 46, 170, "#e2401c", 0.9, 16);
  tongue(122, 90, 110, "#f47a1e", 0.97, -6); tongue(80, 34, 230, "#f68a22", 0.95, -10); tongue(178, 32, 240, "#f68a22", 0.95, 10);
  tongue(132, 62, 200, "#ffb432", 1, 4); tongue(126, 36, 300, "#fff0a0", 1);
  g.globalAlpha = 1;
  // soft base: fade the bottom fifth to nothing
  g.globalCompositeOperation = "destination-out"; const gr = g.createLinearGradient(0, 512, 0, 400); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 400, 256, 112);
  g.globalCompositeOperation = "source-over";
});
/** a fire's glow (additive): a soft warm disc that lights the air and the wall round the flames */
export const glowTex = () => ctex("crGlow", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,150,60,0.55)"); gr.addColorStop(0.45, "rgba(255,110,40,0.22)"); gr.addColorStop(1, "rgba(255,90,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** a window: four panes of glass (pale sky at the top, darker below, a soft diagonal glare), white sash bars and frame,
 *  so it never reads as a flat black hole (Crater review 1). Multiplied by the material colour (orange at night in the fire) */
export const windowTex = () => ctex("crWindow", 256, 288, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#9fb8c8"); gr.addColorStop(0.55, "#5f7686"); gr.addColorStop(1, "#46596a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 288);
  // the room behind: a dim band low in the glass
  g.fillStyle = "rgba(60,48,40,0.35)"; g.fillRect(0, 190, 256, 98);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(30, 288); g.lineTo(110, 0); g.lineTo(150, 0); g.lineTo(70, 288); g.closePath(); g.fill();
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 270, 256, 18); g.fillRect(0, 0, 18, 288); g.fillRect(238, 0, 18, 288); g.fillRect(120, 0, 16, 288); g.fillRect(0, 136, 256, 16);
  g.strokeStyle = "rgba(40,30,24,0.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 285);
});
/** the state's deed for the land (1972): DEED heading, STATE OF ARKANSAS, typed lines, a signature, a red seal */
export const deedTex = () => ctex("crDeed", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f6f1e2");
  fitText(g, "DEED", 320, 92, 110, 420, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  fitText(g, "STATE OF ARKANSAS", 320, 176, 54, 560, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 214, 540, 5);
  for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(42,31,22,0.6)"; g.fillRect(60, 260 + k * 38, 380 + r() * 140, 8); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 640); g.bezierCurveTo(140, 580, 180, 680, 240, 620); g.bezierCurveTo(280, 590, 300, 660, 360, 630); g.stroke();
  g.fillStyle = "#2a1f16"; g.fillRect(70, 664, 320, 4);
  g.fillStyle = "#c0302a"; g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = k % 2 ? 78 : 92; g.lineTo(500 + rr * Math.cos(a), 650 + rr * Math.sin(a)); } g.closePath(); g.fill();
  g.strokeStyle = "#f6f1e2"; g.lineWidth = 5; g.beginPath(); g.arc(500, 650, 56, 0, 6.3); g.stroke();
});
/** the 1906 farm deed (a private sale: no state's name on it; Crater review 4): DEED across the top, ruled lines, a signature */
export const deed06Tex = () => ctex("crDeed06", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f3ead2");
  fitText(g, "DEED", 320, 120, 170, 520, "#2a1f16", "'Times New Roman', Georgia, serif", "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 230, 540, 6);
  for (let k = 0; k < 8; k++) { g.fillStyle = "rgba(42,31,22,0.6)"; g.fillRect(60, 280 + k * 40, 380 + r() * 140, 9); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 7; g.beginPath(); g.moveTo(90, 690); g.bezierCurveTo(160, 620, 210, 730, 280, 660); g.bezierCurveTo(330, 620, 360, 700, 430, 668); g.stroke();
  g.fillStyle = "#2a1f16"; g.fillRect(70, 716, 440, 5);
});
/** soft smoke puff (transparent), grey */
export const smokeTex = () => ctex("crSmoke", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  for (let k = 0; k < 6; k++) { const x = 128 + 46 * Math.cos(k * 1.05), y = 128 + 40 * Math.sin(k * 1.05), gr = g.createRadialGradient(x, y, 4, x, y, 78);
    gr.addColorStop(0, "rgba(150,140,146,0.5)"); gr.addColorStop(1, "rgba(150,140,146,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
});
/** a four-point sparkle star (additive), the glint of a diamond */
export const sparkTex = () => ctex("crSpark", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 60); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.95)";
  for (const [dx, dy] of [[1, 0], [0, 1]]) { g.beginPath(); g.moveTo(128 - dx * 124, 128 - dy * 124); g.lineTo(128 + dy * 9, 128 + dx * 9); g.lineTo(128 + dx * 124, 128 + dy * 124); g.lineTo(128 - dy * 9, 128 - dx * 9); g.closePath(); g.fill(); }
});
/** a fee ticket */
export const ticketTex = () => ctex("crTicket", 256, 128, (g) => {
  g.fillStyle = "#f2c84a"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#7a5a1a"; g.lineWidth = 8; g.strokeRect(6, 6, 244, 116);
  fitText(g, "ADMIT ONE", 128, 66, 40, 220, "#3a2a10", "Georgia, 'DejaVu Serif', serif", "900");
});
/** a bundle of banknotes, face on: green paper, a dark border, a big "$" and a paper band round the middle (a thing paid is
 *  seen being paid: Crater review 2) */
export const cashTex = () => ctex("crCash", 512, 256, (g) => {
  for (let k = 3; k >= 0; k--) { g.fillStyle = k ? "#7a9a6a" : "#a8c48e"; g.fillRect(8 + k * 4, 8 + k * 5, 480, 222); }
  g.strokeStyle = "#2f4a2a"; g.lineWidth = 10; g.strokeRect(20, 18, 468, 214);
  g.beginPath(); g.ellipse(256, 125, 70, 80, 0, 0, Math.PI * 2); g.fillStyle = "#cfe0b8"; g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = "#1e3a1e"; g.font = "900 130px Georgia, 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 256, 132);
  g.fillStyle = "#efe4c4"; g.fillRect(110, 18, 46, 214); g.fillRect(356, 18, 46, 214);
  g.fillStyle = "#2f4a2a"; g.font = "900 54px Georgia, serif"; g.fillText("100", 70, 70); g.fillText("100", 442, 190);
});
