// A one-agent Short: one persistent 3D canvas posed per frame from the Short's own story (kit.ts makeStory), its
// labels and captions on top, the subscribe card last. The narration is muxed in by the render (public/<short>/voice.mp3).
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { Overlays } from "./Overlays";
import { ShortCaptions } from "../shared/Captions";
import { FPS } from "../covid/place";
import type { Story } from "./kit";

export const Solo: React.FC<{ story: Story; voice: string; card?: React.ReactNode }> = ({ story, voice, card }) => {
  const f = useCurrentFrame(), kit = useKit();
  const withVoice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} story={story} shot={story.shotAt(f)} f={f} visible />
      <Overlays items={story.items} />
      <ShortCaptions words={story.words} fps={FPS} mute={story.mute} />
      {card}
      {withVoice ? <Audio src={staticFile(voice)} /> : null}
    </AbsoluteFill>
  );
};
