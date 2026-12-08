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

/** the ground's detail: fine grit and pebbles only (Sinks review 6). The Lake Peigneur ground texture this set used to share
 *  carries 40 wandering dark strokes; on the dirt banks and the Rise's bed they read as scratched letters, graffiti or cracks */
export const gritTex = () => ctex("skGrit", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8d4cc"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5200; i++) { const v = 150 + r() * 105 | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 14},${(0.25 + 0.5 * r()).toFixed(2)})`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 7, 2 + r() * 5); }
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
 *  "inout" water in against water out, and two thermometers (in and out); "rock" the canyon cut open: layers of limestone, cracks, a "?" */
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
    // the labels on clear paper above the canyon-wall hatching, in heavy ink
    for (const [lab, x] of [["THE SINKS", 380], ["THE RISE", 930]] as [string, number][]) { g.fillStyle = "#fbf6e8"; g.fillRect(x - 240, 150, 480, 120); g.strokeStyle = INKC; g.lineWidth = 5; g.strokeRect(x - 240, 150, 480, 120); fitText(g, lab, x, 212, 100, 450, "#140c06"); }
    // the distance bracket under the map
    g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.moveTo(410, 690); g.lineTo(410, 720); g.lineTo(900, 720); g.lineTo(900, 690); g.stroke();
    fitText(g, "1/4 MILE", 655, 775, 56, 500, INKC);
    return;
  }
  if (kind === "inout") {
    fitText(g, "WATER IN / WATER OUT", 560, 96, 64, 900, INKC);
    // two arrows: the one out of the Rise is the bigger; their labels sit above them, under the title
    // water going into the Sinks points down (into the ground); water out of the Rise points up (out of the ground)
    const arrow = (x: number, w: number, lab: string, up: boolean) => { const Y = (y: number) => 140 + (up ? 820 - y : y); g.fillStyle = BLUE; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.moveTo(x - w / 2, Y(200)); g.lineTo(x + w / 2, Y(200)); g.lineTo(x + w / 2, Y(460)); g.lineTo(x + w, Y(460)); g.lineTo(x, Y(620)); g.lineTo(x - w, Y(460)); g.lineTo(x - w / 2, Y(460)); g.closePath(); g.fill(); g.stroke(); const [l1, l2] = lab.split("|"); fitText(g, l1, x, 200, 100, 420, INKC); fitText(g, l2, x, 290, 100, 420, INKC); };
    // the ground line both arrows cross
    g.strokeStyle = "#5a7a3a"; g.lineWidth = 12; g.beginPath(); g.moveTo(70, 550); g.lineTo(900, 550); g.stroke();
    arrow(280, 70, "INTO|THE SINKS", false); arrow(740, 150, "OUT OF|THE RISE", true);
    // a thermometer: warmer. It stands low in its own clear column at the right (no word above, beside or below it), so the
    // push-in on it (shot 21) holds only the thermometer: a frame that also took in the words cut them at its edges
    // (short and stout, low in the column: in shot 19 the presenter stands in front of this column, and a tall thermometer's top
    // stuck up out of his head like an antenna, Sinks review 7; now his head hides all of it there)
    // (Sinks review 8: one thermometer had nothing to compare with and "warmer" did not show. Now two side by side, labelled:
    // IN (the river going into the Sinks, a cool low blue column) and OUT (the Rise, a red column far higher))
    const thermo = (tx: number, top: number, col: string, lab: string) => {
      // (low in the column, labels and all, so the presenter in front of it in shot 19 hides the whole of both)
      fitText(g, lab, tx, 638, 54, 130, INKC);
      g.fillStyle = "#f4f0e6"; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.roundRect(tx - 22, 676, 44, 90, 22); g.fill(); g.stroke();
      g.beginPath(); g.arc(tx, 766, 30, 0, 6.3); g.fillStyle = col; g.fill(); g.stroke();
      g.fillStyle = col; g.fillRect(tx - 10, top, 20, 766 - top);
      for (let k = 0; k < 4; k++) { g.fillStyle = INKC; g.fillRect(tx + 22, 690 + k * 17, 13, 5); } };
    thermo(1076, 748, BLUE, "IN"); thermo(1190, 690, RED, "OUT");
    return;
  }
  fitText(g, "MADISON LIMESTONE", 650, 96, 64, 1100, INKC);
  // the ground's surface with the Sinks on the left and the Rise on the right
  const sy = 260; g.fillStyle = "#7a9a5a"; g.fillRect(60, sy - 24, 1180, 24);
  // the layers
  for (let k = 0; k < 6; k++) { g.fillStyle = ["#d8ccb0", "#c8b896", "#d2c4a6", "#bcab8a", "#cdbf9f", "#b8a684"][k]; g.fillRect(60, sy + k * 90, 1180, 90); g.fillStyle = "rgba(60,44,30,0.4)"; g.fillRect(60, sy + k * 90, 1180, 4); }
  // the cracks: one connected, winding crack from the Sinks down through the beds and up again to the Rise, a few side cracks
  // branching off it, the water (blue) running along it. (Sinks review 7: scattered unconnected scribbles showed nothing
  // "winding" from one to the other and read as doodles in the close-up)
  const PATH: [number, number][] = [[220, 330], [252, 398], [204, 456], [246, 526], [332, 566], [398, 642], [470, 700], [562, 742], [662, 752], [760, 734], [850, 700], [930, 722], [1010, 692], [1098, 660], [1122, 590], [1082, 522], [1102, 452], [1064, 396], [1060, 350]];
  const BR: [number, number][][] = [[[332, 566], [362, 492], [338, 428]], [[204, 456], [138, 474], [104, 520]], [[562, 742], [598, 790]], [[850, 700], [882, 622], [862, 560]], [[1122, 590], [1182, 612]], [[470, 700], [432, 772]]];
  const curve = (pts: [number, number][]) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const e = pts[pts.length - 1]; g.lineTo(e[0], e[1]); g.stroke(); };
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "rgba(40,30,24,0.9)";
  g.lineWidth = 8; for (const b of BR) curve(b);
  g.lineWidth = 18; curve(PATH);
  g.strokeStyle = BLUE; g.lineWidth = 7; curve(PATH);
  // the river going in, the pool coming up
  g.fillStyle = BLUE; g.beginPath(); g.moveTo(180, sy - 24); g.lineTo(260, sy - 24); g.lineTo(236, sy + 70); g.lineTo(204, sy + 70); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(1060, sy - 12, 90, 22, 0, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(1040, sy); g.lineTo(1080, sy); g.lineTo(1074, sy + 90); g.lineTo(1046, sy + 90); g.closePath(); g.fill();
  // (a little lower and smaller, just over the crack's lowest bend: the close-up then holds the "?" and the whole crack
  // between the pill and the captions, Sinks review 9)
  fitText(g, "?", 650, sy + 340, 190, 190, RED);
});

/** limestone face in layers: warm cream-grey beds, dark seams between them, pits and streaks (tile it on a cliff face) */
export const limeTex = () => ctex("skLime2", 1024, 1024, (g, r) => {
  // weathered limestone: soft mottling, pits and lichen; no ruled beds, no straight lines (it must read as rock, not masonry)
  g.fillStyle = "#cfc6b2"; g.fillRect(0, 0, 1024, 1024);
  const blob = (x: number, y: number, rx: number, ry: number, c: string) => { for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, r() * 3, 0, 6.3); g.fill(); } };
  for (let i = 0; i < 160; i++) blob(r() * 1024, r() * 1024, 60 + r() * 160, 40 + r() * 120, r() > 0.5 ? "rgba(150,136,114,0.13)" : "rgba(236,228,210,0.14)");
  for (let i = 0; i < 500; i++) blob(r() * 1024, r() * 1024, 6 + r() * 26, 5 + r() * 18, r() > 0.6 ? "rgba(112,98,80,0.16)" : "rgba(244,238,224,0.14)");
  for (let i = 0; i < 90; i++) blob(r() * 1024, r() * 1024, 8 + r() * 20, 6 + r() * 14, "rgba(150,160,110,0.12)");
  for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(70,58,46,0.22)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 1 + r() * 3.5, 0, 6.3); g.fill(); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,248,230,0.10)" : "rgba(50,40,30,0.10)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 4, 2 + r() * 4); }
});

/** the visitor centre's sign over the board: carved wood, cream letters */
export const plaqueTex = () => ctex("skPlaque", 1400, 170, (g) => {
  g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 1400, 170); g.strokeStyle = "#2a1a10"; g.lineWidth = 12; g.strokeRect(6, 6, 1388, 158);
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(30,18,10,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 20 + i * 11); g.bezierCurveTo(400, 14 + i * 11, 900, 30 + i * 11, 1400, 18 + i * 11); g.stroke(); }
  fitText(g, "SINKS CANYON STATE PARK · VISITOR CENTER", 700, 88, 78, 1320, "#f2e6c8", "Montserrat, 'DejaVu Sans', sans-serif", "900");
});
