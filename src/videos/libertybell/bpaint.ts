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
export type BellStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
const W = 4096, H = 1024;
export const bellTex = (w: number) => ctex("lbBell" + w, W, H, (g, r) => {
  const isNew = w === 7 || w === 8, PXV = H / ARC;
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
  const text = (s: string, y: number, hM: number, cu: number, at: number, sp = 0) => { const yy = Y(y), pxh = hM * PXV, sx = (W / (2 * Math.PI * rAtY(y))) / PXV;
    g.save(); g.font = `bold ${pxh.toFixed(0)}px Georgia, 'DejaVu Serif', serif`; g.textBaseline = "middle";
    const width = (s.length - 1) * sp + g.measureText(s).width; const x0 = cu * W / sx - width * at;
    for (const dx of [0, W / sx, -W / sx]) { g.setTransform(sx, 0, 0, 1, 0, 0);
      let x = x0 + dx; for (const ch of s) { g.fillStyle = "rgba(20,14,10,0.85)"; g.fillText(ch, x + 2, yy + 3); g.fillStyle = isNew ? "#d8a868" : "#a8865e"; g.fillText(ch, x, yy); x += g.measureText(ch).width + sp; } }
    g.restore(); };
  const L1a = "PROCLAIM ", L1b = "LIBERTY", L1c = " THROUGHOUT ALL THE LAND UNTO ALL THE INHABITANTS THEREOF LEV. XXV. V X.";
  const L2a = "BY ORDER OF THE ASSEMBLY OF THE PROVINCE OF PENSYLVANIA FOR THE STATE HOUSE IN ", L2b = "PHILADA";
  // line 1: LIBERTY centred on the front (u 0.5); line 2: PHILADA centred there too, so one crack runs through both
  { g.save(); const sx = (W / (2 * Math.PI * rAtY(BY.line1))) / PXV; g.font = `bold ${(0.034 * PXV).toFixed(0)}px Georgia, 'DejaVu Serif', serif`; const wa = g.measureText(L1a).width * sx, wb = g.measureText(L1b).width * sx; g.restore();
    text(L1b, BY.line1, 0.034, 0.5, 0.5, 2); text(L1a, BY.line1, 0.034, 0.5 - (wb / 2 + wa / 2) / W, 0.5, 2); text(L1c, BY.line1, 0.034, 0.5 + wb / 2 / W, 0, 2); }
  { g.save(); const sx = (W / (2 * Math.PI * rAtY(BY.line2))) / PXV; g.font = `bold ${(0.026 * PXV).toFixed(0)}px Georgia, 'DejaVu Serif', serif`; const wa = g.measureText(L2a).width * sx, wb = g.measureText(L2b).width * sx; g.restore();
    text(L2b, BY.line2, 0.026, 0.5, 0.5, 1); text(L2a, BY.line2, 0.026, 0.5 - wb / 2 / W - wa / W, 0, 1); }
  // the founders' names on the face (the recast bell only), set to the left of the crack
  if (!isNew) { text("PASS AND STOW", BY.face + 0.07, 0.032, 0.455, 0.5, 2); text("PHILADA", BY.face + 0.025, 0.032, 0.455, 0.5, 2); text("MDCCLIII", BY.face - 0.02, 0.032, 0.455, 0.5, 2); }
  // ---- cracks (front, u 0.5) ----
  const cx = 0.5 * W, Ylip = Y(0.0), Ygap = Y(BY.gapTop), Ytop = Y(BY.crackTop);
  const sxAt = (y: number) => (W / (2 * Math.PI * rAtY(y))) / PXV;
  const hair = (y0: number, y1: number, k: number, wpx: number) => { // a thin zigzag from y0 up toward y1, the first fraction k of it
    const a = Y(y0), b = Y(y1), n = 26; g.strokeStyle = "#140e0c"; g.lineWidth = wpx; g.lineJoin = "miter"; g.beginPath(); g.moveTo(cx, a);
    for (let i = 1; i <= Math.round(n * k); i++) { const yy = a + (b - a) * (i / n), y = y0 + (y1 - y0) * (i / n); g.lineTo(cx + (i % 2 ? 1 : -1) * (9 + 7 * Math.sin(i * 2.3)) * sxAt(y), yy); }
    g.stroke(); g.strokeStyle = "rgba(200,170,130,0.35)"; g.lineWidth = Math.max(1, wpx * 0.4); g.stroke(); };
  const gap = (k: number) => { // the drilled gap from the lip up, the first fraction k: dark inside, scalloped edges (drill holes), lit rims
    const top = Ylip + (Ygap - Ylip) * k, hw = 0.016 * PXV * sxAt(0.25);
    g.fillStyle = "#0e0a08"; g.beginPath(); g.moveTo(cx - hw, Ylip); g.lineTo(cx - hw * 0.8, top); g.lineTo(cx + hw * 0.8, top); g.lineTo(cx + hw, Ylip); g.closePath(); g.fill();
    const step = 0.016 * PXV; for (let yy = Ylip - step * 0.5; yy > top; yy -= step) { const t = (Ylip - yy) / Math.max(1, Ylip - top), e = hw * (1 - 0.2 * t);
      for (const sd of [-1, 1]) { g.fillStyle = "#0e0a08"; g.beginPath(); g.arc(cx + sd * e, yy, step * 0.52, 0, Math.PI * 2); g.fill();
        g.strokeStyle = isNew ? "#d8a868" : "#b08a62"; g.lineWidth = 3; g.beginPath(); g.arc(cx + sd * e, yy, step * 0.56, sd > 0 ? -1.2 : Math.PI - 1.2 + 0.0, sd > 0 ? 1.2 : Math.PI + 1.2); g.stroke(); } }
    // the tapered top end of the drilled cut
    g.fillStyle = "#0e0a08"; g.beginPath(); g.moveTo(cx - hw * 0.8, top); g.lineTo(cx, top - step * 0.9); g.lineTo(cx + hw * 0.8, top); g.fill(); };
  void Ytop;
  if (w === 0 || w === 5) { gap(1); hair(BY.gapTop, BY.crackTop, 1, 5); }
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
