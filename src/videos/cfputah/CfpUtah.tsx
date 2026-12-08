// "4 AIs ran the playoff 11 times. Unbeaten Utah won zero." (AIRunsEverything short): Utah's path through the 11 valid
// answers of the 24-team run. Its own story, not a cut of the episode.
// Every score is an AI's own pick. Same kit as the 24-team episode (src/videos/cfpbig): one persistent 3D canvas posed per
// frame (View3D), labels and captions on top, the subscribe end card. Narration is muxed in by the render
// (public/cfputah/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const CFPUTAH_FRAMES = TOTAL;
export const CfpUtah: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={CFPUTAH_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("cfputah/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
