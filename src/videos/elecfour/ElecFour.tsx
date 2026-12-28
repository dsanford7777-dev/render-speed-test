// The final four of the "most electrifying college player" bracket (AIRunsEverything). Run electric-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const ELECFOUR: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "elecfour/voice.mp3" };
export const ELECFOUR_FRAMES = lengthOf(ELECFOUR);
export const ElecFour: React.FC = () => <EasyVideo v={ELECFOUR} />;
