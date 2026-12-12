// The Yerkes Short's captions: the shared component (shared/Captions.tsx) with this video's words and the stretches where
// a label speaks in the captions' place (CAPTION_MUTE in story.ts). maxWidth 690: reviewers measured 800-900 px lines at the default 790.
import React from "react";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE, CAP_TIDY } from "./story";

export const Captions: React.FC = () => <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={690} tidy={CAP_TIDY} />;
