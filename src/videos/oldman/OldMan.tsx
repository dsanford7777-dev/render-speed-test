// "FDNY, not NYFD" (Paradox Town Short): why the letters run Fire Department first and City second (the 1798 legal name,
// the 1865 M.F.D., the 1870 Tweed Charter). One persistent 3D canvas (View3D), name tags, captions. Voice: public/oldman/voice.mp3.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { View3D, useKit } from "./View3D";
import { shotAt, ITEMS, SUB, HALF_CARD } from "./story";
import { TOTAL } from "./timeline";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";

export const OLDMAN_FRAMES = TOTAL;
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
            {i.sub ? <div style={{ fontSize: SUB, lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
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

/** "Half of that is true.": a card split down the middle over the old fireman, the left half green with a tick, the right half
 *  red with a cross (no words); it drops in, and the tick lands before the cross */
const HalfCard: React.FC = () => {
  const f = useCurrentFrame(), [a, b] = useMemo(HALF_CARD, []);
  if (f < a || f >= b) return null;
  const d = f - a, u = Math.min(1, d / 5), sc = 0.8 * (0.5 + 0.5 * u), tk = Math.min(1, Math.max(0, (d - 4) / 5)), cr = Math.min(1, Math.max(0, (d - 9) / 5));
  const half = (bg: string, k: number, mark: "tick" | "cross") => (
    <div style={{ width: 230, height: 230, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="170" height="170" viewBox="0 0 100 100" style={{ transform: `scale(${k})` }}>
        {mark === "tick" ? <path d="M18 54 L42 76 L84 26" fill="none" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M24 24 L76 76 M76 24 L24 76" fill="none" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" />}
      </svg>
    </div>);
  return (
    <div style={{ position: "absolute", left: "50%", top: "25.3%", transform: `translate(-50%, -50%) rotate(-3deg) scale(${sc})`, display: "flex", border: `14px solid ${INK}`, borderRadius: 30, overflow: "hidden", boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>
      {half("#2f9a4a", tk, "tick")}<div style={{ width: 14, background: INK }} />{half("#c0402a", cr, "cross")}
    </div>);
};

export const OldMan: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <HalfCard />
      <Captions />
      <SubscribeTag total={TOTAL} top={27.4} cardScale={0.86} feet={63} scale={0.9} tail={0} len={100} hold mascotX={15} popIn solid quiet />
      {voice ? <Audio src={staticFile("oldman/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
