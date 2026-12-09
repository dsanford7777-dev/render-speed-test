// "The Heisman favorite finished last" (AIRunsEverything Short): Jeremiah Smith in the four AIs' answers to question 2 of run
// heisman-1 (the four real finalists, game by game; three tries each, the boards show each AI's first answer).
// Same town, board and plates as the Heisman episode (src/videos/heisman). No pick is a real result: the real winner is
// announced Dec 12, 2026. Narration is muxed in by the render (public/heissmith/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const HEISSMITH_FRAMES = TOTAL;
export const HeisSmith: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={HEISSMITH_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("heissmith/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
