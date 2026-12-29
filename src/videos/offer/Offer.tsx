// "4 AIs play a five-star quarterback with four offers" (AIRunsEverything). Run offer-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const OFFER: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "offer/voice.mp3" };
export const OFFER_FRAMES = lengthOf(OFFER);
export const Offer: React.FC = () => <EasyVideo v={OFFER} />;
