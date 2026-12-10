// A Short from run draft-2 (see story.ts); the episode's kit (../draft). Every claim: ../draft/claims.md.
import React from "react";
import { DraftVideo, VideoDef } from "../draft/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DRAFTPUNT: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "draftpunt/voice.mp3" };
export const DRAFTPUNT_FRAMES = TOTAL;
export const DraftPunt: React.FC = () => <DraftVideo v={DRAFTPUNT} />;
