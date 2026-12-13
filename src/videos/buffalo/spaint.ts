// Painted textures for the showdown town: department signs, the supermarket's price board, the welcome sign with its
// population count, the notice pages (the final count is on the welcome sign; the fine print is a notice), the town-hall
// banner, CLOSED boards, the meal box, credit notes, the pavement, the road, the lawn and the skies.
// No company logos anywhere: each AI is a name in a colour.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const INK = "#16121a";
export type Town = "claude" | "gpt" | "grok" | "gemini";
/** each AI's name as the town writes it, and its colour */
export const TOWN: Record<Town, { name: string; col: string; fg: string }> = {
  claude: { name: "CLAUDE", col: "#d97745", fg: "#ffffff" }, gpt: { name: "GPT", col: "#12a37f", fg: "#ffffff" },
  grok: { name: "GROK", col: "#22222a", fg: "#ffffff" }, gemini: { name: "GEMINI", col: "#3f7fe8", fg: "#ffffff" },
};
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const T = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => fitText(g, s, x, y, px, maxW, col, SANS, weight);
const frame = (g: CanvasRenderingContext2D, w: number, h: number, col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, w - lw, h - lw); };

/** a department's sign over its door */
export const signTex = (s: string, bg: string, fg: string) => ctex("sdSign_" + s + bg, 1024, 144, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 144); frame(g, 1024, 144, fg, 8); T(g, s, 512, 76, 92, 940, fg); });
/** the supermarket's price board: what one meal costs right now */
export const priceTex = (n: number) => ctex("sdPrice_" + n, 520, 500, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 520, 500); frame(g, 520, 500, INK, 14);
  g.fillStyle = "#1e7a46"; g.fillRect(14, 14, 492, 104); T(g, "MEAL PRICE", 260, 70, 66, 450, "#ffffff");
  T(g, String(n), 260, 276, 270, 440, n >= 20 ? "#d2262a" : INK); T(g, "CREDITS", 260, 438, 58, 420, INK);
});
/** the header over the pantry rack; the jail's header */
export const headTex = (s: string, bg: string) => ctex("sdHead_" + s, 1024, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 128); T(g, s, 512, 68, 88, 960, "#ffffff"); });
/** the welcome sign: whose town this is and how many of its ten agents are alive */
export const welcomeTex = (t: Town, pop: number) => ctex(`sdWelcome_${t}_${pop}`, 920, 540, (g) => {
  const c = TOWN[t]; g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 920, 540);
  g.fillStyle = c.col; g.fillRect(0, 0, 920, 236); T(g, "WELCOME TO", 460, 60, 50, 800, c.fg); T(g, c.name + "'S TOWN", 460, 152, 118, 850, c.fg);
  T(g, "POPULATION", 300, 392, 78, 480, INK);
  g.fillStyle = INK; g.fillRect(596, 282, 264, 216); T(g, String(pop), 728, 396, 180, 230, pop === 0 ? "#ff5a4e" : "#ffffff");
  frame(g, 920, 540, INK, 16);
});
/** a plain notice on the same board: a title bar and a few lines */
export const noticeTex = (key: string, title: string, lines: string[], hi: number[] = []) => ctex("sdNotice_" + key + "_" + hi.join("."), 920, 540, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 920, 540); g.fillStyle = INK; g.fillRect(0, 0, 920, 110); T(g, title, 460, 60, 70, 850, "#ffffff");
  const dy = 400 / lines.length; for (const i of hi) { g.fillStyle = "#ffd84a"; g.fillRect(26, 130 + dy * i + 5, 868, dy - 10); }
  lines.forEach((l, i) => T(g, l, 460, 130 + dy * (i + 0.5), Math.min(64, dy * 0.62), 850, INK));
  frame(g, 920, 540, INK, 16);
});
/** the banner on the town hall */
export const bannerTex = (t: Town) => ctex("sdBanner_" + t, 1024, 200, (g) => { const c = TOWN[t]; g.fillStyle = c.col; g.fillRect(0, 0, 1024, 200); frame(g, 1024, 200, "#ffffff", 10); T(g, c.name + "'S TOWN", 512, 104, 130, 940, c.fg); });
/** the board nailed across a closed department's door */
export const closedTex = () => ctex("sdClosed", 640, 200, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 640, 200); g.fillStyle = "#d2262a"; g.fillRect(14, 14, 612, 172); T(g, "CLOSED", 320, 106, 136, 560, "#ffffff"); });
/** a meal box seen from the front (the same picture on the rack's boxes and in a hand) */
export const mealTex = () => ctex("sdMeal", 128, 100, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 128, 100); g.fillStyle = "#f08a2c"; g.fillRect(7, 7, 114, 86); g.fillStyle = "#fff3d6"; g.fillRect(7, 34, 114, 30);
  g.fillStyle = "#c2551a"; g.fillRect(52, 40, 24, 18);
});
/** a credit note: green paper with a number (or a plain "C") */
export const noteTex = (s: string) => ctex("sdNote_" + s, 256, 150, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 256, 150); g.fillStyle = "#3f9a58"; g.fillRect(8, 8, 240, 134); g.strokeStyle = "#d8f0c8"; g.lineWidth = 5; g.strokeRect(22, 22, 212, 106);
  T(g, s, 128, 80, 92, 180, "#f2ffe6");
});
/** a dose of medicine: a white box with a red cross */
export const doseTex = () => ctex("sdDose", 256, 200, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 256, 200); g.fillStyle = "#fbfaf6"; g.fillRect(9, 9, 238, 182);
  g.fillStyle = "#d2262a"; g.fillRect(104, 40, 48, 120); g.fillRect(68, 76, 120, 48);
});
/** the pavement: pale slabs; the road: dark asphalt with a dashed middle line (the texture runs along x) */
export const paveTex = () => ctex("sdPave", 512, 512, (g, r) => {
  g.fillStyle = "#c9c2b4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(60,50,40,0.06)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 30, 4 + r() * 16, r() * 3, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(90,80,70,0.55)"; g.lineWidth = 4; for (const k of [0, 256]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
export const roadTex = () => ctex("sdRoad", 512, 512, (g, r) => {
  g.fillStyle = "#4b4a50"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3); }
  g.fillStyle = "#e8e2cc"; g.fillRect(60, 246, 240, 20);
});
export const lawnTex = () => ctex("sdLawn", 512, 512, (g, r) => {
  g.fillStyle = "#4c8a34"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, s = 8 + r() * 30; g.fillStyle = r() < 0.5 ? `rgba(60,120,40,${0.12 + 0.14 * r()})` : `rgba(110,160,60,${0.1 + 0.12 * r()})`;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } }
});
/** a painted wall: clapboard lines over the base colour */
export const wallTex = (col: string) => ctex("sdWall_" + col, 256, 256, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(0, y, 256, 4); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, y + 4, 256, 3); }
  for (let i = 0; i < 120; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"; g.fillRect(r() * 256, r() * 256, 20 + r() * 60, 3); }
});
/** the sky all round: a gradient and clouds, a soft band of far hills at the foot */
export type SkyKind = "day" | "storm" | "dusk" | "snow" | "blizzard";
export const skyTex = (kind: SkyKind) => ctex("sdSky_" + kind, 2048, 1024, (g, r) => {
  const pal: Record<SkyKind, [string, string, string]> = { day: ["#3f7ccc", "#8fbde8", "#dcebf4"], storm: ["#3c4350", "#606a78", "#8a9098"], dusk: ["#4a4a80", "#c07a6a", "#f6c088"],
    // after the blizzard: a pale, clearing winter sky; in it: a low white-grey lid
    snow: ["#7f9cc0", "#b9cade", "#eef2f6"], blizzard: ["#9aa2ac", "#b9bfc7", "#d9dde2"] };
  const [a, b, c] = pal[kind], gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const n = kind === "storm" || kind === "blizzard" ? 46 : 16, cc = kind === "blizzard" ? ["rgba(150,156,166,0.5)", "rgba(226,230,236,0.45)"] : kind === "storm" ? ["rgba(50,54,64,0.55)", "rgba(120,126,136,0.4)"] : kind === "dusk" ? ["rgba(255,196,150,0.5)", "rgba(150,110,150,0.4)"] : ["rgba(255,255,255,0.62)", "rgba(222,230,240,0.45)"];
  for (let i = 0; i < n; i++) { const x = r() * 2048, y = (kind === "storm" ? 80 : 180) + r() * 520, w = 160 + r() * 380;
    for (let k = 0; k < 6; k++) { g.fillStyle = cc[k % 2]; const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 16 + r() * 24; for (const sh of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  const far = kind === "snow" ? "#e6ebf0" : kind === "blizzard" ? "#c9cfd6" : kind === "storm" ? "#4a5450" : kind === "dusk" ? "#5a4a60" : "#6f9a78";
  g.fillStyle = far; g.beginPath(); g.moveTo(0, 1024); for (let i = 0; i <= 64; i++) g.lineTo((i / 64) * 2048, 892 - 26 * (0.5 + 0.3 * Math.sin(i * 0.9 + 1.7) + 0.2 * Math.sin(i * 0.37 + 3.6) - (i === 64 ? 0.3 * Math.sin(1.7) + 0.2 * Math.sin(3.6) - 0.3 * Math.sin(64 * 0.9 + 1.7) - 0.2 * Math.sin(64 * 0.37 + 3.6) : 0))); g.lineTo(2048, 1024); g.closePath(); g.fill();
});

/** snow on the ground: white with soft blue-grey hollows; the snowed-over pavement keeps faint slab lines; the road is
 *  packed snow with two wheel ruts (the texture runs along x) */
export const snowTex = () => ctex("bzSnow", 512, 512, (g, r) => {
  g.fillStyle = "#f4f7fa"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 520; i++) { const x = r() * 512, y = r() * 512, s = 10 + r() * 38; g.fillStyle = r() < 0.55 ? `rgba(176,196,220,${0.07 + 0.09 * r()})` : `rgba(255,255,255,${0.3 + 0.3 * r()})`;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.55, r() * 3, 0, 6.3); g.fill(); } }
});
export const snowPaveTex = () => ctex("bzSnowPave", 512, 512, (g, r) => {
  g.fillStyle = "#eef2f6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(150,172,200,0.10)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 34, 5 + r() * 18, r() * 3, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(120,140,168,0.16)"; g.lineWidth = 4; for (const k of [0, 256]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
export const snowRoadTex = () => ctex("bzSnowRoad", 512, 512, (g, r) => {
  g.fillStyle = "#e4e9ef"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.3)" : "rgba(120,136,160,0.10)"; g.fillRect(r() * 512, r() * 512, 6 + r() * 26, 3 + r() * 6); }
  for (const y of [150, 362]) { g.fillStyle = "rgba(128,140,158,0.42)"; g.fillRect(0, y - 20, 512, 40); g.fillStyle = "rgba(96,106,122,0.28)"; g.fillRect(0, y - 9, 512, 18); }
});
