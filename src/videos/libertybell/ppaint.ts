// Painted textures for the Plymouth world: the liberty pole's striped flag, an open bound book of handwriting (Bradford's
// history), the wharf plan, the carved "1620", the Rock's granite. No readable words except the carved date: names and numbers
// come from the pills.
import { ctex } from "../bridge/paint";

/** the Sons of Liberty flag: nine upright red and white stripes */
export const flagTex = () => ctex("plyFlagT", 360, 240, (g) => {
  for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? "#f2eee4" : "#b02a26"; g.fillRect(k * 40, 0, 40, 240); }
});
export const hallSignTex = () => ctex("plyHallSign", 64, 16, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 64, 16); });

/** an open bound book seen from above: a dark leather cover round two cream pages, a spine shadow in the middle, rows of brown
 *  handwriting (wavy ink lines, no readable words) */
export const bookTex = () => ctex("plyBook", 600, 420, (g, r) => {
  g.fillStyle = "#4a2a1a"; g.fillRect(0, 0, 600, 420);
  for (const x0 of [22, 306]) { g.fillStyle = "#efe4c8"; g.fillRect(x0, 18, 272, 384);
    g.strokeStyle = "#5a3a22"; g.lineWidth = 4; g.lineCap = "round";
    for (let y = 52; y < 380; y += 26) { g.beginPath(); let x = x0 + 22; g.moveTo(x, y); const end = x0 + 250 - r() * 40; while (x < end) { x += 9; g.lineTo(x, y + (r() - 0.5) * 7); } g.stroke(); } }
  const gr = g.createLinearGradient(270, 0, 330, 0); gr.addColorStop(0, "rgba(60,40,20,0)"); gr.addColorStop(0.5, "rgba(60,40,20,0.55)"); gr.addColorStop(1, "rgba(60,40,20,0)"); g.fillStyle = gr; g.fillRect(270, 18, 60, 384);
  g.strokeStyle = "#120c16"; g.lineWidth = 6; g.strokeRect(3, 3, 594, 414);
});

/** the wharf plan: a sheet with an ink drawing of a wharf's plank deck and piles running out over a round blob (the Rock) at the
 *  shoreline, a wavy shore line, no words */
export const planTex = () => ctex("plyPlan", 560, 420, (g) => {
  g.fillStyle = "#f0e6c8"; g.fillRect(0, 0, 560, 420); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 552, 412);
  g.strokeStyle = "#3a5a8a"; g.lineWidth = 6; g.beginPath(); for (let x = 30; x <= 530; x += 10) g.lineTo(x, 250 + 10 * Math.sin(x * 0.05)); g.stroke();
  g.fillStyle = "#8e867a"; g.beginPath(); g.ellipse(280, 252, 46, 30, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#3a3630"; g.lineWidth = 5; g.stroke();
  g.strokeStyle = "#5a3a22"; g.lineWidth = 6; g.strokeRect(220, 120, 120, 270);
  for (let y = 140; y < 390; y += 22) { g.beginPath(); g.moveTo(222, y); g.lineTo(338, y); g.stroke(); }
  g.fillStyle = "#5a3a22"; for (const y of [150, 230, 310, 380]) for (const x of [220, 340]) { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#a8322a"; g.lineWidth = 7; g.beginPath(); g.moveTo(440, 120); g.quadraticCurveTo(400, 180, 340, 232); g.stroke(); g.beginPath(); g.moveTo(340, 232); g.lineTo(368, 226); g.moveTo(340, 232); g.lineTo(350, 206); g.stroke();
});

/** the carved date: "1620" cut INTO the stone: a mid-dark recess floor, a deep shadow along each stroke's top and left inner edge
 *  (the wall turned from the light) and a pale lit strip along its bottom and right inner edge; the stone around is bare. `n`
 *  digits cut so far (0..4) */
export const carveTex = (n: number) => ctex("plyCarveB" + n, 512, 200, (g) => {
  const W = 512, H = 200, s = "1620".slice(0, n), font = "bold 168px Georgia, 'DejaVu Serif', serif";
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
  const glyph = (c: CanvasRenderingContext2D, col: string, dx: number, dy: number) => { c.font = font; c.textAlign = "left"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 7; c.fillStyle = col; c.strokeStyle = col;
    const x0 = 256 - c.measureText("1620").width / 2; c.strokeText(s, x0 + dx, 104 + dy); c.fillText(s, x0 + dx, 104 + dy); };
  g.clearRect(0, 0, W, H); glyph(g, "rgb(106,100,92)", 0, 0);
  // top-left wall in shadow: the glyph minus the glyph pushed 8 px down-right
  const d = mk(), dc = d.getContext("2d")!; glyph(dc, "rgb(30,27,24)", 0, 0); dc.globalCompositeOperation = "destination-out"; glyph(dc, "#000", 9, 9);
  g.globalCompositeOperation = "source-atop"; g.drawImage(d, 0, 0);
  // bottom-right wall lit: the glyph minus the glyph pushed 5 px up-left
  const l = mk(), lc = l.getContext("2d")!; glyph(lc, "rgb(224,218,203)", 0, 0); lc.globalCompositeOperation = "destination-out"; glyph(lc, "#000", -7, -7);
  g.drawImage(l, 0, 0); g.globalCompositeOperation = "source-over";
});

/** the 1867 canopy's granite: big dressed blocks (courses 0.9 m high, blocks 1.8-2.4 m long) with thin soft joints, soft mottling and
 *  a fine speckle, on a 3.6 m square tile: one joint per man's height, never a brick pattern */
export const canopyStoneTex = () => ctex("plyCanStone", 512, 512, (g, r) => {
  const PX = 512 / 3.6, ch = 0.9 * PX; g.fillStyle = "#bcb7ab"; g.fillRect(0, 0, 512, 512);
  for (let y = 0, row = 0; y < 512; y += ch, row++) { let x = -((row * 83) % 150);
    while (x < 512) { const bw = (1.8 + r() * 0.6) * PX, t = (r() - 0.5) * 0.07, v = Math.round(188 + 255 * t * 0.3);
      g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(x, y, bw, ch);
      g.fillStyle = "rgba(92,88,82,0.38)"; g.fillRect(x - 1, y, 3, ch); x += bw; }
    g.fillStyle = "rgba(92,88,82,0.38)"; g.fillRect(0, y - 1, 512, 3); }
  for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,114,106" : "236,230,218"},${0.05 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 6.3); g.fill(); }
  for (let k = 0; k < 5200; k++) { g.fillStyle = r() < 0.5 ? "rgba(70,66,60,0.2)" : "rgba(255,255,255,0.2)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
