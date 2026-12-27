// The Liberty Bell's outline and where its features sit: plain maths (no three.js), shared by the texture, the props and story.ts.
// ---- the bell's outline (lip at y 0, crown at y 0.91), resampled evenly by arc length so the texture is not stretched ----
const CTRL: [number, number][] = [[0.598, 0.0], [0.602, 0.022], [0.588, 0.058], [0.55, 0.115], [0.495, 0.215], [0.448, 0.335], [0.412, 0.465],
  [0.386, 0.595], [0.37, 0.715], [0.36, 0.795], [0.354, 0.835], [0.334, 0.872], [0.28, 0.896], [0.16, 0.906], [0.0, 0.91]];
const dense: [number, number][] = [];
for (let i = 0; i < CTRL.length - 1; i++) for (let k = 0; k < 20; k++) { const t = k / 20, [a, b] = [CTRL[i], CTRL[i + 1]]; dense.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
dense.push(CTRL[CTRL.length - 1]);
const acc: number[] = [0]; for (let i = 1; i < dense.length; i++) acc.push(acc[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
/** the outline's whole length along the surface (metres) */
export const ARC = acc[acc.length - 1];
/** the outline as (r, y) points evenly spaced along the surface, lip first */
export const PROFILE: [number, number][] = Array.from({ length: 61 }, (_, j) => { const s = (j / 60) * ARC; let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
  const t = (s - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]); return [dense[i - 1][0] + (dense[i][0] - dense[i - 1][0]) * t, dense[i - 1][1] + (dense[i][1] - dense[i - 1][1]) * t]; });
/** texture v (0 lip .. 1 crown) at height y, and the radius there */
export const vAtY = (y: number) => { let i = 1; while (i < dense.length - 1 && dense[i][1] < y) i++; const t = (y - dense[i - 1][1]) / Math.max(1e-6, dense[i][1] - dense[i - 1][1]); return (acc[i - 1] + (acc[i] - acc[i - 1]) * t) / ARC; };
export const rAtY = (y: number) => { let i = 1; while (i < dense.length - 1 && dense[i][1] < y) i++; const t = (y - dense[i - 1][1]) / Math.max(1e-6, dense[i][1] - dense[i - 1][1]); return dense[i - 1][0] + (dense[i][0] - dense[i - 1][0]) * t; };

/** where the features sit (heights on the bell, metres) */
export const BY = { line1: 0.775, line2: 0.735, face: 0.53, gapTop: 0.48, crackTop: 0.8 };

