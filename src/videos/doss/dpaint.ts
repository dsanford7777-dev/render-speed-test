// Painted textures for the Desmond Doss world: skies (the smoky battle sky over Okinawa, its dusk, a clear day over the
// camp and the White House), the 48-star flag, the cargo net, churned earth, lawn.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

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
export const mudTex = () => ctex("dsMud", 1024, 1024, (g, r) => {
  g.fillStyle = "#857258"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024, s = 6 + r() * 34, k = r(); g.fillStyle = k < 0.4 ? `rgba(70,58,44,${0.1 + 0.2 * r()})` : k < 0.75 ? `rgba(150,134,104,${0.1 + 0.2 * r()})` : `rgba(196,186,160,${0.1 + 0.16 * r()})`;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * (0.4 + 0.5 * r()), r() * 3, 0, 6.3); g.fill(); } }
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,32,24,0.35)" : "rgba(214,204,180,0.4)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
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
