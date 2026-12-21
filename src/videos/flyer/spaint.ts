// Painted textures for the Santa Claus world: log walls (round logs with pale chinking, a plank door, small glass windows),
// the post office's pigeonhole case full of letters, envelopes, a newspaper page, a children's letter to Santa, a held
// letter, a garland, the elves' tables. No readable words except where a shot needs them (none: names come from the pills).
import { ctex } from "../bridge/paint";

const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };

/** a log wall face wm x hm metres: round logs 0.3 m thick (lit on top, shaded under), pale chinking between them, each log
 *  its own shade with a little grain; optionally a plank door (doorX: 0..1 along the face) and small windows (warm when lit) */
export const logTex = (key: string, wm: number, hm: number, o: { door?: number; wins?: number[]; lit?: boolean; base?: string } = {}) => {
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
    for (const wx of o.wins ?? []) { const ww = 0.7 * PX, wh = 0.8 * PX, x = wx * W - ww / 2, y = H * 0.32;
      g.fillStyle = "#4a3020"; g.fillRect(x - 8, y - 8, ww + 16, wh + 16);
      const gr = g.createLinearGradient(0, y, 0, y + wh); if (o.lit) { gr.addColorStop(0, "#ffe2a0"); gr.addColorStop(1, "#f0a850"); } else { gr.addColorStop(0, "#b8ccda"); gr.addColorStop(1, "#5a6c7e"); }
      g.fillStyle = gr; g.fillRect(x, y, ww, wh); g.fillStyle = "#e8e0d0"; g.fillRect(x, y + wh / 2 - 3, ww, 6); g.fillRect(x + ww / 2 - 3, y, 6, wh); }
    if (o.door !== undefined) { const dw = 0.95 * PX, dh = 1.95 * PX, x = o.door * W - dw / 2, y = H - dh;
      g.fillStyle = "#3a2414"; g.fillRect(x - 10, y - 10, dw + 20, dh + 10);
      for (let k = 0; k < 5; k++) { g.fillStyle = shade("#8a6440", (k % 2 ? -0.1 : 0.05)); g.fillRect(x + (k * dw) / 5, y, dw / 5 - 2, dh); }
      g.fillStyle = "#5a3a20"; g.fillRect(x, y + dh * 0.22, dw, 10); g.fillRect(x, y + dh * 0.72, dw, 10);
      g.fillStyle = "#2a2a2e"; g.beginPath(); g.arc(x + dw * 0.82, y + dh * 0.5, 6, 0, 6.3); g.fill(); }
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
/** a newspaper page held open: a masthead bar, a big headline bar, columns of grey type and one boxed drawing (Ripley's panel) */
export const newsTex = () => ctex("stNews", 480, 620, (g, r) => {
  g.fillStyle = "#ece6d4"; g.fillRect(0, 0, 480, 620); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 472, 612);
  g.fillStyle = "#1e1a18"; g.fillRect(40, 30, 400, 44); g.fillRect(40, 92, 400, 14); g.fillStyle = "#2a2420"; g.fillRect(40, 124, 300, 30);
  for (let c = 0; c < 3; c++) for (let y = 176; y < 590; y += 16) { if (c === 1 && y > 200 && y < 420) continue; g.fillStyle = `rgba(40,34,30,${0.5 + r() * 0.3})`; g.fillRect(40 + c * 140, y, 120 - r() * 20, 7); }
  // the boxed cartoon panel in the middle column: a little drawing of a frame building with a flag
  g.fillStyle = "#f8f4e8"; g.fillRect(176, 204, 128, 206); g.strokeStyle = "#120c16"; g.lineWidth = 5; g.strokeRect(176, 204, 128, 206);
  g.fillStyle = "#3a3030"; g.beginPath(); g.moveTo(196, 330); g.lineTo(240, 290); g.lineTo(284, 330); g.closePath(); g.fill(); g.fillRect(202, 330, 76, 50);
  g.fillStyle = "#f8f4e8"; g.fillRect(232, 350, 16, 30);
  g.fillStyle = "#3a3030"; g.fillRect(268, 250, 4, 60); g.fillRect(272, 250, 22, 14);
});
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
    for (const t of [0.25, 0.5, 0.75]) { const x = x0 + 10 + t * 236, y = 30 + 4 * t * (1 - t) * 120 * 0.8 + 18; g.fillStyle = ["#d8322a", "#e0b030", "#d8322a"][Math.round(t * 4) % 3]; g.beginPath(); g.arc(x, y, 13, 0, 6.3); g.fill(); g.strokeStyle = "#120c16"; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = "#c8222a"; g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 - 18, 10); g.lineTo(x0 - 18, 50); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x0 + 10, 30); g.lineTo(x0 + 38, 10); g.lineTo(x0 + 38, 50); g.closePath(); g.fill(); }
});
/** snowy shingle roof: pale snow with a few darker shingle rows showing at the eaves */
export const snowRoofTex = () => ctex("stSnowRoof", 256, 256, (g, r) => {
  g.fillStyle = "#eef2f4"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(150,165,180,${0.08 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 20 + r() * 40, 6 + r() * 8, 0, 0, 6.3); g.fill(); }
});
/** the night sky over the woods: deep blue fading to a paler band at the horizon, small stars */
export const nightSkyTex = () => ctex("stNightSky", 2048, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#0e1634"); gr.addColorStop(0.55, "#1e2c5a"); gr.addColorStop(0.82, "#3a4c7e"); gr.addColorStop(1, "#4a5a86");
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  for (let k = 0; k < 260; k++) { const y = r() * 700; g.fillStyle = `rgba(240,240,255,${0.4 + r() * 0.5})`; g.beginPath(); g.arc(r() * 2048, y, 1 + r() * 1.8, 0, 6.3); g.fill(); }
});
/** the 1948 contract: long legal paper, a heavy rule at the top, a seal, typed lines, two signature lines (no readable words) */
export const contractTex = () => ctex("fwContract", 432, 600, (g, r) => {
  g.fillStyle = "#f4f0e2"; g.fillRect(0, 0, 432, 600); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 592);
  g.fillStyle = "#1e1a18"; g.fillRect(60, 40, 312, 22); g.fillRect(110, 74, 212, 10);
  for (let y = 112; y < 470; y += 17) { g.fillStyle = `rgba(40,34,30,${0.55 + r() * 0.25})`; g.fillRect(44, y, 344 - (y % 51 === 10 ? 120 : r() * 30), 6); }
  g.fillStyle = "#b8322a"; g.beginPath(); g.arc(96, 528, 30, 0, 6.3); g.fill(); g.fillStyle = "#e8d080"; g.beginPath(); g.arc(96, 528, 14, 0, 6.3); g.fill();
  g.fillStyle = "#1e1a18"; g.fillRect(170, 506, 210, 4); g.fillRect(170, 556, 210, 4);
  g.strokeStyle = "#2a3a7a"; g.lineWidth = 4; g.beginPath(); g.moveTo(180, 500); g.bezierCurveTo(220, 470, 240, 520, 300, 490); g.stroke(); });
/** the contract's clause (d) as a big-print excerpt (a held page): the words that matter, "CONTROLLED FLIGHT" marked in yellow */
export const clauseTex = () => ctex("fwClause", 432, 600, (g) => {
  g.fillStyle = "#f4f0e2"; g.fillRect(0, 0, 432, 600); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 592);
  g.textAlign = "center"; g.textBaseline = "middle"; const fit = (t: string, px: number, maxW: number) => { g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; while (g.measureText(t).width > maxW && px > 20) { px -= 2; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; } };
  g.fillStyle = "#6a6258"; fit("CONTRACT  2 (d)", 30, 360); g.fillText("CONTRACT  2 (d)", 216, 44); g.fillRect(40, 72, 352, 4);
  g.fillStyle = "#1e1a18"; fit("A MAN UNDER ITS OWN POWER IN", 44, 372); g.fillText("A MAN UNDER ITS OWN POWER IN", 216, 112);
  g.fillStyle = "#ffd84a"; g.fillRect(24, 146, 384, 150); g.strokeStyle = "#120c16"; g.lineWidth = 5; g.strokeRect(24, 146, 384, 150);
  g.fillStyle = "#120c16"; for (const [t, y] of [["CONTROLLED", 190], ["FLIGHT", 260]] as [string, number][]) { fit(t, 84, 350); g.fillText(t, 216, y); }
  g.fillStyle = "#1e1a18"; [["ANY EARLIER AIRCRAFT", 360], ["CAPABLE OF CARRYING", 424], ["A MAN", 488]].forEach(([t, y]) => { fit(t as string, 46, 372); g.fillText(t as string, 216, y as number); }); });
/** the 1942 report: a grey-blue paper-bound pamphlet cover, a title block of bars, a seal ring */
export const reportTex = () => ctex("fwReport2", 432, 600, (g) => {
  // a bound bulletin: dark blue cloth cover, a darker spine with stitches on the left, a cream title panel with SMITHSONIAN and 1942
  g.fillStyle = "#2c4a78"; g.fillRect(0, 0, 432, 600); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 592);
  g.fillStyle = "#18294a"; g.fillRect(8, 8, 46, 584); g.strokeStyle = "#e8c860"; g.lineWidth = 4; for (let y = 40; y < 580; y += 36) { g.beginPath(); g.moveTo(22, y); g.lineTo(40, y); g.stroke(); }
  g.fillStyle = "#f2ead0"; g.fillRect(84, 70, 308, 460); g.strokeStyle = "#e8c860"; g.lineWidth = 8; g.strokeRect(84, 70, 308, 460); g.strokeStyle = "#120c16"; g.lineWidth = 4; g.strokeRect(94, 80, 288, 440);
  g.textAlign = "center"; g.textBaseline = "middle"; const fit = (t: string, px: number, maxW: number) => { g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; while (g.measureText(t).width > maxW && px > 20) { px -= 2; g.font = `900 ${px}px Impact, "Arial Narrow", "Arial Black", sans-serif`; } };
  g.fillStyle = "#1e1a18"; fit("SMITHSONIAN", 70, 262); g.fillText("SMITHSONIAN", 238, 160);
  g.fillStyle = "#6a6258"; g.fillRect(120, 214, 236, 6); g.fillRect(120, 232, 236, 3);
  g.fillStyle = "#b8322a"; fit("1942", 190, 262); g.fillText("1942", 238, 340);
  g.fillStyle = "#6a6258"; g.fillRect(120, 440, 236, 3); g.fillRect(120, 456, 236, 6); });
/** a one-dollar bill: green-grey paper, a dark border, a portrait oval, a big 1 in the corners */
export const dollarTex = () => ctex("fwDollar", 400, 170, (g) => {
  g.fillStyle = "#dfe6d2"; g.fillRect(0, 0, 400, 170); g.strokeStyle = "#2a4a32"; g.lineWidth = 10; g.strokeRect(6, 6, 388, 158);
  g.fillStyle = "#cfdcc2"; g.beginPath(); g.ellipse(200, 85, 46, 56, 0, 0, 6.3); g.fill(); g.strokeStyle = "#2a4a32"; g.lineWidth = 4; g.stroke();
  g.fillStyle = "#3a4a3a"; g.beginPath(); g.ellipse(200, 78, 20, 25, 0, 0, 6.3); g.fill(); g.fillRect(180, 100, 40, 30);
  g.fillStyle = "#1e3a26"; g.font = "bold 54px Georgia, serif"; g.textAlign = "center"; g.fillText("1", 44, 66); g.fillText("1", 356, 150);
  g.fillStyle = "#2a4a32"; g.fillRect(80, 120, 70, 8); g.fillRect(250, 30, 70, 8); });
