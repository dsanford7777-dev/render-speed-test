// Lt. Francis C. Anderson: twice into the sea and survived, then lost over North Korea, 1953 (Paradox Town Short).
// One persistent 3D canvas (View3D), name tags, captions. Voice: public/anderson/voice.mp3.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { View3D, useKit } from "./View3D";
import { shotAt, ITEMS, SUB } from "./story";
import { TOTAL } from "./timeline";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";

export const ANDERSON_FRAMES = TOTAL;
const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const INK = "#120c16";

const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const all = useMemo(ITEMS, []);
  return (
    <AbsoluteFill>
      {all.filter((i) => f >= i.f0 && f < i.f1).map((i) => {
        const d = f - i.f0, u = Math.min(1, d / 4), n = i.text.length;
        // fit every label inside the 1080 px width (stamps carry a border and padding, calls a thick outline)
        // stamps slam in from 1.4x, so they are sized to stay inside the frame even at the start of the slam
        const fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
        const sc = i.kind === "stamp" ? 1.4 - 0.4 * u + (d >= 4 && d < 8 ? 0.04 * Math.sin((d - 4) * 1.6) : 0) : i.noPop ? 1 : 0.3 + 0.7 * u + 0.14 * Math.sin(Math.min(1, d / 9) * Math.PI);
        const base: React.CSSProperties = {
          position: "absolute", left: `${i.x ?? 50}%`, top: `${i.y}%`, transform: `translate(-50%, -50%) rotate(${i.rot ?? 0}deg) scale(${sc})`,
          fontFamily, fontWeight: 900, textAlign: "center", whiteSpace: "nowrap", opacity: i.kind === "stamp" ? Math.min(1, 0.4 + 0.6 * u) : 1,
        };
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "18px 46px 22px", border: `14px solid ${INK}`, borderRadius: 26, letterSpacing: 4, boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>{i.text}
            {i.strike ? <div style={{ position: "absolute", left: 22, right: 22, top: "50%", height: 16, marginTop: -8, background: INK, borderRadius: 8, transform: `rotate(-8deg) scaleX(${Math.min(1, Math.max(0, (d - 6) / 6))})`, transformOrigin: "left center" }} /> : null}</div>
        );
        if (i.kind === "pill") return (
          <div key={i.key} style={{ ...base, background: "#ffffff", border: `10px solid ${INK}`, borderRadius: 60, padding: "14px 44px 16px", boxShadow: `0 10px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: Math.min(SUB, 860 / (i.sub.length * 0.74)), lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
            {i.tail ? <div style={{ position: "absolute", left: "50%", bottom: -6 - (i.tailPx ?? 38), transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `${i.tailPx ?? 38}px solid ${INK}` }} /> : null}
          </div>
        );
        return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg ?? "#ffffff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 rgba(18,12,22,0.55)`, letterSpacing: 2 }}>{i.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** an imagined picture (what he feared, not what happened): a pale thought-cloud border of scallops round the whole frame and a soft white glow inside it */
const DREAM = (() => {
  const W = 1080, H = 1920, r = 50, step = 92, pts: [number, number][] = [];
  for (let x = 0; x <= W; x += step) { pts.push([x, 14], [x, H - 14]); }
  for (let y = step; y < H; y += step) { pts.push([14, y], [W - 14, y]); }
  return pts.map(([x, y]) => ({ x: x + ((y * 7) % 11) - 5, y: y + ((x * 5) % 9) - 4, r: r + ((x + y) % 5) * 3 }));
})();
const Dream: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ boxShadow: "inset 0 0 150px 70px rgba(236,240,255,0.55)" }} />
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {DREAM.map((c, i) => <circle key={`o${i}`} cx={c.x} cy={c.y} r={c.r} fill="#f3f6ff" stroke={INK} strokeWidth={12} />)}
      {DREAM.map((c, i) => <circle key={`i${i}`} cx={c.x} cy={c.y} r={c.r - 1} fill="#f3f6ff" />)}
    </svg>
  </AbsoluteFill>
);

export const Anderson: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      {shotAt(f).g === "feared" ? <Dream /> : null}
      <Overlays />
      <Captions />
      <SubscribeTag total={TOTAL} top={34} cardScale={0.86} feet={49.5} scale={0.9} tail={0} len={100} hold reach={280} mascotX={11} hop solid />
      {voice ? <Audio src={staticFile("anderson/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
