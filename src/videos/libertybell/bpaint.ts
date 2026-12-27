// Painted textures for the Liberty Bell world: the bell's bronze skin (its two lines of inscription, the "PASS AND STOW /
// PHILADA / MDCCLIII" on its face, the drilled gap with its drill marks and the thin crack above it, in stages), the Public
// Ledger's front page, the steeple clock's face and a phone's back.
import { ctex } from "../bridge/paint";

import { ARC, PROFILE, vAtY, rAtY, BY } from "./bshape";
export { PROFILE, rAtY, BY };

/** the bell's stages: what the bronze shows
 *  0 today (the drilled gap, the thin second crack above it); 1 the first thin crack (before 1846); 2 the drilled gap only;
 *  3, 4 the second crack a third and two thirds of the way up; 5 = 0; 6 the gap half drilled, the thin crack above it;
 *  7 a new bell, no crack (1753); 8 the London bell cracked at its first test ring; 9 the first crack just begun */
export type BellStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
const W = 4096, H = 1024;
export const bellTex = (w: number) => ctex("lbBell" + w, W, H, (g, r) => {
  const isNew = w === 7 || w === 8, /* 10: the old bell before any crack */ PXV = H / ARC;
  const Y = (y: number) => (1 - vAtY(y)) * H; // canvas row of height y
  // bronze: dark brown with soft lighter and greener mottles (today), brighter new metal (1753)
  g.fillStyle = isNew ? "#8a5e36" : "#5e4634"; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 260; k++) { const c = isNew ? (r() < 0.5 ? "176,124,72" : "110,74,42") : (r() < 0.45 ? "120,96,72" : r() < 0.6 ? "86,96,78" : "52,38,30");
    g.fillStyle = `rgba(${c},${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * W, r() * H, 40 + r() * 160, 20 + r() * 70, r() * 3, 0, 6.3); g.fill(); }
  for (let k = 0; k < 14000; k++) { g.fillStyle = r() < 0.5 ? "rgba(30,22,16,0.18)" : "rgba(220,190,150,0.12)"; g.fillRect(r() * W, r() * H, 2, 2); }
  // raised mouldings: pairs of lines round the bell near the lip, under and over the inscription band, at the shoulder
  const ring = (y: number, t: number) => { const yy = Y(y); g.fillStyle = isNew ? "rgba(196,146,90,0.9)" : "rgba(150,118,86,0.85)"; g.fillRect(0, yy - t, W, t); g.fillStyle = "rgba(24,16,12,0.7)"; g.fillRect(0, yy, W, t * 0.7); };
  ring(0.06, 5); ring(0.075, 3); ring(0.695, 4); ring(0.705, 3); ring(0.815, 4); ring(0.83, 3); ring(0.865, 4);
  // raised letters: a dark shadow under a lit face; x is squeezed by the circumference at that height so letters keep their shape
  // one string per call, drawn whole; `pre` is a prefix whose width (plus half of `mid`) sits left of u = cu
  const text = (s: string, y: number, hM: number, cu: number, pre = "", mid = s) => { const yy = Y(y), pxh = hM * PXV, sx = (W / (2 * Math.PI * rAtY(y))) / PXV;
    g.save(); g.font = `bold ${pxh.toFixed(0)}px Georgia, 'DejaVu Serif', serif`; g.textBaseline = "middle";
    const x0 = cu * W / sx - g.measureText(pre).width - g.measureText(mid).width / 2;
    for (const dx of [0, W / sx, -W / sx]) { g.setTransform(sx, 0, 0, 1, 0, 0);
      g.fillStyle = "rgba(20,14,10,0.85)"; g.fillText(s, x0 + dx + 2, yy + 3); g.fillStyle = isNew ? "#d8a868" : "#a8865e"; g.fillText(s, x0 + dx, yy); }
    g.restore(); };
  // line 1: LIBERTY centred on the front (u 0.5); line 2: PHILADA centred there too, so one crack runs through both
  text("PROCLAIM LIBERTY THROUGHOUT ALL THE LAND UNTO ALL THE INHABITANTS THEREOF LEV. XXV. V X.", BY.line1, 0.034, 0.5, "PROCLAIM ", "LIBERTY");
  text("BY ORDER OF THE ASSEMBLY OF THE PROVINCE OF PENSYLVANIA FOR THE STATE HOUSE IN PHILADA", BY.line2, 0.026, 0.5, "BY ORDER OF THE ASSEMBLY OF THE PROVINCE OF PENSYLVANIA FOR THE STATE HOUSE IN ", "PHILADA");
  // the founders' names on the face (the recast bell only), set to the left of the crack
  if (!isNew) { text("PASS AND STOW", BY.face + 0.07, 0.03, 0.41); text("PHILADA", BY.face + 0.025, 0.03, 0.41); text("MDCCLIII", BY.face - 0.02, 0.03, 0.41); }
  // ---- cracks (front, u 0.5) ----
  const cx = 0.5 * W, Ylip = Y(0.0), Ygap = Y(BY.gapTop), Ytop = Y(BY.crackTop);
  const sxAt = (y: number) => (W / (2 * Math.PI * rAtY(y))) / PXV;
  const hair = (y0: number, y1: number, k: number, wpx: number) => { // a thin zigzag from y0 up toward y1, the first fraction k of it
    const a = Y(y0), b = Y(y1), n = 40; let drift = 0; g.strokeStyle = "#140e0c"; g.lineWidth = wpx; g.lineJoin = "round"; g.beginPath(); g.moveTo(cx, a);
    for (let i = 1; i <= Math.round(n * k); i++) { const yy = a + (b - a) * (i / n), y = y0 + (y1 - y0) * (i / n); drift = Math.max(-10, Math.min(10, drift + Math.sin(i * 1.7 + w) * 3)); g.lineTo(cx + (drift + (i % 2 ? 1 : -1) * (2 + 3 * Math.abs(Math.sin(i * 2.9)))) * sxAt(y), yy + Math.sin(i * 4.1) * 2); }
    g.stroke(); g.strokeStyle = "rgba(200,170,130,0.35)"; g.lineWidth = Math.max(1, wpx * 0.4); g.stroke(); };
  const gap = (k: number, wide = 1) => { // the drilled gap from the lip up, the first fraction k: dark inside, scalloped edges (drill holes), lit rims
    const top = Ylip + (Ygap - Ylip) * k, hw = 0.016 * wide * PXV * sxAt(0.25);
    g.fillStyle = "#24150c"; g.beginPath(); g.moveTo(cx - hw, Ylip); g.lineTo(cx - hw * 0.8, top); g.lineTo(cx + hw * 0.8, top); g.lineTo(cx + hw, Ylip); g.closePath(); g.fill();
    // each bore: a half-round bite into the wall, its hollow lit on one side, a bright rim where the bit cut the bronze
    const step = 0.027 * PXV, sq = sxAt(0.25);
    for (let yy = Ylip - step * 0.5; yy > top; yy -= step) { const t = (Ylip - yy) / Math.max(1, Ylip - top), e = hw * (1.05 - 0.2 * t), rx = step * 0.5 * sq * 0.8, ry = step * 0.5;
      for (const sd of [-1, 1]) { const x = cx + sd * e, a0 = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.fillStyle = "#7a5436"; g.beginPath(); g.ellipse(x, yy, rx, ry, 0, a0, a0 + Math.PI); g.fill();
        g.fillStyle = "#24150c"; g.beginPath(); g.ellipse(x - sd * rx * 0.1, yy, rx * 0.5, ry * 0.62, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = isNew ? "#d8a868" : "#e0b880"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, yy, rx, ry, 0, a0, a0 + Math.PI); g.stroke(); } }
    g.fillStyle = "#100a07"; g.beginPath(); g.moveTo(cx - hw * 0.45, Ylip); g.lineTo(cx - hw * 0.35, top); g.lineTo(cx + hw * 0.35, top); g.lineTo(cx + hw * 0.45, Ylip); g.closePath(); g.fill();
    // the tapered top end of the drilled cut
    g.fillStyle = "#0e0a08"; g.beginPath(); g.moveTo(cx - hw * 0.8, top); g.lineTo(cx, top - step * 0.9); g.lineTo(cx + hw * 0.8, top); g.fill(); };
  void Ytop;
  if (w === 0 || w === 5) { gap(1); hair(BY.gapTop, BY.crackTop, 1, 5); }
  if (w === 11) { gap(1, 1.9); hair(BY.gapTop, BY.crackTop, 1, 7); } // frame 0: the gap drawn bolder, to read on a phone at once
  if (w === 1) hair(0.0, BY.gapTop, 1, 4);
  if (w === 9) hair(0.0, BY.gapTop, 0.45, 4);
  if (w === 2) gap(1);
  if (w === 3) { gap(1); hair(BY.gapTop, BY.crackTop, 0.34, 5); }
  if (w === 4) { gap(1); hair(BY.gapTop, BY.crackTop, 0.67, 5); }
  if (w === 6) { hair(0.0, BY.gapTop, 1, 4); gap(0.5); }
  if (w === 8) hair(0.0, 0.3, 1, 4);
});

/** the Public Ledger's front page (half a broadsheet, folded): the masthead, a thin rule, the date line, six columns of grey type */
export const ledgerTex = () => ctex("lbLedger", 640, 460, (g, r) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 640, 460);
  g.fillStyle = "#1a1614"; g.font = "bold 66px Georgia, 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PUBLIC LEDGER", 320, 56);
  g.fillRect(24, 100, 592, 4); g.fillRect(24, 132, 592, 2); g.font = "bold 20px Georgia, 'DejaVu Serif', serif"; g.fillText("PHILADELPHIA, THURSDAY, FEBRUARY 26, 1846", 320, 117);
  for (let c = 0; c < 6; c++) { const x0 = 28 + c * 98; for (let y = 150; y < 440; y += 11) { if (r() < 0.06) continue; g.fillStyle = "rgba(40,34,30,0.55)"; g.fillRect(x0, y, 84 - (r() < 0.15 ? r() * 40 : 0), 5); } if (c) { g.fillStyle = "#6a625a"; g.fillRect(x0 - 8, 146, 1.5, 296); } }
  g.strokeStyle = "#120c16"; g.lineWidth = 6; g.strokeRect(3, 3, 634, 454);
});

/** a phone's back: a dark slab with rounded corners and a camera bump */
export const phoneTex = () => ctex("lbPhone", 120, 240, (g) => {
  g.fillStyle = "#2a2e36"; g.beginPath(); g.roundRect(4, 4, 112, 232, 18); g.fill(); g.strokeStyle = "#120c16"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#14161a"; g.beginPath(); g.roundRect(14, 14, 44, 60, 10); g.fill(); g.fillStyle = "#5a6a80"; for (const [x, y] of [[36, 32], [36, 56]]) { g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.fill(); }
});

/** the steeple clock's face: white dial, black Roman hour marks; the hands are separate meshes */
export const clockTex = () => ctex("lbClock", 512, 512, (g) => {
  g.fillStyle = "#f4f0e4"; g.beginPath(); g.arc(256, 256, 250, 0, 6.3); g.fill(); g.strokeStyle = "#1a1614"; g.lineWidth = 14; g.stroke();
  g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 214, 0, 6.3); g.stroke();
  const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]; g.fillStyle = "#1a1614"; g.font = "bold 46px Georgia, 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle";
  R.forEach((s, i) => { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180); g.rotate(a); g.fillText(s, 0, 0); g.restore(); });
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; g.fillRect(256 + Math.sin(a) * 222 - 3, 256 - Math.cos(a) * 222 - 3, 6, 6); }
});
