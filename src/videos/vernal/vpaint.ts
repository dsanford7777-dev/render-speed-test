// Painted textures for the Vernal world: the bank's red pressed-brick front (two storeys of windows, plate glass below), a
// plain buff brick side wall, the route map (Utah and Colorado, the three legs of the trip), a crate's boards with a parcel
// label, the paper round a wrapped brick, a pressed brick's faces, the scale's dial, the ruling notice. Lettering only where it
// must be read (map names: all verified words).
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";

const SERIF = "Georgia, 'DejaVu Serif', serif";

/** brick courses over a rect of a canvas: rows h px high, bricks l px long, running bond, fine pale mortar, each brick its own shade */
const bricks = (g: CanvasRenderingContext2D, r: () => number, x0: number, y0: number, w: number, h: number, rowPx: number, lenPx: number, base: [number, number, number], mortar: string) => {
  g.fillStyle = mortar; g.fillRect(x0, y0, w, h);
  for (let y = y0, row = 0; y < y0 + h; y += rowPx, row++) {
    for (let x = x0 - (row % 2 ? lenPx / 2 : 0); x < x0 + w; x += lenPx) {
      const k = 0.88 + r() * 0.2, c = base.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))); g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      g.fillRect(Math.max(x0, x + 1), y + 1, Math.min(lenPx - 2, x0 + w - x - 1), rowPx - 2);
    }
  }
};

/** the bank's front, 8.4 x 8.6 m (PX 122 px a metre): red pressed brick with fine mortar; a pale stone band at the second floor
 *  and a corbelled cornice line at the top; plate-glass shop windows and a recessed corner door below, four tall sash windows
 *  above with stone sills and lintels */
export const BANK_PX = 122;
export const bankFrontTex = () => ctex("vnBankFront", 1025, 1049, (g, r) => {
  const W = 1025, H = 1049, P = BANK_PX;
  bricks(g, r, 0, 0, W, H, 8, 26, [168, 58, 40], "#d8c8b4");
  // the stone band over the ground floor and the cornice band
  const band = (yM: number, hM: number) => { g.fillStyle = "#d8cfbc"; g.fillRect(0, H - yM * P - hM * P, W, hM * P); g.fillStyle = "rgba(60,40,30,0.35)"; g.fillRect(0, H - yM * P, W, 3); };
  band(4.0, 0.28); band(8.0, 0.25);
  // a corbel table under the cornice: small projecting brick blocks
  for (let x = 6; x < W; x += 34) { g.fillStyle = "#8a2e20"; g.fillRect(x, H - 7.75 * P, 20, 16); }
  // the ground floor: two big plate-glass windows over brick bulkheads, the door between, a transom over all
  const glass = (x: number, y: number, w: number, h: number) => { const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h); gr.addColorStop(0, "#c4d4de"); gr.addColorStop(0.45, "#6e8494"); gr.addColorStop(1, "#3e4c5a"); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + w * 0.3, y); g.lineTo(x + w * 0.05, y + h * 0.5); g.lineTo(x, y + h * 0.5); g.closePath(); g.fill(); };
  const frame = (x: number, y: number, w: number, h: number, t = 10) => { g.fillStyle = "#3a2a22"; g.fillRect(x - t, y - t, w + 2 * t, t); g.fillRect(x - t, y + h, w + 2 * t, t); g.fillRect(x - t, y, t, h); g.fillRect(x + w, y, t, h); };
  const gx = [0.55, 5.35], gw = 2.5;
  for (const x of gx) { const X = x * P, Y = H - 3.6 * P, Wd = gw * P, Hd = 2.5 * P; glass(X, Y, Wd, Hd); frame(X, Y, Wd, Hd); g.fillStyle = "#3a2a22"; g.fillRect(X + Wd / 2 - 4, Y, 8, Hd);
    glass(X, H - 3.95 * P, Wd, 0.28 * P); frame(X, H - 3.95 * P, Wd, 0.28 * P, 6); }
  { const X = 3.45 * P, Y = H - 3.0 * P, Wd = 1.5 * P, Hd = 2.9 * P; g.fillStyle = "#4a2a1e"; g.fillRect(X, Y, Wd, Hd); frame(X, Y, Wd, Hd);
    for (const sx of [0, 1]) { const dx = X + 10 + sx * (Wd / 2), dw = Wd / 2 - 20; g.fillStyle = "#5e3624"; g.fillRect(dx, Y + 14, dw, Hd - 28); glass(dx + 12, Y + 30, dw - 24, Hd * 0.5); g.fillStyle = "#d8b04a"; g.fillRect(sx ? dx + 8 : dx + dw - 14, Y + Hd * 0.6, 6, 18); }
    glass(X, H - 3.95 * P, Wd, 0.8 * P); frame(X, H - 3.95 * P, Wd, 0.8 * P, 6); }
  // the second floor: four tall sash windows, stone sills and lintels
  for (let i = 0; i < 4; i++) { const cx = (1.25 + i * 1.97) * P, X = cx - 0.42 * P, Y = H - 7.2 * P, Wd = 0.84 * P, Hd = 1.9 * P;
    g.fillStyle = "#d8cfbc"; g.fillRect(X - 14, Y - 26, Wd + 28, 22); g.fillRect(X - 10, Y + Hd + 4, Wd + 20, 16);
    glass(X, Y, Wd, Hd); frame(X, Y, Wd, Hd, 8); g.fillStyle = "#efe8d8"; g.fillRect(X, Y + Hd / 2 - 4, Wd, 8); g.fillRect(X + Wd / 2 - 3, Y, 6, Hd); }
  g.fillStyle = "rgba(255,255,255,0.05)"; for (let k = 0; k < 300; k++) g.fillRect(r() * W, r() * H, 3, 3);
});
/** a plain side wall of common buff brick, 1 m square tile */
export const sideBrickTex = () => ctex("vnSideBrick", 256, 256, (g, r) => bricks(g, r, 0, 0, 256, 256, 16, 52, [178, 140, 104], "#cdbfa8"));
/** the face of one pressed brick (sides): smooth deep red, a faint sheen and a few dark flecks */
export const brickFaceTex = () => ctex("vnBrickFace", 128, 64, (g, r) => { g.fillStyle = "#a83a28"; g.fillRect(0, 0, 128, 64);
  g.fillStyle = "rgba(255,210,180,0.12)"; g.fillRect(0, 4, 128, 10); g.fillStyle = "rgba(40,10,6,0.4)"; for (let k = 0; k < 30; k++) g.fillRect(r() * 128, r() * 64, 2, 2); });
/** the paper round a wrapped brick: cream newsprint-grey paper, folds and creases, faint print lines (unreadable) */
export const paperTex = () => ctex("vnPaper", 256, 128, (g, r) => { g.fillStyle = "#e4dcc6"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "rgba(60,50,40,0.18)"; for (let y = 8; y < 120; y += 7) for (let x = 6; x < 250; x += 30 + r() * 20) g.fillRect(x, y, 14 + r() * 14, 2);
  g.strokeStyle = "rgba(90,70,50,0.35)"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); const x = 30 + r() * 200; g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 50, 128); g.stroke(); } });
/** a crate's planks: pale pine boards with dark seams, and (label) a white parcel-post label with a red and a blue stripe, a stamp */
export const crateTex = (label: boolean) => ctex("vnCrate" + (label ? "L" : ""), 256, 96, (g, r) => { g.fillStyle = "#c8a46e"; g.fillRect(0, 0, 256, 96);
  for (let y = 0; y < 96; y += 32) { g.fillStyle = `rgba(${r() > 0.5 ? "255,240,210" : "90,60,30"},0.12)`; g.fillRect(0, y, 256, 32); g.fillStyle = "#6a4a2a"; g.fillRect(0, y, 256, 2); }
  g.fillStyle = "rgba(90,60,30,0.25)"; for (let k = 0; k < 40; k++) g.fillRect(r() * 256, r() * 96, 20 + r() * 30, 1);
  g.fillStyle = "#3a2a1e"; for (const x of [10, 246]) for (const y of [16, 48, 80]) g.fillRect(x - 2, y - 2, 4, 4);
  if (label) { g.fillStyle = "#f4f0e4"; g.fillRect(86, 20, 84, 56); g.fillStyle = "#c8302a"; g.fillRect(86, 20, 84, 8); g.fillStyle = "#2a4a8a"; g.fillRect(86, 68, 84, 8);
    g.fillStyle = "#3a6a3a"; g.fillRect(150, 32, 14, 16); g.fillStyle = "rgba(40,40,60,0.55)"; for (const y of [38, 46, 54]) g.fillRect(94, y, 46, 3); } });
/** the postal scale's dial: a cream face, a black ring, ticks round the top half (no numbers) */
export const dialTex = () => ctex("vnDial", 256, 256, (g) => { g.fillStyle = "#1e1e22"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = "#f2ead6"; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
  g.strokeStyle = "#1e1e22"; for (let k = 0; k <= 20; k++) { const a = Math.PI * (1 + k / 20), r0 = k % 5 ? 92 : 80; g.lineWidth = k % 5 ? 3 : 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); g.stroke(); }
  g.fillStyle = "#c8302a"; g.beginPath(); g.arc(128 + Math.cos(Math.PI * 2) * 98, 128, 6, 0, 7); g.fill(); });
/** the route map, 1.6 x 1.1 m (1024 x 704): pale paper, the Utah-Colorado line, the names (verified words only), the route in
 *  three legs: a heavy black rail line Salt Lake City -> into Colorado, a thin dashed narrow-gauge line back up toward Utah,
 *  a red dotted road for the trucks to Vernal; dots at both ends */
export const MAP = { w: 1.6, h: 1.1, px: 640 };
export const MAPPT = { slc: [210, 330] as [number, number], mack: [700, 520] as [number, number], watson: [600, 260] as [number, number], vernal: [470, 150] as [number, number] };
export const mapTex = (leg: number) => ctex("vnMap" + leg, 1024, 704, (g, r) => {
  const W = 1024, H = 704; g.fillStyle = "#e8dcbc"; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(120,90,50,0.08)"; for (let k = 0; k < 400; k++) g.fillRect(r() * W, r() * H, 6, 6);
  g.strokeStyle = "#5a3a22"; g.lineWidth = 12; g.strokeRect(14, 14, W - 28, H - 28);
  // the state line (Utah left, Colorado right)
  g.strokeStyle = "rgba(60,50,40,0.55)"; g.lineWidth = 5; g.setLineDash([22, 14]); g.beginPath(); g.moveTo(640, 30); g.lineTo(640, H - 30); g.stroke(); g.setLineDash([]);
  fitText(g, "UTAH", 330, 610, 100, 420, "rgba(60,50,40,0.55)", SERIF, "700");
  fitText(g, "COLORADO", 835, 640, 72, 330, "rgba(60,50,40,0.55)", SERIF, "700");
  const P = MAPPT, line = (pts: [number, number][], w: number, col: string, dash: number[]) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]); };
  if (leg >= 1) line([P.slc, [330, 380], [470, 450], [600, 500], P.mack], 16, "#1e1a1e", []);
  if (leg >= 2) line([P.mack, [690, 430], [640, 340], P.watson], 9, "#1e1a1e", [20, 12]);
  if (leg >= 3) line([P.watson, [560, 210], [510, 180], P.vernal], 10, "#c8302a", [4, 18]);
  const dot = (p: [number, number], col: string) => { g.fillStyle = "#1e1a1e"; g.beginPath(); g.arc(p[0], p[1], 20, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], 13, 0, 7); g.fill(); };
  dot(P.slc, "#f4f0e4"); dot(P.vernal, "#c8302a");
  fitText(g, "SALT LAKE CITY", 230, 270, 46, 380, "#1e1a1e", SERIF, "700");
  fitText(g, "VERNAL", 400, 100, 56, 300, "#1e1a1e", SERIF, "700");
});
