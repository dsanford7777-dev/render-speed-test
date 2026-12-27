// Painted textures for the monument world: marble courses, the 1862 newspaper page, plans, a document, the soda can.
import { ctex } from "../bridge/paint";

/** pale marble blocks: courses with thin joints and soft mottling (white, so a material colour tints it); one tile = 16 courses */
export const courseTex = () => ctex("mnCourse", 512, 512, (g, r) => {
  g.fillStyle = "#f6f4ee"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) { const y = row * 32; for (let x = row % 2 ? -40 : 0; x < 512; x += 80) { g.fillStyle = `rgba(${r() < 0.5 ? "150,140,120" : "255,255,255"},${0.05 + r() * 0.12})`; g.fillRect(x, y, 80, 32); g.fillStyle = "rgba(120,110,96,0.35)"; g.fillRect(x, y, 2, 32); }
    g.fillStyle = "rgba(120,110,96,0.45)"; g.fillRect(0, y, 512, 2); }
});
/** a Massachusetts block's face: speckled stone with a few soft brown streaks and worn edges (no straight lines: any line
 *  reads as a plank seam, contact review 1). White-based, so a material colour tints it. */
export const streakTex = () => ctex("mnStreak", 512, 512, (g, r) => {
  g.fillStyle = "#f4f0e8"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${r() < 0.55 ? "110,100,86" : "255,252,244"},${0.1 + r() * 0.28})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, 7); g.fill(); }
  g.lineCap = "round"; g.lineJoin = "round";
  for (let k = 0; k < 4; k++) { // each streak: a wandering slanted vein, a wide faint pass under a narrow darker one
    const pts: [number, number][] = [[40 + k * 125 + r() * 60, -20]];
    for (let i = 1; i <= 9; i++) pts.push([pts[i - 1][0] + 8 + (r() - 0.5) * 30, -20 + i * 62]);
    for (const [w, al] of [[64, 0.1], [34, 0.14], [12, 0.24]]) { g.strokeStyle = `rgba(128,82,44,${al})`; g.lineWidth = w * (0.6 + 0.7 * ((k * 3) % 5) / 4); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
  for (const [w, al] of [[34, 0.1], [14, 0.18]]) { g.strokeStyle = `rgba(80,70,58,${al})`; g.lineWidth = w; g.strokeRect(0, 0, 512, 512); }
});
/** the Pope's marble: white with speckles and a few soft grey veins (no border or thin lines: a framed, scribbled face read as
 *  a whiteboard, contact review 1) */
export const veinTex = () => ctex("mnVein2", 512, 512, (g, r) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < 0.6 ? "130,124,126" : "255,255,255"},${0.08 + r() * 0.2})`; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 7, 0, 7); g.fill(); }
  g.lineCap = "round"; g.lineJoin = "round";
  for (let k = 0; k < 3; k++) { const pts: [number, number][] = [[60 + k * 170 + r() * 50, -20]];
    for (let i = 1; i <= 8; i++) pts.push([pts[i - 1][0] - 26 + (r() - 0.5) * 50, -20 + i * 70]);
    for (const [w, al] of [[54, 0.1], [24, 0.18]]) { g.strokeStyle = `rgba(104,100,116,${al})`; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
});
/** the newspaper page of 1862: the cartoon's title, a drawing of the stump with cattle round it, columns of type */
export const beefTex = () => ctex("mnBeef", 640, 820, (g, r) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 640, 820);
  g.fillStyle = "#1a1614"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillRect(30, 40, 580, 5); g.fillRect(30, 140, 580, 3);
  g.font = "bold 52px Georgia, 'DejaVu Serif', serif"; g.fillText("BEEF DEPOT", 320, 74); g.fillText("MONUMENT", 320, 118);
  g.strokeStyle = "#1a1614"; g.lineWidth = 6; g.strokeRect(50, 170, 540, 380);
  g.fillStyle = "#fbf7ea"; g.fillRect(270, 230, 100, 250); g.strokeRect(270, 230, 100, 250);
  g.beginPath(); g.moveTo(50, 480); g.lineTo(590, 480); g.stroke();
  g.fillStyle = "#2a2420";
  for (const [x, y, s] of [[120, 505, 1], [220, 515, -1], [400, 510, 1], [500, 500, -1]] as [number, number, number][]) { g.beginPath(); g.ellipse(x, y, 34, 17, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + s * 36, y - 6, 13, 12, 0, 0, 7); g.fill(); for (const dx of [-22, -10, 12, 24]) g.fillRect(x + dx - 2, y + 10, 6, 24); }
  for (let c = 0; c < 3; c++) for (let y = 580; y < 790; y += 14) { g.fillStyle = "rgba(40,34,30,0.55)"; g.fillRect(50 + c * 186, y, 165 - (r() < 0.2 ? r() * 60 : 0), 6); }
  g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 632, 812);
});
/** a sheet of drawings: the monument's foundation in section, ruled lines */
export const planTex = () => ctex("mnPlan", 640, 480, (g) => {
  g.fillStyle = "#e8eef4"; g.fillRect(0, 0, 640, 480); g.strokeStyle = "#2a4a7a"; g.lineWidth = 8;
  g.strokeRect(20, 20, 600, 440); g.beginPath(); g.moveTo(280, 60); g.lineTo(360, 60); g.lineTo(385, 300); g.lineTo(255, 300); g.closePath(); g.stroke();
  g.strokeRect(190, 300, 260, 70); g.strokeRect(130, 370, 380, 60); g.lineWidth = 4;
  for (const y of [110, 170, 230]) { g.beginPath(); g.moveTo(60, y); g.lineTo(200, y); g.moveTo(440, y); g.lineTo(580, y); g.stroke(); }
});
/** a written document: a heading rule, lines of script, a red seal */
export const docTex = () => ctex("mnDoc", 432, 558, (g, r) => {
  g.fillStyle = "#f2e8cc"; g.fillRect(0, 0, 432, 558); g.fillStyle = "#2a2430"; g.fillRect(60, 50, 312, 16); g.fillRect(100, 82, 232, 8);
  for (let y = 130; y < 450; y += 26) { g.fillStyle = "rgba(42,36,48,0.6)"; g.fillRect(36, y, 360 - r() * 70, 6); }
  g.fillStyle = "#a82a22"; g.beginPath(); g.arc(320, 488, 34, 0, 7); g.fill(); g.strokeStyle = "#120c16"; g.lineWidth = 8; g.strokeRect(4, 4, 424, 550);
});
