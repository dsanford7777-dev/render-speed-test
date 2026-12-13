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
import { SponsorBreak, OutsideSpot, sponsorBreak } from "../shared/SponsorSpot";
import { SEG_TIMES } from "./timeline";
import { OUT } from "./world";
import { FILM } from "./story";
import { FILM as WEBB } from "../trucewebb/story";
import { FILM as HALE } from "../trucehale/story";

// The episode carries a sponsor spot (Daniel's card tap, Dec 10 2026: Healthcare Ready): the narrator's line goes in
// the pause before segment 4, after the setup and before the first front's story. 259 = len printed by
// scripts/sponsor_mix.py, 1.124745 = the voice's tempo in the Align log; run sponsor_mix.py again after every align.
// The shorts have no spot.
const SP = sponsorBreak("healthcareready", SEG_TIMES, 4, 259, 1.124745);
type Spot = typeof SP;

/** the 3D film and its labels on the episode's own clock (inside SponsorBreak the frame is the episode's, slowed
 *  under the spot); `outer` is the video's frame, which the framing check logs */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>>; film: Film; outer: number }> = ({ kit, film, outer }) => {
  const f = useCurrentFrame();
  return (
    <>
      <View3D kit={kit} film={film} shot={film.shotAt(Math.floor(f))} f={f} qf={outer} visible />
      <Overlays items={film.items} />
    </>
  );
};

const make = (film: Film, folder: string, host: keyof typeof OUT, sp?: Spot): React.FC => () => {
  const outer = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  const body = <Body kit={kit} film={film} outer={outer} />;
  const caps = <ShortCaptions words={film.words} fps={FPS} mute={film.mute} />;
  return (
    <AbsoluteFill style={{ background: "#141a2a" }}>
      {sp ? <SponsorBreak {...sp}>{body}</SponsorBreak> : body}
      {sp ? <OutsideSpot at={sp.at} len={sp.len}>{caps}</OutsideSpot> : caps}
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={film.total + (sp ? sp.len : 0)} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT[host].o} seed={OUT[host].seed} />
      {voice ? <Audio src={staticFile(sp ? `${folder}/mix.m4a` : `${folder}/voice.mp3`)} /> : null}
    </AbsoluteFill>
  );
};
export const Truce = make(FILM, "truce", "pike", SP), TRUCE_FRAMES = FILM.total + SP.len;
export const TruceWebb = make(WEBB, "trucewebb", "pike"), TRUCEWEBB_FRAMES = WEBB.total;
export const TruceHale = make(HALE, "trucehale", "pike"), TRUCEHALE_FRAMES = HALE.total;
