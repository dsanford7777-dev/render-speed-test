// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
/** character look test (Nov 16): face = feature size, ink = outline weight, limb = arm/leg weight, limbInk = how dark limbs are,
 *  round = rounder head, skin = one head colour for everyone (null = each outfit's own) */
export const LOOK: { face: number; ink: number; limb: number; limbInk: number; round: boolean; skin: string | null } =
  /*LOOK*/{ face: 1.35, ink: 1.3, limb: 1.25, limbInk: 0.85, round: true, skin: null }/*LOOK*/;
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  /** where the hanging right hand grips the rifle at the order, 0 = butt .. 1 = muzzle (default 0.1) */ grip?: number;
  sash?: string; sword?: boolean; /** hat "m1" (the WWII steel helmet): a medic's white disc with a red cross on it */ medic?: boolean; /** a spear held at the order instead of the rifle (medieval foot) */ spear?: boolean | "big"; /** a cross on the tunic (colour), e.g. Bologna's red cross on white */ cross?: string; moustache?: string; /** visor cap: the coloured band round it */ band?: string; /** a kerchief tied over the nose and mouth (colour) */ bandana?: string; /** a full beard (colour): cheeks and chin, the mouth drawn over it */ beard?: string; /** beard: no dark patch behind the mouth (the patch reads as an open mouth on a closed-mouth face) */ beardNoPatch?: boolean; /** beard: trimmed close, no long point under the chin */ beardShort?: boolean; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** costume detail (front view): shirt front + lapels, tie, plaid lines, braces */
  shirt?: string; tie?: string; plaid?: string; braces?: string; /** capotain hat's buckle colour */ buckle?: string;
  /** no sweat drop beside a "nervous" face (it reads as a blue bead stuck on a helmet) */ noDrop?: boolean;
  /** arm colour (default: the jacket darkened toward the ink) */ sleeve?: string;
  /** brows sit under the hat's edge even for a soft cap (default: only for brimmed hats) */ browLow?: boolean;
  /** hat "m1" or "visor": an officer's (captain's) two white bars on the front of the helmet or cap */ bars?: boolean;
  /** with bars on a "visor" cap: draw the bars in the side view too (Lake Mead fix 8) */ sideBars?: boolean;
  /** hat "wisps": a few soft grey tufts inside the head outline at the ears, no dark band (flyer round 3) */ softWisps?: boolean;
  /** round wire spectacles */ glasses?: boolean;
  /** draw them on the side view too (opt-in: a lens round the eye and the arm back to the ear) */ sideGlasses?: boolean;
  /** hat "hair": no parting stroke on the crown (at phone size it read as a stray black slash on the scalp) */ noParting?: boolean;
  /** the hat sits level, not tipped with the head (a tipped wide brim reads lopsided: one side flat, the other angled up to a point) */ hatLevel?: boolean;
  /** a cowboy hat's brim drawn flat (no curl at the ends) and kept level even when the body leans or the head tilts (Crater review 4: a
   *  curled straw brim read as tilted in profile and in a walk) */ levelBrim?: boolean;
  /** brows never drawn on a fedora's or cowboy hat's brim: raised brows (a grin) are pushed down under the brim's lower edge,
   *  or left out where there is no room (Sinks review 4: black bars drawn across a straw brim read as marks on the hat) */ browUnderBrim?: boolean;
  /** hat "hair": its lower edge this far down from the crown (fraction of the head's height; default 0.42), a smooth hairline
   *  that comes down only at the temples (front) or behind the ear (profile), with no scalloped dips. With the default the
   *  brows land on the hair and the fringe cuts the tops of the eyes, so the hair reads as a cap with brows painted on it
   *  (Sinks review 6). Pair it with `browY`. */ hairTop?: number;
  /** hat "hardhat"/"minerhat": the hat pushed back on the head, this far up (fraction of the head's height), so the forehead and brows
   *  show under the brim (a hard hat sits so low that no brow fits under it: raised sad brows were dropped, oldman round 5) */ hatUp?: number;
  /** how far above the eyes the brows sit (face units; default 20, 17 under a brim) */ browY?: number;
  /** brows drawn in this colour, an even width (default: ink, or a mid tone on dark hair). For fair hair, a shade of the hair:
   *  ink brows on a blond head read heavy and cross (Sinks review 7) */ browCol?: string;
  /** brows never slant down to the nose (a V): an expression whose inner ends sit lower than the outer is drawn level, a
   *  touch raised (friendly). Worried brows (inner ends up) are kept */ browLevel?: boolean;
  /** profile: the nose is a small bump standing out past the face's outline, not a ">" drawn inside it (a ">" in front of
   *  the one eye read as a second, squinting eye: a wink, Sinks review 6) */ noseOut?: boolean;
  /** front view: a sergeant's three chevrons (this colour) on both upper sleeves, drawn at the shoulders over the torso's
   *  edge (Clark review 1: "discharged as a sergeant" showed no rank on the figure) */ chevrons?: string;
  /** front view: a colonel's silver eagles (this colour): a small spread-winged bird on a shoulder board over each shoulder (norad round 2) */ eagles?: string;
  // ---- sports looks (AIRunsEverything football episodes, Dec 10 2026; src/videos/shared/looks.ts builds these). New hats:
  // "sunvisor" (a coach's visor over the hair: colour = cap), "balding" (hair at the sides only: colour = hair), "helmet"
  // (a football helmet: shell = cap, centre stripe = band, face mask = mask). All letters are plain type: never a team's
  // own letterform or logo. Text is drawn on the front view only (a walking profile is mirrored, and so would the text be).
  /** hat "cap": plain block letters on the cap's front, in `markCol` */ capMark?: string;
  /** the colour of capMark and chest (default white) */ markCol?: string;
  /** block letters on the left chest (a coach's polo); with `chestBig` a number across the chest and the back (a jersey) */ chest?: string;
  chestBig?: boolean;
  /** a polo collar and a short placket in this colour; no row of buttons */ collar?: string;
  /** hat "fire": a number or letters on the front shield (front view only), in `markCol` */ shieldMark?: string;
  /** a wooden peg in place of the right lower leg (front view, standing: Peter Stuyvesant) */ pegLeg?: boolean;
  /** a wide white falling collar (band) over the shoulders, 1600s (colour) */ fallingCollar?: string;
  /** a coach's headset (the band's colour): a band over the head, ear cups, a boom microphone */ headset?: string;
  /** hat "helmet": the face mask's colour (default grey) */ mask?: string;
  /** a small beard on the chin only (colour), under the mouth */ goatee?: string;
  /** a whistle on a cord round the neck (the cord's colour) */ whistle?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** plain heavy type centred on (x, y), turned with the pen's rotation; shrinks to fit maxW; `rim` = an outline in rimCol */
  text(s: string, x: number, y: number, px: number, col: string, maxW = 0, rim = 0, rimCol = INK) {
    const g = this.g, [X, Y] = this.P(x, y), a = this.rot ? this.rot[0] : 0, F = (z: number) => `900 ${z}px 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif`;
    g.save(); g.translate(X, Y); if (a) g.rotate(a);
    let z = px; g.font = F(z); while (maxW && g.measureText(s).width > maxW && z > 6) { z -= 1; g.font = F(z); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    // a dark rim round dark letters is a blob: dark letters go on plain
    const n = /^#[0-9a-f]{6}$/i.test(col) ? parseInt(col.slice(1), 16) : 0xffffff, dark = 0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) < 90;
    if (rim && !(dark && rimCol === INK)) { g.lineWidth = rim * 2; g.strokeStyle = rimCol; g.strokeText(s, 0, z * 0.04); }
    g.fillStyle = col; g.fillText(s, 0, z * 0.04); g.restore();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

/** brows are drawn over the fringe, so on dark hair ink brows vanish: there they are drawn in a
 *  tone halfway between the hair and the skin instead of ink. Returns the rim colour, or null when the hair is light enough. */
const browRim = (o: { hat?: string; hair?: string; cap?: string; browCol?: string }, skin: string): string | null => {
  if (o.browCol) return o.browCol;
  const c = o.hat === "hair" ? o.hair : o.hat === "cap" ? o.cap : undefined;
  if (!c || !/^#[0-9a-f]{6}$/i.test(c)) return null;
  const n = parseInt(c.slice(1), 16), l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l < 0.36 ? mix(c, skin, 0.6) : null;
};
const brow = (p: Pen, a: P2, b: P2, u: number, rim: string | null, even = false) => {
  if (even) taper(p, a, b, 4 * u, 3.4 * u, rim ?? INK);
  else if (rim) taper(p, a, b, 5.6 * u, 3 * u, rim);
  else taper(p, a, b, 5 * u, 2.5 * u);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: (LOOK.round ? 2.0 : 1.75) + 0.3 * (rnd(seed, 2) - 0.5), nBot: (LOOK.round ? 2.15 : 2.3) + 0.3 * (rnd(seed, 3) - 0.5),
  egg: (LOOK.round ? -0.05 : -0.12) + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "set" | "pray" | "resolve" | "firm" | "angry" | "beam" | "sly" | "weary" | "talk" | "sad" | "tender" | "weep";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral" | "teary";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  // frail and gentle (Plymouth, Dec 20 2026: very old Elder Faunce): open eyes, brows lifted at the middle, a small soft smile
  tender: { eye: ["dot", "dot"], brow: [-3, 2], mouth: "smile" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  // determined: open eyes, brows drawn down toward the nose, a level mouth (effort, not anger and not boredom)
  set: { eye: ["dot", "dot"], brow: [5, -3], mouth: "dash" },
  // praying: eyes shut, brows raised a little at the middle, a level mouth (no grin)
  pray: { eye: ["dash", "dash"], brow: [-3, 2], mouth: "dash" },
  // calm and resolved: eyes wide open, brows level (no V: `set` read cross on calm people), a level mouth (Colvin, Dec 8)
  resolve: { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" },
  // serious and alert, not bored: eyes wide open, brows level, the mouth turned down (Crater review 2: every flat dash mouth,
  // `set` and `resolve` included, read as bored on a banker, an investigator and a worker)
  firm: { eye: ["dot", "dot"], brow: [0, 0], mouth: "frown" },
  // angry (a scuffle, nobody hurt): open eyes, brows hard down toward the nose, teeth clenched (fdny recheck 1: `set` read blank)
  angry: { eye: ["dot", "dot"], brow: [8, -4], mouth: "teeth" },
  // a broad open-eyed laugh (fdny review 1: the closed-eye `grin` read as eyes shut on every laughing face)
  beam: { eye: ["dot", "dot"], brow: [-3, -3], mouth: "grin" },
  // sly and pleased with himself, eyes open (Boss Tweed): brows a little down at the middle, a sideways smirk
  sly: { eye: ["dot", "dot"], brow: [2, -2], mouth: "smirk" },
  // tired or unwell, not hurt (Clark fix 5): heavy lids, brows raised a little at the middle, the mouth turned down. Use it in
  // place of `nervous`, whose wavy mouth read as a moustache on a clean-shaven man
  weary: { eye: ["lid", "lid"], brow: [-3, 2], mouth: "frown" },
  // speaking (blimp contact review 1: a dash mouth on the man the line says "radioed" read as silent): eyes open, brows level,
  // the mouth a small open "o"
  talk: { eye: ["dot", "dot"], brow: [0, 0], mouth: "o" },
  // grief (oldman round 5): eyes wide open, the brows' inner ends raised and the outer ends down, the mouth turned down. `weary`'s
  // half-shut lids read as bored (and slid to the side as an eye-roll); this one reads as sad
  sad: { eye: ["dot", "dot"], brow: [-4, 0.5], mouth: "frown" },
  // weeping (Plymouth, Dec 20 2026): the `sad` face with a blue tear running from each eye
  weep: { eye: ["teary", "teary"], brow: [-5, 1], mouth: "frown" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "teary": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); p.ell(x + side * 1.5 * u, ey + 11 * u, 3.4 * u, 5.2 * u, "#8fd0f4", 1.2 * u); p.ell(x + side * 2.2 * u, ey + 19 * u, 2.8 * u, 4.2 * u, "#8fd0f4", 1.2 * u); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open mouth with a white teeth band (+ tongue). LOOK.face > 1 (new look): a crescent whose corners turn up; else the old flat-topped "D" */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  if (LOOK.face > 1) {
    const c = 0.42 * ry, top = curve([mx - rx, y - c], [mx, y + 0.12 * ry], [mx + rx, y - c], 14), bot = curve([mx + rx, y - c], [mx, y + ry], [mx - rx, y - c], 14);
    const shape: P2[] = [...top, ...bot.slice(1, -1)];
    p.poly(shape, MOUTH, 0);
    p.clip(shape, () => {
      p.poly([...top, ...top.slice().reverse().map(([x, yy]) => [x, yy + 3.4 * u] as P2)], WHITE, 0);
      if (tongue) p.ell(mx + 2 * u, y + 0.78 * ry, 0.42 * rx, 0.3 * ry, TONGUE, 0);
    });
    p.poly(shape, null, 3 * u);
    return;
  }
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, drop = true, glasses = false, rim: string | null = null, browMin?: number, browY?: number, level = false) => {
  const u = (W / 100) * LOOK.face, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = level && F.brow[0] > F.brow[1] ? [Math.min(...F.brow) - 0.5, Math.min(...F.brow) - 0.5] : F.brow, by0 = ey - (browY ?? (brim ? 17 : 20)) * u;
    // under a brim (browUnderBrim): the brow's top edge kept below the brim's lower edge; no room above the eyes = no brows
    const lift = browMin === undefined ? 0 : Math.max(0, browMin + 3 * u - (by0 + Math.min(dI, dO) * u)), by = by0 + lift;
    if (browMin !== undefined && by + Math.max(dI, dO) * u + 3 * u > ey - 7 * u) continue;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else brow(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], u, rim, level);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" && drop) p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
  if (glasses) { for (const side of [-1, 1]) p.ell(fx + side * ex, ey, 11.5 * u, 10.5 * u, null, 2.2 * u); p.stroke([[fx - ex + 11.5 * u, ey - 2 * u], [fx + ex - 11.5 * u, ey - 2 * u]], 2.2 * u); }
};

/** a kerchief over the lower face: the part of the head outline below the eyes, plus a point hanging under the chin */
const bandana = (p: Pen, hp: P2[], cx: number, cy: number, W: number, col: string, facing: number) => {
  const u = (W / 100) * LOOK.face, yb = cy + 10.5 * u, low = hp.filter((q) => q[1] > yb);
  if (low.length < 3) return;
  const ymax = Math.max(...low.map((q) => q[1])), xs = low.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), mx = cx + 7 * u * facing, dk = mul(col, [0.72, 0.7, 0.72]);
  p.poly([[mx - 24 * u, ymax - 9 * u], [mx + 24 * u, ymax - 9 * u], [mx + 3 * u * (facing || 1), ymax + 17 * u]], dk, 3 * u);
  const i0 = hp.findIndex((q, i) => q[1] > yb && hp[(i + hp.length - 1) % hp.length][1] <= yb), arc: P2[] = [];
  for (let k = 0; k < hp.length; k++) { const q = hp[(Math.max(0, i0) + k) % hp.length]; if (q[1] <= yb) break; arc.push(q); }
  p.poly(arc.length >= 3 ? arc : low, col, 3.2 * u);
  p.stroke([[x0 + 1.5 * u, yb], [x1 - 1.5 * u, yb]], 3.2 * u);
  p.stroke([[mx - 13 * u, yb + 9 * u], [mx - 3 * u, yb + 15 * u]], 2 * u, dk); p.stroke([[mx + 15 * u, yb + 8 * u], [mx + 6 * u, yb + 16 * u]], 2 * u, dk);
};

/** a full beard: the head outline below the cheekbones plus a point under the chin; then the mouth and moustache again on top */
const beard = (p: Pen, hp: P2[], cx: number, cy: number, W: number, col: string, facing: number, expr: Expr, mx: number, my: number, side: boolean, moustache?: string, noPatch = false, short = false) => {
  const u = (W / 100) * LOOK.face, yb = cy + 9 * u, low = hp.filter((q) => q[1] > yb);
  if (low.length < 3) return;
  const ymax = Math.max(...low.map((q) => q[1])), dk = mul(col, [0.8, 0.8, 0.82]);
  const i0 = hp.findIndex((q, i) => q[1] > yb && hp[(i + hp.length - 1) % hp.length][1] <= yb), arc: P2[] = [];
  for (let k = 0; k < hp.length; k++) { const q = hp[(Math.max(0, i0) + k) % hp.length]; if (q[1] <= yb) break; arc.push(q); }
  const pts = arc.length >= 3 ? arc : low, tipx = side ? mx - 6 * u : cx + 6 * u * facing;
  // the chin point: the lowest stretch of the outline pulled down
  const out = pts.map((q): P2 => { const k = Math.max(0, 1 - Math.abs(q[0] - tipx) / (26 * u)); return [q[0], q[1] + k * k * (short ? 4 : 18) * u]; });
  p.poly(out, col, 3.2 * u);
  if (!short) for (let k = 0; k < 7; k++) { const x = tipx + (k - 3) * 6 * u; p.stroke([[x, ymax - 4 * u], [x + 1.5 * u, ymax + 7 * u * (1 - Math.abs(k - 3) / 4)]], 1.6 * u, dk); }
  // a clear patch for the mouth, then the mouth and the moustache
  if (!noPatch) p.ell(mx, my + 1 * u, 9 * u * (side ? 0.62 : 1), 5.5 * u, mul(col, [0.62, 0.58, 0.6]), 0);
  mouth(p, FACE[expr].mouth, mx, my, u, side ? 0.62 : 1);
  if (moustache) for (const s2 of side ? [-1] : [-1, 1]) taper(p, [mx + s2 * 1.5 * u, my - 7.5 * u], [mx + s2 * 15 * u, my - 4 * u], 4.5 * u, 1.6 * u, moustache);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, drop = true, rim: string | null = null, browY?: number, nose?: P2, level = false) => {
  const u0 = W / 100, k = LOOK.face, u = u0 * k, F = FACE[expr], ex = hx + (27 - 5 * (k - 1)) * u0, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (browY ?? (brim ? 17 : 20)) * u, [dI, dO] = level && F.brow[0] > F.brow[1] ? [Math.min(...F.brow) - 0.5, Math.min(...F.brow) - 0.5] : F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else brow(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - (level ? 0 : u) + dO * u], u, rim, level);
  if (nose) { p.ell(nose[0], nose[1], 6.5 * u0, 5.5 * u0, skin, 0); p.arc(nose[0], nose[1], 6.5 * u0, 5.5 * u0, -95, 95, 3 * u); }
  else p.stroke([[hx + 44 * u0, hy + 4 * u0], [hx + 47.5 * u0, hy + 9 * u0], [hx + 43 * u0, hy + 10 * u0]], 3 * u);
  mouth(p, F.mouth, hx + (33 - 4 * (k - 1)) * u0, hy + (21 + 8 * (k - 1)) * u0, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u0, hy + (13.5 + 5 * (k - 1)) * u0], [hx + (25 - 6 * (k - 1)) * u0, hy + ((stout ? 11.5 : 16) + 5 * (k - 1)) * u0], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" && drop) p.ell(hx - 30 * u0, hy - 24 * u0, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** a spear from the butt a to the head b: ash shaft, an iron leaf blade at b */
const spearAt = (p: Pen, a: P2, b: P2, u: number, k = 1) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, nx = -uy, ny = ux, L = 34 * u * k, Wd = 7 * u * k;
  p.band([a, b], "#8a5e36", 4.6 * u * k, 1.4 * u, "round");
  const tip: P2 = [b[0] + ux * L, b[1] + uy * L], mid: P2 = [b[0] + ux * L * 0.35, b[1] + uy * L * 0.35];
  p.poly([b, [mid[0] + nx * Wd, mid[1] + ny * Wd], tip, [mid[0] - nx * Wd, mid[1] - ny * Wd]], "#c9ced6", 1.8 * u);
};
// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat === "furhood") {
    // a parka hood: a ring of fur ruff all round the face (drawn behind the head, so only the rim shows), spiky at its edge
    const R0 = { ...H, a: H.a * 1.36, b: H.b * 1.27, asym: 0, egg: 0.02, noise: 0.12, seed: H.seed + 5 }, cyR = hc - 0.04 * H.b, cxR = cx - (side ? 10 : 0) * (H.a / 50);
    const fur = blobPts(cxR, cyR, R0, 96).map(([x, y], i) => { const k = i % 2 ? 1.0 : 1.075; return [cxR + (x - cxR) * k, cyR + (y - cyR) * k] as P2; });
    const ruff = o.band ?? "#d9cbb0";
    p.shadedFill(fur, ruff, mul(ruff, SH_CLOTH), light, H.a * 1.36);
    p.inkRing(fur, ow * 0.8, thick);
    return;
  }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

/** the lowest point of a fedora's or cowboy hat's brim (its ink line included) on the front view, plus room for the hat's tip
 *  with the head when it is not level; undefined for other hats */
const brimBottom = (o: Outfit, H: Blob, hc: number): number | undefined => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, yb = hc - H.b + 0.2 * HH, ow = 0.85 * 5 * u, tip = o.hatLevel ? 0 : 3 * u;
  if (o.hat === "fedora") return yb + 1 * u + 0.06 * HH + ow / 2 + tip;
  if (o.hat === "broad") return yb + 1 * u + 0.07 * HH + ow / 2 + tip;
  if (o.hat === "roundhat") return yb + 1 * u + 0.055 * HH + ow / 2 + tip;
  if (o.hat === "capotain") return yb + 1 * u + 0.06 * HH + ow / 2 + tip;
  if (o.hat === "cowboy") return yb + 0.08 * HH + ow / 2 + tip;
  // a cap's visor: the half-ellipse under the cap's cut line (Crater review 1: brows were drawn on the visor)
  if (o.hat === "cap") return hc - H.b + 0.3 * HH + 1.5 * u + 0.06 * HH + ow / 2 + tip;
  if (o.hat === "fire") return hc - H.b + 0.3 * HH + 1.5 * u + 0.07 * HH + ow / 2 + tip;
  if (o.hat === "elf") return hc - H.b + 0.3 * HH + 0.09 * HH + ow / 2 + tip;
  // a work hard hat's brim (the ellipse 1.5u under the dome's cut line, half-height 0.055 HH; Old Man contact review 2: brows
  // were drawn on the hard hat above its brim)
  if (o.hat === "hardhat" || o.hat === "minerhat") return hc - H.b + (0.3 - (o.hatUp ?? 0)) * HH + 1.5 * u + 0.055 * HH + ow / 2 + tip;
  return undefined;
};
const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean, lv = 0) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = o.levelBrim ? -lv : o.hatLevel ? 0 : H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "sunvisor") {
    // a coach's visor: the hair as usual (a smooth hairline), a band across the forehead and a bill (colour = o.cap)
    hatOn(p, { ...o, hat: "hair", hairTop: o.hairTop ?? 0.3 }, hp, H, cx, hc, light, seed, facing, side);
    const yv = crown + 0.325 * HH, col = o.cap ?? "#f4f1ea", deg = (a * 180) / Math.PI;
    p.clip(hp.map(([x, y]) => [cx + (x - cx) * 1.035, hc + (y - hc) * 1.035] as P2), () => p.band(R([[cx - W, yv], [cx + W, yv]]), col, 0.105 * HH, 1.5 * u));
    if (side) p.poly(R([[cx + 40 * u, yv - 3 * u], [cx + 78 * u, yv + 5 * u], [cx + 40 * u, yv + 7 * u]]), shade(col, 0.86), ow);
    else { const [px, py] = R([[cx + 3 * u * facing, yv + 0.05 * HH]])[0]; p.ell(px, py, 35 * u, 0.065 * HH, shade(col, 0.86), ow, 0, 180, deg); }
    return;
  }
  if (o.hat === "balding") {
    // a bald crown, hair left at the sides (front) or round the back (profile); drawn inside the head's own outline
    const col = o.hair ?? "#8a8480", inner = hp.map(([x, y]) => [cx + (x - cx) * 0.965, hc + (y - hc) * 0.965] as P2);
    p.clip(inner, () => {
      if (side) p.ell(cx - 0.74 * H.a, hc + 0.06 * H.b, 0.52 * H.a, 0.44 * H.b, col, 1.6 * u);
      else for (const s of [-1, 1]) p.ell(cx + s * 1.02 * H.a, hc - 0.1 * H.b, 0.3 * H.a, 0.4 * H.b, col, 1.6 * u);
    });
    return;
  }
  if (o.hat === "wisps") {
    // very old man (Plymouth, Dec 20 2026): a bald crown, thin ragged wisps of hair hugging the head at the sides (front) or the back
    // (profile): a narrow band along the head's edge plus short tapering strands that stick out a little past it, no flat blobs
    const col = o.hair ?? "#8e8a86", dk = shade(col, 0.82), ang = (d: number, r: number, sg: number): P2 => [cx + sg * Math.cos(rad(d)) * r * H.a, hc + Math.sin(rad(d)) * r * H.b];
    const sides = side ? [-1] : [-1, 1];
    if (o.softWisps) { // flyer round 3 g02: the band + strands read as a dark ring with scratches (a hood); instead a few soft mid-grey tufts INSIDE the head outline at the ears, no dark stroke
      const hsc = hp.map(([x, y]) => [cx + (x - cx) * 0.975, hc + (y - hc) * 0.975] as P2);
      for (const sg of sides) {
        const d0 = side ? 150 : 152, d1 = side ? 232 : 212, n = 4, pts: P2[] = [];
        for (let i = 0; i <= 8; i++) pts.push(ang(d0 + ((d1 - d0) * i) / 8, 1.08, sg)); // outer edge, clipped away by the head outline
        for (let i = n; i >= 0; i--) { const d = d0 + ((d1 - d0) * i) / n; pts.push(ang(d, i % 2 ? 0.74 : 0.86, sg)); pts.push(ang(d + (i ? -1 : 1) * ((d1 - d0) / n) * 0.5, i % 2 ? 0.86 : 0.7, sg)); } // jagged inner edge: tufts
        p.clip(hsc, () => { p.poly(pts, col, 0); });
      }
      return;
    }
    for (const sg of sides) {
      const a0 = side ? 125 : 135, a1 = side ? 250 : 232; // degrees round the left edge (y down): below the ear to above the temple
      const band = (r: number) => { const q: P2[] = []; for (let i = 0; i <= 14; i++) q.push(ang(a0 + ((a1 - a0) * i) / 14, r, sg)); return q; };
      p.clip(hp.map(([x, y]) => [cx + (x - cx) * 0.99, hc + (y - hc) * 0.99] as P2), () => { p.stroke(band(0.95), 0.042 * W, col); p.stroke(band(0.88), 0.022 * W, dk); });
      const n = 5;
      for (let k = 0; k < n; k++) { // tapering strands lifting off the head's edge, each leaning down and out
        const t = k / (n - 1), d = a0 + 8 + (a1 - a0 - 16) * t, hs = rnd(seed + sg * 7, 40 + k), len = 0.07 + 0.07 * hs, lean = 20 + 12 * rnd(seed + sg * 7, 60 + k);
        p.poly([ang(d - 3, 0.95, sg), ang(d + lean * 0.4, 1 + len * 0.5, sg), ang(d + lean, 1 + len, sg), ang(d + lean * 0.5, 1 + len * 0.35, sg), ang(d + 3, 0.95, sg)], col, 0);
      }
    }
    return;
  }
  if (o.hat === "helmet") {
    // a football helmet: a shell round the whole head with an opening for the face; the mask's bars go on after the face
    // (helmetMask). Front: a stripe over the top. Profile: a plain roundel on the side where a team's mark would be.
    const col = o.cap ?? "#c8ccd2", g = p.g;
    const shell = hp.map(([x, y]) => [cx + (x - cx) * 1.1, hc + (y - hc) * 1.07 - 0.02 * HH] as P2);
    const win: P2[] = side ? [[cx + 0.3 * H.a, hc - 0.34 * H.b], [cx + 1.4 * H.a, hc - 0.34 * H.b], [cx + 1.4 * H.a, hc + 1.3 * H.b], [cx + 0.12 * H.a, hc + 1.3 * H.b], [cx + 0.3 * H.a, hc + 0.3 * H.b]]
      : rrect(cx - 0.68 * H.a, hc - 0.34 * H.b, cx + 0.68 * H.a, hc + 0.8 * H.b, 0.22 * H.a);
    g.save(); p.path(shell, true); g.clip();
    g.beginPath(); for (const ring of [shell, win]) { ring.forEach(([x0, y0], i) => { const [x, y] = p.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
    const [gx, gy] = p.P(cx + Math.cos(light) * 0.4 * H.a, hc + Math.sin(light) * 0.4 * H.a), gr = g.createRadialGradient(gx, gy, 0, gx, gy, 1.5 * H.a);
    gr.addColorStop(0, col); gr.addColorStop(0.7, col); gr.addColorStop(1, mul(col, SH_FELT)); g.fillStyle = gr; g.fill("evenodd");
    if (o.band) { if (side) p.arc(cx, hc - 0.02 * HH, 1.02 * H.a, 1.0 * H.b, 195, 300, 0.07 * W, o.band); else p.band([[cx, crown - 0.2 * HH], [cx, hc - 0.34 * H.b]], o.band, 0.13 * W, 0); }
    p.poly(win, null, ow * 0.75);
    g.restore();
    p.poly(shell, null, ow);
    if (side) p.ell(cx - 0.28 * H.a, hc + 0.0 * H.b, 0.24 * H.a, 0.24 * H.a, o.markCol ?? "#ffffff", 1.6 * u);
    return;
  }
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const top = o.hat === "hair" && o.hairTop !== undefined;
    const cut = crown + (o.hat === "cap" ? 0.3 : o.hairTop ?? 0.42) * HH;
    // (hairTop, front view: the hairline curves down at the temples only, outside the brows)
    const temple = (x: number) => (top && !side ? 0.2 * H.b * Math.min(1, Math.max(0, (Math.abs(x - cx) - 0.7 * H.a) / (0.25 * H.a))) : 0);
    const keep = (x: number, y: number) => y < cut + temple(x) || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (top) { // a smooth hairline: across the forehead above the brows; in profile up from behind the ear, then forward
      const [x0] = arc[arc.length - 1], [x1] = arc[0];
      if (side) arc.push([cx + 0.08 * H.a, cut + 0.05 * HH]);
      else for (let i = 1; i < 8; i++) { const x = x0 + ((x1 - x0) * i) / 8; arc.push([x, cut + temple(x)]); }
    } else if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair" && !o.noParting) {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 40 * u], [cx + s * 3 * u, cut - 25 * u]], 1.2 * u); // the parting: kept well above the brows
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
        if (o.capMark) { const keep = p.rot; const [mx, my] = R([[cx + 2 * u * facing, crown + 0.165 * HH]])[0];
          p.text(o.capMark, mx, my, (o.capMark.length > 2 ? 0.17 : 0.23) * HH, o.markCol ?? "#ffffff", 0.7 * W, 1.6 * u); p.rot = keep; }
      }
    }
  } else if (o.hat === "tophat") {
    // the crown is as wide as the head where the brim sits, and centred on the head's bulge, so no scalp shows beside it
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.16 * HH, ht = 0.72 * HH, wb = 0.385 * W, wt = 0.405 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - ht], [hx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wt - 4 * u, yb - 0.13 * HH], [hx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[hx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.55 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "tricorn") {
    // the 1700s cocked hat (colour = o.cap, trim = o.band): a low crown, the brim turned up into three points, the front one low
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.18 * HH, col = o.cap ?? "#24202a";
    const top = R([...sag(yb, 0.4 * W).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - 0.34 * W, yb - 0.36 * HH], [hx, yb - 0.46 * HH], [hx + 0.34 * W, yb - 0.36 * HH]]);
    p.shadedFill(top, col, mul(col, SH_FELT), light, 0.4 * W, 0.4);
    p.poly(top, null, ow);
    const brim = R([[hx - 0.8 * W, yb - 0.36 * HH], [hx - 0.56 * W, yb - 0.02 * HH], [hx, yb + 0.12 * HH], [hx + 0.56 * W, yb - 0.02 * HH], [hx + 0.8 * W, yb - 0.36 * HH], [hx + 0.44 * W, yb - 0.14 * HH], [hx, yb - 0.05 * HH], [hx - 0.44 * W, yb - 0.14 * HH]]);
    p.shadedFill(brim, shade(col, 0.92), mul(shade(col, 0.92), SH_FELT), light, 0.8 * W, 0.4);
    p.poly(brim, null, ow);
    p.stroke(R([[hx - 0.56 * W, yb - 0.02 * HH], [hx, yb + 0.12 * HH], [hx + 0.56 * W, yb - 0.02 * HH]]), 3 * u, o.band ?? "#c9a23a");
  } else if (o.hat === "fedora") {
    // soft felt hat: low pinched crown, dark band, wide brim (colour = o.cap); as wide as the head at the brim, centred on its bulge
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, ht = 0.42 * HH, wb = 0.415 * W, wt = 0.33 * W, col = o.cap ?? "#4a4652";
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - ht], [hx, yb - ht + 0.07 * HH], [hx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wb - 4 * u, yb - 0.09 * HH], [hx + wb + 4 * u, yb - 0.09 * HH]]), "#2e2a36", 0.12 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[hx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.64 * W, 0.06 * HH, shade(col, 0.82), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "broad") {
    // a 1600s broad-brimmed felt hat (FDNY, Dec 11 2026: New Amsterdam, 1648): a flat-topped, slightly tapered crown, a dark band,
    // a very wide flat brim (colour = o.cap). Not a top hat (too tall, 1800s) and not a tricorn (1700s)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, ht = 0.5 * HH, wb = 0.4 * W, wt = 0.34 * W, col = o.cap ?? "#24222a";
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - ht], [hx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wb - 4 * u, yb - 0.08 * HH], [hx + wb + 4 * u, yb - 0.08 * HH]]), o.band ?? "#4a3a24", 0.1 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[hx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.86 * W, 0.07 * HH, shade(col, 0.85), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "roundhat") {
    // a plain 1700s colonial round hat (Plymouth, Dec 20 2026): a low domed crown, a plain dark band, a narrow flat brim; no gold trim,
    // no curl (a cocked or curled brim read as a cowboy hat). colour = o.cap, band = o.band
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, ht = 0.4 * HH, wb = 0.4 * W, wt = 0.36 * W, col = o.cap ?? "#2a2622";
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - 0.7 * ht], [hx - 0.24 * W, yb - 0.94 * ht], [hx, yb - ht], [hx + 0.24 * W, yb - 0.94 * ht], [hx + wt, yb - 0.7 * ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wb - 4 * u, yb - 0.08 * HH], [hx + wb + 4 * u, yb - 0.08 * HH]]), o.band ?? shade(col, 0.6), 0.1 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by2] = R([[hx, yb + 1 * u]])[0];
    p.ell(bx, by2, 0.62 * W, 0.055 * HH, shade(col, 0.85), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "capotain") {
    // the 1620s Pilgrim's capotain (Plymouth, Dec 20 2026): a tall crown tapering toward a flat top, a narrow flat brim, a dark band
    // with a square buckle (colour = o.cap, band = o.band, buckle = o.buckle). Not a top hat (straight, 1800s) and not a broad hat
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, ht = 0.66 * HH, wb = 0.36 * W, wt = 0.23 * W, col = o.cap ?? "#24222a", by = yb - 0.1 * HH;
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - ht], [hx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wb - 4 * u, by], [hx + wb + 4 * u, by]]), o.band ?? "#16141a", 0.1 * HH, 0.8 * u));
    p.poly(body, null, ow);
    p.poly(R([[hx - 0.07 * W, by - 0.065 * HH], [hx + 0.07 * W, by - 0.065 * HH], [hx + 0.07 * W, by + 0.065 * HH], [hx - 0.07 * W, by + 0.065 * HH]]), o.buckle ?? "#d8b04a", 1.2 * u);
    const [bx, by2] = R([[hx, yb + 1 * u]])[0];
    p.ell(bx, by2, 0.6 * W, 0.055 * HH, shade(col, 0.85), ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "cowboy") {
    // a Western hat (Dubois, 1889): a tall crown pinched into two lobes, a band, a wide brim curled up at both sides (colour = o.cap)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, ht = 0.5 * HH, wb = 0.415 * W, wt = 0.32 * W, col = o.cap ?? "#b08a5a";
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - ht + 0.04 * HH], [hx - 0.16 * W, yb - ht - 0.02 * HH], [hx, yb - ht + 0.08 * HH], [hx + 0.16 * W, yb - ht - 0.02 * HH], [hx + wt, yb - ht + 0.04 * HH]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wb - 4 * u, yb - 0.09 * HH], [hx + wb + 4 * u, yb - 0.09 * HH]]), o.band ?? "#3a2a1e", 0.11 * HH, 0.8 * u));
    p.poly(body, null, ow);
    // (a gentle curl with rounded ends: a sharp upturned tip reads as a spike)
    const brim = o.levelBrim ? R([[hx - 0.84 * W, yb - 0.015 * HH], [hx - 0.885 * W, yb + 0.025 * HH], [hx - 0.84 * W, yb + 0.065 * HH], [hx, yb + 0.075 * HH], [hx + 0.84 * W, yb + 0.065 * HH], [hx + 0.885 * W, yb + 0.025 * HH], [hx + 0.84 * W, yb - 0.015 * HH], [hx, yb - 0.02 * HH]]) : R([[hx - 0.86 * W, yb - 0.1 * HH], [hx - 0.88 * W, yb - 0.05 * HH], [hx - 0.62 * W, yb + 0.03 * HH], [hx, yb + 0.08 * HH], [hx + 0.62 * W, yb + 0.03 * HH], [hx + 0.88 * W, yb - 0.05 * HH], [hx + 0.86 * W, yb - 0.1 * HH], [hx + 0.66 * W, yb - 0.05 * HH], [hx, yb - 0.02 * HH], [hx - 0.66 * W, yb - 0.05 * HH]]);
    p.shadedFill(brim, shade(col, 0.88), mul(shade(col, 0.88), SH_FELT), light, 0.9 * W, 0.4);
    p.poly(brim, null, ow);
  } else if (o.hat === "visor") {
    // officer's peaked cap (Schirmmuetze): a flat crown wider than the head, a coloured band, a cockade, a black peak (colour = o.cap)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.3 * HH, ht = 0.34 * HH, wb = 0.43 * W, wt = 0.56 * W, col = o.cap ?? "#26304a", bandH = 0.11 * HH;
    const body = R([...sag(yb, wb).map(([x, y]) => [x + hx - cx, y] as P2).reverse(), [hx - wt, yb - ht + 0.05 * HH], [hx - wt + 4 * u, yb - ht], [hx + wt - 4 * u, yb - ht], [hx + wt, yb - ht + 0.05 * HH]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[hx - wt - 4 * u, yb - bandH / 2 + 1 * u], [hx + wt + 4 * u, yb - bandH / 2 + 1 * u]]), o.band ?? "#c0353a", bandH, 0.8 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) { p.poly(R([[hx + 30 * u, yb - 2 * u], [hx + 66 * u, yb + 6 * u], [hx + 30 * u, yb + 5 * u]]), "#16171b", ow);
      // (Lake Mead fix 8, opt-in: a captain's cap seen side-on had no bars, so he read as a different man from the end card's
      // front view) the two bars on the crown's front quarter, above the band
      if (o.bars && o.sideBars) { const cy0 = yb - 0.6 * ht; for (const dx of [0.42, 0.66]) p.band(R([[hx + dx * wt, cy0 - 7 * u], [hx + dx * wt, cy0 + 7 * u]]), "#f4f1ea", 6 * u, 1.6 * u); } }
    else {
      if (o.bars) { // a captain: two silver bars on the cap's front, no cockade (Lake Mead review: a crescent badge read as no rank)
        const cy0 = yb - 0.55 * ht; for (const dx of [-6, 6]) p.band(R([[hx + dx * u, cy0 - 8 * u], [hx + dx * u, cy0 + 8 * u]]), "#f4f1ea", 6.5 * u, 1.6 * u);
      } else {
      const [kx, ky] = R([[hx, yb - bandH / 2 + 1 * u]])[0];
      p.ell(kx, ky, 4.5 * u, 4.5 * u, o.buttons ?? "#e8c45a", 1.6 * u, 0, 360, deg);
      }
      const [px, py] = R([[hx + 3 * u * facing, yb + 1.5 * u]])[0];
      p.ell(px, py, 33 * u, 0.06 * HH, "#16171b", ow, 0, 180, deg);
    }
  } else if (o.hat === "spike") {
    // Prussian spiked helmet (Pickelhaube): black leather dome, brass spike on a cross base, brass front plate, peak
    const yb = crown + 0.3 * HH, wb = 0.53 * W, hd = 0.5 * HH, col = "#1d1b22", brass = "#e8c45a";
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI; dome.push([cx - wb * Math.cos(t), yb - hd * Math.sin(t)]); }
    const body = R(dome);
    p.shadedFill(body, col, "#0c0b10", light, wb, 0.4);
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    p.poly(R([[cx - 7 * u, yb - hd + 2 * u], [cx + 7 * u, yb - hd + 2 * u], [cx + 4 * u, yb - hd - 6 * u], [cx - 4 * u, yb - hd - 6 * u]]), brass, 2 * u);
    p.poly(R([[cx - 3.5 * u, yb - hd - 6 * u], [cx + 3.5 * u, yb - hd - 6 * u], [cx, yb - hd - 30 * u]]), brass, 2 * u);
    if (!side) {
      const [bx, by] = R([[cx, yb - 0.45 * hd]])[0];
      p.ell(bx, by, 12 * u, 11 * u, brass, 2 * u, 0, 360, deg);
      const [px, py] = R([[cx + 3 * u * facing, yb + 2 * u]])[0];
      p.ell(px, py, 36 * u, 0.05 * HH, "#16171b", 2.5 * u, 0, 180, deg);
    } else p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 62 * u, yb + 7 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
  } else if (o.hat === "hardhat" || o.hat === "minerhat" || o.hat === "m1") {
    // a work hard hat (colour = o.cap): a smooth dome with a raised ridge and a brim all round; "minerhat" adds the
    // cap lamp on the front (Lake Peigneur, Nov 21)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + (0.3 - (o.hatUp ?? 0)) * HH, wb = 0.52 * W, hd = 0.48 * HH, col = o.cap ?? "#e8c43a";
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI; dome.push([hx - wb * Math.cos(t), yb - hd * Math.sin(t)]); }
    const body = R(dome);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      const m1 = o.hat === "m1";
      if (!m1) p.stroke(R([[hx - 0.2 * wb, yb - hd + 1 * u], [hx + 0.55 * wb, yb - 0.55 * hd]]), 2.2 * u);
      p.poly(R([[hx + wb - 2 * u, yb - 3 * u], [hx + wb + (m1 ? 10 : 22) * u, yb + 4 * u], [hx + wb - 2 * u, yb + 4 * u]]), shade(col, 0.82), ow);
      if (m1 && o.medic) { const [mx, my] = R([[hx + 0.1 * wb, yb - 0.5 * hd]])[0]; p.ell(mx, my, 13 * u, 13 * u, "#f4f1ea", 2 * u, 0, 360, deg); p.band(R([[hx + 0.1 * wb - 8 * u, yb - 0.5 * hd], [hx + 0.1 * wb + 8 * u, yb - 0.5 * hd]]), "#d02a2a", 5 * u, 0); p.band(R([[hx + 0.1 * wb, yb - 0.5 * hd - 8 * u], [hx + 0.1 * wb, yb - 0.5 * hd + 8 * u]]), "#d02a2a", 5 * u, 0); }
      p.poly(R([[hx - wb + 2 * u, yb - 2 * u], [hx - wb - 8 * u, yb + 3 * u], [hx - wb + 2 * u, yb + 3 * u]]), shade(col, 0.82), ow);
      if (o.hat === "minerhat") { const [lx, ly] = R([[hx + 0.78 * wb, yb - 0.42 * hd]])[0]; p.ell(lx, ly, 6 * u, 7 * u, "#fff3b8", 2 * u, 0, 360, deg); }
    } else {
      const m1 = o.hat === "m1";
      if (!m1) p.stroke(R([[hx, yb - hd], [hx, yb - 0.12 * hd]]), 2.2 * u);
      const [bx, by] = R([[hx, yb + 1.5 * u]])[0];
      p.ell(bx, by, (m1 ? 0.57 : 0.64) * W, (m1 ? 0.045 : 0.055) * HH, shade(col, 0.82), ow, 0, 360, deg);
      if (m1 && o.medic) { const cy0 = yb - 0.52 * hd, cx0 = hx + 3 * u * facing; const [mx, my] = R([[cx0, cy0]])[0]; p.ell(mx, my, 15 * u, 15 * u, "#f4f1ea", 2 * u, 0, 360, deg); p.band(R([[cx0 - 9.5 * u, cy0], [cx0 + 9.5 * u, cy0]]), "#d02a2a", 6 * u, 0); p.band(R([[cx0, cy0 - 9.5 * u], [cx0, cy0 + 9.5 * u]]), "#d02a2a", 6 * u, 0); }
      if (m1 && o.bars) { const cy0 = yb - 0.5 * hd, cx0 = hx + 3 * u * facing; for (const dx of [-6, 6]) p.band(R([[cx0 + dx * u, cy0 - 9 * u], [cx0 + dx * u, cy0 + 9 * u]]), "#f4f1ea", 6.5 * u, 1.6 * u); }
      if (o.hat === "minerhat") { const [lx, ly] = R([[hx + 3 * u * facing, yb - 0.38 * hd]])[0]; p.ell(lx, ly, 9 * u, 8 * u, "#fff3b8", 2.2 * u, 0, 360, deg); p.ell(lx, ly, 4.5 * u, 4 * u, "#ffffff", 0, 0, 360, deg); }
    }
  } else if (o.hat === "fire") {
    // a fireman's helmet (FDNY, Dec 11 2026): the traditional leather dome (colour = cap) with a raised comb, a brim that runs
    // long at the back, and a front shield (colour = band) standing up from the brim over the dome's front
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.3 * HH, wb = 0.5 * W, hd = 0.46 * HH, col = o.cap ?? "#1e1c1e", sh = o.band ?? "#e8e2d2";
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI; dome.push([hx - wb * Math.cos(t), yb - hd * Math.sin(t)]); }
    const deg = (a * 180) / Math.PI;
    if (side) {
      // the long back brim (the figure faces +x in its own frame), the short front brim, the dome, the comb, the shield
      p.poly(R([[hx - wb + 4 * u, yb - 3 * u], [hx - wb - 30 * u, yb + 9 * u], [hx - wb - 26 * u, yb + 13 * u], [hx - wb + 4 * u, yb + 5 * u]]), shade(col, 0.85), ow);
      p.poly(R([[hx + wb - 2 * u, yb - 3 * u], [hx + wb + 12 * u, yb + 3 * u], [hx + wb - 2 * u, yb + 4 * u]]), shade(col, 0.85), ow);
      const body = R(dome); p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4); p.poly(body, null, ow);
      p.stroke(R([[hx - 0.6 * wb, yb - 0.75 * hd], [hx - 0.1 * wb, yb - hd - 2 * u], [hx + 0.45 * wb, yb - 0.8 * hd]]), 3 * u);
      p.poly(R([[hx + 0.62 * wb, yb - 1 * u], [hx + 0.82 * wb, yb - 1 * u], [hx + 0.78 * wb, yb - 1.05 * hd], [hx + 0.6 * wb, yb - 0.95 * hd]]), sh, ow * 0.8);
    } else {
      const [bx, by] = R([[hx, yb + 1.5 * u]])[0];
      p.ell(bx, by, 0.7 * W, 0.07 * HH, shade(col, 0.85), ow, 0, 360, deg);
      const body = R(dome); p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4); p.poly(body, null, ow);
      p.stroke(R([[hx, yb - hd - 1 * u], [hx, yb - 0.82 * hd]]), 2.4 * u);
      // the front shield: a rounded plate from the brim up over the dome's front, a dark rim
      const sw = 0.3 * wb, st = yb - 1.08 * hd, sb = yb - 0.08 * hd;
      const shield: P2[] = [[hx - sw, sb], [hx - sw * 1.08, st + 0.3 * (sb - st)], [hx - sw * 0.7, st + 4 * u], [hx, st], [hx + sw * 0.7, st + 4 * u], [hx + sw * 1.08, st + 0.3 * (sb - st)], [hx + sw, sb]];
      p.poly(R(shield), sh, ow * 0.85);
      if (o.shieldMark) { const [mx, my] = R([[hx, (st + sb) / 2 + 1 * u]])[0]; p.text(o.shieldMark, mx, my, (sb - st) * 0.62, o.markCol ?? "#120c16", sw * 1.7); }
    }
  } else if (o.hat === "kettle") {
    // medieval kettle hat (War of the Bucket, Nov 25): an iron dome with a wide, slightly drooping brim (colour = o.cap)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.3 * HH, wb = 0.5 * W, hd = 0.44 * HH, col = o.cap ?? "#8a8e96";
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI; dome.push([hx - wb * Math.cos(t), yb - hd * Math.sin(t)]); }
    const body = R(dome);
    p.shadedFill(body, col, mul(col, [0.55, 0.56, 0.62]), light, wb, 0.4);
    p.poly(body, null, ow);
    p.stroke(R([[hx - 0.15 * wb, yb - hd + 4 * u], [hx - 0.45 * wb, yb - 0.4 * hd]]), 2.4 * u, "#e8ecf2");
    const deg = (a * 180) / Math.PI, [bx, by] = R([[hx, yb + 2 * u]])[0];
    p.ell(bx, by, side ? 0.66 * W : 0.72 * W, 0.075 * HH, shade(col, 0.78), ow, 0, 360, deg);
  } else if (o.hat === "grenadier") {
    // the tall brass-fronted cap of an 18th-century grenadier or fusilier (the garrison at Trenton, Washington's Crossing
    // episode, Dec 2026): a pointed brass plate (colour = o.cap), a cloth band round its base (o.band), a white tuft on top
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.24 * HH, wb = 0.34 * W, ht = 0.8 * HH, col = o.cap ?? "#c9a23a", bandC = o.band ?? "#27304e";
    const body = R([[hx - wb, yb + 2 * u], [hx - wb * 0.92, yb - 0.45 * ht], [hx, yb - ht], [hx + wb * 0.92, yb - 0.45 * ht], [hx + wb, yb + 2 * u]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => { p.band(R([[hx - wb - 4 * u, yb - 0.05 * HH], [hx + wb + 4 * u, yb - 0.05 * HH]]), bandC, 0.13 * HH, 0.8 * u); });
    p.poly(body, null, ow);
    const [kx, ky] = R([[hx, yb - ht - 5 * u]])[0]; p.ell(kx, ky, 7 * u, 7 * u, "#e8e2d0", 1.6 * u);
  } else if (o.hat === "mitre") {
    // a bishop's mitre (the Pope): tall white peak, gold bands down the middle and round the base (colour = o.cap)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.22 * HH, wb = 0.36 * W, ht = 0.95 * HH, col = o.cap ?? "#f4f0e6", gold = "#e0b440";
    const body = R([[hx - wb, yb + 2 * u], [hx - wb * 1.08, yb - 0.5 * ht], [hx, yb - ht], [hx + wb * 1.08, yb - 0.5 * ht], [hx + wb, yb + 2 * u]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => { p.band(R([[hx, yb - ht], [hx, yb + 4 * u]]), gold, 0.11 * W, 0.8 * u); p.band(R([[hx - wb - 4 * u, yb - 0.06 * HH], [hx + wb + 4 * u, yb - 0.06 * HH]]), gold, 0.1 * HH, 0.8 * u); });
    p.poly(body, null, ow);
    const [kx, ky] = R([[hx, yb - 0.55 * ht]])[0]; p.ell(kx, ky, 6 * u, 6 * u, "#c0353a", 1.6 * u);
  } else if (o.hat === "crown") {
    // a gold crown with five points and red stones (the Emperor)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.26 * HH, wb = 0.4 * W, ht = 0.34 * HH, gold = o.cap ?? "#e8c040", pts: P2[] = [[hx - wb, yb + 2 * u]];
    for (let k = 0; k <= 8; k++) { const x = hx - wb + (2 * wb * k) / 8; pts.push([x, k % 2 ? yb - ht * 0.55 : yb - ht]); }
    pts.push([hx + wb, yb + 2 * u]);
    const body = R(pts);
    p.shadedFill(body, gold, mul(gold, SH_FELT), light, wb, 0.4);
    p.poly(body, null, ow);
    for (const k of [-0.5, 0, 0.5]) { const [sx, sy] = R([[hx + k * wb, yb - 0.18 * ht]])[0]; p.ell(sx, sy, 4.5 * u, 4.5 * u, k ? "#2a6ac0" : "#c0353a", 1.4 * u); }
  } else if (o.hat === "furhood") {
    // the hood's crown over the hair (colour = o.cap), its fur edge across the brow (colour = o.band)
    const cut = crown + 0.3 * HH, keep = (_x: number, y: number) => y < cut;
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y)).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.05] as P2);
    if (arc.length < 3) return;
    const col = o.cap ?? "#6a4a32", ruff = o.band ?? "#d9cbb0";
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    const x0 = arc[arc.length - 1][0], x1 = arc[0][0], tufts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = Math.min(x0, x1) + Math.abs(x1 - x0) * t, y = cut + 2 * u * Math.sin(t * Math.PI) - (i % 2 ? 7 * u : 0); tufts.push([x, y]); }
    p.stroke(R(tufts), 9 * u, ruff); p.stroke(R(tufts), 1.4 * u);
  } else if (o.hat === "beret") {
    // a soft flat cap worn tilted (nobles, scholars): a wide disc lying on the crown (colour = o.cap)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, col = o.cap ?? "#2a2430";
    const pts: P2[] = [];
    for (let i = 0; i <= 18; i++) { const t = (i / 18) * Math.PI * 2; pts.push([hx + 0.06 * W + 0.62 * W * Math.cos(t), yb - 0.12 * HH + 0.16 * HH * Math.sin(t) - (Math.sin(t) < 0 ? 0.12 * HH * -Math.sin(t) : 0)]); }
    const body = R(pts);
    p.shadedFill(body, col, mul(col, SH_FELT), light, 0.6 * W, 0.4);
    p.poly(body, null, ow);
  } else if (o.hat === "elf") {
    // a pointed elf hat (santatown, Dec 2026): a cone in o.cap bent over to one side, a trim band round its base (o.band), a pom at the tip (o.markCol)
    const hx = cx + 0.5 * H.asym * H.a, yb = crown + 0.3 * HH, wb = 0.52 * W, ht = 0.78 * HH, col = o.cap ?? "#2e7a4a";
    const tip: P2 = [hx + 0.62 * wb, yb - ht];
    const body = R([[hx - wb, yb + 1 * u], [hx - 0.86 * wb, yb - 0.34 * ht], [hx - 0.34 * wb, yb - 0.72 * ht], tip, [hx + 0.2 * wb, yb - 0.66 * ht], [hx + 0.66 * wb, yb - 0.3 * ht], [hx + wb, yb + 1 * u]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.poly(body, null, ow);
    p.band(R([[hx - wb, yb - 0.02 * HH], [hx + wb, yb - 0.02 * HH]]), o.band ?? "#f6f2e8", 0.11 * HH, 1.4 * u, "round");
    const [px, py] = R([tip])[0]; p.ell(px, py, 7.5 * u, 7.5 * u, o.markCol ?? "#f6f2e8", 1.6 * u);
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

/** hat "helmet": the face mask, drawn over the face (two bars across the mouth and jaw, a middle bar) */
const helmetMask = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, side: boolean) => {
  if (o.hat !== "helmet") return;
  const u = (2 * H.a) / 100, col = o.mask ?? "#9aa0a8", w = 3.6 * u, rim = 1.3 * u;
  if (side) { const x0 = cx + 0.34 * H.a, x1 = cx + 1.24 * H.a;
    for (const k of [0.4, 0.86]) p.band([[x0, hc + k * H.b], [x1, hc + (k - 0.04) * H.b]], col, w, rim, "round");
    p.band([[x1, hc + 0.16 * H.b], [x1, hc + 0.84 * H.b]], col, w, rim, "round");
  } else { const xw = 0.76 * H.a;
    for (const k of [0.36, 0.78]) p.band([[cx - xw, hc + k * H.b], [cx + xw, hc + k * H.b]], col, w, rim, "round");
    p.band([[cx, hc + 0.36 * H.b], [cx, hc + 0.92 * H.b]], col, w, rim, "round"); }
};
/** a coach's headset over whatever is on the head: the band, two ear cups (front) or one (profile), the boom microphone */
const headsetOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, side: boolean) => {
  if (!o.headset) return;
  const u = (2 * H.a) / 100, col = o.headset, dark = "#26262c";
  if (side) { const ex = cx - 0.12 * H.a, ey = hc + 0.14 * H.b, top = Math.min(...hp.filter(([x]) => Math.abs(x - ex) < 0.12 * H.a).map(([, y]) => y));
    p.band([[ex, top - 5 * u], [ex, ey]], col, 6 * u, 1.5 * u, "round");
    p.poly(rrect(ex - 0.17 * H.a, ey - 0.22 * H.b, ex + 0.17 * H.a, ey + 0.22 * H.b, 0.1 * H.a), dark, 2 * u);
    p.band([[ex + 0.1 * H.a, ey + 0.16 * H.b], [cx + 0.5 * H.a, hc + 0.66 * H.b], [cx + 0.82 * H.a, hc + 0.6 * H.b]], dark, 2.6 * u, 1.1 * u, "round");
    p.dot(cx + 0.84 * H.a, hc + 0.6 * H.b, 4.2 * u, dark);
    return; }
  const top = hp.filter(([, y]) => y < hc - 0.3 * H.b).map(([x, y]) => [cx + (x - cx) * 1.07, hc + (y - hc) * 1.09] as P2).sort((q, r) => q[0] - r[0]);
  const ys = hp.filter(([, y]) => Math.abs(y - (hc + 0.14 * H.b)) < 0.1 * H.b), xl = Math.min(...ys.map(([x]) => x)), xr = Math.max(...ys.map(([x]) => x)), ey = hc + 0.14 * H.b;
  if (top.length > 2) p.band([[xl - 1 * u, ey - 0.2 * H.b], ...top, [xr + 1 * u, ey - 0.2 * H.b]], col, 6 * u, 1.5 * u, "round");
  for (const x of [xl, xr]) p.poly(rrect(x - 0.12 * H.a, ey - 0.24 * H.b, x + 0.12 * H.a, ey + 0.24 * H.b, 0.08 * H.a), dark, 2 * u);
  p.band([[xl, ey + 0.2 * H.b], [xl + 0.16 * H.a, hc + 0.7 * H.b], [cx - 0.36 * H.a, hc + 0.72 * H.b]], dark, 2.6 * u, 1.1 * u, "round");
  p.dot(cx - 0.34 * H.a, hc + 0.72 * H.b, 4.2 * u, dark);
};
/** a small beard on the chin, under the mouth */
const goateeOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, side: boolean, facing: number) => {
  if (!o.goatee || o.beard) return;
  const u = (2 * H.a) / 100, ymax = Math.max(...hp.map(([, y]) => y)), x = side ? cx + 0.52 * H.a : cx + 6 * u * facing;
  p.clip(hp, () => p.ell(x, ymax - 0.1 * H.b, (side ? 0.3 : 0.36) * H.a, 0.24 * H.b, o.goatee!, 1.4 * u));
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "kneel" | "kneel2" | "sling"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** hand targets in canvas units (300 = body centre, 975 = feet): the arm reaches to that point and is drawn in front (holding a tool) */
  hands?: { l?: [number, number]; r?: [number, number] };
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** a rope harness drawn on the figure (colour): a band round the chest, a loop under the thighs, two lines up to a
   *  knot. `sling` mode hangs in it (the knot above the head: SLING_KNOT_UP); any other mode wears it knotted at the chest */
  harness?: string;
  /** seen from behind (the camera is behind someone who faces away from it): no face, no shirt front or buttons, the
   *  back of the hood, hat or hair, and reaching arms drawn behind the body (the hands are on its far side) */
  back?: boolean;
  /** knees bent (0..1, stand mode only; default 0 leaves every figure as it was): the body sinks and the knees bow out, for a
   *  crouch before a hop, tucked legs in the air and the landing (Sinks review 8: a jump drawn with straight standing legs
   *  read as hovering) */
  crouch?: number;
  /** a broken arm (front view, stand): the left forearm folded across the chest in a cloth sling of this colour, knotted at
   *  the right shoulder (Lake Mead review: "one broken arm" needs the arm in a sling) */
  armSling?: string;
  /** with armSling: the sling drawn as a triangular cloth with its folds, and the bare hand (fingers and thumb) out past its end
   *  (Lake Mead fix 10: a plain white rectangle with no hand read as an empty tray). Off by default: other videos unchanged */
  slingHand?: boolean;
  /** a bandaged hand (front view): a white wrap drawn round that hand ("l" or "r"), a visible wound dressing (Clark review 1:
   *  "shot in the hand" needs a hand you can see is bandaged) */
  bandage?: "l" | "r";
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, hands,
    light = DEF_LIGHT, facing = 0, seed = 1, back = false } = opts;
  const crouch = mode === "stand" ? Math.max(0, Math.min(1, opts.crouch ?? 0)) : 0;
  const Bd = BUILD[o.build ?? "adult"], skin = LOOK.skin ?? o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : mode === "kneel" ? sole - 0.52 * HH : mode === "kneel2" ? sole - 0.36 * HH : mode === "sling" ? sole - 0.62 * HH : sole - Bd.legs * HH + bob + crouch * 0.3 * Bd.legs * HH;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u * LOOK.ink;
  const legCol = mix(o.pants, INK, Math.max(0.55, LOOK.limbInk)), armCol = o.sleeve ?? mix(o.jacket, INK, Math.max(0.5, LOOK.limbInk)), footCol = o.boots;
  const legW = 5.8 * u * LOOK.limb, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "kneel") {
    // down on one knee: the left knee on the ground with the boot out behind it, the right foot planted, its knee up
    const hL: P2 = [300 - 15 * u, hipY], kL: P2 = [300 - 27 * u, sole - 7 * u];
    footStroke(p, [kL[0] - 3 * u, sole - 5 * u], [kL[0] - 21 * u, sole - 6 * u], footW, footCol);
    p.stroke([hL, kL], legW, legCol);
    const hR: P2 = [300 + 15 * u, hipY], kR: P2 = [300 + 40 * u, hipY - 0.1 * HH], fR: P2 = [300 + 36 * u, sole - 4 * u];
    p.stroke([hR, kR, fR], legW, legCol);
    footStroke(p, [fR[0] - 3 * u, fR[1]], [fR[0] + 13 * u, fR[1] + 0.5 * u], footW, footCol);
  } else if (mode === "kneel2") {
    // on both knees: two short thighs down to round knees on the ground, the boots out to the sides behind them
    for (const side of [-1, 1]) { const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 21 * u, sole - 8 * u];
      footStroke(p, [k[0] + side * 7 * u, sole - 5 * u], [k[0] + side * 27 * u, sole - 5.5 * u], footW, footCol);
      p.stroke([h, k], legW * 1.15, legCol); p.dot(k[0], k[1], 5.2 * u, legCol); }
  } else if (mode === "sling") {
    // hanging in a rope seat: the knees bent over the loop, the lower legs and boots dangling
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 31 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 25 * u, sole - 12 * u];
      p.stroke([h, k, f], legW, legCol);
      footStroke(p, [f[0], f[1] - 2 * u], [f[0] + side * 9 * u, f[1] + 9 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16 + crouch * 16 * u), (hipY + fy) / 2 - up * 0.08];
      if (o.pegLeg && side === 1) {
        // the thigh in the breeches down to the knee, a wooden peg from there to the ground (tapered, an iron ferrule at its foot)
        const kn = curve([hx, hipY], k, [fx, fy]), kk = kn[Math.floor(kn.length / 2)], ft: P2 = [fx - 2 * u, sole - 1 * u];
        p.stroke(kn.slice(0, Math.floor(kn.length / 2) + 1), legW * 1.25, legCol);
        p.poly([[kk[0] - 4.2 * u, kk[1] - 1 * u], [kk[0] + 4.2 * u, kk[1] - 1 * u], [ft[0] + 2.2 * u, ft[1] - 4 * u], [ft[0] - 2.2 * u, ft[1] - 4 * u]], "#9a6a3a", 1.6 * u);
        p.dot(kk[0], kk[1], 5.4 * u, "#7a5030");
        p.poly([[ft[0] - 2.4 * u, ft[1] - 5 * u], [ft[0] + 2.4 * u, ft[1] - 5 * u], [ft[0] + 2.2 * u, ft[1]], [ft[0] - 2.2 * u, ft[1]]], "#3a3a40", 1.2 * u);
        continue;
      }
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + (o.spear === "big" ? 74 : 47) * u, torsoBot + (o.spear ? 0.5 : 0.12) * HH], R1: P2 = [300 + (o.spear === "big" ? 96 : o.spear ? 60 : 64) * u, crown - (o.spear === "big" ? 0.7 : o.spear ? 0.95 : 0.32) * HH];
  const rifle = (!!o.rifle || !!o.spear) && (mode === "march" || mode === "stand" || mode === "stroll" || mode === "kneel");
  // the harness: the knot (above the head when hanging in it, on the chest otherwise) and the two ends of the chest band
  const HK: P2 = mode === "sling" ? [300, crown - SLING_KNOT * HH] : [tcx, chin + 0.3 * HH], HB = (side: number): P2 => [tcx + side * 0.98 * T.a, chin + 0.34 * HH];
  const hRope = (pts: P2[]) => p.band(pts, opts.harness!, 5.5 * u, 1.5 * u, "round");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "sit" && opts.armSling) { const S = sh(-1); arms.push({ pts: [S, [tcx - 1.12 * T.a - 4 * u, S[1] + 0.5 * HH], [tcx + 0.42 * T.a, S[1] + 0.42 * HH]], front: true }); }
  if (mode === "sit") for (const side of [-1, 1]) {
    if (side < 0 && opts.armSling) continue; // the broken arm stays in its sling when seated too (Lake Mead review 2)
    // a seated figure's hands on what it holds (a control wheel, an instrument; Lake Mead review: seated pilots' hands hung at
    // their sides); without a target the arms rest at the sides as before
    const H = side < 0 ? hands?.l : hands?.r;
    if (H) { const S = sh(side), mx = (S[0] + H[0]) / 2, my = (S[1] + H[1]) / 2, d = Math.hypot(H[0] - S[0], H[1] - S[1]), bend = Math.max(0, 0.55 * HH - d * 0.3);
      arms.push({ pts: [S, [mx + side * bend * 0.5, my + bend * 0.6], H], front: !back }); }
    else arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  }
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (mode === "sling") for (const side of [-1, 1]) { const g = lerp2(HK, HB(side), 0.62); arms.push({ pts: [sh(side), [tcx + side * (1.25 * T.a + 10 * u), sh(side)[1] + 0.1 * HH], [g[0] + side * 3 * u, g[1]]], front: true }); }
  else {
    const reach = (side: number, H: P2): Arm => { const S = sh(side), mx = (S[0] + H[0]) / 2, my = (S[1] + H[1]) / 2, d = Math.hypot(H[0] - S[0], H[1] - S[1]), bend = Math.max(0, 0.55 * HH - d * 0.3);
      return { pts: [S, [mx + side * bend * 0.5, my + bend], H], front: !back }; };
    if (opts.armSling) { const S = sh(-1); arms.push({ pts: [S, [tcx - 1.12 * T.a - 4 * u, S[1] + 0.5 * HH], [tcx + 0.42 * T.a, S[1] + 0.42 * HH]], front: true }); } else
    if (hands?.l) arms.push(reach(-1, hands.l)); else
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (hands?.r) arms.push(reach(1, hands.r));
    else if (rifle) {
      const G = lerp2(R0, R1, o.grip ?? 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u * LOOK.limb, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle && o.spear) spearAt(p, R0, R1, u, o.spear === "big" ? 2 : 1);
  else if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (opts.harness && mode === "sling") for (const side of [-1, 1]) hRope([HK, HB(side)]);
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.8, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.plaid) {
        for (let x = -1.2; x <= 1.2; x += 0.34) p.stroke([[tcx + x * T.a, chin - 0.3 * HH], [tcx + x * T.a, torsoBot + 0.1 * HH]], 2.4 * u, o.plaid);
        for (let y = chin - 0.1 * HH; y < torsoBot; y += 0.17 * HH) p.stroke([[tcx - 1.3 * T.a, y], [tcx + 1.3 * T.a, y]], 2.4 * u, o.plaid);
      }
      if (o.braces) for (const s of [-1, 1]) p.band([[tcx + s * 0.42 * T.a, chin - 0.2 * HH], [tcx + s * 0.5 * T.a, torsoBot + 0.05 * HH]], o.braces, 5 * u, 1.6 * u);
      if (o.cross) { p.band([[tcx, chin - 0.3 * HH], [tcx, torsoBot + 0.1 * HH]], o.cross, 0.2 * T.a, 0); p.band([[tcx - 1.3 * T.a, chin + 0.28 * HH], [tcx + 1.3 * T.a, chin + 0.28 * HH]], o.cross, 0.2 * T.a, 0); }
      if (o.shirt && !back) {
        const vx = tcx + 2 * u * facing, vy = chin + 0.5 * HH, top = chin - 0.2 * HH, hw = 0.5 * T.a;
        p.poly([[vx - hw, top], [vx + hw, top], [vx, vy]], o.shirt, 0);
        if (o.tie) p.poly([[vx - 3.5 * u, top], [vx + 3.5 * u, top], [vx + 5 * u, vy - 0.14 * HH], [vx, vy - 0.06 * HH], [vx - 5 * u, vy - 0.14 * HH]], o.tie, 1.6 * u);
        for (const s of [-1, 1]) { // lapels: a lighter flap with an ink edge
          p.poly([[vx + s * hw, top], [vx, vy], [vx + s * 0.95 * hw, chin + 0.24 * HH], [vx + s * 1.25 * hw, chin + 0.12 * HH], [vx + s * 1.3 * hw, top]], shade(o.jacket, 1.18), 1.8 * u);
        }
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (o.collar && !back) { // a polo: a short placket under the chin, two collar flaps
        const vx = tcx + 2 * u * facing, y0 = chin - 0.06 * HH;
        p.band([[vx, y0], [vx, chin + 0.3 * HH]], shade(o.collar, 0.94), 7 * u, 1.2 * u);
        for (const yy of [0.13, 0.24]) p.dot(vx, chin + yy * HH, 1.5 * u, INK);
        for (const s2 of [-1, 1]) p.poly([[vx, y0], [vx + s2 * 0.66 * T.a, y0], [vx + s2 * 0.6 * T.a, chin + 0.17 * HH], [vx + s2 * 0.1 * T.a, chin + 0.2 * HH]], o.collar, 1.6 * u);
      }
      if (o.whistle && !back) { const vx = tcx + 2 * u * facing; p.stroke([[vx - 0.6 * T.a, chin - 0.04 * HH], [vx, chin + 0.42 * HH], [vx + 0.6 * T.a, chin - 0.04 * HH]], 1.8 * u, o.whistle);
        p.poly(rrect(vx - 5 * u, chin + 0.4 * HH, vx + 6 * u, chin + 0.4 * HH + 7 * u, 2 * u), "#d9dde0", 1.4 * u); }
      if (o.chest && o.chestBig) p.text(o.chest, tcx + 2 * u * facing, chin + (o.collar ? 0.6 : 0.52) * HH, 0.5 * HH, o.markCol ?? "#ffffff", 1.45 * T.a, 1.4 * u);
      else if (o.chest && !back) p.text(o.chest, tcx + 0.5 * T.a, chin + 0.36 * HH, (o.chest.length > 2 ? 0.16 : 0.21) * HH, o.markCol ?? "#ffffff", 0.7 * T.a, 1.2 * u);
      for (let i = o.shirt ? 3 : 0; i < (back || o.collar || o.chestBig ? 0 : o.shirt ? 5 : 4); i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.fallingCollar && !back) { // a wide flat white collar lying over the shoulders, open at the front under the chin
      const vx = tcx + 2 * u * facing, y0 = chin - 0.08 * HH;
      for (const s2 of [-1, 1]) p.poly([[vx, y0], [vx + s2 * 0.92 * T.a, y0 + 0.02 * HH], [vx + s2 * 0.98 * T.a, chin + 0.16 * HH], [vx + s2 * 0.5 * T.a, chin + 0.27 * HH], [vx + s2 * 0.06 * T.a, chin + 0.2 * HH]], o.fallingCollar, 1.8 * u);
    }
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  if (o.chevrons && !back) p.clip(tp, () => { for (const side of [-1, 1]) { // three stacked V stripes, point down, on each upper
    // sleeve, kept inside the body's outline (Clark review 2: stubs sticking out past the shoulders did not read as rank)
    const cx = tcx + side * 0.62 * T.a, cy = chin + 0.28 * HH, hw = 13 * u;
    for (let k = 0; k < 3; k++) { const y = cy + k * 8 * u; const pts: P2[] = [[cx - hw, y - 7 * u], [cx, y + 3 * u], [cx + hw, y - 7 * u]];
      p.stroke(pts, 6.4 * u, INK); p.stroke(pts, 4.2 * u, o.chevrons); } } });
  if (o.eagles && !back) p.clip(tp, () => { for (const side of [-1, 1]) { // a dark shoulder board with a spread-winged bird on it
    const cx = tcx + side * 0.5 * T.a, cy = chin + 0.24 * HH;
    p.poly([[cx - 17 * u, cy - 10 * u], [cx + 17 * u, cy - 10 * u], [cx + 17 * u, cy + 10 * u], [cx - 17 * u, cy + 10 * u]], mul(o.jacket, [0.55, 0.55, 0.6]), 1.6 * u);
    p.poly([[cx - 15 * u, cy - 5 * u], [cx - 9 * u, cy - 8 * u], [cx - 3 * u, cy - 3 * u], [cx, cy - 7 * u], [cx + 3 * u, cy - 3 * u], [cx + 9 * u, cy - 8 * u], [cx + 15 * u, cy - 5 * u], [cx + 9 * u, cy + 1 * u], [cx + 3 * u, cy + 2 * u], [cx + 2.5 * u, cy + 8 * u], [cx - 2.5 * u, cy + 8 * u], [cx - 3 * u, cy + 2 * u], [cx - 9 * u, cy + 1 * u]], o.eagles, 1.3 * u); }
    for (let k = 0; k < 3; k++) { const rx = tcx + 0.3 * T.a * facing + (k - 1) * 8 * u, ry = chin + 0.5 * HH; p.poly([[rx - 3.5 * u, ry - 3 * u], [rx + 3.5 * u, ry - 3 * u], [rx + 3.5 * u, ry + 3 * u], [rx - 3.5 * u, ry + 3 * u]], ["#c8262a", "#2e5aa8", "#e8d070"][k], 1.1 * u); } }); // three ribbon bars on the chest
  if (opts.harness) {
    // the chest band and the seat loop over the clothes; worn (not hanging): the two lines meet at a knot on the chest
    p.clip(tp, () => hRope([[tcx - 1.3 * T.a, chin + 0.36 * HH], [tcx + 1.3 * T.a, chin + 0.32 * HH]]));
    hRope([[tcx - 0.9 * T.a, torsoBot - 0.16 * HH], [tcx, torsoBot + 0.03 * HH], [tcx + 0.9 * T.a, torsoBot - 0.16 * HH]]);
    if (mode !== "sling") p.ell(HK[0], HK[1] + 0.05 * HH, 6.5 * u, 6.5 * u, opts.harness, 1.6 * u);
  }
  // in front of the body: hands holding props
  if (opts.armSling) { // the strap from the right shoulder down to the cradle round the folded forearm, then the cradle over it
    const S = sh(-1), y0 = S[1] + 0.42 * HH, xl = tcx - 1.12 * T.a - 10 * u, xr = tcx + 0.5 * T.a;
    p.band([[tcx + 0.7 * T.a, chin + 0.06 * HH], [xr - 4 * u, y0 - 0.1 * HH]], opts.armSling, 9 * u, 1.6 * u, "round");
    p.band([[tcx - 0.55 * T.a, chin + 0.06 * HH], [xl + 8 * u, y0 - 0.04 * HH]], opts.armSling, 9 * u, 1.6 * u, "round");
  }
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (opts.armSling) { // the cradle: a cloth trough under and round the folded forearm, the hand peeking out past it
    const S = sh(-1), y0 = S[1] + 0.42 * HH, xl = tcx - 1.12 * T.a - 10 * u, xr = tcx + 0.5 * T.a;
    if (!opts.slingHand) p.poly([[xl, y0 - 0.12 * HH], [xr, y0 - 0.14 * HH], [xr - 6 * u, y0 + 0.12 * HH], [xl + 10 * u, y0 + 0.2 * HH]], opts.armSling, 2.2 * u);
    else { // a triangular cloth: its long top edge along the forearm, its point hanging under the elbow, two fold lines, the hand out
      // past its end, fingers curled over the cloth's edge and the thumb up
      p.poly([[xl - 2 * u, y0 - 0.13 * HH], [xr, y0 - 0.15 * HH], [xr - 4 * u, y0 + 0.06 * HH], [xl + 6 * u, y0 + 0.34 * HH]], opts.armSling, 2.2 * u);
      for (const k of [0.35, 0.65]) p.stroke([[xl + 4 * u + (xr - xl) * k * 0.2, y0 + 0.24 * HH * (1 - k)], [xl + (xr - xl) * (0.35 + 0.5 * k), y0 - 0.08 * HH]], 1.6 * u, "#b8b2a4");
      const hx = xr + 7 * u, hy = y0 - 0.06 * HH;
      p.ell(hx, hy, 9 * u, 11 * u, skin, 2.2 * u);
      for (let k = 0; k < 4; k++) p.ell(hx + 7 * u, hy - 7 * u + k * 5 * u, 5 * u, 2.8 * u, skin, 1.6 * u);
      p.ell(hx - 2 * u, hy - 12 * u, 3 * u, 5.5 * u, skin, 1.6 * u, 0, 360, 20); }
  }
  if (opts.bandage) { // a white dressing wound round the hand: a rounded wrap with two wrap lines
    const a = arms.find((x, i) => (opts.bandage === "l" ? (opts.armSling ? i === 0 : x.pts[2][0] < tcx) : x.pts[2][0] >= tcx));
    if (a) { const [hx0, hy] = a.pts[2], hx = opts.armSling && opts.bandage === "l" ? hx0 + 6 * u : hx0;
      // a hand, not a disc (Clark review 2): bare fingertips and a thumb in skin poking out of the top of a tall wrapped palm,
      // the wrap running down onto the wrist, wrap lines across it, a small red stain
      for (let k = 0; k < 4; k++) p.ell(hx - 10.5 * u + k * 7 * u, hy - 20 * u - (k === 1 || k === 2 ? 2 * u : 0), 3.6 * u, 6 * u, skin, 1.8 * u);
      p.ell(hx + 16 * u, hy - 4 * u, 6 * u, 3.6 * u, skin, 1.8 * u, 0, 360, -30);
      p.poly([[hx - 9 * u, hy + 12 * u], [hx + 9 * u, hy + 12 * u], [hx + 8 * u, hy + 26 * u], [hx - 8 * u, hy + 26 * u]], "#fbfaf4", 2.4 * u);
      p.ell(hx, hy - 2 * u, 15 * u, 18 * u, "#fbfaf4", 2.8 * u);
      for (const k of [-1, 0, 1]) p.stroke([[hx - 12 * u, hy + k * 8 * u - 3 * u], [hx + 12 * u, hy + k * 8 * u + 3 * u]], 1.6 * u, "#b0aa9c");
      p.ell(hx + 3 * u, hy - 5 * u, 5 * u, 4.5 * u, "#c0473a", 0.01 * u); }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (back) {
    // the back of the head: the hood, or hair under whatever hat there is; no face
    const hood = o.hat === "furhood", col = hood ? (o.cap ?? o.jacket) : (o.hair ?? "#4a3426");
    p.shadedFill(hp, col, mul(col, SH_FELT), light, H.a, 0.35); p.inkRing(hp, ow, thick);
    if (hood) p.stroke([[300, hc - 0.72 * H.b], [300, hc + 0.8 * H.b]], 1.6 * u, mul(col, [0.7, 0.7, 0.7]));   // the hood's seam
    else hatOn(p, { ...o, capMark: undefined }, hp, H, 300, hc, light, seed, 0, false);
    if (o.hat === "helmet") p.shadedFill(hp.map(([x, y]) => [300 + (x - 300) * 1.1, hc + (y - hc) * 1.07 - 0.02 * HH] as P2), o.cap ?? "#c8ccd2", mul(o.cap ?? "#c8ccd2", SH_FELT), light, 1.1 * H.a, 0.35);
    p.rot = null; return;
  }
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false, rad(Ah));
  const brim = !!o.browLow || (!!o.hat && o.hat !== "hair" && o.hat !== "balding" && o.hat !== "wisps" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "visor");
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", !o.noDrop, !!o.glasses, browRim(o, skin), o.browUnderBrim ? brimBottom(o, H, hc) : undefined, o.browY, !!o.browLevel);
  if (o.bandana) bandana(p, hp, 300, hc, W, o.bandana, facing);
  if (o.beard) { const uu = (W / 100) * LOOK.face; beard(p, hp, 300, hc, W, o.beard, facing, expr, 300 + 8 * uu * facing, hc + 20 * uu, false, o.moustache, o.beardNoPatch, o.beardShort); }
  goateeOn(p, o, hp, H, 300, hc, false, facing); helmetMask(p, o, H, 300, hc, false); headsetOn(p, o, hp, H, 300, hc, false);
  p.rot = null;
  if (opts.harness && mode === "sling") p.ell(HK[0], HK[1], 7 * u, 7 * u, opts.harness, 1.6 * u);
};
/** `sling` mode: the harness knot sits this far above the crown (in head heights) */
const SLING_KNOT = 0.34;
/** `sling` mode: the height of the harness knot above the card's feet point, in canvas units (the rope ends there) */
export const slingKnotUp = (o: Outfit, seed = 1) => { const H = headBlob(seed, BUILD[o.build ?? "adult"].a, 0), HH = 2 * H.b; return (0.62 + BUILD[o.build ?? "adult"].torso + 1 + SLING_KNOT) * HH; };

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push" | "ride" | "sit" | "kneel" | "crawl"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** ride mode: "race" = a jockey on short stirrups (Hayes); "upright" = a stock / cavalry seat (Dubois, Nov 28): sitting up
   *  over the middle of the horse, long stirrups, the near leg hanging down the horse's side, hands low on the reins */
  seat?: "race" | "upright";
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** both arms held out in front, hands at this point (final canvas units): carrying something */
  carry?: [number, number];
  /** with carry: the far hand at its own point (two hands on a shovel's shaft, say) */
  carry2?: [number, number];
  /** stand or march with the near arm pointing at this point (final canvas units), the far arm hanging */
  point?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** ride mode draws the figure this far left of the canvas centre (design units): the hip sits at x = 300 - RIDE_DX */
export const RIDE_DX = 110;
/** crawl mode (on hands and knees, Crater long-form review 1): the figure is drawn this far left of the canvas centre, so the
 *  hip sits at x = 300 - CRAWL_DX and the figure's point (canvas x 300) is under the chest; the hands land near it */
export const CRAWL_DX = 135;
/** ride mode: the seat (hip) height above the soles in design units: half the leg (short stirrups) */
/** `sit` mode in profile: the hip's height above the soles, design units (the figure's point is the floor under the seat) */
export const sideSitUp = (o: Outfit) => { const H = headBlob(1, BUILD[o.build ?? "adult"].a, 1), HH = 2 * H.b, u = (2 * H.a) / 100, legLen = (BUILD[o.build ?? "adult"].legs + 0.12) * HH - 4 * u; return 4 * u + legLen / 2 + 6 * u; };
export const rideUp = (o: Outfit, seat: "race" | "upright" = "race") => { const H = headBlob(1, BUILD[o.build ?? "adult"].a, 1), HH = 2 * H.b, u = (2 * H.a) / 100; return (seat === "upright" ? 0.9 : 0.5) * ((BUILD[o.build ?? "adult"].legs + 0.12) * HH - 4 * u); };

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const upright = mode === "ride" && opts.seat === "upright";
  const Bd = BUILD[o.build ?? "adult"], skin = LOOK.skin ?? o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  // ride mode leans the body far forward over the hip: shift the whole figure back so the head stays on the canvas
  if (mode === "ride") { p.g.save(); p.g.translate(-RIDE_DX, 0); }
  if (mode === "crawl") { p.g.save(); p.g.translate(-CRAWL_DX, 0); }
  const thick = thickAngle(light), ow = 5 * u * LOOK.ink;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, Math.max(0.55, LOOK.limbInk)), farCol = mix(o.pants, INK, Math.max(0.75, LOOK.limbInk)), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "ride") {
    // a jockey on short stirrups (Hayes, Nov 22): seat RIDE_UP above the soles, knees up and forward, the body folded
    // over the withers; pose 0 = crouched race seat (40 deg) .. 1 = slumped flat over the neck (70 deg); -1 = sitting up
    hipY = sole - rideUp(o, upright ? "upright" : "race");
    if (upright) { legs.push({ ank: [300 + 0.2 * legLen, ankY], pitch: rad(-6), near: true }); lean = 4 + 6 * pose; }   // the far leg is behind the horse
    else { for (const [dx, near] of [[-5, false], [0, true]] as const) legs.push({ ank: [300 + 0.16 * legLen + dx * u, ankY], pitch: rad(-12), near }); lean = 38 + 24 * pose; }
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else if (mode === "sit") {
    // sitting on a seat in profile (Lake Mead, Dec 10: pilots at their wheels): thighs level forward, shins down to the floor,
    // the soles on the card's foot line, so the figure's point is the floor under the seat
    hipY = ankY - l2 - 6 * u;
    for (const [dx, near] of [[-6, false], [0, true]] as const) legs.push({ ank: [300 + l1 * 1.02 + dx * u, ankY], pitch: 0, near });
  } else if (mode === "crawl") {
    // on hands and knees in profile (Crater long-form review 1: a one-knee kneel with two straight arms to the ground read as a
    // man leaning on two canes): both knees on the ground under the hip, the shins back along the ground with the feet tipped
    // up, the torso near level (lean 76), both hands flat on the ground under the shoulders (or one lifted: carry)
    hipY = ankY - 3 * u - 0.97 * l1;
    for (const [dx, near] of [[-4, false], [0, true]] as const) legs.push({ ank: [300 + 0.25 * l1 - 0.86 * l2 + dx * u, ankY - 3 * u - 0.45 * l2], pitch: rad(222), near });
    lean = 76;
  } else if (mode === "kneel") {
    // down on one knee in profile (Crater review 3: a front-on kneel read as a short man standing): the near knee on the ground
    // under the hip with its shin and boot lying back along the ground, the far foot planted ahead with its knee up
    hipY = ankY - 0.97 * l1;
    legs.push({ ank: [300 + 0.95 * l1, ankY], pitch: 0, near: false }, { ank: [300 - 0.92 * l2, ankY - 2 * u], pitch: rad(168), near: true });
  } else {
    // standing in profile: the feet a short step apart (Crater review 1: 8 units apart the two legs drew over each other and
    // read as one stick leg)
    legs.push({ ank: [300 - 16 * u, ankY], pitch: 0, near: false }, { ank: [300 + 14 * u, ankY], pitch: 0, near: true });
    hipY = ankY - Math.sqrt(Math.max(1, legLen * legLen * 0.99 - 15 * u * 15 * u));
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc0 = chin - H.b, crown = hc0 - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  if (upright) { const A = legs[0].ank; p.stroke([[300 - 4 * u, hipY + 6 * u], [A[0] + 5 * u, A[1] - 6 * u]], 4.5 * u, "#3a2618"); }   // the stirrup leather, behind the leg
  for (const L of legs) {
    const knee = mode === "swing" || mode === "sit" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2)
      : mode === "crawl" ? ([300 + 0.25 * l1 + (L.near ? 0 : -4 * u), ankY - 3 * u] as P2) : ik(hip, L.ank, l1, l2);
    // the far leg sits a little behind the near one along the whole leg (Crater review 2: at the passing phase of a walk the
    // two legs drew over each other and read as one stick leg), so both legs always show
    const fo = L.near || mode === "ride" || mode === "swing" || mode === "sit" ? 0 : -9 * u;
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u) + fo, hipY], kn2: P2 = [knee[0] + fo, knee[1]], an2: P2 = [L.ank[0] + fo, L.ank[1]];
    p.stroke([hp0, kn2, an2], 5.8 * u * LOOK.limb, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [an2[0] - 3 * u * c, an2[1] - 3 * u * s], [an2[0] + 13 * u * c, an2[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  if (upright) { // the stirrup leather down from the seat and the iron under the ball of the foot
    const A = legs[0].ank, ball: P2 = [A[0] + 7 * u, A[1] + 4 * u];
    p.stroke([[ball[0] - 9 * u, ball[1] - 9 * u], [ball[0] - 9 * u, ball[1] + 4 * u], [ball[0] + 9 * u, ball[1] + 4 * u], [ball[0] + 9 * u, ball[1] - 9 * u]], 2.6 * u, "#3a2618");
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = o.sleeve ?? mix(o.jacket, INK, Math.max(0.5, LOOK.limbInk)), farArm = o.sleeve ? shade(o.sleeve, 0.8) : mix(o.jacket, INK, Math.max(0.68, LOOK.limbInk));
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const front = tcx + 1.0 * T.a + 7 * u, backE = tcx - 1.0 * T.a - 6 * u;
  /** an arm hanging a little forward, its hand past the torso's front edge (k lifts it: 0 = at the hip, 1 = at the waist) */
  const frontArm = (k: number): [P2, P2, P2] => { const h: P2 = [front + 2 * u, S[1] + (0.86 - 0.2 * k) * aLen]; return [S, [S[0] + 0.25 * T.a, S[1] + 0.47 * aLen], h]; };
  /** an arm hanging a little back, its hand past the torso's back edge */
  const backArm = (): [P2, P2, P2] => { const h: P2 = [backE - 2 * u, S[1] + 0.84 * aLen]; return [S, [S[0] - 0.45 * T.a, S[1] + 0.47 * aLen], h]; };
  /** a walking arm: s = -1 swung back .. 1 swung forward. The near arm swings in front of the torso and the far arm behind it,
   *  each hand always clear of the torso's outline (at the passing phase real arms pass the body and vanish into it) */
  const walkArm = (s0: number, isNear: boolean): [P2, P2, P2] => { const s1 = Math.max(-1, Math.min(1, s0)), A = 0.2 * aLen;
    const hx = isNear ? front + 2 * u + A * (s1 + 1) / 2 : backE - 2 * u - A * (1 - s1) / 2, hy = S[1] + (0.86 - 0.1 * Math.abs(s1)) * aLen;
    return [S, [S[0] + (hx - S[0]) * 0.35, S[1] + 0.47 * aLen], [hx, hy]]; };
  const rifle = (!!o.rifle || !!o.spear) && (mode === "march" || mode === "stand");
  const big = o.spear === "big", B0: P2 = big ? [tcx + 2.3 * T.a, chin + 1.3 * HH] : [tcx + 0.72 * T.a, chin + (o.spear ? 1.0 : 0.58) * HH], B1: P2 = big ? [tcx + 2.0 * T.a, crown - 0.6 * HH] : o.spear ? [tcx + 0.2 * T.a, crown - 1.0 * HH] : [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (upright) { const hN: P2 = [300 + 0.42 * HH, hipY - 0.22 * HH];   // hands low over the pommel on the reins, elbows bent at the hips
    near = [S, [S[0] - 0.02 * HH, S[1] + 0.48 * HH], hN]; far = [S, [S[0] - 0.05 * HH, S[1] + 0.44 * HH], [hN[0] - 6 * u, hN[1] - 0.03 * HH]]; }
  else if (mode === "ride") { const hN: P2 = [S[0] + 0.62 * HH, S[1] + 0.5 * HH];
    near = [S, [S[0] + 0.2 * HH, S[1] + 0.42 * HH], hN]; far = [S, [S[0] + 0.16 * HH, S[1] + 0.36 * HH], [hN[0] - 6 * u, hN[1] - 0.04 * HH]]; }
  else if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (mode === "crawl") {
    // hands flat on the ground under the shoulders, a little apart; the near one lifted to opts.carry when given (final canvas
    // units, as the world sends them: undo the translate and the lean, as push mode does)
    const A = rad(lean), c = Math.cos(A), s = Math.sin(A), R = (q: P2): P2 => [300 + (q[0] - 300) * c - (q[1] - hipY) * s, hipY + (q[0] - 300) * s + (q[1] - hipY) * c];
    const Ri = (q: P2): P2 => [300 + (q[0] - 300) * c + (q[1] - hipY) * s, hipY - (q[0] - 300) * s + (q[1] - hipY) * c];
    const Sr = R(S), gy = ankY - 1 * u, sw = 9 * u * Math.sin(phase * two);
    const hN0: P2 = opts.carry ? [opts.carry[0] + CRAWL_DX, opts.carry[1]] : [Sr[0] + 14 * u + sw, gy], hF0: P2 = opts.carry2 ? [opts.carry2[0] + CRAWL_DX, opts.carry2[1]] : [Sr[0] - 10 * u - sw, gy];
    const elbow = (h: P2, k: number): P2 => { const m: P2 = [(S[0] + h[0]) / 2, (S[1] + h[1]) / 2], dx = h[0] - S[0], dy = h[1] - S[1], d = Math.hypot(dx, dy) || 1, bend = Math.max(0, Math.sqrt(Math.max(0, aLen * aLen - d * d)) / 2) * k; return [m[0] - (dy / d) * bend, m[1] + (dx / d) * bend]; };
    const hN = Ri(hN0), hF = Ri(hF0);
    near = [S, elbow(hN, 0.6), hN]; far = [S, elbow(hF, 0.6), hF];
  } else if (opts.point) {
    // one arm straight out toward a point (final canvas units), as far as the arm reaches; the far arm hangs behind the body
    const dx = opts.point[0] - S[0], dy = opts.point[1] - S[1], d = Math.hypot(dx, dy) || 1, r = Math.min(d, 0.9 * aLen), hN: P2 = [S[0] + (dx / d) * r, S[1] + (dy / d) * r];
    near = [S, [(S[0] + hN[0]) / 2 + 0.03 * HH * (dy / d), (S[1] + hN[1]) / 2 - 0.03 * HH * (dx / d)], hN];
    // the far arm hangs a little forward of the body, so it shows past the torso's front edge (Crater review 1: with no far
    // arm a pointing figure read as armless)
    // (Crater review 2: hung inside the torso's outline it still did not show: it now hangs clear of the back edge)
    far = backArm();
  } else if (opts.carry) { const hN: P2 = opts.carry;
    near = [S, [(S[0] + hN[0]) / 2 - 2 * u, (S[1] + hN[1]) / 2 + 0.16 * HH], hN];
    // the far hand lands a clear hand's width beside the near one (Crater review 2: 10 units off it was hidden by the near hand)
    const fH: P2 = opts.carry2 ? [opts.carry2[0], opts.carry2[1]] : [hN[0] - 16 * u, hN[1] + 0.04 * HH];
    far = [S, [(S[0] + fH[0]) / 2 - 6 * u, (S[1] + fH[1]) / 2 + 0.12 * HH], fH];
  } else if (mode === "sit") { const hN: P2 = [300 + 0.6 * l1, hipY - 0.05 * HH];   // hands resting on the thighs
    near = [S, [S[0] + 2 * u, (S[1] + hN[1]) / 2 + 0.02 * HH], hN]; far = [S, [S[0] - 2 * u, (S[1] + hN[1]) / 2], [hN[0] - 8 * u, hN[1] - 0.02 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  // standing: the near arm hangs a little forward, its hand clear of the torso's front edge; the far arm a little back, clear of
  // its back edge, so both arms always show (Crater review 2: two arms hanging inside the torso's outline read as no arms)
  else if (mode === "stand") { near = frontArm(0); far = backArm(); }
  // walking: the arms swing with the legs, elbows bent so each forearm comes out past the torso (Crater review 2: straight arms
  // swinging ±30 deg stayed inside the torso at the passing phase and the walker read as armless)
  else if (mode === "march") { near = walkArm(-nearFwd, true); far = walkArm(nearFwd, false); }
  else { near = swingArm(rad(-30) * nearFwd); far = null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u * LOOK.limb, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.plaid) {
      for (let x = -1.2; x <= 1.2; x += 0.42) p.stroke([[tcx + x * T.a, chin - 0.3 * HH], [tcx + x * T.a, torsoBot + 0.1 * HH]], 2.4 * u, o.plaid);
      for (let y = chin - 0.1 * HH; y < torsoBot; y += 0.17 * HH) p.stroke([[tcx - 1.3 * T.a, y], [tcx + 1.3 * T.a, y]], 2.4 * u, o.plaid);
    }
    if (o.braces) p.band([[tcx + 0.15 * T.a, chin - 0.2 * HH], [tcx + 0.3 * T.a, torsoBot + 0.05 * HH]], o.braces, 5 * u, 1.6 * u);
    if (o.cross) { p.band([[tcx + 0.45 * T.a, chin - 0.3 * HH], [tcx + 0.45 * T.a, torsoBot + 0.1 * HH]], o.cross, 0.2 * T.a, 0); p.band([[tcx - 0.6 * T.a, chin + 0.28 * HH], [tcx + 1.3 * T.a, chin + 0.28 * HH]], o.cross, 0.2 * T.a, 0); }
    if (o.shirt) { // shirt front seen from the side: a sliver at the chest edge, with the tie and one lapel
      const fx = tcx + 1.1 * T.a, top = chin - 0.2 * HH, vy = chin + 0.5 * HH;
      p.poly([[fx - 0.55 * T.a, top], [fx + 4 * u, top], [fx + 4 * u, vy]], o.shirt, 0);
      if (o.tie) p.band([[fx - 0.12 * T.a, top], [fx - 0.06 * T.a, vy - 0.12 * HH]], o.tie, 4 * u, 1.2 * u);
      p.poly([[fx - 0.55 * T.a, top], [fx + 2 * u, vy], [fx - 0.5 * T.a, chin + 0.26 * HH], [fx - 0.85 * T.a, chin + 0.12 * HH], [fx - 0.9 * T.a, top]], shade(o.jacket, 1.18), 1.8 * u);
    }
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress && !o.collar && !o.chestBig) for (let i = o.shirt ? 2 : 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle && o.spear) spearAt(p, B0, B1, u, big ? 2 : 1);
  else if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u * LOOK.limb, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  // crawl: the head is drawn upright at the end of the level torso, looking ahead (not face-down with the lean)
  const crawlHead = mode === "crawl" ? (() => { const A = rad(lean), dy = chin - hipY; return [300 - dy * Math.sin(A) + 0.3 * HH, hipY + dy * Math.cos(A) - 0.3 * HH] as P2; })() : null;
  if (crawlHead) p.rot = null;
  const hx = crawlHead ? crawlHead[0] : 300 + 4 * u, hc = crawlHead ? crawlHead[1] : hc0;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true, lean && !crawlHead ? rad(lean) : 0);
  const brim = !!o.browLow || (!!o.hat && o.hat !== "hair" && o.hat !== "balding" && o.hat !== "wisps" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "visor");
  // (noseOut: the nose's middle just inside the face's outline at nose height, so the bump stands out past it)
  const noseY = hc + 6.5 * (W / 100), noseAt: P2 | undefined = o.noseOut ? [Math.max(...hp.filter(([, y]) => Math.abs(y - noseY) < 6 * (W / 100)).map(([x]) => x)) - 1.5 * (W / 100), noseY] : undefined;
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", !o.noDrop, browRim(o, skin), o.browY, noseAt, !!o.browLevel);
  if (o.sideGlasses) { const u0 = W / 100, k = LOOK.face, u = u0 * k, ex = hx + (27 - 5 * (k - 1)) * u0; p.ell(ex, hc, 11.5 * u, 10.5 * u, null, 2.2 * u); p.stroke([[ex - 11.5 * u, hc - 2 * u], [hx - 14 * u0, hc + 2 * u0]], 2.2 * u); }
  if (o.bandana) bandana(p, hp, hx + 22 * (W / 100), hc, W, o.bandana, 1);
  if (o.beard) { const u0 = W / 100, kk = LOOK.face; beard(p, hp, hx, hc, W, o.beard, 1, expr, hx + (33 - 4 * (kk - 1)) * u0, hc + (21 + 8 * (kk - 1)) * u0, true, o.moustache, o.beardNoPatch, o.beardShort); }
  goateeOn(p, o, hp, H, hx, hc, true, 1); helmetMask(p, o, H, hx, hc, true); headsetOn(p, o, hp, H, hx, hc, true);
  p.rot = null;
  if (mode === "ride" || mode === "crawl") p.g.restore();
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
