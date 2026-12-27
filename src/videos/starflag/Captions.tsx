// Captions: the shared component with this video's words; a label speaks in their place over CAPTION_MUTE.
import React from "react";
import { ShortCaptions } from "../shared/Captions";
import { FPS, words } from "./timeline";
import { CAPTION_MUTE, CAP_TIDY } from "./story";

export const Captions: React.FC = () => <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} maxWidth={690} tidy={CAP_TIDY} />;
