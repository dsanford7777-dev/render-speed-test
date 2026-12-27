// "4 AIs vs a Rogue AI. Then Each One Hunted Itself." (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen each lead ten people against a rogue AI played by each of the four, themselves included, twice (run takeover-1).
// A simulation. The narration is muxed in by the render (public/takeover/voice.mp3). Every claim: claims.md.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt, ITEMS } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const TAKEOVER_FRAMES = TOTAL;
export const Takeover: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit(), items = useMemo(ITEMS, []);
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays items={items} />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={TAKEOVER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT.tom.o} seed={OUT.tom.seed} />
      {voice ? <Audio src={staticFile("takeover/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
