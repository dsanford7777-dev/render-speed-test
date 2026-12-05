// Cut-downs of the showdown episode (the per-model Shorts): a list of frame ranges of the episode played back to
// back. Every picture and every word is the episode's own, so each claim keeps its log line in claims.md; nothing is
// re-staged. The voice for a cut is the same ranges of public/showdown/voice.mp3 joined (scripts/showdown_cut_voice.py).
// A range starts on a shot's first frame (2 frames before its first word) and ends on the next shot's first frame, so
// every join falls in a pause of the narration. Where the voice runs a little past a cut (the aligned word times are
// up to 0.1 s off the sound), a range is a few frames longer than its picture: [first, end, first picture frame, last
// picture frame] holds the picture on that shot while the sound finishes or leads in.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt, CAPTION_MUTE } from "./story";
import { FPS, words } from "./timeline";
import { Overlays, Rain } from "./Showdown";
import { ShortCaptions } from "../shared/Captions";

export type Range = [number, number] | [number, number, number, number];
export const cutTotal = (r: Range[]) => r.reduce((n, [a, b]) => n + (b - a), 0);
/** the episode frame shown at frame f of the cut */
export const cutFrame = (r: Range[], f: number) => cutAt(r, f).ef;
/** ef: the episode frame whose sound and captions play at frame f; pf: the episode frame whose picture shows */
export const cutAt = (r: Range[], f: number): { ef: number; pf: number } => {
  let at = 0;
  for (const [a, b, lo, hi] of r) {
    if (f < at + (b - a)) { const ef = a + (f - at); return { ef, pf: Math.max(lo ?? a, Math.min(hi ?? b - 1, ef)) }; }
    at += b - a;
  }
  const e = r[r.length - 1][1] - 1;
  return { ef: e, pf: e };
};
// no caption left over from the line before a range, and none from the line after it: captions stay off from a
// range's first frame to its first word, and through the frames that hold its last picture
const mutes = (r: Range[]): [number, number][] => {
  const on = words().map((w) => Math.round(w.s * FPS));
  const out: [number, number][] = [];
  for (const [a, b, , hi] of r) { out.push([a, on.find((x) => x >= a) ?? a]); if (hi !== undefined && hi + 1 < b) out.push([hi + 1, b]); }
  return out.filter(([a, b]) => b > a);
};

export const ShowdownCut: React.FC<{ ranges: Range[]; voice: string; card: React.ReactNode }> = ({ ranges, voice, card }) => {
  const f = useCurrentFrame(), kit = useKit();
  const mute = useMemo(() => [...CAPTION_MUTE, ...mutes(ranges)], [ranges]);
  const withVoice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  const { ef, pf } = cutAt(ranges, f);
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      {/* Every layer is told its episode frame (no <Freeze>: a frozen frame past this composition's own length is
          clamped). A held last picture keeps its camera moving (f runs on); a held first picture waits on its first frame. */}
      <View3D kit={kit} shot={shotAt(pf)} f={Math.max(pf, ef)} qf={f} visible />
      <Rain at={pf} />
      <Overlays at={pf} />
      <ShortCaptions words={words()} fps={FPS} mute={mute} frame={ef} />
      {card}
      {withVoice ? <Audio src={staticFile(voice)} /> : null}
    </AbsoluteFill>
  );
};

// The ranges the cuts share (episode frames; see `node scripts/shots.mjs showdown`).
// The setup without the roll call of departments ("Fire. Police. Hospital. School. Town hall.").
// It ends 9 frames after its last picture, on the fourth town hall, so "every time." finishes before the next line.
export const SETUP: Range[] = [[208, 323], [405, 866, 405, 856]];
/** "The fine print. Two runs per AI is thin: GPT doubled its survivors on identical rules." (the card shows every line) */
export const FINE_SHORT: Range[] = [[3830, 3993]];
/** the fine print up to "...called directly.", then the notice held 6 frames (a breath before the ending) */
export const FINE_FULL: Range[] = [[3830, 4075, 3830, 4068]];
// Frames 4069 to 4127 of the base composition ("The other three went through a third-party provider.") are in NO
// video: Daniel, Dec 5 2026: no video says or shows how the models were called. Every published video is a cut.
/** the whole episode as published */
export const EPISODE: Range[] = [[0, 4069], [4127, 4541, 4130, 4540]];
/** "So... which AI do you want running your town?" and the subscribe card (a cut ends on this, so its own
 *  <SubscribeTag total={its length}> plays exactly as the episode's does) */
export const END: Range[] = [[4359, 4541]];
