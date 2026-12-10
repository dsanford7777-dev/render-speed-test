// A Short from run dream-1 (see story.ts); the episode's kit (../dream). Every claim: ../dream/claims.md.
import React from "react";
import { DreamVideo, VideoDef } from "../dream/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DREAMLEAD: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dreamlead/voice.mp3" };
export const DREAMLEAD_FRAMES = TOTAL;
export const DreamLead: React.FC = () => <DreamVideo v={DREAMLEAD} />;
