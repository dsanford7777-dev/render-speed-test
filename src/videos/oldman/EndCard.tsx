// The Old Man Short's end card (Daniel, Dec 13 2026, rule 4: "the mascot must WALK IN TOWARD THE SCREEN AND SMACK THE SUBSCRIBE
// BUTTON"; contact review 1, faults 44-46). The shared card (shared/SubscribeTag.tsx) only walks him in from the side or pops him
// in, and another thread is changing it, so this folder has its own: the card (the shared look) sits right of centre; the
// mascot starts small and far off in the scene behind it and walks straight toward the camera, growing as he comes, stops
// left of the card with his feet at about 57 %, raises his arm and smacks the button within one arm's reach (SMACK!, a shake,
// a ripple, the button flips to grey SUBSCRIBED with a ringing bell), then grins and gives a thumbs up to the last frame.
// Timing matches the shared card on a Short (len 96, tail 8, the hit 34 frames in = 70 frames before the end), so the render
// workflow's slap sound (scripts/slap_times.py finds "<SubscribeTag" in this folder) lands on the hit.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Pen, bodyFront, Outfit, SKIN, INK as TOON_INK } from "../bridge/toon";
import { MASCOT } from "../shared/SubscribeTag";

const { fontFamily } = loadFont("normal", { weights: ["900", "700"], subsets: ["latin"] });
const INK = "#120c16", RED = "#e0332e";
export const LEN = 96, TAIL = 8, TAP = 34, WALK = 22;
/** the layout (1080 x 1920): the card's middle, its scale; the mascot's spot (his middle x, his feet y), his size; the arm */
export const CARD = { x: 610, y: 0.36 * 1920, s: 0.86 };
export const MAS = { x: 150, feet: 0.57 * 1920, S: 0.75, reach: 290 };
/** the button's left part, where his palm lands (px) */
const HIT: [number, number] = [CARD.x - 195, CARD.y + 69 * CARD.s];
const CW = 900, CH = 1100, OX = 150, OY = 60;

const Bell: React.FC<{ ring: number }> = ({ ring }) => (
  <svg width={64} height={64} viewBox="0 0 24 24" style={{ transform: `rotate(${ring}deg)`, transformOrigin: "50% 15%" }}>
    <path d="M12 2a1.5 1.5 0 0 1 1.5 1.5v.6A6.5 6.5 0 0 1 18.5 10.5v4.2l1.8 2.3H3.7l1.8-2.3v-4.2A6.5 6.5 0 0 1 10.5 4.1v-.6A1.5 1.5 0 0 1 12 2z" fill={INK} />
    <path d="M9.5 19h5a2.5 2.5 0 0 1-5 0z" fill={INK} />
  </svg>
);
const thumb = (g: CanvasRenderingContext2D, x: number, y: number, skin: string) => {
  g.save(); g.translate(x, y); g.lineWidth = 10; g.strokeStyle = TOON_INK; g.lineJoin = "round"; g.fillStyle = skin;
  g.beginPath(); g.ellipse(-4, -54, 15, 34, -0.12, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-34, -26, 64, 58, 20); g.fill(); g.stroke();
  g.lineWidth = 6; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-30, -10 + k * 15); g.lineTo(4, -10 + k * 15); g.stroke(); }
  g.restore(); };
const palm = (g: CanvasRenderingContext2D, x: number, y: number, ang: number, skin: string) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineWidth = 9; g.strokeStyle = TOON_INK; g.lineJoin = "round"; g.fillStyle = skin;
  for (const [fx, fy, r] of [[-26, -40, 0.25], [-9, -48, 0.08], [9, -48, -0.08], [26, -40, -0.25]] as const) { g.save(); g.translate(fx, fy); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  g.save(); g.translate(-40, -4); g.rotate(-0.9); g.beginPath(); g.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.ellipse(0, -8, 38, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); };

/** where he is at card frame d: his middle x, feet y (px) and size (S, design units to px) */
export const masAt = (d: number) => { const u = Easing.out(Easing.quad)(Math.min(1, Math.max(0, d / WALK)));
  return { x: MAS.x + 120 * (1 - u), feet: MAS.feet - 0.08 * 1920 * (1 - u), S: MAS.S * (0.42 + 0.58 * u) }; };

const Mascot: React.FC<{ d: number; o: Outfit; seed: number }> = ({ d, o, seed }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { x, feet, S } = masAt(d);
  const SX = 380, SY = 600, btx = 300 + (HIT[0] - MAS.x) / MAS.S, bty = 975 + (HIT[1] - MAS.feet) / MAS.S;
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const g = c.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.translate(OX, OY);
    const p = new Pen(g);
    // walking straight at the camera: the front view's march, a cheerful face
    if (d < WALK) { bodyFront(p, o, { mode: "march", phase: Math.round(((d / 7.5) % 1) * 12) / 12, expr: "grin", seed, facing: 0 }); return; }
    if (d < TAP + 12) {
      // the wind-up: the hand rises up and back from the button, one arm's length from the shoulder, then swings onto it
      const ba = Math.atan2(bty - SY, btx - SX) - 0.5, up: [number, number] = [SX + 0.95 * MAS.reach * Math.cos(ba), SY + 0.95 * MAS.reach * Math.sin(ba)];
      let hand: [number, number];
      if (d < TAP - 3) { const k = interpolate(d, [WALK, TAP - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }); hand = [420 + (up[0] - 420) * k, 640 + (up[1] - 640) * k]; }
      else if (d < TAP) { const k = (d - (TAP - 3)) / 3; hand = [up[0] + (btx - up[0]) * k, up[1] + (bty - up[1]) * k]; }
      else hand = [btx, bty];
      const ax = hand[0] - SX, ay = hand[1] - SY, al = Math.hypot(ax, ay); if (al > MAS.reach) hand = [SX + (ax / al) * MAS.reach, SY + (ay / al) * MAS.reach];
      bodyFront(p, o, { mode: "stand", facing: 1, expr: d < TAP ? "grin" : "laugh", hands: { r: hand }, seed, tilt: d >= TAP && d < TAP + 4 ? 0.05 : 0 });
      palm(g, hand[0], hand[1], Math.atan2(hand[1] - SY, hand[0] - SX) + Math.PI / 2, o.skin ?? SKIN); return; }
    const tu = Math.min(1, (d - TAP - 12) / 5), bob = Math.sin((d - TAP) / 4) * 4, th: [number, number] = [475, 560 - 50 * tu + bob];
    bodyFront(p, o, { mode: "stand", facing: 0, expr: "grin", hands: { r: th }, seed, headTilt: -0.06 });
    thumb(g, th[0], th[1], o.skin ?? SKIN);
  });
  return <canvas ref={ref} width={CW} height={CH} style={{ position: "absolute", filter: "drop-shadow(5px 0 0 #fffaf0) drop-shadow(-5px 0 0 #fffaf0) drop-shadow(0 5px 0 #fffaf0) drop-shadow(0 -5px 0 #fffaf0) drop-shadow(0 10px 0 rgba(18,12,22,0.45))",
    width: CW * S, height: CH * S, left: x - (OX + 300) * S, top: feet - (OY + 975) * S }} />;
};

/** the end card: `<SubscribeTag total={TOTAL} />` as the last child of the Short's root (same name as the shared card, so the
 *  render's slap sound is mixed in on the hit) */
export const SubscribeTag: React.FC<{ total: number; outfit?: Outfit; seed?: number }> = ({ total, outfit = MASCOT, seed = 41 }) => {
  const f = useCurrentFrame(), d = f - (total - TAIL - LEN);
  if (d < 0) return null;
  const subbed = d >= TAP, btnPop = d >= TAP && d < TAP + 8 ? 1 + 0.16 * Math.sin(((d - TAP) / 8) * Math.PI) - (d < TAP + 2 ? 0.2 : 0) : 1;
  const ring = subbed && d < TAP + 22 ? 22 * Math.sin((d - TAP) * 1.3) * (1 - (d - TAP) / 22) : 0, ripple = d - TAP;
  const shake = d >= TAP && d < TAP + 6 ? Math.sin((d - TAP) * 3) * 10 * (1 - (d - TAP) / 6) : 0, smack = d >= TAP && d < TAP + 14;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, transform: `translate(-50%, -50%) scale(${CARD.s})` }}>
        <div style={{ width: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, background: "#fffaf0", border: `10px solid ${INK}`, borderRadius: 44, padding: "28px 34px 32px", boxShadow: `0 14px 0 rgba(18,12,22,0.55)`, fontFamily }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, alignSelf: "stretch" }}>
            <div style={{ width: 120, height: 120, flex: "0 0 120px", borderRadius: 60, border: `8px solid ${INK}`, overflow: "hidden", boxSizing: "border-box" }}>
              <Img src={staticFile("brand/avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1, whiteSpace: "nowrap" }}>Paradox Town</div>
              <div style={{ fontWeight: 700, fontSize: 34, color: "#6b5d63", lineHeight: 1.1, whiteSpace: "nowrap" }}>a new paradox every day</div>
            </div>
          </div>
          <div style={{ position: "relative", transform: `scale(${btnPop})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: subbed ? "#d9d4cf" : RED, color: subbed ? INK : "#fff", border: `9px solid ${INK}`, borderRadius: 999, padding: subbed ? "16px 40px 16px 30px" : "18px 64px", fontWeight: 900, fontSize: 58, letterSpacing: 2, boxShadow: `0 8px 0 rgba(18,12,22,0.45)` }}>
              {subbed ? <Bell ring={ring} /> : null}{subbed ? "SUBSCRIBED" : "SUBSCRIBE"}
            </div>
            {ripple >= 0 && ripple < 14 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 60 + ripple * 30, height: 60 + ripple * 30, borderRadius: "50%", border: `8px solid ${RED}`, opacity: 1 - ripple / 14, transform: "translate(-50%, -50%)" }} /> : null}
          </div>
        </div>
      </div>
      <Mascot d={d} o={outfit} seed={seed} />
      {smack ? <div style={{ position: "absolute", left: CARD.x + 250 * CARD.s, top: CARD.y - 60 * CARD.s, transform: `translate(-50%, -50%) rotate(12deg) scale(${0.6 + 0.6 * Math.min(1, (d - TAP) / 3)})`, fontFamily, fontWeight: 900, fontSize: 96, color: "#ffd23a", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", letterSpacing: 2 }}>SMACK!</div> : null}
    </AbsoluteFill>
  );
};
