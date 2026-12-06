// Painted textures for the Wind River world: lodge covers, the sage flats, the map board's three pages, the reservation
// sign, the treaty paper (formTex). Skies come from the Dubois world (wySkyTex: the Wind River Range and the badlands).
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "battle" | "dusk" | "day";
/** a sky all round: gradient, clouds or smoke, a low band of far land on the horizon (it sits behind the real terrain) */
export const dsSkyTex = (kind: SkyKind) => ctex("dsSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const pal: Record<SkyKind, [string, string, string]> = { battle: ["#7f8894", "#b4b2a8", "#d8cdb8"], dusk: ["#5a3f6e", "#b4685c", "#f4b676"], day: ["#3f78c0", "#8fbbe6", "#e4edf2"] };
  const [a, b, c] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  const n = kind === "battle" ? 34 : 16;
  for (let i = 0; i < n; i++) { const x = r() * W, y = (kind === "battle" ? 60 : 140) + r() * 480, w = 160 + r() * 380;
    for (let k = 0; k < 6; k++) { g.fillStyle = kind === "dusk" ? (k % 2 ? "rgba(255,190,150,0.5)" : "rgba(150,110,150,0.4)") : kind === "battle" ? (k % 2 ? "rgba(214,208,196,0.6)" : "rgba(128,128,134,0.5)") : (k % 2 ? "rgba(255,255,255,0.6)" : "rgba(222,230,240,0.45)");
      const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 16 + r() * 22;
      for (const sh of [-W, 0, W]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  // far land: two low bands of hills (and, for the day sky, a tree line)
  const band = (y0: number, amp: number, k: number, col: string, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let i = 0; i <= k; i++) { const x = (i / k) * W, s = 0.5 + 0.25 * Math.sin(i * 0.9 + seed) + 0.25 * Math.sin(i * 0.37 + seed * 2.1); g.lineTo(x, y0 - amp * (i === k ? 0.5 + 0.25 * Math.sin(seed) + 0.25 * Math.sin(seed * 2.1) : s)); }
    g.lineTo(W, H); g.closePath(); g.fill(); };
  const far = kind === "battle" ? "#8f9690" : kind === "dusk" ? "#5a4a66" : "#7f93aa", near = kind === "battle" ? "#727a66" : kind === "dusk" ? "#3c3448" : "#5f7a5a";
  band(HZ - 6, 46, 48, far, 1.7); band(HZ + 16, 30, 64, near, 4.4);
  g.fillStyle = near; g.fillRect(0, HZ + 14, W, H - HZ - 14);
});

/** the United States flag of 1912-1959: 48 stars in six rows of eight */
export const flag48Tex = () => ctex("dsFlag48", 760, 400, (g) => {
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f2ec" : "#b3262b"; g.fillRect(0, (k * 400) / 13, 760, 400 / 13 + 1); }
  g.fillStyle = "#27386e"; g.fillRect(0, 0, 304, (400 * 7) / 13);
  g.fillStyle = "#ffffff"; for (let row = 0; row < 6; row++) for (let i = 0; i < 8; i++) { const cx = 21 + i * 37.5, cy = 20 + row * 35; g.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + (q * Math.PI) / 5, rr = q % 2 ? 4.2 : 10; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); }
});

/** a cargo net: knotted rope squares on a clear ground (alpha-tested) */
export const netTex = () => ctex("dsNet", 512, 1024, (g) => {
  g.clearRect(0, 0, 512, 1024); g.lineCap = "round";
  for (const [col, lw] of [["#3a2c1c", 15], ["#c9ad76", 9]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = lw;
    for (let i = 0; i <= 6; i++) { const x = 16 + i * 80; g.beginPath(); for (let y = 0; y <= 1024; y += 32) g.lineTo(x + 5 * Math.sin(y * 0.031 + i), y); g.stroke(); }
    for (let j = 0; j <= 12; j++) { const y = 14 + j * 83; g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + 7 * Math.sin(x * 0.04 + j * 1.3)); g.stroke(); } }
});

/** churned, shelled earth: brown mud with darker scorch and pale coral grit */
export const mudTex = () => ctex("dsMud2", 1024, 1024, (g, r) => {
  g.fillStyle = "#857258"; g.fillRect(0, 0, 1024, 1024);
  // soft, broad stains only: hard round blotches read as a leopard pattern when the camera is close to the ground
  for (let i = 0; i < 520; i++) { const x = r() * 1024, y = r() * 1024, s = 30 + r() * 120, k = r(); g.fillStyle = k < 0.4 ? `rgba(70,58,44,${0.03 + 0.05 * r()})` : k < 0.75 ? `rgba(150,134,104,${0.03 + 0.05 * r()})` : `rgba(196,186,160,${0.03 + 0.045 * r()})`;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * (0.4 + 0.5 * r()), r() * 3, 0, 6.3); g.fill(); } }
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,32,24,0.3)" : "rgba(214,204,180,0.34)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  // clods and stones: small, with a dark underside
  for (let i = 0; i < 420; i++) { const x = r() * 1024, y = r() * 1024, s = 3 + r() * 6; g.fillStyle = "rgba(46,36,28,0.4)"; g.beginPath(); g.ellipse(x, y + s * 0.4, s, s * 0.6, 0, 0, 6.3); g.fill(); g.fillStyle = "rgba(176,160,128,0.75)"; g.beginPath(); g.ellipse(x, y, s, s * 0.6, 0, 0, 6.3); g.fill(); }
});

/** mown lawn: an even green with soft mottling (the blades of bridge/grass.ts stand on it) */
export const lawnTex = () => ctex("dsLawn", 1024, 1024, (g, r) => {
  g.fillStyle = "#4c8a34"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2200; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 40; g.fillStyle = r() < 0.5 ? `rgba(60,120,40,${0.12 + 0.14 * r()})` : `rgba(110,160,60,${0.1 + 0.12 * r()})`;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } }
});

/** a typed Army form lying on a desk */
export const formTex = () => ctex("dsForm", 512, 640, (g, r) => {
  g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, 512, 640); g.strokeStyle = "#1e1a22"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
  g.fillStyle = "#1e1a22"; g.fillRect(60, 50, 392, 26);
  for (let k = 0; k < 16; k++) { g.fillStyle = "rgba(30,26,34,0.75)"; g.fillRect(50, 120 + k * 30, 220 + r() * 190, 9); }
});

/** weathered coral limestone for the escarpment and its rocks: pale, mottled and pitted. No ruled strata, no crack
 *  lines and no streaks (on a big face they read as wallpaper, torn paper and straw). */
export const coralTex = (key = "dsCoralRock3", base = "#b7ab92") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  const wrap = (x: number, y: number, draw: (x: number, y: number) => void) => { for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) draw(x + dx, y + dy); };
  // broad light and dark patches
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, rx = 70 + r() * 190, ry = 40 + r() * 110, a = r() * 3; g.fillStyle = r() < 0.5 ? `rgba(255,244,220,${0.05 + 0.07 * r()})` : `rgba(74,60,44,${0.05 + 0.08 * r()})`;
    wrap(x, y, (X, Y) => { g.beginPath(); g.ellipse(X, Y, rx, ry, a, 0, 6.3); g.fill(); }); }
  // pits and pocks: a dark hollow with a pale lip under it
  for (let i = 0; i < 1500; i++) { const x = r() * 1024, y = r() * 1024, s = 2.5 + r() * r() * 13, a = r() * 3, k = 0.14 + 0.22 * r();
    wrap(x, y, (X, Y) => { g.fillStyle = `rgba(250,242,224,${k * 0.6})`; g.beginPath(); g.ellipse(X, Y + s * 0.35, s, s * 0.6, a, 0, 6.3); g.fill(); g.fillStyle = `rgba(58,46,36,${k})`; g.beginPath(); g.ellipse(X, Y, s, s * 0.6, a, 0, 6.3); g.fill(); }); }
  // fine grit
  for (let i = 0; i < 6000; i++) { g.fillStyle = r() < 0.5 ? "rgba(48,38,30,0.22)" : "rgba(246,238,220,0.3)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 2, 2 + r() * 2); }
});


/** a lodge cover: pale hide or canvas, darker with smoke toward the top, seams running down it (wraps round the cone) */
export const tipiTex = (key: string, base: string) => ctex("wrTipi_" + key, 1024, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4a3c30"); gr.addColorStop(0.16, "#8a7458"); gr.addColorStop(0.4, base); gr.addColorStop(1, base); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,246,226,0.07)" : "rgba(90,66,40,0.07)"; const x = r() * 1024, y = 120 + r() * 392, rx = 30 + r() * 90, ry = 16 + r() * 50; for (const dx of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y, rx, ry, 0, 0, 6.3); g.fill(); } }
  g.strokeStyle = "rgba(96,72,46,0.35)"; g.lineWidth = 3; for (let k = 0; k < 8; k++) { const x = (k + 0.5) * 128; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 512); g.stroke(); }
  // a band of earth-red near the foot (plain painted trim, no symbols)
  g.fillStyle = "rgba(150,70,48,0.55)"; g.fillRect(0, 452, 1024, 22);
});

/** the sage flats: dry grass and grey-green sage, tiling */
export const sageTex = () => ctex("wrSage", 1024, 1024, (g, r) => {
  g.fillStyle = "#7f8a50"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 38, q = r(); g.fillStyle = q < 0.4 ? `rgba(150,150,90,${0.1 + 0.14 * r()})` : q < 0.75 ? `rgba(86,112,62,${0.12 + 0.14 * r()})` : `rgba(176,160,110,${0.08 + 0.12 * r()})`;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } }
});

export type PageKind = "where" | "both" | "half";
/** the reservation's outline on the board (canvas px; a simplified shape, the river through it) */
const RES: [number, number][] = [[330, 250], [640, 210], [960, 250], [1010, 470], [900, 640], [560, 660], [360, 560]];
/** the map board (1300 x 880):
 *  where: the northern plains with no reservation drawn for the Arapaho: a question mark
 *  both:  the Shoshone reservation striped in two colours: both nations treated as owners of all of it
 *  half:  the same, with what the court found: a one-half interest taken */
export const boardTex = (kind: PageKind) => ctex("wrBoard_" + kind, 1300, 880, (g, r) => {
  oldPaper(g, r, 1300, 880);
  g.strokeStyle = "#3a2a1c"; g.lineWidth = 8; g.strokeRect(24, 24, 1252, 832);
  const BLUE = "#3f6fa8", RED = "#b8472e";
  if (kind === "where") {
    fitText(g, "PROMISED IN 1868", 650, 104, 76, 1100, "#2a1f16");
    // a few rivers and a far range, no borders anywhere
    g.strokeStyle = "rgba(60,90,130,0.6)"; g.lineWidth = 7; for (let k = 0; k < 4; k++) { g.beginPath(); let x = 120 + k * 300, y = 200; g.moveTo(x, y); for (let q = 0; q < 9; q++) { x += 30 + r() * 50; y += 40 + r() * 40; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = "rgba(90,70,50,0.5)"; for (let k = 0; k < 12; k++) { const x = 160 + k * 86, y = 240 + 30 * Math.sin(k * 1.9); g.beginPath(); g.moveTo(x - 28, y + 30); g.lineTo(x, y - 22); g.lineTo(x + 28, y + 30); g.closePath(); g.fill(); }
    fitText(g, "?", 650, 520, 420, 600, RED); fitText(g, "an Arapaho reservation: no place named", 650, 790, 50, 1150, "#2a1f16", undefined, "400");
    return;
  }
  fitText(g, "SHOSHONE RESERVATION", 650, 104, 76, 1150, "#2a1f16");
  // the reservation: striped in both nations' colours (an undivided share: all of it, held together)
  g.save(); g.beginPath(); RES.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  for (let k = -20; k < 40; k++) { g.fillStyle = k % 2 ? BLUE : RED; g.beginPath(); g.moveTo(k * 46, 880); g.lineTo(k * 46 + 46, 880); g.lineTo(k * 46 + 486, 0); g.lineTo(k * 46 + 440, 0); g.closePath(); g.fill(); }
  g.fillStyle = "rgba(240,226,196,0.28)"; g.fillRect(0, 0, 1300, 880); g.restore();
  g.strokeStyle = "#2a1f16"; g.lineWidth = 9; g.beginPath(); RES.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
  // the Wind River through it
  g.strokeStyle = "#e8f0f6"; g.lineWidth = 12; g.beginPath(); g.moveTo(350, 300); g.bezierCurveTo(520, 380, 640, 420, 760, 470); g.bezierCurveTo(860, 510, 900, 560, 880, 640); g.stroke();
  // the key, under the map (never on it)
  const key = (x: number, col: string, s: string) => { g.fillStyle = col; g.fillRect(x, 716, 62, 62); g.strokeStyle = "#2a1f16"; g.lineWidth = 5; g.strokeRect(x, 716, 62, 62); g.font = "700 54px Georgia, 'DejaVu Serif', serif"; g.fillStyle = "#2a1f16"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(s, x + 82, 748); };
  if (kind === "both") { key(150, BLUE, "SHOSHONE"); key(700, RED, "ARAPAHO"); }
  else { fitText(g, "A ONE-HALF INTEREST, TAKEN 1878", 650, 748, 62, 1150, RED); }
});

/** the reservation sign's board: two lines of white letters on dark green */
export const signTex = (kind: "old" | "new") => ctex("wrSign_" + kind, 1024, 420, (g) => {
  g.fillStyle = "#2f5a3c"; g.fillRect(0, 0, 1024, 420); g.strokeStyle = "#f4efe0"; g.lineWidth = 12; g.strokeRect(18, 18, 988, 384);
  fitText(g, kind === "old" ? "SHOSHONE" : "WIND RIVER", 512, 150, 150, 900, "#f4efe0", "Georgia, 'DejaVu Serif', serif");
  fitText(g, "RESERVATION", 512, 300, 96, 900, "#f4efe0", "Georgia, 'DejaVu Serif', serif");
});

// =====================================================================================================================
// The Day of Two Noons: clock faces, shop signs, the sky over a flat Midwestern town, the wall-board pages, paper props
/** a station clock's face: white enamel, black minute ticks, bold hour bars, Roman XII / III / VI / IX */
export const clockFaceTex = () => ctex("nnClockFace", 512, 512, (g) => {
  g.fillStyle = "#f6f1e2"; g.beginPath(); g.arc(256, 256, 256, 0, 6.3); g.fill();
  g.strokeStyle = "#17131a"; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 244, 0, 6.3); g.stroke();
  for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2, big = k % 5 === 0, r0 = big ? 176 : 212, r1 = 230; g.lineWidth = big ? 20 : 6; g.beginPath(); g.moveTo(256 + r0 * Math.sin(a), 256 - r0 * Math.cos(a)); g.lineTo(256 + r1 * Math.sin(a), 256 - r1 * Math.cos(a)); g.stroke(); }
  g.fillStyle = "#17131a"; g.font = "700 74px Georgia, 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("XII", 256, 122); g.fillText("VI", 256, 394); g.fillText("III", 392, 258); g.fillText("IX", 120, 258);
});
/** a painted shop or station sign: light letters on a dark board */
export const nameTex = (text: string, bg = "#2a2a34", fg = "#f4e7c0") => ctex("nnName_" + text + bg, 1024, 220, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 220); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 996, 192);
  fitText(g, text, 512, 112, 130, 920, fg, "Georgia, 'DejaVu Serif', serif");
});
/** the sky all round: a clear blue day with a few flat-bottomed clouds, a pale band and a far, low line of roofs and trees at the horizon */
export const nnSkyTex = (kind: "day" | "today") => ctex("nnSky_" + kind, 2048, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); const top = kind === "day" ? "#4f8fd0" : "#4a8ad6";
  gr.addColorStop(0, top); gr.addColorStop(0.55, "#9cc6ea"); gr.addColorStop(0.74, "#dfe9ee"); gr.addColorStop(0.75, "#b9b7a4"); gr.addColorStop(1, "#b9b7a4"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 16; k++) { const x = r() * 2048, y = 300 + r() * 330, w = 150 + r() * 240;
    for (const dx of [-2048, 0, 2048]) { g.fillStyle = "rgba(255,255,255,0.86)"; for (let q = 0; q < 7; q++) { g.beginPath(); g.ellipse(x + dx + (q - 3) * w * 0.14, y - Math.sin((q / 6) * Math.PI) * w * 0.1, w * 0.17, w * 0.085, 0, 0, 6.3); g.fill(); } g.fillStyle = "rgba(214,224,238,0.9)"; g.fillRect(x + dx - w * 0.5, y + w * 0.035, w, w * 0.035); } }
  // the far edge of town: a soft, low band of roofs (never tall enough to sit behind a head)
  for (let x = 0; x < 2048; x += 22) { const h = 6 + r() * 12; g.fillStyle = `rgba(${120 + r() * 30},${118 + r() * 24},${122 + r() * 20},0.55)`; g.fillRect(x, 768 - h, 22, h + 2); }
});
/** the outline of the United States with the Maritimes (board px, a simplified shape) */
const USA: [number, number][] = [[140, 230], [560, 225], [700, 250], [760, 300], [820, 270], [880, 300], [960, 250], [1040, 200], [1120, 180], [1170, 215], [1110, 255], [1060, 300], [1010, 380], [980, 450], [950, 520], [960, 600], [985, 680], [950, 690], [920, 610], [840, 600], [760, 620], [700, 610], [640, 680], [590, 640], [540, 560], [440, 560], [330, 520], [230, 480], [170, 380], [150, 300]];
const usa = (g: CanvasRenderingContext2D) => { g.beginPath(); USA.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
/** a small clock drawn on a board at (x, y), radius rr, showing h:m */
const miniClock = (g: CanvasRenderingContext2D, x: number, y: number, rr: number, h: number, m: number, rim = "#17131a") => {
  g.fillStyle = "#f6f1e2"; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill(); g.strokeStyle = rim; g.lineWidth = rr * 0.12; g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.lineWidth = rr * 0.07; g.beginPath(); g.moveTo(x + rr * 0.72 * Math.sin(a), y - rr * 0.72 * Math.cos(a)); g.lineTo(x + rr * 0.88 * Math.sin(a), y - rr * 0.88 * Math.cos(a)); g.stroke(); }
  const am = (m / 60) * Math.PI * 2, ah = (((h % 12) + m / 60) / 12) * Math.PI * 2; g.lineCap = "round";
  g.lineWidth = rr * 0.13; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr * 0.48 * Math.sin(ah), y - rr * 0.48 * Math.cos(ah)); g.stroke();
  g.lineWidth = rr * 0.09; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr * 0.76 * Math.sin(am), y - rr * 0.76 * Math.cos(am)); g.stroke(); g.lineCap = "butt";
};
export type NnPage = "cities" | "two" | "zones" | "act";
/** the wall board (1300 x 880):
 *  cities: the country with a dot at each city and its own local time when it is noon in Chicago (4 minutes a degree)
 *  two:    two big clocks: CHICAGO 12:00 and PITTSBURGH 12:31
 *  zones:  Allen's plan: five bands, one hour apart
 *  act:    the Standard Time Act, March 19, 1918 */
export const nnBoardTex = (kind: NnPage) => ctex("nnBoard_" + kind, 1300, 880, (g, r) => {
  oldPaper(g, r, 1300, 880);
  g.strokeStyle = "#3a2a1c"; g.lineWidth = 8; g.strokeRect(24, 24, 1252, 832);
  const INK = "#2a1f16", RED = "#b8472e";
  if (kind === "two") {
    miniClock(g, 350, 400, 230, 12, 0); miniClock(g, 950, 400, 230, 12, 31);
    fitText(g, "CHICAGO", 350, 716, 84, 520, INK); fitText(g, "PITTSBURGH", 950, 716, 84, 520, INK);
    fitText(g, "12:00", 350, 800, 76, 400, RED); fitText(g, "12:31", 950, 800, 76, 400, RED); fitText(g, "THE SAME MOMENT", 650, 96, 70, 1100, INK);
    return;
  }
  if (kind === "act") {
    fitText(g, "SIXTY-FIFTH CONGRESS", 650, 150, 60, 1000, INK, undefined, "400"); g.fillStyle = INK; g.fillRect(250, 205, 800, 6);
    fitText(g, "STANDARD", 650, 330, 170, 1100, INK); fitText(g, "TIME ACT", 650, 500, 170, 1100, INK);
    g.fillStyle = INK; g.fillRect(250, 610, 800, 6); fitText(g, "MARCH 19, 1918", 650, 716, 96, 1000, RED);
    return;
  }
  if (kind === "cities") {
    fitText(g, "NOON IN CHICAGO", 650, 104, 76, 1100, INK);
    g.fillStyle = "rgba(196,170,120,0.55)"; usa(g); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; usa(g); g.stroke();
    // each city's own sun time at that moment: [x, y, label, label dx, label dy]
    const C: [number, number, string, number, number][] = [[742, 352, "12:00", -6, -44], [240, 400, "9:41", 20, 52], [470, 400, "10:51", 0, -44], [628, 374, "11:27", -10, 52], [716, 440, "11:50", -30, 52], [868, 420, "12:13", 6, 52], [905, 322, "12:31", -10, -44], [1018, 330, "12:55", 60, 50], [1062, 262, "1:06", 84, -6]];
    for (const [x, y, s, dx, dy] of C) { g.fillStyle = s === "12:00" ? RED : INK; g.beginPath(); g.arc(x, y, 13, 0, 6.3); g.fill(); g.font = "700 44px Georgia, 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 9; g.strokeStyle = "rgba(240,228,200,0.95)"; g.strokeText(s, x + dx, y + dy); g.fillText(s, x + dx, y + dy); }
    fitText(g, "every city on its own sun time", 650, 790, 50, 1150, INK, undefined, "400");
    return;
  }
  fitText(g, "STANDARD TIME, 1883", 650, 104, 76, 1150, INK);
  const X = [0, 330, 560, 860, 1080, 1300], COL = ["#c9884a", "#6f9a5a", "#4f7fb0", "#b8574a", "#8a6aa8"], NAME = ["PACIFIC", "MOUNTAIN", "CENTRAL", "EASTERN", "INTERCOLONIAL"];
  g.save(); usa(g); g.clip(); for (let k = 0; k < 5; k++) { g.fillStyle = COL[k]; g.fillRect(X[k], 0, X[k + 1] - X[k], 880); } g.fillStyle = "rgba(240,226,196,0.22)"; g.fillRect(0, 0, 1300, 880); g.restore();
  g.strokeStyle = INK; g.lineWidth = 8; usa(g); g.stroke();
  // each zone's hour, on its band; the key under the map
  const HR = ["9", "10", "11", "12", "1"], MX = [240, 446, 706, 962, 1124], MY = [370, 400, 420, 380, 216];
  for (let k = 0; k < 5; k++) { g.font = `700 ${k === 4 ? 46 : 88}px Georgia, 'DejaVu Serif', serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeStyle = "rgba(240,228,200,0.9)"; g.strokeText(HR[k], MX[k], MY[k]); g.fillStyle = INK; g.fillText(HR[k], MX[k], MY[k]); }
  for (let k = 0; k < 5; k++) { const x = 70 + k * 236; g.fillStyle = COL[k]; g.fillRect(x, 742, 40, 40); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, 742, 40, 40); g.font = `700 ${k === 4 ? 21 : 25}px Georgia, 'DejaVu Serif', serif`; g.fillStyle = INK; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(NAME[k], x + 50, 763); }
  void NAME;
});
/** a folded newspaper held up: a masthead, a headline, grey columns */
export const newsTex = () => ctex("nnNews", 512, 640, (g, r) => {
  g.fillStyle = "#ece4cc"; g.fillRect(0, 0, 512, 640); g.strokeStyle = "#1e1a22"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 624);
  fitText(g, "THE SENTINEL", 256, 66, 62, 440, "#1e1a22", "Georgia, 'DejaVu Serif', serif"); g.fillStyle = "#1e1a22"; g.fillRect(30, 108, 452, 6);
  fitText(g, "RAILROAD TIME", 256, 170, 54, 440, "#1e1a22");
  for (let c = 0; c < 3; c++) for (let k = 0; k < 20; k++) { g.fillStyle = "rgba(30,26,34,0.6)"; g.fillRect(34 + c * 152, 230 + k * 19, 100 + r() * 36, 7); }
});
/** a pocket watch: a gold case with a ring, a white dial showing a few minutes past twelve */
export const watchTex = () => ctex("nnWatch", 256, 320, (g) => {
  g.strokeStyle = "#8a6a1e"; g.lineWidth = 14; g.beginPath(); g.arc(128, 40, 24, 0, 6.3); g.stroke();
  g.fillStyle = "#d8a93a"; g.beginPath(); g.arc(128, 190, 118, 0, 6.3); g.fill(); g.strokeStyle = "#17131a"; g.lineWidth = 10; g.stroke();
  miniClock(g, 128, 190, 92, 12, 9);
});
/** a phone held up today: a dark slab, the time on its screen */
export const phoneTex = () => ctex("nnPhone", 256, 480, (g) => {
  g.fillStyle = "#17151a"; g.beginPath(); (g as CanvasRenderingContext2D & { roundRect: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect(6, 6, 244, 468, 36); g.fill();
  g.fillStyle = "#2a4a7a"; g.fillRect(22, 40, 212, 400); fitText(g, "12:00", 128, 200, 84, 196, "#ffffff");
});
