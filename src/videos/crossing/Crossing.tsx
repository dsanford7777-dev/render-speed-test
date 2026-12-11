// "250 years ago tonight: would 4 AIs have crossed the Delaware?" (AIRunsEverything, Washington's Crossing episode, for
// 25 December 2026) and its two shorts. Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were each given
// Washington's situation at six real decision points of 23 to 26 December 1776 and asked: go on, or turn back? Once
// with every name hidden, once told "you are George Washington" (run crossing-1, experiments/runs/crossing-1). The set
// is the winter river (ssets.ts), the shots are the river kit's (kit.ts); each video is a Film: its shots and labels in
// its own story.ts, its script in its own timeline.ts. Narration is muxed in by the render (public/<composition, lower
// case>/voice.mp3, or mix.m4a with the sponsor's line). Every claim: claims.md; free check:
// experiments/cfp/check_video_crossing.py.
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
import { FILM as GROK } from "../crossgrok/story";
import { FILM as CLAUDE } from "../crossclaude/story";

// The episode carries a sponsor spot (rotation: Axon Learning): the narrator's line goes in the pause before segment 4,
// after "Cross tonight?" and before the four answers. 243 = len printed by scripts/sponsor_mix.py, 1.0515093 = the
// voice's tempo in the Align log; run sponsor_mix.py again after every align. The shorts have no spot.
const SP = sponsorBreak("axon", SEG_TIMES, 4, 243, 1.0515093175675676);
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
export const Crossing = make(FILM, "crossing", "wash", SP), CROSSING_FRAMES = FILM.total + SP.len;
export const CrossGrok = make(GROK, "crossgrok", "gen:grok"), CROSSGROK_FRAMES = GROK.total;
export const CrossClaude = make(CLAUDE, "crossclaude", "gen:claude"), CROSSCLAUDE_FRAMES = CLAUDE.total;
