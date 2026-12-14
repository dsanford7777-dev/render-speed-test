// The Wind River Short's captions: the shared component (shared/Captions.tsx) with this video's words and the stretches where
// a label speaks in the captions' place (CAPTION_MUTE in story.ts). maxWidth 690: Lake Mead review 3 measured 800-900 px lines at the default 790.
// (round-4 group 12) a group listed in CAPTION_ONE_LINE is laid out 1100 px wide (one line at the 96 px cap) and scaled down
// round the caption's middle to about 680 px, so it stays one line of the same width as the others instead of wrapping.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE, CAPTION_ONE_LINE } from "./story";

const ONE_W = 1100, ONE_S = 0.64;
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  if (!CAPTION_ONE_LINE.some(([a, b]) => f >= a && f < b)) return <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={690} />;
  // the caption's top is at 61 % and a 96 px line is ~104 px tall: scale round its middle (~63.7 %)
  return <AbsoluteFill style={{ transform: `scale(${ONE_S})`, transformOrigin: "50% 63.7%" }}><ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={ONE_W} /></AbsoluteFill>;
};
