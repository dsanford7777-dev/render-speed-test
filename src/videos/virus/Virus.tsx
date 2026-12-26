// "We gave 4 AIs a deadly virus. Then we banned lockdowns." (AIRunsEverything, AI survival episodes): run virus-1, 24 towns.
// A made-up virus in a game with our own rules, not evidence about real lockdowns. Same street and format as the world hunger
// episode. Narration is muxed in by the render (public/virus/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const VIRUS_FRAMES = TOTAL;
export const Virus: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={VIRUS_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run the town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("virus/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
