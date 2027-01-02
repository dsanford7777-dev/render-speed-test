// Painted textures for the Bomber Mountain world: skies (Bighorns by day, dusk over Pendleton, the moonless night over
// the cloud deck, winter overcast), the airfield concrete, the alpine ground, snow, the wall-board pages (the route,
// the three ranges searched, the ring round Cloud Peak), the telegram, the plaque, the newspaper.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

const INK = "#1e1a22";
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "day" | "dusk" | "night" | "winter" | "today" | "field";
/** a sky all round: gradient, clouds, far ranges low on the horizon (they sit behind the real terrain) */
export const bmSkyTex = (kind: SkyKind) => ctex("bmSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const pal: Record<SkyKind, [string, string, string]> = { day: ["#3f78c0", "#8fbbe6", "#e2ecf2"], today: ["#4a82c8", "#98c2e8", "#e8eff2"], field: ["#4f86c6", "#a6c8e4", "#efe6d6"],
    dusk: ["#2a3266", "#b86a5a", "#f6b870"], night: ["#060a1a", "#121c3c", "#26324e"], winter: ["#7a8698", "#a6b0be", "#d0d6dc"] };
  const [a, b, c] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  if (kind === "night") { for (let i = 0; i < 1400; i++) { const y = r() * HZ * 0.85, s = r() < 0.06 ? 2.4 : r() < 0.3 ? 1.5 : 0.9; g.fillStyle = `rgba(255,255,255,${(0.35 + 0.6 * r()) * (1 - y / HZ)})`; g.beginPath(); g.arc(r() * W, y, s, 0, 6.3); g.fill(); }
    // the Milky Way, faint
    for (let i = 0; i < 900; i++) { const u = r(), x = u * W, y = 160 + Math.sin(u * 6.28) * 120 + (r() - 0.5) * 90; g.fillStyle = "rgba(200,210,255,0.05)"; g.beginPath(); g.arc(x, y, 6 + r() * 14, 0, 6.3); g.fill(); } }
  else { const n = kind === "winter" ? 30 : 16; for (let i = 0; i < n; i++) { const x = r() * W, y = (kind === "winter" ? 80 : 140) + r() * 460, w = 160 + r() * 360;
    for (let k = 0; k < 6; k++) { g.fillStyle = kind === "dusk" ? (k % 2 ? "rgba(255,190,150,0.5)" : "rgba(150,110,150,0.4)") : kind === "winter" ? (k % 2 ? "rgba(210,214,222,0.7)" : "rgba(160,168,182,0.6)") : (k % 2 ? "rgba(255,255,255,0.6)" : "rgba(222,230,240,0.45)");
      const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 16 + r() * 22;
      for (const sh of [-W, 0, W]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } } }
  // far ranges: two bands of blue-grey peaks with snow (dark silhouettes at night and dusk)
  const ridge = (y0: number, amp: number, n: number, col: string, snow: number, seed: number) => {
    const pts: [number, number][] = []; for (let k = 0; k <= n; k++) { const x = (k / n) * W, s = Math.sin(k * 1.7 + seed) * 0.5 + Math.sin(k * 0.61 + seed * 2) * 0.5; pts.push([x, y0 - amp * (0.4 + 0.6 * Math.abs(s))]); }
    pts[n][1] = pts[0][1];
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); g.fill();
    if (snow > 0) for (let k = 1; k < n; k++) { const [x, y] = pts[k]; if (y > pts[k - 1][1] || y > pts[k + 1][1]) continue; g.fillStyle = kind === "night" ? "rgba(120,130,160,0.5)" : "#eef2f6"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - snow, y + snow * 0.9); g.lineTo(x - snow * 0.3, y + snow * 0.6); g.lineTo(x + snow * 0.4, y + snow * 0.75); g.lineTo(x + snow * 0.9, y + snow * 0.8); g.closePath(); g.fill(); } };
  const far = kind === "night" ? "#141a2e" : kind === "dusk" ? "#4a4060" : kind === "winter" ? "#8a94a4" : "#8394ae", near = kind === "night" ? "#0e1222" : kind === "dusk" ? "#3a3048" : kind === "winter" ? "#7a8494" : "#6e7f98";
  ridge(HZ - 10, 130, 30, far, 30, 1.7); ridge(HZ + 20, 80, 40, near, 18, 4.4);
  g.fillStyle = near; g.fillRect(0, HZ + 18, W, H - HZ - 18);
});

/** concrete apron: big slabs with joints, oil stains */
export const concreteTex = () => ctex("bmConcrete", 1024, 1024, (g, r) => {
  g.fillStyle = "#b8b2a6"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(60,50,40,0.07)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 2 + r() * 6); }
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(40,36,30,0.12)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 70, 20 + r() * 40, r() * 3, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(60,56,50,0.55)"; g.lineWidth = 4; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.stroke(); }
});
/** the runway: concrete with the white centre dashes along u */
export const runwayTex = () => ctex("bmRunway", 1024, 256, (g, r) => {
  g.fillStyle = "#a8a296"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(40,30,20,0.08)"; g.fillRect(r() * 1024, r() * 256, 3, 3); }
  g.fillStyle = "#f2f0ea"; for (let x = 20; x < 1024; x += 256) g.fillRect(x, 120, 150, 16);
  g.fillStyle = "rgba(30,26,22,0.25)"; g.fillRect(0, 60, 1024, 10); g.fillRect(0, 186, 1024, 10);
});
/** alpine ground: grey granite rubble with lichen, used on the slope and the crest */
export const graniteTex = () => ctex("bmGranite", 1024, 1024, (g, r) => {
  g.fillStyle = "#8e8a84"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { const x = r() * 1024, y = r() * 1024, s = 8 + r() * 40, v = 0.8 + r() * 0.4, c = Math.round(140 * v);
    g.fillStyle = `rgb(${c},${Math.round(c * 0.98)},${Math.round(c * 0.94)})`; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.28 + r() * 0.5; g.lineTo(x + Math.cos(a) * s * (0.6 + 0.5 * r()), y + Math.sin(a) * s * (0.6 + 0.5 * r())); } g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,36,34,0.35)"; g.lineWidth = 2; g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(170,180,90,0.35)" : "rgba(200,160,80,0.3)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 7, 0, 6.3); g.fill(); }
});
/** alpine meadow: tan and green grass */
export const meadowTex = () => ctex("bmMeadow", 1024, 1024, (g, r) => {
  g.fillStyle = "#7f8a48"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() > 0.6 ? "rgba(190,180,110,0.5)" : r() > 0.5 ? "rgba(60,80,30,0.45)" : "rgba(120,140,60,0.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 10); g.stroke(); }
  for (let i = 0; i < 120; i++) { g.fillStyle = ["#e8d44a", "#c86ad8", "#f2f2f2"][i % 3]; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2.5, 0, 6.3); g.fill(); }
});
/** snow cover: white with blue shade; the alpha channel cut into patches (used with alphaTest) */
export const snowPatchTex = (cover: number, key: string) => ctex("bmSnow_" + key, 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < Math.round(36 * cover); i++) { const x = r() * 1024, y = r() * 1024, w = 18 + r() * 70 * cover, h = 10 + r() * 34 * cover;
    g.fillStyle = "#f2f5f8"; g.beginPath(); for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; g.lineTo(x + Math.cos(a) * w * (0.6 + 0.4 * r()), y + Math.sin(a) * h * (0.6 + 0.4 * r())); } g.closePath(); g.fill();
    g.fillStyle = "rgba(190,205,225,0.6)"; g.beginPath(); g.ellipse(x + w * 0.15, y + h * 0.25, w * 0.5, h * 0.3, 0, 0, 6.3); g.fill(); }
});

/** the wall board in the operations office: "route" (Pendleton to Grand Island, the last call by the Powder River),
 *  "ranges" (the Wind River, Absaroka and Bighorn ranges shaded), "ring" (the ring round Cloud Peak in red) */
export type Page = "route" | "ranges" | "ring" | "telegram" | "news";
const paper = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, base = "#ece2c6") => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,90,40,0.05)" : "rgba(255,255,255,0.08)"; g.fillRect(r() * w, r() * h, 3, 3); } };
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = INK, align: CanvasTextAlign = "center", font = "900") => { g.fillStyle = col; g.font = `${font} ${size}px Montserrat, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y); };
// a simple drawn map of the western states (degrees -> canvas): lon -125..-95, lat 40..49.5
const MX = (lon: number) => 70 + ((lon + 125) / 30) * 1160, MY = (lat: number) => 60 + ((49.5 - lat) / 9.5) * 760;
const WY = [[-111.05, 45], [-104.05, 45], [-104.05, 41], [-111.05, 41]];
export const boardTex = (kind: Page) => ctex("bmBoard_" + kind, 1300, 880, (g, r) => {
  if (kind === "telegram") { paper(g, r, 1300, 880, "#efe6c8");
    g.fillStyle = "#e8c23a"; g.fillRect(0, 0, 1300, 110); txt(g, "WESTERN UNION", 650, 58, 70, "#1e1a22");
    txt(g, "TELEGRAM", 650, 170, 54, "#1e1a22"); g.fillStyle = "#1e1a22"; g.fillRect(120, 210, 1060, 6);
    const L = ["THE SECRETARY OF WAR DESIRES", "ME TO EXPRESS HIS DEEP REGRET", "THAT YOUR SON HAS BEEN", "REPORTED MISSING", "SINCE TWENTY EIGHT JUNE"];
    L.forEach((s, i) => txt(g, s, 650, 300 + i * 92, i === 3 ? 84 : 58, i === 3 ? "#a81e1e" : "#2a2420", "center", i === 3 ? "900" : "700")); return; }
  if (kind === "news") { paper(g, r, 1300, 880, "#ece6d6"); txt(g, "THE WAR IS OVER", 650, 140, 120, "#1e1a22"); g.fillStyle = "#1e1a22"; g.fillRect(80, 220, 1140, 8);
    txt(g, "JAPAN SURRENDERS", 650, 320, 96, "#a81e1e");
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(40,36,30,0.45)"; g.fillRect(100 + k * 380, 430 + i * 44, 330 - (i % 3) * 30, 14); } return; }
  // maps
  g.fillStyle = "#e6dcc0"; g.fillRect(0, 0, 1300, 880); for (let i = 0; i < 1500; i++) { g.fillStyle = "rgba(120,90,40,0.05)"; g.fillRect(r() * 1300, r() * 880, 3, 3); }
  g.strokeStyle = "rgba(90,70,40,0.25)"; g.lineWidth = 2; for (let lon = -125; lon <= -95; lon += 5) { g.beginPath(); g.moveTo(MX(lon), MY(49.5)); g.lineTo(MX(lon), MY(40)); g.stroke(); } for (let lat = 40; lat <= 49; lat += 3) { g.beginPath(); g.moveTo(MX(-125), MY(lat)); g.lineTo(MX(-95), MY(lat)); g.stroke(); }
  // state lines (straight lines of the West), Wyoming filled
  const poly = (pts: number[][], fill: string | null, stroke: string, lw: number) => { g.beginPath(); pts.forEach(([lo, la], k) => (k ? g.lineTo(MX(lo), MY(la)) : g.moveTo(MX(lo), MY(la)))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); };
  poly(WY, "#f2e6c0", "#5a4a32", 5);
  g.strokeStyle = "#7a6a52"; g.lineWidth = 3; for (const lon of [-117, -111.05, -104.05]) { g.beginPath(); g.moveTo(MX(lon), MY(49.5)); g.lineTo(MX(lon), MY(40)); g.stroke(); } for (const lat of [45, 41, 42]) { g.beginPath(); g.moveTo(MX(-125), MY(lat)); g.lineTo(MX(-95), MY(lat)); g.stroke(); }
  // mountain ranges drawn as little peaks
  const range = (lon: number, lat: number, n: number, dl: number, dla: number, col: string) => { for (let k = 0; k < n; k++) { const x = MX(lon + k * dl), y = MY(lat + k * dla); g.fillStyle = col; g.beginPath(); g.moveTo(x - 18, y + 12); g.lineTo(x, y - 18); g.lineTo(x + 18, y + 12); g.closePath(); g.fill(); g.strokeStyle = "#3a2e22"; g.lineWidth = 2; g.stroke(); } };
  const RANGES: [string, number, number, number, number, number, number, number][] = [["BIGHORNS", -107.6, 44.9, 7, 0.12, -0.17, -106.2, 44.9], ["WIND RIVER", -110.0, 43.6, 7, 0.15, -0.14, -109.6, 42.6], ["ABSAROKA", -110.2, 45.0, 6, 0.06, -0.2, -110.6, 45.35]];
  const searched = kind !== "route";
  for (const [name, lo, la, n, dl, dla, tx, ty] of RANGES) { if (searched) { g.fillStyle = kind === "ranges" ? "rgba(200,60,40,0.22)" : "rgba(120,110,90,0.14)"; g.beginPath(); g.ellipse(MX(lo + (n * dl) / 2), MY(la + (n * dla) / 2), 70, 115, 0.4, 0, 6.3); g.fill(); }
    range(lo, la, n, dl, dla, "#8a7a62"); txt(g, name, MX(tx), MY(ty) - 30, 28, "#3a2e22"); }
  // towns
  const dot = (lon: number, lat: number, name: string, dx = 0, dy = -34, size = 30) => { g.fillStyle = INK; g.beginPath(); g.arc(MX(lon), MY(lat), 9, 0, 6.3); g.fill(); txt(g, name, MX(lon) + dx, MY(lat) + dy, size, INK, dx > 0 ? "left" : dx < 0 ? "right" : "center"); };
  dot(-106.32, 42.85, "CASPER", 16, 30, 28);
  if (kind === "route") { dot(-118.79, 45.67, "PENDLETON", 0, -36); dot(-98.34, 40.92, "GRAND ISLAND", -14, -34);
    // the planned route, a straight dashed line, the last call by the Powder River
    g.setLineDash([26, 16]); g.strokeStyle = "#1e3a8a"; g.lineWidth = 8; g.beginPath(); g.moveTo(MX(-118.79), MY(45.67)); g.lineTo(MX(-98.34), MY(40.92)); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#e0332e"; g.beginPath(); g.arc(MX(-106.9), MY(43.3), 15, 0, 6.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    txt(g, "LAST CALL", MX(-106.9) + 26, MY(43.3) + 34, 30, "#a81e1e", "left"); }
  if (kind === "ring") { const cx = MX(-107.19), cy = MY(44.38); g.strokeStyle = "#e0332e"; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, 46, 0, 6.3); g.stroke(); txt(g, "CLOUD PEAK", cx + 60, cy + 4, 30, "#a81e1e", "left"); }
  txt(g, "WYOMING", MX(-107.6), MY(41.45), 36, "rgba(90,70,40,0.55)");
  g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 1288, 868);
});
/** the bronze plaque at the lake (long-form): the ten names */
export const plaqueTex = () => ctex("bmPlaque", 1024, 768, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 1024, 768); gr.addColorStop(0, "#8a6a3a"); gr.addColorStop(1, "#5a4424"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 800; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,170,140,0.12)" : "rgba(40,30,10,0.12)"; g.fillRect(r() * 1024, r() * 768, 4, 4); }
  g.strokeStyle = "#d8b878"; g.lineWidth = 14; g.strokeRect(24, 24, 976, 720);
  txt(g, "IN MEMORY OF THE CREW", 512, 100, 52, "#f0d8a0"); txt(g, "B-17 · JUNE 28, 1943", 512, 164, 40, "#f0d8a0");
  // the names are engraved too small to read (no names or ranks are put on screen that the fact check has not seen)
  for (let i = 0; i < 10; i++) { const x = i < 5 ? 150 : 614, y = 262 + (i % 5) * 92; g.fillStyle = "rgba(240,216,160,0.75)"; g.fillRect(x, y, 230 - ((i * 37) % 60), 16); }
});
/** the instrument panel: round dials glowing faint green */
export const panelTex = () => ctex("bmPanel", 1024, 384, (g, r) => {
  g.fillStyle = "#1a1c1e"; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 16; i++) { const x = 70 + (i % 8) * 126, y = 100 + Math.floor(i / 8) * 170, R = 46 + (i % 3) * 6;
    g.fillStyle = "#0e1410"; g.beginPath(); g.arc(x, y, R + 8, 0, 6.3); g.fill(); g.strokeStyle = "#5a5e60"; g.lineWidth = 6; g.stroke();
    g.strokeStyle = "rgba(140,255,170,0.8)"; g.lineWidth = 3; for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.28; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.78, y + Math.sin(a) * R * 0.78); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke(); }
    const a = r() * 6.28; g.strokeStyle = "rgba(200,255,210,1)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8); g.stroke(); }
});
/** the radio set's face: dials and knobs */
export const radioTex = () => ctex("bmRadio", 512, 320, (g) => {
  g.fillStyle = "#3a3e38"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#1a1c1a"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
  g.fillStyle = "#f2d68a"; g.fillRect(40, 40, 260, 90); g.strokeStyle = "#1a1c1a"; g.lineWidth = 4; g.strokeRect(40, 40, 260, 90); for (let k = 0; k < 12; k++) { g.fillStyle = "#1a1c1a"; g.fillRect(52 + k * 20, 100, 3, 22); }
  g.fillStyle = "#e0332e"; g.fillRect(150, 44, 5, 82);
  for (const [x, y] of [[90, 220], [190, 220], [290, 220], [400, 90], [400, 220]]) { g.fillStyle = "#1a1c1a"; g.beginPath(); g.arc(x, y, 32, 0, 6.3); g.fill(); g.fillStyle = "#8a8e88"; g.beginPath(); g.arc(x, y, 12, 0, 6.3); g.fill(); }
});

/** Suppes's cartoon (long-form): a grinning little bomber with a pilot waving, drawn in ink on a sheet */
export const cartoonTex = () => ctex("bmCartoon", 256, 320, (g) => {
  g.clearRect(0, 0, 256, 320); g.fillStyle = "#f6f1e4"; g.fillRect(16, 16, 224, 288); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(16, 16, 224, 288);
  g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = INK;
  // a fat round bomber with a big smile
  g.beginPath(); g.ellipse(128, 120, 78, 34, -0.15, 0, 6.3); g.stroke();
  g.beginPath(); g.moveTo(70, 112); g.lineTo(186, 96); g.moveTo(40, 150); g.lineTo(216, 120); g.stroke();
  g.beginPath(); g.moveTo(196, 104); g.lineTo(220, 66); g.lineTo(226, 104); g.stroke();
  g.beginPath(); g.arc(80, 120, 8, 0, 6.3); g.fillStyle = INK; g.fill();
  g.beginPath(); g.arc(92, 130, 22, 0.3, 2.6); g.stroke();
  // a little man waving under it
  g.beginPath(); g.arc(128, 214, 20, 0, 6.3); g.stroke(); g.beginPath(); g.arc(128, 218, 10, 0.3, 2.8); g.stroke();
  g.beginPath(); g.moveTo(128, 234); g.lineTo(128, 278); g.moveTo(128, 248); g.lineTo(104, 228); g.moveTo(128, 248); g.lineTo(156, 236); g.moveTo(128, 278); g.lineTo(112, 296); g.moveTo(128, 278); g.lineTo(144, 296); g.stroke();
});

/** a torn piece of the bomber's bare aluminium skin being carried off: jagged ends, rows of rivets, one bent rib */
export const salvageTex = () => ctex("bmSalvage", 512, 192, (g, r) => {
  g.clearRect(0, 0, 512, 192);
  const pts: [number, number][] = [[10, 62], [70, 30], [130, 44], [250, 14], [390, 26], [430, 8], [500, 54], [470, 86], [504, 128], [420, 178], [300, 160], [180, 180], [60, 162], [24, 130], [48, 108]];
  g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
  const gr = g.createLinearGradient(0, 0, 512, 192); gr.addColorStop(0, "#aab2bc"); gr.addColorStop(0.45, "#e4e9ee"); gr.addColorStop(1, "#8c949e"); g.fillStyle = gr; g.fill();
  g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 5; g.strokeStyle = "#6a727c"; for (const x of [150, 340]) { g.beginPath(); g.moveTo(x, 44); g.lineTo(x + 14, 160); g.stroke(); }
  g.beginPath(); g.moveTo(52, 100); g.lineTo(466, 92); g.stroke();
  g.fillStyle = "#4a525c"; for (let x = 70; x <= 450; x += 34) for (const y of [56, 116, 146]) { g.beginPath(); g.arc(x + 4 * r(), y - x * 0.02, 5, 0, 6.3); g.fill(); }
});

/** an empty rescue stretcher seen from its side and a little above: khaki canvas between two wooden poles with grips */
export const litterTex = () => ctex("bmLitter", 512, 80, (g) => {
  g.clearRect(0, 0, 512, 80);
  g.fillStyle = "#a39466"; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = "round";
  g.beginPath(); g.moveTo(58, 22); g.lineTo(454, 22); g.lineTo(440, 62); g.lineTo(72, 62); g.closePath(); g.fill(); g.stroke();
  for (const y of [20, 58]) { g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(12, y); g.lineTo(500, y); g.stroke();
    g.strokeStyle = "#8a5a30"; g.lineWidth = 9; g.beginPath(); g.moveTo(12, y); g.lineTo(500, y); g.stroke(); }
});
