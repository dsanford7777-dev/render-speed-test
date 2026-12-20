// "The Lost City" (Paradox Town Short #44): archaeologists and CCC crews race the rising Lake Mead, Overton, Nevada, 1924-1935. One persistent 3D canvas (View3D), name tags, captions. Voice: public/lostcity/voice.mp3.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { View3D, useKit } from "./View3D";
import { shotAt, ITEMS, SUB, SHOTS, EDGE_MAP_F0 } from "./story";
import { EdgeMap } from "./EdgeMap";
import { TOTAL } from "./timeline";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";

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
          position: "absolute", left: `${i.x ?? 50}%`, top: `${i.y}%`, transform: `translate(-50%, -50%) rotate(${i.rot ?? 0}deg) scale(${sc})`,
          fontFamily, fontWeight: 900, textAlign: "center", whiteSpace: "nowrap", opacity: i.kind === "stamp" ? Math.min(1, 0.4 + 0.6 * u) : 1,
        };
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "18px 46px 22px", border: `14px solid ${INK}`, borderRadius: 26, letterSpacing: 4, boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "pill") return (
          <div key={i.key} style={{ ...base, background: "#ffffff", border: `10px solid ${INK}`, borderRadius: 60, padding: "14px 44px 16px", boxShadow: `0 10px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: SUB, lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
            {i.tail ? <div style={{ position: "absolute", left: `calc(50% + ${i.tailX ?? 0}px)`, bottom: -((i.tailLen ?? 38) + 6), transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "30px solid transparent", borderRight: "30px solid transparent", borderTop: `${i.tailLen ?? 38}px solid ${INK}` }} /> : null}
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
      {/* "the far western edge of their world": the map card over the built shot's crane (Lost City review 3, N13) */}
      <EdgeMap f0={EDGE_MAP_F0} f1={SHOTS.find((x) => x.g === "built")!.b} />
      <Captions />
      {/* the shared end card (shared/SubscribeTag.tsx, PR #246): the mascot walks in from the left edge, stops left of the card
          (mascotX 11 %), hops for the button (reach 280, so his arm is never longer than normal) and smacks SUBSCRIBE 70 frames
          before the end (len 104, tail 0); the card sits high enough that its bottom edge clears his cap */}
      <SubscribeTag total={TOTAL} top={34} cardScale={0.86} feet={60} scale={0.9} tail={0} len={104} hold reach={280} mascotX={11} hop solid />
      {voice ? <Audio src={staticFile("lostcity/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
