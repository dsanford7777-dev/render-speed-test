// Painted textures for the FDNY world: the skies, signs, the papers people hold (the 1798 act with the department's name,
// the volunteers' petition, the state's 1865 order, the 1870 city charter), today's engine's sides with FDNY in gold, the
// steam engine's lettering panel (M.F.D. scraped off, F.D.N.Y. painted on), Dutch house fronts, brick row fronts.
// Big lettering only where it must be read; body text is drawn as lines.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const SERIF = "Georgia, 'DejaVu Serif', serif", TIMES = "'Times New Roman', Georgia, serif", SANS = "Montserrat, 'DejaVu Sans', sans-serif";

/** a sky all round: gradient, soft clouds, a far band low down (city roofs today and in the 1850s, low green land in 1648).
 *  Mirrored-repeat friendly (even edges) */
export type SkyKind = "today" | "dutch" | "old";
export const skyTex = (kind: SkyKind) => ctex("fdSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const pal: Record<SkyKind, [string, string, string, string]> = {
    today: ["#4a86c8", "#9cc4e6", "#e6ecee", "rgba(255,255,255,0.5)"], dutch: ["#5a8ec4", "#a8c8e2", "#ece8da", "rgba(255,255,255,0.55)"], old: ["#6a8eb8", "#b0c6da", "#e2e0d6", "rgba(250,250,246,0.5)"] };
  const [a, b, c, cl] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = 120 + r() * (W - 240), y = 120 + r() * 420, w = 140 + r() * 260;
    for (let k = 0; k < 6; k++) { g.fillStyle = cl; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.7, y + (r() - 0.5) * 30, w * (0.3 + 0.3 * r()), 16 + r() * 20, 0, 0, 6.3); g.fill(); } }
  if (kind === "dutch") { g.fillStyle = "#8a9a7a"; g.beginPath(); g.moveTo(0, HZ); for (let x = 0; x <= W; x += 64) g.lineTo(x, HZ - 10 - 14 * Math.sin(x * 0.006) - 8 * Math.sin(x * 0.017)); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill(); }
  else { // a far line of pine woods (soft, rounded tops: no flat grey building cards on the skyline)
    g.fillStyle = kind === "today" ? "#7e8e86" : "#8e9a8a"; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, HZ - 16 - 10 * Math.sin(x * 0.011) - 6 * Math.sin(x * 0.037 + 1) - 5 * Math.abs(Math.sin(x * 0.19)));
    g.lineTo(W, H); g.closePath(); g.fill(); }
  const gg = g.createLinearGradient(0, HZ - 120, 0, HZ + 30); gg.addColorStop(0, "rgba(226,226,220,0)"); gg.addColorStop(1, "rgba(226,226,220,0.75)"); g.fillStyle = gg; g.fillRect(0, HZ - 120, W, 150);
  g.fillStyle = kind === "dutch" ? "#7a8a64" : "#8a8a88"; g.fillRect(0, HZ + 30, W, H - HZ - 30);
});

/** a painted sign board: a frame line, one or two lines of lettering */
export const signTex = (text: string, sub = "", bg = "#efe2c2", fg = "#2a1f16", w = 1536, h = 384) => ctex("fdSign_" + text + sub + bg + fg + w + h, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(18, 18, w - 36, h - 36);
  if (sub) { fitText(g, text, w / 2, h * 0.4, h * 0.34, w - 160, fg, SERIF, "700"); fitText(g, sub, w / 2, h * 0.74, h * 0.2, w - 200, fg, SERIF, "700"); }
  else fitText(g, text, w / 2, h * 0.53, h * 0.52, w - 160, fg, SERIF, "700");
});
/** a sash window by day: glass with the sky's glare, white bars */
export const windowTex = () => ctex("fdWindow", 256, 288, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#b4c8d6"); gr.addColorStop(0.55, "#74889a"); gr.addColorStop(1, "#56687a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 288);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(30, 288); g.lineTo(110, 0); g.lineTo(150, 0); g.lineTo(70, 288); g.closePath(); g.fill();
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 270, 256, 18); g.fillRect(0, 0, 18, 288); g.fillRect(238, 0, 18, 288); g.fillRect(120, 0, 16, 288); g.fillRect(0, 136, 256, 16);
});

/** a held paper: aged sheet, optional heading lines, ruled lines of writing, a signature, an optional seal */
const paper = (key: string, heads: [string, number][], seal?: string, lines = 7, hl: Record<number, string> = {}) => ctex(key, 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4eedc");
  // highlighted heading lines: a marker band behind the words and a thick rule under them
  let y = 40; for (const [i, [t, sz]] of heads.entries()) { y += sz * 0.62;
    if (hl[i]) { g.font = `900 ${sz}px ${TIMES}`; const w = Math.min(580, g.measureText(t).width) + 36; g.fillStyle = hl[i]; g.fillRect(320 - w / 2, y - sz * 0.56, w, sz * 1.02); g.fillStyle = "#1e1610"; g.fillRect(320 - w / 2 + 10, y + sz * 0.44, w - 20, 9); }
    fitText(g, t, 320, y, sz, 580, "#1e1610", TIMES, "900"); y += sz * 0.5; }
  if (heads.length) { g.fillStyle = "#2a1f16"; g.fillRect(50, y + 6, 540, 5); y += 40; } else y = 90;
  for (let k = 0; k < lines; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(60, y + 10 + k * 40, 360 + r() * 150, 8); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 700); g.bezierCurveTo(140, 640, 180, 740, 240, 680); g.bezierCurveTo(280, 650, 300, 720, 360, 690); g.stroke();
  g.fillStyle = "#2a1f16"; g.fillRect(70, 724, 320, 4);
  if (seal) { g.fillStyle = seal; g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = k % 2 ? 62 : 74; g.lineTo(520 + rr * Math.cos(a), 700 + rr * Math.sin(a)); } g.closePath(); g.fill();
    g.strokeStyle = "#f4eedc"; g.lineWidth = 5; g.beginPath(); g.arc(520, 700, 44, 0, 6.3); g.stroke(); }
});
/** the 1798 act: the department's legal name in big type, the name's first words biggest */
const ACT: [string, number][] = [["THE FIRE", 124], ["DEPARTMENT", 104], ["OF THE", 52], ["CITY", 100], ["OF NEW YORK", 76]];
export const actTex = () => paper("fdAct", ACT, "#7a2a2a", 2);
/** the act with its words in order: "FIRE DEPARTMENT" marked first (yellow); then "CITY" marked second (blue) */
export const act1Tex = () => paper("fdAct1", ACT, "#7a2a2a", 2, { 0: "#ffd84a", 1: "#ffd84a" });
export const act2Tex = () => paper("fdAct2", ACT, "#7a2a2a", 2, { 0: "#ffd84a", 1: "#ffd84a", 3: "#8ec8f0" });
/** the volunteers' petition (1798): a sheet of writing, a row of signatures, no heading */
export const petitionTex = () => ctex("fdPetition", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f2ead6");
  for (let k = 0; k < 9; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(60, 80 + k * 42, 380 + r() * 140, 8); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 5;
  for (let k = 0; k < 8; k++) { const x = 70 + (k % 2) * 270, y = 520 + Math.floor(k / 2) * 66; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 50, y - 30, x + 90, y + 20, x + 150 + r() * 40, y - 10); g.stroke(); }
});
/** the state's order of 1865: lines of writing under a seal, no heading */
export const orderTex = () => paper("fdOrder", [], "#2a3a6a", 10);
/** the 1870 city charter: a bound document's cover page */
export const charterTex = () => paper("fdCharter", [["CITY", 130], ["CHARTER", 130], ["1870", 120]], "#7a5a1a", 4);

/** today's engine's side (the -z side shows the cab at the left of the picture, the +z side at the right): red, a white
 *  stripe, the cab's door with its window, roll-up compartment doors, FDNY in big gold letters outlined in black */
export const truckSideTex = (cabLeft: boolean) => ctex("fdTruck" + (cabLeft ? "L" : "R"), 2048, 560, (g, r) => {
  const W = 2048, H = 560, PX = W / 9.6, cabW = 2.3 * PX;
  g.fillStyle = "#c01e22"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(255,255,255,0.03)"; g.fillRect(r() * W, r() * H, 80, 6); }
  const cx0 = cabLeft ? 0 : W - cabW, bx0 = cabLeft ? cabW : 0, bw = W - cabW;
  // the cab: a big side window high up, the door's outline, a chrome handle, the white stripe under the window
  { const wx = cx0 + 0.18 * PX, ww = cabW - 0.36 * PX, wy = 0.18 * PX, wh = 0.95 * PX;
    const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, "#c8d8e6"); gr.addColorStop(1, "#5a6a7a"); g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
    g.fillStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.moveTo(wx + ww * 0.2, wy + wh); g.lineTo(wx + ww * 0.45, wy); g.lineTo(wx + ww * 0.6, wy); g.lineTo(wx + ww * 0.35, wy + wh); g.fill();
    g.strokeStyle = "#1a1a1e"; g.lineWidth = 10; g.strokeRect(wx, wy, ww, wh);
    g.strokeStyle = "rgba(40,8,10,0.6)"; g.lineWidth = 6; g.strokeRect(cx0 + 0.1 * PX, 0.1 * PX, cabW - 0.2 * PX, H - 0.25 * PX);
    g.fillStyle = "#d8d8dc"; g.fillRect(cx0 + (cabLeft ? cabW - 0.5 * PX : 0.2 * PX), 1.3 * PX, 0.3 * PX, 0.06 * PX); }
  g.fillStyle = "#f4f2ee"; g.fillRect(0, 1.18 * PX, W, 0.12 * PX);
  // roll-up compartment doors along the body (silver with ribs), below and above the stripe
  for (let k = 0; k < 4; k++) { const x = bx0 + 0.15 * PX + k * (bw - 0.3 * PX) / 4, w = (bw - 0.3 * PX) / 4 - 0.12 * PX;
    g.fillStyle = "#b8bcc2"; g.fillRect(x, 1.42 * PX, w, H - 1.6 * PX);
    for (let y = 1.42 * PX; y < H - 0.2 * PX; y += 14) { g.fillStyle = "rgba(60,60,70,0.25)"; g.fillRect(x, y, w, 3); }
    g.strokeStyle = "#5a1012"; g.lineWidth = 6; g.strokeRect(x, 1.42 * PX, w, H - 1.6 * PX); }
  // the cab door's emblem: a gold-rimmed Maltese cross under the window
  { const ex = (cabLeft ? 4.8 - 2.95 : 2.95 + 4.8) * PX, ey = 1.6 * PX, R = 0.3 * PX;
    g.save(); g.translate(ex, ey); g.lineJoin = "round";
    const arm = () => { g.beginPath(); g.moveTo(-0.22 * R, 0); g.lineTo(-0.55 * R, -R); g.lineTo(0, -0.78 * R); g.lineTo(0.55 * R, -R); g.lineTo(0.22 * R, 0); g.closePath(); };
    for (let k = 0; k < 4; k++) { g.save(); g.rotate((k * Math.PI) / 2); arm(); g.fillStyle = "#e0b040"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#1a1210"; g.stroke(); g.restore(); }
    g.beginPath(); g.arc(0, 0, 0.36 * R, 0, Math.PI * 2); g.fillStyle = "#f4f2ee"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#1a1210"; g.stroke();
    g.restore(); }
  // FDNY: big gold letters with a black rim across the body's upper half
  { const tx = bx0 + bw / 2, ty = 0.62 * PX; g.font = `900 ${0.92 * PX}px ${SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    let fs = 0.92 * PX; while (g.measureText("FDNY").width > bw * 0.7) { fs -= 4; g.font = `900 ${fs}px ${SANS}`; }
    g.lineWidth = 22; g.strokeStyle = "#1a1210"; g.strokeText("FDNY", tx, ty);
    const gg = g.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2); gg.addColorStop(0, "#ffe48a"); gg.addColorStop(0.5, "#e0b040"); gg.addColorStop(1, "#b07a1e"); g.fillStyle = gg; g.fillText("FDNY", tx, ty); }
  // the wheel arches: dark openings cut up into the body's bottom edge over each wheel (wheel centres 0.53 m up; the plane's
  // bottom is 0.55 m up and it is 2.4 m tall)
  for (const wx of [4.8 - 1.2, -4.8 + 2.2, -4.8 + 1.0]) { const ix = (cabLeft ? (4.8 - wx) : (wx + 4.8)) * PX, iy = H + (0.55 - 0.53) * (H / 2.4);
    g.beginPath(); g.arc(ix, iy, 0.64 * (H / 2.4), Math.PI, 0); g.closePath(); g.fillStyle = "#18161a"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#d8d8dc"; g.stroke(); }
});
/** the engine's front: a wide windscreen, the grille, headlights, a bumper */
export const truckFrontTex = () => ctex("fdTruckFront", 640, 800, (g) => {
  g.fillStyle = "#c01e22"; g.fillRect(0, 0, 640, 800);
  const gr = g.createLinearGradient(0, 40, 0, 300); gr.addColorStop(0, "#c8d8e6"); gr.addColorStop(1, "#5a6a7a"); g.fillStyle = gr; g.fillRect(30, 40, 580, 260);
  g.strokeStyle = "#1a1a1e"; g.lineWidth = 12; g.strokeRect(30, 40, 580, 260); g.fillRect(314, 40, 12, 260);
  g.fillStyle = "#c8cacf"; g.fillRect(150, 420, 340, 200); g.fillStyle = "#3a3a40"; for (let y = 440; y < 610; y += 22) g.fillRect(165, y, 310, 10);
  g.fillStyle = "#f4f2e6"; for (const x of [70, 510]) { g.fillRect(x, 460, 60, 60); g.fillRect(x, 540, 60, 40); }
  g.fillStyle = "#d8d8dc"; g.fillRect(0, 700, 640, 70);
});

/** the steam engine's lettering panel: dark green with a gold rule; `what` = the letters, `k` (0..1) how far along the
 *  change is: for "mfd-off", the M.F.D. being scraped away from left to right (k = 1: bare panel); for "fdny-on", F.D.N.Y.
 *  being painted letter by letter (k = 1: all four letters) */
export type PanelState = "mfd" | "mfd-off" | "fdny-on" | "fdny";
export const panelTex = (st: PanelState, k = 1) => { const q = Math.round(k * 12) / 12; return ctex("fdPanel" + st + q, 1024, 428, (g, r) => {
  g.fillStyle = "#24402e"; g.fillRect(0, 0, 1024, 428);
  g.strokeStyle = "#d8b04a"; g.lineWidth = 12; g.strokeRect(22, 22, 980, 384);
  g.font = `900 236px ${TIMES}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const draw = (t: string) => { g.lineWidth = 16; g.strokeStyle = "#2a1a0e"; g.strokeText(t, 512, 228); g.fillStyle = "#e8c04e"; g.fillText(t, 512, 228); };
  if (st === "mfd") draw("M.F.D.");
  if (st === "mfd-off") { g.save(); g.beginPath(); g.rect(40 + 944 * q, 0, 1024, 428); g.clip(); draw("M.F.D."); g.restore();
    // the scraped part: bare green with faint gold scratches
    for (let i = 0; i < 60 * q; i++) { g.fillStyle = "rgba(216,176,74,0.25)"; g.fillRect(40 + r() * 944 * q, 120 + r() * 200, 20 + r() * 50, 4); } }
  if (st === "fdny") { g.font = `900 210px ${TIMES}`; draw("F.D.N.Y."); }
  if (st === "fdny-on") { g.font = `900 210px ${TIMES}`; const full = "F.D.N.Y.", w = g.measureText(full).width, x0 = 512 - w / 2;
    // letters appear one by one (with their full stops), left to right
    const n = Math.floor(q * 4 + 1e-6); let shown = ""; const parts = ["F.", "D.", "N.", "Y."]; for (let i = 0; i < n; i++) shown += parts[i];
    g.textAlign = "left"; g.lineWidth = 16; g.strokeStyle = "#2a1a0e"; g.strokeText(shown, x0, 228); g.fillStyle = "#e8c04e"; g.fillText(shown, x0, 228); }
}); };

/** a Dutch house's gable front (1640s): small dark brick, a door with a split leaf, leaded windows with shutters, the gable's
 *  top drawn as part of the front (the texture is cut to the gable's outline by its geometry) */
export const dutchFrontTex = (seed: number, brick: string) => ctex("fdDutch" + seed + brick, 512, 768, (g, r0) => {
  let s = seed * 9301 + 49297; const r = () => { s = (s * 9301 + 49297) % 233280; return (s / 233280 + r0()) % 1; };
  g.fillStyle = brick; g.fillRect(0, 0, 512, 768);
  for (let y = 0; y < 768; y += 12) for (let x = -(y / 12 % 2) * 14; x < 512; x += 28) { g.fillStyle = `rgba(${r() > 0.5 ? "40,20,14" : "255,230,200"},${0.06 + r() * 0.08})`; g.fillRect(x + 1, y + 1, 26, 10); }
  g.fillStyle = "rgba(230,214,190,0.35)"; for (let y = 0; y < 768; y += 12) g.fillRect(0, y, 512, 2);
  const win = (x: number, y: number, w: number, h: number) => { g.fillStyle = "#2e3a44"; g.fillRect(x, y, w, h); g.strokeStyle = "#e8e0cc"; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
    g.fillStyle = "#2e5a3a"; g.fillRect(x - w * 0.42, y, w * 0.4, h); g.fillRect(x + w * 1.02, y, w * 0.4, h); g.fillStyle = "rgba(200,220,235,0.2)"; g.fillRect(x + 6, y + 6, w * 0.2, h - 12); };
  // ground floor: the door (split, upper half open dark) and a window; upper floor: two windows; the gable: one small window
  g.fillStyle = "#4a3020"; g.fillRect(300, 560, 110, 208); g.fillStyle = "#2a1a12"; g.fillRect(310, 570, 90, 90); g.strokeStyle = "#e8e0cc"; g.lineWidth = 6; g.strokeRect(300, 560, 110, 208);
  win(110, 590, 110, 110); win(110, 400, 100, 100); win(300, 400, 100, 100); win(206, 230, 100, 100);
  g.fillStyle = "#e8e0cc"; g.fillRect(0, 528, 512, 10); g.fillRect(0, 368, 512, 8);
});
/** a brick row front of the 1850s-60s (several storeys of tall sash windows, stone sills, a cornice band) */
export const rowFrontTex = (key: string, wm: number, hm: number, brick: string, shop: boolean) => { const PX = 48, W = Math.round(wm * PX), H = Math.round(hm * PX);
  return ctex("fdRow" + key, W, H, (g, r) => {
    g.fillStyle = brick; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 5) for (let x = -(y / 5 % 2) * 6; x < W; x += 12) { g.fillStyle = `rgba(${r() > 0.5 ? "40,16,10" : "255,220,190"},${0.05 + r() * 0.08})`; g.fillRect(x, y, 11, 4); }
    g.fillStyle = "#d8ccb4"; g.fillRect(0, 0, W, 0.5 * PX);
    const floors = Math.floor((hm - (shop ? 4 : 1)) / 3.2), nw = Math.max(2, Math.round(wm / 2.6));
    for (let f = 0; f < floors; f++) for (let i = 0; i < nw; i++) { const x = (i + 0.5) * (W / nw) - 0.45 * PX, y = 0.9 * PX + f * 3.2 * PX, w = 0.9 * PX, h = 1.8 * PX;
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#b4c8d8"); gr.addColorStop(1, "#6a7e90"); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.fillStyle = "rgba(255,255,255,0.3)"; g.beginPath(); g.moveTo(x + w * 0.15, y + h); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.8, y); g.lineTo(x + w * 0.4, y + h); g.closePath(); g.fill();
      g.strokeStyle = "#ece4d4"; g.lineWidth = 5; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
      g.fillStyle = "#d8ccb4"; g.fillRect(x - 6, y + h, w + 12, 8); g.fillRect(x - 6, y - 10, w + 12, 10); }
    if (shop) { const y = H - 3.6 * PX; g.fillStyle = "#3a3026"; g.fillRect(0, y, W, 0.5 * PX);
      // shop windows: glass with the sky's light at the top and a glare streak, goods on a display shelf behind it, wooden
      // mullions and a door with a glass panel (never flat dark boxes)
      for (let i = 0; i < nw; i++) { const x = i * (W / nw) + 0.3 * PX, w = W / nw - 0.6 * PX, y0 = y + 0.7 * PX, h0 = 2.6 * PX;
        const gr = g.createLinearGradient(0, y0, 0, y0 + h0); gr.addColorStop(0, "#c4d4e0"); gr.addColorStop(0.45, "#8a9cac"); gr.addColorStop(1, "#5a6672"); g.fillStyle = gr; g.fillRect(x, y0, w, h0);
        g.fillStyle = "#7a5a3a"; g.fillRect(x, y0 + h0 * 0.72, w, h0 * 0.05);
        const goods = ["#c84a3a", "#e0b040", "#4a7aa8", "#f0e8d8", "#5a8a4a"]; for (let k = 0; k < 6; k++) { const gx = x + (k + 0.5) * w / 6 - 0.15 * PX, gh = (0.25 + 0.2 * r()) * PX; g.fillStyle = goods[(k + i) % 5]; g.fillRect(gx, y0 + h0 * 0.72 - gh, 0.3 * PX, gh); }
        g.fillStyle = "rgba(255,255,255,0.32)"; g.beginPath(); g.moveTo(x + w * 0.1, y0 + h0); g.lineTo(x + w * 0.45, y0); g.lineTo(x + w * 0.62, y0); g.lineTo(x + w * 0.27, y0 + h0); g.closePath(); g.fill();
        g.strokeStyle = "#5a3a22"; g.lineWidth = 8; g.strokeRect(x, y0, w, h0); g.lineWidth = 5; g.beginPath(); g.moveTo(x + w / 2, y0); g.lineTo(x + w / 2, y0 + h0); g.moveTo(x, y0 + h0 * 0.3); g.lineTo(x + w, y0 + h0 * 0.3); g.stroke(); } }
  }); };
/** the dark interior seen through an open bay or arched door: deep shade, a faint floor and back-wall light */
export const bayTex = () => ctex("fdBay3", 512, 640, (g, r) => {
  // the engine bay's back wall, lamp-lit: whitewashed brick, darker toward the top, a warm pool of light low in the middle
  // (plain: hose coils and buckets hung on it read as symbols behind heads, fdny review 1)
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#6a5c4c"); gr.addColorStop(0.35, "#b8a88e"); gr.addColorStop(1, "#d8cab0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  for (let y = 0; y < 640; y += 22) for (let x = (y / 22) % 2 ? -20 : 0; x < 512; x += 48) { g.fillStyle = `rgba(90,70,50,${0.05 + r() * 0.05})`; g.fillRect(x, y, 46, 20); }
  const rg = g.createRadialGradient(256, 460, 20, 256, 460, 300); rg.addColorStop(0, "rgba(255,230,170,0.45)"); rg.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = rg; g.fillRect(0, 0, 512, 640);
});
/** Engine Company 6's plate: a white disc with a black 6 and a black rim */
export const sixTex = () => ctex("fdSix", 256, 256, (g) => {
  g.fillStyle = "#f2eee2"; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill(); g.strokeStyle = "#120c16"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 112, 0, 6.3); g.stroke();
  g.fillStyle = "#120c16"; g.font = `900 190px ${TIMES}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("6", 128, 140); });
/** smoke from a fire down the street: soft grey billows, darker at the base */
export const smokeTex = () => ctex("fdSmoke", 256, 256, (g) => {
  const rg = g.createRadialGradient(128, 128, 10, 128, 128, 126); rg.addColorStop(0, "rgba(96,90,88,0.95)"); rg.addColorStop(0.6, "rgba(110,104,100,0.8)"); rg.addColorStop(1, "rgba(120,114,110,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); });
/** a framed picture of a tiger on the clubroom's wall (Tammany's emblem) */
export const tigerTex = () => ctex("fdTiger", 512, 400, (g) => {
  g.fillStyle = "#b8902e"; g.fillRect(0, 0, 512, 400); g.fillStyle = "#e8dcc0"; g.fillRect(28, 28, 456, 344);
  g.fillStyle = "#d8862a"; g.beginPath(); g.ellipse(256, 230, 150, 70, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(390, 190, 52, 46, 0, 0, 6.3); g.fill();
  g.fillStyle = "#1e1612"; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(160 + k * 34, 230, 7, 54, 0.15, 0, 6.3); g.fill(); }
  for (const x of [170, 220, 300, 340]) { g.fillStyle = "#d8862a"; g.fillRect(x, 270, 26, 70); }
  g.fillStyle = "#1e1612"; g.beginPath(); g.arc(404, 182, 6, 0, 6.3); g.fill(); g.fillStyle = "#d8862a"; g.beginPath(); g.moveTo(108, 220); g.quadraticCurveTo(60, 160, 80, 120); g.lineWidth = 14; g.strokeStyle = "#d8862a"; g.stroke(); });

/** a flame (transparent card, bottom = base): ragged tongues, a white-yellow core to orange to a red tip; the base fades out
 *  softly so a card never shows a hard bottom edge (Crater review 1; fdny review 4: the race's fire was hard triangle cards) */
export const flameTex = () => ctex("fdFlame", 256, 512, (g) => {
  g.clearRect(0, 0, 256, 512);
  const tongue = (cx: number, w: number, top: number, col: string, a: number, lean = 0) => { g.fillStyle = col; g.globalAlpha = a; g.beginPath(); g.moveTo(cx - w, 470);
    g.bezierCurveTo(cx - w * 1.15, 360, cx - w * 0.3 + lean * 0.5, 280, cx + lean, top); g.bezierCurveTo(cx + w * 0.35 + lean * 0.5, 280, cx + w * 1.2, 340, cx + w, 470);
    g.bezierCurveTo(cx + w * 0.6, 512, cx - w * 0.6, 512, cx - w, 470); g.closePath(); g.fill(); };
  tongue(128, 112, 40, "#d8381a", 0.9); tongue(76, 50, 150, "#e2401c", 0.9, -18); tongue(186, 46, 170, "#e2401c", 0.9, 16);
  tongue(122, 90, 110, "#f47a1e", 0.97, -6); tongue(80, 34, 230, "#f68a22", 0.95, -10); tongue(178, 32, 240, "#f68a22", 0.95, 10);
  tongue(132, 62, 200, "#ffb432", 1, 4); tongue(126, 36, 300, "#fff0a0", 1);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "destination-out"; const gr = g.createLinearGradient(0, 512, 0, 380); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 380, 256, 132);
  g.globalCompositeOperation = "source-over";
});
/** a fire's glow: a soft warm disc that lights the wall round the flames */
export const glowTex = () => ctex("fdGlow", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,150,60,0.6)"); gr.addColorStop(0.45, "rgba(255,110,40,0.25)"); gr.addColorStop(1, "rgba(255,90,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** a burning window: the glass lit orange from inside, brighter low, the sash bars dark */
export const burnWinTex = () => ctex("fdBurnWin", 128, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#c8501e"); gr.addColorStop(0.6, "#ff9a30"); gr.addColorStop(1, "#ffd060"); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "#3a1a10"; g.lineWidth = 8; g.strokeRect(0, 0, 128, 256); g.beginPath(); g.moveTo(0, 128); g.lineTo(128, 128); g.stroke();
});
