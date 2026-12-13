// Painted textures for the Lake Mead Short: the desert sky with soft far ranges (no snow), ground grit, the cracked mud of
// the drowned town, the sonar screen, the altimeter, the sign.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

/** a Nevada summer sky: deep blue overhead to a pale hazy horizon, a few soft clouds, far desert ranges in hazy violet-brown
 *  with no snow and no gully lines; it wraps without a seam (the canvas is mirrored when repeated) */
export const desertSkyTex = (kind: "day" | "late") => ctex("lmSky_" + kind, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 900;
  const [a, b, c] = kind === "late" ? ["#4e6a9a", "#c8a07e", "#f0c894"] : ["#3f78c0", "#8fbce2", "#e8ecea"];
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, a); gr.addColorStop(0.6, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = 100 + r() * (W - 200), y = 160 + r() * 380, w = 140 + r() * 260; for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,0.42)" : "rgba(236,240,246,0.32)"; g.beginPath(); g.ellipse(x + (r() - 0.5) * w * 0.6, y + (r() - 0.5) * 24, w * (0.3 + 0.3 * r()), 14 + r() * 16, 0, 0, 6.3); g.fill(); } }
  // far ranges: two soft layers, rounded crests (no spikes), fading into the haze
  const range = (y0: number, amp: number, col: string, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) { const u = x / W * Math.PI * 2, y = y0 - amp * (0.55 + 0.25 * Math.sin(u * 3 + seed) + 0.15 * Math.sin(u * 7 + seed * 2) + 0.05 * Math.sin(u * 17 + seed)); g.lineTo(x, y); }
    g.lineTo(W, H); g.closePath(); g.fill(); };
  range(HZ - 10, 110, kind === "late" ? "#a08a8a" : "#a9a3b2", 1.3);
  range(HZ + 10, 70, kind === "late" ? "#9a7a68" : "#9e8c86", 4.1);
  const gg = g.createLinearGradient(0, HZ - 60, 0, HZ + 40); gg.addColorStop(0, "rgba(232,228,220,0)"); gg.addColorStop(1, "rgba(232,228,220,0.55)"); g.fillStyle = gg; g.fillRect(0, HZ - 60, W, 100);
  g.fillStyle = kind === "late" ? "#8a6a58" : "#9c8670"; g.fillRect(0, HZ + 40, W, H - HZ - 40);
});

/** fine grit and pebbles only (no strokes: dark lines on ground read as cracks or graffiti) */
export const gritTex = () => ctex("lmGrit", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8d2c8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) { const v = 150 + r() * 105 | 0; g.fillStyle = `rgba(${v},${v - 8},${v - 18},${(0.25 + 0.5 * r()).toFixed(2)})`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 7, 2 + r() * 5); }
});
/** silt on the lake bed: soft, fine, with a few small shells */
export const siltTex = () => ctex("lmSilt", 1024, 1024, (g, r) => {
  g.fillStyle = "#b8b0a0"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, rr = 40 + r() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, rr); const v = 150 + r() * 70 | 0; gr.addColorStop(0, `rgba(${v},${v - 6},${v - 16},0.35)`); gr.addColorStop(1, `rgba(${v},${v - 6},${v - 16},0)`); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 900; i++) { const v = 90 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v - 8},${v - 14},0.5)`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 4, 2 + r() * 2, r() * 3, 0, 6.3); g.fill(); }
});
/** the side-scan sonar's picture: the plane's shape bright on a dark amber field, its shadow behind it, the scan lines */
export const sonarTex = () => ctex("lmSonar2", 1024, 640, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, "#2a1606"); gr.addColorStop(0.5, "#6a3a10"); gr.addColorStop(1, "#2a1606"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = `rgba(${200 + v * 55 | 0},${130 + v * 70 | 0},${40 + v * 30 | 0},${(0.08 + 0.18 * r()).toFixed(2)})`; g.fillRect(r() * 1024, r() * 640, 3, 2); }
  g.fillStyle = "#120802"; g.fillRect(470, 0, 20, 640);
  // the plane seen from above: fuselage, long wings, the tail; bright, with a dark acoustic shadow cast to the right
  const plane = (ox: number, oy: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(ox, oy, 26, 230, 0, 0, 6.3); g.fill();
    g.beginPath(); g.moveTo(ox - 330, oy - 10); g.lineTo(ox + 330, oy - 10); g.lineTo(ox + 300, oy + 30); g.lineTo(ox - 300, oy + 30); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(ox - 95, oy + 190); g.lineTo(ox + 95, oy + 190); g.lineTo(ox + 85, oy + 215); g.lineTo(ox - 85, oy + 215); g.closePath(); g.fill();
    for (const ex of [-190, -100, 100, 190]) { g.beginPath(); g.ellipse(ox + ex, oy - 30, 14, 40, 0, 0, 6.3); g.fill(); } };
  // the plane on the right half, where the searcher's hand rests; the depth in big type on the left (Lake Mead review 4: the
  // hand pointed at the empty half and DEPTH 280 FT was too small to read)
  g.save(); g.translate(740, 330); g.scale(0.78, 0.78); plane(40, 10, "rgba(10,4,0,0.85)"); plane(0, 0, "#ffd890"); g.restore();
  g.strokeStyle = "rgba(255,220,150,0.25)"; g.lineWidth = 2; for (let y = 0; y < 640; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.fillStyle = "rgba(18,8,2,0.8)"; g.fillRect(20, 150, 440, 340);
  g.fillStyle = "#ffe0a0"; g.textAlign = "center"; g.font = "900 118px Montserrat, sans-serif"; g.fillText("DEPTH", 240, 295); g.fillText("280 FT", 240, 445);
});
/** the altimeter's face: black dial, a white bezel ring painted on (one piece, always round), 0-9 round it with fine ticks, a
 *  window with the pressure setting, ALT / 100 FEET; the hands are separate meshes (an arrow-tipped long hand, a short wide one) */
export const altTex = () => ctex("lmAlt2", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.fillStyle = "#d8d8d0"; g.beginPath(); g.arc(256, 256, 255, 0, 6.3); g.fill();
  g.fillStyle = "#3a3a3c"; g.beginPath(); g.arc(256, 256, 236, 0, 6.3); g.fill();
  g.fillStyle = "#141416"; g.beginPath(); g.arc(256, 256, 222, 0, 6.3); g.fill();
  g.fillStyle = "#f2f2ea"; g.font = "900 62px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI * 2) / 10; g.fillText(String(k), 256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160);
    for (let m = 0; m < 5; m++) { const b = a + (m * Math.PI * 2) / 50; g.lineWidth = m ? 4 : 10; g.strokeStyle = "#e8e8e0"; g.beginPath(); g.moveTo(256 + Math.cos(b) * 218, 256 + Math.sin(b) * 218); g.lineTo(256 + Math.cos(b) * (m ? 202 : 192), 256 + Math.sin(b) * (m ? 202 : 192)); g.stroke(); } }
  g.fillStyle = "#e8e8e0"; g.fillRect(300, 236, 62, 40); g.fillStyle = "#141416"; g.font = "800 26px Montserrat, sans-serif"; g.fillText("29.9", 331, 257);
  g.font = "900 40px Montserrat, sans-serif"; g.fillStyle = "#f2f2ea"; g.fillText("ALT", 256, 340); g.font = "800 22px Montserrat, sans-serif"; g.fillText("100 FEET", 256, 372);
});
/** the instrument panel's face (2.2 x 0.75 m, seen from the pilots' side, so u runs right to left in the world): rows of round
 *  gauges, a row of switches and placards along the bottom, a clear round seat where the altimeter's own disc sits (Lake Mead
 *  review: an empty grey panel under the altimeter read as a dead lower third) */
export const panelTex = () => ctex("lmPanel3", 1024, 350, (g, r) => {
  g.fillStyle = "#2c2e30"; g.fillRect(0, 0, 1024, 350);
  const AX = 372, AY = 110; // the altimeter's disc (r ~ 80 px)
  const gauge = (x: number, y: number, s: number) => { if (Math.hypot(x - AX, y - AY) < s + 92) return;
    g.fillStyle = "#121214"; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); g.strokeStyle = "#8a8a86"; g.lineWidth = 5; g.stroke();
    g.strokeStyle = "#e8e8e0"; g.lineWidth = 2.5; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28; g.beginPath(); g.moveTo(x + Math.cos(a) * s * 0.78, y + Math.sin(a) * s * 0.78); g.lineTo(x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s * 0.92); g.stroke(); }
    g.lineWidth = 4; const a = r() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s * 0.68, y + Math.sin(a) * s * 0.68); g.stroke(); };
  // laid out round the altimeter's close-up (Lake Mead review 2: side gauges sat half in frame at its edges): every gauge,
  // switch and placard is either wholly within 140 px of the altimeter's centre (inside the close-up) or wholly beyond 214 px
  for (const x of [100, 640, 760, 880, 975]) gauge(x, 85, 46);
  for (const x of [100, 640, 760, 880, 975]) gauge(x, 215, 42);
  { const sg = (x: number, y: number, s: number) => { g.fillStyle = "#121214"; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); g.strokeStyle = "#8a8a86"; g.lineWidth = 4; g.stroke();
      g.strokeStyle = "#e8e8e0"; g.lineWidth = 3; const a = r() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7); g.stroke(); };
    sg(AX - 74, 232, 34); sg(AX + 74, 232, 34); }
  // switches and small placards along the bottom
  for (let k = 0; k < 18; k++) { const x = 40 + k * 55; if (Math.abs(x - AX) > 118 && Math.abs(x - AX) < 236) continue; g.fillStyle = "#1a1b1c"; g.fillRect(x - 10, 278, 20, 30); g.fillStyle = "#c8c8c0"; g.fillRect(x - 3, 266, 6, 20); }
  g.fillStyle = "#d8d4c4"; for (const [x, w] of [[30, 90], [AX - 70, 140], [640, 160], [830, 160]]) g.fillRect(x, 318, w, 18);
});
/** the secret instrument's plate */
export const secretTex = () => ctex("lmSecret", 512, 256, (g) => {
  g.fillStyle = "#4a5a48"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#c22a2a"; g.lineWidth = 12; g.strokeRect(40, 54, 432, 148);
  g.fillStyle = "#d8302a"; g.font = "900 88px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SECRET", 256, 132, 380); // inside its border, with a margin
});
/** the Park Service sign at St. Thomas: cream letters routed into brown wood */
export const signTex = () => ctex("lmSign", 1024, 384, (g, r) => {
  g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 1024, 384);
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(30,18,10,${(0.1 + 0.15 * r()).toFixed(2)})`; g.lineWidth = 2 + r() * 3; const y = r() * 384; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + (r() - 0.5) * 20, 700, y + (r() - 0.5) * 20, 1024, y + (r() - 0.5) * 10); g.stroke(); }
  g.strokeStyle = "#e8dcc0"; g.lineWidth = 10; g.strokeRect(24, 24, 976, 336);
  g.fillStyle = "#efe4c8"; g.font = "900 150px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ST. THOMAS", 512, 170, 860);
  g.font = "800 52px Montserrat, sans-serif"; g.fillText("TOWNSITE", 512, 290, 600);
});
/** the bathtub ring's chalky crust: pale mineral with fine darker speckle and soft horizontal tide bands of varied width */
export const crustTex = () => ctex("lmCrust", 1024, 1024, (g, r) => {
  g.fillStyle = "#e2ddd2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { const v = 170 + r() * 70 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 12},${(0.2 + 0.4 * r()).toFixed(2)})`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 2 + r() * 4); }
});

/** a B-29 seen from straight above (white on clear, soft edged): its shape darkening the water where it lies (fuselage along v,
 *  nose at v = 1; wings along u). Canvas u spans 46 m, v spans 34 m */
export const planformTex = () => ctex("lmPlanform5", 512, 512, (g) => {
  // today's wreck as a soft dark shadow under the water: a round-ended fuselage, broad straight wings with rounded tips, four
  // round nacelles (the engines' stubs and engine 3), the tailplane, the broken fin a separate blob beside the tail; blurred,
  // with a wide empty margin so the shape is never clipped by the texture's edge (Lake Mead review 4: straight cuts, no nacelles)
  g.clearRect(0, 0, 512, 512); g.filter = "blur(7px)"; g.fillStyle = "#ffffff"; g.lineJoin = "round"; g.lineCap = "round";
  const SX = 512 / 60, SY = 512 / 52, X = (m: number) => 256 + m * SX, Y = (m: number) => 256 - m * SY; // 60 m across the span (world x), 52 m along the length (nose +)
  g.beginPath(); g.ellipse(X(0), Y(0.2), 1.7 * SX, 15.2 * SY, 0, 0, 6.3); g.fill();
  g.lineWidth = 4.6 * SY; g.beginPath(); g.moveTo(X(-19.5), Y(0.6)); g.lineTo(X(19.5), Y(0.6)); g.stroke();
  for (const e of [-13.2, -6.8, 6.8, 13.2]) { const big = e === -6.8; g.beginPath(); g.ellipse(X(e), Y(big ? 2.4 : 1.6), (big ? 1.25 : 1.05) * SX, (big ? 3.4 : 2.6) * SY, 0, 0, 6.3); g.fill(); }
  g.lineWidth = 1.8 * SY; g.beginPath(); g.moveTo(X(-5.0), Y(-13.0)); g.lineTo(X(5.0), Y(-13.0)); g.stroke();
  g.beginPath(); g.ellipse(X(-4.6), Y(-18.4), 1.9 * SX, 2.0 * SY, 0.3, 0, 6.3); g.fill();
});
/** the navigation test instrument's face (Lake Mead review 4: "navigation test" showed nothing; its dials on top were seen
 *  edge-on as black splats): a big compass card (N E S W, a lubber line), a second dial beside it, knobs, and the SECRET plate */
export const navTex = () => ctex("lmNav", 1024, 1024, (g) => {
  g.fillStyle = "#4a5a48"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "#2e3a2c"; g.lineWidth = 14; g.strokeRect(12, 12, 1000, 1000);
  const dial = (x: number, y: number, R: number, compass: boolean) => {
    g.fillStyle = "#cfd0c8"; g.beginPath(); g.arc(x, y, R + 22, 0, 6.3); g.fill();
    g.fillStyle = "#141416"; g.beginPath(); g.arc(x, y, R, 0, 6.3); g.fill();
    g.strokeStyle = "#f0f0e8"; for (let k = 0; k < 36; k++) { const a = (k / 36) * 6.283; g.lineWidth = k % 3 ? 4 : 9; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.97, y + Math.sin(a) * R * 0.97); g.lineTo(x + Math.cos(a) * R * (k % 3 ? 0.88 : 0.8), y + Math.sin(a) * R * (k % 3 ? 0.88 : 0.8)); g.stroke(); }
    g.fillStyle = "#f2f2ea"; g.textAlign = "center"; g.textBaseline = "middle";
    if (compass) { g.font = `900 ${R * 0.34 | 0}px Montserrat, sans-serif`; [["N", 0], ["E", 1], ["S", 2], ["W", 3]].forEach(([t, k]) => { const a = -Math.PI / 2 + (k as number) * Math.PI / 2; g.fillStyle = t === "N" ? "#ff5a3a" : "#f2f2ea"; g.fillText(t as string, x + Math.cos(a) * R * 0.58, y + Math.sin(a) * R * 0.58); });
      g.fillStyle = "#ff5a3a"; g.beginPath(); g.moveTo(x, y - R * 0.42); g.lineTo(x + R * 0.1, y); g.lineTo(x - R * 0.1, y); g.closePath(); g.fill(); g.fillStyle = "#f2f2ea"; g.beginPath(); g.moveTo(x, y + R * 0.42); g.lineTo(x + R * 0.1, y); g.lineTo(x - R * 0.1, y); g.closePath(); g.fill(); }
    else { g.font = `800 ${R * 0.22 | 0}px Montserrat, sans-serif`; for (let k = 0; k < 6; k++) { const a = -Math.PI * 1.2 + k * Math.PI * 0.28; g.fillText(String(k * 2), x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62); }
      g.strokeStyle = "#f2f2ea"; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(-0.5) * R * 0.75, y + Math.sin(-0.5) * R * 0.75); g.stroke(); }
    g.fillStyle = "#2a2a2c"; g.beginPath(); g.arc(x, y, R * 0.08, 0, 6.3); g.fill(); };
  dial(300, 300, 200, true); dial(770, 330, 150, false);
  // knobs and two toggle switches
  for (const [x, y] of [[640, 560], [770, 560], [900, 560]] as [number, number][]) { g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(x, y, 42, 0, 6.3); g.fill(); g.fillStyle = "#6a6a66"; g.beginPath(); g.arc(x - 8, y - 8, 16, 0, 6.3); g.fill(); }
  // the SECRET plate, inside its border with a margin
  g.fillStyle = "#e8e2d0"; g.fillRect(90, 680, 844, 250); g.strokeStyle = "#c22a2a"; g.lineWidth = 16; g.strokeRect(110, 700, 804, 210);
  g.fillStyle = "#d8302a"; g.font = "900 170px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SECRET", 512, 808, 720);
});
/** the captain's side console (beside his right knee, raked up toward the camera beside him): two rows of round gauges, a
 *  row of switches and placards (Lake Mead review 4: the cockpit had no instrument panel in view, the lower third was blank) */
export const consoleTex = () => ctex("lmConsole", 1024, 400, (g, r) => {
  g.fillStyle = "#2c2e30"; g.fillRect(0, 0, 1024, 400); g.strokeStyle = "#5a5c5e"; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 390);
  const gauge = (x: number, y: number, s: number) => { g.fillStyle = "#cfd0c8"; g.beginPath(); g.arc(x, y, s + 8, 0, 6.3); g.fill(); g.fillStyle = "#121214"; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill();
    g.strokeStyle = "#e8e8e0"; g.lineWidth = 4; for (let k = 0; k < 10; k++) { const a = -Math.PI * 1.25 + (k / 9) * Math.PI * 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * s * 0.72, y + Math.sin(a) * s * 0.72); g.lineTo(x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s * 0.92); g.stroke(); }
    g.lineWidth = 7; g.strokeStyle = "#f4f4ec"; const a = -Math.PI * 1.1 + r() * Math.PI * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7); g.stroke(); };
  for (let k = 0; k < 5; k++) gauge(110 + k * 200, 105, 72);
  for (let k = 0; k < 4; k++) gauge(210 + k * 200, 250, 58);
  for (let k = 0; k < 14; k++) { const x = 60 + k * 70; g.fillStyle = "#1a1b1c"; g.fillRect(x - 14, 330, 28, 40); g.fillStyle = "#d8d8d0"; g.fillRect(x - 4, 316, 8, 26); }
});
