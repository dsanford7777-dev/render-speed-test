// Short from run story-2026-1 (Thu 31 December 2026, 7 PM CT): which of the 32 stories least belongs? Gemini cut the
// Knicks' title 3 times, Claude cut Grand Theft Auto VI twice, GPT and Grok cut celebrity deaths and the World Cup.
// Same kit as the episode (src/videos/yearstory).
// Narration is muxed in by the render (public/yearstorycut/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const YEARSTORYCUT_FRAMES = TOTAL;
export const YearStoryCut: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={YEARSTORYCUT_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT.host.o} seed={OUT.host.seed} top={27.5} cardScale={0.86} feet={62} scale={0.9} reach={280} hop solid />
      {voice ? <Audio src={staticFile("yearstorycut/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
