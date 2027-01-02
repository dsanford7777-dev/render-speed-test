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

export type PageKind = "states" | "standards" | "law" | "mass" | "wayne" | "all48" | "luce" | "door" | "chrome" | "utah" | "spread" | "minn" | "y1974" | "seats" | "each";
export const PAGES: PageKind[] = ["states", "standards", "law", "mass", "wayne", "all48", "luce", "door", "chrome", "utah", "spread", "minn", "y1974", "seats", "each"];
/** where a few states sit on the board's simplified map (board px; a marker, not a border) */
const SPOT: Record<string, [number, number]> = { mass: [1064, 288], utah: [372, 402], minn: [640, 272] };
/** the wall board (1300 x 880):
 *  states:    the map with 48 dots, a line from each to New York
 *  standards: a bus drawn side-on with three measurements: AISLE, CEILING, DOOR
 *  law:       the federal guideline (NHTSA Guideline 17; a guideline, not a rule): REQUIRED struck through, RECOMMENDED stamped */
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
    fitText(g, "NEW YORK", 1050, 262, 44, 240, INK);
    fitText(g, "48 STATES", 650, 790, 72, 1150, INK);
    return;
  }
  if (kind === "standards") {
    fitText(g, "THE STANDARDS", 650, 104, 76, 1100, INK);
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
    arrow(280, 725, 1100, 725); fitText(g, "LENGTH", 690, 790, 44, 260, RED);
    return;
  }
  const YEL = "#f2a61c", map = (dotCol: (k: number) => string, lines = false) => {
    g.fillStyle = "rgba(196,170,120,0.55)"; usa(g); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; usa(g); g.stroke();
    if (lines) { g.strokeStyle = "rgba(184,71,46,0.75)"; g.lineWidth = 4; for (const [x, y] of DOTS) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + NYC[0]) / 2, Math.min(y, NYC[1]) - 60, NYC[0], NYC[1]); g.stroke(); } }
    DOTS.forEach(([x, y], k) => { g.fillStyle = dotCol(k); g.beginPath(); g.arc(x, y, 12, 0, 6.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }); };
  const marker = (k: string, col: string, name: string, dy = -70) => { const [x, y] = SPOT[k]; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 30, 0, 6.3); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y + dy + 26); g.stroke(); fitText(g, name, Math.min(1010, Math.max(240, x)), y + dy, 54, 380, INK); };
  /** a 1930s-style ink drawing of a wheel */
  const wheel = (x: number, y: number, r: number, spokes = 0) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.fillStyle = "#c8b890"; g.beginPath(); g.arc(x, y, r * 0.72, 0, 6.3); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; for (let k = 0; k < spokes; k++) { const a = (k / spokes) * 6.283; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.arc(x, y, r * 0.16, 0, 6.3); g.fill(); };
  const body = (x0: number, y0: number, x1: number, y1: number, fill = "#e9d6a8") => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.strokeRect(x0, y0, x1 - x0, y1 - y0); };
  if (kind === "mass") { fitText(g, "1869", 650, 104, 86, 1100, INK); map(() => "#d8c8a0"); marker("mass", RED, "MASSACHUSETTS", -110); return; }
  if (kind === "all48") { fitText(g, "1919", 650, 104, 86, 1100, INK); map(() => GREEN); fitText(g, "ALL 48 STATES", 650, 790, 72, 1150, INK); return; }
  if (kind === "each") { fitText(g, "STATE BY STATE", 650, 104, 86, 1100, INK); const C5 = ["#6a3e8a", "#3f6e4a", "#a83a2e", "#f4f0e4", YEL, "#e8781c"]; map((k) => C5[(k * 5 + 2) % 6]);
    for (let k = 0; k < DOTS.length; k++) { const [x, y] = DOTS[k]; g.fillStyle = C5[(k * 5 + 2) % 6]; g.beginPath(); g.arc(x, y, 22, 0, 6.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); } return; }
  if (kind === "utah") { fitText(g, "UTAH", 650, 104, 86, 1100, INK); map(() => "#d8c8a0"); marker("utah", YEL, "", 0); return; }
  if (kind === "minn") { fitText(g, "MINNESOTA", 650, 104, 86, 1100, INK); map((k) => (k % 7 === 3 ? "#d8c8a0" : YEL)); marker("minn", "#e8781c", "", 0); return; }
  if (kind === "spread") { map((k) => (k % 5 === 2 ? "#d8c8a0" : YEL)); marker("utah", YEL, "", 0); return; }
  if (kind === "wayne") {
    fitText(g, "1892", 650, 104, 86, 1100, INK);
    // the horse-drawn school car, side on: a boxed body with windows, a roof, benches inside (drawn as a cutaway)
    body(380, 300, 980, 560); g.fillStyle = INK; g.fillRect(360, 280, 640, 22);
    for (let k = 0; k < 5; k++) { g.fillStyle = "#c8b890"; g.fillRect(410 + k * 112, 330, 76, 80); g.strokeRect(410 + k * 112, 330, 76, 80); }
    g.strokeStyle = RED; g.lineWidth = 10; g.beginPath(); g.moveTo(410, 480); g.lineTo(950, 480); g.stroke(); fitText(g, "BENCHES", 680, 520, 40, 300, RED);
    wheel(470, 630, 70, 12); wheel(880, 640, 60, 12);
    // the horse, simple: body, legs, neck, head
    g.fillStyle = "#8a5a3a"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(1130, 470, 110, 52, 0, 0, 6.3); g.fill(); g.stroke();
    for (const x of [1050, 1080, 1180, 1210]) { g.fillRect(x - 10, 500, 20, 170); g.strokeRect(x - 10, 500, 20, 170); }
    g.beginPath(); g.moveTo(1210, 440); g.lineTo(1250, 340); g.lineTo(1290, 350); g.lineTo(1240, 460); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(1262, 340, 42, 24, -0.4, 0, 6.3); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(980, 520); g.lineTo(1050, 480); g.stroke();
    fitText(g, "WAYNE WORKS", 650, 790, 72, 1150, INK); return;
  }
  if (kind === "luce") {
    fitText(g, "1927", 650, 104, 86, 1100, INK);
    // a bus body on a Model T truck frame: a small hood, spoked wheels, a long body behind
    body(260, 290, 860, 560); for (let k = 0; k < 6; k++) { g.fillStyle = "#c8b890"; g.fillRect(290 + k * 92, 320, 64, 90); g.strokeRect(290 + k * 92, 320, 64, 90); }
    g.fillStyle = INK; g.fillRect(250, 270, 620, 22); body(860, 380, 960, 560); g.fillStyle = "#c8b890"; g.fillRect(872, 400, 70, 70); g.strokeRect(872, 400, 70, 70);
    body(960, 450, 1090, 560, "#3a3a40"); g.fillStyle = INK; g.fillRect(250, 560, 860, 20);
    wheel(380, 620, 62, 12); wheel(1010, 620, 62, 12);
    g.strokeStyle = RED; g.lineWidth = 9; g.strokeRect(250, 262, 630, 306); fitText(g, "STEEL FRAME", 560, 236, 40, 420, RED);
    fitText(g, "BLUE BIRD", 650, 790, 72, 1150, INK); return;
  }
  if (kind === "door") {
    fitText(g, "THE DOOR", 650, 104, 76, 1100, INK);
    for (const [cx, wpx, lab] of [[400, 240, "24 INCHES"], [900, 300, "30 INCHES"]] as [number, number, string][]) {
      body(cx - wpx / 2, 250, cx + wpx / 2, 680, "#e9d6a8"); g.fillStyle = "#c8b890"; g.fillRect(cx - wpx / 2 + 26, 280, wpx - 52, 170); g.strokeRect(cx - wpx / 2 + 26, 280, wpx - 52, 170);
      g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - wpx / 2, 715); g.lineTo(cx + wpx / 2, 715); g.stroke();
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * wpx / 2, 700); g.lineTo(cx + sx * wpx / 2, 730); g.stroke(); }
      fitText(g, lab, cx, 780, 56, 420, RED); }
    return;
  }
  if (kind === "chrome") {
    fitText(g, "NATIONAL SCHOOL BUS CHROME", 650, 104, 70, 1180, INK);
    ["#f5b21e", "#f2a61c", "#ee9c1a"].forEach((c, k) => { const x = 230 + k * 300; g.fillStyle = c; g.fillRect(x, 230, 240, 400); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(x, 230, 240, 400); });
    fitText(g, "3 SHADES", 650, 760, 80, 1150, INK); return;
  }
  if (kind === "y1974") {
    fitText(g, "1974", 650, 104, 86, 1100, INK);
    // the Capitol dome, simply drawn, and a school bus under the rule
    g.fillStyle = "#e9e2cc"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(650, 360, 150, 130, 0, Math.PI, 0); g.fill(); g.stroke();
    g.fillRect(470, 360, 360, 120); g.strokeRect(470, 360, 360, 120); for (let k = 0; k < 7; k++) { g.fillStyle = INK; g.fillRect(492 + k * 50, 380, 10, 90); }
    g.fillStyle = "#e9e2cc"; g.fillRect(630, 200, 40, 40); g.strokeRect(630, 200, 40, 40); g.fillRect(380, 480, 540, 30); g.strokeRect(380, 480, 540, 30);
    fitText(g, "CONGRESS", 650, 580, 66, 900, INK); fitText(g, "SAFETY RULES FOR SCHOOL BUSES", 650, 680, 58, 1150, RED); return;
  }
  if (kind === "seats") {
    fitText(g, "1977", 650, 104, 86, 1100, INK);
    // seen from the side: tall padded seat backs close together, a child's head in each space
    g.fillStyle = INK; g.fillRect(140, 640, 700, 14);
    for (let k = 0; k < 5; k++) { const x = 180 + k * 130; g.fillStyle = "#4a6a9a"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(x, 270, 46, 370, 18); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x + 40, 520, 84, 40, 10); g.fill(); g.stroke();
      if (k < 4) { g.fillStyle = "#f0d2b0"; g.beginPath(); g.arc(x + 88, 440, 34, 0, 6.3); g.fill(); g.stroke(); } }
    fitText(g, "TALL PADDED SEATS", 490, 740, 56, 700, RED);
    // the egg carton
    g.fillStyle = "#c8b8a0"; g.strokeStyle = INK; g.lineWidth = 7; g.fillRect(900, 460, 300, 140); g.strokeRect(900, 460, 300, 140);
    for (let k = 0; k < 3; k++) { g.fillStyle = "#f6efe0"; g.beginPath(); g.ellipse(950 + k * 100, 450, 36, 46, 0, 0, 6.3); g.fill(); g.stroke(); g.strokeStyle = INK; g.beginPath(); g.moveTo(1000 + k * 100, 460); g.lineTo(1000 + k * 100, 600); g.stroke(); }
    return;
  }
  // law: the federal rule
  fitText(g, "FEDERAL GUIDELINE", 650, 104, 76, 1100, INK);
  fitText(g, "SCHOOL BUS YELLOW", 650, 250, 80, 1100, INK, undefined, "400");
  g.fillStyle = INK; g.fillRect(250, 300, 800, 5);
  fitText(g, "REQUIRED", 650, 430, 130, 1000, INK); g.strokeStyle = RED; g.lineWidth = 22; g.beginPath(); g.moveTo(330, 470); g.lineTo(970, 395); g.stroke();
  g.save(); g.translate(650, 650); g.rotate(-0.06); g.strokeStyle = GREEN; g.lineWidth = 14; g.strokeRect(-430, -95, 860, 190); fitText(g, "RECOMMENDED", 0, 6, 130, 800, GREEN); g.restore();
});

/** the measuring tape: yellow, black edges and tick marks, stretched to its length */
export const tapeTex = () => ctex("bsTape", 1024, 64, (g) => {
  g.fillStyle = "#f6d02c"; g.fillRect(0, 0, 1024, 64); g.fillStyle = "#1c1a20"; g.fillRect(0, 0, 1024, 7); g.fillRect(0, 57, 1024, 7);
  for (let k = 0; k <= 32; k++) g.fillRect(Math.min(1018, k * 32), 7, 6, k % 4 ? 18 : 34);
});

/** the grant letter Cyr holds up: a letterhead, a few lines, the sum */
export const formTex = () => ctex("bsGrant", 512, 640, (g, r) => {
  oldPaper(g, r, 512, 640, "#f2ead6");
  fitText(g, "GRANT", 256, 80, 70, 440, "#2a1f16"); g.fillStyle = "#2a1f16"; g.fillRect(40, 122, 432, 5);
  for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(50, 170 + k * 34, 300 + r() * 110, 9); }
  fitText(g, "$5,000", 256, 470, 120, 440, "#2f7a4a");
  g.fillStyle = "rgba(42,31,22,0.6)"; g.fillRect(260, 570, 190, 5);
});

/** what the patchwork of rules cost: a bill, dollar signs and no figure */
export const billTex = () => ctex("bsBill", 512, 640, (g, r) => {
  oldPaper(g, r, 512, 640, "#f4efe2");
  fitText(g, "BILL", 256, 90, 110, 420, "#2a1f16"); g.fillStyle = "#2a1f16"; g.fillRect(40, 160, 432, 6);
  for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(50, 205 + k * 48, 250 + r() * 60, 11); fitText(g, "$", 430, 210 + k * 48, 44, 60, "#2a1f16"); }
  fitText(g, "$$$", 256, 505, 190, 440, "#b02a22");
});

/** the one paint strip Cyr holds at the end: the picked shade on a card with a white margin and a pin hole */
export const stripCardTex = () => ctex("bsStripCard", 128, 512, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 128, 512);
  g.fillStyle = stripCol(PICK); g.fillRect(10, 40, 108, 462);
  g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(64, 20, 6, 0, 6.3); g.fill();
});

/** a painted sample card: one of the three yellows of the standard, a white margin and a dark edge */
export const swatchTex = (k: number) => ctex("bsSwatch" + k, 192, 256, (g) => {
  g.fillStyle = "#2a1f16"; g.fillRect(0, 0, 192, 256); g.fillStyle = "#f4efe2"; g.fillRect(7, 7, 178, 242);
  g.fillStyle = ["#f9c21c", "#f2a414", "#e58a0c"][k]; g.fillRect(19, 19, 154, 218);
});

/** a state's rule book: a dark blue cover with a gold border and STATE / RULES */
export const rulesTex = () => ctex("bsRules", 384, 512, (g) => {
  g.fillStyle = "#22304e"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#141c30"; g.fillRect(0, 0, 26, 512);
  g.strokeStyle = "#e0b64a"; g.lineWidth = 14; g.strokeRect(40, 22, 322, 468);
  fitText(g, "STATE", 202, 190, 120, 290, "#f4e7c0", "Arial Black, Arial, sans-serif", "900");
  fitText(g, "RULES", 202, 326, 120, 290, "#f4e7c0", "Arial Black, Arial, sans-serif", "900");
});

/** the stop arm's sign: a red octagon with a white rim and STOP */
export const stopTex = () => ctex("bsStop", 256, 256, (g) => {
  const oct = (r: number) => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + (k * Math.PI) / 4; const x = 128 + r * Math.cos(a), y = 128 + r * Math.sin(a); if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#f4f1ea"; oct(124); g.fill(); g.fillStyle = "#c8261e"; oct(112); g.fill();
  fitText(g, "STOP", 128, 132, 84, 200, "#f4f1ea", "Arial Black, Arial, sans-serif", "900");
});

/** a wooded hillside seen from far off: a mid-grey ground under overlapping round tree crowns, each lit on top and
 *  shaded under, tiling (the hill's own colour tints it, so one canvas serves every ridge) */
export const forestTex = () => ctex("bsForest", 512, 512, (g, r) => {
  g.fillStyle = "#6e6e6e"; g.fillRect(0, 0, 512, 512);
  // crowns in clumps, small and large, each its own shade: lit on top, a soft shade under it
  for (let c = 0; c < 70; c++) { const cx = r() * 512, cy = r() * 512, n = 3 + Math.floor(r() * 6), tone = 0.7 + 0.6 * r();
    for (let i = 0; i < n; i++) { const x = cx + (r() - 0.5) * 70, y = cy + (r() - 0.5) * 50, s = 10 + r() * 22, k = tone * (0.85 + 0.3 * r());
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        g.fillStyle = "rgba(40,40,40,0.25)"; g.beginPath(); g.ellipse(x + dx + s * 0.1, y + dy + s * 0.18, s, s * 0.85, 0, 0, 6.3); g.fill();
        const v = Math.min(235, Math.round(150 * k)); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x + dx, y + dy, s * 0.9, s * 0.78, 0, 0, 6.3); g.fill();
        g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.ellipse(x + dx - s * 0.2, y + dy - s * 0.25, s * 0.5, s * 0.32, 0, 0, 6.3); g.fill(); } } }
});

/** a house window: pale sky glass shading to slate, a glare streak, white sash bars and frame (never a black box) */
export const bsWindowTex = () => ctex("bsWindow", 256, 352, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 352); gr.addColorStop(0, "#b4cad6"); gr.addColorStop(0.55, "#7d93a2"); gr.addColorStop(1, "#66798a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 352);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(30, 352); g.lineTo(120, 0); g.lineTo(160, 0); g.lineTo(70, 352); g.closePath(); g.fill();
  g.fillStyle = "#f2eee4"; g.fillRect(0, 0, 256, 20); g.fillRect(0, 332, 256, 20); g.fillRect(0, 0, 20, 352); g.fillRect(236, 0, 20, 352); g.fillRect(120, 0, 16, 352); g.fillRect(0, 168, 256, 16);
  g.strokeStyle = "rgba(40,30,24,0.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 349);
});

/** clapboard siding, neutral light grey so a material colour tints it true (blue-grey, ochre, white): four boards a tile
 *  (one metre), each with a shadow line under its lap and a faint grain */
export const clapTex = () => ctex("bsClapboard", 256, 256, (g, r) => {
  g.fillStyle = "#e6e6e6"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 4; k++) { const y = k * 64;
    const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, "#f4f4f4"); gr.addColorStop(0.85, "#dadada"); gr.addColorStop(1, "#cfcfcf"); g.fillStyle = gr; g.fillRect(0, y, 256, 64);
    g.fillStyle = "rgba(60,60,60,0.45)"; g.fillRect(0, y + 59, 256, 5);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(120,120,120,${0.08 + 0.06 * r()})`; g.fillRect(r() * 256, y + 8 + r() * 44, 40 + r() * 120, 2); } }
});
