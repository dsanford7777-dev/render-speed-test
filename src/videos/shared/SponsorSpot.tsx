// "Brought to you by" sponsor spot for AIRunsEverything main episodes (Daniel, Dec 9 2026; his friend's advice: about
// 5 s, logo and link, never at the start or the end, right before a reveal). The episode pauses: it cuts to a dark
// backdrop in the sponsor's colour, the card pops up with the sponsor's logo, a line, a QR code and the web address,
// and when the card has gone it cuts back and the narration resumes with the reveal. Sponsors, lines and
// links: sponsors.ts. How to add one to an episode: PRODUCTION.md, "Sponsor spots".
//
// Usage (portrait episode). Wrap everything that follows the episode clock, and leave the subscribe card and the
// <Audio> outside it, the subscribe card with the longer total:
//   const SP = sponsorBreak("healthcareready", SEG_TIMES, 7, 190);   // before segment 7 (the reveal); 190 = len from sponsor_mix.py
//   <SponsorBreak {...SP}>  <View3D .../> <Overlays /> <Captions />  </SponsorBreak>
//   <SubscribeTag total={TOTAL + SP.len} ... />
// and register the composition with durationInFrames={TOTAL + SP.len}. The soundtrack is made by
// scripts/sponsor_mix.py (public/<comp>/mix.m4a: the voice with the sponsor's line spliced in at the same frame);
// render.yml uses mix.m4a when it exists.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { SPONSORS, SponsorId } from "./sponsors";

const { fontFamily } = loadFont("normal", { weights: ["900", "800", "700", "600"], subsets: ["latin"] });
const INK = "#120c16";
const CREAM = "#fbf7ef";
const FPS = 30;

/** Where the spot goes: the middle of the pause before segment `before` (the reveal), so no word is cut. */
/** `len` is the spot's length in frames, as printed by scripts/sponsor_mix.py (it depends on the episode's tempo). */
export const sponsorBreak = (id: SponsorId, segTimes: [number, number][], before: number, len: number) => {
  if (before < 1 || before >= segTimes.length) throw new Error("sponsorBreak: the spot needs a segment before and after it");
  const at = Math.round(((segTimes[before - 1][1] + segTimes[before][0]) / 2) * FPS);
  return { id, at, len };
};

/** Runs the episode on its own clock with a pause of `len` frames at `at` for the sponsor card. The children's
 *  frame is f before the spot, held at at-1 during it, and f-len after it; the tree is never swapped, so a 3D
 *  canvas inside keeps its state. */
export const SponsorBreak: React.FC<{ id: SponsorId; at: number; len: number; children: React.ReactNode }> = ({ id, at, len, children }) => {
  const f = useCurrentFrame();
  const during = f >= at && f < at + len;
  const after = f >= at + len;
  const t = f - at;
  return (
    <AbsoluteFill>
      {/* one Sequence whose offset moves, so the tree (and a 3D canvas in it) is never remounted: the children's
          frame is f before the spot, at-1 during it and f-len after it */}
      <Sequence from={after ? len : during ? t + 1 : 0} layout="none">{children}</Sequence>
      {/* During the spot the scene is covered, not shown paused: @remotion/three only draws when its frame changes,
          so a held 3D canvas renders black (test render of the Christmas episode, Dec 9 2026; <Freeze> did too).
          Cut to a dark backdrop in the sponsor's colour, cut back on the reveal. */}
      {during ? <SponsorBackdrop id={id} t={t} /> : null}
      {during ? <SponsorCard id={id} t={t} len={len} /> : null}
    </AbsoluteFill>
  );
};

const SponsorBackdrop: React.FC<{ id: SponsorId; t: number }> = ({ id, t }) => {
  const a = SPONSORS[id].accent;
  const glow = interpolate(t, [0, 12], [0.55, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${a}${Math.round(110 * glow).toString(16).padStart(2, "0")} 0%, #120c16 62%)`, backgroundColor: "#120c16" }} />;
};

/** The card itself, `t` frames into a spot of `len` frames. Also used alone by the SponsorPreview composition. */
export const SponsorCard: React.FC<{ id: SponsorId; t: number; len: number }> = ({ id, t, len }) => {
  const s = SPONSORS[id];
  const { width, height } = useVideoConfig();
  const land = width > height;
  const z = land ? 0.62 : 1;                       // long-forms: the same card, smaller
  const pop = spring({ frame: t, fps: FPS, config: { damping: 13, stiffness: 170, mass: 0.7 } });
  const out = interpolate(t, [len - 8, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const scale = (0.82 + 0.18 * pop) * (0.94 + 0.06 * out) * z;
  const qrIn = interpolate(t, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const W = 880;
  // Shorts: keep the card between YouTube's top band (19.6 %) and the title/buttons at the bottom; centre at 45 %
  const cy = land ? height / 2 : 0.45 * height;
  return (
    <AbsoluteFill style={{ fontFamily, color: INK, opacity: out }}>
      <div style={{ position: "absolute", left: width / 2 - W / 2, top: cy, width: W, transform: `translateY(-50%) scale(${scale})`, transformOrigin: "50% 50%" }}>
        <div style={{ textAlign: "center", fontWeight: 800, fontSize: 34, letterSpacing: 3, color: "#fff", textShadow: `0 3px 0 ${INK}, 0 0 14px rgba(0,0,0,0.6)`, marginBottom: 18 }}>
          THIS EPISODE IS BROUGHT TO YOU BY
        </div>
        <div style={{ background: CREAM, border: `8px solid ${INK}`, borderRadius: 40, boxShadow: `0 14px 0 ${INK}`, overflow: "hidden" }}>
          <div style={{ height: 22, background: s.accent, borderBottom: `6px solid ${INK}` }} />
          <div style={{ padding: "34px 44px 30px", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: s.logoW, height: s.logoH, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Img src={staticFile(s.logo)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: s.nameUnderLogo ? 44 : 0 }} />
            </div>
            {s.nameUnderLogo ? <div style={{ fontWeight: 900, fontSize: 70, marginTop: 18, lineHeight: 1 }}>{s.name}</div> : null}
            <div style={{ fontWeight: 700, fontSize: 36, lineHeight: 1.25, textAlign: "center", marginTop: 20, maxWidth: 760, color: "#2c2433", whiteSpace: "pre-line" }}>{s.tagline}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 36, marginTop: 30, opacity: qrIn, transform: `translateY(${(1 - qrIn) * 24}px)` }}>
              <Img src={staticFile(`sponsors/${s.id}/qr.png`)} style={{ width: 340, height: 340, border: `6px solid ${INK}`, borderRadius: 18, imageRendering: "pixelated" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 2, color: s.accent }}>SCAN OR VISIT</div>
                {s.url.map((u, i) => (
                  <div key={i} style={{ fontWeight: 900, fontSize: u.length > 16 ? 40 : 46, lineHeight: 1.08 }}>{u}</div>
                ))}
              </div>
            </div>
            <div style={{ fontWeight: 600, fontSize: 26, color: "#6d6475", marginTop: 26 }}>A company from the creator of this channel</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Preview of every card over a plain scene, 3 s each (Root.tsx: SponsorPreview). */
export const SPONSOR_PREVIEW_FRAMES = 3 * 90;
export const SponsorPreview: React.FC = () => {
  const f = useCurrentFrame();
  const ids: SponsorId[] = ["axon", "healthcareready", "fourpines"];
  const i = Math.min(ids.length - 1, Math.floor(f / 90));
  return (
    <AbsoluteFill>
      <SponsorBackdrop id={ids[i]} t={20} />
      <SponsorCard id={ids[i]} t={(f % 90) + 20} len={200} />
    </AbsoluteFill>
  );
};
