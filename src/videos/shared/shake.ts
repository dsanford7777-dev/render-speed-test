// Camera shake: ONE setting for every video. Change the numbers here, not in a video's own kit.
// Daniel, Dec 12 2026 (after a viewer asked to "nix the screen shaking"): "we need to not do as much shaking with the
// camera". 1 = the old look (a jolt that flipped direction every frame on each beat, and a steady hand-held drift).
export const SHAKE = {
  /** the short jolt on a beat (a number said, a stamp landing): size against the old jolt */
  kick: 0.3,
  /** the slow hand-held drift under every 3D shot: size against the old drift */
  sway: 0.5,
};

/** One beat's jolt, e frames after it starts (0..6), for a kit's kick(): replaces the old
 *  `(e % 2 ? -1 : 1) * k * (1 - e / 7)`, which flipped every frame (a 15 Hz rattle). Now one soft dip and back,
 *  dying out over the same 7 frames, scaled by SHAKE.kick. */
export const kickWave = (e: number, k = 1): number => SHAKE.kick * k * Math.sin(((e + 1) * Math.PI) / 4) * (1 - e / 7);
