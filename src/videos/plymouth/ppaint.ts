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

/** the carved date: "1620" cut into the stone (a dark recess with a pale lit lower lip on each stroke), on a clear ground; `n`
 *  digits cut so far (0..4) */
export const carveTex = (n: number) => ctex("plyCarve" + n, 512, 200, (g) => {
  g.clearRect(0, 0, 512, 200); const s = "1620".slice(0, n);
  g.font = "bold 170px Georgia, 'DejaVu Serif', serif"; g.textAlign = "left"; g.textBaseline = "middle";
  const x0 = 256 - g.measureText("1620").width / 2;
  g.fillStyle = "rgba(230,224,210,0.9)"; g.fillText(s, x0 + 3, 108);
  g.fillStyle = "rgba(38,34,30,0.95)"; g.fillText(s, x0, 102);
});
