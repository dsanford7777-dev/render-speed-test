// Painted textures for the Hibbing world: clapboard house fronts and sides (glass windows with white sashes, panelled doors
// in a frame with a knob), the hotel's brick front, the cut face of a building sawn in two (floors and rooms), crawler
// treads, ground and pit shading colours, the company's town map. Lettering only where it must be read.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";

const SERIF = "Georgia, 'DejaVu Serif', serif";
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; };

/** a glass sash window with its trim, drawn at (x, y) w x h px */
const sash = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, trim: string) => {
  g.fillStyle = trim; g.fillRect(x - 10, y - 14, w + 20, h + 26);
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#b8ccda"); gr.addColorStop(0.5, "#7a90a2"); gr.addColorStop(1, "#5a6c7e"); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(x + w * 0.15, y + h); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.35, y + h); g.closePath(); g.fill();
  g.fillStyle = "#f2eee4"; g.fillRect(x, y + h / 2 - 4, w, 8); g.fillRect(x + w / 2 - 3, y, 6, h);
  g.fillStyle = shade(trim, -0.25); g.fillRect(x - 14, y + h + 8, w + 28, 10);
};
/** a panelled door in a frame, with a brass knob, drawn with its bottom on y1 */
const door = (g: CanvasRenderingContext2D, x: number, y1: number, w: number, h: number, col: string, trim: string) => {
  const y = y1 - h; g.fillStyle = trim; g.fillRect(x - 12, y - 14, w + 24, h + 14);
  g.fillStyle = col; g.fillRect(x, y, w, h);
  g.strokeStyle = shade(col, -0.35); g.lineWidth = 5;
  for (const [px, py, pw, ph] of [[0.14, 0.08, 0.72, 0.36], [0.14, 0.52, 0.32, 0.4], [0.54, 0.52, 0.32, 0.4]]) g.strokeRect(x + w * px, y + h * py, w * pw, h * ph);
  // a small glass light in the top panel
  g.fillStyle = "#7a90a2"; g.fillRect(x + w * 0.2, y + h * 0.12, w * 0.6, h * 0.24);
  g.fillStyle = "#e0b448"; g.beginPath(); g.arc(x + w * 0.84, y + h * 0.55, w * 0.06, 0, 6.3); g.fill();
  g.strokeStyle = "#5a4010"; g.lineWidth = 3; g.stroke();
};

/** a clapboard wall face, wm x hm metres: horizontal boards, corner boards, windows per storey, a door on the ground floor */
export const clapTex = (key: string, wm: number, hm: number, wall: string, trim: string, o: { door?: boolean; doorX?: number; storeys?: number; doorCol?: string; win?: number }) => {
  const PX = 64, W = Math.round(wm * PX), H = Math.round(hm * PX);
  return ctex("hbClap" + key, W, H, (g, r) => {
    g.fillStyle = wall; g.fillRect(0, 0, W, H);
    // boards: 0.16 m each, a dark lap line under each, a lighter top edge, each board its own faint shade
    for (let y = 0; y < H; y += 0.16 * PX) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + r() * 0.04})`; g.fillRect(0, y, W, 0.16 * PX);
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, y + 0.16 * PX - 3, W, 3); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y, W, 2); }
    g.fillStyle = trim; g.fillRect(0, 0, 0.14 * PX, H); g.fillRect(W - 0.14 * PX, 0, 0.14 * PX, H); g.fillRect(0, H - 0.22 * PX, W, 0.22 * PX); g.fillRect(0, 0, W, 0.18 * PX);
    const st = o.storeys ?? 2, sh = hm / st, nw = o.win ?? Math.max(1, Math.round(wm / 2.6)), ww = 0.8 * PX, wh = 1.35 * PX;
    for (let s = 0; s < st; s++) { const yb = H - s * sh * PX;
      for (let i = 0; i < nw; i++) { const cx = (i + 0.5) * (W / nw);
        if (s === 0 && o.door && Math.abs(cx - (o.doorX ?? 0.5) * W) < 0.8 * PX) continue;
        sash(g, cx - ww / 2, yb - sh * PX * 0.78, ww, wh, trim); } }
    if (o.door) door(g, (o.doorX ?? 0.5) * W - 0.48 * PX, H - 0.24 * PX, 0.96 * PX, 2.1 * PX, o.doorCol ?? "#6a3a24", trim);
  }); };

/** the grand hotel's brick front: five storeys of paired windows, a stone base with an arched entrance and glass doors, a
 *  cornice; HOTEL on a board over the entrance */
export const hotelTex = (wm: number, hm: number) => { const PX = 40, W = Math.round(wm * PX), H = Math.round(hm * PX);
  return ctex("hbHotel", W, H, (g, r) => {
    g.fillStyle = "#9a4a34"; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 5) for (let x = -(y / 5 % 2) * 6; x < W; x += 12) { g.fillStyle = `rgba(${r() > 0.5 ? "40,16,10" : "255,220,190"},${0.05 + r() * 0.07})`; g.fillRect(x, y, 11, 4); }
    g.fillStyle = "#dccfb4"; g.fillRect(0, 0, W, 0.9 * PX); g.fillRect(0, H - 4.4 * PX, W, 4.4 * PX);
    const cols = Math.round(wm / 3);
    for (let f = 0; f < 4; f++) for (let i = 0; i < cols; i++) { const x = (i + 0.5) * (W / cols), y = 1.6 * PX + f * 3.6 * PX;
      for (const dx of [-0.55, 0.15]) { const wx = x + dx * PX, ww = 0.75 * PX, wh = 1.9 * PX;
        const gr = g.createLinearGradient(0, y, 0, y + wh); gr.addColorStop(0, "#a8bccc"); gr.addColorStop(1, "#4a5a6a"); g.fillStyle = gr; g.fillRect(wx, y, ww, wh);
        g.strokeStyle = "#f0e8d8"; g.lineWidth = 4; g.strokeRect(wx, y, ww, wh); g.beginPath(); g.moveTo(wx, y + wh / 2); g.lineTo(wx + ww, y + wh / 2); g.stroke(); }
      g.fillStyle = "#dccfb4"; g.fillRect(x - 0.75 * PX, y + 1.95 * PX, 1.6 * PX, 0.18 * PX); }
    // the base: big shop windows and the arched entrance in the middle
    for (let i = 0; i < cols; i++) { const x = (i + 0.5) * (W / cols); if (Math.abs(x - W / 2) < 2.2 * PX) continue;
      const gr = g.createLinearGradient(0, H - 3.6 * PX, 0, H); gr.addColorStop(0, "#8aa0b2"); gr.addColorStop(1, "#3a4652"); g.fillStyle = gr; g.fillRect(x - 1.1 * PX, H - 3.4 * PX, 2.2 * PX, 2.8 * PX);
      g.strokeStyle = "#5a4a3a"; g.lineWidth = 5; g.strokeRect(x - 1.1 * PX, H - 3.4 * PX, 2.2 * PX, 2.8 * PX); }
    g.fillStyle = "#c8b898"; g.beginPath(); g.moveTo(W / 2 - 2 * PX, H); g.lineTo(W / 2 - 2 * PX, H - 2.8 * PX); g.arc(W / 2, H - 2.8 * PX, 2 * PX, Math.PI, 0); g.lineTo(W / 2 + 2 * PX, H); g.closePath(); g.fill();
    g.fillStyle = "#3a2a1e"; g.beginPath(); g.moveTo(W / 2 - 1.5 * PX, H); g.lineTo(W / 2 - 1.5 * PX, H - 2.6 * PX); g.arc(W / 2, H - 2.6 * PX, 1.5 * PX, Math.PI, 0); g.lineTo(W / 2 + 1.5 * PX, H); g.closePath(); g.fill();
    for (const dx of [-1.35, 0.05]) { const gr = g.createLinearGradient(0, H - 2.5 * PX, 0, H); gr.addColorStop(0, "#c8d6de"); gr.addColorStop(1, "#6a7a86"); g.fillStyle = gr; g.fillRect(W / 2 + dx * PX, H - 2.4 * PX, 1.3 * PX, 2.4 * PX);
      g.strokeStyle = "#7a5a2a"; g.lineWidth = 6; g.strokeRect(W / 2 + dx * PX, H - 2.4 * PX, 1.3 * PX, 2.4 * PX); }
    g.fillStyle = "#d8b04a"; for (const dx of [-0.2, 0.2]) { g.beginPath(); g.arc(W / 2 + dx * PX, H - 1.2 * PX, 4, 0, 6.3); g.fill(); }
  }); };

/** the face of a building sawn in two: the floors' joists, plaster walls of the rooms, a staircase, wallpaper strips */
export const cutTex = (wm: number, hm: number) => { const PX = 48, W = Math.round(wm * PX), H = Math.round(hm * PX);
  return ctex("hbCut3" + wm + "_" + hm, W, H, (g, r) => {
    // the sawn end of a building: its rooms open to the air, floor by floor (wallpaper, a door to the next room, a picture,
    // a hanging lamp), thick sawn floors between them, the raw stud ends at both edges
    g.fillStyle = "#c8b08a"; g.fillRect(0, 0, W, H);
    const floors = Math.max(1, Math.round(hm / 3.2)), fh = H / floors, slab = 0.36 * PX;
    const papers = ["#c4a878", "#a8a880", "#c09a7a", "#a0a4a0"];
    for (let f = 0; f < floors; f++) { const y0 = f * fh; let x = 0.2 * PX, k = f * 2;
      while (x < W - 0.3 * PX) { const w = Math.min((3.6 + r() * 1.6) * PX, W - 0.2 * PX - x), col = papers[k++ % papers.length];
        const gr = g.createLinearGradient(0, y0, 0, y0 + fh - slab); gr.addColorStop(0, col); gr.addColorStop(1, "#7a6248"); g.fillStyle = gr; g.fillRect(x, y0 + slab * 0.5, w, fh - slab * 1.5);
        // a door to the next room: a darker wallpaper opening in a brown frame
        const dx = x + w * (0.25 + 0.5 * r()); g.fillStyle = "#5a3e26"; g.fillRect(dx - 0.5 * PX, y0 + fh - slab - 2.1 * PX, 1.0 * PX, 2.1 * PX); g.fillStyle = "#8a6a4a"; g.fillRect(dx - 0.4 * PX, y0 + fh - slab - 2.0 * PX, 0.8 * PX, 2.0 * PX);
        // a framed picture and a hanging lamp
        const px = x + (dx - x > w / 2 ? 0.3 : 0.62) * w; g.fillStyle = "#4a3020"; g.fillRect(px - 0.35 * PX, y0 + 0.9 * PX, 0.7 * PX, 0.55 * PX); g.fillStyle = "#d8c8a0"; g.fillRect(px - 0.27 * PX, y0 + 0.97 * PX, 0.54 * PX, 0.41 * PX);
        g.fillStyle = "#2a2a2a"; g.fillRect(x + w / 2 - 2, y0 + slab * 0.5, 4, 0.5 * PX); g.fillStyle = "#f2e2a0"; g.beginPath(); g.arc(x + w / 2, y0 + slab * 0.5 + 0.6 * PX, 0.14 * PX, 0, 7); g.fill();
        // the floor boards along the bottom of the room
        g.fillStyle = "#9a7650"; g.fillRect(x, y0 + fh - slab - 0.25 * PX, w, 0.25 * PX);
        x += w + 0.2 * PX; g.fillStyle = "#e0cca4"; g.fillRect(x - 0.2 * PX, y0, 0.2 * PX, fh); }
      // the sawn floor: joists and boards, light sawn wood with dark joist ends
      g.fillStyle = "#d8bc8a"; g.fillRect(0, y0 + fh - slab, W, slab); g.fillStyle = "#8a6440"; for (let s = 10; s < W; s += 30) g.fillRect(s, y0 + fh - slab + 6, 14, slab - 12); }
    g.fillStyle = "#d8bc8a"; g.fillRect(0, 0, W, slab * 0.5); g.fillStyle = "#e0cca4"; g.fillRect(0, 0, 0.2 * PX, H); g.fillRect(W - 0.2 * PX, 0, 0.2 * PX, H);
    // the outer walls' clapboard shell round the sawn face (the same cream siding as the building's sides, so both pieces read
    // as halves of one building), with its corner board
    const shell = 0.35 * PX; g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, shell, H); g.fillRect(W - shell, 0, shell, H); g.fillRect(0, 0, W, shell * 0.8);
    g.fillStyle = "#b8ac92"; for (let y = 8; y < H; y += 12) { g.fillRect(0, y, shell, 2); g.fillRect(W - shell, y, shell, 2); }
    g.fillStyle = "#4a5a6a"; g.fillRect(shell - 5, 0, 5, H); g.fillRect(W - shell, 0, 5, H);
  }); };

/** crawler tread: dark steel plates with raised grousers */
export const treadTex = () => ctex("hbTread", 128, 512, (g) => {
  g.fillStyle = "#2e2c2a"; g.fillRect(0, 0, 128, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "#4a4642"; g.fillRect(0, y, 128, 12); g.fillStyle = "#1a1816"; g.fillRect(0, y + 12, 128, 3); }
});

/** the company's paper map of Hibbing: the town's street grid (blocks with little houses) on its plateau, the open pit drawn
 *  round it on the east, north and west as a rust-coloured hole with bench contour lines, a north
 *  arrow; marked: the north end of town hatched red (round 4: the old one read as a window, all frames and panes) */
export const mapTex = (marked: boolean) => ctex("hbMap2" + (marked ? "M" : ""), 1024, 720, (g) => {
  g.fillStyle = "#f1e7cc"; g.fillRect(0, 0, 1024, 720);
  // the town's plateau (x 190-834, y 190-700); the pit round it, its rim wavy
  const X0 = 190, X1 = 834, Y0 = 190, wav = (k: number) => Math.sin(k * 0.9) * 9 + Math.sin(k * 2.3) * 5;
  const ring = (d: number) => { const pts: [number, number][] = []; let k = 0;
    for (let y = 700; y >= Y0 - d; y -= 30) pts.push([X0 - d + wav(k++), y]);
    for (let x = X0 - d; x <= X1 + d; x += 30) pts.push([x, Y0 - d + wav(k++)]);
    for (let y = Y0 - d; y <= 700; y += 30) pts.push([X1 + d + wav(k++), y]); return pts; };
  const poly = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  // pit: the outer rim filled light rust, each bench down darker, the floor darkest
  // (benches step down from both rims to a dark floor in the middle of the band, so it reads as a hole round the town)
  ([[150, "#d8966a"], [128, "#c27a4a"], [106, "#a45c36"], [84, "#8a4a2c"], [62, "#a45c36"], [40, "#c27a4a"], [18, "#d8966a"]] as [number, string][]).forEach(([d, c]) => {
    poly(ring(d)); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = "#5a2e1a"; g.lineWidth = 3.5; poly(ring(d)); g.stroke(); });
  // the plateau the town sits on
  poly(ring(0)); g.closePath(); g.fillStyle = "#eadfbe"; g.fill(); g.strokeStyle = "#3a2a1e"; g.lineWidth = 6; poly(ring(0)); g.stroke();
  // streets and blocks: pale streets between tan blocks, each block with a row of little red-roofed houses
  const SW = 18, BW = 82, BH = 64;
  for (let y = Y0 + 22; y + BH < 696; y += BH + SW) for (let x = X0 + 24; x + BW < X1 - 16; x += BW + SW) {
    g.fillStyle = "#cfb07e"; g.fillRect(x, y, BW, BH); g.strokeStyle = "#7a5a3a"; g.lineWidth = 2.5; g.strokeRect(x, y, BW, BH);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { g.fillStyle = "#9a3e2a"; g.fillRect(x + 8 + i * 25, y + 8 + j * 30, 17, 18); } }
  // the main street down the middle, wider
  g.fillStyle = "#f6efda"; g.fillRect(500, Y0 + 6, 22, 500);
  // (no words on the map: the y1912 shot frames it past the right edge, and a cut word reads as a cut sign)
  // the north arrow in a circle, bottom left
  g.fillStyle = "#f6efda"; g.beginPath(); g.arc(96, 620, 52, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#2a1e16"; g.lineWidth = 4; g.stroke();
  g.fillStyle = "#2a1e16"; g.beginPath(); g.moveTo(96, 574); g.lineTo(76, 640); g.lineTo(96, 626); g.lineTo(116, 640); g.closePath(); g.fill();
  if (marked) { const y1 = 410; g.save(); g.beginPath(); g.rect(X0 + 4, Y0 + 4, X1 - X0 - 8, y1 - Y0); g.clip();
    g.fillStyle = "rgba(214,36,28,0.42)"; g.fillRect(X0, Y0, X1 - X0, y1 - Y0); g.strokeStyle = "#c41e18"; g.lineWidth = 9;
    for (let s = -400; s < 700; s += 38) { g.beginPath(); g.moveTo(X0 + s, y1); g.lineTo(X0 + s + 260, Y0 - 40); g.stroke(); } g.restore();
    g.strokeStyle = "#c41e18"; g.lineWidth = 12; g.strokeRect(X0 + 4, Y0 + 4, X1 - X0 - 8, y1 - Y0); }
  // the map's own edge
  g.strokeStyle = "#3a2a1e"; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 706);
});

/** a painted board with one line (no frame line inside: framed by its own wooden rim in the set) */
export const boardTex = (text: string, bg: string, fg: string, w = 1536, h = 320) => ctex("hbBoard" + text + bg + fg + w + h, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); fitText(g, text, w / 2, h * 0.54, h * 0.6, w - 120, fg, SERIF, "700");
});

/** a book's cover (held open: two pages of lines) */
export const bookTex = () => ctex("hbBook", 512, 360, (g) => {
  g.fillStyle = "#5a2a22"; g.fillRect(0, 0, 512, 360);
  for (const x0 of [16, 262]) { g.fillStyle = "#f2ead6"; g.fillRect(x0, 14, 234, 332); g.fillStyle = "#6a5a4a"; for (let y = 50; y < 320; y += 22) g.fillRect(x0 + 22, y, 190 - ((y * 7) % 40), 5); }
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(250, 14, 12, 332);
});

/** the room seen through a window from outside: warm wallpaper lit by a lamp, a framed picture, a dark door frame at one side
 *  (never a flat dark hole) */
export const roomInTex = () => ctex("hbRoomIn", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#8a6a48"); gr.addColorStop(0.5, "#b8946a"); gr.addColorStop(1, "#9a7a56"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,240,210,0.12)"; for (let x = 0; x < 512; x += 36) g.fillRect(x, 0, 14, 512);
  const rg = g.createRadialGradient(380, 180, 10, 380, 180, 260); rg.addColorStop(0, "rgba(255,226,160,0.55)"); rg.addColorStop(1, "rgba(255,226,160,0)"); g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#5a3a22"; g.fillRect(60, 120, 120, 92); g.fillStyle = "#c8b890"; g.fillRect(72, 132, 96, 68); g.fillStyle = "#7a8a6a"; g.beginPath(); g.moveTo(72, 200); g.lineTo(110, 160); g.lineTo(140, 185); g.lineTo(168, 150); g.lineTo(168, 200); g.fill();
  g.fillStyle = "#4a3020"; g.fillRect(430, 60, 82, 452); g.fillStyle = "#6a4a30"; g.fillRect(446, 80, 66, 432);
  g.fillStyle = "#6a4a2e"; g.fillRect(0, 440, 512, 72); void r;
});
/** log bark (round 7: the rollers' bodies were the road's brown, so only their pale ends read): dark grey-brown bark with
 *  furrows running along the log (canvas x = round the log, y = along it) and a few knots */
export const barkTex = () => ctex("hbBark2", 128, 256, (g) => { g.fillStyle = "#54463c"; g.fillRect(0, 0, 128, 256);
  for (let k = 0; k < 22; k++) { const x = (k * 5.9 + ((k * 37) % 7)) % 128, w = 2 + ((k * 13) % 3); g.fillStyle = k % 2 ? "rgba(34,26,20,0.75)" : "rgba(30,22,16,0.6)";
    g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x + 2.2 * Math.sin(y * 0.05 + k), y); for (let y = 256; y >= 0; y -= 16) g.lineTo(x + w + 2.2 * Math.sin(y * 0.05 + k), y); g.closePath(); g.fill(); }
  g.fillStyle = "rgba(128,112,96,0.35)"; for (let k = 0; k < 16; k++) g.fillRect((k * 29 + 3) % 128, 0, 1.5, 256);
  for (let k = 0; k < 5; k++) { const x = (k * 47 + 20) % 128, y = (k * 83 + 40) % 256; g.fillStyle = "#2a2018"; g.beginPath(); g.ellipse(x, y, 4, 6, 0, 0, 7); g.fill(); g.fillStyle = "#6a5848"; g.beginPath(); g.ellipse(x, y, 2, 3, 0, 0, 7); g.fill(); } });
