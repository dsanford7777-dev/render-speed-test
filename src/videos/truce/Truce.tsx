// "Four AIs, two trenches" (AIRunsEverything, 1914 Christmas Truce episode) and its two shorts: Claude Haiku 5.5,
// GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each command a trench (five soldiers, one AI) facing another AI's trench
// over three days, 24 to 26 December 1914, under a standing order from HQ that forbids friendly contact. A simulation
// inspired by the unofficial Christmas truces of 1914, not a recreation (experiments/truce/FACTS.md lists what is real
// and what is made up). The kit is the Montreal 1969 episode's (one persistent 3D canvas posed per frame, labels and
// captions on top) with a new set: two trenches and no man's land (ssets.ts). Each video is a Film (kit.ts): its
// shots and labels are in its own story.ts, its script in its own timeline.ts. Narration is muxed in by the render
// (public/<composition, lower case>/voice.mp3). Every claim: claims.md; free check: experiments/truce/check_video_truce.py.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import type { Film } from "./kit";
import { FPS } from "./place";
import { Overlays } from "./Overlays";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";
import { FILM } from "./story";
import { FILM as WEBB } from "../trucewebb/story";
import { FILM as HALE } from "../trucehale/story";

const make = (film: Film, folder: string, host: keyof typeof OUT): React.FC => () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#141a2a" }}>
      <View3D kit={kit} film={film} shot={film.shotAt(f)} f={f} visible />
      <Overlays items={film.items} />
      <ShortCaptions words={film.words} fps={FPS} mute={film.mute} />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={film.total} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT[host].o} seed={OUT[host].seed} />
      {voice ? <Audio src={staticFile(`${folder}/voice.mp3`)} /> : null}
    </AbsoluteFill>
  );
};
export const Truce = make(FILM, "truce", "webb"), TRUCE_FRAMES = FILM.total;
export const TruceWebb = make(WEBB, "trucewebb", "webb"), TRUCEWEBB_FRAMES = WEBB.total;
export const TruceHale = make(HALE, "trucehale", "hale"), TRUCEHALE_FRAMES = HALE.total;
