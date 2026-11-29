// Painted textures for the Lost Dutchman world: desert skies (day, dusk, the 1891 storm, today), the desert ground,
// the volcanic rock of Superstition Mountain, adobe, the paved road, gold ore, and the wall-board pages (the Chronicle
// story of 1895, Julia's map, the volcano cross-section).
import * as THREE from "three";
import { ctex } from "../bridge/paint";

const INK = "#1e1a22";
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "day" | "dusk" | "storm" | "today" | "canyon";
/** a sky all round: gradient, clouds, far desert ranges low on the horizon (they sit behind the real terrain) */
export const ldSkyTex = (kind: SkyKind) => ctex("ldSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const pal: Record<SkyKind, [string, string, string]> = { day: ["#2f6cc0", "#7fb2e6", "#e8e4d6"], today: ["#3574c4", "#88b8e8", "#ece6d8"], canyon: ["#2f6cc0", "#82b4e6", "#ead8c0"],
    dusk: ["#2a3a7a", "#d0785a", "#ffc070"], storm: ["#4a4e5e", "#6e7282", "#9a9aa2"] };
  const [a, b, c] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  const n = kind === "storm" ? 40 : kind === "dusk" ? 14 : 9;
  for (let i = 0; i < n; i++) { const x = r() * W, y = (kind === "storm" ? 40 : 160) + r() * (kind === "storm" ? 520 : 380), w = 180 + r() * 380;
    for (let k = 0; k < 6; k++) { g.fillStyle = kind === "dusk" ? (k % 2 ? "rgba(255,180,130,0.55)" : "rgba(170,100,140,0.45)") : kind === "storm" ? (k % 2 ? "rgba(120,124,138,0.8)" : "rgba(80,84,98,0.7)") : (k % 2 ? "rgba(255,255,255,0.6)" : "rgba(222,230,240,0.45)");
      const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 14 + r() * 22;
      for (const sh of [-W, 0, W]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  if (kind === "storm") { g.strokeStyle = "rgba(200,205,215,0.18)"; g.lineWidth = 2; for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * HZ; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 40); g.stroke(); } }
  // far ranges: jagged desert mountains, violet-blue with distance
  const ridge = (y0: number, amp: number, nn: number, col: string, seed: number) => {
    const pts: [number, number][] = []; for (let k = 0; k <= nn; k++) { const x = (k / nn) * W, s = Math.sin(k * 1.3 + seed) * 0.5 + Math.sin(k * 0.47 + seed * 2) * 0.35 + (r() - 0.5) * 0.3; pts.push([x, y0 - amp * (0.35 + 0.65 * Math.abs(s))]); }
    pts[nn][1] = pts[0][1];
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); g.fill(); };
  const far = kind === "dusk" ? "#7a5a7a" : kind === "storm" ? "#6a6c78" : "#9a8aa6", near = kind === "dusk" ? "#5a4258" : kind === "storm" ? "#5a5a64" : "#8a7a8a";
  ridge(HZ - 6, 120, 44, far, 1.7); ridge(HZ + 18, 70, 60, near, 4.4);
  g.fillStyle = near; g.fillRect(0, HZ + 16, W, H - HZ - 16);
});

/** desert ground: tan grit with pebbles, darker patches, a few dry twigs */
export const desertTex = () => ctex("ldDesert", 1024, 1024, (g, r) => {
  g.fillStyle = "#b89a72"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "rgba(150,112,76,0.18)" : "rgba(220,196,160,0.18)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 30 + r() * 80, r() * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 7000; i++) { const v = r(); g.fillStyle = v > 0.66 ? "rgba(90,66,46,0.5)" : v > 0.33 ? "rgba(238,222,196,0.5)" : "rgba(160,110,80,0.45)"; const s = 1.5 + r() * 4; g.fillRect(r() * 1024, r() * 1024, s, s); }
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, s = 4 + r() * 10, c = 110 + Math.round(r() * 80);
    g.fillStyle = `rgb(${c},${Math.round(c * 0.84)},${Math.round(c * 0.7)})`; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 6.3); g.fill(); g.strokeStyle = "rgba(50,36,26,0.5)"; g.lineWidth = 1.5; g.stroke(); }
});
/** the volcanic rock of the mountain: welded tuff in tan, ochre and rust bands, vertical joints, grey-green lichen */
export const tuffTex = () => ctex("ldTuff", 1024, 1024, (g, r) => {
  g.fillStyle = "#86705e"; g.fillRect(0, 0, 1024, 1024);
  // horizontal ledges (the ash beds), warm and cool in turn
  for (let y = 0; y < 1024; y += 4) { const k = 0.5 + 0.5 * Math.sin(y * 0.011 + 1.3) * Math.sin(y * 0.0043); g.fillStyle = `rgba(${120 + 50 * k},${96 + 34 * k},${80 + 22 * k},0.28)`; g.fillRect(0, y, 1024, 4); }
  // columns: vertical joints with a lit edge, slightly wandering
  for (let i = 0; i < 46; i++) { let x = r() * 1024; const w = 3 + r() * 6; g.lineWidth = w; g.strokeStyle = "rgba(42,30,24,0.62)"; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 1024; y += 64) { x += (r() - 0.5) * 8; g.lineTo(x, y); } g.stroke();
    g.lineWidth = 3; g.strokeStyle = "rgba(236,212,180,0.32)"; g.beginPath(); g.moveTo(x + w, 0); g.lineTo(x + w, 1024); g.stroke(); }
  // blocks within the columns
  for (let i = 0; i < 700; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 26, c = 110 + Math.round(r() * 80);
    g.fillStyle = `rgba(${c},${Math.round(c * 0.82)},${Math.round(c * 0.68)},0.55)`; g.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28 + r() * 0.5; g.lineTo(x + Math.cos(a) * s * (0.6 + 0.5 * r()), y + Math.sin(a) * s * 1.6 * (0.6 + 0.5 * r())); } g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,28,22,0.35)"; g.lineWidth = 2; g.stroke(); }
  // desert varnish: dark streaks running down from the ledges
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, h = 80 + r() * 260, w = 6 + r() * 18; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(46,30,24,0.55)"); gr.addColorStop(1, "rgba(46,30,24,0)"); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  // lichen: grey-green and orange flecks
  for (let i = 0; i < 520; i++) { g.fillStyle = r() > 0.35 ? "rgba(150,168,120,0.55)" : "rgba(214,150,60,0.5)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 9, 0, 6.3); g.fill(); }
});
/** adobe plaster: warm brown mud with darker drip marks at the base, cracks, patches where the bricks show */
export const adobeTex = (key = "ldAdobe", base = "#b98a62") => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,240,210,0.08)" : "rgba(80,50,30,0.08)"; const s = 2 + r() * 6; g.fillRect(r() * 1024, r() * 1024, s, s); }
  for (let i = 0; i < 10; i++) { const x = r() * 900, y = r() * 900, w = 60 + r() * 110, h = 40 + r() * 70; g.fillStyle = "rgba(120,80,50,0.35)"; g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(70,44,28,0.5)"; g.lineWidth = 3; for (let yy = y; yy < y + h; yy += 22) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); } }
  g.strokeStyle = "rgba(60,36,22,0.45)"; g.lineWidth = 2.5; for (let i = 0; i < 26; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 50; y += 10 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  const gr = g.createLinearGradient(0, 760, 0, 1024); gr.addColorStop(0, "rgba(80,50,30,0)"); gr.addColorStop(1, "rgba(80,50,30,0.45)"); g.fillStyle = gr; g.fillRect(0, 760, 1024, 264);
});
/** the paved road (today): grey asphalt, a yellow centre line along u, cracks */
export const roadTex = () => ctex("ldRoad", 1024, 256, (g, r) => {
  g.fillStyle = "#5a5a5e"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.1)"; g.fillRect(r() * 1024, r() * 256, 2, 2); }
  g.fillStyle = "#e8c23a"; g.fillRect(0, 118, 1024, 8); g.fillRect(0, 132, 1024, 8);
  g.fillStyle = "#ecebe6"; g.fillRect(0, 14, 1024, 6); g.fillRect(0, 236, 1024, 6);
  g.strokeStyle = "rgba(20,20,22,0.5)"; g.lineWidth = 2; for (let i = 0; i < 12; i++) { let x = r() * 1024, y = 30 + r() * 190; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += 10 + r() * 30; y += (r() - 0.5) * 20; g.lineTo(x, y); } g.stroke(); }
});
/** gold ore: white quartz with gold flecks and rust */
export const oreTex = () => ctex("ldOre", 512, 512, (g, r) => {
  g.fillStyle = "#e8e2d4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "rgba(160,110,70,0.35)" : "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 14, 0, 6.3); g.fill(); }
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, s = 3 + r() * 9; g.fillStyle = r() > 0.4 ? "#f2c234" : "#d89a1a"; g.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28 + r(); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); g.fill(); }
});

/** the wall board and the cards: "chronicle" (the 1895 story), "map" (Julia's map to the mine), "volcano" (the mountain
 *  is what's left of ancient volcanoes: no rich gold veins), "news" (a newspaper in a hand) */
export type Page = "chronicle" | "map" | "volcano" | "news";
const paper = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, base = "#ece2c6") => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,90,40,0.05)" : "rgba(255,255,255,0.08)"; g.fillRect(r() * w, r() * h, 3, 3); } };
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = INK, align: CanvasTextAlign = "center", font = "900") => { g.fillStyle = col; g.font = `${font} ${size}px Montserrat, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y); };
const cols = (g: CanvasRenderingContext2D, x0: number, y0: number, n: number, w: number, rows: number, dy = 34) => { for (let k = 0; k < n; k++) for (let i = 0; i < rows; i++) { g.fillStyle = "rgba(40,36,30,0.42)"; g.fillRect(x0 + k * (w + 40), y0 + i * dy, w - ((i * 37 + k * 11) % 3) * 26, 12); } };
export const boardTex = (kind: Page) => ctex("ldBoard_" + kind, 1300, 830, (g, r) => {
  if (kind === "chronicle" || kind === "news") { paper(g, r, 1300, 830, "#ece6d4");
    txt(g, "SAN FRANCISCO CHRONICLE", 650, 78, 76, INK, "center", "900"); g.fillStyle = INK; g.fillRect(60, 130, 1180, 6); g.fillRect(60, 144, 1180, 2);
    txt(g, "SUNDAY, JANUARY 13, 1895", 650, 172, 28, "#3a3228", "center", "700");
    txt(g, "A MINE IN THE", 650, 270, 92, "#1e1a22"); txt(g, "SUPERSTITION MOUNTAINS", 650, 372, 80, "#a81e1e");
    txt(g, "The Half-Told Tale of an Old Miser", 650, 456, 40, "#3a3228", "center", "700");
    cols(g, 80, 520, 3, 340, 8); return; }
  if (kind === "map") { paper(g, r, 1300, 830, "#e6d8b4");
    // a hand-drawn map: the range, the Needle, a trail of dashes to an X; no real directions
    g.strokeStyle = "#3a2a1a"; g.lineWidth = 6; g.lineJoin = "round";
    for (let k = 0; k < 9; k++) { const x = 160 + k * 120, y = 380 + 60 * Math.sin(k * 1.3); g.beginPath(); g.moveTo(x - 70, y + 70); g.lineTo(x, y - 40 - 30 * (k % 2)); g.lineTo(x + 70, y + 70); g.stroke(); }
    g.beginPath(); g.moveTo(650, 360); g.lineTo(675, 170); g.lineTo(700, 360); g.stroke(); txt(g, "NEEDLE", 690, 120, 40, "#3a2a1a", "center", "700");
    g.setLineDash([22, 16]); g.strokeStyle = "#7a1a1a"; g.lineWidth = 8; g.beginPath(); g.moveTo(120, 760); g.bezierCurveTo(400, 700, 380, 560, 560, 520); g.bezierCurveTo(700, 490, 760, 600, 880, 560); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#c01e1e"; g.lineWidth = 16; g.beginPath(); g.moveTo(860, 520); g.lineTo(920, 600); g.moveTo(920, 520); g.lineTo(860, 600); g.stroke();
    txt(g, "THE MINE?", 1060, 560, 52, "#a81e1e"); txt(g, "PHOENIX", 200, 790, 34, "#3a2a1a", "center", "700");
    g.strokeStyle = "#5a4224"; g.lineWidth = 10; g.strokeRect(14, 14, 1272, 802); return; }
  // volcano: a cross-section: the mountain's outline on top, layers of hardened volcanic ash under it, the old volcano's
  // collapsed bowl (caldera) drawn dashed beneath; the note that this rock isn't where rich gold veins form
  g.fillStyle = "#f2ecdc"; g.fillRect(0, 0, 1300, 830);
  txt(g, "WHAT THE MOUNTAIN IS MADE OF", 650, 74, 54, INK);
  const top = (x: number) => 470 - 230 * Math.max(0, Math.min(1, (x - 330) / 110)) * Math.max(0, Math.min(1, (1000 - x) / 160)) + 10 * Math.sin(x * 0.09) * (x > 420 && x < 860 ? 1 : 0);
  const bands = ["#d8b07a", "#c08e62", "#e0c08a", "#b07e58", "#cc9a6a", "#a8765a"];
  for (let k = 0; k < 6; k++) { g.fillStyle = bands[k]; g.beginPath(); for (let x = 60; x <= 1240; x += 8) { const y = Math.max(top(x), 230 + k * 0) + k * 58; (x === 60 ? g.moveTo(x, y) : g.lineTo(x, y)); } g.lineTo(1240, 700); g.lineTo(60, 700); g.closePath(); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); for (let x = 60; x <= 1240; x += 8) (x === 60 ? g.moveTo(x, top(x)) : g.lineTo(x, top(x))); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(60, 200, 1180, 500);
  // the old volcano's bowl under it (dashed), with a little erupting cone icon
  g.setLineDash([22, 14]); g.strokeStyle = "#c0381e"; g.lineWidth = 9; g.beginPath(); g.ellipse(660, 520, 330, 150, 0, 0, Math.PI); g.stroke(); g.setLineDash([]);
  txt(g, "OLD VOLCANO", 660, 610, 46, "#a81e1e");
  txt(g, "LAYERS OF HARDENED ASH", 1000, 650, 30, INK, "center", "800");
  txt(g, "NOT WHERE RICH GOLD VEINS FORM", 650, 765, 50, "#a81e1e");
  g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 1288, 818);
});
