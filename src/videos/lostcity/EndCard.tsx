// The Lost City's own copy of the shared subscribe end card (shared/SubscribeTag.tsx, left untouched while another thread fixes
// it), with the walk-in Daniel asked for on Dec 13 ("the character is not walking into the screen and smacking the subscribe
// button like it's supposed to"): `walkIn` makes the mascot walk TOWARD THE CAMERA from further back in the picture (front view,
// a marching step, growing as he comes), stop beside the card, raise his arm and smack SUBSCRIBE, which presses in and flips to
// SUBSCRIBED with the bell. Exported under the shared name so scripts/slap_times.py finds `<SubscribeTag` and mixes the slap in
// 70 frames before the end (len 104, tail 0: the smack lands at d = 34 = 70 frames before the end).
// Original header: Subscribe end card for Paradox Town Shorts (Daniel, Nov 16 2026). No voice line, so the loop survives.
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
import { MASCOT } from "../shared/SubscribeTag";

const { fontFamily } = loadFont("normal", { weights: ["900", "700"], subsets: ["latin"] });
const INK = "#120c16";
const RED = "#e0332e";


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
  reach?: number;     // the mascot's longest arm, design units (about 280 = 0.6 m). A button further off than that is reached with a
                     // jump: he springs up as he winds up, smacks it, and lands. Default: no limit, the arm stretches to the button as
                     // in every earlier Short (Sinks review 6: with the card high and the mascot at 57 %, a stick arm as long as his body)
  /** the mascot appears in place (a quick fade and grow) instead of walking in from the frame edge, so he is never half in
   *  frame (Lake Mead review: half the walker at the left edge read as cut off) */
  popIn?: boolean;
  hop?: boolean;      // with `reach`: a quick hop for the button (crouch with bent knees, spring up, smack it at the top, drop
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
  /** walk toward the camera: [start x %, start feet %, start size (fraction of the final)] (Lost City, Dec 13) */
  walkIn?: [number, number, number];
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
type Lay = { W: number; H: number; k: number; cardX: number; cardY: number; S: number; CX: number; FEET: number; mir: boolean; cs: number };
const layout = (W: number, H: number, top: number, gap = 0, feet?: number, scale = 1, cs = 1, mx?: number): Lay => {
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

const Mascot: React.FC<{ d: number; tap: number; slapAt: [number, number]; o: Outfit; seed: number; op: number; L: Lay; reach?: number; hop?: boolean; popIn?: boolean; solid?: boolean; quiet?: boolean; walkIn?: [number, number, number] }> = ({ d, tap, slapAt, o, seed, op, L, reach, hop, popIn, solid, quiet, walkIn }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { S, CX, FEET, mir, W } = L;
  // with a reach: how high he jumps (design units) so the button is within one arm of his shoulder, and how far up he is now
  const SX = 380, SY = 600, btx = 300 + (mir ? CX - slapAt[0] : slapAt[0] - CX) / S, bty = 975 + (slapAt[1] - FEET) / S;
  const need = reach === undefined || quiet ? 0 : Math.max(0, SY - bty - Math.sqrt(Math.max(0, reach * reach - (btx - SX) * (btx - SX))) + 10);
  // the hop: 6 frames up (fast, slowing to the top), the smack at the top, 6 frames down (falling faster), then the landing
  const UP = 6, DN = 6;
  const hopLift = d < tap - UP ? 0 : d <= tap ? Easing.out(Easing.quad)((d - (tap - UP)) / UP) : d < tap + DN ? 1 - Easing.in(Easing.quad)((d - tap) / DN) : 0;
  const crouch = !hop || need <= 0 ? 0 : d < 24 ? 0 : d < tap - UP ? interpolate(d, [24, tap - UP], [0, 1], { extrapolateRight: "clamp" }) : d < tap + DN ? 0.45 : d < tap + DN + 5 ? 1 - (d - tap - DN) / 5 : 0;
  const lift = hop ? need * hopLift : need * (d < 24 ? 0 : d < tap - 3 ? interpolate(d, [24, tap - 3], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) : d < tap + 6 ? 1 : Math.max(0, 1 - Easing.in(Easing.quad)((d - tap - 6) / 6)));
  const walkU = interpolate(d, [4, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // walking toward the camera: from a small figure further back (higher on the ground) to his spot beside the card, growing
  const WK = 26, wu = walkIn ? Easing.inOut(Easing.quad)(Math.min(1, d / WK)) : 1;
  const x = walkIn ? (walkIn[0] / 100) * W + (CX - (walkIn[0] / 100) * W) * wu : popIn ? CX : interpolate(walkU, [0, 1], [mir ? W + 260 * L.k : -260, CX], { easing: Easing.out(Easing.quad) });
  const feetY = walkIn ? (walkIn[1] / 100) * L.H + (FEET - (walkIn[1] / 100) * L.H) * wu : FEET, grow = walkIn ? walkIn[2] + (1 - walkIn[2]) * wu : 1;
  const walking = walkIn ? d < WK : !popIn && d < 24;
  const pop = solid ? 1 : popIn ? interpolate(d, [4, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const g = c.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH);
    g.translate(OX, OY);
    const p = new Pen(g);
    if (quiet) { bodyFront(p, o, { mode: "stand", facing: 0, expr: "smile", hands: { l: [284, 640], r: [316, 640] }, seed, headTilt: 0.04 }); return; }
    if (walking && walkIn) { bodyFront(p, o, { mode: "march", phase: (d / 9) % 1, facing: 0, expr: "grin", seed }); return; }
    if (walking) { bodySide(p, o, { phase: (d / 7.5) % 1, mode: "march", expr: "grin", seed }); return; }
    const tx = btx, ty = bty + lift;   // the button, in design units (relative to him, up in the air when he jumps)
    if (d < tap + 12) {
      // the wind-up: above the button, or with a reach, one arm's length from the shoulder, up and back from the button
      const ba = Math.atan2(ty - SY, tx - SX) - 0.45, up: [number, number] = reach === undefined ? [tx + 30, ty - 170] : [SX + 0.95 * reach * Math.cos(ba), SY + 0.95 * reach * Math.sin(ba)];
      let hand: [number, number];
      if (d < tap - 3) { const k = interpolate(d, [walkIn ? WK : 24, tap - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }); hand = [420 + (up[0] - 420) * k, 640 + (up[1] - 640) * k]; }
      else if (d < tap) { const k = (d - (tap - 3)) / 3; hand = [up[0] + (tx - up[0]) * k, up[1] + (ty - up[1]) * k]; }
      else hand = [tx, ty];
      // with a reach, the arm is never longer than that at any frame: as he lands after the smack the hand comes away from the
      // button with him (Sinks review 7: held on the button while he dropped, the arm stretched to two thirds of his height)
      if (reach !== undefined) { const ax = hand[0] - SX, ay = hand[1] - SY, al = Math.hypot(ax, ay); if (al > reach) hand = [SX + (ax / al) * reach, SY + (ay / al) * reach]; }
      bodyFront(p, o, { mode: "stand", facing: 1, expr: d < tap ? (hop ? "grin" : "stern") : "laugh", hands: { r: hand }, seed, tilt: d >= tap && d < tap + 4 ? 0.05 : 0, crouch });
      // palm faces the button: fingers point away from the shoulder
      const sx = 380, sy = 600, ang = Math.atan2(hand[1] - sy, hand[0] - sx) + Math.PI / 2;
      palm(g, hand[0], hand[1], ang, o.skin ?? SKIN);
      return;
    }
    const tu = Math.min(1, (d - tap - 12) / 5), bob = Math.sin((d - tap) / 4) * 4;
    const th: [number, number] = [300 + 175, 560 - 50 * tu + bob];
    bodyFront(p, o, { mode: "stand", facing: 0, expr: "grin", hands: { r: th }, seed, headTilt: -0.06, blink: d > tap + 26 && d < tap + 30 ? 1 : 0 });
    thumb(g, th[0], th[1], o.skin ?? SKIN);
  });
  return <canvas ref={ref} width={CW} height={CH} style={{ position: "absolute", opacity: op * pop, transform: `${mir ? "scaleX(-1) " : ""}scale(${(0.85 + 0.15 * pop).toFixed(3)})`, transformOrigin: `${(OX + 300) * S * grow}px 0`, filter: "drop-shadow(5px 0 0 #fffaf0) drop-shadow(-5px 0 0 #fffaf0) drop-shadow(0 5px 0 #fffaf0) drop-shadow(0 -5px 0 #fffaf0) drop-shadow(0 10px 0 rgba(18,12,22,0.45))", width: CW * S * grow, height: CH * S * grow, left: x - (OX + 300) * S * grow, top: feetY - (OY + 975 + lift) * S * grow }} />;
};

export const SubscribeTag: React.FC<Props> = ({ total, at, len = 96, tail = 8, top = 20, line = "a new paradox every day", outfit = MASCOT, seed = 41, mascot = true, name = "Paradox Town", badge, gap = 0, hold = false, feet, scale = 1, cardScale = 1, reach, mascotX, hop, popIn, solid, quiet, walkIn }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = layout(width, height, top, gap, feet, scale, cardScale, mascotX), k = L.k;
  const start = at ?? (total ?? 0) - tail - len, d = f - start;
  if (d < 0 || d >= len) return null;

  const inU = interpolate(d, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const outU = hold ? 0 : interpolate(d, [len - 12, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const y = solid ? 0 : ((1 - inU) * 220 - outU * 160 + (d > 12 ? Math.sin(d / 9) * 5 : 0)) * k;
  const op = solid ? 1 : Math.min(1, d / 5) * (1 - outU);
  const sc = (solid ? 1 : 0.82 + 0.18 * inU) * k * cardScale;

  const TAP = SLAP_TAP;
  const subbed = !quiet && d >= TAP;
  const btnPop = !quiet && d >= TAP && d < TAP + 8 ? 1 + 0.16 * Math.sin(((d - TAP) / 8) * Math.PI) - (d < TAP + 3 ? 0.2 : 0) : 1;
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
            {!quiet && ripple >= 0 && ripple < 14 ? (
              <div style={{ position: "absolute", left: "50%", top: "50%", width: 60 + ripple * 30, height: 60 + ripple * 30, borderRadius: "50%", border: `8px solid ${RED}`, opacity: 1 - ripple / 14, transform: "translate(-50%, -50%)" }} />
            ) : null}
          </div>
        </div>
      </div>
      {mascot ? <Mascot d={d} tap={TAP} slapAt={[L.cardX + (reach === undefined ? 0 : (L.mir ? 210 : -210) * k * cardScale), L.cardY + 69 * k * cardScale]} o={outfit} seed={seed} op={op} L={L} reach={reach} hop={hop} popIn={popIn} solid={solid} quiet={quiet} walkIn={walkIn} /> : null}
      {smack ? (
        <div style={{ position: "absolute", left: L.cardX + (L.mir ? -540 : 250) * k * cardScale, top: L.cardY + (L.mir ? -20 : 69 - 130) * k * cardScale, opacity: op, transform: `translate(-50%, -50%) rotate(${L.mir ? -12 : 12}deg) scale(${(0.6 + 0.6 * Math.min(1, (d - TAP) / 3)) * k})`, fontFamily, fontWeight: 900, fontSize: 96, color: "#ffd23a", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", letterSpacing: 2 }}>SMACK!</div>
      ) : null}
    </AbsoluteFill>
  );
};
