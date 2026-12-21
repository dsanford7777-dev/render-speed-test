// Painted textures for the Lincoln world: the tomb's granite (dressed blocks, soft joints), white marble with soft grey veins,
// the saloon's back bar (shelves of bottles round a mirror), a pencil sketch of the tomb, a ransom note, banknotes, a framed
// drawing of the tomb for 1963. No readable words: names and numbers come from the pills.
import { ctex } from "../bridge/paint";

const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };

/** dressed granite blocks, wm x hm metres: courses 0.6 m high, blocks 1.2-1.8 m long, each its own soft shade, thin soft joints
 *  (a mid grey, never ink), a fine speckle; `door`: an arched opening's surround (lighter dressed voussoirs) at 0..1 along */
export const graniteTex = (key: string, wm: number, hm: number, base = "#a8a296") => {
  const PX = 48, W = Math.round(wm * PX), H = Math.round(hm * PX);
  return ctex("lnGran" + key, W, H, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const ch = 0.6 * PX;
    for (let y = 0, row = 0; y < H; y += ch, row++) { let x = -((row * 37) % 50);
      while (x < W) { const bw = (1.2 + r() * 0.6) * PX; g.fillStyle = shade(base, (r() - 0.5) * 0.16); g.fillRect(x + 1, y + 1, bw - 2, ch - 2);
        const gr = g.createLinearGradient(0, y, 0, y + ch); gr.addColorStop(0, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0.08)"); g.fillStyle = gr; g.fillRect(x + 1, y + 1, bw - 2, ch - 2);
        g.fillStyle = "rgba(96,92,86,0.55)"; g.fillRect(x, y, 2, ch); x += bw; }
      g.fillStyle = "rgba(96,92,86,0.55)"; g.fillRect(0, y, W, 2); }
    for (let k = 0; k < W * H / 60; k++) { g.fillStyle = r() < 0.5 ? "rgba(60,56,52,0.16)" : "rgba(255,255,255,0.14)"; g.fillRect(r() * W, r() * H, 2, 2); }
  }); };

/** white marble with soft grey veins (smooth curves, faint) */
export const marbleTex = (key = "m", base = "#ece8e0") => ctex("lnMarble" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(200,194,184,${0.1 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 40 + r() * 80, 20 + r() * 40, r() * 3, 0, 6.3); g.fill(); }
  g.lineCap = "round";
  // the sarcophagus (key s): heavier grey-brown veining and a few dark seams, so the marble reads as solid stone
  const nv = key === "s" ? 13 : 7, vk = key === "s" ? 1.9 : 1;
  for (let k = 0; k < nv; k++) { g.strokeStyle = key === "s" ? `rgba(96,90,84,${0.3 + r() * 0.2})` : `rgba(140,136,130,${0.16 + r() * 0.12})`; g.lineWidth = (1.5 + r() * 2.5) * vk; g.beginPath(); let x = r() * 512, y = 0; g.moveTo(x, y);
    while (y < 512) { const nx = x + (r() - 0.5) * 70, ny = y + 40 + r() * 50; g.quadraticCurveTo(x + (r() - 0.5) * 60, (y + ny) / 2, nx, ny); x = nx; y = ny; } g.stroke(); }
});

/** the saloon's back bar: a dark wood case, a gold-framed mirror in the middle (pale, soft reflections), shelves of bottles either
 *  side (amber, green, clear, each with a label band), a row of glasses on the counter shelf */
export const backbarTex = () => ctex("lnBackbar", 1536, 960, (g, r) => {
  g.fillStyle = "#3a2414"; g.fillRect(0, 0, 1536, 960);
  // the mirror
  g.fillStyle = "#c8a048"; g.fillRect(520, 120, 496, 560); const mg = g.createLinearGradient(540, 140, 1000, 660); mg.addColorStop(0, "#a8b4b8"); mg.addColorStop(0.5, "#7e8a90"); mg.addColorStop(1, "#5e686e");
  g.fillStyle = mg; g.fillRect(540, 140, 456, 520); g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(600, 140); g.lineTo(700, 140); g.lineTo(560, 400); g.lineTo(540, 400); g.closePath(); g.fill();
  // the shelves either side
  for (const [x0, x1] of [[40, 480], [1056, 1496]]) { g.fillStyle = "#2a180c"; g.fillRect(x0, 100, x1 - x0, 620);
    for (let s = 0; s < 3; s++) { const y = 300 + s * 200; g.fillStyle = "#6a4428"; g.fillRect(x0 - 10, y, x1 - x0 + 20, 18);
      for (let x = x0 + 20; x < x1 - 40; x += 46 + r() * 10) { const c = ["#8a5a1e", "#3e6a3a", "#b8c4c0", "#6a2a1e"][Math.floor(r() * 4)], h = 110 + r() * 50, w = 30;
        g.fillStyle = c; g.fillRect(x, y - h + 40, w, h - 40); g.fillRect(x + 10, y - h, 10, 42); g.fillStyle = "#efe2c2"; g.fillRect(x + 3, y - 70, w - 6, 26);
        g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(x + 4, y - h + 46, 4, h - 60); } } }
  // the base of the back bar: panelled cupboards
  g.fillStyle = "#4a2e1a"; g.fillRect(0, 720, 1536, 240); for (let k = 0; k < 6; k++) { g.fillStyle = "#3a2212"; g.fillRect(30 + k * 252, 750, 220, 180); g.strokeStyle = "#6a4428"; g.lineWidth = 6; g.strokeRect(40 + k * 252, 760, 200, 160); }
  g.fillStyle = "#6a4428"; g.fillRect(0, 700, 1536, 26);
});

/** a pencil sketch of the tomb on cream paper: the square base with its arched door and the obelisk, an arrow to the door */
export const sketchTex = () => ctex("lnSketch", 432, 558, (g) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.strokeStyle = "#3a3a40"; g.lineWidth = 7; g.lineJoin = "round";
  g.strokeRect(70, 330, 292, 140); g.beginPath(); g.moveTo(186, 470); g.lineTo(186, 400); g.arc(216, 400, 30, Math.PI, 0); g.lineTo(246, 470); g.stroke();
  g.beginPath(); g.moveTo(186, 330); g.lineTo(196, 110); g.lineTo(216, 70); g.lineTo(236, 110); g.lineTo(246, 330); g.stroke();
  g.strokeStyle = "#a8322a"; g.lineWidth = 9; g.beginPath(); g.moveTo(340, 520); g.quadraticCurveTo(320, 470, 262, 446); g.stroke();
  g.beginPath(); g.moveTo(262, 446); g.lineTo(290, 440); g.moveTo(262, 446); g.lineTo(276, 470); g.stroke();
});

/** the ransom note: a sheet of ink lines with one big ruled box (the sum) and a heavy underline, no readable words */
export const noteTex = () => ctex("lnNote", 432, 558, (g, r) => {
  g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.strokeStyle = "#1e1e2a"; g.lineWidth = 6; g.lineCap = "round";
  for (let y = 80; y < 220; y += 34) { g.beginPath(); g.moveTo(44, y); let x = 44; const end = 390 - r() * 70; while (x < end) { x += 14; g.lineTo(x, y + (r() - 0.5) * 8); } g.stroke(); }
  g.strokeStyle = "#a8322a"; g.lineWidth = 10; g.strokeRect(70, 260, 292, 110);
  g.fillStyle = "#a8322a"; for (let k = 0; k < 6; k++) g.fillRect(96 + k * 42, 296, 26, 40);
  g.strokeStyle = "#1e1e2a"; g.lineWidth = 6; for (let y = 420; y < 520; y += 34) { g.beginPath(); g.moveTo(44, y); let x = 44; const end = 360 - r() * 60; while (x < end) { x += 14; g.lineTo(x, y + (r() - 0.5) * 8); } g.stroke(); }
});

/** a banknote (green on cream, an oval portrait frame left blank, corner rosettes) */
export const billTex = () => ctex("lnBill", 320, 140, (g) => {
  g.fillStyle = "#e8e6cc"; g.fillRect(0, 0, 320, 140); g.strokeStyle = "#2e5a3a"; g.lineWidth = 8; g.strokeRect(6, 6, 308, 128);
  g.fillStyle = "#4a7a52"; g.beginPath(); g.ellipse(160, 70, 38, 46, 0, 0, 6.3); g.fill(); g.fillStyle = "#e8e6cc"; g.beginPath(); g.ellipse(160, 70, 28, 36, 0, 0, 6.3); g.fill();
  g.fillStyle = "#2e5a3a"; for (const [x, y] of [[34, 34], [286, 34], [34, 106], [286, 106]]) { g.beginPath(); g.arc(x, y, 16, 0, 6.3); g.fill(); }
  g.fillStyle = "#6a9a72"; g.fillRect(70, 30, 40, 8); g.fillRect(210, 102, 40, 8);
});

/** a counterfeit banknote held up: green all over, a darker border and rosettes, a cream oval portrait frame left blank */
export const bankTex = () => ctex("lnBank", 544, 240, (g) => {
  g.fillStyle = "#4f9a5c"; g.fillRect(0, 0, 544, 240); g.strokeStyle = "#1f4a2e"; g.lineWidth = 14; g.strokeRect(7, 7, 530, 226);
  g.strokeStyle = "#7cc088"; g.lineWidth = 5; for (let x = -240; x < 544; x += 26) { g.beginPath(); g.moveTo(x, 232); g.lineTo(x + 240, 8); g.stroke(); }
  g.fillStyle = "#f0ead0"; g.beginPath(); g.ellipse(272, 120, 70, 84, 0, 0, 6.3); g.fill(); g.strokeStyle = "#1f4a2e"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#1f4a2e"; for (const [x, y] of [[60, 60], [484, 60], [60, 180], [484, 180]]) { g.beginPath(); g.arc(x, y, 30, 0, 6.3); g.fill(); g.fillStyle = "#f0ead0"; g.beginPath(); g.arc(x, y, 14, 0, 6.3); g.fill(); g.fillStyle = "#1f4a2e"; }
  g.fillRect(130, 190, 120, 14); g.fillRect(300, 190, 120, 14);
});

/** a framed drawing of the tomb (1963, held by the old man): a dark wood frame, a sepia picture of the obelisk tomb on a lawn */
export const framedTex = () => ctex("lnFramed", 432, 558, (g) => {
  g.fillStyle = "#4a2e1a"; g.fillRect(0, 0, 432, 558); g.fillStyle = "#6a4428"; g.fillRect(18, 18, 396, 522); g.fillStyle = "#efe6d0"; g.fillRect(40, 40, 352, 478);
  const sk = g.createLinearGradient(0, 60, 0, 420); sk.addColorStop(0, "#d8c8a4"); sk.addColorStop(1, "#ece0c4"); g.fillStyle = sk; g.fillRect(60, 60, 312, 438);
  g.fillStyle = "#a8946a"; g.fillRect(60, 420, 312, 78);
  g.fillStyle = "#8a7a5e"; g.fillRect(110, 330, 212, 92); g.fillStyle = "#4a3e2e"; g.beginPath(); g.moveTo(198, 422); g.lineTo(198, 380); g.arc(216, 380, 18, Math.PI, 0); g.lineTo(234, 422); g.closePath(); g.fill();
  g.fillStyle = "#9a8a6c"; g.beginPath(); g.moveTo(196, 330); g.lineTo(204, 120); g.lineTo(216, 92); g.lineTo(228, 120); g.lineTo(236, 330); g.closePath(); g.fill();
  g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
});

/** an iron grille door's bars over a dim warm interior (the tomb's entrance at night: a lantern glow inside, never a black hole) */
export const grilleTex = (lit: boolean) => ctex("lnGrille" + (lit ? "L" : "D"), 256, 384, (g) => {
  const gr = g.createRadialGradient(128, 260, 10, 128, 240, 220); if (lit) { gr.addColorStop(0, "#c89a5a"); gr.addColorStop(1, "#5a4434"); } else { gr.addColorStop(0, "#8a8478"); gr.addColorStop(1, "#5e5a52"); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#6e6a62"; g.fillRect(0, 300, 256, 84); // the floor inside
  g.fillStyle = "#26262a"; for (let x = 16; x < 256; x += 30) g.fillRect(x, 0, 9, 384); for (const y of [40, 190, 350]) g.fillRect(0, y, 256, 12);
});

/** the courtroom's flag: thirteen red and white stripes, a blue canton of small white stars (no words) */
export const flagTex = () => ctex("lnFlag", 380, 240, (g) => {
  const W = 380, H = 240, sh = H / 13;
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 === 0 ? "#b82a2a" : "#f4f0e6"; g.fillRect(0, k * sh, W, sh + 1); }
  g.fillStyle = "#26386e"; g.fillRect(0, 0, 160, sh * 7);
  g.fillStyle = "#f4f0e6";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(14 + c * 26 + (r % 2) * 13, 14 + r * 26, 4, 0, 6.3); g.fill(); }
  const gr = g.createLinearGradient(0, 0, W, 0); for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, k % 2 ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.08)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H); });
