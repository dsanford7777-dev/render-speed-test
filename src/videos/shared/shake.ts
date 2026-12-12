// Camera shake: ONE setting for every video. Change the numbers here, not in a video's own kit.
// Daniel, Dec 12 2026 (after a viewer asked to "nix the screen shaking"): "we need to not do as much shaking with the
// camera". He then checked a before/after (12:29 PM CT): "The drift is much better I think. I do like the jolt in the old
// videos though" -> the beat jolt stays as it was, the hand-held drift is halved. 1 = the old look.
export const SHAKE = {
  /** the short jolt on a beat (a number said, a stamp landing): size against the old jolt (Daniel likes it: keep 1) */
  kick: 1,
  /** the slow hand-held drift under every 3D shot: size against the old drift */
  sway: 0.5,
};

/** One beat's jolt, e frames after it starts (0..6), for a kit's kick(): the old jolt (flips every frame and dies out
 *  over 7 frames), scaled by SHAKE.kick. */
export const kickWave = (e: number, k = 1): number => SHAKE.kick * (e % 2 ? -1 : 1) * k * (1 - e / 7);
