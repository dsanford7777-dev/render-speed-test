// Painted textures for the NORAD world: the dramatized newspaper ad (a Santa drawing, "HEY, KIDDIES! CALL ME DIRECT" and
// "BE SURE AND DIAL THE CORRECT NUMBER": the two in-world prop lines factcheck.md lists; the misprint variant shows unreadable scribble marks with one ringed, no digits),
// CONAD's plexiglass plotting board of North America (with and without the grease-pencil sleigh), today's tracking screen,
// a rotary dial face. No other readable words.
import { ctex } from "../bridge/paint";

const FONT = "Montserrat, 'DejaVu Sans', Arial, sans-serif";
const fit = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, maxW: number, col: string, weight = "900") => {
  let z = size; g.font = `${weight} ${z}px ${FONT}`; while (g.measureText(s).width > maxW && z > 8) { z -= 2; g.font = `${weight} ${z}px ${FONT}`; }
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };

/** a cartoon Santa's head and shoulders (hat, white beard, rosy cheeks), centred at x, y, r = face radius */
const santa = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.lineWidth = r * 0.08; g.strokeStyle = "#120c16";
  // coat shoulders
  g.fillStyle = "#c8262a"; g.beginPath(); g.ellipse(x, y + r * 2.0, r * 1.9, r * 1.0, 0, Math.PI, 0); g.fill(); g.stroke();
  // beard
  g.fillStyle = "#fbfaf4"; g.beginPath(); g.moveTo(x - r * 1.05, y - r * 0.1); g.quadraticCurveTo(x - r * 1.1, y + r * 1.5, x, y + r * 1.9); g.quadraticCurveTo(x + r * 1.1, y + r * 1.5, x + r * 1.05, y - r * 0.1); g.closePath(); g.fill(); g.stroke();
  // face
  g.fillStyle = "#f4c8a4"; g.beginPath(); g.ellipse(x, y, r * 0.78, r * 0.62, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = "#e88a7a"; for (const sx of [-1, 1]) { g.beginPath(); g.arc(x + sx * r * 0.45, y + r * 0.18, r * 0.16, 0, 6.3); g.fill(); }
  g.fillStyle = "#120c16"; for (const sx of [-1, 1]) { g.beginPath(); g.arc(x + sx * r * 0.28, y - r * 0.08, r * 0.09, 0, 6.3); g.fill(); }
  // moustache and smile
  g.fillStyle = "#fbfaf4"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(x + sx * r * 0.25, y + r * 0.42, r * 0.3, r * 0.14, sx * 0.25, 0, 6.3); g.fill(); g.stroke(); }
  // hat: red cone flopping to the side, white brim and bobble
  g.fillStyle = "#c8262a"; g.beginPath(); g.moveTo(x - r * 0.95, y - r * 0.45); g.quadraticCurveTo(x - r * 0.2, y - r * 2.0, x + r * 1.35, y - r * 1.3); g.lineTo(x + r * 0.95, y - r * 0.45); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#fbfaf4"; g.beginPath(); g.ellipse(x, y - r * 0.5, r * 1.05, r * 0.24, 0, 0, 6.3); g.fill(); g.stroke();
  g.beginPath(); g.arc(x + r * 1.4, y - r * 1.25, r * 0.24, 0, 6.3); g.fill(); g.stroke(); };

/** the newspaper page with the ad: a thin masthead bar and grey columns at the top, the ad filling the rest in a heavy box:
 *  Santa, HEY, KIDDIES! / CALL ME DIRECT, a drawn telephone, and the warning BE SURE AND DIAL THE CORRECT NUMBER */
export const adTex = (variant: "" | "num" | "warn" = "") => ctex("ndAd2" + variant, 760, 980, (g, r) => {
  g.fillStyle = "#ece6d4"; g.fillRect(0, 0, 760, 980); g.strokeStyle = "#120c16"; g.lineWidth = 10; g.strokeRect(5, 5, 750, 970);
  g.fillStyle = "#1e1a18"; g.fillRect(40, 28, 680, 34); g.fillRect(40, 72, 680, 8);
  for (let c = 0; c < 4; c++) for (let y = 98; y < 150; y += 14) { g.fillStyle = `rgba(40,34,30,${0.45 + r() * 0.3})`; g.fillRect(40 + c * 172, y, 150 - r() * 24, 6); }
  // the ad box
  const x0 = 34, y0 = 166, w = 692, h = 790;
  g.fillStyle = "#fbf6e6"; g.fillRect(x0, y0, w, h); g.lineWidth = 12; g.strokeRect(x0, y0, w, h); g.lineWidth = 4; g.strokeRect(x0 + 16, y0 + 16, w - 32, h - 32);
  fit(g, "HEY, KIDDIES!", 380, y0 + 84, 92, 600, "#c8262a");
  santa(g, 230, y0 + 300, 92);
  // a drawn telephone beside Santa: a black desk set with a white dial
  { const px = 530, py = y0 + 330; g.fillStyle = "#1a1a1e"; g.beginPath(); g.moveTo(px - 110, py + 90); g.lineTo(px - 80, py - 10); g.lineTo(px + 80, py - 10); g.lineTo(px + 110, py + 90); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(px, py - 46, 132, 30, 0, 0, 6.3); g.fill(); for (const sx of [-1, 1]) { g.beginPath(); g.arc(px + sx * 118, py - 50, 34, 0, 6.3); g.fill(); }
    g.fillStyle = "#f2eee4"; g.beginPath(); g.arc(px, py + 44, 40, 0, 6.3); g.fill(); g.fillStyle = "#1a1a1e"; for (let k = 0; k < 10; k++) { const a = -2.2 + k * 0.5; g.beginPath(); g.arc(px + Math.cos(a) * 28, py + 44 + Math.sin(a) * 28, 6, 0, 6.3); g.fill(); } }
  fit(g, "CALL ME DIRECT", 380, y0 + 520, 84, 620, "#120c16");
  g.fillStyle = "#120c16"; g.fillRect(x0 + 60, y0 + 580, w - 120, 6);
  if (variant === "num") {
    // the misprint (round 3 group 5): a printed telephone number as seven big seven-segment digits laid out like a number
    // (three, a dash, four), each with one segment smudged pale so no real number is given, the fifth digit ringed in red
    const SEG = [[1,1,1,0,1,1,1],[0,0,1,0,0,1,0],[1,0,1,1,1,0,1],[1,0,1,1,0,1,1],[0,1,1,1,0,1,0],[1,1,0,1,0,1,1],[1,1,0,1,1,1,1]];
    const pick = [4, 6, 2, 3, 5, 0, 1], DW = 58, DH = 104, cy = y0 + 676, gx = 18;
    const xs: number[] = []; let x = 380 - (3 * DW + 2 * gx + 96 + 4 * DW + 3 * gx) / 2;
    for (let i = 0; i < 3; i++) { xs.push(x); x += DW + gx; } x += -gx + 96; for (let i = 0; i < 4; i++) { xs.push(x); x += DW + gx; }
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 13;
    const segs = [[0, 0, 1, 0], [0, 0, 0, 0.5], [1, 0, 1, 0.5], [0, 0.5, 1, 0.5], [0, 0.5, 0, 1], [1, 0.5, 1, 1], [0, 1, 1, 1]];
    xs.forEach((dx, i) => { g.save(); g.translate(dx + DW / 2, cy); g.rotate((r() - 0.5) * 0.12); g.translate(-DW / 2, -DH / 2);
      SEG[pick[i]].forEach((on, k) => { if (!on) return; const [ax, ay, bx, by] = segs[k]; g.strokeStyle = (i + k) % 5 === 2 ? "rgba(18,12,22,0.32)" : "#120c16";
        g.beginPath(); g.moveTo(ax * DW, ay * DH); g.lineTo(bx * DW, by * DH); g.stroke(); }); g.restore(); });
    g.fillStyle = "#120c16"; g.fillRect(xs[2] + DW + gx + 22, cy - 6, 52, 13);
    g.strokeStyle = "#d8231f"; g.lineWidth = 12; g.beginPath(); g.ellipse(xs[4] + DW / 2, cy, 54, 78, 0, 0, 6.3); g.stroke();
  } else {
    fit(g, "BE SURE AND DIAL", 380, y0 + 640, 66, 600, "#120c16");
    fit(g, "THE CORRECT NUMBER", 380, y0 + 712, 66, 600, "#120c16");
    if (variant === "warn") { g.strokeStyle = "#d8231f"; g.lineWidth = 11; g.lineJoin = "round"; g.strokeRect(x0 + 40, y0 + 604, w - 80, 150);
      g.lineWidth = 9; g.beginPath(); g.moveTo(x0 + 70, y0 + 752); g.lineTo(x0 + w - 70, y0 + 746); g.stroke(); }
  }
});

// ---- North America, rough outline on a 1000 x 640 sheet (Alaska at top left, Greenland top right, Mexico at the bottom) ----
const NA: [number, number][] = [[70, 150], [150, 110], [230, 120], [270, 90], [330, 80], [400, 70], [470, 90], [520, 60], [580, 70], [610, 120], [600, 170],
  [640, 190], [700, 170], [730, 210], [760, 260], [740, 300], [700, 300], [690, 330], [660, 360], [640, 400], [610, 420], [600, 460], [580, 500], [600, 560],
  [585, 575], [560, 530], [520, 510], [480, 520], [460, 560], [470, 600], [440, 610], [400, 570], [360, 520], [320, 470], [290, 420], [270, 370],
  [250, 330], [240, 280], [210, 250], [170, 230], [130, 220], [100, 240], [60, 230], [50, 190]];
const GREEN: [number, number][] = [[690, 40], [790, 20], [880, 40], [870, 110], [820, 170], [770, 190], [730, 130]];
const poly = (g: CanvasRenderingContext2D, pts: [number, number][], sx: number, sy: number, ox: number, oy: number) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(ox + x * sx, oy + y * sy) : g.moveTo(ox + x * sx, oy + y * sy))); g.closePath(); };

/** CONAD's plotting board: blue-green plexiglass, a pale grid, North America drawn in white lines, yellow grease-pencil plots
 *  (small arrows with track lines) off the coasts; with `sleigh`, a red sleigh and eight reindeer drawn coming down from the
 *  top over Canada */
export const boardTex = (sleigh: boolean, planes = false, bare = false) => ctex("ndBoard" + (sleigh ? "S" : "") + (planes ? "P" : "") + (bare ? "B" : ""), 2048, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#1e4a5a"); gr.addColorStop(1, "#163a48"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  g.strokeStyle = "rgba(170,220,230,0.22)"; g.lineWidth = 2; for (let x = 0; x <= 2048; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); } for (let y = 0; y <= 1024; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  g.fillStyle = "rgba(120,180,170,0.18)"; g.strokeStyle = "#e8f4f0"; g.lineWidth = 7;
  poly(g, NA, 1.9, 1.5, 120, 20); g.fill(); g.stroke(); poly(g, GREEN, 1.9, 1.5, 120, 20); g.fill(); g.stroke();
  // grease-pencil plots: an arrow head with a short dashed track behind it
  const plot = (x: number, y: number, a: number, col = "#f2d040") => { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 8; g.setLineDash([22, 14]);
    g.beginPath(); g.moveTo(x - Math.cos(a) * 170, y - Math.sin(a) * 170); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.lineTo(x + Math.cos(a + 2.5) * 30, y + Math.sin(a + 2.5) * 30); g.lineTo(x + Math.cos(a - 2.5) * 30, y + Math.sin(a - 2.5) * 30); g.closePath(); g.fill(); };
  if (!sleigh && !planes && !bare) { plot(1700, 640, 2.6); plot(300, 820, -0.5); plot(1560, 260, 2.2); plot(560, 160, 0.9); }
  void r;
  // a Soviet raid (not on the sleigh board): three red plots coming in over the pole from the top edge, long tracks down to the heads
  if (!sleigh && !planes && !bare) for (const [x, y0, y1] of [[640, 0, 420], [900, 0, 470], [1160, 0, 400]] as [number, number, number][]) { g.strokeStyle = g.fillStyle = "#e0332e"; g.lineWidth = 10; g.setLineDash([26, 16]);
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1 - 30); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(x, y1 + 20); g.lineTo(x - 34, y1 - 34); g.lineTo(x + 34, y1 - 34); g.closePath(); g.fill(); }
  // the board is 5.8 x 2.9 m: 353 px a metre; X/Y turn metres from the board's middle (+ = screen left) and room height into pixels
  const X = (m: number) => 1024 - 353 * m, Y = (h: number) => 512 + 353 * (2.2 - h);
  if (planes) {
    // an aircraft blip: a small plane seen from above (white, dark edge) with its plotted track behind it: yellow dots and a dashed line
    const plane = (x: number, y: number, a: number, sz = 120, short = false) => { const ux = Math.cos(a), uy = Math.sin(a);
      g.strokeStyle = "#f2d040"; g.fillStyle = "#f2d040"; g.lineWidth = 9; g.setLineDash([26, 16]); g.beginPath(); g.moveTo(x - ux * sz * (short ? 1.35 : 2.6), y - uy * sz * (short ? 1.35 : 2.6)); g.lineTo(x - ux * sz * 0.55, y - uy * sz * 0.55); g.stroke(); g.setLineDash([]);
      if (!short) for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(x - ux * sz * (0.9 + k * 0.55), y - uy * sz * (0.9 + k * 0.55), 11, 0, 6.3); g.fill(); }
      g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 6; g.lineJoin = "round"; g.strokeStyle = "#0e2a36"; g.fillStyle = "#f6f0d8";
      g.beginPath(); g.ellipse(0, 0, sz * 0.52, sz * 0.1, 0, 0, 6.3); g.fill(); g.stroke();
      for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(sz * 0.12, sy * sz * 0.06); g.lineTo(-sz * 0.22, sy * sz * 0.52); g.lineTo(-sz * 0.34, sy * sz * 0.52); g.lineTo(-sz * 0.14, sy * sz * 0.06); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-sz * 0.4, sy * sz * 0.04); g.lineTo(-sz * 0.56, sy * sz * 0.2); g.lineTo(-sz * 0.6, sy * sz * 0.2); g.lineTo(-sz * 0.5, sy * sz * 0.03); g.closePath(); g.fill(); g.stroke(); }
      g.restore(); };
    // the two being plotted now (each man's marker is at the front of one track), then the rest
    plane(X(0.3), Y(1.38), -0.35, 120, true); plane(X(-0.3), Y(1.38), Math.PI + 0.35, 120, true);
    plane(X(1.0), Y(2.6), 0.25, 110, true); plane(X(-1.0), Y(2.55), Math.PI - 0.3, 110, true); plane(X(0.2), Y(2.55), 0.5, 100); plane(X(-0.1), Y(1.95), 2.6, 90);
    }
  if (sleigh) { g.strokeStyle = "#e8342e"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 16; g.fillStyle = "rgba(232,52,46,0.28)";
    // round 3: the sleigh drawn so it reads as a sleigh: two curled runners under the body (struts between), a high curled front,
    // a lumpy toy sack on the seat; the red track behind it ends at the marker. u = metres from the sleigh's rear (+ = screen left)
    const U = (u: number) => X(u * 0.92);
    // the runner: rear tip up, long flat, the front curled up and over into a scroll
    g.beginPath(); g.moveTo(U(0.0), Y(1.5)); g.quadraticCurveTo(U(0.01), Y(1.4), U(0.1), Y(1.4)); g.lineTo(U(0.72), Y(1.4)); g.bezierCurveTo(U(0.88), Y(1.4), U(0.94), Y(1.5), U(0.9), Y(1.58)); g.bezierCurveTo(U(0.87), Y(1.63), U(0.8), Y(1.6), U(0.82), Y(1.55)); g.stroke();
    // two struts from the runner up to the body
    g.lineWidth = 13; for (const u of [0.22, 0.6]) { g.beginPath(); g.moveTo(U(u), Y(1.4)); g.lineTo(U(u), Y(1.5)); g.stroke(); }
    g.lineWidth = 16;
    // the body: a flat floor, a low back, and a tall front that sweeps up and curls forward
    g.beginPath(); g.moveTo(U(0.02), Y(1.72)); g.quadraticCurveTo(U(0.03), Y(1.56), U(0.1), Y(1.5)); g.lineTo(U(0.68), Y(1.5)); g.bezierCurveTo(U(0.84), Y(1.5), U(0.92), Y(1.7), U(0.86), Y(1.86));
    g.bezierCurveTo(U(0.83), Y(1.95), U(0.73), Y(1.93), U(0.75), Y(1.85)); g.lineTo(U(0.73), Y(1.68)); g.closePath(); g.fill(); g.stroke();
    // a wrapped present on the seat: a box with a ribbon across it and a bow
    g.lineWidth = 13; g.fillStyle = "rgba(232,52,46,0.4)"; g.beginPath(); g.rect(U(0.42), Y(1.94), 0.3 * 353 * 0.92 * -1, 0.22 * 353); g.fill(); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(U(0.27), Y(1.94)); g.lineTo(U(0.27), Y(1.72)); g.moveTo(U(0.42), Y(1.83)); g.lineTo(U(0.12), Y(1.83)); g.stroke();
    g.beginPath(); g.ellipse(U(0.2), Y(2.0), 0.05 * 353, 0.035 * 353, -0.4, 0, 6.3); g.ellipse(U(0.34), Y(2.0), 0.05 * 353, 0.035 * 353, 0.4, 0, 6.3); g.stroke();
    g.lineWidth = 16;
    // the track behind the sleigh that the airman is drawing now (it ends at the marker)
    g.beginPath(); g.moveTo(U(0.0), Y(1.5)); g.quadraticCurveTo(X(-0.1), Y(1.52), X(-0.15), Y(1.32)); g.stroke();
    // one reindeer in front, smaller: body, neck, head, antlers, four legs, a rein to the sleigh
    const RX = (m: number) => X(0.94 + (m - 0.89) * 0.72), RYv = (h: number) => Y(1.4 + (h - 1.3) * 0.72);
    g.lineWidth = 12; g.beginPath(); g.moveTo(U(0.84), Y(1.62)); g.lineTo(RX(0.96), RYv(1.58)); g.stroke();
    g.fillStyle = "rgba(232,52,46,0.28)"; g.beginPath(); g.ellipse(RX(1.12), RYv(1.58), 0.23 * 353 * 0.72, 0.1 * 353 * 0.72, 0, 0, 6.3); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(RX(1.28), RYv(1.62)); g.lineTo(RX(1.38), RYv(1.8)); g.stroke(); g.beginPath(); g.arc(RX(1.42), RYv(1.84), 0.05 * 353 * 0.8, 0, 6.3); g.stroke();
    g.beginPath(); g.moveTo(RX(1.4), RYv(1.9)); g.lineTo(RX(1.34), RYv(2.07)); g.moveTo(RX(1.37), RYv(1.99)); g.lineTo(RX(1.5), RYv(2.04)); g.stroke();
    for (const lx of [0.95, 1.03, 1.21, 1.29]) { g.beginPath(); g.moveTo(RX(lx), RYv(1.5)); g.lineTo(RX(lx - 0.02), RYv(1.3)); g.stroke(); } }
});

/** today's tracking screen: a night globe view of North America, a dotted path and a glowing sleigh icon */
export const screenTex = () => ctex("ndScreen", 1600, 900, (g) => {
  const gr = g.createRadialGradient(800, 450, 80, 800, 450, 900); gr.addColorStop(0, "#1c3a6e"); gr.addColorStop(1, "#0a1430"); g.fillStyle = gr; g.fillRect(0, 0, 1600, 900);
  g.fillStyle = "#2e6a4a"; g.strokeStyle = "#8ad0a8"; g.lineWidth = 4; poly(g, NA, 1.3, 1.2, 230, 70); g.fill(); g.stroke(); poly(g, GREEN, 1.3, 1.2, 230, 70); g.fill(); g.stroke();
  g.fillStyle = "#f6e070"; for (let k = 0; k < 18; k++) { const t = k / 17, x = 1450 - t * 620, y = 120 + t * 240 - Math.sin(t * 3) * 40; g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill(); }
  const x = 830, y = 360; const gl = g.createRadialGradient(x, y, 4, x, y, 90); gl.addColorStop(0, "rgba(255,230,120,0.9)"); gl.addColorStop(1, "rgba(255,230,120,0)"); g.fillStyle = gl; g.fillRect(x - 90, y - 90, 180, 180);
  g.fillStyle = "#e8342e"; g.strokeStyle = "#fff4d0"; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 50, y + 10); g.lineTo(x + 40, y + 10); g.quadraticCurveTo(x + 60, y + 10, x + 55, y - 15); g.lineTo(x + 30, y - 25); g.lineTo(x - 45, y - 25); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#fff4d0"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 60, y + 24); g.lineTo(x + 50, y + 24); g.stroke();
  g.fillStyle = "#fff4d0"; g.beginPath(); g.arc(x - 20, y - 40, 16, 0, 6.3); g.fill();
});

/** a rotary dial face (round 3: seen whole and tilted toward the camera): a pale metal rim, a dark plate, ten pale finger
 *  holes in a ring (a gap at the finger stop), a pale centre cap with a dark dot */
export const dialTex = () => ctex("ndDial3", 256, 256, (g) => {
  g.fillStyle = "#e6e2d6"; g.beginPath(); g.arc(128, 128, 126, 0, 6.3); g.fill();
  g.fillStyle = "#1c1c22"; g.beginPath(); g.arc(128, 128, 108, 0, 6.3); g.fill();
  g.fillStyle = "#f0ecdc"; for (let k = 0; k < 10; k++) { const a = -2.2 + k * 0.5; g.beginPath(); g.arc(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76, 20, 0, 6.3); g.fill(); }
  g.fillStyle = "#e6e2d6"; g.beginPath(); g.arc(128, 128, 36, 0, 6.3); g.fill();
  g.fillStyle = "#1c1c22"; g.beginPath(); g.arc(128, 128, 9, 0, 6.3); g.fill();
});
