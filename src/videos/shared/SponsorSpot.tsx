// "Brought to you by" sponsor spot for AIRunsEverything main episodes (Daniel, Dec 9-10 2026). Placed right before
// the episode's main reveal, never at the start or the end. Third version (Daniel, Dec 10, after seeing it in the
// Heisman episode): no break from the episode. The narrator carries straight on in the same voice ("Before we reveal
// the results, this video is brought to you by <name>, <slogan>."), the episode's own scene stays on screen, drifting
// in slow motion, and the sponsor's flyer (logo, slogan, QR code, address) is pinned over it for the whole line, with
// the usual captions. When the line ends the flyer is pulled off and the reveal starts at once: no dead pause, no cut.
// Nothing says who owns the sponsor. Sponsors, lines and links: sponsors.ts. How to add one: PRODUCTION.md.
//
// Usage (portrait episode). Wrap everything that follows the episode clock, and leave the subscribe card and the
// <Audio> outside it, the subscribe card with the longer total:
//   const SP = sponsorBreak("healthcareready", SEG_TIMES, 7, 190, TEMPO);   // before segment 7 (the reveal);
//                                       // 190 = len from sponsor_mix.py, TEMPO = the voice's tempo from the Align log
//   <SponsorBreak {...SP}>  <View3D .../> <Overlays /> <Captions />  </SponsorBreak>
//   <SubscribeTag total={TOTAL + SP.len} ... />
// and register the composition with durationInFrames={TOTAL + SP.len}. The soundtrack is made by
// scripts/sponsor_mix.py (public/<comp>/mix.m4a: the voice with the sponsor's line spliced in at the same frame);
// render.yml uses mix.m4a when it exists.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { SPONSORS, SponsorId, LINE_LEAD } from "./sponsors";
import { Outfit } from "../bridge/toon";
import { ShortCaptions, CapWord } from "./Captions";

const { fontFamily } = loadFont("normal", { weights: ["900", "800", "700", "600"], subsets: ["latin"] });
const INK = "#120c16";
const FPS = 30;

/** Who stood at the town board in the second version (Dec 9). Still accepted so older episode code compiles; unused. */
export type Host = { o: Outfit; seed: number };

/** Where the spot goes: the middle of the pause before segment `before` (the reveal), so no word is cut.
 *  `len` is the spot's length in frames, as printed by scripts/sponsor_mix.py, and `tempo` the episode voice's tempo
 *  (Align log), which sponsor_mix.py also used: the line's captions are timed with it. */
export const sponsorBreak = (id: SponsorId, segTimes: [number, number][], before: number, len: number, tempo = 1) => {
  if (before < 1 || before >= segTimes.length) throw new Error("sponsorBreak: the spot needs a segment before and after it");
  const at = Math.round(((segTimes[before - 1][1] + segTimes[before][0]) / 2) * FPS);
  return { id, at, len, tempo };
};

/** How much of the episode, in frames, plays in slow motion under the flyer: the last SLOW frames before the spot are
 *  stretched over the whole spot. The 3D canvas must see a new frame value on every frame, or @remotion/three draws
 *  nothing and the frame renders black (a held frame did, Dec 9); a slow, fractional clock keeps it drawing (tested
 *  Dec 10: 40 frames in a row rendered, none blank). */
const SLOW = 12;

/** Runs the episode on its own clock with `len` extra frames at `at` for the sponsor's line. The children's frame is
 *  f before the spot, f-len after it, and during it a slow-motion stretch of the SLOW frames before `at`; the tree is
 *  never swapped, so a 3D canvas inside keeps its state. */
/** `wide`: a 16:9 (1920x1080) episode (BracketLong, Dec 10): the flyer is pinned on the right third, clear of the
 *  middle of the scene, and the line's captions sit at 80 % with the long-form's caption width. */
export const SponsorBreak: React.FC<{ id: SponsorId; at: number; len: number; tempo?: number; host?: Host; wide?: boolean; children: React.ReactNode }> = ({ id, at, len, tempo = 1, wide = false, children }) => {
  const f = useCurrentFrame();
  const during = f >= at && f < at + len;
  const after = f >= at + len;
  const t = f - at;
  // child frame during the spot: at - SLOW + t * SLOW / len (fractional, always moving)
  const from = after ? len : during ? SLOW + t - (t * SLOW) / len : 0;
  return (
    <AbsoluteFill>
      <Sequence from={from} layout="none">{children}</Sequence>
      {during ? <PinnedFlyer id={id} t={t} len={len} wide={wide} /> : null}
      {/* the line's captions, a little lower than an episode's usual 61 % so they clear any label left on screen */}
      {during ? (wide ? <ShortCaptions words={lineWords(id, tempo)} frame={t} top={80} maxWidth={1400} /> : <ShortCaptions words={lineWords(id, tempo)} frame={t} top={70} />) : null}
    </AbsoluteFill>
  );
};

/** The episode's own captions go here, OUTSIDE SponsorBreak (Bowls, Dec 10): inside it the last caption before the
 *  spot is frozen by the slow motion and stays on screen for the whole spot, above the line's captions. This hides
 *  its children during the spot and shifts them by `len` after it, so they keep the episode's clock. */
export const OutsideSpot: React.FC<{ at: number; len: number; children: React.ReactNode }> = ({ at, len, children }) => {
  const f = useCurrentFrame();
  if (f >= at && f < at + len) return null;
  return <Sequence from={f >= at + len ? len : 0} layout="none">{children}</Sequence>;
};

/** the sponsor line's words on the spot's own clock (seconds from the spot's first frame) */
const lineWords = (id: SponsorId, tempo: number): CapWord[] =>
  (SPONSORS[id].words ?? []).map(([w, s, e]) => ({ w, s: LINE_LEAD / FPS + s / tempo, e: LINE_LEAD / FPS + e / tempo, seg: 0 }));

const Pin: React.FC<{ col?: string; x?: string }> = ({ col = "#d8322c", x = "50%" }) => (
  <div style={{ position: "absolute", left: x, top: -16, width: 38, height: 38, borderRadius: 19, transform: "translateX(-50%)", background: `radial-gradient(circle at 35% 30%, #ffffffaa 0 18%, ${col} 22%)`, border: `4px solid ${INK}`, boxShadow: "3px 6px 0 rgba(0,0,0,0.35)", zIndex: 2 }} />
);

// The flyer sits between YouTube's top band (19.6 %) and the captions (61 %), clear of the buttons on the right.
const FLY_CX = 540, FLY_TOP = 0.205 * 1920, FLY_W = 540;
// 16:9 (1920x1080): the right third, top to just above the captions at 80 %
const WIDE_CX = 1530, WIDE_TOP = 52, WIDE_K = 0.96;

const Flyer: React.FC<{ id: SponsorId; t: number; out?: number; wide?: boolean }> = ({ id, t, out = 0, wide = false }) => {
  const s = SPONSORS[id];
  // pinned up: drops onto the board with a little settle, the pin lands a beat later
  const drop = spring({ frame: t - 3, fps: FPS, config: { damping: 11, stiffness: 200, mass: 0.6 } });
  const rot = 2.2 + (1 - drop) * 7;
  const logoMaxW = 430, logoMaxH = 170;
  const k = Math.min(logoMaxW / s.logoW, logoMaxH / s.logoH);
  return (
    <div style={{ position: "absolute", left: (wide ? WIDE_CX : FLY_CX) - FLY_W / 2, top: wide ? WIDE_TOP : FLY_TOP, width: FLY_W, transform: `translateY(${(1 - drop) * -40 + out * 1500}px) rotate(${rot + out * 14}deg) scale(${(1.08 - 0.08 * drop) * (wide ? WIDE_K : 1)})`, transformOrigin: "50% 0%", background: "#fffdf6", border: `6px solid ${INK}`, borderRadius: 10, boxShadow: "10px 16px 0 rgba(40,22,10,0.4)", fontFamily, color: INK, zIndex: 3 }}>
      <Pin col="#2b6fd6" />
      <div style={{ height: 16, background: s.accent, borderBottom: `5px solid ${INK}` }} />
      <div style={{ padding: "26px 30px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
        {s.nameUnderLogo ? (
          // an app icon with no name in it: icon and name side by side, like a lockup
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <Img src={staticFile(s.logo)} style={{ width: 130, height: 130, objectFit: "contain", borderRadius: 28 }} />
            <div style={{ fontWeight: 900, fontSize: 50, lineHeight: 1.02 }}>{s.name.split(" ").map((w, i) => <div key={i}>{w}</div>)}</div>
          </div>
        ) : <Img src={staticFile(s.logo)} style={{ width: s.logoW * k, height: s.logoH * k, objectFit: "contain" }} />}
        <div style={{ fontWeight: 700, fontSize: 29, lineHeight: 1.22, textAlign: "center", marginTop: 14, color: "#2c2433", whiteSpace: "pre-line" }}>{s.tagline}</div>
        <Img src={staticFile(s.qr ?? `sponsors/${s.id}/qr.png`)} style={{ width: 290, height: 290, marginTop: 18, border: `5px solid ${INK}`, borderRadius: 12, imageRendering: "pixelated" }} />
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {s.url.map((u, i) => <div key={i} style={{ fontWeight: 900, fontSize: 38, lineHeight: 1.1 }}>{u}</div>)}
        </div>
      </div>
    </div>
  );
};

/** The flyer pinned over the episode for the length of the line, then pulled off (down and out) in the last frames. */
const PinnedFlyer: React.FC<{ id: SponsorId; t: number; len: number; wide?: boolean }> = ({ id, t, len, wide = false }) => {
  const out = interpolate(t, [len - 7, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ pointerEvents: "none" }}><Flyer id={id} t={t} out={out} wide={wide} /></AbsoluteFill>;
};

/** Preview of every sponsor's flyer over a plain sky, 3 s each (Root.tsx: SponsorPreview). */
export const SPONSOR_PREVIEW_FRAMES = 3 * 90;
export const SponsorPreview: React.FC = () => {
  const f = useCurrentFrame();
  const ids: SponsorId[] = ["axon", "healthcareready", "fourpines"];
  const i = Math.min(ids.length - 1, Math.floor(f / 90));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#8ccbec 0%, #cde9f4 45%, #7fb35a 46%, #5f9a42 100%)" }}>
      <PinnedFlyer id={ids[i]} t={(f % 90) + 20} len={400} />
      <ShortCaptions words={lineWords(ids[i], 1)} frame={(f % 90) + 20} />
    </AbsoluteFill>
  );
};
