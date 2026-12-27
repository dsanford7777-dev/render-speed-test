// The barcode Short's captions: the shared component with this video's words and CAPTION_MUTE.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE, CAP_TIDY, HOOK_END, LOW_CAPS } from "./story";

export const Captions: React.FC = () => { const f = useCurrentFrame(), low = f < HOOK_END || LOW_CAPS.some(([a, b]) => f >= a && f < b);
  return <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={690} top={low ? 76 : 61} tidy={CAP_TIDY} />; };
