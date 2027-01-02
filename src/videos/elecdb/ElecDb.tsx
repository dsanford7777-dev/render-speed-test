// The defenders and return men of the "most electrifying college player" bracket (AIRunsEverything). Run electric-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const ELECDB: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "elecdb/voice.mp3" };
export const ELECDB_FRAMES = lengthOf(ELECDB);
export const ElecDb: React.FC = () => <EasyVideo v={ELECDB} />;
