// A Short from run draft-2 (see story.ts); the episode's kit (../draft). Every claim: ../draft/claims.md.
import React from "react";
import { DraftVideo, VideoDef } from "../draft/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DRAFTGROK: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "draftgrok/voice.mp3" };
export const DRAFTGROK_FRAMES = TOTAL;
export const DraftGrok: React.FC = () => <DraftVideo v={DRAFTGROK} />;
