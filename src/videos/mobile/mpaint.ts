// Painted textures for the Mobile Bay world: hazy Gulf skies (the morning of the battle, the gun smoke, today), sand and
// sea bed, the fort's brick, ship timber, copper sheathing, the ratlines of the shrouds, tarred torpedo kegs, foam, and
// the wall-board pages (the New Orleans paper of Aug 18, 1864; the 1878 book; the recruiting poster; the plaque).
import * as THREE from "three";
import { ctex } from "../bridge/paint";

const INK = "#1e1a22";
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "morn" | "smoke" | "today";
/** horizon haze per sky: the fog and the sky's foot share it, so far water melts into the sky */
export const HAZE: Record<SkyKind, string> = { morn: "#e6d8c4", smoke: "#cfc6b8", today: "#dfe8ee" };
/** a sky all round: gradient down to the haze, clouds, a low far shore on the horizon */
export const mbSkyTex = (kind: SkyKind) => ctex("mbSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const pal: Record<SkyKind, [string, string]> = { morn: ["#5f8fc8", "#bcd2e4"], smoke: ["#7c8ea6", "#b8bcc0"], today: ["#3574c4", "#9cc4ea"] };
  const [a, b] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, HAZE[kind]); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  const n = kind === "smoke" ? 22 : 12;
  for (let i = 0; i < n; i++) { const x = r() * W, y = 180 + r() * 420, w = 200 + r() * 420;
    for (let k = 0; k < 7; k++) { g.fillStyle = kind === "morn" ? (k % 2 ? "rgba(255,244,226,0.62)" : "rgba(236,214,196,0.42)") : kind === "smoke" ? (k % 2 ? "rgba(214,208,198,0.6)" : "rgba(160,160,164,0.45)") : (k % 2 ? "rgba(255,255,255,0.66)" : "rgba(222,232,244,0.45)");
      const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 34, rx = w * (0.3 + 0.3 * r()), ry = 14 + r() * 24;
      for (const sh of [-W, 0, W]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  g.fillStyle = HAZE[kind]; g.fillRect(0, HZ - 2, W, H - HZ + 2);
});

/** beach sand: pale, with shell flecks and wind ripples */
export const sandTex = () => ctex("mbSand", 1024, 1024, (g, r) => {
  g.fillStyle = "#e6d8b8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() > 0.5 ? "rgba(190,168,128,0.16)" : "rgba(250,244,226,0.2)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 140, 20 + r() * 50, r() * 0.6, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(170,146,106,0.28)"; g.lineWidth = 3; for (let y = 0; y < 1024; y += 22) { g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 6 * Math.sin(x * 0.03 + y * 0.2) + 4 * r()); g.stroke(); }
  for (let i = 0; i < 5000; i++) { const v = r(); g.fillStyle = v > 0.7 ? "rgba(120,96,66,0.4)" : v > 0.35 ? "rgba(255,252,240,0.55)" : "rgba(200,170,130,0.4)"; const s = 1.5 + r() * 3; g.fillRect(r() * 1024, r() * 1024, s, s); }
});
/** red-brown brick, salt-stained (the fort) */
export const fortBrickTex = () => ctex("mbBrick", 1024, 1024, (g, r) => {
  g.fillStyle = "#6a4a3e"; g.fillRect(0, 0, 1024, 1024);
  const bw = 64, bh = 26; for (let row = 0; row * bh < 1024; row++) for (let c = -1; c * bw < 1024; c++) { const x = c * bw + (row % 2) * bw / 2, y = row * bh, k = 0.8 + 0.4 * r();
    g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(78 * k)},${Math.round(58 * k)})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 600, h = 120 + r() * 380, w = 20 + r() * 60; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(236,226,206,0.34)"); gr.addColorStop(1, "rgba(236,226,206,0)"); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  const gr = g.createLinearGradient(0, 760, 0, 1024); gr.addColorStop(0, "rgba(40,30,26,0)"); gr.addColorStop(1, "rgba(40,30,26,0.4)"); g.fillStyle = gr; g.fillRect(0, 760, 1024, 264);
});
/** a wooden hull's side: tarred black planking along u, seams, wear */
export const hullTex = (key: string, base: string, seam: string) => ctex("mbHull_" + key, 1024, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)"; g.fillRect(0, y, 1024, 32); g.fillStyle = seam; g.fillRect(0, y, 1024, 3);
    for (let k = 0; k < 5; k++) { const x = r() * 1024; g.fillRect(x, y, 3, 32); } }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.14)"; g.fillRect(r() * 1024, r() * 512, 20 + r() * 60, 2); }
});
/** copper sheathing below the waterline: plates, green streaks */
export const copperTex = () => ctex("mbCopper", 1024, 512, (g, r) => {
  g.fillStyle = "#8a5a3a"; g.fillRect(0, 0, 1024, 512);
  for (let row = 0; row < 8; row++) for (let c = -1; c < 9; c++) { const x = c * 128 + (row % 2) * 64, y = row * 64, k = 0.8 + 0.4 * r(); g.fillStyle = `rgb(${Math.round(160 * k)},${Math.round(100 * k)},${Math.round(62 * k)})`; g.fillRect(x + 2, y + 2, 124, 60); }
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 512, h = 40 + r() * 160; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(96,170,140,0.5)"); gr.addColorStop(1, "rgba(96,170,140,0)"); g.fillStyle = gr; g.fillRect(x, y, 10 + r() * 30, h); }
});
/** riveted iron plate (the monitors, the ram) */
export const plateTex = (key: string, base: string) => ctex("mbPlate_" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 128) for (let x = 0; x < 1024; x += 256) { const xo = x + ((y / 128) % 2) * 128, k = r(); g.fillStyle = k > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.1)"; g.fillRect(xo, y, 256, 128); g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 3; g.strokeRect(xo, y, 256, 128);
    g.fillStyle = "rgba(210,210,220,0.35)"; for (let i = 12; i < 256; i += 26) { g.beginPath(); g.arc(xo + i, y + 10, 3.2, 0, 6.3); g.fill(); g.beginPath(); g.arc(xo + i, y + 118, 3.2, 0, 6.3); g.fill(); } }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, h = 60 + r() * 220; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(150,84,50,0.45)"); gr.addColorStop(1, "rgba(150,84,50,0)"); g.fillStyle = gr; g.fillRect(x, y, 8 + r() * 22, h); }
});
/** the shrouds: tarred ropes fanning up to the top, ratlines across them. Drawn on a rectangle; the quad narrows at the top. */
export const ratlineTex = () => ctex("mbRatlines2", 512, 1024, (g) => {
  g.clearRect(0, 0, 512, 1024); g.strokeStyle = "#2a221c"; g.lineCap = "round";
  g.lineWidth = 9; for (let k = 0; k < 6; k++) { const x = 16 + k * 96; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = "#3a3026"; for (let y = 20; y < 1024; y += 34) { g.beginPath(); g.moveTo(16, y); g.lineTo(496, y); g.stroke(); }
});
/** a tarred torpedo keg: dark staves, iron hoops */
export const kegTex = () => ctex("mbKeg2", 512, 256, (g, r) => {
  g.fillStyle = "#4a3a2c"; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 21) { g.fillStyle = r() > 0.5 ? "rgba(120,90,60,0.25)" : "rgba(0,0,0,0.25)"; g.fillRect(0, y, 512, 19); }
  g.fillStyle = "#9a9288"; for (const x of [60, 180, 320, 440]) g.fillRect(x, 0, 16, 256);
  for (let i = 0; i < 200; i++) { g.fillStyle = "rgba(180,170,150,0.2)"; g.fillRect(r() * 512, r() * 256, 12, 2); }
});
/** foam along a waterline: white, broken, see-through */
export const foamTex = () => ctex("mbFoam", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * r()})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 6.3); g.fill(); }
});
/** the underside of the sea seen from below: bright ripples on teal */
export const ceilTex = () => ctex("mbCeil", 1024, 1024, (g, r) => {
  g.fillStyle = "#6fb6b0"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(230,255,244,0.5)"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 260; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
});
/** the Stars and Stripes of 1864 (35 stars), bordered so it reads at phone size */
export const flag1864Tex = () => ctex("mbFlag1864", 512, 300, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#c9373a"; g.fillRect(0, (i * 300) / 13, 512, 300 / 13 + 1); }
  g.fillStyle = "#1f3f8f"; g.fillRect(0, 0, 220, 162); g.fillStyle = "#ffffff";
  for (let rw = 0; rw < 5; rw++) for (let c = 0; c < 7; c++) { g.beginPath(); g.arc(20 + c * 30, 18 + rw * 31, 7, 0, Math.PI * 2); g.fill(); }
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 502, 290);
});

// ---------------- the wall board and the hand cards ----------------
export type Page = "times" | "book" | "poster" | "plaque";
const paper = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, base = "#ece2c6") => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,90,40,0.05)" : "rgba(255,255,255,0.08)"; g.fillRect(r() * w, r() * h, 3, 3); } };
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = INK, align: CanvasTextAlign = "center", font = "900") => { g.fillStyle = col; g.font = `${font} ${size}px Montserrat, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y); };
const cols = (g: CanvasRenderingContext2D, x0: number, y0: number, n: number, w: number, rows: number, dy = 30) => { for (let k = 0; k < n; k++) for (let i = 0; i < rows; i++) { g.fillStyle = "rgba(40,36,30,0.42)"; g.fillRect(x0 + k * (w + 40), y0 + i * dy, w - ((i * 37 + k * 11) % 3) * 26, 11); } };
export const boardTex = (kind: Page) => ctex("mbBoard_" + kind, 1300, 830, (g, r) => {
  if (kind === "times") { paper(g, r, 1300, 830, "#ece6d4");
    // the New Orleans paper, thirteen days after the battle: what it printed him shouting
    txt(g, "THE NEW ORLEANS TIMES", 650, 74, 78); g.fillStyle = INK; g.fillRect(60, 124, 1180, 6); g.fillRect(60, 138, 1180, 2);
    txt(g, "AUGUST 18, 1864", 650, 166, 30, "#3a3228", "center", "700");
    txt(g, "THE FIGHT IN MOBILE BAY", 650, 240, 62, "#1e1a22");
    g.fillStyle = "#fff6c8"; g.fillRect(70, 292, 1160, 300); g.strokeStyle = "#a81e1e"; g.lineWidth = 8; g.strokeRect(70, 292, 1160, 300);
    txt(g, "“GIVE HER ONE BELL,", 650, 350, 68, "#a81e1e"); txt(g, "GIVE HER TWO BELLS,", 650, 442, 68, "#a81e1e"); txt(g, "GIVE HER EIGHT BELLS!”", 650, 534, 68, "#a81e1e");
    cols(g, 80, 630, 3, 340, 6); return; }
  if (kind === "book") { paper(g, r, 1300, 830, "#eadfc4");
    // the 1878 book where the famous words first appear in print
    g.strokeStyle = "#5a4224"; g.lineWidth = 8; g.strokeRect(40, 40, 1220, 750); g.lineWidth = 2; g.strokeRect(56, 56, 1188, 718);
    txt(g, "THE BATTLE OF MOBILE BAY", 650, 130, 70, "#2a2018"); txt(g, "BY COMMODORE FOXHALL A. PARKER", 650, 204, 34, "#4a3a28", "center", "700");
    txt(g, "BOSTON · 1878", 650, 256, 34, "#a81e1e", "center", "800");
    g.fillStyle = "#fff6c8"; g.fillRect(110, 320, 1080, 250); g.strokeStyle = "#a81e1e"; g.lineWidth = 8; g.strokeRect(110, 320, 1080, 250);
    txt(g, "“DAMN THE", 650, 392, 96, "#a81e1e"); txt(g, "TORPEDOES!”", 650, 498, 96, "#a81e1e");
    txt(g, "14 YEARS AFTER THE BATTLE", 650, 650, 54, "#2a2018"); txt(g, "no source given", 650, 718, 36, "#4a3a28", "center", "700"); return; }
  if (kind === "poster") {
    // a recruiting-poster look of our own: navy blue, a wooden ship in white, the slogan
    g.fillStyle = "#1c2e58"; g.fillRect(0, 0, 1300, 830); g.strokeStyle = "#f2e6c8"; g.lineWidth = 14; g.strokeRect(22, 22, 1256, 786);
    txt(g, "“DAMN THE TORPEDOES", 650, 140, 88, "#f2e6c8"); txt(g, "GO AHEAD!”", 650, 250, 104, "#ffd166");
    g.fillStyle = "#f2e6c8"; g.beginPath(); g.moveTo(330, 600); g.lineTo(980, 600); g.lineTo(920, 680); g.lineTo(390, 680); g.closePath(); g.fill();
    for (const [x, h] of [[470, 240], [650, 280], [830, 220]] as [number, number][]) { g.fillRect(x - 7, 600 - h, 14, h); g.fillRect(x - 90, 600 - h * 0.62, 180, 10); g.fillRect(x - 64, 600 - h * 0.86, 128, 8); }
    g.fillRect(560, 520, 34, 80);
    txt(g, "JOIN THE NAVY", 650, 754, 62, "#f2e6c8"); return; }
  // plaque: the line as everyone knows it, with the question
  g.fillStyle = "#3a2e22"; g.fillRect(0, 0, 1300, 830); g.strokeStyle = "#c8a45a"; g.lineWidth = 16; g.strokeRect(24, 24, 1252, 782);
  txt(g, "“DAMN THE TORPEDOES!", 650, 250, 88, "#e8c878"); txt(g, "FULL SPEED AHEAD!”", 650, 370, 88, "#e8c878");
  txt(g, "ADMIRAL DAVID G. FARRAGUT", 650, 520, 48, "#f2e6c8"); txt(g, "MOBILE BAY · AUGUST 5, 1864", 650, 590, 40, "#f2e6c8", "center", "700");
});
/** a newspaper in a hand, a book in a hand */
export const cardTex = (kind: "news" | "book") => ctex("mbCard_" + kind, 512, 384, (g, r) => {
  g.clearRect(0, 0, 512, 384);
  if (kind === "news") { paper(g, r, 512, 384, "#ece6d4"); txt(g, "THE TIMES", 256, 46, 54); g.fillStyle = INK; g.fillRect(24, 84, 464, 5); txt(g, "MOBILE BAY", 256, 130, 50, "#a81e1e"); cols(g, 30, 176, 2, 206, 7, 26); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 504, 376); return; }
  g.fillStyle = "#6a2a22"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#e8c878"; g.lineWidth = 10; g.strokeRect(22, 22, 468, 340); txt(g, "MOBILE BAY", 256, 150, 62, "#e8c878"); txt(g, "1878", 256, 250, 70, "#e8c878"); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 504, 376);
});
/** a word painted flat on the map beat: bold, outlined, see-through round it */
export const labelTex = (s: string, col: string) => ctex("mbLabel_" + s, 1280, 256, (g) => { g.clearRect(0, 0, 1280, 256); g.font = "900 150px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = col === "#1e1a22" ? "#ffffff" : INK; g.strokeText(s, 640, 132); g.fillStyle = col; g.fillText(s, 640, 132); });
