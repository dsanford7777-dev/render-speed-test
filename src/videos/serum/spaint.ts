// Painted textures for the Serum Run world: Arctic skies (night with stars and a faint aurora, a storm, the long blue
// dawn, a low winter day, dusk, a New York winter sky), packed snow and wind-blown sea ice, log walls, painted signs,
// and the wall-board pages (the telegram, the relay map, a newspaper, the museum card, the sideshow card).
import * as THREE from "three";
import { ctex } from "../bridge/paint";

const INK = "#1e1a22";
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "night" | "storm" | "dawn" | "day" | "dusk" | "city";
/** horizon colour per sky: fog and the sky's foot share it, so far snow melts into the sky */
export const HAZE: Record<SkyKind, string> = { night: "#2a3a5c", storm: "#5a6478", dawn: "#3a4a74", day: "#d8dee6", dusk: "#c8a6a0", city: "#b8bcc4" };
export const srSkyTex = (kind: SkyKind) => ctex("srSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 880;
  const pal: Record<SkyKind, [string, string]> = { night: ["#070c22", "#14204a"], storm: ["#2e3446", "#4a5266"], dawn: ["#0e1636", "#26386a"], day: ["#6e94c8", "#b4c8e0"], dusk: ["#2a3a6a", "#a68aa4"], city: ["#8a94a6", "#aab2be"] };
  const [a, b] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, HAZE[kind]); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  if (kind === "night" || kind === "dawn") for (let i = 0; i < (kind === "night" ? 900 : 380); i++) { const y = r() * 700, s = r() > 0.94 ? 3 : 1.6; g.fillStyle = `rgba(255,255,255,${(0.3 + 0.65 * r() * (1 - y / 900)).toFixed(2)})`; g.fillRect(r() * W, y, s, s); }
  if (kind === "night") for (let k = 0; k < 3; k++) { g.save(); g.globalCompositeOperation = "lighter"; for (let x = 0; x < W; x += 3) { const y0 = 300 + 110 * Math.sin(x * 0.003 + k * 1.7) + 34 * Math.sin(x * 0.011 + k), h = 190 + 70 * Math.sin(x * 0.006 + k * 2.1);
      const gg = g.createLinearGradient(0, y0 - h, 0, y0); gg.addColorStop(0, "rgba(60,200,140,0)"); gg.addColorStop(0.8, `rgba(80,220,160,${(0.13 - k * 0.03).toFixed(2)})`); gg.addColorStop(1, "rgba(80,220,160,0)"); g.fillStyle = gg; g.fillRect(x, y0 - h, 3, h); } g.restore(); }
  if (kind === "dawn") { const gg = g.createLinearGradient(0, HZ - 260, 0, HZ); gg.addColorStop(0, "rgba(120,140,200,0)"); gg.addColorStop(1, "rgba(150,160,210,0.55)"); g.fillStyle = gg; g.fillRect(0, HZ - 260, W, 260); }
  if (kind === "dusk" || kind === "day") { const gg = g.createLinearGradient(0, HZ - 300, 0, HZ); gg.addColorStop(0, "rgba(255,200,170,0)"); gg.addColorStop(1, kind === "dusk" ? "rgba(255,170,130,0.75)" : "rgba(255,226,200,0.55)"); g.fillStyle = gg; g.fillRect(0, HZ - 300, W, 300); }
  const n = kind === "storm" ? 40 : kind === "city" ? 30 : kind === "day" ? 10 : kind === "dusk" ? 14 : 0;
  for (let i = 0; i < n; i++) { const x = r() * W, y = 120 + r() * 560, w = 220 + r() * 480;
    for (let k = 0; k < 6; k++) { g.fillStyle = kind === "storm" ? (k % 2 ? "rgba(110,118,136,0.5)" : "rgba(40,46,62,0.45)") : kind === "city" ? (k % 2 ? "rgba(200,204,212,0.55)" : "rgba(150,156,168,0.45)") : kind === "dusk" ? (k % 2 ? "rgba(255,190,170,0.5)" : "rgba(130,110,150,0.4)") : (k % 2 ? "rgba(255,255,255,0.6)" : "rgba(214,224,240,0.45)");
      const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 34, rx = w * (0.3 + 0.3 * r()), ry = 14 + r() * 26;
      for (const sh of [-W, 0, W]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  g.fillStyle = HAZE[kind]; g.fillRect(0, HZ - 2, W, H - HZ + 2);
});

/** wind-packed snow: drift ripples, sastrugi streaks, sparkle; two scales */
export const snowTex = (key = "srSnow", base = "#e8eef6") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() > 0.5 ? "rgba(140,160,196,0.12)" : "rgba(255,255,255,0.24)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 90 + r() * 220, 26 + r() * 60, r() * 0.5 - 0.25, 0, 6.3); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 300; i++) { const x = r() * 1024, y = r() * 1024, l = 40 + r() * 140, a = -0.15 + r() * 0.3;
    g.lineWidth = 5 + r() * 6; g.strokeStyle = "rgba(110,130,170,0.2)"; g.beginPath(); g.moveTo(x, y + 4); g.quadraticCurveTo(x + l * 0.5, y + 4 - 8 * r(), x + l * Math.cos(a), y + 4 + l * Math.sin(a)); g.stroke();
    g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 8 * r(), x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  for (let i = 0; i < 3400; i++) { g.fillStyle = r() > 0.7 ? "rgba(255,255,255,0.95)" : "rgba(120,140,180,0.24)"; const s = 1 + r() * 2.5; g.fillRect(r() * 1024, r() * 1024, s, s); }
});
/** the packed sled trail: runner grooves and paw prints in darker trodden snow */
export const trailTex = () => ctex("srTrail", 512, 1024, (g, r) => {
  g.clearRect(0, 0, 512, 1024);
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "rgba(176,186,206,0)"); gr.addColorStop(0.2, "rgba(176,186,206,0.75)"); gr.addColorStop(0.8, "rgba(176,186,206,0.75)"); gr.addColorStop(1, "rgba(176,186,206,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  for (const x of [196, 316]) { g.fillStyle = "rgba(120,132,160,0.6)"; g.fillRect(x - 6, 0, 12, 1024); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(x + 6, 0, 3, 1024); }
  for (let i = 0; i < 520; i++) { const x = 120 + r() * 272, y = r() * 1024; g.fillStyle = "rgba(110,122,150,0.42)"; g.beginPath(); g.ellipse(x, y, 7, 9, 0, 0, 6.3); g.fill(); for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x - 6 + k * 6, y - 11, 2.6, 3.2, 0, 0, 6.3); g.fill(); } }
});
/** sea ice: wind-polished grey-blue patches, snow lying in streaks, hairline cracks, two scales */
export const iceTex = () => ctex("srIce", 1024, 1024, (g, r) => {
  g.fillStyle = "#dbe5ee"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,160,190,0.28)" : "rgba(160,190,214,0.24)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 60 + r() * 180, 30 + r() * 90, r() * 3, 0, 6.3); g.fill(); }
  g.lineCap = "round";
  for (let i = 0; i < 200; i++) { const x = r() * 1024, y = r() * 1024, l = 60 + r() * 160; g.lineWidth = 6 + r() * 10; g.strokeStyle = "rgba(255,255,255,0.65)"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 10, x + l, y + 4 * r()); g.stroke(); }
  for (let i = 0; i < 26; i++) { let x = r() * 1024, y = r() * 1024; g.strokeStyle = "rgba(60,90,120,0.45)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (r() - 0.5) * 60; y += 14 + r() * 26; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = r() > 0.6 ? "rgba(255,255,255,0.9)" : "rgba(80,110,140,0.2)"; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
});
/** pack ice seen across its top (an overlay on the snow): pans of wind-swept bare ice, the cracks (leads) between them
 *  frozen over dark, a rim of white rubble along each crack. Mostly see-through: the snow sheet shows between */
export const packIceTex = () => ctex("srPackIce", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { g.fillStyle = r() > 0.5 ? "rgba(150,186,214,0.42)" : "rgba(176,204,226,0.36)"; g.beginPath(); const x = r() * 1024, y = r() * 1024, n = 7; for (let k = 0; k < n; k++) { const a2 = (k / n) * 6.283, d = 50 + r() * 110; g.lineTo(x + Math.cos(a2) * d * 1.6, y + Math.sin(a2) * d * 0.7); } g.closePath(); g.fill(); }
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 16; i++) { let x = r() * 1024, y = r() * 1024; const pts: [number, number][] = [[x, y]]; const dir = r() * 6.283; for (let k = 0; k < 12; k++) { x += Math.cos(dir + (r() - 0.5) * 1.6) * (30 + r() * 50); y += Math.sin(dir + (r() - 0.5) * 1.6) * (30 + r() * 50); pts.push([x, y]); }
    const line = (w: number, c: string, dy = 0) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py + dy) : g.moveTo(px, py + dy))); g.stroke(); };
    line(13, "rgba(255,255,255,0.8)", -3); line(6, "rgba(62,96,128,0.7)"); line(2, "rgba(30,56,84,0.75)", 1); }
});
/** the edge of a floe seen from the side: blue-green ice with layers */
export const iceEdgeTex = () => ctex("srIceEdge", 512, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#f2f6fa"); gr.addColorStop(0.18, "#b8d8e4"); gr.addColorStop(1, "#4a8aa0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(255,255,255,${(0.2 + 0.3 * r()).toFixed(2)})`; g.lineWidth = 2 + r() * 3; const y = 40 + r() * 200; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + (r() - 0.5) * 8); g.stroke(); }
});
/** squared spruce logs with chinking, knots, the ends darker */
export const logTex = (key = "srLog", base = "#8a6a4a") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = "#d8ccb4"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) { const gr = g.createLinearGradient(0, y, 0, y + 58); gr.addColorStop(0, base); gr.addColorStop(0.5, "#a8865e"); gr.addColorStop(1, "#5a4230"); g.fillStyle = gr; g.fillRect(0, y + 3, 1024, 56);
    for (let i = 0; i < 10; i++) { g.strokeStyle = "rgba(60,40,26,0.35)"; g.lineWidth = 1.5; const yy = y + 10 + r() * 40; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, yy + (r() - 0.5) * 4); g.stroke(); }
    for (let k = 0; k < 3; k++) { g.fillStyle = "rgba(60,36,20,0.55)"; g.beginPath(); g.ellipse(r() * 1024, y + 30, 8, 6, 0, 0, 6.3); g.fill(); } }
});
/** clapboard (Nome's false fronts): painted boards with shadow lines and weathering */
export const boardsTex = (key: string, col: string) => ctex("srBoards_" + key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, y + 28, 512, 4); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y, 512, 3); }
  for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(40,30,20,0.1)"; g.fillRect(r() * 512, r() * 512, 20 + r() * 60, 2 + r() * 3); }
});
/** a painted shop sign: big letters on a board with a dark border (wide: the sign's width / height) */
export const signTex = (s: string, bg = "#2a3a4a", fg = "#f4ead0", wide = 4) => ctex("srSign_" + s + bg, 256 * wide, 256, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256 * wide, 256); for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 256 * wide, r() * 256, 30, 3); }
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, 256 * wide - 28, 228);
  let size = 150; g.font = `900 ${size}px Montserrat, sans-serif`; while (g.measureText(s).width > 256 * wide - 80 && size > 40) { size -= 6; g.font = `900 ${size}px Montserrat, sans-serif`; }
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 128 * wide, 134);
});
/** a lit window at night: warm glass, four panes, a curtain */
export const winTex = (lit: boolean) => ctex("srWin" + (lit ? "L" : "D"), 128, 192, (g) => {
  g.fillStyle = lit ? "#ffcf7a" : "#26304a"; g.fillRect(0, 0, 128, 192);
  if (lit) { const gr = g.createRadialGradient(64, 96, 10, 64, 96, 110); gr.addColorStop(0, "rgba(255,240,200,0.9)"); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 192); g.fillStyle = "rgba(160,60,40,0.55)"; g.fillRect(0, 0, 28, 192); }
  g.fillStyle = "#3a2a20"; g.fillRect(0, 0, 128, 10); g.fillRect(0, 182, 128, 10); g.fillRect(0, 0, 10, 192); g.fillRect(118, 0, 10, 192); g.fillRect(59, 0, 10, 192); g.fillRect(0, 92, 128, 8);
});
/** a skyline backdrop for the park: winter towers in haze */
export const skylineTex = () => ctex("srSkyline", 2048, 512, (g, r) => {
  g.clearRect(0, 0, 2048, 512);
  for (let layer = 0; layer < 2; layer++) { let x = 0; while (x < 2048) { const w = 60 + r() * 140, h = (layer ? 160 : 240) + r() * (layer ? 200 : 260); g.fillStyle = layer ? "#9aa2b0" : "#b4bac4"; g.fillRect(x, 512 - h, w, h);
      g.fillStyle = layer ? "rgba(60,66,80,0.35)" : "rgba(90,96,110,0.25)"; for (let yy = 512 - h + 14; yy < 500; yy += 22) for (let xx = x + 8; xx < x + w - 10; xx += 16) if (r() > 0.25) g.fillRect(xx, yy, 8, 12);
      if (r() > 0.75) { g.fillStyle = layer ? "#9aa2b0" : "#b4bac4"; g.beginPath(); g.moveTo(x + w * 0.3, 512 - h); g.lineTo(x + w * 0.5, 512 - h - 70); g.lineTo(x + w * 0.7, 512 - h); g.fill(); }
      x += w + (layer ? 4 : 16); } }
});

// ---------------- wall-board pages ----------------
export type Page = "telegram" | "route" | "paper" | "togo" | "balto" | "show" | "crate" | "bones";
const paper = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, base = "#ece2c6") => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,90,40,0.05)" : "rgba(255,255,255,0.08)"; g.fillRect(r() * w, r() * h, 3, 3); } };
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = INK, align: CanvasTextAlign = "center", font = "900") => { g.fillStyle = col; g.font = `${font} ${size}px Montserrat, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y); };
const cols = (g: CanvasRenderingContext2D, x0: number, y0: number, n: number, w: number, rows: number, dy = 30) => { for (let k = 0; k < n; k++) for (let i = 0; i < rows; i++) { g.fillStyle = "rgba(40,36,30,0.42)"; g.fillRect(x0 + k * (w + 40), y0 + i * dy, w - ((i * 37 + k * 11) % 3) * 26, 11); } };

// ---- the relay route (map units: x = west longitude, y = latitude) ----
/** towns on the route, in order from the railhead; the leg each musher of note ran is in LEGS */
export const TOWNS: { n: string; lon: number; lat: number; show?: boolean }[] = [
  { n: "Nenana", lon: 149.09, lat: 64.56, show: true }, { n: "Tanana", lon: 152.08, lat: 65.17 }, { n: "Ruby", lon: 155.49, lat: 64.74 }, { n: "Galena", lon: 156.93, lat: 64.74 },
  { n: "Nulato", lon: 158.10, lat: 64.72, show: true }, { n: "Kaltag", lon: 158.72, lat: 64.33 }, { n: "Unalakleet", lon: 160.79, lat: 63.88 }, { n: "Shaktoolik", lon: 161.18, lat: 64.36, show: true },
  { n: "Isaac's Point", lon: 162.1, lat: 64.73 }, { n: "Golovin", lon: 163.03, lat: 64.55, show: true }, { n: "Bluff", lon: 163.6, lat: 64.6 }, { n: "Safety", lon: 164.72, lat: 64.49 }, { n: "Nome", lon: 165.41, lat: 64.52, show: true },
];
/** Norton Sound's shore (lon, lat) from Nome round to below Unalakleet; the sea lies south and west of it */
export const SHORE: [number, number][] = [[166.6, 64.62], [165.41, 64.49], [164.72, 64.46], [164.0, 64.53], [163.6, 64.56], [163.03, 64.5], [162.5, 64.58], [162.06, 64.68], [161.6, 64.8], [161.15, 64.94], [160.9, 64.82], [161.05, 64.6], [161.2, 64.36], [161.0, 64.1], [160.79, 63.86], [161.2, 63.6], [162.0, 63.48], [162.4, 63.2], [163.5, 63.05], [166.6, 63.0]];
/** the Yukon from Tanana down past Nulato and Kaltag (it turns south to the sea off the map) */
export const YUKON: [number, number][] = [[149.5, 64.9], [150.6, 65.1], [152.08, 65.17], [153.6, 64.95], [155.49, 64.74], [156.93, 64.74], [158.1, 64.72], [158.72, 64.33], [159.2, 63.6], [159.4, 62.9]];
export const mapXY = (lon: number, lat: number, W: number, H: number): [number, number] => { const x0 = 167, x1 = 148.4, y0 = 65.55, y1 = 62.9; return [((x0 - lon) / (x0 - x1)) * W, ((y0 - lat) / (y0 - y1)) * H]; };

export const boardTex = (kind: Page) => ctex("srBoard_" + kind, 1300, 830, (g, r) => {
  if (kind === "telegram") { paper(g, r, 1300, 830, "#efe6cc");
    g.fillStyle = "#c8a04a"; g.fillRect(0, 0, 1300, 120); txt(g, "WESTERN UNION · TELEGRAM", 650, 62, 58, "#2a1e12");
    txt(g, "NOME ALASKA  JAN 1925", 650, 168, 34, "#4a3a28", "center", "700");
    txt(g, "AN EPIDEMIC OF DIPHTHERIA IS", 650, 290, 58, "#1e1a22", "center", "800"); txt(g, "ALMOST INEVITABLE HERE STOP", 650, 370, 58, "#1e1a22", "center", "800");
    g.fillStyle = "#fff4c0"; g.fillRect(80, 430, 1140, 220); g.strokeStyle = "#a81e1e"; g.lineWidth = 8; g.strokeRect(80, 430, 1140, 220);
    txt(g, "URGENT NEED OF", 650, 492, 68, "#a81e1e"); txt(g, "1,000,000 UNITS OF ANTITOXIN", 650, 590, 66, "#a81e1e");
    txt(g, "WELCH", 1100, 730, 56, "#1e1a22"); return; }
  if (kind === "route") { const W = 1300, H = 830;
    g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, W, H);
    // the sea (Norton Sound and the Bering Sea) to the south-west of the shore
    g.fillStyle = "#8fb6cc"; g.beginPath(); SHORE.forEach(([lo, la], i) => { const [x, y] = mapXY(lo, la, W, H); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.lineTo(0, H); g.lineTo(0, 0); g.closePath(); g.fill();
    g.strokeStyle = "#4a6a80"; g.lineWidth = 5; g.beginPath(); SHORE.forEach(([lo, la], i) => { const [x, y] = mapXY(lo, la, W, H); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
    g.strokeStyle = "#6a9ab4"; g.lineWidth = 8; g.beginPath(); YUKON.forEach(([lo, la], i) => { const [x, y] = mapXY(lo, la, W, H); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
    txt(g, "NORTON SOUND", ...mapXY(163.6, 63.9, W, H), 40, "#2a4a62"); txt(g, "YUKON RIVER", ...mapXY(153.9, 65.32, W, H), 30, "#2a5a7a", "center", "800");
    // the relay line, then the two legs this story is about drawn over it
    const line = (a: number, b: number, col: string, w: number, dash: number[] = []) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.lineCap = "round"; g.beginPath(); for (let i = a; i <= b; i++) { const [x, y] = mapXY(TOWNS[i].lon, TOWNS[i].lat, W, H); if (i === a) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); g.setLineDash([]); };
    line(0, 12, "#a81e1e", 10, [26, 16]);
    for (const t of TOWNS) { const [x, y] = mapXY(t.lon, t.lat, W, H); g.fillStyle = "#1e1a22"; g.beginPath(); g.arc(x, y, t.show ? 12 : 7, 0, 6.3); g.fill(); }
    for (const t of TOWNS.filter((q) => q.show)) { const [x, y] = mapXY(t.lon, t.lat, W, H); const up = t.n === "Shaktoolik" ? 46 : -40, dx = t.n === "Nome" ? 40 : t.n === "Nenana" ? -40 : 0; txt(g, t.n.toUpperCase(), x + dx, y + up, 36, "#1e1a22"); }
    txt(g, "674 MILES", 860, 760, 64, "#a81e1e"); return; }
  if (kind === "paper") { paper(g, r, 1300, 830, "#ece6d4");
    txt(g, "THE DAILY STAR", 650, 74, 78); g.fillStyle = INK; g.fillRect(60, 124, 1180, 6); g.fillRect(60, 138, 1180, 2);
    txt(g, "FEBRUARY 3, 1925", 650, 166, 30, "#3a3228", "center", "700");
    g.fillStyle = "#fff6c8"; g.fillRect(70, 200, 1160, 250); g.strokeStyle = "#a81e1e"; g.lineWidth = 8; g.strokeRect(70, 200, 1160, 250);
    txt(g, "DOG HERO BALTO", 650, 268, 88, "#a81e1e"); txt(g, "SAVES NOME!", 650, 380, 88, "#a81e1e");
    // a photo box: the team on Front Street (drawn simply)
    g.fillStyle = "#3a3a40"; g.fillRect(90, 480, 520, 300); g.fillStyle = "#e8e4dc"; g.fillRect(110, 700, 480, 60); g.fillStyle = "#1e1c20"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(170 + i * 64, 690, 24, 14, 0, 0, 6.3); g.fill(); }
    txt(g, "BALTO", 350, 530, 40, "#f2ece0"); cols(g, 660, 500, 2, 260, 9); return; }
  if (kind === "togo") { g.fillStyle = "#26303a"; g.fillRect(0, 0, 1300, 830); g.strokeStyle = "#c8a45a"; g.lineWidth = 14; g.strokeRect(24, 24, 1252, 782);
    txt(g, "TOGO", 650, 200, 200, "#f2e6c8"); txt(g, "1913 – 1929", 650, 340, 56, "#c8a45a", "center", "800");
    txt(g, "LEAD DOG, 1925 SERUM RUN", 650, 470, 56, "#f2e6c8", "center", "800"); txt(g, "261 MILES", 650, 600, 110, "#ffd166"); return; }
  if (kind === "balto") { g.fillStyle = "#2a2a2e"; g.fillRect(0, 0, 1300, 830); g.strokeStyle = "#c8a45a"; g.lineWidth = 14; g.strokeRect(24, 24, 1252, 782);
    txt(g, "BALTO", 650, 220, 200, "#f2e6c8"); txt(g, "LEAD DOG, LAST LEG", 650, 400, 64, "#f2e6c8", "center", "800"); txt(g, "55 MILES", 650, 560, 120, "#ffd166"); return; }
  if (kind === "show") { g.fillStyle = "#6a1e1e"; g.fillRect(0, 0, 1300, 830); g.strokeStyle = "#f2c84a"; g.lineWidth = 18; g.strokeRect(30, 30, 1240, 770);
    txt(g, "SEE THE HERO DOGS", 650, 210, 92, "#f2c84a"); txt(g, "OF NOME!", 650, 340, 110, "#f2e6c8"); txt(g, "10¢", 650, 560, 220, "#f2c84a"); return; }
  if (kind === "crate") { g.fillStyle = "#b08a5a"; g.fillRect(0, 0, 1300, 830); for (let y = 0; y < 830; y += 104) { g.fillStyle = "rgba(60,40,20,0.35)"; g.fillRect(0, y, 1300, 6); }
    g.fillStyle = "#f4ecd8"; g.fillRect(250, 210, 800, 420); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(250, 210, 800, 420);
    txt(g, "TO: FAIRBANKS, ALASKA", 650, 300, 56, INK); txt(g, "FROM: YALE PEABODY", 650, 390, 48, INK, "center", "800"); txt(g, "“TOGO”", 650, 520, 110, "#a81e1e"); return; }
  // bones: the museum label for the skeleton
  g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 1300, 830); g.strokeStyle = "#2a2a2e"; g.lineWidth = 12; g.strokeRect(24, 24, 1252, 782);
  txt(g, "TOGO", 650, 230, 180, "#1e1a22"); txt(g, "HOME IN ALASKA", 650, 420, 90, "#a81e1e"); txt(g, "2026", 650, 600, 110, "#2a4a6a");
});
/** a newspaper held in a hand */
export const cardTex = () => ctex("srCardNews", 512, 384, (g, r) => {
  g.clearRect(0, 0, 512, 384); paper(g, r, 512, 384, "#ece6d4"); txt(g, "DAILY STAR", 256, 46, 50); g.fillStyle = INK; g.fillRect(24, 84, 464, 5); txt(g, "BALTO!", 256, 134, 70, "#a81e1e"); cols(g, 30, 186, 2, 206, 6, 26); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 504, 376);
});
