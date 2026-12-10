// "Brought to you by" sponsor spot for AIRunsEverything main episodes (Daniel, Dec 9 2026; his friend's advice: about
// 5 s, logo and link, never at the start or the end, right before a reveal). Reworked the same evening after the
// friend's second note: no dark screen and nothing that reads like a pitch. The episode cuts to the town's notice
// board, the kind towns used to pin jobs and wanted ads to: a host from the town stands in front of it and points at
// the sponsor's flyer, pinned up among the other notices (logo, one line, QR code, web address). The narrator says
// only "This episode is brought to you by <name>." Then it cuts back and the narration resumes with the reveal.
// Nothing on screen says who owns the sponsor. Sponsors, lines and links: sponsors.ts. How to add one to an episode:
// PRODUCTION.md, "Sponsor spots".
//
// Usage (portrait episode). Wrap everything that follows the episode clock, and leave the subscribe card and the
// <Audio> outside it, the subscribe card with the longer total:
//   const SP = sponsorBreak("healthcareready", SEG_TIMES, 7, 130);   // before segment 7 (the reveal); 130 = len from sponsor_mix.py
//   <SponsorBreak {...SP} host={OUT.june}>  <View3D .../> <Overlays /> <Captions />  </SponsorBreak>
//   <SubscribeTag total={TOTAL + SP.len} ... />
// and register the composition with durationInFrames={TOTAL + SP.len}. The soundtrack is made by
// scripts/sponsor_mix.py (public/<comp>/mix.m4a: the voice with the sponsor's line spliced in at the same frame);
// render.yml uses mix.m4a when it exists.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { SPONSORS, SponsorId } from "./sponsors";
import { Pen, bodyFront, Outfit } from "../bridge/toon";
import { MASCOT } from "./SubscribeTag";

const { fontFamily } = loadFont("normal", { weights: ["900", "800", "700", "600"], subsets: ["latin"] });
const INK = "#120c16";
const FPS = 30;

export type Host = { o: Outfit; seed: number };

/** Where the spot goes: the middle of the pause before segment `before` (the reveal), so no word is cut. */
/** `len` is the spot's length in frames, as printed by scripts/sponsor_mix.py (it depends on the episode's tempo). */
export const sponsorBreak = (id: SponsorId, segTimes: [number, number][], before: number, len: number) => {
  if (before < 1 || before >= segTimes.length) throw new Error("sponsorBreak: the spot needs a segment before and after it");
  const at = Math.round(((segTimes[before - 1][1] + segTimes[before][0]) / 2) * FPS);
  return { id, at, len };
};

/** Runs the episode on its own clock with a pause of `len` frames at `at` for the town-board spot. The children's
 *  frame is f before the spot, held at at-1 during it, and f-len after it; the tree is never swapped, so a 3D
 *  canvas inside keeps its state. `host`: who stands at the board (default: the channel's red-cap mascot). */
export const SponsorBreak: React.FC<{ id: SponsorId; at: number; len: number; host?: Host; children: React.ReactNode }> = ({ id, at, len, host, children }) => {
  const f = useCurrentFrame();
  const during = f >= at && f < at + len;
  const after = f >= at + len;
  const t = f - at;
  return (
    <AbsoluteFill>
      {/* one Sequence whose offset moves, so the tree (and a 3D canvas in it) is never remounted */}
      <Sequence from={after ? len : during ? t + 1 : 0} layout="none">{children}</Sequence>
      {/* The board scene is opaque and cut in and out, never faded or slid over the episode: @remotion/three only
          draws when its frame changes, so the held 3D canvas underneath renders black (Christmas test, Dec 9 2026). */}
      {during ? <TownBoard id={id} t={t} len={len} host={host} /> : null}
    </AbsoluteFill>
  );
};

// ---------------- the town notice board (portrait, 1080 x 1920) ----------------
// Layout keeps the flyer clear of YouTube's Shorts overlays: below the top band (19.6 %), left of the action buttons
// (right ~11 %), above the title and channel row (bottom ~20 %).
const BX0 = 96, BX1 = 984, CORK0 = 392, CORK1 = 1330;   // board frame x, cork top/bottom (px)
const FLY_CX = 640, FLY_TOP = 432, FLY_W = 540;           // the sponsor's flyer

/** a row of scribbled "handwriting" lines for the filler notices (no real text: they are set dressing) */
const Scribble: React.FC<{ n: number; w: number; col?: string; gap?: number }> = ({ n, w, col = "#5a4d44", gap = 22 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap, marginTop: 14 }}>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ height: 7, borderRadius: 4, background: col, opacity: 0.55, width: `${w - ((i * 37) % 30) - (i === n - 1 ? 35 : 0)}%` }} />
    ))}
  </div>
);
const Pin: React.FC<{ col?: string; x?: string }> = ({ col = "#d8322c", x = "50%" }) => (
  <div style={{ position: "absolute", left: x, top: -16, width: 38, height: 38, borderRadius: 19, transform: "translateX(-50%)", background: `radial-gradient(circle at 35% 30%, #ffffffaa 0 18%, ${col} 22%)`, border: `4px solid ${INK}`, boxShadow: "3px 6px 0 rgba(0,0,0,0.35)", zIndex: 2 }} />
);
const Note: React.FC<{ x: number; y: number; w: number; h: number; rot: number; bg: string; children: React.ReactNode; pin?: string }> = ({ x, y, w, h, rot, bg, children, pin }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, background: bg, border: `5px solid ${INK}`, borderRadius: 6, boxShadow: "6px 10px 0 rgba(40,22,10,0.35)", padding: "22px 24px", boxSizing: "border-box", fontFamily, color: INK }}>
    <Pin col={pin} />
    {children}
  </div>
);

/** The host, drawn with the same toon pen as the town's people and the subscribe card's mascot: standing in front of
 *  the board, turned to the camera, one hand up towards the flyer. */
const CW = 900, CH = 1100, OX = 150, OY = 60;
const HostFigure: React.FC<{ host: Host; t: number; x: number; feet: number; S: number }> = ({ host, t, x, feet, S }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const g = c.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH);
    g.translate(OX, OY);
    const raise = interpolate(t, [2, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
    const bob = Math.sin(t / 7) * 6;
    const hand: [number, number] = [420 + 150 * raise, 640 - 330 * raise + bob];
    bodyFront(new Pen(g), host.o, { mode: "stand", facing: 0, expr: "grin", hands: { r: hand }, seed: host.seed, headTilt: -0.05, blink: t % 70 > 64 ? 1 : 0 });
  });
  return <canvas ref={ref} width={CW} height={CH} style={{ position: "absolute", width: CW * S, height: CH * S, left: x - (OX + 300) * S, top: feet - (OY + 975) * S, filter: "drop-shadow(5px 0 0 #fffaf0) drop-shadow(-5px 0 0 #fffaf0) drop-shadow(0 5px 0 #fffaf0) drop-shadow(0 -5px 0 #fffaf0) drop-shadow(0 12px 0 rgba(18,12,22,0.4))" }} />;
};

const Flyer: React.FC<{ id: SponsorId; t: number }> = ({ id, t }) => {
  const s = SPONSORS[id];
  // pinned up: drops onto the board with a little settle, the pin lands a beat later
  const drop = spring({ frame: t - 3, fps: FPS, config: { damping: 11, stiffness: 200, mass: 0.6 } });
  const rot = 2.2 + (1 - drop) * 7;
  const logoMaxW = 430, logoMaxH = 170;
  const k = Math.min(logoMaxW / s.logoW, logoMaxH / s.logoH);
  return (
    <div style={{ position: "absolute", left: FLY_CX - FLY_W / 2, top: FLY_TOP, width: FLY_W, transform: `translateY(${(1 - drop) * -40}px) rotate(${rot}deg) scale(${1.08 - 0.08 * drop})`, transformOrigin: "50% 0%", background: "#fffdf6", border: `6px solid ${INK}`, borderRadius: 10, boxShadow: "10px 16px 0 rgba(40,22,10,0.4)", fontFamily, color: INK, zIndex: 3 }}>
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
        <Img src={staticFile(`sponsors/${s.id}/qr.png`)} style={{ width: 290, height: 290, marginTop: 18, border: `5px solid ${INK}`, borderRadius: 12, imageRendering: "pixelated" }} />
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {s.url.map((u, i) => <div key={i} style={{ fontWeight: 900, fontSize: 38, lineHeight: 1.1 }}>{u}</div>)}
        </div>
      </div>
    </div>
  );
};

export const TownBoard: React.FC<{ id: SponsorId; t: number; len: number; host?: Host }> = ({ id, t, len, host }) => {
  const h = host ?? { o: MASCOT, seed: 41 };
  // a slow push in on the board for the length of the spot
  const zoom = interpolate(t, [0, len], [1.0, 1.045], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const wood = "#8a5a32", woodDark = "#5e3a1e";
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#8ccbec 0%, #cde9f4 40%, #e8f2e6 62%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${FLY_CX}px 52%` }}>
        {/* the square behind the board: a hedge line, grass, a paved path */}
        <div style={{ position: "absolute", left: -40, right: -40, top: 1140, height: 140, background: "#4f8a3e", borderRadius: "70px 70px 0 0", border: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1240, bottom: 0, background: "#7fb35a", borderTop: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 300, right: 300, top: 1600, bottom: 0, background: "#d9c9a8", borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, transform: "perspective(600px) rotateX(35deg)", transformOrigin: "50% 0%" }} />
        {/* posts and a little shingled roof */}
        {[BX0 + 40, BX1 - 40].map((x) => (
          <div key={x} style={{ position: "absolute", left: x - 26, width: 52, top: 260, height: 1420, background: woodDark, border: `6px solid ${INK}`, borderRadius: 6 }} />
        ))}
        <div style={{ position: "absolute", left: BX0 - 50, width: BX1 - BX0 + 100, top: 196, height: 86, background: "#a8432f", border: `6px solid ${INK}`, borderRadius: "18px 18px 8px 8px", backgroundImage: "repeating-linear-gradient(90deg, transparent 0 58px, rgba(18,12,22,0.35) 58px 64px)", boxShadow: "0 10px 0 rgba(18,12,22,0.3)" }} />
        {/* the header plank */}
        <div style={{ position: "absolute", left: BX0 + 150, width: BX1 - BX0 - 300, top: 292, height: 84, background: wood, border: `6px solid ${INK}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontWeight: 900, fontSize: 52, letterSpacing: 6, color: "#f6e7c8", textShadow: `0 4px 0 ${woodDark}` }}>TOWN BOARD</div>
        {/* the cork panel in a wooden frame */}
        <div style={{ position: "absolute", left: BX0, width: BX1 - BX0, top: CORK0 - 22, height: CORK1 - CORK0 + 44, background: wood, border: `6px solid ${INK}`, borderRadius: 12 }} />
        <div style={{ position: "absolute", left: BX0 + 22, width: BX1 - BX0 - 44, top: CORK0, height: CORK1 - CORK0, background: "#c99a62", border: `5px solid ${INK}`, backgroundImage: "radial-gradient(rgba(90,55,25,0.35) 2px, transparent 3px), radial-gradient(rgba(255,240,210,0.25) 2px, transparent 3px)", backgroundSize: "26px 26px, 34px 34px", backgroundPosition: "0 0, 13px 17px" }} />
        {/* the other notices: set dressing only, no readable claims */}
        <Note x={122} y={436} w={230} h={350} rot={-5} bg="#fff3a6">
          <div style={{ fontWeight: 900, fontSize: 38, lineHeight: 1 }}>HELP</div>
          <div style={{ fontWeight: 900, fontSize: 38, lineHeight: 1 }}>WANTED</div>
          <Scribble n={4} w={95} />
          <div style={{ position: "absolute", left: 14, right: 14, bottom: 0, height: 70, display: "flex", gap: 8 }}>
            {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ flex: 1, borderLeft: i ? "3px dashed #5a4d44" : undefined, transform: i === 2 ? "rotate(4deg)" : undefined }} />)}
          </div>
        </Note>
        <Note x={128} y={846} w={224} h={240} rot={4} bg="#cfe3ff" pin="#2f9a4a">
          <div style={{ fontWeight: 900, fontSize: 34, lineHeight: 1 }}>FOR</div><div style={{ fontWeight: 900, fontSize: 34, lineHeight: 1 }}>SALE</div>
          <Scribble n={4} w={92} />
        </Note>
        <Note x={760} y={1140} w={190} h={160} rot={7} bg="#ffd6dc" pin="#e0a020">
          <div style={{ fontWeight: 900, fontSize: 26, lineHeight: 1.05 }}>LOST &amp; FOUND</div>
          <Scribble n={2} w={90} gap={16} />
        </Note>
        <Flyer id={id} t={t} />
        <HostFigure host={h} t={t} x={210} feet={1800} S={0.8} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Preview of every sponsor's board, 3 s each (Root.tsx: SponsorPreview). */
export const SPONSOR_PREVIEW_FRAMES = 3 * 90;
export const SponsorPreview: React.FC = () => {
  const f = useCurrentFrame();
  const ids: SponsorId[] = ["axon", "healthcareready", "fourpines"];
  const i = Math.min(ids.length - 1, Math.floor(f / 90));
  return <TownBoard id={ids[i]} t={(f % 90) + 20} len={200} />;
};
