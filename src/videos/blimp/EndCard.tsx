// The blimp Short's subscribe end card (Daniel, Dec 13 2026, rule (d): "the character walks into the screen and smacks the
// subscribe button"). The shared card (shared/SubscribeTag.tsx) only pops the mascot in beside it, so this Short has its own,
// in its own folder (another thread is fixing the shared code): the card is in place from its first frame; the red-cap mascot
// walks up the beach TOWARD the camera (small and far at first, growing as he comes, a front-on walk with swinging arms and
// legs), stops under the card, crouches, hops and SMACKS the red SUBSCRIBE button with his palm: the button presses in, a ring
// ripples out, it flips to grey SUBSCRIBED with a ringing bell; he lands and gives a thumbs up to the end.
// The render's slap sound lands 70 frames before the end (scripts/slap_times.py: SLAP_FROM_END), so the smack is at len - 70.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Pen, bodyFront, Outfit, SKIN, INK as TOON_INK } from "../bridge/toon";
import { MASCOT } from "../shared/SubscribeTag";

const { fontFamily } = loadFont("normal", { weights: ["900", "700"], subsets: ["latin"] });
const INK = "#120c16", RED = "#e0332e";
const W = 1080, H = 1920, CW = 900, CH = 1100, OX = 150, OY = 60;
const SLAP_FROM_END = 70;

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
  g.restore();
};
const palm = (g: CanvasRenderingContext2D, x: number, y: number, ang: number, skin: string) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineWidth = 9; g.strokeStyle = TOON_INK; g.lineJoin = "round"; g.fillStyle = skin;
  for (const [fx, fy, r] of [[-26, -40, 0.25], [-9, -48, 0.08], [9, -48, -0.08], [26, -40, -0.25]] as const) { g.save(); g.translate(fx, fy); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  g.save(); g.translate(-40, -4); g.rotate(-0.9); g.beginPath(); g.ellipse(0, 0, 11, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.ellipse(0, -8, 38, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
};

type Props = { total: number; len?: number; top?: number; cardScale?: number; scale?: number;
  /** where he starts (far up the beach) and stops (under the card): x % of width, feet % of height */
  from?: [number, number]; to?: [number, number]; fromScale?: number; outfit?: Outfit; seed?: number };

/** the walk-in and the smack, as numbers (also used by the stills check) */
export const endCardPlan = (len = 108) => { const tap = len - SLAP_FROM_END, walkEnd = tap - 14; return { tap, walkEnd }; };

export const SubscribeTagWalk: React.FC<Props> = ({ total, len = 108, top = 30, cardScale = 0.84, scale = 0.95, from = [47, 51], to = [37, 71], fromScale = 0.34, outfit = MASCOT, seed = 41 }) => {
  const f = useCurrentFrame(), start = total - len, d = f - start;
  const ref = useRef<HTMLCanvasElement>(null);
  const { tap, walkEnd } = endCardPlan(len);
  const cs = cardScale, cardX = W / 2 + 60, cardY = (top / 100) * H;
  const btn: [number, number] = [cardX - 150 * cs, cardY + 69 * cs]; // where his palm lands: the button's left half
  // the walk toward the camera: depth eases in (he slows as he arrives), his size grows with it
  const wu = Easing.out(Easing.quad)(Math.min(1, Math.max(0, d / walkEnd)));
  const S1 = 0.75 * scale, S = S1 * (fromScale + (1 - fromScale) * wu);
  const CX = ((from[0] + (to[0] - from[0]) * wu) / 100) * W, FEET = ((from[1] + (to[1] - from[1]) * wu) / 100) * H;
  // the hop: how high he must spring so the button is within one arm (reach) of his shoulder
  const reach = 280, SX = 380, SY = 600;
  const btx = 300 + (btn[0] - CX) / S1, bty = 975 + (btn[1] - ((to[1] / 100) * H)) / S1;
  const need = Math.max(0, SY - bty - Math.sqrt(Math.max(0, reach * reach - (btx - SX) * (btx - SX))) + 10);
  const UP = 6, DN = 6;
  const hop = d < tap - UP ? 0 : d <= tap ? Easing.out(Easing.quad)((d - (tap - UP)) / UP) : d < tap + DN ? 1 - Easing.in(Easing.quad)((d - tap) / DN) : 0;
  const lift = need * hop;
  const crouch = d < walkEnd + 2 ? 0 : d < tap - UP ? interpolate(d, [walkEnd + 2, tap - UP], [0, 1], { extrapolateRight: "clamp" }) : d < tap + DN ? 0.45 : d < tap + DN + 5 ? 1 - (d - tap - DN) / 5 : 0;
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return; const g = c.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.translate(OX, OY);
    const p = new Pen(g);
    if (d < walkEnd) { bodyFront(p, outfit, { mode: "march", phase: ((d / 8) % 1), expr: "grin", seed, facing: 0 }); return; }
    const tx = btx, ty = bty + lift;
    if (d < tap + 12) {
      const ba = Math.atan2(ty - SY, tx - SX) - 0.45, up: [number, number] = [SX + 0.95 * reach * Math.cos(ba), SY + 0.95 * reach * Math.sin(ba)];
      let hand: [number, number];
      if (d < tap - 3) { const k = interpolate(d, [walkEnd, tap - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }); hand = [420 + (up[0] - 420) * k, 640 + (up[1] - 640) * k]; }
      else if (d < tap) { const k = (d - (tap - 3)) / 3; hand = [up[0] + (tx - up[0]) * k, up[1] + (ty - up[1]) * k]; }
      else hand = [tx, ty];
      const ax = hand[0] - SX, ay = hand[1] - SY, al = Math.hypot(ax, ay); if (al > reach) hand = [SX + (ax / al) * reach, SY + (ay / al) * reach];
      bodyFront(p, outfit, { mode: "stand", facing: 1, expr: d < tap ? "grin" : "laugh", hands: { r: hand }, seed, tilt: d >= tap && d < tap + 4 ? 0.05 : 0, crouch });
      palm(g, hand[0], hand[1], Math.atan2(hand[1] - SY, hand[0] - SX) + Math.PI / 2, outfit.skin ?? SKIN);
      return;
    }
    const tu = Math.min(1, (d - tap - 12) / 5), bob = Math.sin((d - tap) / 4) * 4, th: [number, number] = [475, 560 - 50 * tu + bob];
    bodyFront(p, outfit, { mode: "stand", facing: 0, expr: "grin", hands: { r: th }, seed, headTilt: -0.06 });
    thumb(g, th[0], th[1], outfit.skin ?? SKIN);
  });
  if (d < 0 || d >= len) return null;
  const subbed = d >= tap, ring = subbed && d < tap + 22 ? 22 * Math.sin((d - tap) * 1.3) * (1 - (d - tap) / 22) : 0, ripple = d - tap;
  // the button presses in under his palm, then springs back up a touch bigger
  const btnPop = d >= tap && d < tap + 8 ? (d < tap + 2 ? 0.86 : 1 + 0.12 * Math.sin(((d - tap - 2) / 6) * Math.PI)) : 1;
  const shake = d >= tap && d < tap + 6 ? Math.sin((d - tap) * 3) * 8 * (1 - (d - tap) / 6) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: cardX + shake, top: cardY + shake * 0.4, transform: `translate(-50%, -50%) scale(${cs})` }}>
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
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: subbed ? "#d9d4cf" : RED, color: subbed ? INK : "#fff", border: `9px solid ${INK}`, borderRadius: 999, padding: subbed ? "16px 40px 16px 30px" : "18px 64px", fontWeight: 900, fontSize: 58, letterSpacing: 2, boxShadow: d >= tap && d < tap + 2 ? "0 2px 0 rgba(18,12,22,0.45)" : `0 8px 0 rgba(18,12,22,0.45)` }}>
              {subbed ? <Bell ring={ring} /> : null}{subbed ? "SUBSCRIBED" : "SUBSCRIBE"}
            </div>
            {ripple >= 0 && ripple < 14 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 60 + ripple * 30, height: 60 + ripple * 30, borderRadius: "50%", border: `8px solid ${RED}`, opacity: 1 - ripple / 14, transform: "translate(-50%, -50%)" }} /> : null}
          </div>
        </div>
      </div>
      {/* his shadow on the sand, under his feet (it stays on the ground while he hops) */}
      <div style={{ position: "absolute", left: CX - 150 * S, top: FEET - 20 * S, width: 300 * S, height: 40 * S, borderRadius: "50%", background: "rgba(40,30,20,0.32)", transform: `scale(${1 - 0.3 * hop})` }} />
      <canvas ref={ref} width={CW} height={CH} style={{ position: "absolute", width: CW * S, height: CH * S, left: CX - (OX + 300) * S, top: FEET - (OY + 975 + lift) * S,
        filter: "drop-shadow(5px 0 0 #fffaf0) drop-shadow(-5px 0 0 #fffaf0) drop-shadow(0 5px 0 #fffaf0) drop-shadow(0 -5px 0 #fffaf0) drop-shadow(0 10px 0 rgba(18,12,22,0.45))" }} />
      {d >= tap && d < tap + 14 ? (
        <div style={{ position: "absolute", left: btn[0] - 40, top: btn[1] - 150, transform: `translate(-50%, -50%) rotate(-12deg) scale(${0.6 + 0.6 * Math.min(1, (d - tap) / 3)})`, fontFamily, fontWeight: 900, fontSize: 96, color: "#ffd23a", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", letterSpacing: 2 }}>SMACK!</div>
      ) : null}
    </AbsoluteFill>
  );
};
