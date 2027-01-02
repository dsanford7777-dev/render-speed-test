// Painted textures: the flag in its states, scissors, snippets, letters, sky, brick, ships, bursts, wallpaper.
import { ctex } from "../bridge/paint";
import { FLAG, NOTCH, LOST } from "./place";
type G = CanvasRenderingContext2D;
const RED = "#c0262f", WHITE = "#f2ead8", BLUE = "#26386e", INK = "#201420";
export const star = (g: G, x: number, y: number, r: number, rot = 0) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + rot + (k * Math.PI) / 5, q = k % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
/** 15 stripes (8 red, 7 white) and 15 stars in five rows of three, as the 1814 garrison flag */
export const STARS: [number, number][] = (() => { const o: [number, number][] = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) o.push([0.055 + c * 0.135 + (r % 2) * 0.0, 0.065 + r * 0.102]); return o.map(([u, v], i) => [u + (Math.floor(i / 3) % 2 ? 0.04 : 0), v]); })();
export type FlagState = "full" | "cut" | "nostar" | "holes" | "today";
/** w / h of the cloth left: today it is 34 ft long, not 42 */
export const TODAY_K = 34 / 42;
export const flagTex = (state: FlagState) => ctex("sfFlag2_" + state, 1050, 750, (g, r) => {
  const W = 1050, H = 750, sh = H / 15;
  g.clearRect(0, 0, W, H);
  for (let k = 0; k < 15; k++) { g.fillStyle = k % 2 ? WHITE : RED; g.fillRect(0, k * sh, W, sh + 1); }
  g.fillStyle = BLUE; g.fillRect(0, 0, W * 0.4, sh * 8);
  g.fillStyle = "rgba(60,40,20,0.08)"; for (let k = 0; k < 900; k++) g.fillRect(r() * W, r() * H, 3 + r() * 12, 2);
  // the lost star: the one nearest LOST
  let li = 0; STARS.forEach(([u, v], i) => { if (Math.hypot(u - LOST.u, v - LOST.v) < Math.hypot(STARS[li][0] - LOST.u, STARS[li][1] - LOST.v)) li = i; });
  STARS.forEach(([u, v], i) => { if (i === li && (state === "cut" || state === "nostar" || state === "today" || state === "holes")) return; g.fillStyle = WHITE; star(g, u * W, v * H, 34, (i % 3 - 1) * 0.12); g.fill(); });
  const hole = (path: () => void) => { g.save(); g.globalCompositeOperation = "destination-out"; path(); g.fillStyle = "#000"; g.fill(); g.restore(); path(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); };
  if (state === "nostar" || state === "today" || state === "holes") hole(() => star(g, STARS[li][0] * W, STARS[li][1] * H, 46));
  // frame 0: the empty star-shaped hole, bigger, with a pale frayed edge so it reads on the blue
  if (state === "cut") { const path = () => star(g, STARS[li][0] * W, STARS[li][1] * H, 60); hole(path); path(); g.strokeStyle = "#f2ead8"; g.lineWidth = 9; g.stroke(); }
  const sq = (u: number, v: number, s: number) => hole(() => { g.beginPath(); g.rect(u * W - s / 2, v * H - s / 2, s, s); });
  if (state === "cut") { const s = (NOTCH.s / FLAG.w) * W; sq(NOTCH.u, 1 - s / 2 / H + 0.01, s); }
  if (state === "holes" || state === "cut") for (const [u, v, s] of [...(state === "cut" ? [] : [[0.66, 0.95, 100], [0.47, 0.96, 70]]), [0.86, 0.94, 80], [0.97, 0.7, 90], [0.96, 0.42, 80], [0.97, 0.15, 90], [0.72, 0.62, 66], [0.56, 0.3, 60], [0.82, 0.3, 74], [0.3, 0.93, 80], [0.12, 0.75, 60]]) sq(u, v, s);
  if (state === "today") { const x1 = W * TODAY_K; g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(x1, 0); for (let y = 0; y <= H; y += 25) g.lineTo(x1 - r() * 40, y); g.lineTo(W + 5, H); g.lineTo(W + 5, 0); g.closePath(); g.fill(); g.restore(); sq(0.5, 0.95, 70); sq(0.3, 0.7, 40); }
  g.strokeStyle = INK; g.lineWidth = 7; if (state === "today") g.strokeRect(4, 4, W * TODAY_K - 45, H - 8); else g.strokeRect(4, 4, W - 8, H - 8);
});
/** big dressmaker's scissors, open, blades toward the upper left; handles lower right */
const scissorsTex = () => ctex("sfScissors", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.lineJoin = "round";
  const blade = (ang: number) => { g.save(); g.translate(256, 256); g.rotate(ang);
    g.beginPath(); g.moveTo(-6, -22); g.lineTo(-236, -4); g.lineTo(-10, 26); g.closePath(); g.fillStyle = "#dfe4ea"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(130, 4); g.lineWidth = 44; g.stroke(); g.lineWidth = 22; g.strokeStyle = "#8a929c"; g.stroke();
    g.beginPath(); g.ellipse(170, 8, 58, 44, 0.15, 0, 7); g.lineWidth = 46; g.strokeStyle = INK; g.stroke(); g.lineWidth = 24; g.strokeStyle = "#c89a3c"; g.stroke(); g.restore(); };
  blade(0.2); blade(0.85);
  g.beginPath(); g.arc(256, 256, 17, 0, 7); g.fillStyle = "#6a7078"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
});
/** a cut square of the flag: red and white stripes ("rw"), plain red, plain white */
const snip = (key: string, cols: string[]) => ctex("sfSnip" + key, 256, 256, (g, r) => {
  const n = cols.length; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * 256) / n, 256, 256 / n + 1); });
  g.fillStyle = "rgba(60,40,20,0.12)"; for (let k = 0; k < 200; k++) g.fillRect(r() * 256, r() * 256, 10, 2);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242); });
const starTex = () => ctex("sfStar", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); star(g, 128, 136, 120); g.fillStyle = WHITE; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); });
const starBlueTex = () => ctex("sfStarB", 256, 256, (g) => { g.fillStyle = BLUE; g.fillRect(0, 0, 256, 256); star(g, 128, 136, 100); g.fillStyle = WHITE; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 248); });
const letterTex = (k: number) => ctex("sfLetter" + k, 320, 420, (g, r) => { g.fillStyle = k % 2 ? "#f4eedc" : "#efe4c8"; g.fillRect(0, 0, 320, 420); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 310, 410);
  g.strokeStyle = "#2a2a4a"; g.lineWidth = 6; g.lineCap = "round"; for (let y = 60; y < 360; y += 32) { g.beginPath(); g.moveTo(34, y); let x = 34; const e = 290 - r() * 80; while (x < e) { x += 14; g.lineTo(x, y - 4 + r() * 8); } g.stroke(); } });
const envTex = (k: number) => ctex("sfEnv" + k, 320, 200, (g) => { g.fillStyle = ["#f4ecd4", "#f2e8dc", "#e6ded0"][k % 3]; g.fillRect(0, 0, 320, 200); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 310, 190);
  g.beginPath(); g.moveTo(5, 5); g.lineTo(160, 112); g.lineTo(315, 5); g.lineWidth = 6; g.stroke(); g.fillStyle = "#a82a22"; g.beginPath(); g.arc(160, 112, 22, 0, 7); g.fill(); });
/** a folded flag bundle: stripes and a corner of the starry blue, tied with a cord */
const bundleTex = () => ctex("sfBundle", 512, 300, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? WHITE : RED; g.fillRect(0, k * 37.5, 512, 39); }
  g.fillStyle = BLUE; g.fillRect(0, 0, 200, 170); g.fillStyle = WHITE; for (const [x, y] of [[55, 50], [140, 50], [98, 120]]) { star(g, x, y, 30); g.fill(); }
  g.strokeStyle = "rgba(30,10,10,0.45)"; g.lineWidth = 8; for (const y of [105, 205]) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y - 30, 340, y + 30, 512, y - 6); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, 498, 286); });
const shipTex = () => ctex("sfShip", 512, 420, (g) => { g.clearRect(0, 0, 512, 420); g.lineJoin = "round"; g.strokeStyle = INK;
  g.lineWidth = 9; for (const [x, h] of [[150, 40], [260, 16], [370, 60]]) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x, h); g.stroke(); for (const [y, w, hh] of [[h + 30, 80, 70], [h + 118, 104, 90]]) { g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 18, x + w / 2, y); g.lineTo(x + w / 2 + 8, y + hh); g.quadraticCurveTo(x, y + hh + 22, x - w / 2 - 8, y + hh); g.closePath(); g.fillStyle = "#cfc4ac"; g.fill(); g.stroke(); } }
  g.beginPath(); g.moveTo(40, 320); g.lineTo(480, 320); g.lineTo(430, 400); g.lineTo(100, 400); g.closePath(); g.fillStyle = "#5a3a28"; g.fill(); g.stroke();
  g.fillStyle = "#e0b448"; for (let x = 120; x < 420; x += 46) g.fillRect(x, 344, 20, 18); });
/** a bursting shell: a spiky orange-yellow flash */
const burstTex = () => ctex("sfBurst", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (const [r, c] of [[124, "#e8642a"], [86, "#f8a83a"], [46, "#fff0b0"]] as [number, string][]) { g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12, q = k % 2 ? r * 0.55 : r; g.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); } });
/** a headstone's face: a carved cross-and-laurel, no words */
const stoneTex = () => ctex("sfStone", 320, 420, (g, r) => { g.clearRect(0, 0, 320, 420); g.beginPath(); g.moveTo(14, 414); g.lineTo(14, 150); g.arc(160, 150, 146, Math.PI, 0); g.lineTo(306, 414); g.closePath(); g.fillStyle = "#b8b2a6"; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(70,70,60,0.18)"; for (let k = 0; k < 300; k++) g.fillRect(r() * 320, r() * 420, 4, 4); g.restore(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke();
  g.strokeStyle = "#6e685e"; g.lineWidth = 16; g.beginPath(); g.moveTo(160, 90); g.lineTo(160, 230); g.moveTo(112, 138); g.lineTo(208, 138); g.stroke(); g.lineWidth = 7; for (const y of [280, 316, 352]) { g.beginPath(); g.moveTo(66, y); g.lineTo(254, y); g.stroke(); } });
const wreathTex = () => ctex("sfWreath", 256, 256, (g, r) => { g.clearRect(0, 0, 256, 256); for (let k = 0; k < 110; k++) { const a = r() * 6.3, q = 80 + r() * 26; g.fillStyle = ["#3e6a34", "#557e3c", "#2e5230"][k % 3]; g.beginPath(); g.ellipse(128 + Math.cos(a) * q, 128 + Math.sin(a) * q, 22, 11, a + 1.6, 0, 7); g.fill(); } for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? "#e8e2d4" : "#c0262f"; g.beginPath(); g.arc(128 + Math.cos(k * 0.7) * 92, 128 + Math.sin(k * 0.7) * 92, 12, 0, 7); g.fill(); } });
/** a quill: a bare shaft with a dark nib at the lower left (where the writing hand grips it) and a white feather above */
const quillTex = () => ctex("sfQuill", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineCap = "round"; const line = (x0: number, y0: number, x1: number, y1: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  line(20, 236, 150, 105, 17, INK); line(20, 236, 150, 105, 7, "#f4f2ea"); line(16, 240, 38, 217, 11, INK);
  g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = "#f4f2ea"; g.beginPath(); g.moveTo(112, 143); g.quadraticCurveTo(118, 56, 236, 18); g.quadraticCurveTo(226, 128, 112, 143); g.fill(); g.stroke(); line(112, 143, 210, 45, 5, INK); });
const glassTex = () => ctex("sfGlass", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = INK; g.lineWidth = 48; g.beginPath(); g.moveTo(150, 150); g.lineTo(236, 236); g.stroke(); g.lineWidth = 26; g.strokeStyle = "#6a4428"; g.stroke(); g.beginPath(); g.arc(100, 100, 80, 0, 7); g.fillStyle = "rgba(200,230,245,0.35)"; g.fill(); g.lineWidth = 34; g.strokeStyle = INK; g.stroke(); g.lineWidth = 18; g.strokeStyle = "#c89a3c"; g.stroke(); });
export const CARD_TEX: Record<string, () => ReturnType<typeof ctex>> = {
  flag_full: () => flagTex("full"), flag_cut: () => flagTex("cut"), flag_nostar: () => flagTex("nostar"), flag_holes: () => flagTex("holes"), flag_today: () => flagTex("today"),
  scissors: scissorsTex, rw: () => snip("rw", [RED, WHITE, RED]), red: () => snip("r", [RED]), white: () => snip("w", [WHITE]), blue: () => snip("b", [BLUE]),
  star: starTex, starblue: starBlueTex, letter: () => letterTex(0), letter2: () => letterTex(1), env: () => envTex(0), env2: () => envTex(1), env3: () => envTex(2),
  bundle: bundleTex, ship: shipTex, burst: burstTex, stone: stoneTex, wreath: wreathTex, quill: quillTex, glass: glassTex,
};
export const skyTex = (key: string, stops: [number, string][], clouds: string) => ctex("sfSky" + key, 512, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); for (const [k, c] of stops) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = clouds; for (let k = 0; k < 26; k++) { const x = r() * 512, y = 120 + r() * 640; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x + j * 16 - 40, y + r() * 8, 34, 9 + r() * 7, 0, 0, 7); g.fill(); } } });
export const brickTex = () => ctex("sfBrick", 512, 256, (g, r) => { g.fillStyle = "#c8b8a0"; g.fillRect(0, 0, 512, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { g.fillStyle = ["#9a4a36", "#a85640", "#8a4232", "#a05038"][Math.floor(r() * 4)]; g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } });
export const paperTex = () => ctex("sfWall", 512, 512, (g) => { g.fillStyle = "#4a6a5a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(216,190,120,0.28)";
  for (let y = 0; y < 512; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < 576; x += 128) { g.beginPath(); g.ellipse(x, y + 64, 14, 28, 0, 0, 6.3); g.fill(); g.beginPath(); g.arc(x, y + 22, 6, 0, 6.3); g.fill(); } });
export const floorTex = () => ctex("sfFloor", 512, 512, (g, r) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#9a7450", "#8c6844", "#a27c56"][i % 3]; g.fillRect(i * 64, 0, 64, 512); g.fillStyle = "#5a3e28"; g.fillRect(i * 64, 0, 3, 512); g.fillRect(i * 64, (i * 173) % 512, 64, 3); }
  g.fillStyle = "rgba(60,36,20,0.18)"; for (let k = 0; k < 500; k++) g.fillRect(r() * 512, r() * 512, 2, 14 + r() * 30); });
export const groundTex = (key: string, base: string) => ctex("sfGround" + key, 512, 512, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 2600; k++) { g.fillStyle = k % 2 ? "rgba(30,60,20,0.2)" : "rgba(210,230,140,0.18)"; g.fillRect(r() * 512, r() * 512, 3, 7); } });
export const seaTex = () => ctex("sfSea", 512, 512, (g, r) => { g.fillStyle = "#24405e"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(150,190,220,0.4)"; g.lineWidth = 4; for (let k = 0; k < 140; k++) { const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 7, x + 36, y); g.stroke(); } });
