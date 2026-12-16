// The Old Man Short's painted textures: the skies (a clear summer day, the grey cloud of May 2003), the New Hampshire
// quarter's reverse, a 1990s New Hampshire licence plate, the state route sign with the profile on it, the 1945 emblem paper.
// Every picture of the face is drawn from the same outline (place.ts PROFILE), so the coin, the plate, the sign and the
// steel profilers all show the same Old Man.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { PROFILE } from "./place";

export type SkyKind = "summer" | "grey";
const soft = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 6.283); g.fill(); g.restore(); };
/** a sky canvas wrapped round the set's cylinder: deep at the top, pale toward the horizon (canvas bottom), soft clouds */
export const skyTex = (kind: SkyKind) => ctex("omSky_" + kind, 2048, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  if (kind === "summer") { gr.addColorStop(0, "#4f86c8"); gr.addColorStop(0.55, "#8ab4de"); gr.addColorStop(1, "#d8e6ee"); }
  else { gr.addColorStop(0, "#8a9298"); gr.addColorStop(0.6, "#a8aeb2"); gr.addColorStop(1, "#c4c8c8"); }
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const n = kind === "summer" ? 26 : 60;
  for (let i = 0; i < n; i++) { const x = r() * 2048, y = 200 + r() * 600, s = 60 + r() * 160;
    for (let k = 0; k < 6; k++) soft(g, x + (r() - 0.5) * s * 1.6, y + (r() - 0.5) * s * 0.3, s * (0.5 + 0.5 * r()), s * (0.25 + 0.15 * r()), kind === "summer" ? "rgba(255,255,255,0.55)" : "rgba(214,218,220,0.5)"); }
});

/** the profile's outline drawn into a canvas path: fitted to a box (x0, y0, w, h), facing left or right */
export const profilePath = (g: CanvasRenderingContext2D, x0: number, y0: number, h: number, faceLeft = true, back = 0.45) => {
  const k = h / 13.1, ox = faceLeft ? x0 + 6.8 * k : x0 - 6.8 * k, sx = faceLeft ? 1 : -1;
  void back; g.beginPath(); g.moveTo(ox + sx * 3.2 * k, y0);
  for (const [px, py] of PROFILE) g.lineTo(ox + sx * px * k, y0 - py * k);
  g.lineTo(ox + sx * 3.2 * k, y0 + 13.1 * k); g.closePath(); };

/** the 2000 New Hampshire quarter's reverse: a silver disc, the Old Man's profile looking right off his rock in high relief (a lit
 *  face with a dark cast edge, so it reads at phone size), NEW HAMPSHIRE round the top, LIVE FREE OR DIE and nine stars at the
 *  right, 2000 and E PLURIBUS UNUM round the bottom. Every arc of lettering reads left to right, upright (contact review 3: the
 *  bottom arc was drawn upside down and read backwards) */
export const coinTex = () => ctex("omCoin2", 512, 512, (g) => {
  const c = 256, rg = g.createRadialGradient(200, 190, 30, c, c, 250); rg.addColorStop(0, "#f4f4f2"); rg.addColorStop(0.7, "#c8cacc"); rg.addColorStop(1, "#8e9094");
  g.fillStyle = rg; g.beginPath(); g.arc(c, c, 254, 0, 6.283); g.fill();
  g.strokeStyle = "#7a7c80"; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 240, 0, 6.283); g.stroke();
  g.fillStyle = "#5e6064"; g.textAlign = "center"; g.textBaseline = "middle";
  // top arc: left to right over the top (letters' feet toward the middle); bottom arc: left to right under the bottom
  const arcTop = (t: string, rad: number, a0: number, a1: number) => { const n = t.length; for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / n; g.save(); g.translate(c + Math.cos(a) * rad, c + Math.sin(a) * rad); g.rotate(a + Math.PI / 2); g.fillText(t[i], 0, 0); g.restore(); } };
  const arcBot = (t: string, rad: number, a0: number, a1: number) => { const n = t.length; for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / n; g.save(); g.translate(c + Math.cos(a) * rad, c + Math.sin(a) * rad); g.rotate(a - Math.PI / 2); g.fillText(t[i], 0, 0); g.restore(); } };
  g.font = "bold 44px serif"; arcTop("NEW HAMPSHIRE", 200, -Math.PI * 0.84, -Math.PI * 0.16);
  g.font = "bold 34px serif"; arcBot("2000 · E PLURIBUS UNUM", 206, Math.PI * 0.86, Math.PI * 0.14);
  // the rock the face juts from (a darker crag, left), then the face: a deep cast edge below and right, the face lit at its front
  // and fading into the rock at its back, a dark eye socket under the brow (contact review 3: a grey block, no face)
  g.fillStyle = "#86888c"; g.beginPath(); g.moveTo(96, 330); g.quadraticCurveTo(100, 196, 150, 118); g.lineTo(226, 110); g.lineTo(236, 170); g.lineTo(206, 300); g.quadraticCurveTo(196, 350, 206, 384); g.lineTo(122, 390); g.closePath(); g.fill();
  const X0 = 322, Y0 = 118, FH = 240, kk = FH / 13.1;
  g.save(); g.fillStyle = "#3e4044"; profilePath(g, X0 + 9, Y0 + 7, FH, false); g.fill(); g.restore();
  g.save(); const lg = g.createLinearGradient(X0 - 7.5 * kk, 0, X0, 0); lg.addColorStop(0, "#8a8c90"); lg.addColorStop(0.45, "#d4d6d8"); lg.addColorStop(1, "#f4f5f6");
  g.fillStyle = lg; profilePath(g, X0, Y0, FH, false); g.fill(); g.strokeStyle = "#4e5054"; g.lineWidth = 3.5; g.stroke(); g.restore();
  g.fillStyle = "#3e4044"; g.beginPath(); g.ellipse(X0 - 3.9 * kk, Y0 + 2.9 * kk, 13, 6, -0.15, 0, 6.283); g.fill();
  g.strokeStyle = "#6a6c70"; g.lineWidth = 4; g.beginPath(); g.moveTo(X0 - 5.4 * kk, Y0 + 2.3 * kk); g.quadraticCurveTo(X0 - 3.6 * kk, Y0 + 1.6 * kk, X0 - 2.0 * kk, Y0 + 2.4 * kk); g.stroke();
  g.fillStyle = "#5e6064"; g.font = "bold 26px serif"; g.fillText("LIVE", 380, 226); g.fillText("FREE", 380, 256); g.fillText("OR DIE", 380, 286);
  g.font = "bold 22px serif"; for (let i = 0; i < 9; i++) { const a = ((-30 + i * 8.5) * Math.PI) / 180; g.fillText("\u2605", c + Math.cos(a) * 184, c + Math.sin(a) * 184); }
});

/** a 1990s New Hampshire plate: white, green letters, NEW HAMPSHIRE across the top, the Old Man's profile big in the middle
 *  between the two groups of figures (as on the 1987-98 plates), LIVE FREE OR DIE along the bottom (30 x 15 cm) (contact review
 *  3: a small profile at the left edge read as a dark blob at phone size) */
export const plateTex = () => ctex("omPlate2", 600, 300, (g) => {
  g.fillStyle = "#f4f6f0"; g.fillRect(0, 0, 600, 300); g.strokeStyle = "#1e6a3a"; g.lineWidth = 12; g.strokeRect(8, 8, 584, 284);
  g.fillStyle = "#1e6a3a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 38px sans-serif"; g.fillText("NEW HAMPSHIRE", 300, 40);
  g.font = "bold 104px sans-serif"; g.fillText("238", 128, 160); g.fillText("401", 486, 160); g.font = "bold 28px sans-serif"; g.fillText("LIVE FREE OR DIE", 300, 274);
  g.fillStyle = "#1e6a3a"; profilePath(g, 238, 64, 192, true); g.fill();
});

/** the state route sign: a white square, the Old Man's profile in black, the route number in it (NH 18 runs through the notch) */
export const routeTex = () => ctex("omRoute", 512, 512, (g) => {
  g.fillStyle = "#16181a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#f6f6f2"; g.fillRect(18, 18, 476, 476);
  g.fillStyle = "#16181a"; profilePath(g, 120, 40, 430, true); g.fill();
  g.fillStyle = "#f6f6f2"; g.font = "bold 150px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("18", 300, 300);
});

/** the 1945 emblem: a paper sheet with an oval, the profile in it on its rock, NEW HAMPSHIRE above, the year below */
export const emblemTex = () => ctex("omEmblem", 640, 820, (g, r) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 640, 820);
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(120,100,70,${(0.03 + 0.04 * r()).toFixed(2)})`; g.fillRect(r() * 640, r() * 820, 2, 2); }
  g.strokeStyle = "#2a3a5a"; g.lineWidth = 16; g.beginPath(); g.ellipse(320, 400, 250, 320, 0, 0, 6.283); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.ellipse(320, 400, 222, 292, 0, 0, 6.283); g.stroke();
  g.fillStyle = "#cfd8e2"; g.beginPath(); g.ellipse(320, 400, 218, 288, 0, 0, 6.283); g.fill();
  g.fillStyle = "#6a6a66"; g.beginPath(); g.moveTo(330, 690); g.lineTo(360, 330); g.lineTo(470, 300); g.lineTo(520, 690); g.closePath(); g.fill();
  g.fillStyle = "#2a2a30"; profilePath(g, 252, 210, 300, true); g.fill();
  g.fillStyle = "#2a3a5a"; g.font = "bold 56px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NEW HAMPSHIRE", 320, 46); g.fillText("1945", 320, 780);
});

/** the steel profilers' cut plates: the profile cut from one thin sheet of weathering steel on a transparent ground (alpha-tested),
 *  facing left. Round-4 g14 (contact review 3, fault 25: the old run-off streaks read as wood grain, so the plates read as
 *  boards): a smooth, even rust-brown sheet, only a soft light-to-dark sheen across it and a fine sand-like speckle too small to
 *  read as spots (no streaks, no grain, no round blotches), a darker rust at the bottom where rain sits, and a thin bright line
 *  along the cut edge, the bare steel of a plate's edge catching the light */
export const steelTex = () => ctex("omSteel4", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); g.fillStyle = "#7a4424"; profilePath(g, 60, 12, 488, true, 0.3); g.fill();
  g.save(); g.globalCompositeOperation = "source-atop";
  const sh = g.createLinearGradient(40, 0, 470, 512); sh.addColorStop(0, "#9a5a32"); sh.addColorStop(0.45, "#80482a"); sh.addColorStop(1, "#5e3420");
  g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { g.fillStyle = r() > 0.5 ? "rgba(170,104,60,0.18)" : "rgba(52,30,18,0.16)"; g.fillRect(r() * 512, r() * 512, 1, 1); }
  const bt = g.createLinearGradient(0, 380, 0, 512); bt.addColorStop(0, "rgba(60,30,16,0)"); bt.addColorStop(1, "rgba(60,30,16,0.35)"); g.fillStyle = bt; g.fillRect(0, 380, 512, 132);
  g.restore();
  g.save(); profilePath(g, 60, 12, 488, true, 0.3); g.clip(); g.strokeStyle = "#c07a48"; g.lineWidth = 12; profilePath(g, 60, 12, 488, true, 0.3); g.stroke(); g.restore();
});
/** the plaza wall's cap stone: speckled grey granite (feldspar, mica and quartz grains), seen up close round the quarter */
export const graniteTex = () => ctex("omGranite3", 512, 512, (g, r) => {
  g.fillStyle = "#9c968e"; g.fillRect(0, 0, 512, 512); // fine grains (contact review 3: big hard round blotches read as coarse gravel)
  const cols = ["rgba(70,66,62,0.35)", "rgba(50,48,46,0.4)", "rgba(214,208,200,0.4)", "rgba(178,152,134,0.3)", "rgba(124,118,112,0.35)"];
  for (let i = 0; i < 22000; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 0.6 + r() * 1.6, 0.5 + r() * 1.2, r() * 3.14, 0, 6.283); g.fill(); }
});
export const texRep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

/** Profile Plaza's standing marks: a bronze plaque with a pair of footprints cast in it (where to stand) */
export const footTex = () => ctex("omFoot", 256, 200, (g) => {
  g.fillStyle = "#7a5a32"; g.fillRect(0, 0, 256, 200); g.strokeStyle = "#4a3418"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 190);
  const foot = (x: number, y: number, a: number) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#3e2a14";
    g.beginPath(); g.ellipse(0, 10, 20, 38, 0, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(0, -36, 15, 17, 0, 0, 6.283); g.fill();
    for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-14 + k * 7, -60 + Math.abs(k - 1.5) * 3, 5 - k * 0.5, 0, 6.283); g.fill(); } g.restore(); };
  foot(98, 112, -0.12); foot(158, 112, 0.12);
});
