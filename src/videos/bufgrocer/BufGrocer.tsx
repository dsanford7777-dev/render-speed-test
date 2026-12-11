// "Starved next to 50 meals" (AIRunsEverything Short, Buffalo Blizzard): the grocer of Grok 4.7's first town (run
// buffalo-1/grok-4-7), from the run's own log. Its own script, shots and voice (public/bufgrocer/voice.mp3); the kit is a
// copy of the episode's snow kit (../buffalo). Every claim: ../buffalo/claims.md rows 5-8 and claims.md here.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays, Snow } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const BUFGROCER_FRAMES = TOTAL;
export const BufGrocer: React.FC = () => {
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
      <SubscribeTag total={BUFGROCER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.cora.o} seed={OUT.cora.seed} />
      {voice ? <Audio src={staticFile("bufgrocer/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
