// Painted textures for the Sinks Canyon world: the cave mouth's dark, the map board's three pages, a trout's side.
// The ground's detail texture and the running-water texture come from the Lake Peigneur world; skies from the Dubois world.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

/** the dark inside the cave mouth: near black at the middle, the rock's shadowed brown toward the arch (no hard edge) */
export const caveTex = () => ctex("skCave", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  const gr = g.createRadialGradient(256, 400, 20, 256, 380, 330); gr.addColorStop(0, "rgba(6,5,5,1)"); gr.addColorStop(0.55, "rgba(14,11,10,1)"); gr.addColorStop(0.85, "rgba(40,32,26,1)"); gr.addColorStop(1, "rgba(70,58,46,1)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});

/** a trout's side, seen from above: olive back, speckles, a pink stripe (alpha outside the fish) */
export const troutTex = () => ctex("skTrout", 512, 128, (g, r) => {
  g.clearRect(0, 0, 512, 128);
  g.save(); g.beginPath(); g.ellipse(230, 64, 210, 44, 0, 0, 6.3); g.moveTo(430, 64); g.lineTo(505, 22); g.lineTo(490, 64); g.lineTo(505, 106); g.closePath(); g.clip();
  const gr = g.createLinearGradient(0, 20, 0, 108); gr.addColorStop(0, "#4a5a3a"); gr.addColorStop(0.5, "#7a8a5a"); gr.addColorStop(0.62, "#c87a7a"); gr.addColorStop(1, "#d8d4c0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "rgba(30,30,24,0.7)"; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(40 + r() * 440, 26 + r() * 50, 2 + r() * 3, 0, 6.3); g.fill(); }
  g.restore();
});

export type PageKind = "map" | "inout" | "rock";
const BLUE = "#3f74b8", RED = "#c23a2e", INKC = "#2a1f16";
/** the map board's pages: "map" the canyon from above (the Sinks, the Rise, a quarter mile between, the route unknown);
 *  "inout" water in against water out, and a thermometer; "rock" the canyon cut open: layers of limestone, cracks, a "?" */
export const boardTex = (kind: PageKind) => ctex("skBoard_" + kind, 1300, 880, (g, r) => {
  oldPaper(g, r, 1300, 880);
  g.strokeStyle = INKC; g.lineWidth = 8; g.strokeRect(24, 24, 1252, 832);
  if (kind === "map") {
    fitText(g, "SINKS CANYON", 650, 96, 70, 1100, INKC);
    // the canyon walls: two hatched bands
    for (const side of [-1, 1]) { g.strokeStyle = "rgba(120,90,60,0.55)"; g.lineWidth = 5; for (let k = 0; k < 70; k++) { const x = 140 + k * 15.5, y = 470 + side * (150 + 18 * Math.sin(k * 0.3)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + side * 46); g.stroke(); } }
    // the river from the left to the Sinks
    g.strokeStyle = BLUE; g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); g.moveTo(110, 430); g.bezierCurveTo(220, 470, 300, 440, 400, 470); g.stroke();
    g.fillStyle = "#141010"; g.beginPath(); g.arc(410, 470, 30, 0, 6.3); g.fill();
    // underground: a dashed line, no one knows where
    g.strokeStyle = "rgba(60,50,44,0.8)"; g.lineWidth = 9; g.setLineDash([24, 22]); g.beginPath(); g.moveTo(420, 490); g.bezierCurveTo(560, 640, 760, 330, 880, 490); g.stroke(); g.setLineDash([]);
    fitText(g, "?", 650, 470, 150, 200, RED);
    // the Rise and the river on from it
    g.fillStyle = BLUE; g.beginPath(); g.ellipse(900, 480, 52, 40, 0, 0, 6.3); g.fill(); g.strokeStyle = BLUE; g.lineWidth = 20; g.beginPath(); g.moveTo(950, 490); g.bezierCurveTo(1030, 520, 1110, 470, 1190, 500); g.stroke();
    fitText(g, "THE SINKS", 410, 300, 50, 300, INKC); fitText(g, "THE RISE", 900, 300, 50, 300, INKC);
    // the distance bracket under the map
    g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.moveTo(410, 690); g.lineTo(410, 720); g.lineTo(900, 720); g.lineTo(900, 690); g.stroke();
    fitText(g, "1/4 MILE", 655, 775, 56, 500, INKC);
    return;
  }
  if (kind === "inout") {
    fitText(g, "WATER IN / WATER OUT", 650, 96, 64, 1100, INKC);
    // two arrows: the one out of the Rise is the bigger
    const arrow = (x: number, w: number, lab: string) => { g.fillStyle = BLUE; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.moveTo(x - w / 2, 200); g.lineTo(x + w / 2, 200); g.lineTo(x + w / 2, 460); g.lineTo(x + w, 460); g.lineTo(x, 620); g.lineTo(x - w, 460); g.lineTo(x - w / 2, 460); g.closePath(); g.fill(); g.stroke(); fitText(g, lab, x, 700, 54, 420, INKC); };
    arrow(300, 70, "INTO THE SINKS"); arrow(760, 150, "OUT OF THE RISE");
    // a thermometer: warmer
    const tx = 1120; g.fillStyle = "#f4f0e6"; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.roundRect(tx - 26, 190, 52, 400, 26); g.fill(); g.stroke(); g.beginPath(); g.arc(tx, 620, 50, 0, 6.3); g.fillStyle = RED; g.fill(); g.stroke();
    g.fillStyle = RED; g.fillRect(tx - 12, 330, 24, 260);
    for (let k = 0; k < 8; k++) { g.fillStyle = INKC; g.fillRect(tx + 26, 220 + k * 44, 22, 5); }
    return;
  }
  fitText(g, "MADISON LIMESTONE", 650, 96, 64, 1100, INKC);
  // the ground's surface with the Sinks on the left and the Rise on the right
  const sy = 260; g.fillStyle = "#7a9a5a"; g.fillRect(60, sy - 24, 1180, 24);
  // the layers
  for (let k = 0; k < 6; k++) { g.fillStyle = ["#d8ccb0", "#c8b896", "#d2c4a6", "#bcab8a", "#cdbf9f", "#b8a684"][k]; g.fillRect(60, sy + k * 90, 1180, 90); g.fillStyle = "rgba(60,44,30,0.4)"; g.fillRect(60, sy + k * 90, 1180, 4); }
  // cracks all through it
  g.strokeStyle = "rgba(40,30,24,0.85)"; g.lineWidth = 5; for (let i = 0; i < 26; i++) { let x = 120 + r() * 1060, y = sy + 20 + r() * 500; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 70; g.lineTo(x, Math.max(sy + 10, Math.min(sy + 530, y))); } g.stroke(); }
  // the river going in, the pool coming up
  g.fillStyle = BLUE; g.beginPath(); g.moveTo(180, sy - 24); g.lineTo(260, sy - 24); g.lineTo(236, sy + 70); g.lineTo(204, sy + 70); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(1060, sy - 12, 90, 22, 0, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(1040, sy); g.lineTo(1080, sy); g.lineTo(1074, sy + 90); g.lineTo(1046, sy + 90); g.closePath(); g.fill();
  fitText(g, "?", 650, sy + 270, 300, 300, RED);
});

/** limestone face in layers: warm cream-grey beds, dark seams between them, pits and streaks (tile it on a cliff face) */
export const limeTex = () => ctex("skLime", 1024, 1024, (g, r) => {
  g.fillStyle = "#c6c0b0"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024;) { const h = 60 + r() * 160; g.fillStyle = ["rgba(214,204,180,0.6)", "rgba(184,170,146,0.5)", "rgba(200,188,162,0.5)", "rgba(170,154,128,0.45)"][Math.floor(r() * 4)]; g.fillRect(0, y, 1024, h); for (let x = 0; x < 1024; x += 8) { g.fillStyle = "rgba(70,56,44,0.4)"; g.fillRect(x, y + h - 4 + 6 * Math.sin(x * 0.02 + y), 9, 3 + r() * 5); } y += h; }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,108,92,0.18)" : "rgba(235,228,212,0.16)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 80, 10 + r() * 40, r() * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, gr = g.createLinearGradient(0, y, 0, y + 120 + r() * 200); gr.addColorStop(0, "rgba(90,74,58,0.3)"); gr.addColorStop(1, "rgba(90,74,58,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 10, 300); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,246,224,0.12)" : "rgba(50,40,30,0.14)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 6, 2 + r() * 4); }
});
