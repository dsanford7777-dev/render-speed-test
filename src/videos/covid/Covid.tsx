// "Four AIs, one pandemic" (AIRunsEverything episode 2): Grok 4.7, Gemini 4 Hydrogen, GPT-6.1 Terra and Claude Haiku 5.5 each
// ran the covid-19 town twice. A simulation inspired by 2020, not a recreation. NEW FORMAT (Daniel, Dec 5 2026, after the
// breakdown of the reference Short): a skin per AI's town, a dive onto each town hall, the camera travels between shots,
// parts run from fewest alive to most, no fine-print block, no end card (the channel plate stands in the town).
// One persistent 3D canvas posed per frame (View3D), labels and captions on top. Narration is muxed in by the render
// (public/covid/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const COVID_FRAMES = TOTAL;
export const Covid: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={COVID_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />
      {voice ? <Audio src={staticFile("covid/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
