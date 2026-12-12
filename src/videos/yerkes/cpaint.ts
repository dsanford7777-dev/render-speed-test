// Painted textures for the Yerkes world: the skies, signs and name boards, the papers people hold (the city bond, the
// newspaper, the treasury ledger, the sentence, the pardon, the tunnel plan, the placard), the tunnel's iron rings, the
// station's tiles, the auction painting, lit windows. Big lettering only where it must be read; body text is drawn as lines.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const SERIF = "Georgia, 'DejaVu Serif', serif", TIMES = "'Times New Roman', Georgia, serif", SANS = "Montserrat, 'DejaVu Sans', sans-serif";

/** a city sky all round: gradient, soft clouds, a far hazy skyline band low down. Mirrored-repeat friendly (even edges) */
export type SkyKind = "philly" | "chicago" | "london" | "night";
export const skyTex = (kind: SkyKind) => ctex("ykSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const pal: Record<SkyKind, [string, string, string, string]> = {
    philly: ["#5a8ac4", "#a6c6e2", "#e8e6dc", "rgba(255,255,255,0.42)"], chicago: ["#4c80c0", "#9ec2e2", "#eae8de", "rgba(255,255,255,0.45)"],
    london: ["#7a8ea8", "#b6c2cc", "#dcdcd4", "rgba(246,246,244,0.5)"], night: ["#0e1430", "#1e2a50", "#3a4060", "rgba(80,90,130,0.3)"] };
  const [a, b, c, cl] = pal[kind];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < (kind === "london" ? 16 : 9); i++) { const x = 120 + r() * (W - 240), y = 120 + r() * 420, w = 140 + r() * 260;
    for (let k = 0; k < 6; k++) { g.fillStyle = cl; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.7, y + (r() - 0.5) * 30, w * (0.3 + 0.3 * r()), 16 + r() * 20, 0, 0, 6.3); g.fill(); } }
  if (kind === "night") for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.5})`; g.fillRect(r() * W, r() * HZ * 0.8, 2, 2); }
  // a far skyline band: blocky roofs in a haze, soft (no ruled edges at this distance)
  g.fillStyle = kind === "night" ? "#22284a" : kind === "london" ? "#a8aab0" : "#a4aab8";
  let x = 0; while (x < W) { const w = 30 + r() * 90, h = 20 + r() * 70; g.fillRect(x, HZ - h, w + 1, H - HZ + h); if (r() > 0.85) g.fillRect(x + w * 0.4, HZ - h - 40 - r() * 30, 8, 60); x += w; }
  const gg = g.createLinearGradient(0, HZ - 120, 0, HZ + 30); gg.addColorStop(0, "rgba(220,220,214,0)"); gg.addColorStop(1, kind === "night" ? "rgba(40,44,70,0.7)" : "rgba(222,222,214,0.75)"); g.fillStyle = gg; g.fillRect(0, HZ - 120, W, 150);
  g.fillStyle = kind === "night" ? "#1a1e34" : "#8a8a88"; g.fillRect(0, HZ + 30, W, H - HZ - 30);
});

/** a painted sign board: a frame line, one or two lines of lettering */
export const signTex = (text: string, sub = "", bg = "#efe2c2", fg = "#2a1f16", w = 1536, h = 384) => ctex("ykSign_" + text + sub + bg + fg + w + h, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(18, 18, w - 36, h - 36);
  if (sub) { fitText(g, text, w / 2, h * 0.4, h * 0.34, w - 160, fg, SERIF, "700"); fitText(g, sub, w / 2, h * 0.74, h * 0.2, w - 200, fg, SERIF, "700"); }
  else fitText(g, text, w / 2, h * 0.53, h * 0.52, w - 160, fg, SERIF, "700");
});
/** a station's name board on the tunnel wall: white lettering on a coloured band with a dark border (1906 style, no roundel) */
export const nameBoardTex = (text: string, bg: string) => ctex("ykBoard_" + text + bg, 1536, 300, (g) => {
  g.fillStyle = "#1e1a18"; g.fillRect(0, 0, 1536, 300); g.fillStyle = bg; g.fillRect(16, 16, 1504, 268);
  fitText(g, text, 768, 158, 190, 1400, "#ffffff", SANS, "800"); });

export const windowTex = () => ctex("ykWindow", 256, 288, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#b4c8d6"); gr.addColorStop(0.55, "#74889a"); gr.addColorStop(1, "#56687a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 288);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(30, 288); g.lineTo(110, 0); g.lineTo(150, 0); g.lineTo(70, 288); g.closePath(); g.fill();
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 270, 256, 18); g.fillRect(0, 0, 18, 288); g.fillRect(238, 0, 18, 288); g.fillRect(120, 0, 16, 288); g.fillRect(0, 136, 256, 16);
});

/** a held paper: aged sheet, a big heading, a second line, ruled lines of writing, a signature, an optional seal */
const paper = (key: string, head: string, sub: string, seal?: string) => ctex(key, 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#f4eedc");
  fitText(g, head, 320, 100, 104, 570, "#2a1f16", TIMES, "900");
  fitText(g, sub, 320, 196, 54, 570, "#2a1f16", TIMES, "900");
  g.fillStyle = "#2a1f16"; g.fillRect(50, 236, 540, 5);
  for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(60, 280 + k * 40, 360 + r() * 150, 8); }
  g.strokeStyle = "#1f2a5a"; g.lineWidth = 6; g.beginPath(); g.moveTo(80, 660); g.bezierCurveTo(140, 600, 180, 700, 240, 640); g.bezierCurveTo(280, 610, 300, 680, 360, 650); g.stroke();
  g.fillStyle = "#2a1f16"; g.fillRect(70, 684, 320, 4);
  if (seal) { g.fillStyle = seal; g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = k % 2 ? 70 : 84; g.lineTo(510 + rr * Math.cos(a), 660 + rr * Math.sin(a)); } g.closePath(); g.fill();
    g.strokeStyle = "#f4eedc"; g.lineWidth = 5; g.beginPath(); g.arc(510, 660, 50, 0, 6.3); g.stroke(); }
});
export const bondTex = () => paper("ykBond", "CITY LOAN", "CITY OF PHILADELPHIA", "#2a5a3a");
export const ledgerTex = () => paper("ykLedger", "CITY TREASURY", "AMOUNT DUE", "#7a2a2a");
export const sentenceTex = () => paper("ykSentence", "SENTENCE", "LARCENY", "#2a2a2a");
export const pardonTex = () => paper("ykPardon", "PARDON", "PENNSYLVANIA", "#7a5a1a");
/** a newspaper front page: masthead, the big headline about the fire, columns, a woodcut of flames */
export const newsTex = () => ctex("ykNews", 640, 820, (g, r) => {
  oldPaper(g, r, 640, 820, "#ece6d6");
  fitText(g, "THE EVENING NEWS", 320, 56, 46, 580, "#1e1a18", TIMES, "900");
  g.fillStyle = "#1e1a18"; g.fillRect(30, 86, 580, 4); g.fillRect(30, 96, 580, 2);
  fitText(g, "CHICAGO", 320, 168, 120, 590, "#1e1a18", TIMES, "900");
  fitText(g, "IN FLAMES", 320, 280, 110, 590, "#1e1a18", TIMES, "900");
  g.fillStyle = "#3a2a22"; g.fillRect(60, 350, 520, 210);
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? "#e8a040" : "#f2d070"; const x = 80 + r() * 480, h = 60 + r() * 120; g.beginPath(); g.moveTo(x - 24, 560); g.quadraticCurveTo(x - 10, 560 - h * 0.6, x, 560 - h); g.quadraticCurveTo(x + 10, 560 - h * 0.6, x + 24, 560); g.fill(); }
  for (let c = 0; c < 3; c++) for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(30,26,24,0.55)"; g.fillRect(40 + c * 196, 600 + k * 34, 150 + r() * 26, 8); }
});
/** the engineer's tunnel plan (fix 4: a dark blueprint read as a black slab at phone size): a pale drawing sheet, its title
 *  in big ink letters, a bold tunnel ring with a train's outline inside it, and the line's route along the bottom */
export const planTex = () => ctex("ykPlan", 820, 640, (g, r) => {
  oldPaper(g, r, 820, 640, "#f1ead8"); g.strokeStyle = "#1e3a72"; g.lineWidth = 10; g.strokeRect(18, 18, 784, 604);
  fitText(g, "TUBE PLAN", 410, 104, 108, 740, "#1e3a72", SANS, "900");
  g.lineWidth = 16; g.beginPath(); g.arc(240, 380, 150, 0, 6.3); g.stroke();
  g.fillStyle = "#c0402a"; g.beginPath(); g.moveTo(150, 470); g.lineTo(150, 340); g.quadraticCurveTo(150, 290, 200, 290); g.lineTo(280, 290); g.quadraticCurveTo(330, 290, 330, 340); g.lineTo(330, 470); g.closePath(); g.fill();
  g.fillStyle = "#f1ead8"; g.fillRect(175, 320, 50, 50); g.fillRect(255, 320, 50, 50);
  g.strokeStyle = "#1e3a72"; g.lineWidth = 14; g.beginPath(); g.moveTo(450, 560); g.bezierCurveTo(540, 420, 650, 520, 770, 300); g.stroke();
  g.fillStyle = "#1e3a72"; for (const [x, y] of [[450, 560], [580, 470], [690, 450], [770, 300]]) { g.beginPath(); g.arc(x, y, 22, 0, 6.3); g.fill(); }
});
/** a protest placard on a stick: big painted words */
export const placardTex = () => ctex("ykPlacard", 900, 600, (g) => {
  g.fillStyle = "#f2ecdc"; g.fillRect(0, 0, 900, 600); g.strokeStyle = "#1e1a18"; g.lineWidth = 18; g.strokeRect(9, 9, 882, 582);
  fitText(g, "NO 50-YEAR", 450, 200, 170, 820, "#b02a20", SANS, "900"); fitText(g, "FRANCHISE!", 450, 400, 170, 820, "#1e1a18", SANS, "900"); });
/** the auction's painting: a gilt frame round a pastoral landscape */
export const paintingTex = () => ctex("ykPainting", 820, 640, (g, r) => {
  g.fillStyle = "#b8902e"; g.fillRect(0, 0, 820, 640); g.fillStyle = "#8a6a1e"; g.fillRect(30, 30, 760, 580);
  const sky = g.createLinearGradient(0, 50, 0, 380); sky.addColorStop(0, "#7a9ac8"); sky.addColorStop(1, "#e8d8b0"); g.fillStyle = sky; g.fillRect(50, 50, 720, 540);
  g.fillStyle = "#5a7a3e"; g.beginPath(); g.moveTo(50, 420); g.quadraticCurveTo(300, 330, 520, 400); g.quadraticCurveTo(660, 440, 770, 380); g.lineTo(770, 590); g.lineTo(50, 590); g.fill();
  g.fillStyle = "#3e5a2a"; for (let i = 0; i < 5; i++) { const x = 120 + i * 140 + r() * 30; g.beginPath(); g.ellipse(x, 360 + r() * 30, 40, 60, 0, 0, 6.3); g.fill(); g.fillStyle = "#4a3420"; g.fillRect(x - 5, 400, 10, 50); g.fillStyle = "#3e5a2a"; }
  g.fillStyle = "#6a8ab0"; g.beginPath(); g.ellipse(420, 520, 200, 30, 0, 0, 6.3); g.fill();
});
/** the running tunnel's cast-iron segments: ring flanges (bands round), bolt rows, rust-dark grey */
export const ringTex = () => ctex("ykRing", 512, 512, (g, r) => {
  g.fillStyle = "#4a4644"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? "rgba(110,70,40,0.10)" : "rgba(20,18,18,0.10)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 6.3); g.fill(); }
  g.fillStyle = "#2e2a28"; g.fillRect(0, 0, 512, 36); g.fillStyle = "#6a6260"; g.fillRect(0, 36, 512, 8);
  g.fillStyle = "#2e2a28"; g.fillRect(0, 252, 512, 14);
  g.fillStyle = "#26221f"; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(32 + k * 64, 18, 7, 0, 6.3); g.fill(); }
});
/** the station's glazed tiles: cream with a coloured frieze band (the band's colour per station) */
export const tileTex = (band: string) => ctex("ykTile" + band, 512, 512, (g, r) => {
  g.fillStyle = "#e8e0cc"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 64) { g.fillStyle = `rgba(${200 + r() * 30},${190 + r() * 30},${170 + r() * 30},0.35)`; g.fillRect(x + 1, y + 1, 62, 30); }
  g.strokeStyle = "rgba(120,110,90,0.35)"; g.lineWidth = 2; for (let y = 0; y <= 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  void band;
});
/** a lit window at night: warm glow, sash bars */
export const litWinTex = () => ctex("ykLitWin", 128, 192, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, "#ffe2a0"); gr.addColorStop(1, "#e8a858"); g.fillStyle = gr; g.fillRect(0, 0, 128, 192);
  g.fillStyle = "#3a2a20"; g.fillRect(0, 0, 128, 10); g.fillRect(0, 182, 128, 10); g.fillRect(0, 0, 10, 192); g.fillRect(118, 0, 10, 192); g.fillRect(59, 0, 10, 192); g.fillRect(0, 90, 128, 10); });
/** Lots Road's long brick front: tall round-headed windows in one high row over a row of lower ones, stone bands, buttress
 *  piers between bays (drawn, not modelled) */
export const lotsFrontTex = () => ctex("ykLotsFront", 2048, 640, (g, r) => {
  const W = 2048, H = 640, PX = W / 130;
  g.fillStyle = "#8a4632"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,24,16,0.12)" : "rgba(200,120,90,0.10)"; g.fillRect(r() * W, r() * H, 6 + r() * 10, 3); }
  g.fillStyle = "#c8b49a"; g.fillRect(0, H * 0.62, W, 8); g.fillRect(0, H * 0.08, W, 10);
  const bays = 7, bw = W / bays;
  for (let b = 0; b < bays; b++) { const x0 = b * bw; g.fillStyle = "rgba(60,24,16,0.35)"; g.fillRect(x0, 0, 10, H);
    // the tall upper window: an arch over a long pane, sash bars
    const wx = x0 + bw * 0.25, ww = bw * 0.5, wy = H * 0.16, wh = H * 0.42;
    g.fillStyle = "#3e4a5e"; g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww / 2); g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww, wy + wh); g.closePath(); g.fill();
    g.fillStyle = "rgba(200,215,235,0.25)"; g.fillRect(wx + 6, wy + ww / 2, ww * 0.3, wh - ww / 2);
    g.strokeStyle = "#d8cfc0"; g.lineWidth = 4; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(wx, wy + ww / 2 + (k * (wh - ww / 2)) / 4); g.lineTo(wx + ww, wy + ww / 2 + (k * (wh - ww / 2)) / 4); g.stroke(); }
    g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.stroke();
    // two low windows
    for (const k of [0.2, 0.6]) { g.fillStyle = "#3e4a5e"; g.fillRect(x0 + bw * k, H * 0.7, bw * 0.2, H * 0.18); g.strokeStyle = "#d8cfc0"; g.lineWidth = 3; g.strokeRect(x0 + bw * k, H * 0.7, bw * 0.2, H * 0.18); } }
  void PX;
});
/** the side of a pile of papers: many thin sheets, slightly uneven, faint ink at the edges */
export const paperEdgeTex = () => ctex("ykPaperEdge", 256, 256, (g, r) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) { g.fillStyle = r() > 0.5 ? "rgba(150,130,100,0.35)" : "rgba(255,255,250,0.4)"; g.fillRect(0, y, 256, 1); if (r() > 0.85) { g.fillStyle = "rgba(120,100,80,0.4)"; g.fillRect(r() * 200, y, 30 + r() * 40, 2); } }
});
/** a deed (a street railway changing hands; generic, no company name) */
export const deedTex = () => paper("ykDeed", "DEED", "STREET RAILWAY", "#7a2a2a");
/** a bundle of banknotes: green notes fanned a little, a paper band round the middle with a big "$" */
export const moneyTex = () => ctex("ykMoney", 640, 420, (g, r) => {
  g.clearRect(0, 0, 640, 420);
  for (let k = 0; k < 4; k++) { g.save(); g.translate(320, 210); g.rotate((k - 1.5) * 0.04); g.fillStyle = k % 2 ? "#8aae7a" : "#9cbe8a"; g.fillRect(-300, -180, 600, 360);
    g.strokeStyle = "#3e5e34"; g.lineWidth = 12; g.strokeRect(-282, -162, 564, 324); g.restore(); }
  g.strokeStyle = "#3e5e34"; g.lineWidth = 6; g.beginPath(); g.ellipse(170, 210, 70, 90, 0, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(470, 210, 70, 90, 0, 0, 6.3); g.stroke();
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(40,70,36,0.25)"; g.fillRect(60 + r() * 520, 40 + r() * 340, 20 + r() * 40, 4); }
  g.fillStyle = "#f2ecd8"; g.fillRect(250, 20, 140, 380); g.strokeStyle = "#2a1f16"; g.lineWidth = 6; g.strokeRect(250, 20, 140, 380);
  fitText(g, "$", 320, 215, 200, 130, "#2a5a2a", SERIF, "900"); });
/** the Underground's roundel (the line's present-day sign, for the hook): a red ring, a blue bar, white lettering */
export const roundelTex = () => ctex("ykRoundel", 1024, 1024, (g) => {
  g.clearRect(0, 0, 1024, 1024);
  g.fillStyle = "#d8262a"; g.beginPath(); g.arc(512, 512, 400, 0, 6.3); g.fill(); g.fillStyle = "#f4f2ec"; g.beginPath(); g.arc(512, 512, 262, 0, 6.3); g.fill();
  g.fillStyle = "#1e2a7a"; g.fillRect(40, 432, 944, 160); g.strokeStyle = "#f4f2ec"; g.lineWidth = 8; g.strokeRect(44, 436, 936, 152);
  fitText(g, "UNDERGROUND", 512, 520, 120, 860, "#ffffff", SANS, "800"); });
/** hotel wallpaper: a deep green ground with a soft cream damask-like dot pattern (no lines that strobe) */
export const wallpaperTex = () => ctex("ykWallpaper", 512, 512, (g, r) => {
  g.fillStyle = "#4e6a58"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { const ox = (y / 64) % 2 ? 32 : 0; g.fillStyle = "rgba(236,226,196,0.22)"; g.beginPath(); g.ellipse(x + ox + 16, y + 32, 9, 14, 0, 0, 6.3); g.fill(); }
  for (let i = 0; i < 200; i++) { g.fillStyle = "rgba(20,30,24,0.06)"; g.fillRect(r() * 512, r() * 512, 30, 30); } });
/** the prison gate's open passage: dark stone at the sides and top, the yard's daylight far in at the bottom middle */
export const passageTex = () => ctex("ykPassage", 256, 384, (g) => {
  g.fillStyle = "#3e3a34"; g.fillRect(0, 0, 256, 384);
  const gr = g.createRadialGradient(128, 330, 10, 128, 300, 190); gr.addColorStop(0, "#c8c2b4"); gr.addColorStop(0.45, "#8a847a"); gr.addColorStop(1, "rgba(62,58,52,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 384); });
/** the hotel's lit glazed double doors: dark bronze frames, four tall panes, a fanlight, warm light inside */
export const hotelDoorTex = () => ctex("ykHotelDoor", 420, 360, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, "#ffe6b0"); gr.addColorStop(1, "#e0a860"); g.fillStyle = gr; g.fillRect(0, 0, 420, 360);
  g.fillStyle = "#3a2a1e"; g.fillRect(0, 0, 420, 14); g.fillRect(0, 346, 420, 14); g.fillRect(0, 0, 14, 360); g.fillRect(406, 0, 14, 360); g.fillRect(0, 84, 420, 14);
  for (const x of [105, 203, 217, 315]) g.fillRect(x - 7, 84, 14, 276);
  g.fillRect(0, 250, 420, 10); for (const x of [70, 140, 210, 280, 350]) g.fillRect(x - 4, 14, 8, 70);
  g.fillStyle = "rgba(255,255,255,0.25)"; for (const x of [30, 128, 240, 338]) g.fillRect(x, 110, 16, 120); });

/** (fix 4) heavy hotel curtains: deep red cloth in soft vertical folds (the plank texture read as a red brick block) */
export const curtainTex = () => ctex("ykCurtainT", 256, 512, (g) => {
  for (let x = 0; x < 256; x++) { const k = 0.5 + 0.5 * Math.cos((x / 256) * Math.PI * 2 * 4); const c = Math.round(110 + 60 * k); g.fillStyle = `rgb(${c},${Math.round(c * 0.28)},${Math.round(c * 0.3)})`; g.fillRect(x, 0, 1, 512); }
  g.fillStyle = "rgba(255,220,150,0.35)"; g.fillRect(0, 0, 256, 14);
});
/** (fix 4) a hotel window at night between the parted curtains: dark blue panes, white sash bars, a few far lit windows */
export const nightWinTex = () => ctex("ykNightWin", 256, 512, (g, r) => {
  g.fillStyle = "#1e2a50"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 18; i++) { g.fillStyle = "#e8c070"; g.fillRect(20 + r() * 210, 260 + r() * 220, 10, 14); }
  g.fillStyle = "#efe8d8"; g.fillRect(0, 0, 256, 16); g.fillRect(0, 496, 256, 16); g.fillRect(0, 0, 16, 512); g.fillRect(240, 0, 16, 512); g.fillRect(120, 0, 16, 512); g.fillRect(0, 248, 256, 14);
});
