// "Is Christmas idol worship? We asked four AIs to make the case" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra,
// Grok 4.7 and Gemini 4 Hydrogen were each given the same evidence sheet and asked, exhibit by exhibit, whether a
// Christmas custom came from pagan worship and whether it is idol worship by the Bible's own standard. Nobody was given
// a side. Three tries each (run christmas-1); the video shows each AI's first valid answer. A verdict here is an AI's
// opinion on the evidence, not the channel's: the video has no host verdict.
// Same format as the conference episode: one persistent 3D canvas posed per frame (View3D), labels and captions on top,
// the subscribe end card. Narration is muxed in by the render (public/hires/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const HIRES_FRAMES = TOTAL;
export const Hires: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={HIRES_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("hires/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
