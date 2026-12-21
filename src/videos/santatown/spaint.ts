// Painted textures for the Santa Claus world: log walls (round logs with pale chinking, a plank door, small glass windows),
// the post office's pigeonhole case full of letters, envelopes, a newspaper page, a children's letter to Santa, a held
// letter, a garland, the elves' tables. No readable words except where a shot needs them (none: names come from the pills).
import { ctex } from "../bridge/paint";

const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };

/** a log wall face wm x hm metres: round logs 0.3 m thick (lit on top, shaded under), pale chinking between them, each log
 *  its own shade with a little grain; optionally a plank door (doorX: 0..1 along the face) and small windows (warm when lit) */
export const logTex = (key: string, wm: number, hm: number, o: { door?: number; wins?: number[]; lit?: boolean; base?: string; night?: boolean; big?: boolean; folk?: boolean } = {}) => {
  const PX = 64, W = Math.round(wm * PX), H = Math.round(hm * PX), base = o.base ?? "#7a5a3c";
  return ctex("stLog" + key, W, H, (g, r) => {
    g.fillStyle = "#cfc2a6"; g.fillRect(0, 0, W, H);
    const lh = 0.3 * PX;
    for (let y = H; y > -lh; y -= lh) { const t = y - lh, c = shade(base, (r() - 0.5) * 0.25);
      const gr = g.createLinearGradient(0, t + 3, 0, y - 3); gr.addColorStop(0, shade(base, 0.28)); gr.addColorStop(0.35, c); gr.addColorStop(1, shade(base, -0.45));
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, t + 5); g.lineTo(W, t + 5); g.lineTo(W, y - 4); g.lineTo(0, y - 4); g.closePath(); g.fill();
      g.strokeStyle = "rgba(40,24,12,0.25)"; g.lineWidth = 2; for (let k = 0; k < W / 40; k++) { const x = r() * W; g.beginPath(); g.moveTo(x, t + 8 + r() * 4); g.lineTo(x + 20 + r() * 40, t + 8 + r() * 6); g.stroke(); } }
    // the log ends at both corners (sawn rounds), so the wall reads as stacked logs
    for (let y = H; y > 0; y -= lh) for (const x of [0, W]) { g.fillStyle = "#c8a878"; g.beginPath(); g.ellipse(x, y - lh / 2, lh * 0.32, lh * 0.42, 0, 0, 6.3); g.fill(); g.strokeStyle = "#5a3a20"; g.lineWidth = 3; g.stroke(); }
    for (const wx of o.wins ?? []) { const ww = (o.big ? 1.0 : 0.7) * PX, wh = (o.big ? 1.25 : 0.8) * PX, x = wx * W - ww / 2, y = o.big ? H * 0.2 : H * 0.32;
      g.fillStyle = "#4a3020"; g.fillRect(x - 8, y - 8, ww + 16, wh + 16);
      const gr = g.createLinearGradient(0, y, 0, y + wh);
      if (o.night) { gr.addColorStop(0, "#27407a"); gr.addColorStop(1, "#131f4a"); } else if (o.lit) { gr.addColorStop(0, "#ffe2a0"); gr.addColorStop(1, "#f0a850"); } else { gr.addColorStop(0, "#b8ccda"); gr.addColorStop(1, "#5a6c7e"); }
      g.fillStyle = gr; g.fillRect(x, y, ww, wh);
      if (o.night) { g.fillStyle = "#f4f2e6"; for (let k = 0; k < 7; k++) g.fillRect(x + 8 + ((k * 37) % (ww - 16)), y + 8 + ((k * 53) % (wh - 40)), 3, 3);
        g.fillStyle = "#f4f2e6"; g.beginPath(); g.arc(x + ww * 0.72, y + wh * 0.26, 9, 0, 6.3); g.fill(); g.fillStyle = "#27407a"; g.beginPath(); g.arc(x + ww * 0.72 + 5, y + wh * 0.26 - 3, 8, 0, 6.3); g.fill();
        g.fillStyle = "#eef2f8"; g.fillRect(x, y + wh - 9, ww, 9); }
      if (o.folk) { g.fillStyle = "#4a2c14"; for (const fx of [0.3, 0.7]) { g.beginPath(); g.arc(x + ww * fx, y + wh * 0.5, ww * 0.12, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x + ww * fx, y + wh * 0.5 + ww * 0.3, ww * 0.2, ww * 0.17, 0, Math.PI, 0); g.fill(); g.fillRect(x + ww * fx - ww * 0.2, y + wh * 0.5 + ww * 0.3, ww * 0.4, wh * 0.5 - ww * 0.3); } }
      g.fillStyle = "#e8e0d0"; g.fillRect(x, y + wh / 2 - 3, ww, 6); g.fillRect(x + ww / 2 - 3, y, 6, wh); }
    if (o.door !== undefined) { const dw = 0.95 * PX, dh = 1.95 * PX, x = o.door * W - dw / 2, y = H - dh;
      g.fillStyle = "#3a2414"; g.fillRect(x - 10, y - 10, dw + 20, dh + 10);
      for (let k = 0; k < 5; k++) { g.fillStyle = shade("#8a6440", (k % 2 ? -0.1 : 0.05)); g.fillRect(x + (k * dw) / 5, y, dw / 5 - 2, dh); }
      g.fillStyle = "#5a3a20"; g.fillRect(x, y + dh * 0.22, dw, 10); g.fillRect(x, y + dh * 0.72, dw, 10);
      // an iron latch bar across the plank edge, a brass knob with a rim and a bright highlight on a pale iron plate (never a dark disc)
      // (quick-fix: a small knob, about a fifth of the first size: a real knob is a few cm on a 95 cm door)
      { const kx = x + dw * 0.8, ky = y + dh * 0.5;
        g.fillStyle = "#8a7a62"; g.fillRect(kx - 13, ky - 2, 22, 4); g.fillStyle = "#c8b898"; g.fillRect(kx - 13, ky - 2, 22, 1.4);
        g.fillStyle = "#a89878"; g.beginPath(); g.arc(kx, ky, 5.2, 0, 6.3); g.fill();
        g.fillStyle = "#8a5a18"; g.beginPath(); g.arc(kx, ky, 3.7, 0, 6.3); g.fill();
        g.fillStyle = "#e6b84a"; g.beginPath(); g.arc(kx - 0.2, ky - 0.2, 3.0, 0, 6.3); g.fill();
        g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(kx - 1, ky - 1.2, 1.1, 0, 6.3); g.fill(); } }
  }); };

/** the post office's pigeonhole case: a dark wood grid of cubbies, letters standing in most of them */
export const pigeonTex = () => ctex("stPigeon", 1024, 640, (g, r) => {
  g.fillStyle = "#4a3020"; g.fillRect(0, 0, 1024, 640);
  const nx = 10, ny = 6, cw = 1024 / nx, ch = 640 / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * cw + 8, y = j * ch + 8, w = cw - 16, h = ch - 16;
    g.fillStyle = "#24160e"; g.fillRect(x, y, w, h);
    const n = Math.floor(r() * 4); for (let k = 0; k < n; k++) { const lw = w * (0.55 + r() * 0.3), lh = h * (0.45 + r() * 0.35), lx = x + 4 + r() * (w - lw - 8);
      g.fillStyle = ["#f4f0e4", "#e8dcc4", "#f2e6e0", "#e0e8f0"][k % 4]; g.fillRect(lx, y + h - lh, lw, lh); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2; g.strokeRect(lx, y + h - lh, lw, lh); } }
});
/** an envelope (front): pale paper, a red-and-blue air-mail-free plain border, a stamp, address lines */
export const envTex = (k = 0) => ctex("stEnv" + k, 320, 200, (g) => {
  g.fillStyle = ["#f6f2e6", "#f2e4e4", "#e6eef4", "#f4ecd4"][k % 4]; g.fillRect(0, 0, 320, 200);
  g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 312, 192);
  g.fillStyle = ["#c83a32", "#2e6a3a", "#3a4a9a", "#c8962a"][k % 4]; g.fillRect(246, 18, 54, 62);
  g.fillStyle = "#3a3040"; for (const [y, w] of [[104, 150], [130, 170], [156, 120]] as [number, number][]) g.fillRect(90, y, w, 9);
});
/** a newspaper page held open: a big red BELIEVE IT OR NOT! masthead, a boxed drawing of the little frame post office (porch, flag,
 *  a mail sack at the door) filling the middle, a headline bar and columns of grey type under it (Ripley's panel) */
export const newsTex = () => ctex("stNews2", 480, 620, (g, r) => {
  g.fillStyle = "#ece6d4"; g.fillRect(0, 0, 480, 620); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 472, 612);
  g.fillStyle = "#b8322a"; g.fillRect(16, 16, 448, 150); g.fillStyle = "#f6f0dc"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.font = "900 82px Arial Black, Impact, sans-serif"; g.fillText("BELIEVE IT", 240, 92); g.fillText("OR NOT!", 240, 156);
  // the boxed picture: a pale sky, snowy ground, the frame post office with a porch, a flag, a sack at the door
  g.fillStyle = "#d8e4ee"; g.fillRect(40, 186, 400, 236); g.fillStyle = "#f4f6f8"; g.fillRect(40, 382, 400, 40);
  g.fillStyle = "#8a6a4a"; g.fillRect(110, 286, 260, 100); g.fillStyle = "#5a3a28"; g.beginPath(); g.moveTo(96, 290); g.lineTo(240, 226); g.lineTo(384, 290); g.closePath(); g.fill();
  g.fillStyle = "#f4f6f8"; g.beginPath(); g.moveTo(110, 286); g.lineTo(240, 234); g.lineTo(370, 286); g.closePath(); g.fill();
  g.fillStyle = "#ece6d4"; g.fillRect(168, 330, 70, 56); g.fillStyle = "#3a2418"; g.fillRect(256, 316, 50, 70); g.fillStyle = "#9ab4cc"; g.fillRect(176, 338, 54, 32);
  g.fillStyle = "#3a2418"; g.fillRect(120, 308, 300 - 120, 8); g.fillRect(122, 386, 232, 10);
  g.fillStyle = "#2a4a8a"; g.fillRect(150, 300, 180, 26); g.fillStyle = "#f6f0dc"; g.font = "bold 22px Arial, sans-serif"; g.fillText("U.S. MAIL", 240, 320);
  g.fillStyle = "#3a3030"; g.fillRect(396, 244, 6, 150); g.fillStyle = "#c83a32"; g.fillRect(402, 244, 30, 18); g.fillStyle = "#f6f0dc"; g.fillRect(402, 262, 30, 8);
  g.fillStyle = "#b8ac90"; g.beginPath(); g.ellipse(332, 388, 22, 26, 0, 0, 6.3); g.fill();
  g.strokeStyle = "#120c16"; g.lineWidth = 6; g.strokeRect(40, 186, 400, 236);
  g.fillStyle = "#1e1a18"; g.fillRect(40, 440, 400, 22);
  for (let c = 0; c < 3; c++) for (let y = 484; y < 600; y += 16) { g.fillStyle = `rgba(40,34,30,${0.5 + r() * 0.3})`; g.fillRect(40 + c * 140, y, 120 - r() * 20, 7); }
});
/** a mail sack's stencilled patch: tan canvas, a blue panel with U.S. MAIL */
export const sackTex = () => ctex("stSackTx", 256, 256, (g) => { g.fillStyle = "#b8ac90"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(90,76,52,0.14)"; for (let k = 0; k < 400; k++) g.fillRect((k * 97) % 256, (k * 61) % 256, 7, 1);
  g.fillStyle = "#2a4a8a"; g.fillRect(14, 84, 228, 88); g.fillStyle = "#f2ecd8"; g.font = "bold 50px Arial, sans-serif"; g.textAlign = "center"; g.fillText("U.S. MAIL", 128, 146); });
/** a child's letter to Santa: lined paper, crayon scrawl lines, a drawn tree and a star */
export const kidLetterTex = () => ctex("stKidLetter", 432, 558, (g) => {
  g.fillStyle = "#fbf8ee"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.strokeStyle = "#9ab4d8"; g.lineWidth = 3; for (let y = 90; y < 520; y += 40) { g.beginPath(); g.moveTo(24, y); g.lineTo(408, y); g.stroke(); }
  g.strokeStyle = "#c8322a"; g.lineWidth = 10; g.lineCap = "round"; for (const [y, w] of [[80, 220], [120, 300], [160, 260], [200, 180]] as [number, number][]) { g.beginPath(); g.moveTo(40, y); for (let x = 40; x < 40 + w; x += 20) g.lineTo(x + 10, y - 8 + ((x / 20) % 2) * 10); g.stroke(); }
  g.fillStyle = "#2e8a3a"; g.beginPath(); g.moveTo(216, 270); g.lineTo(300, 470); g.lineTo(132, 470); g.closePath(); g.fill(); g.fillStyle = "#6a4020"; g.fillRect(200, 470, 32, 36);
  g.fillStyle = "#f0c020"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 12 : 28; g.lineTo(216 + rr * Math.cos(a), 262 + rr * Math.sin(a)); } g.closePath(); g.fill();
  for (const [x, y, c] of [[190, 380, "#e0322a"], [240, 420, "#2a5ac8"], [216, 340, "#f0c020"]] as [number, number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 11, 0, 6.3); g.fill(); }
});
/** a handwritten letter (a reply, an application): ruled ink lines, a signature flourish */
export const letterTex = () => ctex("stLetter", 432, 558, (g, r) => {
  g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.fillStyle = "#2a1e16"; g.fillRect(60, 50, 200, 14);
  g.strokeStyle = "#2a2a4a"; g.lineWidth = 5; g.lineCap = "round";
  for (let y = 110; y < 440; y += 30) { g.beginPath(); g.moveTo(50, y); let x = 50; const end = 380 - r() * 60; while (x < end) { x += 14; g.lineTo(x, y + (r() - 0.5) * 8); } g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(230, 500); g.bezierCurveTo(260, 460, 290, 530, 320, 480); g.bezierCurveTo(340, 460, 360, 500, 390, 486); g.stroke();
});
/** a red and green Christmas garland along a wall: a swag of pine with red baubles and a bow at each peak */
export const garlandTex = () => ctex("stGarland", 1024, 160, (g) => {
  g.clearRect(0, 0, 1024, 160);
  for (let s = 0; s < 4; s++) { const x0 = s * 256, x1 = x0 + 256;
    g.strokeStyle = "#2e6a3a"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(x0 + 10, 30); g.quadraticCurveTo((x0 + x1) / 2, 150, x1 - 10, 30); g.stroke();
    g.strokeStyle = "#3e8a4a"; g.lineWidth = 12; g.beginPath(); g.moveTo(x0 + 10, 26); g.quadraticCurveTo((x0 + x1) / 2, 140, x1 - 10, 26); g.stroke();
    // baubles hang on short gold strings tied into the swag (round 3: they used to float below it with no string)
    for (const t of [0.25, 0.5, 0.75]) { const x = x0 + 10 + t * 236, yc = 30 + 240 * t * (1 - t), yb = yc + 38;
      if (Math.abs(x - 512) < 90) continue; // the two beside the cross would hang behind its backing board: a string with no ball
      g.strokeStyle = "#e6c870"; g.lineWidth = 4.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, yc + 6); g.lineTo(x, yb - 8); g.stroke();
      g.fillStyle = "#e6c870"; g.fillRect(x - 4, yb - 13, 8, 6);
      g.fillStyle = ["#d8322a", "#e0b030", "#d8322a"][Math.round(t * 4) % 3]; g.beginPath(); g.arc(x, yb, 11, 0, 6.3); g.fill(); g.strokeStyle = "#120c16"; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = "#c8222a"; g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 - 18, 10); g.lineTo(x0 - 18, 50); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 + 38, 10); g.lineTo(x0 + 38, 50); g.closePath(); g.fill(); }
});
/** a refused application: the handwritten letter with a big red NO stamp across its upper half */
export const noLetterTex = () => ctex("stLetterNo", 432, 558, (g, r) => {
  g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.strokeStyle = "#2a2a4a"; g.lineWidth = 5; g.lineCap = "round";
  for (let y = 300; y < 520; y += 34) { g.beginPath(); g.moveTo(50, y); let x = 50; const end = 380 - r() * 60; while (x < end) { x += 14; g.lineTo(x, y + (r() - 0.5) * 8); } g.stroke(); }
  g.save(); g.translate(216, 150); g.rotate(-0.2);
  g.strokeStyle = "#d4201c"; g.lineWidth = 16; g.strokeRect(-170, -95, 340, 190); g.lineWidth = 6; g.strokeRect(-150, -77, 300, 154);
  g.fillStyle = "#d4201c"; g.font = "900 170px Montserrat, 'DejaVu Sans', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NO", 0, 8);
  g.restore();
});
/** snow lying on a roof: smooth pale snow, soft blue drifts and a few faint wind ripples along the slope; no tiles, no grid */
export const snowRoofTex = () => ctex("stSnowRoof2", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#f2f6f9"); gr.addColorStop(0.5, "#e8eef3"); gr.addColorStop(1, "#f0f4f7");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 40; k++) { const x = r() * 512, y = r() * 512, rx = 50 + r() * 90, ry = 10 + r() * 22;
    for (const dx of [-512, 0, 512]) { g.fillStyle = `rgba(160,180,200,${0.07 + r() * 0.07})`; g.beginPath(); g.ellipse(x + dx, y, rx, ry, 0, 0, 6.3); g.fill(); } }
  for (let k = 0; k < 24; k++) { const x = r() * 512, y = r() * 512, rx = 40 + r() * 80;
    for (const dx of [-512, 0, 512]) { g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(x + dx, y - 5, rx, 6, 0, 0, 6.3); g.fill(); } }
});
/** the night sky over the woods: deep blue fading to a paler band at the horizon, small stars */
export const nightSkyTex = () => ctex("stNightSky", 2048, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#0e1634"); gr.addColorStop(0.55, "#1e2c5a"); gr.addColorStop(0.82, "#3a4c7e"); gr.addColorStop(1, "#4a5a86");
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 260; k++) { const y = r() * 700; g.fillStyle = `rgba(240,240,255,${0.4 + r() * 0.5})`; g.beginPath(); g.arc(r() * 2048, y, 1 + r() * 1.8, 0, 6.3); g.fill(); }
});
/** an application marked SANTA FE: the handwritten letter with the town's name big across its top, ruled lines under it */
export const feLetterTex = () => ctex("stLetterFe", 432, 558, (g, r) => {
  g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.fillStyle = "#2a1e3a"; g.font = "900 112px Montserrat, 'DejaVu Sans', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillText("SANTA", 216, 150); g.fillText("FE", 216, 262);
  g.fillStyle = "#c83a32"; g.fillRect(70, 290, 292, 8);
  g.strokeStyle = "#2a2a4a"; g.lineWidth = 5; g.lineCap = "round";
  for (let y = 350; y < 520; y += 34) { g.beginPath(); g.moveTo(50, y); let x = 50; const end = 380 - r() * 60; while (x < end) { x += 14; g.lineTo(x, y + (r() - 0.5) * 8); } g.stroke(); }
});
/** the notice Brown holds: SANTA CLAUS with a thick red line struck through it */
export const struckTex = () => ctex("stStruck", 432, 558, (g) => {
  g.fillStyle = "#f4eedc"; g.fillRect(0, 0, 432, 558); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
  g.fillStyle = "#26304a"; g.font = "900 96px Montserrat, 'DejaVu Sans', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillText("SANTA", 216, 230); g.fillText("CLAUS", 216, 350);
  g.strokeStyle = "#d4201c"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(40, 400); g.lineTo(392, 150); g.stroke();
  g.beginPath(); g.moveTo(40, 150); g.lineTo(392, 400); g.stroke();
});
/** a painted plank sign: cream capitals on a dark green board with a pale border */
export const plankSignTex = (text: string) => ctex("stPlank" + text, 1024, 320, (g) => {
  g.fillStyle = "#2e5a40"; g.fillRect(0, 0, 1024, 320); g.strokeStyle = "#f2ead0"; g.lineWidth = 14; g.strokeRect(22, 22, 980, 276);
  g.fillStyle = "rgba(0,0,0,0.12)"; for (let y = 90; y < 320; y += 90) g.fillRect(0, y, 1024, 4);
  g.fillStyle = "#f6efd6"; g.textAlign = "center"; g.textBaseline = "middle";
  let px = 190; g.font = `900 ${px}px Montserrat, 'DejaVu Sans', Arial, sans-serif`; while (g.measureText(text).width > 880 && px > 40) { px -= 4; g.font = `900 ${px}px Montserrat, 'DejaVu Sans', Arial, sans-serif`; }
  g.fillText(text, 512, 166);
});
/** a framed portrait for the Washington office wall: a grey-haired man in a dark coat and white collar on a deep red ground, in a cream oval mat */
export const portraitTex = () => ctex("stPortrait", 400, 520, (g) => {
  g.fillStyle = "#6a2a2a"; g.fillRect(0, 0, 400, 520);
  g.fillStyle = "#e8dcc0"; g.beginPath(); g.ellipse(200, 260, 168, 224, 0, 0, 6.3); g.fill();
  g.fillStyle = "#2e3a4e"; g.beginPath(); g.ellipse(200, 260, 150, 206, 0, 0, 6.3); g.fill();
  g.save(); g.beginPath(); g.ellipse(200, 260, 150, 206, 0, 0, 6.3); g.clip();
  g.fillStyle = "#1e2230"; g.beginPath(); g.moveTo(40, 520); g.quadraticCurveTo(60, 380, 200, 372); g.quadraticCurveTo(340, 380, 360, 520); g.fill();
  g.fillStyle = "#f4f0e6"; g.beginPath(); g.moveTo(150, 372); g.lineTo(200, 440); g.lineTo(250, 372); g.lineTo(226, 356); g.lineTo(174, 356); g.fill();
  g.fillStyle = "#7a1e22"; g.beginPath(); g.moveTo(188, 410); g.lineTo(212, 410); g.lineTo(220, 500); g.lineTo(180, 500); g.fill();
  g.fillStyle = "#e8bc96"; g.fillRect(172, 316, 56, 52);
  g.fillStyle = "#e8bc96"; g.beginPath(); g.ellipse(200, 248, 76, 94, 0, 0, 6.3); g.fill();
  g.beginPath(); g.ellipse(124, 252, 12, 22, 0, 0, 6.3); g.ellipse(276, 252, 12, 22, 0, 0, 6.3); g.fill();
  g.fillStyle = "#b8b4ae"; g.beginPath(); g.ellipse(200, 168, 80, 42, 0, Math.PI, 0); g.fill(); g.fillRect(122, 160, 18, 70); g.fillRect(260, 160, 18, 70);
  g.fillStyle = "#1e1a18"; for (const x of [172, 228]) { g.beginPath(); g.arc(x, 240, 8, 0, 6.3); g.fill(); }
  g.strokeStyle = "#8a8680"; g.lineWidth = 9; g.lineCap = "round"; for (const x of [172, 228]) { g.beginPath(); g.moveTo(x - 20, 218); g.lineTo(x + 20, 216); g.stroke(); }
  g.fillStyle = "#b8b4ae"; g.beginPath(); g.moveTo(160, 292); g.quadraticCurveTo(200, 270, 240, 292); g.quadraticCurveTo(200, 312, 160, 292); g.fill();
  g.restore();
});
