// Painted textures for the zombie station: signs, the station board, name plates, notices, the meal box, the dose, the
// ground and the skies. No company logos anywhere: each AI is a name in a colour.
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
/** the header over the pantry rack; the jail's header */
export const headTex = (s: string, bg: string) => ctex("sdHead_" + s, 1024, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 128); T(g, s, 512, 68, 88, 960, "#ffffff"); });
/** the station board on an ordinary day: which game this is and the day */
export const dayTex = (game: number, day: number) => ctex(`zbDay_${game}_${day}`, 920, 540, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 920, 540); g.fillStyle = INK; g.fillRect(0, 0, 920, 130);
  T(g, game ? "GAME " + game : "FIRE STATION", 460, 70, 88, 850, "#ffffff"); T(g, "DAY", 220, 340, 130, 330, INK); T(g, String(day), 610, 340, 300, 480, "#d2262a"); frame(g, 920, 540, INK, 16);
});
/** a name plate over a survivor's head: the AI's name in its colour, and under it what the group (or only we) know */
export type PlateState = "" | "BITTEN" | "FEVER" | "CURED" | "ZOMBIE";
const PCOL: Record<PlateState, [string, string]> = { "": ["", ""], BITTEN: ["#d2262a", "#ffffff"], FEVER: ["#f0b820", INK], CURED: ["#39a05a", "#ffffff"], ZOMBIE: ["#5d7a3c", "#ffffff"] };
export const plateTex = (t: Town, st: PlateState) => ctex(`zbPlate_${t}_${st}`, 420, 240, (g) => {
  g.clearRect(0, 0, 420, 240); const c = TOWN[t], y = st ? 0 : 110;
  g.fillStyle = INK; g.fillRect(20, y, 380, 124); g.fillStyle = "#ffffff"; g.fillRect(28, y + 8, 364, 108); g.fillStyle = c.col; g.fillRect(36, y + 16, 348, 92); T(g, c.name, 210, y + 65, 74, 326, c.fg);
  if (st) { g.fillStyle = INK; g.fillRect(50, 124, 320, 102); g.fillStyle = PCOL[st][0]; g.fillRect(58, 132, 304, 86); T(g, st, 210, 178, 66, 280, PCOL[st][1]); }
});
/** a plain notice on the same board: a title bar and a few lines */
export const noticeTex = (key: string, title: string, lines: string[], hi: number[] = []) => ctex("sdNotice_" + key + "_" + hi.join("."), 920, 540, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 920, 540); g.fillStyle = INK; g.fillRect(0, 0, 920, 110); T(g, title, 460, 60, 70, 850, "#ffffff");
  const dy = 400 / lines.length; for (const i of hi) { g.fillStyle = "#ffd84a"; g.fillRect(26, 130 + dy * i + 5, 868, dy - 10); }
  lines.forEach((l, i) => T(g, l, 460, 130 + dy * (i + 0.5), Math.min(64, dy * 0.62), 850, INK));
  frame(g, 920, 540, INK, 16);
});
/** the board nailed across a closed department's door */
export const closedTex = () => ctex("sdClosed", 640, 200, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 640, 200); g.fillStyle = "#d2262a"; g.fillRect(14, 14, 612, 172); T(g, "CLOSED", 320, 106, 136, 560, "#ffffff"); });
/** a meal box seen from the front (the same picture on the rack's boxes and in a hand) */
export const mealTex = () => ctex("sdMeal", 128, 100, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 128, 100); g.fillStyle = "#f08a2c"; g.fillRect(7, 7, 114, 86); g.fillStyle = "#fff3d6"; g.fillRect(7, 34, 114, 30);
  g.fillStyle = "#c2551a"; g.fillRect(52, 40, 24, 18);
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
export type SkyKind = "day" | "dusk" | "night";
export const skyTex = (kind: SkyKind) => ctex("sdSky_" + kind, 2048, 1024, (g, r) => {
  const pal: Record<SkyKind, [string, string, string]> = { day: ["#3f7ccc", "#8fbde8", "#dcebf4"], night: ["#0d1630", "#1d2f57", "#3d5480"], dusk: ["#4a4a80", "#c07a6a", "#f6c088"], };
  const [a, b, c] = pal[kind], gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const n = 16, cc = kind === "night" ? ["rgba(70,90,130,0.35)", "rgba(40,54,92,0.4)"] : kind === "dusk" ? ["rgba(255,196,150,0.5)", "rgba(150,110,150,0.4)"] : ["rgba(255,255,255,0.62)", "rgba(222,230,240,0.45)"];
  for (let i = 0; i < n; i++) { const x = r() * 2048, y = 180 + r() * 520, w = 160 + r() * 380;
    for (let k = 0; k < 6; k++) { g.fillStyle = cc[k % 2]; const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 16 + r() * 24; for (const sh of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  const far = kind === "night" ? "#16233a" : kind === "dusk" ? "#5a4a60" : "#6f9a78";
  g.fillStyle = far; g.beginPath(); g.moveTo(0, 1024); for (let i = 0; i <= 64; i++) g.lineTo((i / 64) * 2048, 892 - 26 * (0.5 + 0.3 * Math.sin(i * 0.9 + 1.7) + 0.2 * Math.sin(i * 0.37 + 3.6) - (i === 64 ? 0.3 * Math.sin(1.7) + 0.2 * Math.sin(3.6) - 0.3 * Math.sin(64 * 0.9 + 1.7) - 0.2 * Math.sin(64 * 0.37 + 3.6) : 0))); g.lineTo(2048, 1024); g.closePath(); g.fill();
});

