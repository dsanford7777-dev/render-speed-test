// "No AI put Alabama in the playoff. Then it grew to 24 teams." (AIRunsEverything short): Alabama's path through the 11 valid
// answers of the 24-team run, and its absence from the 12-team run's 12 answers. Its own story, not a cut of the episode.
// Every score is an AI's own pick. Same kit as the 24-team episode (src/videos/cfpbig): one persistent 3D canvas posed per
// frame (View3D), labels and captions on top, the subscribe end card. Narration is muxed in by the render
// (public/cfpala/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const CFPALA_FRAMES = TOTAL;
export const CfpAla: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={CFPALA_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("cfpala/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
