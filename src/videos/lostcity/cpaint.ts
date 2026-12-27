// Painted textures for the Lost City Short: the desert sky (from the Lake Mead Short), the 1924 newspaper, the museum's sign,
// the archaeologist's notebook page.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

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

/** a 1924 newspaper's front page: an unnamed masthead, the big headline THE LOST CITY, a drawing of the ruins, columns of grey
 *  "text". (Lost City review 3, fault 20: the masthead "The Evening Review" named a paper that is not in factcheck.md) the
 *  masthead carries no name: an ornamental band (rules, a centre star, scrollwork) with a dateline row of grey "type" under it */
export const paperTex = () => ctex("lcPaper2", 700, 900, (g, r) => {
  g.fillStyle = "#ece4cf"; g.fillRect(0, 0, 700, 900);
  g.fillStyle = "#2a2622"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillRect(30, 22, 640, 3); g.fillRect(30, 29, 640, 1.5);
  // the centre star and two scrolls either side of it
  const star = (cx: number, cy: number, R: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * 0.42 : R; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } g.closePath(); g.fill(); };
  star(350, 56, 22);
  g.strokeStyle = "#2a2622"; g.lineWidth = 4; g.lineCap = "round";
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(350 + sd * 36, 56); g.bezierCurveTo(350 + sd * 110, 30, 350 + sd * 170, 82, 350 + sd * 260, 56); g.stroke();
    g.beginPath(); g.arc(350 + sd * 270, 56, 9, 0, 6.3); g.stroke(); star(350 + sd * 300, 56, 9); }
  g.fillRect(30, 84, 640, 1.5);
  for (let i = 0; i < 3; i++) { g.fillStyle = "rgba(42,38,34,0.45)"; g.fillRect(40 + i * 225, 89, 170, 4); }
  g.fillStyle = "#2a2622"; g.fillRect(30, 96, 640, 5); g.fillRect(30, 106, 640, 2);
  g.font = "900 118px Montserrat, sans-serif"; g.fillText("THE LOST", 350, 200, 650); g.fillText("CITY", 350, 318, 650);
  g.fillRect(30, 388, 640, 3);
  // a drawing: low ruined walls on a flat under a hill
  g.fillStyle = "#cfc4a8"; g.fillRect(60, 410, 330, 220); g.strokeStyle = "#2a2622"; g.lineWidth = 4; g.strokeRect(60, 410, 330, 220);
  g.fillStyle = "#8a7a62"; g.beginPath(); g.moveTo(60, 520); g.bezierCurveTo(160, 470, 260, 480, 390, 530); g.lineTo(390, 630); g.lineTo(60, 630); g.fill();
  g.fillStyle = "#5a4a3a"; for (let i = 0; i < 6; i++) g.fillRect(90 + i * 48, 560 - (i % 3) * 8, 34, 26 + (i % 3) * 8);
  // columns of text
  for (let c = 0; c < 3; c++) for (let l = 0; l < 30; l++) { const x0 = c === 0 ? 60 : c === 1 ? 410 : 410, y = c === 0 ? 650 + l * 9 : c === 1 ? 420 + l * 15 : 0; if (c === 2) continue; if (y > 870) continue;
    g.fillStyle = `rgba(42,38,34,${(0.45 + 0.25 * r()).toFixed(2)})`; g.fillRect(x0, y, (c === 0 ? 300 : 240) * (0.75 + 0.25 * r()), 5); }
  for (let l = 0; l < 16; l++) { g.fillStyle = "rgba(42,38,34,0.5)"; g.fillRect(400, 660 + l * 13, 240 * (0.7 + 0.3 * r()), 5); }
});
/** the museum's routed board over its door: BOULDER DAM PARK MUSEUM */
export const museumSignTex = () => ctex("lcMusSign2", 1600, 560, (g, r) => {
  // a cream painted board with dark brown letters (Lost City review 1: grey on brown could not be read on a phone)
  g.fillStyle = "#f1e6c8"; g.fillRect(0, 0, 1600, 560);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(120,90,50,${(0.05 + 0.06 * r()).toFixed(2)})`; g.lineWidth = 2 + r() * 3; const y = r() * 560; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(500, y + (r() - 0.5) * 20, 1100, y + (r() - 0.5) * 20, 1600, y + (r() - 0.5) * 10); g.stroke(); }
  g.strokeStyle = "#4a2c16"; g.lineWidth = 26; g.strokeRect(13, 13, 1574, 534);
  g.fillStyle = "#3a2010"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 170px Montserrat, sans-serif"; g.fillText("BOULDER DAM", 800, 180, 1460);
  g.font = "900 170px Montserrat, sans-serif"; g.fillText("PARK MUSEUM", 800, 385, 1460);
});
/** a window's glass: the sky's pale blue-grey reflected, darker low, a white sash with a cross of muntins */
export const windowTex = () => ctex("lcWinGlass", 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#a8c4d4"); gr.addColorStop(0.55, "#6f8c9e"); gr.addColorStop(1, "#4a5e6c"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(30, 0); g.lineTo(90, 0); g.lineTo(20, 256); g.lineTo(-40, 256); g.fill();
  g.fillStyle = "#efe8da"; g.fillRect(0, 0, 256, 18); g.fillRect(0, 238, 256, 18); g.fillRect(0, 0, 18, 256); g.fillRect(238, 0, 18, 256); g.fillRect(120, 0, 16, 256); g.fillRect(0, 120, 256, 16);
});
/** a plank door: vertical boards, two cross battens, a dark iron knob plate */
export const doorTex = () => ctex("lcDoorT", 256, 512, (g, r) => {
  g.fillStyle = "#8a5c36"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 5; i++) { g.fillStyle = `rgb(${130 + Math.round(r() * 20)},${86 + Math.round(r() * 14)},${50 + Math.round(r() * 10)})`; g.fillRect(i * 51 + 3, 0, 46, 512); }
  g.fillStyle = "#6a4426"; g.fillRect(0, 90, 256, 34); g.fillRect(0, 390, 256, 34);
});
/** a field notebook's open page: a ruled room plan sketch and lines of notes */
export const noteTex = () => ctex("lcNote", 512, 360, (g, r) => {
  g.fillStyle = "#f2ecdc"; g.fillRect(0, 0, 512, 360); g.fillStyle = "#c8bea8"; g.fillRect(254, 0, 4, 360);
  g.strokeStyle = "#2a3a5a"; g.lineWidth = 4; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) g.strokeRect(30 + i * 62, 40 + k * 62, 62, 62);
  for (let l = 0; l < 12; l++) { g.fillStyle = "rgba(42,58,90,0.6)"; g.fillRect(286, 40 + l * 24, 190 * (0.6 + 0.4 * r()), 4); }
});
