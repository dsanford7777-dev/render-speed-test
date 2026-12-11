// "Alabama in the Pac-12" (conference swap Short, runs conf-swap-1 and conf-swap-1c) on the shared football set (../swapfb).
// Shorts carry no sponsor spot. Every claim: claims.md.
import React from "react";
import { SecVideo, VideoDef } from "../swapfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const SWAPBAMA: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "swapbama/voice.mp3" };
export const SWAPBAMA_FRAMES = TOTAL;
export const SwapBama: React.FC = () => <SecVideo v={SWAPBAMA} />;
