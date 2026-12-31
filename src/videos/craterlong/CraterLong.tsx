// "Crater of Diamonds" (Paradox Town long-form, Dec 2026), 1920 x 1080. Every shot is 3D: the Crater of Diamonds
// Short's world, re-shot and extended (story.ts). Chapter tags at each chapter start, labels at the top, captions at the
// bottom, two subscribe asks, an end card after the last line. Voice muxed in at render.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { VOICE_END, TOTAL, wordAt, CHAPTERS, segAt, FPS } from "./timeline";
import { SHOTS, shotAt, ITEMS, ShotDef } from "./story";
import { SubscribeTag, subscribeAt } from "../shared/SubscribeTag";
import { View3D, useKit } from "./View3D";
import { Captions } from "./Captions";
import { C, T, Paper, k, ease } from "../pigwarlong/kit";

export const CRATERLONG_FRAMES = TOTAL;
const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const INK = "#120c16";

/** labels: stamps and name pills, at the top of the frame (the captions sit at the bottom) */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const all = useMemo(ITEMS, []);
  return (
    <AbsoluteFill>
      {all.filter((i) => f >= i.f0 && f < i.f1).map((i) => {
        const d = f - i.f0, u = Math.min(1, d / 4), n = i.text.length;
        const fit = i.kind === "stamp" ? Math.min(i.size ?? 100, 1300 / (n * 0.7)) : Math.min(i.size ?? 66, 1300 / (n * 0.68));
        const pop = i.solid ? 0.25 : 1.0;
        const sc = i.kind === "stamp" ? 1 + pop - pop * u + (d >= 4 && d < 8 ? 0.05 * Math.sin((d - 4) * 1.6) : 0) : i.solid ? 1 : 0.3 + 0.7 * u + 0.12 * Math.sin(Math.min(1, d / 9) * Math.PI);
        const base: React.CSSProperties = {
          position: "absolute", left: `${i.x ?? 50}%`, top: `${i.y}%`, transform: `translate(-50%, -50%) rotate(${i.rot ?? 0}deg) scale(${sc})`,
          fontFamily, fontWeight: 900, textAlign: "center", whiteSpace: "nowrap", opacity: i.kind === "stamp" && !i.solid ? Math.min(1, 0.4 + 0.6 * u) : 1,
        };
        if (i.kind === "stamp") return (
          <div key={i.key} style={{ ...base, fontSize: fit, lineHeight: 1, color: i.fg, background: i.bg, padding: "12px 34px 16px", border: `10px solid ${INK}`, borderRadius: 20, letterSpacing: 3, boxShadow: `0 9px 0 rgba(18,12,22,0.55)` }}>{i.text}</div>
        );
        return (
          <div key={i.key} style={{ ...base, background: "#ffffff", border: `8px solid ${INK}`, borderRadius: 50, padding: "10px 36px 12px", boxShadow: `0 8px 0 rgba(18,12,22,0.55)` }}>
            <div style={{ fontSize: fit, lineHeight: 1.05, color: INK, letterSpacing: 1 }}>{i.text}</div>
            {i.sub ? <div style={{ fontSize: i.subSize ?? 32, lineHeight: 1.1, color: "#e0332e", textTransform: "uppercase", letterSpacing: 2 }}>{i.sub}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ChapterTag: React.FC<{ f: number }> = ({ f }) => {
  const ch = [...CHAPTERS].reverse().find((c) => f >= segAt(c.seg) - 10);
  if (!ch) return null;
  const t = f - (segAt(ch.seg) - 10), L = 4.5 * FPS;
  if (t > L) return null;
  const x = ease(k(t, 0, 12)) - ease(k(t, L - 12, 12));
  return (
    <div style={{ position: "absolute", left: 70, top: 64, transform: `translateX(${(x - 1) * 120}px)`, opacity: x, display: "flex", alignItems: "stretch", boxShadow: `0 6px 0 ${C.ink}` }}>
      <div style={{ background: C.red, border: `5px solid ${C.ink}`, padding: "8px 18px" }}><T size={34} col="#fff">{ch.num}</T></div>
      <div style={{ background: "#fffaf0", border: `5px solid ${C.ink}`, borderLeft: "none", padding: "8px 22px" }}><T size={34}>{ch.title}</T></div>
    </div>
  );
};

// End card: call to action on the left; the right half stays clear for YouTube's end-screen elements
// (place them right of x ≈ 1000). The arrow points at them.
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = ease(k(t, 0, 14)), bob = Math.sin(t / 7) * 14;
  const row = (at: number) => ({ opacity: ease(k(t, at, 10)), transform: `translateX(${(1 - ease(k(t, at, 10))) * -60}px)` });
  return (
    <Paper tone="#141a2a">
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.35) 56%, rgba(0,0,0,0.45) 100%)" }} />
      <div style={{ position: "absolute", left: 120, top: 190, opacity: a }}>
        <div style={row(0)}><T size={40} w={800} col={C.gold}>Paradox Town</T></div>
        <div style={{ ...row(6), marginTop: 26 }}><T size={112} col="#fff" style={{ textShadow: `0 8px 0 #000` }}>Watch this</T></div>
        <div style={{ ...row(10), display: "flex", alignItems: "center", gap: 34 }}>
          <T size={112} col={C.yellow} style={{ textShadow: `0 8px 0 #000` }}>next</T>
          <svg width={230} height={110} viewBox="0 0 230 110" style={{ transform: `translateX(${bob}px)` }}>
            <path d="M10 55 H170" stroke={C.yellow} strokeWidth={26} strokeLinecap="round" />
            <path d="M140 14 L208 55 L140 96" fill="none" stroke={C.yellow} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ ...row(18), marginTop: 60, display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ background: C.red, border: `6px solid ${C.ink}`, borderRadius: 12, padding: "12px 30px", boxShadow: `0 8px 0 #000`, transform: `scale(${1 + 0.04 * Math.sin(t / 5)})` }}>
            <T size={50} col="#fff">Subscribe</T>
          </div>
          <T size={40} w={800} col="#f6efdc" up={false}>for more weird history</T>
        </div>
      </div>
    </Paper>
  );
};

export const CraterLong: React.FC = () => {
  const f = useCurrentFrame();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  const kit = useKit();
  if (!kit) return null;
  const audio = voice ? <Audio src={staticFile("craterlong/voice.mp3")} /> : null;
  if (f >= VOICE_END) return <AbsoluteFill><EndCard t={f - VOICE_END} />{audio}</AbsoluteFill>;
  const s = shotAt(f) ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <View3D kit={kit} shot={s} f={f} visible />
      <Overlays />
      <ChapterTag f={f} />
      <Captions />
      {/* each card ends with its own shot: the mascot never stays on over the next set, with no floor under him */}
      {([[3, "sub1"], [39, "sub2"]] as const).map(([seg, g]) => { const at = subscribeAt(wordAt(seg, "subscribe")); return <SubscribeTag key={g} at={at} len={SHOTS.find((x) => x.g === g)!.b - at} />; })}
      {audio}
    </AbsoluteFill>
  );
};

/** the thumbnail background (1920 x 1080 still); v picks the concept (story.ts "thumb", "thumb2", "thumb3") */
export const CraterLongThumb: React.FC<{ v?: number }> = ({ v = 1 }) => {
  const kit = useKit();
  if (!kit) return null;
  const shot = { id: 9001, g: v === 1 ? "thumb" : `thumb${v}`, a: 0, b: 10, k: "3d" } as ShotDef;
  return <AbsoluteFill style={{ background: "#000" }}><View3D kit={kit} shot={shot} f={4} visible /></AbsoluteFill>;
};
export const CraterLongThumb2: React.FC = () => <CraterLongThumb v={2} />;
export const CraterLongThumb3: React.FC = () => <CraterLongThumb v={3} />;
void C; void FPS;
