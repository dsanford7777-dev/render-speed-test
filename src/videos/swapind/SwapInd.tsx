// "Indiana on Texas's SEC schedule" (conference swap Short, runs conf-swap-1 and conf-swap-1c) on the shared football set
// (../swapfb). Shorts carry no sponsor spot. Every claim: claims.md.
import React from "react";
import { SecVideo, VideoDef } from "../swapfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const SWAPIND: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "swapind/voice.mp3" };
export const SWAPIND_FRAMES = TOTAL;
export const SwapInd: React.FC = () => <SecVideo v={SWAPIND} />;
