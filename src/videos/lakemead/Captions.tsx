// The Wind River Short's captions: the shared component (shared/Captions.tsx) with this video's words and the stretches where
// a label speaks in the captions' place (CAPTION_MUTE in story.ts). maxWidth 690: Lake Mead review 3 measured 800-900 px lines at the default 790.
import React from "react";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE } from "./story";

export const Captions: React.FC = () => <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={690} />;
