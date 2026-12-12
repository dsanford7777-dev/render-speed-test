// Painted textures for the John J. Clark world: the desert skies (midday, late afternoon), the room's signs and window, the
// papers people hold (the enlistment paper, the fever chart, the discharge, the route map), the park's marker and its
// entrance sign. Big lettering only where it must be read; body text is drawn as lines.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const SERIF = "Georgia, 'DejaVu Serif', serif", TIMES = "'Times New Roman', Georgia, serif";

/** the desert sky all round: gradient, a few soft clouds, two far grey-violet ranges with rounded crests (no spikes), the
 *  haze at the horizon. Drawn so its left/right edges meet (mirrored repeat) */
export const desertSkyTex = (kind: "day" | "late" | "today") => ctex("clSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 880;
  const [a, b, c] = kind === "late" ? ["#5a74a4", "#d6a884", "#f2cc98"] : kind === "today" ? ["#3c7cc6", "#92c0e6", "#eaeee8"] : ["#4a86c8", "#a2c8e6", "#f0ecdf"];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const x = 120 + r() * (W - 240), y = 150 + r() * 330, w = 120 + r() * 220; for (let k = 0; k < 5; k++) { g.fillStyle = kind === "late" ? (k % 2 ? "rgba(255,236,214,0.36)" : "rgba(250,220,196,0.28)") : (k % 2 ? "rgba(255,255,255,0.4)" : "rgba(236,240,246,0.3)"); g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.6, y + (r() - 0.5) * 22, w * (0.3 + 0.3 * r()), 12 + r() * 14, 0, 0, 6.3); g.fill(); } }
  const range = (y0: number, amp: number, col: string, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) { const u = (x / W) * Math.PI * 2, y = y0 - amp * (0.55 + 0.25 * Math.sin(u * 3 + seed) + 0.15 * Math.sin(u * 7 + seed * 2) + 0.05 * Math.sin(u * 13 + seed)); g.lineTo(x, y); }
    g.lineTo(W, H); g.closePath(); g.fill(); };
  range(HZ - 6, 120, kind === "late" ? "#a88c90" : "#aaa2b4", 1.3);
  range(HZ + 12, 74, kind === "late" ? "#a07c6e" : "#a28e88", 4.1);
  const gg = g.createLinearGradient(0, HZ - 70, 0, HZ + 40); gg.addColorStop(0, "rgba(240,232,220,0)"); gg.addColorStop(1, "rgba(240,230,216,0.55)"); g.fillStyle = gg; g.fillRect(0, HZ - 70, W, 110);
  g.fillStyle = kind === "late" ? "#b88a6a" : "#c09a78"; g.fillRect(0, HZ + 40, W, H - HZ - 40);
});

/** a painted sign board: a frame line, one or two lines of lettering */
export const signTex = (text: string, sub = "", bg = "#efe2c2", fg = "#2a1f16", w = 1536, h = 384) => ctex("clSign_" + text + sub + bg + w, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(18, 18, w - 36, h - 36);
  if (sub) { fitText(g, text, w / 2, h * 0.4, h * 0.34, w - 160, fg, SERIF, "700"); fitText(g, sub, w / 2, h * 0.74, h * 0.2, w - 200, fg, SERIF, "700"); }
  else fitText(g, text, w / 2, h / 2 + 4, h * 0.5, w - 140, fg, SERIF, "700");
});

/** a glazed window: sky-pale at the top, darker below, a glare streak, white sash bars and a frame */
export const windowTex = () => ctex("clWindow", 256, 288, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#a8c0d0"); gr.addColorStop(0.55, "#6a8090"); gr.addColorStop(1, "#4e6070"); g.fillStyle = gr; g.fillRect(0, 0, 256, 288);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(30, 288); g.lineTo(110, 0); g.lineTo(150, 0); g.lineTo(70, 288); g.closePath(); g.fill();
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 270, 256, 18); g.fillRect(0, 0, 18, 288); g.fillRect(238, 0, 18, 288); g.fillRect(120, 0, 16, 288); g.fillRect(0, 136, 256, 16);
  g.strokeStyle = "rgba(40,30,24,0.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 285);
});

/** the farmhouse window in a Canadian winter (Clark fix 5: "Born in Canada" read as any wooden room): a pale winter sky, deep
 *  snow on the ground, dark pines heavy with snow, flakes falling, the window's white bars over it */
export const winterWindowTex = () => ctex("clWinterWindow", 256, 288, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#c8d2dc"); gr.addColorStop(0.6, "#dde3ea"); gr.addColorStop(1, "#eef2f6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 288);
  // far snowy hills, then the pines: dark green triangles in tiers with snow on each tier's top edge
  g.fillStyle = "#e4e8ee"; g.beginPath(); g.moveTo(0, 170); g.quadraticCurveTo(90, 140, 170, 165); g.quadraticCurveTo(220, 150, 256, 160); g.lineTo(256, 288); g.lineTo(0, 288); g.fill();
  const pine = (x: number, base: number, h: number) => { const w = h * 0.42; g.fillStyle = "#5a3a26"; g.fillRect(x - 3, base - 8, 6, 10);
    for (let k = 0; k < 3; k++) { const top = base - h + k * h * 0.28, bot = top + h * 0.45, ww = w * (0.55 + k * 0.22);
      g.fillStyle = "#2e4a3a"; g.beginPath(); g.moveTo(x, top); g.lineTo(x + ww, bot); g.lineTo(x - ww, bot); g.closePath(); g.fill();
      g.fillStyle = "#f4f6f8"; g.beginPath(); g.moveTo(x, top); g.lineTo(x + ww * 0.55, top + h * 0.25); g.lineTo(x, top + h * 0.18); g.lineTo(x - ww * 0.55, top + h * 0.25); g.closePath(); g.fill(); } };
  pine(40, 200, 90); pine(205, 196, 100); pine(130, 178, 60); pine(92, 186, 50);
  g.fillStyle = "#f6f8fa"; g.fillRect(0, 196, 256, 92);
  g.fillStyle = "#dfe5ec"; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(r() * 256, 215 + r() * 60, 30 + r() * 30, 5, 0, 0, 6.3); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.95)"; for (let k = 0; k < 70; k++) { g.beginPath(); g.arc(r() * 256, r() * 200, 1.4 + r() * 2.2, 0, 6.3); g.fill(); }
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 270, 256, 18); g.fillRect(0, 0, 18, 288); g.fillRect(238, 0, 18, 288); g.fillRect(120, 0, 16, 288); g.fillRect(0, 136, 256, 16);
  g.fillStyle = "#ffffff"; g.fillRect(18, 252, 220, 18); g.fillRect(18, 120, 102, 16); g.fillRect(136, 120, 102, 16);
  g.strokeStyle = "rgba(40,30,24,0.6)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 253, 285);
});

/** a held paper: aged sheet, a big heading, a second line, ruled lines of writing, a signature */
const paper = (key: string, head: string, sub: string, extra?: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4eedc");
  fitText(g, head, 320, 96, 96, 560, "#2a1f16", TIMES, "900");
  fitText(g, sub, 320, 186, 50, 560, "#2a1f16", TIMES, "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 224, 540, 5);
  for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(60, 270 + k * 40, 360 + r() * 150, 8); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 660); g.bezierCurveTo(140, 600, 180, 700, 240, 640); g.bezierCurveTo(280, 610, 300, 680, 360, 650); g.stroke();
  g.fillStyle = "#2a1f16"; g.fillRect(70, 684, 320, 4);
  extra?.(g, r);
});
/** 1862: the enlistment paper (VOLUNTEER ENLISTMENT, STATE OF NEW YORK) */
export const enlistTex = () => paper("clEnlist", "ENLISTMENT", "NEW YORK VOLUNTEERS");
/** 1863: the discharge (HONORABLE DISCHARGE, the sergeant's name), with an eagle-blue seal */
export const dischargeTex = () => paper("clDischarge", "DISCHARGE", "SGT. JOHN J. CLARK", (g) => {
  g.fillStyle = "#2a3a6a"; g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = k % 2 ? 70 : 84; g.lineTo(510 + rr * Math.cos(a), 660 + rr * Math.sin(a)); } g.closePath(); g.fill();
  g.strokeStyle = "#f4eedc"; g.lineWidth = 5; g.beginPath(); g.arc(510, 660, 50, 0, 6.3); g.stroke(); });
/** the hospital's fever chart on a board: FEVER heading, a temperature line climbing across a grid */
export const chartTex = () => ctex("clChart", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4f0e2");
  fitText(g, "TYPHOID", 320, 92, 110, 560, "#2a1f16", TIMES, "900");
  fitText(g, "FEVER", 320, 192, 96, 520, "#c0302a", TIMES, "900");
  g.strokeStyle = "rgba(60,80,120,0.45)"; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(70, 250 + k * 52); g.lineTo(570, 250 + k * 52); g.stroke(); g.beginPath(); g.moveTo(70 + k * 62.5, 230); g.lineTo(70 + k * 62.5, 670); g.stroke(); }
  g.strokeStyle = "#c0302a"; g.lineWidth = 10; g.lineJoin = "round"; g.beginPath(); [560, 520, 470, 430, 360, 330, 300, 280, 270].forEach((y, k) => (k ? g.lineTo(70 + k * 62.5, y) : g.moveTo(70, y))); g.stroke();
});
/** 1915: Clark's route on a folded map: two towns joined by a dashed red line across the desert */
export const mapTex = () => ctex("clMap", 820, 640, (g, r) => {
  oldPaper(g, r, 820, 640, "#efe6cc");
  g.fillStyle = "rgba(190,160,110,0.35)"; g.beginPath(); g.moveTo(0, 640); g.bezierCurveTo(200, 520, 300, 300, 820, 240); g.lineTo(820, 640); g.closePath(); g.fill();
  // the state lines and the state names only (Clark review 2: city labels repeated the captions word for word)
  g.strokeStyle = "rgba(90,70,50,0.45)"; g.lineWidth = 5; g.setLineDash([16, 10]);
  g.beginPath(); g.moveTo(250, 0); g.lineTo(470, 640); g.stroke(); g.beginPath(); g.moveTo(620, 0); g.lineTo(620, 640); g.stroke(); g.setLineDash([]);
  const A: [number, number] = [130, 470], Bp: [number, number] = [700, 250];
  g.strokeStyle = "#c0302a"; g.lineWidth = 14; g.setLineDash([30, 22]); g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(330, 440, 560, 400, Bp[0], Bp[1]); g.stroke(); g.setLineDash([]);
  for (const p of [A, Bp]) { g.fillStyle = "#2a1f16"; g.beginPath(); g.arc(p[0], p[1], 24, 0, 6.3); g.fill(); }
  fitText(g, "CALIF.", 150, 300, 96, 210, "#2a1f16", TIMES, "900");
  fitText(g, "NEV.", 535, 600, 96, 150, "#2a1f16", TIMES, "900");
  fitText(g, "UTAH", 725, 470, 96, 160, "#2a1f16", TIMES, "900");
});
/** the park's marker: a brown routed board, IN MEMORY OF / SERGEANT JOHN J. CLARK in big cream letters, the story in lines below */
export const markerTex = () => ctex("clMarker", 1536, 980, (g, r) => {
  g.fillStyle = "#5a3a24"; g.fillRect(0, 0, 1536, 980);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(30,18,10,${(0.05 + 0.08 * r()).toFixed(2)})`; g.fillRect(0, r() * 980, 1536, 2 + r() * 4); }
  g.strokeStyle = "#e8d8b0"; g.lineWidth = 12; g.strokeRect(30, 30, 1476, 920);
  fitText(g, "IN MEMORY OF", 768, 150, 120, 1300, "#f0e2bc", SERIF, "900");
  fitText(g, "SERGEANT JOHN J. CLARK", 768, 300, 130, 1380, "#f0e2bc", SERIF, "900");
  g.fillStyle = "#e8d8b0"; g.fillRect(160, 375, 1216, 6);
  for (let k = 0; k < 9; k++) { g.fillStyle = "rgba(240,226,188,0.55)"; g.fillRect(120, 440 + k * 52, 1180 + (k === 8 ? -600 : r() * 110), 14); }
});
/** the park's entrance sign */
export const parkSignTex = () => ctex("clParkSign", 1536, 384, (g) => {
  g.fillStyle = "#5a3a24"; g.fillRect(0, 0, 1536, 384); g.strokeStyle = "#e8d8b0"; g.lineWidth = 12; g.strokeRect(22, 22, 1492, 340);
  fitText(g, "VALLEY OF FIRE", 768, 150, 150, 1380, "#f0e2bc", SERIF, "900");
  fitText(g, "STATE PARK", 768, 290, 96, 1000, "#f0e2bc", SERIF, "900");
});
/** the bronze plaque on the memorial's column */
export const plaqueTex = () => ctex("clPlaque", 512, 384, (g) => {
  g.fillStyle = "#6a5430"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#c8a860"; g.lineWidth = 14; g.strokeRect(14, 14, 484, 356);
  for (let k = 0; k < 5; k++) { g.fillStyle = "rgba(220,190,120,0.7)"; g.fillRect(70, 80 + k * 52, 372 - (k % 2) * 60, 16); }
});

/** a Civil War U.S. flag: thirteen red and white stripes, a blue canton with rows of white stars */
export const flagTex = () => ctex("clFlag", 760, 400, (g) => {
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f0e6" : "#b8282e"; g.fillRect(0, (k * 400) / 13, 760, 400 / 13 + 1); }
  g.fillStyle = "#1e2c66"; g.fillRect(0, 0, 320, (7 * 400) / 13);
  g.fillStyle = "#f4f0e6"; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const x = 26 + c * 44 + (r % 2) * 10, y = 24 + r * 40; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 6 : 14; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fill(); }
});
/** a stitched sampler on the farmhouse wall: HOME, CANADA WEST, a cross-stitch border */
export const samplerTex = () => ctex("clSampler", 1024, 640, (g) => {
  g.fillStyle = "#f2e8cc"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#6a3a24"; for (let x = 20; x < 1004; x += 28) { g.fillRect(x, 20, 14, 14); g.fillRect(x, 606, 14, 14); } for (let y = 20; y < 620; y += 28) { g.fillRect(20, y, 14, 14); g.fillRect(990, y, 14, 14); }
  fitText(g, "HOME", 512, 190, 190, 800, "#a8302a", SERIF, "900");
  fitText(g, "CANADA WEST", 512, 420, 150, 900, "#2a3a6a", SERIF, "900");
});
/** a quilt for the cradle: warm patchwork squares */
export const quiltTex = () => ctex("clQuilt", 256, 256, (g, r) => { const cs = ["#c0503a", "#e8d8b0", "#5a7a9a", "#d8a040"]; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cs[Math.floor(r() * 4)]; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = "rgba(40,30,20,0.4)"; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, k * 64); g.lineTo(256, k * 64); g.stroke(); } });
/** a swaddled baby seen from above in its cradle: a cream bundle, a round sleeping face with a little bonnet */
export const babyTex = () => ctex("clBaby", 384, 512, (g) => {
  const INK = "#120c16";
  g.clearRect(0, 0, 384, 512);
  g.fillStyle = "#efe6d0"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(192, 300, 150, 200, 0, 0, 6.3); g.fill(); g.stroke();
  g.strokeStyle = "rgba(120,100,80,0.5)"; g.lineWidth = 6; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(70, 290 + k * 60); g.quadraticCurveTo(192, 330 + k * 60, 314, 270 + k * 60); g.stroke(); }
  g.fillStyle = "#f6f0e2"; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(192, 175, 104, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = "#f2c8a4"; g.beginPath(); g.arc(192, 190, 78, 0, 6.3); g.fill(); g.lineWidth = 7; g.stroke();
  g.lineWidth = 7; g.lineCap = "round"; for (const x of [160, 224]) { g.beginPath(); g.arc(x, 182, 14, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  g.beginPath(); g.arc(192, 214, 18, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  g.fillStyle = "rgba(230,120,110,0.45)"; for (const x of [140, 244]) { g.beginPath(); g.arc(x, 210, 16, 0, 6.3); g.fill(); }
});
