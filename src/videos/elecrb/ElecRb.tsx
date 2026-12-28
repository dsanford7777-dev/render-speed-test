// The running backs of the "most electrifying college player" bracket (AIRunsEverything). Run electric-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const ELECRB: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "elecrb/voice.mp3" };
export const ELECRB_FRAMES = lengthOf(ELECRB);
export const ElecRb: React.FC = () => <EasyVideo v={ELECRB} />;
