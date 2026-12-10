// "One Rule Took Alabama From 1 Playoff Bracket to 10" (SEC bias Short, from runs cfp-norank-1 and cfp-secbias-1); second
// cut (Dec 10 2026) on the shared football set (../secfb). Shorts carry no sponsor spot. Every claim: claims.md.
import React from "react";
import { SecVideo, VideoDef } from "../secfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const SECBAMA: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "secbama/voice.mp3" };
export const SECBAMA_FRAMES = TOTAL;
export const SecBama: React.FC = () => <SecVideo v={SECBAMA} />;
