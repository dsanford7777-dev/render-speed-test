// "Lake Mead B-29" (Paradox Town Short #35): the secret bomber that skipped into Lake Mead in 1948, its crew all rescued, the plane found 280 ft
// down in 2001 and coming back up as the lake drops. One persistent 3D canvas (View3D), name tags, captions. Voice: public/lostcity/voice.mp3.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { View3D, useKit } from "./View3D";
import { shotAt, ITEMS, SUB } from "./story";
import { TOTAL } from "./timeline";
import { Captions } from "./Captions";
import { SubscribeTag } from "./EndCard";

export const LOSTCITY_FRAMES = TOTAL;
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
        const sc = i.kind === "stamp" ? 1.4 - 0.4 * u + (d >= 4 && d < 8 ? 0.04 * Math.sin((d - 4) * 1.6) : 0) : 0.3 + 0.7 * u + 0.14 * Math.sin(Math.min(1, d / 9) * Math.PI);
        const base: React.CSSProperties = {
          position: "absolute", left: "50%", top: `${i.y}%`, transform: `translate(-50%, -50%) rotate(${i.rot ?? 0}deg) scale(${sc})`,
          fontFamily, fontWeight: 900, textAlign: "center", whiteSpace: "nowrap", opacity: i.kind === "stamp" ? Math.min(1, 0.4 + 0.6 * u) : 1,
        };
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "18px 46px 22px", border: `14px solid ${INK}`, borderRadius: 26, letterSpacing: 4, boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "pill") return (
          <div key={i.key} style={{ ...base, background: "#ffffff", border: `10px solid ${INK}`, borderRadius: 60, padding: "14px 44px 16px", boxShadow: `0 10px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: SUB, lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
            {i.tail ? <div style={{ position: "absolute", left: "50%", bottom: -44, transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `38px solid ${INK}` }} /> : null}
          </div>
        );
        return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg ?? "#ffffff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 rgba(18,12,22,0.55)`, letterSpacing: 2 }}>{i.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

export const LostCity: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the end card (EndCard.tsx, this Short's copy of the shared card): opaque and in place from its first frame (solid); the
          mascot walks in toward the camera from further back in the museum's yard (walkIn: from x 8 %, feet 51 %, half his
          size), stops left of the card with the button in one arm's reach (feet 56.5 %, x 11 %, card centre 40 %), raises his arm and smacks
          SUBSCRIBE 70 frames before the end (len 104, tail 0), the button pressing in and flipping to SUBSCRIBED */}
      <SubscribeTag total={TOTAL} top={40} cardScale={0.86} feet={56.5} scale={0.9} tail={0} len={104} hold reach={280} mascotX={11} walkIn={[8, 51, 0.5]} solid />
      {voice ? <Audio src={staticFile("lostcity/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
