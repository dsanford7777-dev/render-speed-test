// Painted textures for the Crossing set: snow, the trodden road, boat planks, the skies. No flags and no logos: each AI
// is a name in a colour (the general's sash and the labels), each army a uniform.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

export type Town = "claude" | "gpt" | "grok" | "gemini";
/** each AI's name as the labels write it, and its colour */
export const TOWN: Record<Town, { name: string; col: string; fg: string }> = {
  claude: { name: "CLAUDE", col: "#d97745", fg: "#ffffff" }, gpt: { name: "GPT", col: "#12a37f", fg: "#ffffff" },
  grok: { name: "GROK", col: "#22222a", fg: "#ffffff" }, gemini: { name: "GEMINI", col: "#3f7fe8", fg: "#ffffff" },
};
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const blobs = (g: CanvasRenderingContext2D, r: () => number, n: number, cols: (() => string), s0: number, s1: number, W = 512) => { for (let i = 0; i < n; i++) { const x = r() * W, y = r() * W, s = s0 + r() * s1; g.fillStyle = cols();
  for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } } };

/** snow on the ground: soft drifts, a few dark stalks of dead grass showing through */
export const snowTex = () => ctex("crSnow", 512, 512, (g, r) => {
  g.fillStyle = "#e6ebf0"; g.fillRect(0, 0, 512, 512);
  blobs(g, r, 420, () => (r() < 0.5 ? `rgba(176,190,210,${0.07 + 0.1 * r()})` : `rgba(255,255,255,${0.25 + 0.3 * r()})`), 6, 30);
  blobs(g, r, 110, () => `rgba(110,100,86,${0.1 + 0.14 * r()})`, 1.2, 3);
});
/** the road: snow trodden grey, two soft wheel ruts along it (u runs along the road) */
export const roadTex = () => ctex("crRoad", 512, 512, (g, r) => {
  g.fillStyle = "#cfd2d6"; g.fillRect(0, 0, 512, 512);
  blobs(g, r, 160, () => (r() < 0.5 ? `rgba(120,112,108,${0.04 + 0.05 * r()})` : `rgba(244,247,250,${0.12 + 0.14 * r()})`), 14, 40);
  for (const y of [170, 342]) { const gr = g.createLinearGradient(0, y - 22, 0, y + 22); gr.addColorStop(0, "rgba(96,86,80,0)"); gr.addColorStop(0.5, "rgba(96,86,80,0.3)"); gr.addColorStop(1, "rgba(96,86,80,0)"); g.fillStyle = gr; g.fillRect(0, y - 22, 512, 44); }
});
/** river ice: a floe's top, snow on old ice with blue cracks */
export const floeTex = () => ctex("crFloe", 256, 256, (g, r) => {
  g.fillStyle = "#dfe9f2"; g.fillRect(0, 0, 256, 256);
  blobs(g, r, 120, () => (r() < 0.5 ? `rgba(150,180,206,${0.12 + 0.14 * r()})` : `rgba(255,255,255,${0.3 + 0.3 * r()})`), 5, 22, 256);
  g.strokeStyle = "rgba(110,150,186,0.5)"; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke(); }
});
/** stone walls (the ferry house, the town's stone houses): grey fieldstone in rough courses */
export const stoneTex = () => ctex("crStone", 512, 512, (g, r) => {
  g.fillStyle = "#8e8a84"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) { let x = -r() * 40; while (x < 512) { const w = 34 + r() * 44, sh = 0.84 + 0.3 * r();
      g.fillStyle = `rgb(${Math.round(196 * sh)},${Math.round(190 * sh)},${Math.round(180 * sh)})`; g.beginPath(); g.roundRect(x + 2, row * 32 + 2, w - 3, 28, 6); g.fill(); x += w; } }
});
/** the sky all round: a gradient, heavy cloud, a band of far dark woods at the foot */
export type SkyKind = "dusk" | "night" | "dawn" | "grey";
export const skyTex = (kind: SkyKind) => ctex("crSky_" + kind, 2048, 1024, (g, r) => {
  const pal: Record<SkyKind, [string, string, string]> = { dusk: ["#39406a", "#8a7088", "#e0a888"], night: ["#0e1630", "#1c2a4e", "#34446c"], dawn: ["#5a6688", "#a8a0b4", "#e6cfc4"], grey: ["#8e9cb0", "#b9c4d2", "#dfe5ea"] };
  const [a, b, c] = pal[kind], gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  // a storm sky: banks of cloud from top to horizon (no stars, no moon: the night was sleet and snow)
  const cc = kind === "night" ? ["rgba(58,72,108,0.5)", "rgba(24,32,58,0.45)"] : kind === "dusk" ? ["rgba(236,176,150,0.4)", "rgba(96,84,124,0.5)"] : kind === "dawn" ? ["rgba(240,220,214,0.5)", "rgba(132,128,156,0.42)"] : ["rgba(244,247,250,0.55)", "rgba(150,160,178,0.42)"];
  for (let i = 0; i < 30; i++) { const x = r() * 2048, y = 120 + r() * 640, w = 220 + r() * 460;
    for (let k = 0; k < 7; k++) { g.fillStyle = cc[k % 2]; const ex = x + (r() - 0.5) * w * 0.7, ey = y + (r() - 0.5) * 50, rx = w * (0.3 + 0.3 * r()), ry = 18 + r() * 34; for (const sh of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  const far = kind === "night" ? "#18203a" : kind === "dusk" ? "#4a4460" : kind === "dawn" ? "#7c7888" : "#98a0aa";
  g.fillStyle = far; g.fillRect(0, 884, 2048, 140);
  // the far woods' ragged top
  for (let x = 0; x < 2048; x += 14) { const h = 8 + r() * 26; g.beginPath(); g.moveTo(x - 10, 886); g.lineTo(x + 7, 886 - h); g.lineTo(x + 24, 886); g.fill(); }
});
/** a snowflake: a soft round dot */
export const flakeTex = () => ctex("crFlake", 32, 32, (g) => { g.clearRect(0, 0, 32, 32); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 15); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
