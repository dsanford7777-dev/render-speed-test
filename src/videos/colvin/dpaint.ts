// Painted textures for the Claudette Colvin world: the sky over the street, the bus's destination sign, the street's
// asphalt and sidewalks, the classroom blackboard, and the wall board's pages (the record, the charges, the ruling).
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

export type SkyKind = "day" | "late";
/** a city sky all round: gradient and flat-bottomed clouds, no land band (the shopfronts stand in front of it) */
export const cvSkyTex = (kind: SkyKind) => ctex("cvSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024;
  const [a, b, c] = kind === "day" ? ["#3f7cc4", "#8fbde8", "#e2ecf0"] : ["#4a6aa8", "#a8b8d8", "#f2dcc0"];
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = r() * W, y = 260 + r() * 420, w = 180 + r() * 260;
    for (const dx of [-W, 0, W]) for (let q = 0; q < 7; q++) { g.fillStyle = q % 2 ? "rgba(255,255,255,0.72)" : "rgba(226,234,244,0.58)";
      g.beginPath(); g.ellipse(x + dx + (q - 3) * w * 0.14, y - Math.sin((q / 6) * Math.PI) * w * 0.09, w * 0.17, w * 0.07, 0, 0, 6.3); g.fill(); } }
});

/** the bus's destination sign: lit cream letters on black */
export const busSignTex = () => ctex("cvBusSign", 1024, 140, (g) => {
  g.fillStyle = "#16141a"; g.fillRect(0, 0, 1024, 140);
  fitText(g, "CITY LINES", 512, 74, 104, 900, "#f4e6b0", "Arial Black, Arial, sans-serif", "900");
});

/** asphalt: dark grey with fine grit */
export const asphaltTex = () => ctex("cvAsphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#56545a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? "rgba(110,108,116,0.45)" : "rgba(64,62,70,0.45)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 3); }
});
/** sidewalk: pale concrete slabs */
export const walkTex = () => ctex("cvWalk", 1024, 1024, (g, r) => {
  g.fillStyle = "#c4beb2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(214,208,196,0.5)" : "rgba(160,154,144,0.4)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 3); }
  g.strokeStyle = "rgba(110,104,96,0.6)"; g.lineWidth = 4; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.stroke(); g.beginPath(); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); }
});

/** painted cinder-block wall for the jail cell: 1024 px = 1.6 m (use box tile 1.6), blocks 0.4 x 0.2 m in running bond */
export const cinderTex = () => ctex("cvCinder", 1024, 1024, (g, r) => {
  g.fillStyle = "#c8ccc0"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(220,224,212,0.45)" : "rgba(150,156,146,0.35)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 4); }
  g.strokeStyle = "rgba(120,126,116,0.75)"; g.lineWidth = 6;
  for (let row = 0; row < 8; row++) { const y = row * 128; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke();
    for (let k = 0; k <= 4; k++) { const x = k * 256 + (row % 2 ? 128 : 0); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); } }
});

/** the classroom blackboard: the lesson's heading and the two names in chalk (each at least 100 px so it reads on a phone) */
export const blackboardTex = () => ctex("cvBlack", 1300, 800, (g, r) => {
  g.fillStyle = "#26352c"; g.fillRect(0, 0, 1300, 800);
  for (let i = 0; i < 800; i++) { g.fillStyle = `rgba(220,230,220,${0.02 + 0.04 * r()})`; g.fillRect(r() * 1300, r() * 800, 20 + r() * 120, 2 + r() * 6); }
  const chalk = "#eef0e6", hand = "'Comic Sans MS', 'DejaVu Sans', sans-serif";
  fitText(g, "BLACK HISTORY", 650, 130, 116, 1120, "#f2e6a8", hand, "700");
  g.strokeStyle = "#f2e6a8"; g.lineWidth = 6; g.beginPath(); g.moveTo(260, 215); g.lineTo(1040, 215); g.stroke();
  fitText(g, "HARRIET TUBMAN", 650, 390, 130, 1200, chalk, hand, "700");
  fitText(g, "SOJOURNER TRUTH", 650, 600, 130, 1200, chalk, hand, "700");
});

/** a plain painted sign (court plaques, shop fascias): one or two lines, the words as large as the board allows */
export const plaqueTex = (s: string, bg: string, fg: string, w = 1400, h = 260) => ctex("cvPlq_" + s + bg, w, h, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)"; g.fillRect(0, r() * h, w, 2 + r() * 4); }
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  const ls = s.split("|"); ls.forEach((l, i) => fitText(g, l, w / 2, h * (i + 1) / (ls.length + 1) + 6, (h * 0.6) / ls.length, w - 90, fg, "Arial Black, Arial, sans-serif", "900"));
});

export type PageKind = "record" | "charges" | "dropped" | "kept" | "probation" | "ruling" | "cleared";
const INK = "#2a1f16", RED = "#b8472e", GREEN = "#2f7a4a";
/** a rubber stamp: a box round words, turned a little */
const stamp = (g: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, col: string, rot: number, size: number) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = col; g.lineWidth = 14; g.strokeRect(-w / 2, -h / 2, w, h); fitText(g, s, 0, 8, size, w - 60, col, "Arial Black, Arial, sans-serif", "900"); g.restore(); };
/** the board's page is portrait (900 x 1300 px), so it fits a 9:16 frame with a person standing beside it */
export const PAGE = { w: 900, h: 1300 };
/** where each charge sits on the page (the middle of its two lines, px from the top), for the clerk's pointing hand */
export const CHARGE_Y = [420, 690, 960];
/** the wall board (900 x 1300; every line at least 90 px so it reads on a phone):
 *  record:    her juvenile court card: name, age, date, DELINQUENT
 *  charges:   the three charges, numbered
 *  dropped:   the first two struck through in red
 *  kept:      ...and the third ringed
 *  probation: ...and PROBATION stamped across the foot
 *  ruling:    Browder v. Gayle, the four plaintiffs, UNCONSTITUTIONAL
 *  cleared:   the record card again, DELINQUENT faded, EXPUNGED 2021 stamped on it */
export const boardTex = (kind: PageKind) => ctex("cvBoard_" + kind, 900, 1300, (g, r) => {
  const W = 900, H = 1300, cx = W / 2, mw = W - 120;
  oldPaper(g, r, W, H);
  g.strokeStyle = "#3a2a1c"; g.lineWidth = 8; g.strokeRect(22, 22, W - 44, H - 44);
  if (kind === "record" || kind === "cleared") {
    fitText(g, "JUVENILE", cx, 120, 96, mw, INK); fitText(g, "COURT", cx, 225, 96, mw, INK); g.fillStyle = INK; g.fillRect(90, 290, W - 180, 6);
    fitText(g, "CLAUDETTE", cx, 410, 112, mw, INK); fitText(g, "COLVIN", cx, 530, 112, mw, INK);
    fitText(g, "AGE 15", cx, 660, 92, mw, INK, undefined, "400"); fitText(g, "MARCH 2, 1955", cx, 765, 92, mw, INK, undefined, "400");
    if (kind === "record") stamp(g, "DELINQUENT", cx, 950, 760, 190, RED, -0.06, 112);
    else { g.globalAlpha = 0.4; stamp(g, "DELINQUENT", cx, 950, 760, 190, RED, -0.06, 112); g.globalAlpha = 1; stamp(g, "EXPUNGED", cx, 960, 780, 170, GREEN, 0.06, 120); fitText(g, "2021", cx, 1150, 110, mw, GREEN, "Arial Black, Arial, sans-serif", "900"); }
    return;
  }
  if (kind === "ruling") {
    fitText(g, "BROWDER", cx, 110, 104, mw, INK); fitText(g, "v. GAYLE", cx, 220, 104, mw, INK); g.fillStyle = INK; g.fillRect(90, 285, W - 180, 6);
    ["AURELIA BROWDER", "SUSIE McDONALD", "MARY LOUISE SMITH", "CLAUDETTE COLVIN"].forEach((s, k) => fitText(g, s, cx, 390 + k * 115, 90, mw, k === 3 ? RED : INK, undefined, k === 3 ? "700" : "400"));
    stamp(g, "UNCONSTITUTIONAL", cx, 960, 800, 230, GREEN, -0.04, 90);
    return;
  }
  fitText(g, "CHARGES", cx, 130, 110, mw, INK); g.fillStyle = INK; g.fillRect(90, 210, W - 180, 6);
  const lines: [string, string][] = [["1. SEGREGATION", "LAW"], ["2. DISTURBING", "THE PEACE"], ["3. ASSAULTING", "AN OFFICER"]], late = kind === "kept" || kind === "probation";
  lines.forEach(([a, b], k) => { const y = CHARGE_Y[k]; fitText(g, a, cx, y - 55, 96, mw, INK); fitText(g, b, cx, y + 55, 96, mw, INK);
    if (kind !== "charges" && k < 2) { g.strokeStyle = RED; g.lineWidth = 16; for (const dy of [-55, 55]) { g.beginPath(); g.moveTo(70, y + dy + 6); g.lineTo(W - 70, y + dy - 8); g.stroke(); } }
    if (late && k === 2) { g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.ellipse(cx, y, 410, 140, 0, 0, 6.3); g.stroke(); } });
  if (kind === "probation") stamp(g, "PROBATION", cx, 1180, 640, 120, RED, -0.03, 84);
});
