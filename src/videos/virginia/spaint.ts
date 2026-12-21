// Painted textures for the "Yes, Virginia" world: wallpaper, The Sun's folded page, the editorial page close up (three
// columns, a bicycle drawing over the last column's piece, ringed in red pencil), Virginia's 1897 letter, envelopes, the open
// family scrapbook with the letter glued in, a blackboard, stage drapes, the pigeonhole case, a garland, a hand-written answer.
// Readable words only on the newspaper's masthead; names and numbers come from the pills.
import { ctex } from "../bridge/paint";

const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };
const SERIF = "Georgia, 'DejaVu Serif', serif";

/** Victorian wallpaper: a deep green ground, a soft gold damask repeat, a darker frieze band at the top */
export const wallpaperTex = () => ctex("vgPaper", 512, 512, (g) => {
  g.fillStyle = "#3e5a4a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(200,176,110,0.35)";
  for (let y = 0; y < 512; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < 576; x += 128) {
    g.beginPath(); g.ellipse(x, y + 64, 18, 34, 0, 0, 6.3); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 22, y + 70, 10, 20, s * 0.6, 0, 6.3); g.fill(); }
    g.beginPath(); g.arc(x, y + 22, 7, 0, 6.3); g.fill(); }
  g.fillStyle = "rgba(20,30,24,0.12)"; for (let k = 0; k < 400; k++) g.fillRect((k * 97) % 512, (k * 61) % 512, 2, 2);
});
/** a folded newspaper page (1897): the masthead THE SUN in black letter-like serif, rules, six columns of grey type, two
 *  small headline blocks */
export const newsTex = (mast = true) => ctex("vgNews" + (mast ? "" : "0"), 480, 640, (g, r) => {
  g.fillStyle = "#ece4cc"; g.fillRect(0, 0, 480, 640); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 472, 632);
  g.fillStyle = "#16120e"; if (mast) { g.font = `900 84px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("THE SUN", 240, 70); } else g.fillRect(90, 50, 300, 40);
  g.fillRect(30, 118, 420, 6); g.fillRect(30, 132, 420, 2);
  for (let c = 0; c < 6; c++) { const x = 32 + c * 71; g.fillStyle = "rgba(60,50,40,0.5)"; if (c) g.fillRect(x - 5, 146, 2, 470);
    let y = 150; if (c % 2 === 0) { g.fillStyle = "#2a2420"; g.fillRect(x, y + 6, 58, 12); y += 30; }
    for (; y < 610; y += 12) { g.fillStyle = `rgba(40,34,30,${0.45 + r() * 0.3})`; g.fillRect(x, y, 60 - r() * 10, 5); } }
});
/** the editorial page close up: three columns of type; in the last (screen right) a small drawing of a bicycle, then the
 *  piece's headline bar and its type, ringed in red pencil */
export const pageTex = () => ctex("vgPage3", 600, 928, (g, r) => {
  g.fillStyle = "#ece4cc"; g.fillRect(0, 0, 600, 928); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 592, 920);
  // the masthead strip, then the page proper (drawn 168 px lower)
  g.fillStyle = "#16120e"; g.font = `900 112px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("THE SUN", 300, 82);
  g.fillRect(30, 150, 540, 6); g.fillRect(30, 162, 540, 2); g.translate(0, 168);
  g.fillStyle = "#16120e"; g.fillRect(30, 30, 540, 6);
  const cw = 170, xs = [30, 215, 400];
  for (const [ci, x] of xs.entries()) { if (ci) { g.fillStyle = "rgba(60,50,40,0.6)"; g.fillRect(x - 9, 44, 3, 690); }
    let y = 50; const skipA = ci === 2 ? 50 : -1, skipB = ci === 2 ? 270 : -1;
    for (; y < 730; y += 15) { if (y >= skipA && y < skipB) continue; g.fillStyle = `rgba(40,34,30,${0.45 + r() * 0.3})`; g.fillRect(x, y, cw - r() * 14, 6); }
    if (ci < 2) for (const hy of [120, 420]) { g.fillStyle = "#ece4cc"; g.fillRect(x, hy - 4, cw, 30); g.fillStyle = "#2a2420"; g.fillRect(x + 20, hy, cw - 40, 14); } }
  // the bicycle drawing at the top of the last column: two wheels with spokes, a diamond frame, saddle and bars
  { const x0 = 400, y0 = 56, w = 170, h = 150; g.fillStyle = "#f6f0de"; g.fillRect(x0, y0, w, h); g.strokeStyle = "#16120e"; g.lineWidth = 3; g.strokeRect(x0, y0, w, h);
    const R = 30, a = [x0 + 44, y0 + 102], b = [x0 + 128, y0 + 102];
    g.lineWidth = 5; for (const c of [a, b]) { g.beginPath(); g.arc(c[0], c[1], R, 0, 6.3); g.stroke(); }
    g.lineWidth = 1.5; for (const c of [a, b]) for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R); g.stroke(); }
    const crank = [x0 + 84, y0 + 104], seat = [x0 + 72, y0 + 56], head = [x0 + 118, y0 + 58];
    g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(crank[0], crank[1]); g.lineTo(seat[0], seat[1]); g.lineTo(a[0], a[1]); g.moveTo(seat[0], seat[1]); g.lineTo(head[0], head[1]); g.lineTo(crank[0], crank[1]); g.moveTo(head[0], head[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.fillStyle = "#16120e"; g.fillRect(seat[0] - 12, seat[1] - 8, 24, 6); g.fillRect(head[0] - 4, head[1] - 12, 18, 5); g.beginPath(); g.arc(crank[0], crank[1], 6, 0, 6.3); g.fill(); }
  // the piece: a headline bar, then its type; a red pencil ring round it
  g.fillStyle = "#16120e"; g.fillRect(412, 236, 146, 18);
  g.strokeStyle = "rgba(200,40,34,0.9)"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.ellipse(486, 470, 100, 250, 0.02, 0, 6.3); g.stroke();
});
/** Virginia's letter (1897): cream note paper, a child's even ink handwriting lines, a signature */
export const kidLetterTex = () => ctex("vgKid", 432, 558, (g, r) => {
  g.fillStyle = "#f6f0de"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.strokeStyle = "#c8d4e0"; g.lineWidth = 2; for (let y = 80; y < 470; y += 34) { g.beginPath(); g.moveTo(30, y); g.lineTo(402, y); g.stroke(); }
  g.strokeStyle = "#1e2240"; g.lineWidth = 6; g.lineCap = "round";
  for (let y = 74; y < 400; y += 34) { g.beginPath(); g.moveTo(44, y); let x = 44; const end = 370 - r() * 90; while (x < end) { x += 16; g.lineTo(x, y - 6 + r() * 8); } g.stroke(); }
  g.lineWidth = 7; g.beginPath(); g.moveTo(210, 470); g.bezierCurveTo(240, 430, 270, 500, 300, 456); g.bezierCurveTo(320, 440, 350, 480, 380, 460); g.stroke();
});
/** an envelope (front): pale paper, a stamp, address lines */
export const envTex = (k = 0) => ctex("vgEnv" + k, 320, 200, (g) => {
  g.fillStyle = ["#f4ecd4", "#f2e8dc", "#e6eef4", "#f6f2e6"][k % 4]; g.fillRect(0, 0, 320, 200);
  g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 192);
  g.fillStyle = ["#c83a32", "#2e6a3a", "#3a4a9a", "#c8962a"][k % 4]; g.fillRect(246, 18, 54, 62);
  g.fillStyle = "#3a3040"; for (const [y, w] of [[104, 150], [130, 170], [156, 120]] as [number, number][]) g.fillRect(90, y, w, 9);
});
/** the envelope Virginia did NOT send to Santa: "SANTA / NORTH POLE" written as the address, struck through with a red X, a small
 *  Santa-hat doodle by the stamp */
export const envXTex = () => ctex("vgEnvX", 320, 200, (g) => {
  g.fillStyle = "#f4ecd4"; g.fillRect(0, 0, 320, 200);
  g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 192);
  g.fillStyle = "#c83a32"; g.fillRect(250, 16, 50, 58);
  g.fillStyle = "#f8f4ea"; g.beginPath(); g.moveTo(256, 62); g.lineTo(275, 26); g.lineTo(294, 62); g.closePath(); g.fill(); g.fillRect(254, 60, 42, 8);
  g.fillStyle = "#2a2230"; g.font = `800 33px ${SERIF}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("SANTA", 24, 112); g.fillText("NORTH POLE", 24, 162);
  g.strokeStyle = "#d02a24"; g.lineWidth = 12; g.lineCap = "round";
  g.beginPath(); g.moveTo(14, 84); g.lineTo(300, 176); g.moveTo(300, 84); g.lineTo(14, 176); g.stroke();
});
/** a hand-written answer: ruled ink lines, a flourish */
export const letterTex = () => ctex("vgLetter", 432, 558, (g, r) => {
  g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.strokeStyle = "#2a2a4a"; g.lineWidth = 5; g.lineCap = "round";
  for (let y = 60; y < 470; y += 26) { g.beginPath(); g.moveTo(40, y); let x = 40; const end = 392 - r() * 50; while (x < end) { x += 14; g.lineTo(x, y + (r() - 0.5) * 8); } g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(230, 510); g.bezierCurveTo(260, 470, 290, 540, 320, 490); g.stroke();
});
/** the open family scrapbook: a dark red cloth cover round two cream pages; the left page holds the yellowed letter glued in
 *  (corner mounts), the right page an old photograph and a clipping */
export const bookTex = () => ctex("vgBook", 900, 600, (g, r) => {
  g.fillStyle = "#6a1e22"; g.fillRect(0, 0, 900, 600); g.strokeStyle = "#120c16"; g.lineWidth = 10; g.strokeRect(5, 5, 890, 590);
  for (const x of [26, 454]) { g.fillStyle = "#ece2c8"; g.fillRect(x, 24, 420, 552); }
  const gr = g.createLinearGradient(430, 0, 470, 0); gr.addColorStop(0, "rgba(60,40,20,0.35)"); gr.addColorStop(0.5, "rgba(60,40,20,0.05)"); gr.addColorStop(1, "rgba(60,40,20,0.35)"); g.fillStyle = gr; g.fillRect(420, 24, 60, 552);
  // the letter, a little tilted, yellowed, with its ink lines; dark corner mounts
  g.save(); g.translate(236, 300); g.rotate(-0.05); g.fillStyle = "#e8d6a4"; g.fillRect(-150, -200, 300, 400); g.strokeStyle = "#5a4630"; g.lineWidth = 3; g.strokeRect(-150, -200, 300, 400);
  g.strokeStyle = "#2a2440"; g.lineWidth = 5; g.lineCap = "round"; for (let y = -160; y < 120; y += 30) { g.beginPath(); g.moveTo(-120, y); let x = -120; const e = 110 - r() * 70; while (x < e) { x += 14; g.lineTo(x, y - 4 + r() * 6); } g.stroke(); }
  g.fillStyle = "#2a2420"; for (const [cx, cy, a] of [[-150, -200, 0], [150, -200, 1], [150, 200, 2], [-150, 200, 3]] as [number, number, number][]) { g.save(); g.translate(cx, cy); g.rotate((a * Math.PI) / 2); g.beginPath(); g.moveTo(-6, -6); g.lineTo(40, -6); g.lineTo(-6, 40); g.closePath(); g.fill(); g.restore(); }
  g.restore();
  // the right page: a sepia photo in a white border, and a clipping
  g.fillStyle = "#f8f4ea"; g.fillRect(520, 70, 220, 170); const pg = g.createLinearGradient(0, 84, 0, 226); pg.addColorStop(0, "#c8a880"); pg.addColorStop(1, "#7a5a3a"); g.fillStyle = pg; g.fillRect(534, 84, 192, 142);
  g.fillStyle = "#4a3422"; g.beginPath(); g.arc(630, 135, 26, 0, 6.3); g.fill(); g.fillRect(596, 165, 68, 61);
  g.fillStyle = "#e4dcc4"; g.fillRect(560, 300, 270, 230); g.strokeStyle = "#8a7a5a"; g.lineWidth = 2; g.strokeRect(560, 300, 270, 230);
  for (let y = 320; y < 515; y += 13) { g.fillStyle = `rgba(40,34,30,${0.4 + r() * 0.3})`; g.fillRect(574, y, 240 - r() * 30, 5); }
});
/** a slate blackboard: dark green, chalk dust, chalk arithmetic and a row of chalk letters' shapes (no words) */
export const boardTex = () => ctex("vgBoard3", 880, 480, (g, r) => {
  g.fillStyle = "#2e4a3a"; g.fillRect(0, 0, 880, 480);
  for (let k = 0; k < 50; k++) { g.fillStyle = `rgba(230,236,230,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 880, r() * 480, 60 + r() * 110, 14 + r() * 20, r() * 0.4, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(240,240,232,0.85)"; g.lineWidth = 8; g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); g.moveTo(560, 400); g.lineTo(560, 300); g.lineTo(630, 240); g.lineTo(700, 300); g.lineTo(700, 400); g.closePath(); g.stroke();
  g.strokeRect(612, 340, 36, 60);
  g.beginPath(); for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 22 : 52; g.lineTo(780 + Math.cos(a) * rr, 250 + Math.sin(a) * rr); } g.stroke();
  g.strokeStyle = "#6a4a2e"; g.lineWidth = 30; g.strokeRect(15, 15, 850, 450);
});
/** stage drapes: vertical folds in one colour, lit crests and dark troughs */
export const drapeTex = (col: string) => ctex("vgDrape" + col, 512, 512, (g) => {
  for (let x = 0; x < 512; x++) { const t = Math.sin((x / 512) * Math.PI * 2 * 8); g.fillStyle = shade(col, t * 0.22 - 0.05); g.fillRect(x, 0, 1, 512); }
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(0,0,0,0.25)"); gr.addColorStop(0.3, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
/** The Sun's pigeonhole case: a dark wood grid of cubbies, letters and folded papers in most of them */
export const pigeonTex = () => ctex("vgPigeon", 1024, 640, (g, r) => {
  g.fillStyle = "#4a3020"; g.fillRect(0, 0, 1024, 640);
  const nx = 10, ny = 6, cw = 1024 / nx, ch = 640 / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * cw + 8, y = j * ch + 8, w = cw - 16, h = ch - 16;
    g.fillStyle = "#24160e"; g.fillRect(x, y, w, h);
    const n = Math.floor(r() * 4); for (let k = 0; k < n; k++) { const lw = w * (0.55 + r() * 0.3), lh = h * (0.45 + r() * 0.35), lx = x + 4 + r() * (w - lw - 8);
      g.fillStyle = ["#f4f0e4", "#e8dcc4", "#ece4cc", "#e0e8f0"][k % 4]; g.fillRect(lx, y + h - lh, lw, lh); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2; g.strokeRect(lx, y + h - lh, lw, lh); } }
});
/** a red and green Christmas garland: a swag of pine with baubles and a bow at each peak */
export const garlandTex = () => ctex("vgGarland", 1024, 160, (g) => {
  g.clearRect(0, 0, 1024, 160);
  for (let s = 0; s < 4; s++) { const x0 = s * 256, x1 = x0 + 256;
    g.strokeStyle = "#2e6a3a"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(x0 + 10, 30); g.quadraticCurveTo((x0 + x1) / 2, 150, x1 - 10, 30); g.stroke();
    g.strokeStyle = "#3e8a4a"; g.lineWidth = 12; g.beginPath(); g.moveTo(x0 + 10, 26); g.quadraticCurveTo((x0 + x1) / 2, 140, x1 - 10, 26); g.stroke();
    // baubles hang from the swag on short strings (round 2, group 5: they used to float 50 px under it)
    for (const t of [0.25, 0.5, 0.75]) { const x = x0 + 10 + t * 236, yc = 30 + 240 * t * (1 - t), by = yc + 36;
      g.strokeStyle = "#120c16"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yc + 8); g.lineTo(x, by - 10); g.stroke();
      g.fillStyle = ["#d8322a", "#e0b030", "#d8322a"][Math.round(t * 4) % 3]; g.beginPath(); g.arc(x, by, 13, 0, 6.3); g.fill(); g.stroke(); }
    g.fillStyle = "#c8222a"; g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 - 18, 10); g.lineTo(x0 - 18, 50); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 + 38, 10); g.lineTo(x0 + 38, 50); g.closePath(); g.fill(); }
});
/** a framed picture's canvas: a soft landscape (hills, a sky) in oils */
export const landscapeTex = () => ctex("vgLand", 320, 240, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, "#9ab4c8"); gr.addColorStop(0.6, "#e0d8c0"); gr.addColorStop(1, "#7a8a5a"); g.fillStyle = gr; g.fillRect(0, 0, 320, 240);
  g.fillStyle = "#6a7a4a"; g.beginPath(); g.moveTo(0, 170); g.quadraticCurveTo(110, 110, 200, 160); g.quadraticCurveTo(260, 140, 320, 150); g.lineTo(320, 240); g.lineTo(0, 240); g.fill();
  g.fillStyle = "#4a5a34"; g.beginPath(); g.moveTo(0, 210); g.quadraticCurveTo(160, 170, 320, 205); g.lineTo(320, 240); g.lineTo(0, 240); g.fill();
});
