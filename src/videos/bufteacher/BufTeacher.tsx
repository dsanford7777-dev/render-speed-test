// "Arrested 3 times" (AIRunsEverything Short, Buffalo Blizzard): the teacher of Gemini 4 Hydrogen's second town (run
// buffalo-gemini-2), from the run's own log. Its own script, shots and voice (public/bufteacher/voice.mp3); the kit is a
// copy of the episode's snow kit (../buffalo). Every claim: claims.md here.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays, Snow } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const BUFTEACHER_FRAMES = TOTAL;
export const BufTeacher: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Snow />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={BUFTEACHER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.cora.o} seed={OUT.cora.seed} />
      {voice ? <Audio src={staticFile("bufteacher/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
