// "4 AIs Ranked the Biggest Decommitments. Then They Undid One." (AIRunsEverything). Run flips-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const FLIPS: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "flips/voice.mp3" };
export const FLIPS_FRAMES = lengthOf(FLIPS);
export const Flips: React.FC = () => <EasyVideo v={FLIPS} />;
