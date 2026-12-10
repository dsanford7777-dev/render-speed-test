// Painted textures for the Uncle Sam world: the sky over the Hudson valley, the meadow under the grass, barrel staves
// (plain and stamped "E.A.-U.S."), the barrel heads, the shop sign, the 1917 poster on the easel, the hand mirror, the
// wall board's pages (1830 newspaper, 1810 diary, 1961 resolution, a timeline) and the resolution paper.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { fitText, oldPaper } from "../sacagawea/dpaint";

export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

/** the sky all round: gradient, flat-bottomed clouds, and a far band of low blue-green hills (the Hudson valley), kept
 *  low and smooth: nothing on the skyline that could sit behind a head */
export const usSkyTex = () => ctex("usSky", 2048, 1024, (g, r) => {
  const W = 2048, H = 1024, HZ = 850;
  const gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, "#3f7cc4"); gr.addColorStop(0.6, "#8fbde8"); gr.addColorStop(1, "#e2ecf0"); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
  for (let i = 0; i < 14; i++) { const x = r() * W, y = 300 + r() * 340, w = 160 + r() * 260;
    for (const dx of [-W, 0, W]) for (let q = 0; q < 7; q++) { g.fillStyle = q % 2 ? "rgba(255,255,255,0.75)" : "rgba(226,234,244,0.6)";
      g.beginPath(); g.ellipse(x + dx + (q - 3) * w * 0.14, y - Math.sin((q / 6) * Math.PI) * w * 0.09, w * 0.17, w * 0.07, 0, 0, 6.3); g.fill(); } }
  // far hills: one soft rolling line, hazy blue-green
  g.fillStyle = "#93a8a4"; g.beginPath(); g.moveTo(0, HZ + 4);
  for (let x = 0; x <= W; x += 8) g.lineTo(x, HZ - 22 - 14 * Math.sin((x / W) * Math.PI * 6) - 8 * Math.sin((x / W) * Math.PI * 17 + 1));
  g.lineTo(W, HZ + 4); g.closePath(); g.fill();
  const near = "#6f8a52"; g.fillStyle = near; g.fillRect(0, HZ, W, H - HZ);
  for (let x = 0; x < W; x += 16) { g.fillStyle = r() < 0.5 ? "#7f9a60" : near; g.fillRect(x, HZ - 2 - r() * 3, 16, 6); }
});

/** the meadow under the grass: greens with a little straw, tiling */
export const meadowTex = () => ctex("usMeadow", 1024, 1024, (g, r) => {
  g.fillStyle = "#4f7f30"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 36, q = r(); g.fillStyle = q < 0.45 ? `rgba(70,120,40,${0.12 + 0.14 * r()})` : q < 0.8 ? `rgba(110,150,60,${0.1 + 0.12 * r()})` : `rgba(170,160,100,${0.08 + 0.1 * r()})`;
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } }
});

/** barrel staves all the way round (u = 0..1 round the barrel, v = bottom..top); `stamp`: "E.A.-U.S." burned in at
 *  u = 0.25..0.75 (the half that faces local -z, which the world turns toward the camera) */
export const staveTex = (stamp: boolean) => ctex("usStave" + (stamp ? "S" : ""), 2048, 512, (g, r) => {
  const W = 2048, H = 512, n = 28;
  for (let k = 0; k < n; k++) { const x = (k * W) / n, sh = 0.86 + 0.22 * r(); g.fillStyle = `rgb(${Math.round(176 * sh)},${Math.round(128 * sh)},${Math.round(78 * sh)})`; g.fillRect(x, 0, W / n, H);
    g.fillStyle = "rgba(90,56,26,0.25)"; for (let q = 0; q < 6; q++) g.fillRect(x + 6 + r() * (W / n - 12), 0, 2, H);
    g.fillStyle = "rgba(60,36,18,0.85)"; g.fillRect(x, 0, 3, H); }
  if (!stamp) return;
  // the brand: dark brown letters, a little uneven, on the camera side
  g.save(); g.translate(W * 0.5, H * 0.5); g.scale(1, 1.15);
  g.font = "900 150px Georgia, 'DejaVu Serif', serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(40,22,12,0.9)"; g.fillText("E.A.-U.S.", 0, 0); g.restore();
});
/** a barrel head: boards across, a ring, a bung */
export const headTex = () => ctex("usHead", 512, 512, (g, r) => {
  g.fillStyle = "#b8865a"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 6; k++) { const sh = 0.88 + 0.2 * r(); g.fillStyle = `rgb(${Math.round(184 * sh)},${Math.round(134 * sh)},${Math.round(90 * sh)})`; g.fillRect(0, k * 86, 512, 84); g.fillStyle = "rgba(60,36,18,0.8)"; g.fillRect(0, k * 86 + 84, 512, 3); }
  g.strokeStyle = "#3a2414"; g.lineWidth = 26; g.beginPath(); g.arc(256, 256, 236, 0, 6.3); g.stroke();
  g.fillStyle = "#4a2e18"; g.beginPath(); g.arc(330, 190, 22, 0, 6.3); g.fill();
});

/** a painted shop sign: dark letters on a cream board with a dark border */
export const signTex = (text: string, bg = "#efe2c2", fg = "#2a1f16") => ctex("usSign_" + text + bg, 1536, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1536, 256); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(16, 16, 1504, 224);
  fitText(g, text, 768, 134, 150, 1400, fg, "Georgia, 'DejaVu Serif', serif", "700");
});

/** the 1917 recruiting poster on the easel (our own drawing): Uncle Sam in a white top hat with a star band, white hair
 *  and goatee, a blue coat, pointing straight out; "I WANT YOU" under him. `done` 0..1: how much of it is painted
 *  (the face goes in last) */
export type PosterStage = "sketch" | "half" | "done";
export const posterTex = (stage: PosterStage) => ctex("usPoster_" + stage, 900, 1200, (g, r) => {
  const W = 900, H = 1200;
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 200; i++) { g.fillStyle = "rgba(140,110,60,0.05)"; g.fillRect(r() * W, r() * H, 20 + r() * 60, 4 + r() * 10); }
  const ink = "#1c1820", red = "#c8302a", blue = "#2a4a8a", skin = "#f0c8a4", white = "#fbfaf4";
  // sketch: pencil only; half: the coat, shirt and arm painted, the head, hat and words still pencil; done: all painted
  const sk = stage === "sketch", hs = stage !== "done";
  const line = (w: number) => { g.strokeStyle = ink; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
  // coat and shoulders
  g.beginPath(); g.moveTo(130, 900); g.quadraticCurveTo(200, 640, 450, 620); g.quadraticCurveTo(700, 640, 770, 900); g.closePath();
  g.fillStyle = sk ? "rgba(42,74,138,0.15)" : blue; g.fill(); line(8); g.stroke();
  // white shirt front and the bow tie
  g.beginPath(); g.moveTo(400, 630); g.lineTo(450, 760); g.lineTo(500, 630); g.closePath(); g.fillStyle = white; g.fill(); line(6); g.stroke();
  g.fillStyle = sk ? "rgba(28,24,32,0.2)" : ink; g.beginPath(); g.moveTo(420, 640); g.lineTo(450, 655); g.lineTo(480, 640); g.lineTo(480, 672); g.lineTo(450, 658); g.lineTo(420, 672); g.closePath(); g.fill();
  // the pointing arm (review 3: an end-on finger reads as a fist): the sleeve comes forward to an end-on cuff, the fist
  // sits over it, and the index finger sticks out of the fist toward us and down, swelling toward its tip (nearest to
  // us), its nail on top: a finger that clearly leaves the fist's outline, aimed out of the poster
  { const sl = sk ? "rgba(42,74,138,0.15)" : blue, sn = sk ? "rgba(240,200,164,0.35)" : skin, sd = sk ? "rgba(216,168,130,0.3)" : "#d8a882";
    g.beginPath(); g.moveTo(720, 880); g.quadraticCurveTo(740, 700, 650, 650); g.quadraticCurveTo(560, 620, 500, 690); g.quadraticCurveTo(560, 790, 600, 890); g.closePath(); g.fillStyle = sl; g.fill(); line(7); g.stroke();
    g.beginPath(); g.ellipse(540, 660, 82, 62, -0.35, 0, 6.3); g.fillStyle = white; g.fill(); line(6); g.stroke();
    g.beginPath(); g.ellipse(515, 625, 80, 70, -0.2, 0, 6.3); g.fillStyle = sn; g.fill(); line(7); g.stroke();
    line(5); for (const k of [0, 1, 2]) { g.beginPath(); g.arc(500 + k * 32, 680 - k * 6, 17, 0.25, Math.PI - 0.25); g.stroke(); }
    const kx = 470, ky = 600, tx = 415, ty = 700, ang = Math.atan2(ty - ky, tx - kx), nx = -Math.sin(ang), ny = Math.cos(ang), r0 = 27, r1 = 46;
    const finger = () => { g.beginPath(); g.moveTo(kx + nx * r0, ky + ny * r0); g.lineTo(tx + nx * r1, ty + ny * r1); g.arc(tx, ty, r1, ang + Math.PI / 2, ang - Math.PI / 2, true); g.lineTo(kx - nx * r0, ky - ny * r0); g.closePath(); };
    finger(); g.fillStyle = sn; g.fill(); g.save(); finger(); g.clip(); g.fillStyle = sd; g.beginPath(); g.arc(kx, ky, r0 + 22, 0, 6.3); g.fill(); g.restore(); finger(); line(7); g.stroke();
    line(4); g.beginPath(); g.arc(kx + (tx - kx) * 0.45, ky + (ty - ky) * 0.45, r0 + (r1 - r0) * 0.45, ang + Math.PI / 2 - 0.6, ang + Math.PI / 2 + 0.6); g.stroke();
    g.beginPath(); g.ellipse(tx + Math.cos(ang) * r1 * 0.25, ty + Math.sin(ang) * r1 * 0.25 - r1 * 0.15, r1 * 0.5, r1 * 0.38, ang, 0, 6.3); g.fillStyle = sk ? "rgba(246,214,182,0.4)" : "#fbe4d0"; g.fill(); line(4); g.stroke(); }
  // the head: face, white hair at the sides, eyebrows, eyes looking straight out, the goatee
  if (!hs) {
    // drawn as the artist's own face (review 4: the poster face must read as his): his round head, his dot eyes and short
    // dark brows, no nose, set stern; only the white sideburns and goatee age him into Uncle Sam
    g.beginPath(); g.ellipse(450, 400, 108, 112, 0, 0, 6.3); g.fillStyle = skin; g.fill(); line(7); g.stroke();
    g.fillStyle = white; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(450 + s * 102, 395, 24, 52, s * 0.15, 0, 6.3); g.fill(); line(5); g.stroke(); }
    line(11); g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 24, 360); g.lineTo(450 + s * 58, 350); g.stroke(); }
    g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(450 + s * 40, 392, 12, 15, 0, 0, 6.3); g.fill(); }
    line(7); g.beginPath(); g.moveTo(425, 448); g.lineTo(475, 448); g.stroke();
    g.fillStyle = white; g.beginPath(); g.moveTo(418, 470); g.quadraticCurveTo(450, 565, 482, 470); g.closePath(); g.fill(); line(5); g.stroke();
  } else { line(4); g.setLineDash([14, 10]); g.beginPath(); g.ellipse(450, 400, 95, 118, 0, 0, 6.3); g.stroke(); g.setLineDash([]); }
  // the top hat: white crown, a blue band with white stars, a dark brim
  g.beginPath(); g.moveTo(370, 300); g.lineTo(378, 120); g.quadraticCurveTo(450, 104, 522, 120); g.lineTo(530, 300); g.closePath(); g.fillStyle = hs ? "rgba(255,255,255,0.4)" : white; g.fill(); line(7); g.stroke();
  g.fillStyle = hs ? "rgba(42,74,138,0.2)" : blue; g.fillRect(372, 252, 156, 44); line(5); g.strokeRect(372, 252, 156, 44);
  if (!hs) { g.fillStyle = white; for (let k = 0; k < 4; k++) { const cx = 392 + k * 38, cy = 274; g.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + (q * Math.PI) / 5, rr = q % 2 ? 6 : 14; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } g.closePath(); g.fill(); } }
  g.beginPath(); g.ellipse(450, 302, 128, 20, 0, 0, 6.3); g.fillStyle = hs ? "rgba(28,24,32,0.25)" : "#2a2430"; g.fill(); line(5); g.stroke();
  // the words
  fitText(g, "I WANT YOU", W / 2, 1000, 150, 800, hs ? "rgba(200,48,42,0.35)" : red, "Arial Black, Arial, sans-serif", "900");
  fitText(g, "FOR U.S. ARMY", W / 2, 1110, 70, 600, hs ? "rgba(28,24,32,0.3)" : ink, "Arial Black, Arial, sans-serif", "900");
  // canvas edge
  g.strokeStyle = "#cbbd9c"; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
});

/** the hand mirror's glass: a pale silver oval with a soft reflection of the room (the face itself is the artist's own,
 *  seen beside it, so the glass is kept simple: it reads as a mirror, not a picture) */
export const mirrorTex = () => ctex("usMirror", 256, 384, (g) => {
  g.clearRect(0, 0, 256, 384);
  // a hand mirror: a carved frame and handle, the glass showing his own face (dark hair, a smile)
  g.fillStyle = "#6a4422"; g.beginPath(); g.ellipse(128, 136, 112, 128, 0, 0, 6.3); g.fill(); g.fillRect(108, 250, 40, 130); g.beginPath(); g.ellipse(128, 262, 34, 16, 0, 0, 6.3); g.fill();
  g.strokeStyle = "#c8a050"; g.lineWidth = 8; g.beginPath(); g.ellipse(128, 136, 104, 120, 0, 0, 6.3); g.stroke();
  const gr = g.createLinearGradient(30, 20, 220, 250); gr.addColorStop(0, "#e4f0f6"); gr.addColorStop(1, "#a8c0cc");
  g.fillStyle = gr; g.beginPath(); g.ellipse(128, 136, 94, 110, 0, 0, 6.3); g.fill();
  g.fillStyle = "#f0d2b0"; g.strokeStyle = "#1c1820"; g.lineWidth = 6; g.beginPath(); g.ellipse(128, 150, 54, 60, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = "#2a1e18"; g.beginPath(); g.ellipse(128, 106, 56, 26, 0, Math.PI, 2 * Math.PI); g.fill();
  g.fillStyle = "#1c1820"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 20, 146, 6, 8, 0, 0, 6.3); g.fill(); }
  g.beginPath(); g.lineWidth = 5; g.arc(128, 166, 20, 0.2, Math.PI - 0.2); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 9; g.beginPath(); g.moveTo(52, 110); g.lineTo(92, 60); g.stroke();
});

/** the resolution paper a congressman holds up: a heading, lines, a seal */
export const formTex = () => ctex("usRes", 512, 640, (g, r) => {
  oldPaper(g, r, 512, 640, "#f4efe2");
  fitText(g, "RESOLVED", 256, 84, 66, 440, "#2a1f16"); g.fillStyle = "#2a1f16"; g.fillRect(40, 124, 432, 5);
  for (let k = 0; k < 8; k++) { g.fillStyle = "rgba(42,31,22,0.55)"; g.fillRect(50, 166 + k * 34, 290 + r() * 120, 9); }
  g.fillStyle = "#b8472e"; g.beginPath(); g.arc(380, 540, 50, 0, 6.3); g.fill(); g.strokeStyle = "#7a2a1a"; g.lineWidth = 6; g.stroke();
});

export type PageKind = "gazette" | "diary" | "resolution" | "timeline";
/** the wall board (1300 x 880):
 *  gazette:    a New-York Gazette page of 1830, the story column ringed in red
 *  diary:      a midshipman's journal page dated 1810, "uncle Sam" underlined in red
 *  resolution: the 1961 resolution, its key line in big type
 *  timeline:   1810 diary, 1812 the war, 1830 the story */
export const boardTex = (kind: PageKind) => ctex("usBoard_" + kind, 1300, 880, (g, r) => {
  oldPaper(g, r, 1300, 880, kind === "resolution" ? "#f2ecdc" : "#efe2c2");
  g.strokeStyle = "#3a2a1c"; g.lineWidth = 8; g.strokeRect(24, 24, 1252, 832);
  const INK = "#2a1f16", RED = "#b8472e";
  const lines = (x0: number, x1: number, y0: number, y1: number, step: number, th = 7) => { for (let y = y0; y < y1; y += step) { g.fillStyle = "rgba(42,31,22,0.5)"; g.fillRect(x0, y, (x1 - x0) * (0.8 + 0.2 * r()), th); } };
  if (kind === "gazette") {
    fitText(g, "NEW-YORK GAZETTE", 650, 100, 92, 1150, INK, "'Times New Roman', Georgia, serif", "900");
    g.fillStyle = INK; g.fillRect(70, 150, 1160, 5); g.fillRect(70, 162, 1160, 2);
    fitText(g, "MAY 12, 1830", 650, 200, 46, 600, INK, undefined, "400");
    g.fillRect(70, 232, 1160, 3);
    for (const x of [70, 470, 870]) { if (x === 470) continue; lines(x + 10, x + 350, 270, 820, 26, 8); }
    // the story's column: its heading, ringed in red
    fitText(g, "UNCLE SAM", 650, 300, 64, 340, INK, "'Times New Roman', Georgia, serif", "900");
    lines(480, 820, 350, 820, 26, 8);
    g.strokeStyle = RED; g.lineWidth = 12; g.beginPath(); g.ellipse(650, 300, 235, 66, 0, 0, 6.3); g.stroke();
    return;
  }
  if (kind === "diary") {
    // ruled journal paper, a date, handwriting lines; one line says it, underlined
    g.strokeStyle = "rgba(90,120,160,0.4)"; g.lineWidth = 3; for (let y = 220; y < 830; y += 70) { g.beginPath(); g.moveTo(70, y); g.lineTo(1230, y); g.stroke(); }
    g.strokeStyle = "rgba(184,71,46,0.5)"; g.beginPath(); g.moveTo(170, 60); g.lineTo(170, 840); g.stroke();
    const hand = "italic 400 58px 'URW Chancery L', 'Z003', 'Brush Script MT', Georgia, cursive";
    g.font = hand; g.fillStyle = "#2a2440"; g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillText("March 24th, 1810", 200, 130);
    const scrib = (x: number, y: number, w: number) => { g.strokeStyle = "rgba(42,36,64,0.75)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < w; k += 14) g.lineTo(x + k, y - 8 - 10 * Math.abs(Math.sin(k * 0.21 + y))); g.stroke(); };
    scrib(200, 205, 900); scrib(200, 275, 960); scrib(200, 345, 600);
    g.font = hand; g.fillStyle = "#2a2440"; g.fillText("...uncle Sam, as they call him...", 200, 415);
    g.strokeStyle = RED; g.lineWidth = 9; g.beginPath(); g.moveTo(320, 432); g.lineTo(640, 432); g.stroke();
    scrib(200, 485, 980); scrib(200, 555, 820); scrib(200, 625, 940); scrib(200, 695, 500); scrib(200, 765, 880);
    return;
  }
  if (kind === "resolution") {
    fitText(g, "87th CONGRESS", 650, 96, 48, 900, INK, undefined, "400");
    fitText(g, "CONCURRENT RESOLUTION", 650, 160, 70, 1100, INK, "'Times New Roman', Georgia, serif", "900");
    g.fillStyle = INK; g.fillRect(150, 205, 1000, 4);
    lines(150, 1150, 250, 400, 30, 8);
    fitText(g, "\"...salutes Uncle Sam Wilson", 650, 470, 64, 1120, INK, "'Times New Roman', Georgia, serif", "700");
    fitText(g, "of Troy, New York...\"", 650, 550, 64, 1120, INK, "'Times New Roman', Georgia, serif", "700");
    lines(150, 1150, 620, 720, 30, 8);
    fitText(g, "SEPTEMBER 15, 1961", 650, 780, 50, 900, INK, undefined, "400");
    return;
  }
  // timeline: three dated marks on a line, the war in between
  fitText(g, "WHICH CAME FIRST?", 650, 110, 76, 1150, INK, "'Times New Roman', Georgia, serif", "900");
  g.fillStyle = INK; g.fillRect(120, 450, 1060, 10);
  const mark = (x: number, yr: string, what: string, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(x, 455, 34, 0, 6.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    fitText(g, yr, x, 330, 88, 330, col, "'Times New Roman', Georgia, serif", "900"); fitText(g, what, x, 580, 46, 340, INK, undefined, "700"); };
  mark(230, "1810", "THE DIARY", RED); mark(650, "1812", "THE WAR", INK); mark(1070, "1830", "THE STORY", INK);
  fitText(g, "\"UNCLE SAM\"", 230, 690, 62, 380, RED, undefined, "900"); fitText(g, "THE BARRELS", 650, 690, 62, 380, INK, undefined, "900"); fitText(g, "IN PRINT", 1070, 690, 62, 380, INK, undefined, "900");
});

/** "U.S." stencilled in white on the wagon's side (transparent round it) */
export const usTex = () => ctex("usUS", 512, 144, (g) => {
  g.clearRect(0, 0, 512, 144);
  fitText(g, "U.S.", 256, 76, 120, 480, "#f2eee2", "Georgia, 'DejaVu Serif', serif", "900");
});

/** a long paintbrush: a dark handle, a brass ferrule, a red-tipped bristle head (transparent round it) */
export const brushTex = () => ctex("usBrush", 64, 512, (g) => {
  g.clearRect(0, 0, 64, 512);
  // a dark handle, a brass ferrule, a wide flat bristle head with black paint on its tip
  g.fillStyle = "#3a2418"; g.fillRect(25, 170, 14, 340); g.fillStyle = "#c8a050"; g.fillRect(16, 120, 32, 56);
  g.fillStyle = "#c89a5a"; g.beginPath(); g.moveTo(16, 122); g.lineTo(8, 20); g.quadraticCurveTo(32, 0, 56, 20); g.lineTo(48, 122); g.closePath(); g.fill();
  g.fillStyle = "#16141a"; g.beginPath(); g.moveTo(10, 52); g.lineTo(8, 20); g.quadraticCurveTo(32, 0, 56, 20); g.lineTo(54, 52); g.closePath(); g.fill();
  g.strokeStyle = "#1c1820"; g.lineWidth = 3; g.strokeRect(16, 120, 32, 56);
});

/** a 1961 flag: 13 stripes, a blue canton with rows of white stars (dots at this size) */
export const flagTex = () => ctex("usFlag", 380, 200, (g) => {
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f6f2ea" : "#b8303a"; g.fillRect(0, (k * 200) / 13, 380, 200 / 13 + 1); }
  g.fillStyle = "#26386a"; g.fillRect(0, 0, 160, 108);
  g.fillStyle = "#f6f2ea"; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { g.beginPath(); g.arc(14 + c * 26 + (r % 2 ? 13 : 0), 9 + r * 11.2, 3.2, 0, 6.3); g.fill(); }
});

/** an open meat barrel seen from above: salt pork and beef packed in brine (pink-red chunks with white fat rims, salt) */
export const porkTex = () => ctex("usPork", 512, 512, (g, r) => {
  g.fillStyle = "#6a3a2e"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 26; k++) { const x = 40 + r() * 432, y = 40 + r() * 432, w = 60 + r() * 50, h = 44 + r() * 36, a = r() * 3;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = "#f4ece0"; g.beginPath(); g.ellipse(0, 0, w * 0.55, h * 0.55, 0, 0, 6.3); g.fill();
    g.fillStyle = r() < 0.5 ? "#d0645a" : "#b8463e"; g.beginPath(); g.ellipse(-4, 3, w * 0.45, h * 0.42, 0, 0, 6.3); g.fill();
    g.fillStyle = "rgba(255,240,230,0.5)"; g.beginPath(); g.ellipse(-w * 0.12, -h * 0.1, w * 0.12, h * 0.06, 0, 0, 6.3); g.fill();
    g.strokeStyle = "#3a1e18"; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, w * 0.55, h * 0.55, 0, 0, 6.3); g.stroke(); g.restore(); }
  g.fillStyle = "rgba(255,255,255,0.7)"; for (let k = 0; k < 400; k++) g.fillRect(r() * 512, r() * 512, 3, 3);
});
/** a cured ham, held or hung by its shank: brown skin, a pink cut face with a white fat rim, the bone end */
export const hamTex = () => ctex("usHam", 256, 384, (g) => {
  g.clearRect(0, 0, 256, 384);
  const ink = "#2a1810";
  // the shank bone at the top
  g.fillStyle = "#f2ead6"; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.roundRect(108, 14, 40, 70, 14); g.fill(); g.stroke();
  // the ham: a teardrop, narrow at the shank, round at the bottom
  g.beginPath(); g.moveTo(112, 74); g.bezierCurveTo(40, 150, 20, 330, 128, 370); g.bezierCurveTo(236, 330, 216, 150, 144, 74); g.closePath();
  g.fillStyle = "#a8603a"; g.fill(); g.lineWidth = 7; g.stroke();
  // a whole cured ham, skin side out, in its string net (review: a row of pink cut faces read as eyeballs)
  g.save(); g.beginPath(); g.moveTo(112, 74); g.bezierCurveTo(40, 150, 20, 330, 128, 370); g.bezierCurveTo(236, 330, 216, 150, 144, 74); g.closePath(); g.clip();
  g.fillStyle = "#c8784a"; g.beginPath(); g.ellipse(150, 260, 60, 90, 0.2, 0, 6.3); g.fill();
  g.strokeStyle = "rgba(240,220,180,0.85)"; g.lineWidth = 4; for (let k = -6; k < 8; k++) { g.beginPath(); g.moveTo(k * 40, 60); g.lineTo(k * 40 + 260, 400); g.stroke(); g.beginPath(); g.moveTo(k * 40 + 260, 60); g.lineTo(k * 40, 400); g.stroke(); }
  g.restore(); g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(112, 74); g.bezierCurveTo(40, 150, 20, 330, 128, 370); g.bezierCurveTo(236, 330, 216, 150, 144, 74); g.closePath(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(84, 170, 14, 40, 0.3, 0, 6.3); g.fill();
});

/** the midshipman's journal, open: a leather cover round two cream pages and the gutter. Left page: whose journal it
 *  is; right page: the 1810 entry, "uncle Sam" underlined in red. Big hand so it reads held up at arm's length. */
export const diaryTex = () => ctex("usDiary", 1300, 880, (g, r) => {
  g.fillStyle = "#5a3020"; g.beginPath(); g.roundRect(0, 0, 1300, 880, 40); g.fill();
  g.strokeStyle = "#2a160e"; g.lineWidth = 10; g.stroke();
  for (const [x0, x1] of [[50, 645], [655, 1250]]) { g.fillStyle = "#f2e6c8"; g.fillRect(x0, 40, x1 - x0, 800);
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(140,110,60,0.05)"; g.fillRect(x0 + r() * (x1 - x0 - 60), 40 + r() * 760, 40 + r() * 60, 6 + r() * 8); } }
  const gg = g.createLinearGradient(590, 0, 710, 0); gg.addColorStop(0, "rgba(60,40,20,0)"); gg.addColorStop(0.5, "rgba(60,40,20,0.45)"); gg.addColorStop(1, "rgba(60,40,20,0)"); g.fillStyle = gg; g.fillRect(590, 40, 120, 800);
  const ink = "#2a2440", hand = (px: number) => `italic 400 ${px}px 'URW Chancery L', 'Z003', 'Brush Script MT', Georgia, cursive`;
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.font = hand(92); g.fillText("Journal", 348, 250);
  g.font = hand(56); g.fillText("of a Midshipman", 348, 340); g.fillText("U.S. Navy", 348, 420);
  g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(200, 470); g.lineTo(496, 470); g.stroke();
  g.font = hand(60); g.fillText("1810", 348, 560);
  g.textAlign = "left"; g.font = hand(64); g.fillText("March 24th, 1810", 700, 150);
  const scrib = (x: number, y: number, w: number) => { g.strokeStyle = "rgba(42,36,64,0.75)"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < w; k += 16) g.lineTo(x + k, y - 9 - 11 * Math.abs(Math.sin(k * 0.21 + y))); g.stroke(); };
  scrib(700, 240, 500); scrib(700, 320, 460); g.font = hand(70); g.fillStyle = ink; g.fillText("...uncle Sam,", 700, 430); g.fillText("as they call him...", 700, 510);
  g.strokeStyle = "#b8472e"; g.lineWidth = 10; g.beginPath(); g.moveTo(760, 452); g.lineTo(1100, 452); g.stroke();
  scrib(700, 600, 480); scrib(700, 680, 520); scrib(700, 760, 300);
});
