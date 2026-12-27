// The White House Short's captions: the shared component with this video's words and CAPTION_MUTE.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE, CAP_TIDY, HOOK_END } from "./story";

export const Captions: React.FC = () => <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={690} top={useCurrentFrame() < HOOK_END ? 78 : 61} tidy={CAP_TIDY} />;
