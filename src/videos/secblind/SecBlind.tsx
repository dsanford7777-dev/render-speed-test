// "We Hid Every Team's Name. The SEC Lost 6 Playoff Spots." (SEC bias Short, from runs cfp-norank-1 and cfp-blind-1);
// second cut (Dec 10 2026) on the shared football set (../secfb). Shorts carry no sponsor spot. Every claim: claims.md.
import React from "react";
import { SecVideo, VideoDef } from "../secfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const SECBLIND: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "secblind/voice.mp3" };
export const SECBLIND_FRAMES = TOTAL;
export const SecBlind: React.FC = () => <SecVideo v={SECBLIND} />;
