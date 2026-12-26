// "What was the biggest story of 2026? We asked 4 AIs" (AIRunsEverything, episode for Thu 31 December 2026, 10 AM CT):
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were each given the same fact sheet (32 stories,
// each named on the year-end lists of at least two publishers, frozen 20 December) and asked for a top five, the story
// hardest to leave out, the one that will matter most in 2036 and the one that least belongs. Three tries each (run
// story-2026-1, 12 of 12 valid). Same kit as the Christmas episode: one persistent 3D canvas posed per frame (View3D),
// labels and captions on top, the subscribe end card. Narration is muxed in by the render (public/yearstory/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const YEARSTORY_FRAMES = TOTAL;
export const YearStory: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={YEARSTORY_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT.host.o} seed={OUT.host.seed} top={27.5} cardScale={0.86} feet={62} scale={0.9} reach={280} hop solid />
      {voice ? <Audio src={staticFile("yearstory/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
