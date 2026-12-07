// "Four AIs, no police" (AIRunsEverything, Montreal 1969 episode): Claude Haiku 5.5, Grok 4.7, GPT-6.1 Terra and Gemini 4 Hydrogen
// each ran the montreal-1969 town twice (the police and the court cannot arrest or fine). A simulation inspired by
// Montreal's day without police (Oct 7, 1969), not a recreation. Same format as the COVID-19 episode: a skin per AI's
// town, a dive onto each town hall, the camera travels between shots, parts run from fewest alive to most, and the
// subscribe card at the end. One persistent 3D canvas posed per frame (View3D), labels and captions on top. Narration
// is muxed in by the render (public/montreal/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const MONTREAL_FRAMES = TOTAL;
export const Montreal: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={MONTREAL_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />
      {voice ? <Audio src={staticFile("montreal/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
