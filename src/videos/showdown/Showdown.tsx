// "Four AIs, one starving town" (AIRunsEverything episode 1): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen
// each ran the same hard town twice. One persistent 3D canvas posed per frame (View3D), name tags and stamps, captions on
// top. Narration is muxed in later (public/showdown/voice.mp3).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { View3D, useKit } from "./View3D";
import { shotAt, ITEMS, rainAt, AI_COL } from "./story";
import { TOTAL } from "./timeline";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const SHOWDOWN_FRAMES = TOTAL;
const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const INK = "#120c16";
const CHIP = [AI_COL.claude, AI_COL.gpt, AI_COL.grok, AI_COL.gemini];

// `at`: the frame to show instead of the composition's own (the cut-downs, Cut.tsx)
export const Overlays: React.FC<{ at?: number }> = ({ at }) => {
  const cf = useCurrentFrame(), f = at ?? cf;
  const all = useMemo(ITEMS, []);
  return (
    <AbsoluteFill>
      {all.filter((i) => f >= i.f0 && f < i.f1).map((i) => {
        const d = f - i.f0, u = Math.min(1, d / 4), n = i.text.length;
        // fit every label inside the 1080 px width (stamps carry a border and padding, calls a thick outline)
        const fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 820 / (n * 0.7)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (n * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
        const sc = i.kind === "stamp" ? 2.3 - 1.3 * u + (d >= 4 && d < 8 ? 0.06 * Math.sin((d - 4) * 1.6) : 0) : 0.3 + 0.7 * u + 0.14 * Math.sin(Math.min(1, d / 9) * Math.PI);
        const base: React.CSSProperties = {
          position: "absolute", left: `${i.x ?? 50}%`, top: `${i.y}%`, transform: `translate(-50%, -50%) rotate(${i.rot ?? 0}deg) scale(${sc})`,
          fontFamily, fontWeight: 900, textAlign: "center", whiteSpace: "nowrap", opacity: i.kind === "stamp" ? Math.min(1, 0.4 + 0.6 * u) : 1,
        };
        // the four AIs' names in their colours, popping in one after the other
        if (i.kind === "chips") return (
          <div key={i.key} style={{ position: "absolute", left: 0, right: 0, top: `${i.y}%`, transform: "translateY(-50%)", display: "flex", justifyContent: "center", gap: 14, fontFamily, fontWeight: 900 }}>
            {i.text.split("|").map((tx, k) => { const dk = d - k * 3, uk = Math.max(0, Math.min(1, dk / 4)), s2 = uk <= 0 ? 0 : 0.3 + 0.7 * uk + 0.14 * Math.sin(Math.min(1, dk / 9) * Math.PI);
              return <div key={tx} style={{ transform: `scale(${s2}) rotate(${k % 2 ? 2 : -2}deg)`, background: CHIP[k % 4], color: "#ffffff", border: `8px solid ${INK}`, borderRadius: 22, padding: "10px 18px 12px", fontSize: 46, lineHeight: 1, letterSpacing: 1, boxShadow: `0 8px 0 rgba(18,12,22,0.55)` }}>{tx}</div>; })}
          </div>
        );
        // whose town is on screen: a small chip at the top left, there all through that AI's part
        if (i.kind === "tag") return (
          <div key={i.key} style={{ position: "absolute", left: "4.5%", top: `${i.y}%`, transform: `translateY(-50%) scale(${0.6 + 0.4 * u})`, transformOrigin: "0 50%", background: i.bg, color: "#ffffff", border: `7px solid ${INK}`, borderRadius: 18, padding: "8px 16px 10px", fontFamily, fontWeight: 900, fontSize: 36, lineHeight: 1, letterSpacing: 1, whiteSpace: "nowrap", boxShadow: `0 6px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "18px 46px 22px", border: `14px solid ${INK}`, borderRadius: 26, letterSpacing: 4, boxShadow: `0 12px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        if (i.kind === "pill") return (
          <div key={i.key} style={{ ...base, background: "#ffffff", border: `10px solid ${INK}`, borderRadius: 60, padding: "14px 44px 16px", boxShadow: `0 10px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: 40, lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 3 }}>{i.sub}</div> : null}
          </div>
        );
        return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg ?? "#ffffff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 rgba(18,12,22,0.55)`, letterSpacing: 2 }}>{i.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** the storm's rain: slanted streaks falling across the whole picture */
export const Rain: React.FC<{ at?: number }> = ({ at }) => {
  const cf = useCurrentFrame(), f = at ?? cf, k = rainAt(f);
  if (k <= 0) return null;
  const drops = Array.from({ length: 150 }, (_, i) => { const r1 = (Math.sin(i * 127.1) * 43758.5453) % 1, r2 = (Math.sin(i * 311.7) * 24634.6345) % 1, a = Math.abs(r1), b = Math.abs(r2);
    const sp = 70 + 50 * b, y = ((a * 2300 + f * sp) % 2300) - 200, x = ((b * 1500 - 0.28 * (f * sp)) % 1500 + 1500) % 1500 - 200; return { x, y, l: 70 + 60 * a, o: 0.25 + 0.4 * b }; });
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">{drops.map((d, i) => <line key={i} x1={d.x} y1={d.y} x2={d.x - 0.28 * d.l} y2={d.y + d.l} stroke="#e4ecf4" strokeOpacity={d.o} strokeWidth={4} strokeLinecap="round" />)}</svg>
    </AbsoluteFill>
  );
};

export const Showdown: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Rain />
      <Overlays />
      <Captions />
      <SubscribeTag total={TOTAL} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />
      {voice ? <Audio src={staticFile("showdown/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
