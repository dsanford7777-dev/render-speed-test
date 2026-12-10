// "Three AIs, one score" (AIRunsEverything Short): the first playoff game, Indiana at BYU, in run cfp-picks-1.
// Every score is an AI's pick, not a result. No sponsor spot (Shorts don't get one). One persistent 3D canvas posed per
// frame (View3D), labels and captions on top. Narration is muxed in by the render (public/picksbyu/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const PICKSBYU_FRAMES = TOTAL;
export const PicksByu: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={PICKSBYU_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("picksbyu/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
