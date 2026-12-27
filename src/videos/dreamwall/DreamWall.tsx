// A Short from run dream-1 (see story.ts); the episode's kit (../dream). Every claim: ../dream/claims.md.
import React from "react";
import { DreamVideo, VideoDef } from "../dream/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DREAMWALL: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dreamwall/voice.mp3" };
export const DREAMWALL_FRAMES = TOTAL;
export const DreamWall: React.FC = () => <DreamVideo v={DREAMWALL} />;
