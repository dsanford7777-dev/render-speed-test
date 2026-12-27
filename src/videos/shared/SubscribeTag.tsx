// Subscribe end card for Paradox Town Shorts (Daniel, Nov 16 2026). No voice line, so the loop survives.
// Over the last ~3.2 s: a channel card (real avatar, public/brand/avatar.png) floats up, the mascot (the red-cap
// "you" from the What If long-forms and the channel avatar, or a Short's own character via `outfit`) walks in,
// winds up and SLAPS the red SUBSCRIBE button, which flips to grey "SUBSCRIBED" with a ringing bell; he turns to
// the camera, grins and gives a thumbs up; everything floats away before the final frames, which still land on
// the hook's camera. Kit 2 look: Montserrat 900, ink outlines.
// Usage, Shorts: <SubscribeTag total={TOTAL_FRAMES} /> as the last child of the root AbsoluteFill (end card).
// Usage, long-forms (16:9): one <SubscribeTag at={subscribeAt(wordAt(seg, "subscribe"))} /> per spoken "subscribe";
// the card sits upper right and the mascot comes in from the right. The render workflow adds the slap sound on
// every "subscribe" in the aligned WORDS (scripts/slap_times.py).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Pen, bodyFront, bodySide, Outfit, SKIN, INK as TOON_INK } from "../bridge/toon";

const { fontFamily } = loadFont("normal", { weights: ["900", "700"], subsets: ["latin"] });
const INK = "#120c16";
const RED = "#e0332e";

/** the recurring viewer character: red cap, blue jacket, white trainers (phoneif/world3d.ts "you") */
export const MASCOT: Outfit = { jacket: "#2f6fd0", pants: "#39405a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", skin: SKIN, buttons: "#f4f1ea", browLow: true, browUnderBrim: true };

type Props = {
  total?: number;     // Shorts: composition length in frames (the card ends `tail` frames before it)
  at?: number;        // long-forms: frame the card starts; use subscribeAt(wordAt(seg, "subscribe")) so the slap lands on the word
  len?: number;       // frames on screen (default 96 = 3.2 s)
  tail?: number;      // frames left clear at the very end for the loop (default 8)
  top?: number;       // card centre, % of height (default 20)
  line?: string;      // tagline under the channel name
  outfit?: Outfit;    // who slaps the button (default: the red-cap mascot)
  seed?: number;      // face seed for that character
  mascot?: boolean;   // false = card only, no character
  name?: string;      // channel name on the card (default: Paradox Town)
  badge?: string;     // letters drawn in a dark circle in place of the Paradox Town avatar (a channel with no avatar file in the repo)
  gap?: number;       // extra px between the card and the mascot (moves him down; default 0 keeps every earlier Short as it was)
  hold?: boolean;    // keep the card, unfaded, to the very last frame (default false keeps every earlier Short as it was)
  feet?: number;     // the mascot's feet, % of height (overrides gap; default: under the card as before)
  scale?: number;    // the mascot's size (default 1)
  mascotX?: number;   // where the mascot stands, % of the width (default: under the card's left half, as before). With `reach`, stand
                     // him left of the card (about 14 %), so his head jumps up beside it, not into it
  reach?: number;     // the mascot's longest arm, design units. Dec 14: every arm is capped at his relaxed arm (about 209) whatever
                     // this says, with or without it (Sinks review 6: a stick arm as long as his body; Dec 14 review: 280 drew an arm
                     // 1.4 times his other one). The button is reached by how he gets there: he walks in a little nearer when his
                     // head stays clear of the card, the hand lands on the near end of the button, he bends his knees for a low
                     // button or makes a quick small hop (at most about a quarter of his height) for a high one
  /** the mascot appears in place (a quick fade and grow) instead of walking in from the frame edge, so he is never half in
   *  frame (Lake Mead review: half the walker at the left edge read as cut off) */
  popIn?: boolean;
  hop?: boolean;      // ignored since Dec 14 (every hop is now the quick one). Was: a quick hop for the button (crouch with bent knees, spring up, smack it at the top, drop
                     // straight back down and land in a crouch), a friendly face throughout. Default false keeps every earlier
                     // Short's jump as it was (Sinks review 8: rising early and hanging at the top for 14 frames with straight
                     // legs and a frown, he read as hovering)
  /** the card and the mascot are fully opaque from their first frame: no fade, no slide up through the picture, the mascot
   *  there from the card's first frame (Crater review 2: a half-transparent card in mid-frame and no mascot during its fade) */
  solid?: boolean;
  /** a quiet card for a Short about a death (Clark review 1, PRODUCTION.md "Clark review 1"): no slap, no SMACK!, no shake, no
   *  ripple and no flip to SUBSCRIBED; the mascot stands still beside the card, hands folded in front, a gentle open-eyed smile (Clark review 2: the serious face read as a frown; fdny review 1: closed
   *  eyes read as a grin). The render's
   *  slap sound is left out too (scripts/slap_times.py skips a <SubscribeTag ... quiet />). */
  quiet?: boolean;
  /** the red tap ripple over the button (default true); false leaves it out (santatown round 2: it read as a red ring artifact over the C) */
  ripple?: boolean;
  cardScale?: number; // the card's size (default 1). With feet, scale and cardScale a Short can keep the card's top below
                     // YouTube's top band (19.6 %) and still stand the mascot at about 57 %, his head clear of the card
};

/** frames from the end of the video to the slap with the default len/tail (8 + 96 - 34). The render workflow mixes
 *  public/brand/slap.mp3 in at this point (render.yml): change both together, and don't override len/tail on a Short. */
export const SLAP_FROM_END = 70;
/** frames from the card's first frame to the slap */
export const SLAP_TAP = 34;
/** start frame that puts the slap on a given frame (e.g. the narrator's "subscribe") */
export const subscribeAt = (slapFrame: number) => slapFrame - SLAP_TAP;
// Layout: Shorts (portrait) as designed at 1080x1920; long-forms (landscape) scale everything by k, put the card in
// the upper right, and mirror the mascot so he walks in from the right edge and slaps from the right of the button.
export type Lay = { W: number; H: number; k: number; cardX: number; cardY: number; S: number; CX: number; FEET: number; mir: boolean; cs: number };
export const layout = (W: number, H: number, top: number, gap = 0, feet?: number, scale = 1, cs = 1, mx?: number): Lay => {
  const land = W > H, k = land ? 0.72 : 1;
  const cardX = land ? W - 500 : W / 2, cardY = land ? 0.21 * H : (top / 100) * H;
  return { W, H, k, cardX, cardY, S: 0.75 * k * scale, CX: mx !== undefined ? (mx / 100) * W : cardX + (land ? 180 : -180) * k * cs, FEET: feet !== undefined ? (feet / 100) * H : cardY + (69 + 650) * k + gap, mir: land, cs };
};
const CW = 900, CH = 1100, OX = 150, OY = 60;    // character canvas; canvas offset of design unit (0,0)

const Bell: React.FC<{ ring: number }> = ({ ring }) => (
  <svg width={64} height={64} viewBox="0 0 24 24" style={{ transform: `rotate(${ring}deg)`, transformOrigin: "50% 15%" }}>
    <path d="M12 2a1.5 1.5 0 0 1 1.5 1.5v.6A6.5 6.5 0 0 1 18.5 10.5v4.2l1.8 2.3H3.7l1.8-2.3v-4.2A6.5 6.5 0 0 1 10.5 4.1v-.6A1.5 1.5 0 0 1 12 2z" fill={INK} />
    <path d="M9.5 19h5a2.5 2.5 0 0 1-5 0z" fill={INK} />
  </svg>
);

/** thumbs-up fist drawn over the hand point (design units) */
const thumb = (g: CanvasRenderingContext2D, x: number, y: number, skin: string) => {
  g.save(); g.translate(x, y); g.lineWidth = 10; g.strokeStyle = TOON_INK; g.lineJoin = "round"; g.fillStyle = skin;
  g.beginPath(); g.ellipse(-4, -54, 15, 34, -0.12, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-34, -26, 64, 58, 20); g.fill(); g.stroke();
  g.lineWidth = 6;
  for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-30, -10 + k * 15); g.lineTo(4, -10 + k * 15); g.stroke(); }
  g.restore();
};

/** open palm drawn over the hand point (design units), fingers pointing along `ang` */
const palm = (g: CanvasRenderingContext2D, x: number, y: number, ang: number, skin: string) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineWidth = 9; g.strokeStyle = TOON_INK; g.lineJoin = "round"; g.fillStyle = skin;
  for (const [fx, fy, r] of [[-26, -40, 0.25], [-9, -48, 0.08], [9, -48, -0.08], [26, -40, -0.25]] as const) {
    g.save(); g.translate(fx, fy); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  }
  g.save(); g.translate(-40, -4); g.rotate(-0.9); g.beginPath(); g.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.ellipse(0, -8, 38, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
};

// ---- the mascot's real proportions, measured from the toon drawing itself (bridge/toon.ts bodyFront) ----
// Dec 14 fix: the old code guessed his shoulder at (380, 600) in design units; it is really at about (383, 444), so an arm
// "clamped to reach 280" from the guessed shoulder was drawn up to about 1.5 times his relaxed arm. Now every arm is capped
// at his relaxed arm's shoulder-to-hand length (about 209 design units) measured from the real shoulder.
export type Geo = { sx: number; sy: number; arm: number; crouchY: number; head: [number, number, number, number]; rest: [number, number] };
const GEO_FALLBACK: Geo = { sx: 382.8, sy: 444.2, arm: 209.2, crouchY: 93.6, head: [190, 428, 192, 422], rest: [423.3, 649.4] };
const geoCache = new Map<string, Geo>();
const mockCtx = (): CanvasRenderingContext2D => {
  const t: Record<string | symbol, unknown> = {};
  return new Proxy(t, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } }) as unknown as CanvasRenderingContext2D;
};
export const measure = (o: Outfit, seed: number): Geo => {
  const key = JSON.stringify(o) + "|" + seed, hit = geoCache.get(key);
  if (hit) return hit;
  let geo = GEO_FALLBACK;
  try {
    const FAR = 9000;   // a reach straight down, far off: its stroke starts at the shoulder and stays below it
    // one drawing per pose on a no-op context, recording every point drawn: the reaching arm's first point is the shoulder,
    // the relaxed right arm (the one starting at that shoulder) gives the normal arm length, points above the shoulder the head
    const run = (crouch: number, hands?: { r: [number, number] }) => {
      const p = new Pen(mockCtx()), pts: [number, number][] = [], strokes: [number, number][][] = [];
      const op = p.path.bind(p), os = p.stroke.bind(p);
      (p as unknown as { path: Pen["path"] }).path = (q, cl) => { for (const r of q) if (Math.abs(r[1]) < 2000) pts.push(p.P(r[0], r[1])); return op(q, cl); };
      (p as unknown as { stroke: Pen["stroke"] }).stroke = ((q: [number, number][], w: number, col: string) => {
        strokes.push(q.map((r) => p.P(r[0], r[1]))); for (const r of q) if (Math.abs(r[1]) < 2000) pts.push(p.P(r[0], r[1])); return os(q, w, col);
      }) as Pen["stroke"];
      bodyFront(p, o, { mode: "stand", facing: 1, expr: "grin", seed, crouch, hands });
      return { pts, strokes };
    };
    const a = run(0, { r: [400, FAR] }), b = run(1, { r: [400, FAR] }), rel = run(0);
    const sh = a.strokes.find((q) => Math.abs(q[q.length - 1][1] - FAR) < 1)![0], sh1 = b.strokes.find((q) => Math.abs(q[q.length - 1][1] - FAR) < 1)![0];
    const arm = rel.strokes.find((q) => Math.hypot(q[0][0] - sh[0], q[0][1] - sh[1]) < 0.5 && q.length > 4)!;
    const end = arm[arm.length - 1], head = a.pts.filter((q) => q[1] < sh[1] - 20 && q[1] > -2000);
    geo = { sx: sh[0], sy: sh[1], arm: Math.hypot(end[0] - sh[0], end[1] - sh[1]), crouchY: sh1[1] - sh[1], rest: [end[0], end[1]],
      head: [Math.min(...head.map((q) => q[0])), Math.max(...head.map((q) => q[0])), Math.min(...head.map((q) => q[1])), Math.max(...head.map((q) => q[1]))] };
    if (!(geo.arm > 100 && geo.arm < 400)) geo = GEO_FALLBACK;
  } catch { geo = GEO_FALLBACK; }
  geoCache.set(key, geo);
  return geo;
};

// card and button boxes, card units (measured from stills: the card is 760 wide, about 333 tall; SUBSCRIBE about 514 wide)
const CARD_HW = 380, CARD_HH = 167, BTN_HW = 255;
const HOP_MAX = 210;   // the highest hop, design units (about a quarter of his height; PRODUCTION.md: a jump of nearly his height reads as hovering)
const DIP_MAX = 0.7;   // the deepest knee bend for a button below his shoulder
const HOP_CROUCH = 0.3; // knees tucked at the top of a hop

/** how he gets his hand to the button with a normal arm: where he stands (dx px nearer the card than his spot), where on the
 *  button the hand lands (screen px), and how high he hops (h, design units) or how far he bends his knees (c) for it.
 *  `t` is the screen x measured toward the card (mirrored for the long-forms' right-hand card). */
export type Plan = { dx: number; tx: number; ty: number; h: number; c: number; head: { l: number; r: number; t: number; b: number }; short: number };
export const plan = (L: Lay, cs: number, g: Geo, cap: number): Plan => {
  const { S, FEET, mir, W, H, k } = L;
  const t = (x: number) => (mir ? -x : x), cx = t(L.CX), cardT = t(L.cardX);
  const nearEdge = cardT - CARD_HW * cs * k, cTop = L.cardY - CARD_HH * cs * k, cBot = L.cardY + CARD_HH * cs * k;
  const ty = L.cardY + 69 * cs * k, btnNear = cardT - BTN_HW * cs * k, btnFar = cardT + BTN_HW * cs * k;
  const R = 0.98 * cap * S;
  const headBox = (dx: number, liftU: number, c: number) => {
    const up = liftU - c * g.crouchY;
    return { l: cx + dx + (g.head[0] - 300) * S, r: cx + dx + (g.head[1] - 300) * S, t: FEET - (975 - g.head[2] + up) * S, b: FEET - (975 - g.head[3] + up) * S };
  };
  // how far his head goes into a box (px; 0 = clear)
  type Box = { l: number; r: number; t: number; b: number };
  const into = (hb: Box, x: Box, m: number) => {
    const ox = Math.min(hb.r, x.r + m) - Math.max(hb.l, x.l - m), oy = Math.min(hb.b, x.b + m) - Math.max(hb.t, x.t - m);
    return ox > 0 && oy > 0 ? Math.min(ox, oy) : 0;
  };
  // the card, and the parts of it his head must never cover: the avatar, title and tagline row, and the button
  const card: Box = { l: nearEdge, r: nearEdge + 2 * CARD_HW * cs * k, t: cTop, b: cBot };
  const row: Box = { l: nearEdge + 44 * cs * k, r: card.r - 44 * cs * k, t: cTop + 38 * cs * k, b: cTop + 158 * cs * k };
  const btn: Box = { l: btnNear, r: btnFar, t: ty - 62 * cs * k, b: ty + 62 * cs * k };
  const pen = (hb: Box) => into(hb, row, 6) + into(hb, btn, 6);
  const base = pen(headBox(0, 0, 0)), baseCard = into(headBox(0, 0, 0), card, 8);
  let best: Plan | null = null, bestCost = Infinity;
  for (let dx = 0; dx <= 0.14 * W; dx += 2) {
    const sxs = cx + dx + (g.sx - 300) * S, sy0 = FEET - (975 - g.sy) * S;
    // the palm lands on the near end of the button (the wrist a little short of its edge, so the palm and fingers cover the end)
    for (let tx = btnNear - 22 * S; tx <= btnFar - 40 * k * cs; tx += 3) {
      const gx = Math.abs(tx - sxs);
      let h = 0, c = 0, short = 0;
      if (gx > R) { short = gx - R; }
      const v = Math.sqrt(Math.max(0, R * R - gx * gx));
      if (ty < sy0 - v) { h = (sy0 - v - ty) / S; if (h > 0) h += HOP_CROUCH * g.crouchY; }
      else if (ty > sy0 + v) { c = (ty - sy0 - v) / S / g.crouchY; }
      if (h > HOP_MAX) { short += (h - HOP_MAX) * S; h = HOP_MAX; }
      if (c > DIP_MAX) { short += (c - DIP_MAX) * g.crouchY * S; c = DIP_MAX; }
      const hb = headBox(dx, h, h > 0 ? HOP_CROUCH : c);
      // the head never goes further into the card than where he stands anyway, nor out of the top of the frame
      // (the card's empty frame is a soft limit: a little of it is better than a hand that stops short of the button)
      const bad = Math.max(0, pen(hb) - base - 0.5) + Math.max(0, 0.02 * H - hb.t), soft = Math.max(0, into(hb, card, 8) - baseCard);
      const cost = bad * 3000 + short * 1000 + soft * 2 / S + h + 0.6 * dx / S + 20 * c - 0.05 * Math.min(tx - btnNear, 60) / S;
      if (cost < bestCost) { bestCost = cost; best = { dx, tx, ty, h, c, head: headBox(dx, 0, 0), short }; best.head = { l: Math.min(hb.l, best.head.l), r: Math.max(hb.r, best.head.r), t: Math.min(hb.t, best.head.t), b: Math.max(hb.b, best.head.b) }; }
    }
  }
  return best ?? { dx: 0, tx: btnNear, ty, h: 0, c: 0, head: headBox(0, 0, 0), short: 0 };
};

/** his pose at frame d of the card (design units): hop lift, knee bend, and (during the wind-up, smack and recovery) the
 *  slapping hand, capped at `cap` from his real shoulder at every frame */
export const mascotPose = (d: number, tap: number, P: Plan, g: Geo, cap: number, L: Lay) => {
  const { S, FEET, mir } = L;
  const CX = L.CX + (mir ? -P.dx : P.dx);
  const btx = 300 + (P.tx - (mir ? -CX : CX)) / S, bty = 975 + (P.ty - FEET) / S;   // P.tx is measured toward the card
  // the hop: crouch, 6 frames up (fast, slowing to the top), the smack at the top, 6 frames down, land in a crouch
  const UP = 6, DN = 6, hopping = P.h > 0;
  const hopLift = d < tap - UP ? 0 : d <= tap ? Easing.out(Easing.quad)((d - (tap - UP)) / UP) : d < tap + DN ? 1 - Easing.in(Easing.quad)((d - tap) / DN) : 0;
  const lift = hopping ? P.h * hopLift : 0;
  const crouch = hopping
    ? (d < 24 ? 0 : d < tap - UP ? interpolate(d, [24, tap - UP], [0, 0.6], { extrapolateRight: "clamp" }) : d < tap + DN ? HOP_CROUCH : d < tap + DN + 5 ? 0.6 * (1 - (d - tap - DN) / 5) : 0)
    : P.c * (d < 24 ? 0 : d < tap ? interpolate(d, [24, tap - 3], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }) : d < tap + 6 ? 1 : d < tap + 12 ? 1 - (d - tap - 6) / 6 : 0);
  // his shoulder now (bent knees lower it), and the button relative to him (lower down while he is up in a hop)
  const SX = g.sx, SY = g.sy + crouch * g.crouchY, tx = btx, ty = bty + lift;
  let hand: [number, number] | null = null;
  if (d >= 24 && d < tap + 12) {
    // the wind-up: the hand raised up beside his head (not over the card's avatar), within one arm of the shoulder; then the
    // slap onto the button; from 4 frames after it the hand comes away toward the thumbs-up
    // (never over his own head)
    const ba = Math.max(-1.15, Math.atan2(ty - SY, tx - SX) - 1.4), up: [number, number] = [SX + 0.92 * cap * Math.cos(ba), SY + 0.92 * cap * Math.sin(ba)];
    const rest: [number, number] = [g.rest[0], g.rest[1] + crouch * g.crouchY];
    if (d < tap - 3) { const kk = interpolate(d, [24, tap - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }); hand = [rest[0] + (up[0] - rest[0]) * kk, rest[1] + (up[1] - rest[1]) * kk]; }
    else if (d < tap) { const kk = (d - (tap - 3)) / 3; hand = [up[0] + (tx - up[0]) * kk, up[1] + (ty - up[1]) * kk]; }
    else hand = [tx, ty];
    if (d >= tap + 4) {
      const ax = hand[0] - SX, ay = hand[1] - SY, al = Math.hypot(ax, ay), on: [number, number] = al > cap ? [SX + (ax / al) * cap, SY + (ay / al) * cap] : hand;
      const kk = Easing.inOut(Easing.quad)((d - tap - 4) / 8), th: [number, number] = [475, 560 + crouch * g.crouchY];
      hand = [on[0] + (th[0] - on[0]) * kk, on[1] + (th[1] - on[1]) * kk];
    }
    // never longer than his normal arm, at any frame: as he lands after a hop the hand comes away from the button with him
    const ax = hand[0] - SX, ay = hand[1] - SY, al = Math.hypot(ax, ay);
    if (al > cap) hand = [SX + (ax / al) * cap, SY + (ay / al) * cap];
  }
  return { CX, lift, crouch, hand, SX, SY };
};

const Mascot: React.FC<{ d: number; tap: number; P: Plan; g: Geo; cap: number; o: Outfit; seed: number; op: number; L: Lay; popIn?: boolean; solid?: boolean; quiet?: boolean }> = ({ d, tap, P, g, cap, o, seed, op, L, popIn, solid, quiet }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { S, FEET, mir, W } = L;
  const { CX, lift, crouch, hand, SX, SY } = mascotPose(d, tap, P, g, cap, L);
  const walkU = interpolate(d, [4, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = popIn ? CX : interpolate(walkU, [0, 1], [mir ? W + 260 * L.k : -260, CX], { easing: Easing.out(Easing.quad) });
  const walking = !popIn && d < 24;
  const pop = solid ? 1 : popIn ? interpolate(d, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const gg = c.getContext("2d")!; gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, CW, CH);
    gg.translate(OX, OY);
    const p = new Pen(gg);
    if (quiet) { bodyFront(p, o, { mode: "stand", facing: 0, expr: "smile", hands: { l: [284, 640], r: [316, 640] }, seed, headTilt: 0.04 }); return; }
    if (walking) { bodySide(p, o, { phase: (d / 7.5) % 1, mode: "march", expr: "grin", seed }); return; }
    if (hand) {
      bodyFront(p, o, { mode: "stand", facing: 1, expr: d < tap ? "grin" : "laugh", hands: { r: hand }, seed, tilt: d >= tap && d < tap + 4 ? 0.05 : 0, crouch });
      // palm faces the button: fingers point away from the shoulder
      palm(gg, hand[0], hand[1], Math.atan2(hand[1] - SY, hand[0] - SX) + Math.PI / 2, o.skin ?? SKIN);
      return;
    }
    const tu = Math.min(1, (d - tap - 12) / 5), bob = Math.sin((d - tap) / 4) * 4;
    const th: [number, number] = [300 + 175, 560 - 50 * tu + bob];
    bodyFront(p, o, { mode: "stand", facing: 0, expr: "grin", hands: { r: th }, seed, headTilt: -0.06, blink: d > tap + 26 && d < tap + 30 ? 1 : 0 });
    thumb(gg, th[0], th[1], o.skin ?? SKIN);
  });
  return <canvas ref={ref} width={CW} height={CH} style={{ position: "absolute", opacity: op * pop, transform: `${mir ? "scaleX(-1) " : ""}scale(${(0.85 + 0.15 * pop).toFixed(3)})`, transformOrigin: `${(OX + 300) * S}px 0`, filter: "drop-shadow(5px 0 0 #fffaf0) drop-shadow(-5px 0 0 #fffaf0) drop-shadow(0 5px 0 #fffaf0) drop-shadow(0 -5px 0 #fffaf0) drop-shadow(0 10px 0 rgba(18,12,22,0.45))", width: CW * S, height: CH * S, left: x - (OX + 300) * S, top: FEET - (OY + 975 + lift) * S }} />;
};

/** where the SMACK! burst goes (centre, screen px): never over the card's title, tagline, avatar or button text, never over
 *  the mascot's face, inside the frame and left of the Shorts' Like/Share column (right 16 %). First choice: just above the
 *  card's near end (open sky by the end-card rules; below YouTube's top band on a Short); else just under the card on the
 *  mascot's side, past his head (the open space between him and the main figure, who stands right of centre); else beside
 *  the card on the far side. Dec 14: it used to sit over "Town" in the title. */
export const smackSpot = (L: Lay, cs: number, P: Plan, sc: number) => {
  const { mir, W, H, k } = L, t = (x: number) => (mir ? -x : x);
  const w = 4.5 * 96 * sc, h = 1.25 * 96 * sc, m = 10 * k;
  const cardT = t(L.cardX), near = cardT - CARD_HW * cs * k, cTop = L.cardY - CARD_HH * cs * k, cBot = L.cardY + CARD_HH * cs * k + 14 * k * cs;
  const rightMax = mir ? W - m : 0.84 * W - m, topMin = L.W > L.H ? m : 0.196 * H;   // Shorts: below YouTube's top band
  const fits = (ct: number, cy: number) => {
    const sx = mir ? -ct : ct, l = sx - w / 2, r = sx + w / 2, tp = cy - h / 2, bt = cy + h / 2;
    if (l < m || r > rightMax || tp < topMin || bt > H - m) return false;
    const hl = mir ? -P.head.r : P.head.l, hr = mir ? -P.head.l : P.head.r;
    return !(l < hr + m && r > hl - m && tp < P.head.b + m && bt > P.head.t - m);
  };
  const x0 = Math.min(cardT, Math.max(near + 0.48 * 2 * CARD_HW * cs * k, P.head.r + m + w / 2));
  const tries: [number, number][] = [[near + m + w / 2, cTop - h / 2 - m], [x0, cBot + h / 2 + m], [cardT + CARD_HW * cs * k + m + w / 2, L.cardY], [x0, cBot + h / 2 + m + 0.08 * H]];
  for (const [ct, cy] of tries) if (fits(ct, cy)) return { x: mir ? -ct : ct, y: cy };
  return { x: mir ? -tries[0][0] : tries[0][0], y: tries[0][1] };
};

export const SubscribeTag: React.FC<Props> = ({ total, at, len = 96, tail = 8, top = 20, line = "a new paradox every day", outfit = MASCOT, seed = 41, mascot = true, name = "Paradox Town", badge, gap = 0, hold = false, feet, scale = 1, cardScale = 1, reach, mascotX, hop, popIn: _popIn, solid, quiet: _quiet, ripple: showRipple = true }) => {
  // Daniel, Dec 13 2026: on every video the mascot walks in from the edge and smacks Subscribe. `popIn` and `quiet`
  // (Lake Mead review 1, Clark review 1) took that away; both are now ignored. Kept in Props so older files still compile.
  // A card with no mascot (mascot={false}) stays still: nobody to smack the button.
  void _popIn; void _quiet;
  const popIn = false, quiet = !mascot;
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = layout(width, height, top, gap, feet, scale, cardScale, mascotX), k = L.k;
  // the arm is never longer than his normal (relaxed) arm, with or without `reach` (Dec 14 fix)
  const geo = measure(outfit, seed), cap = Math.min(geo.arm, reach ?? Infinity);
  const P = plan(L, cardScale, geo, cap);
  void hop;
  const start = at ?? (total ?? 0) - tail - len, d = f - start;
  if (d < 0 || d >= len) return null;

  const inU = interpolate(d, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const outU = hold ? 0 : interpolate(d, [len - 12, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const y = solid ? 0 : ((1 - inU) * 220 - outU * 160 + (d > 12 ? Math.sin(d / 9) * 5 : 0)) * k;
  const op = solid ? 1 : Math.min(1, d / 5) * (1 - outU);
  const sc = (solid ? 1 : 0.82 + 0.18 * inU) * k * cardScale;

  const TAP = SLAP_TAP;
  const subbed = !quiet && d >= TAP;
  const btnPop = !quiet && d >= TAP && d < TAP + 8 ? 1 + 0.16 * Math.sin(((d - TAP) / 8) * Math.PI) - (d < TAP + 2 ? 0.2 : 0) : 1;
  const ring = subbed && d < TAP + 22 ? 22 * Math.sin((d - TAP) * 1.3) * (1 - (d - TAP) / 22) : 0;
  const ripple = d - TAP;
  const shake = !quiet && d >= TAP && d < TAP + 6 ? Math.sin((d - TAP) * 3) * 10 * k * (1 - (d - TAP) / 6) : 0;
  const smack = !quiet && mascot && d >= TAP && d < TAP + 14;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <div style={{ position: "absolute", left: L.cardX, top: L.cardY, opacity: op, transform: `translate(-50%, -50%) translateY(${y}px) scale(${sc})` }}>
        <div style={{ width: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, background: "#fffaf0", border: `10px solid ${INK}`, borderRadius: 44, padding: "28px 34px 32px", boxShadow: `0 14px 0 rgba(18,12,22,0.55)`, fontFamily }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, alignSelf: "stretch" }}>
            <div style={{ width: 120, height: 120, flex: "0 0 120px", borderRadius: 60, border: `8px solid ${INK}`, overflow: "hidden", boxSizing: "border-box" }}>
              {badge ? <div style={{ width: "100%", height: "100%", background: INK, color: "#fffaf0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 50, letterSpacing: 1 }}>{badge}</div>
                : <Img src={staticFile("brand/avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontWeight: 900, fontSize: Math.min(64, Math.round(860 / name.length)), color: INK, lineHeight: 1, whiteSpace: "nowrap" }}>{name}</div>
              <div style={{ fontWeight: 700, fontSize: 34, color: "#6b5d63", lineHeight: 1.1, whiteSpace: "nowrap" }}>{line}</div>
            </div>
          </div>
          <div style={{ position: "relative", transform: `scale(${btnPop})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: subbed ? "#d9d4cf" : RED, color: subbed ? INK : "#fff", border: `9px solid ${INK}`, borderRadius: 999, padding: subbed ? "16px 40px 16px 30px" : "18px 64px", fontWeight: 900, fontSize: 58, letterSpacing: 2, boxShadow: `0 8px 0 rgba(18,12,22,0.45)` }}>
              {subbed ? <Bell ring={ring} /> : null}
              {subbed ? "SUBSCRIBED" : "SUBSCRIBE"}
            </div>
            {!quiet && showRipple && ripple >= 0 && ripple < 14 ? (
              <div style={{ position: "absolute", left: "50%", top: "50%", width: 60 + ripple * 30, height: 60 + ripple * 30, borderRadius: "50%", border: `8px solid ${RED}`, opacity: 1 - ripple / 14, transform: "translate(-50%, -50%)" }} />
            ) : null}
          </div>
        </div>
      </div>
      {mascot ? <Mascot d={d} tap={TAP} P={P} g={geo} cap={cap} o={outfit} seed={seed} op={op} L={L} popIn={popIn} solid={solid} quiet={quiet} /> : null}
      {smack ? (() => {
        const sc = 0.8 * k, at = smackSpot(L, cardScale, P, sc);
        return <div style={{ position: "absolute", left: at.x, top: at.y, opacity: op, transform: `translate(-50%, -50%) rotate(${L.mir ? 8 : -8}deg) scale(${((0.6 + 0.4 * Math.min(1, (d - TAP) / 3)) * sc).toFixed(3)})`, fontFamily, fontWeight: 900, fontSize: 96, color: "#ffd23a", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", letterSpacing: 2, whiteSpace: "nowrap" }}>SMACK!</div>;
      })() : null}
    </AbsoluteFill>
  );
};
