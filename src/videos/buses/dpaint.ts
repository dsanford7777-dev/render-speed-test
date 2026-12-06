// Painted textures for the school bus world: the prairie sky (day, dawn, today), the meadow under the grass, sod blocks,
// the bus's "SCHOOL BUS" boards, the asphalt of today's depot, the wall board's pages and the grant letter.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";
import { stripCol, PICK } from "./place";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "day" | "dawn" | "today";
/** a sky all round over flat prairie: gradient, flat-bottomed clouds, and a thin far band of fields at the horizon (no
 *  trees, no hills: nothing on the skyline that could sit behind a head) */
export const bsSkyTex = (kind: SkyKind) => ctex("bsSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 860;
  const pal: Record<SkyKind, [string, string, string]> = { day: ["#3f7cc4", "#8fbde8", "#e2ecf0"], today: ["#3a7ed0", "#92c2ee", "#e4eef4"], dawn: ["#33406e", "#a27a8e", "#f6c18a"] };
  const [a, b, c] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  for (let i = 0; i < 14; i++) { const x = r() * W, y = 300 + r() * 360, w = 160 + r() * 260;
    for (const dx of [-W, 0, W]) for (let q = 0; q < 7; q++) { g.fillStyle = kind === "dawn" ? (q % 2 ? "rgba(255,196,160,0.55)" : "rgba(170,130,160,0.45)") : (q % 2 ? "rgba(255,255,255,0.75)" : "rgba(226,234,244,0.6)");
      g.beginPath(); g.ellipse(x + dx + (q - 3) * w * 0.14, y - Math.sin((q / 6) * Math.PI) * w * 0.09, w * 0.17, w * 0.07, 0, 0, 6.3); g.fill(); } }
  // the far fields: a low, nearly flat band
  const far = kind === "dawn" ? "#6a5a5e" : "#8a9a74", near = kind === "dawn" ? "#4a4648" : "#6f8a52";
  g.fillStyle = far; g.fillRect(0, HZ - 6, W, 12); for (let x = 0; x < W; x += 16) { g.fillStyle = r() < 0.5 ? far : near; g.fillRect(x, HZ - 4 - r() * 4, 16, 8); }
  g.fillStyle = near; g.fillRect(0, HZ + 6, W, H - HZ - 6);
});

/** the meadow under the grass: greens with a little straw, tiling */
export const meadowTex = () => ctex("bsMeadow", 1024, 1024, (g, r) => {
  g.fillStyle = "#4f7f30"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 36, q = r(); g.fillStyle = q < 0.45 ? `rgba(70,120,40,${0.12 + 0.14 * r()})` : q < 0.8 ? `rgba(110,150,60,${0.1 + 0.12 * r()})` : `rgba(170,160,100,${0.08 + 0.1 * r()})`;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } }
});

/** sod blocks: cut turf laid like bricks, roots and grass showing at the edges */
export const sodTex = () => ctex("bsSod", 1024, 512, (g, r) => {
  g.fillStyle = "#6a5a3e"; g.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 8; row++) { const y = row * 64, off = row % 2 ? 64 : 0;
    for (let x = -off; x < 1024; x += 128) { const sh = 0.85 + 0.25 * r(); g.fillStyle = `rgb(${Math.round(112 * sh)},${Math.round(94 * sh)},${Math.round(62 * sh)})`; g.fillRect(x + 3, y + 3, 122, 58);
      g.fillStyle = "rgba(96,120,58,0.85)"; for (let k = 0; k < 14; k++) g.fillRect(x + 4 + r() * 118, y + 2, 3, 4 + r() * 7);
      g.fillStyle = "rgba(40,30,20,0.35)"; for (let k = 0; k < 10; k++) g.fillRect(x + 6 + r() * 112, y + 10 + r() * 44, 2 + r() * 4, 2); } }
});

/** the board on a bus: black letters on the bus's own yellow (the side board and the front board say the same) */
export const busSignTex = (bg = "#f4a91a") => ctex("bsSign" + bg, 1024, 200, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 200);
  fitText(g, "SCHOOL BUS", 512, 106, 150, 940, "#121014", "Arial Black, Arial, sans-serif", "900");
});

/** today's depot: asphalt with painted bay lines */
export const asphaltTex = () => ctex("bsAsphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#5c5a62"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(110,108,118,0.5)" : "rgba(70,68,76,0.5)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 3); }
});

/** a plain painted name board: light letters on a dark board */
export const nameTex = (text: string, bg = "#2a2a34", fg = "#f4e7c0") => ctex("bsName_" + text + bg, 1024, 220, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 220); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 996, 192);
  fitText(g, text, 512, 112, 130, 920, fg, "Georgia, 'DejaVu Serif', serif");
});

/** the outline of the United States (board px, a simplified shape) and New York on it */
const USA: [number, number][] = [[140, 230], [560, 225], [700, 250], [760, 300], [820, 270], [880, 300], [960, 250], [1040, 215], [1100, 205], [1110, 250], [1060, 300], [1010, 380], [980, 450], [950, 520], [960, 600], [985, 680], [950, 690], [920, 610], [840, 600], [760, 620], [700, 610], [640, 680], [590, 640], [540, 560], [440, 560], [330, 520], [230, 480], [170, 380], [150, 300]];
const usa = (g: CanvasRenderingContext2D) => { g.beginPath(); USA.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
const NYC: [number, number] = [1022, 318];
/** one dot for each of the 48 states, spread over the map (a picture of "every state", not their exact capitals) */
const DOTS: [number, number][] = (() => { const out: [number, number][] = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = USA.length - 1; i < USA.length; j = i++) { const [xi, yi] = USA[i], [xj, yj] = USA[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  while (out.length < 48) { const x = 180 + r() * 860, y = 250 + r() * 400; if (!inside(x, y) || Math.hypot(x - NYC[0], y - NYC[1]) < 60 || out.some(([a, b]) => Math.hypot(a - x, b - y) < 62)) continue; out.push([x, y]); }
  return out; })();

export type PageKind = "states" | "standards" | "law";
/** the wall board (1300 x 880):
 *  states:    the map with 48 dots, a line from each to New York
 *  standards: a bus drawn side-on with three measurements: AISLE, CEILING, DOOR
 *  law:       the federal rule as it stands: REQUIRED struck through, RECOMMENDED stamped */
export const boardTex = (kind: PageKind) => ctex("bsBoard_" + kind, 1300, 880, (g, r) => {
  oldPaper(g, r, 1300, 880);
  g.strokeStyle = "#3a2a1c"; g.lineWidth = 8; g.strokeRect(24, 24, 1252, 832);
  const INK = "#2a1f16", RED = "#b8472e", GREEN = "#2f7a4a";
  if (kind === "states") {
    fitText(g, "APRIL 1939", 650, 104, 76, 1100, INK);
    g.fillStyle = "rgba(196,170,120,0.55)"; usa(g); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; usa(g); g.stroke();
    g.strokeStyle = "rgba(184,71,46,0.75)"; g.lineWidth = 4; for (const [x, y] of DOTS) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + NYC[0]) / 2, Math.min(y, NYC[1]) - 60, NYC[0], NYC[1]); g.stroke(); }
    g.fillStyle = INK; for (const [x, y] of DOTS) { g.beginPath(); g.arc(x, y, 10, 0, 6.3); g.fill(); }
    g.fillStyle = RED; g.beginPath(); g.arc(NYC[0], NYC[1], 20, 0, 6.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    fitText(g, "NEW YORK", 1110, 268, 44, 260, INK);
    fitText(g, "48 STATES", 650, 790, 72, 1150, INK);
    return;
  }
  if (kind === "standards") {
    fitText(g, "44 STANDARDS", 650, 104, 76, 1100, INK);
    // the bus side-on (nose at screen right), drawn in ink
    g.fillStyle = "#e9d6a8"; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(200, 620); g.lineTo(200, 330); g.quadraticCurveTo(205, 300, 240, 296); g.lineTo(880, 296); g.quadraticCurveTo(910, 300, 912, 330); g.lineTo(912, 470); g.lineTo(1080, 470); g.lineTo(1100, 520); g.lineTo(1100, 620); g.closePath(); g.fill(); g.stroke();
    for (let k = 0; k < 7; k++) { g.strokeRect(240 + k * 86, 346, 66, 90); }
    g.strokeRect(830, 346, 60, 230);   // the door
    for (const x of [330, 980]) { g.fillStyle = INK; g.beginPath(); g.arc(x, 625, 52, 0, 6.3); g.fill(); g.fillStyle = "#c8b890"; g.beginPath(); g.arc(x, 625, 20, 0, 6.3); g.fill(); }
    // measurements: arrows with their names
    const arrow = (x0: number, y0: number, x1: number, y1: number) => { g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const a = Math.atan2(y1 - y0, x1 - x0);
      for (const [px, py, aa] of [[x1, y1, a], [x0, y0, a + Math.PI]] as [number, number, number][]) { g.fillStyle = RED; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 26 * Math.cos(aa - 0.4), py - 26 * Math.sin(aa - 0.4)); g.lineTo(px - 26 * Math.cos(aa + 0.4), py - 26 * Math.sin(aa + 0.4)); g.closePath(); g.fill(); } };
    arrow(150, 300, 150, 620); fitText(g, "CEILING", 150, 700, 40, 220, RED);
    arrow(830, 250, 890, 250); fitText(g, "DOOR", 860, 210, 44, 220, RED);
    arrow(420, 500, 560, 500); fitText(g, "AISLE", 490, 560, 44, 220, RED);
    return;
  }
  // law: the federal rule
  fitText(g, "FEDERAL RULE", 650, 104, 76, 1100, INK);
  fitText(g, "SCHOOL BUS YELLOW", 650, 250, 80, 1100, INK, undefined, "400");
  g.fillStyle = INK; g.fillRect(250, 300, 800, 5);
  fitText(g, "REQUIRED", 650, 430, 130, 1000, INK); g.strokeStyle = RED; g.lineWidth = 22; g.beginPath(); g.moveTo(330, 470); g.lineTo(970, 395); g.stroke();
  g.save(); g.translate(650, 650); g.rotate(-0.06); g.strokeStyle = GREEN; g.lineWidth = 14; g.strokeRect(-430, -95, 860, 190); fitText(g, "RECOMMENDED", 0, 6, 130, 800, GREEN); g.restore();
});

/** the grant letter Cyr holds up: a letterhead, a few lines, the sum */
export const formTex = () => ctex("bsGrant", 512, 640, (g, r) => {
  oldPaper(g, r, 512, 640, "#f2ead6");
  fitText(g, "GRANT", 256, 80, 70, 440, "#2a1f16"); g.fillStyle = "#2a1f16"; g.fillRect(40, 122, 432, 5);
  for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(50, 170 + k * 34, 300 + r() * 110, 9); }
  fitText(g, "$5,000", 256, 470, 120, 440, "#2f7a4a");
  g.fillStyle = "rgba(42,31,22,0.6)"; g.fillRect(260, 570, 190, 5);
});

/** the one paint strip Cyr holds at the end: the picked shade on a card with a white margin and a pin hole */
export const stripCardTex = () => ctex("bsStripCard", 128, 512, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 128, 512);
  g.fillStyle = stripCol(PICK); g.fillRect(10, 40, 108, 462);
  g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(64, 20, 6, 0, 6.3); g.fill();
});
