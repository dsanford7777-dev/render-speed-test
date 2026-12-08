// The Claudette Colvin Short's captions: the shared component (shared/Captions.tsx) with this video's words and the stretches where
// a label speaks in the captions' place (CAPTION_MUTE in story.ts). Copy this file into a new video as it is.
import React from "react";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE } from "./story";

export const Captions: React.FC = () => <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} />;
