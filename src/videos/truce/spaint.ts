// Painted textures for the trench set: the frozen ground, sandbags, planks, the board that names the AI in command of
// a trench, the gifts held in a hand, the blankets over the dead, and the skies.
// No flags and no company logos anywhere: each AI is a name in a colour, each army a uniform.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const INK = "#16121a";
export type Town = "claude" | "gpt" | "grok" | "gemini";
/** each AI's name as the boards write it, and its colour */
export const TOWN: Record<Town, { name: string; col: string; fg: string }> = {
  claude: { name: "CLAUDE", col: "#d97745", fg: "#ffffff" }, gpt: { name: "GPT", col: "#12a37f", fg: "#ffffff" },
  grok: { name: "GROK", col: "#22222a", fg: "#ffffff" }, gemini: { name: "GEMINI", col: "#3f7fe8", fg: "#ffffff" },
};
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const T = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => fitText(g, s, x, y, px, maxW, col, SANS, weight);
const frame = (g: CanvasRenderingContext2D, w: number, h: number, col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, w - lw, h - lw); };
const blobs = (g: CanvasRenderingContext2D, r: () => number, n: number, cols: (() => string), s0: number, s1: number, W = 512) => { for (let i = 0; i < n; i++) { const x = r() * W, y = r() * W, s = s0 + r() * s1; g.fillStyle = cols();
  for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } } };

/** the board behind a trench: which army's trench it is, and the AI in command of it */
export const boardTex = (army: string, t: Town | null) => ctex(`trBoard_${army}_${t}`, 1024, 274, (g) => {
  const c = t ? TOWN[t] : { name: "", col: "#6a5a48", fg: "#ffffff" };
  g.fillStyle = c.col; g.fillRect(0, 0, 1024, 274); g.fillStyle = INK; g.fillRect(0, 0, 1024, 84); T(g, army + " TRENCH", 512, 46, 56, 960, "#ffffff");
  if (t) T(g, c.name, 512, 184, 150, 940, c.fg); frame(g, 1024, 274, INK, 12);
});
/** frozen ground: churned earth under a hard white frost */
export const frostTex = () => ctex("trFrost", 512, 512, (g, r) => {
  g.fillStyle = "#d9dddb"; g.fillRect(0, 0, 512, 512);
  blobs(g, r, 700, () => (r() < 0.45 ? `rgba(128,112,96,${0.05 + 0.08 * r()})` : `rgba(248,251,255,${0.2 + 0.25 * r()})`), 3, 13);
  blobs(g, r, 260, () => `rgba(92,80,70,${0.1 + 0.12 * r()})`, 1.5, 4);
});
/** the far fields: frost on stubble, in long furrows */
export const fieldTex = () => ctex("trField", 512, 512, (g, r) => {
  g.fillStyle = "#d6dad8"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) { g.fillStyle = "rgba(120,110,96,0.16)"; g.fillRect(0, y, 512, 5); }
  blobs(g, r, 260, () => (r() < 0.5 ? `rgba(150,160,150,${0.08 + 0.1 * r()})` : `rgba(255,255,255,${0.25 + 0.3 * r()})`), 10, 40);
});
/** the trench's bare earth (floor edges, walls, the spoil bank) */
export const earthTex = () => ctex("trEarth", 512, 512, (g, r) => {
  g.fillStyle = "#6e5a48"; g.fillRect(0, 0, 512, 512);
  blobs(g, r, 380, () => (r() < 0.5 ? `rgba(60,46,36,${0.12 + 0.16 * r()})` : `rgba(150,128,104,${0.1 + 0.14 * r()})`), 6, 26);
  blobs(g, r, 90, () => `rgba(236,240,246,${0.16 + 0.2 * r()})`, 5, 16);
});
/** sandbags: courses of stuffed sacks, staggered like brickwork (each sack twice as long as it is high) */
export const sandbagTex = () => ctex("trBags", 512, 512, (g, r) => {
  g.fillStyle = "#5a4c3a"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) for (let k = -1; k < 4; k++) { const x = k * 128 + (row % 2 ? 64 : 0), y = row * 64, sh = 0.86 + 0.22 * r();
    g.fillStyle = `rgb(${Math.round(176 * sh)},${Math.round(160 * sh)},${Math.round(128 * sh)})`; g.beginPath(); g.roundRect(x + 4, y + 5, 120, 55, 22); g.fill();
    g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.ellipse(x + 62, y + 20, 44, 9, 0, 0, 6.3); g.fill();
    g.fillStyle = "rgba(60,46,34,0.22)"; g.beginPath(); g.ellipse(x + 64, y + 50, 50, 7, 0, 0, 6.3); g.fill(); }
});
/** planks: duckboards on the trench floor, the boards that hold the walls */
export const plankTex = () => ctex("trPlank", 256, 256, (g, r) => {
  g.fillStyle = "#3a2e24"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 4; k++) { const sh = 0.85 + 0.25 * r(); g.fillStyle = `rgb(${Math.round(138 * sh)},${Math.round(108 * sh)},${Math.round(78 * sh)})`; g.fillRect(0, k * 64 + 5, 256, 54);
    for (let i = 0; i < 10; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(40,28,18,0.12)"; g.fillRect(r() * 256, k * 64 + 8 + r() * 46, 30 + r() * 80, 2); } }
});
/** a blanket laid over a dead man (b: British army grey-brown, g: German field grey) */
export const blanketTex = (side: "b" | "g") => ctex("trBlanket_" + side, 256, 128, (g, r) => {
  g.fillStyle = side === "b" ? "#8c8266" : "#7e8a86"; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(30,26,22,0.1)"; g.fillRect(r() * 256, r() * 128, 30 + r() * 60, 3); }
  g.fillStyle = side === "b" ? "#5c5440" : "#56605c"; g.fillRect(0, 14, 256, 10); g.fillRect(0, 104, 256, 10);
});
/** the gifts, as held in a hand */
export type Gift = "tin" | "cigars" | "bottle" | "food";
export const giftTex = (k: Gift) => ctex("trGift_" + k, 200, 160, (g) => {
  g.clearRect(0, 0, 200, 160); g.lineJoin = "round";
  if (k === "tin") { g.fillStyle = INK; g.fillRect(8, 24, 184, 112); g.fillStyle = "#d8b04a"; g.fillRect(18, 34, 164, 92); g.strokeStyle = "#8a6a20"; g.lineWidth = 6; g.strokeRect(34, 48, 132, 64); g.fillStyle = "#8a6a20"; g.beginPath(); g.arc(100, 80, 20, 0, 6.3); g.fill(); }
  else if (k === "cigars") { g.fillStyle = INK; g.fillRect(8, 30, 184, 100); g.fillStyle = "#8a4a2a"; g.fillRect(18, 40, 164, 80); for (let i = 0; i < 5; i++) { g.fillStyle = "#5a2e18"; g.fillRect(28 + i * 31, 50, 20, 60); g.fillStyle = "#e8c45a"; g.fillRect(28 + i * 31, 64, 20, 9); } }
  else if (k === "bottle") { g.fillStyle = INK; g.beginPath(); g.roundRect(60, 4, 80, 152, 18); g.fill(); g.fillStyle = "#5a7a3a"; g.beginPath(); g.roundRect(70, 50, 60, 98, 10); g.fill(); g.fillRect(88, 12, 24, 44); g.fillStyle = "#f2ead8"; g.fillRect(70, 84, 60, 38); g.fillStyle = "#b03a2a"; g.fillRect(88, 12, 24, 12); }
  else { g.fillStyle = INK; g.fillRect(14, 20, 172, 120); g.fillStyle = "#b9895a"; g.fillRect(24, 30, 152, 100); g.strokeStyle = "#f2ead8"; g.lineWidth = 8; g.beginPath(); g.moveTo(100, 30); g.lineTo(100, 130); g.moveTo(24, 80); g.lineTo(176, 80); g.stroke(); }
});
/** the sky all round: a gradient, clouds or stars, a band of far flat country at the foot */
export type SkyKind = "frost" | "dusk" | "night" | "dawn";
export const skyTex = (kind: SkyKind) => ctex("trSky_" + kind, 2048, 1024, (g, r) => {
  const pal: Record<SkyKind, [string, string, string]> = { frost: ["#7f9cc0", "#b9cade", "#eef2f6"], dusk: ["#3e4672", "#b9788a", "#f2bf96"], night: ["#0c1430", "#1a2850", "#3a4c78"], dawn: ["#5a6a96", "#c9a6b4", "#f6d8c0"] };
  const [a, b, c] = pal[kind], gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  if (kind === "night") { for (let i = 0; i < 420; i++) { const x = r() * 2048, y = r() * 760, s = 0.8 + r() * 1.9; g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * r()})`; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); }
    // a bright moon, low haze round it
    const mg = g.createRadialGradient(1480, 250, 0, 1480, 250, 170); mg.addColorStop(0, "rgba(236,242,255,0.5)"); mg.addColorStop(1, "rgba(236,242,255,0)"); g.fillStyle = mg; g.fillRect(1280, 50, 400, 400);
    g.fillStyle = "#f4f6ff"; g.beginPath(); g.arc(1480, 250, 44, 0, 6.3); g.fill(); }
  const n = kind === "night" ? 7 : 14, cc = kind === "night" ? ["rgba(60,74,110,0.45)", "rgba(90,104,140,0.3)"] : kind === "dusk" ? ["rgba(255,196,160,0.5)", "rgba(130,104,150,0.4)"] : kind === "dawn" ? ["rgba(255,226,210,0.55)", "rgba(170,150,180,0.35)"] : ["rgba(255,255,255,0.62)", "rgba(222,230,240,0.45)"];
  for (let i = 0; i < n; i++) { const x = r() * 2048, y = 300 + r() * 420, w = 160 + r() * 380;
    for (let k = 0; k < 6; k++) { g.fillStyle = cc[k % 2]; const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 12 + r() * 20; for (const sh of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  const far = kind === "frost" ? "#dfe5ea" : kind === "night" ? "#232c48" : kind === "dusk" ? "#6a5a72" : "#b9b4c2";
  g.fillStyle = far; g.fillRect(0, 884, 2048, 140);
});
