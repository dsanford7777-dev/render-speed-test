// The Chariot (the first Rose Bowl): every shot's camera, cast and props, frame by frame. Cuts come from the narration
// (timeline.ts) and sit on caption group starts, so re-timing the voice re-times the shots. Sets are in place.ts; in each,
// cameras mostly sit on the -z side looking toward +z (world +x is screen LEFT). No team logos or marks: plain colours only.
import type { Expr } from "../bridge/toon";
import { V3, FPS, Pk, St, Sn, LANE_FAR, SetKey, groundY } from "./place";
import { TOTAL, words } from "./timeline";
import { groupWords } from "../shared/capgroup";
import { SHAKE } from "../shared/shake";
export type { V3 };

export type ShotDef = { id: number; g: string; a: number; b: number; k: "3d" };
/** park: Tournament Park; street: a sunny Pasadena street; snow: a snowed-in Eastern street */
export type Light = "park" | "street" | "snow";

/** the captions' tidy grouping (shared/capgroup.ts) and the phrases it must never split */
export const CAP_TIDY = { size: 55, width: 690, keep: ["rose bowl", "roman chariot", "chariot races", "8 minutes", "1,000 seats", "7,000 fans", "14 years", "tournament of roses", "new york", "college football", "49 to nothing", "20,000", "ostrich race", "washington state", "14 to nothing", "dirt track", "4 horses"] };
export const GROUPS = groupWords(words(), [], FPS, CAP_TIDY);
export const GROUP_STARTS = GROUPS.map((g) => Math.ceil(g.s * FPS));
const snap = (f: number) => (f === 0 ? 0 : GROUP_STARTS.reduce((b, g) => (Math.abs(g - f) < Math.abs(b - f) ? g : b), GROUP_STARTS[0]));
/** the caption group that starts with these words (its first frame; -1 if none, never throws: Root imports every comp) */
const G = (head: string) => { const h = head.toLowerCase(); const g = GROUPS.find((x) => x.ws.map((w) => w.w.toLowerCase().replace(/[^\w'$,.-]/g, "")).join(" ").replace(/[.,]+$/, "").startsWith(h)); if (!g) return -1; return Math.ceil(g.s * FPS); };

// every cut on a caption group's start (no shot under 45 frames)
const CUTS: [string, number][] = [
  ["hookA", 0],                         // The first Rose Bowl was such a blowout that its hosts dropped football...
  ["hookB", G("and turned")],           // and turned to Roman chariot races instead.
  ["quit", G("the losing")],            // The losing team gave up with 8 minutes on the clock.
  ["seats", G("the field")],            // The field had about 1,000 seats,
  ["stampede", G("and more")],          // and more than 7,000 fans stampeded for them.
  ["years", G("and football")],         // And football didn't come back for 14 years.
  ["float", G("you see")],              // You see, Pasadena started its Tournament of Roses to show off winter sunshine
  ["buried", G("to snowed")],         // to snowed-in Easterners. "In New York, people are buried in snow,"
  ["founder", G("a founder")],          // a founder said. "Here our flowers are blooming."
  ["organizers", G("then")],            // Then, in 1902, the organizers tried something bigger: college football.
  ["snowteam", G("college football")],  // college football. Michigan's team came from the snow...
  ["crush", G("and crushed")],          // and crushed Stanford, 49 to nothing.
  ["handshake", G("with 8 minutes left")],           // With 8 minutes left, Stanford's captain offered to quit. Michigan agreed.
  ["worried", G("organizers feared")],  // Organizers feared blowouts would keep crowds away.
  ["out", G("so football")],            // So football was out,
  ["race", G("the big show")],          // (and soon) the big show was Roman chariot racing.
  ["horses", G("4 horses")],            // 4 horses to a chariot, thundering around a dirt track,
  ["crowds", G("before")],              // before crowds of more than 20,000.
  ["ostrich", G("other years")],        // Other years brought an ostrich race, where a bird threw its rider,
  ["elephant", G("and an elephant")],   // and an elephant racing a camel. The elephant won.
  ["broken", G("but chariot")],         // But chariot teams were expensive, and dangerous.
  ["y1916", G("so in 1916")],           // So in 1916, football came back to stay.
  ["wsu", G("washington state")],       // Washington State beat Brown, 14 to nothing. Another shutout.
  ["kickoff", G("so when")],            // So when the Rose Bowl kicks off, remember:
  ["chariotend", G("for years")],       // for years, its big show was a chariot race.
  ["end", G("which would")],            // Which would you rather watch: the game, or the chariots? (the end card)
];
export const SHOTS: ShotDef[] = CUTS.map(([g, a]) => [g, snap(Math.max(0, a))] as [string, number]).map(([g, a], i, L) => ({ id: i + 1, g, a, b: i === L.length - 1 ? TOTAL : L[i + 1][1], k: "3d" as const }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Person3 = { who: string; p: V3; expr: Expr; look?: number; headTilt?: number; facing?: -1 | 0 | 1; wave?: number; low?: boolean; extra?: boolean;
  march?: number; hw?: V3[]; s?: number; tilt?: number; mode?: "stand" | "sit" | "kneel" | "kneel2";
  skinHands?: boolean;
  lean?: number; eyes?: number; seated?: boolean; air?: boolean; noCast?: boolean; onBoard?: boolean; y0?: number;
  /** the way they face (a yaw: 0 = +z); set it for anyone a camera could get behind */
  heading?: number;
  /** in profile: walking/running (phase) or standing (stand) or seated (sit); mirror = facing -x; carry = hands out to a point */
  side?: { phase: number; mirror: boolean; stride?: number; carry?: V3; carry2?: V3; stand?: boolean; point?: V3; sit?: boolean; kneel?: boolean; ride?: boolean } };
export type CardKind = "letter";
export type Card = { kind: CardKind; p: V3; spin: number; s: number; flat?: boolean; wall?: boolean };
export type Gait = "stand" | "walk" | "trot" | "canter" | "gallop";
export type St3 = {
  light: Light;
  flatSun?: boolean;
  cam: Cam; dof?: number; focus?: V3; closeup?: boolean; shadowR?: number; sun?: V3;
  people?: Person3[]; subjects?: [string, V3, number][];
  cards?: Card[]; grips?: V3[];
  wholes?: [string, V3, V3][];
  /** the park's era: "1902" (the small bleachers, goal posts), "chariot" (the long grandstand, no goal posts), "1916" */
  era?: "1902" | "chariot" | "1916";
  /** the painted crowd in the stands (default on) */
  crowd?: boolean;
  /** single horses (no rider) */
  horses?: { p: V3; yaw: number; gait: Gait; phase: number }[];
  /** chariot teams: n horses abreast 3.55 m ahead of the chariot at p, heading yaw (+x = 0); reins to the driver's hands */
  teams?: { p: V3; yaw: number; gait: Gait; phase: number; n?: number; hands?: V3 }[];
  fg?: { kind: string; p: V3; yaw?: number; w?: number; s?: number; tilt?: number; roll?: number; ph?: number; gait?: number; off?: number }[];
  likeOk?: string[];
  crop?: string[];
};

// ---------------- helpers ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const L3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
const mix = (a: Cam, b: Cam, k: number): Cam => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const move = (a: Shot, b: Shot, f: number, f0: number, f1: number, ease: (u: number) => number = smooth): Cam => mix(full(a), full(b), ease((f - f0) / Math.max(1, f1 - f0)));
const u01 = (s: { a: number; b: number }, f: number) => clamp01((f - s.a) / Math.max(1, s.b - s.a));
const P = (who: string, p: V3, expr: Expr, look = 0, extra: Partial<Person3> = {}): Person3 => ({ who, p, expr, look, noCast: true, ...extra });
const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
const head = (p: V3, y = 1.5): V3 => add(p, 0, y, 0);
const PI = Math.PI;
const camRight = (c: Cam): V3 => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1; return [-fz / l, 0, fx / l]; };
/** a walk's or run's phase at frame f */
const ph = (f: number, rate = 0.06, o = 0) => (((f * rate + o) % 1) + 1) % 1;
const gnd = (set: SetKey, p: V3): V3 => [p[0], groundY(set, p[0], p[2]), p[2]];
void gnd;

/** the standard framing for a standing figure (or a pair's middle) at p: camera d m in front (-z), `side` m to screen left,
 *  `up` m up, aimed at height ly; a push of `push` m in over the shot */
const std = (s: { a: number; b: number }, f: number, p: V3, side = 0, d = 5, push = 0.4, ly = 1.6, up = 1.6): Cam => {
  const a: Shot = { pos: add(p, side, up, -d), look: add(p, side * 0.25, ly, 0) };
  const b: Shot = { pos: add(a.pos, 0, 0, push), look: a.look };
  return move(a, b, f, s.a, s.b); };

/** a runner in profile at p heading toward -x (dir -1, screen right in a +z camera) or +x (dir 1); carrying the ball: the
 *  hand tucked at the chest, the ball there (returned as fg) */
const runner = (who: string, p: V3, dir: 1 | -1, f: number, expr: Expr = "set", rate = 0.09, ball = false, extra: Partial<Person3> = {}) => {
  const hand = add(p, dir * 0.2, 1.08, 0);
  return { q: P(who, p, expr, 0, { side: { phase: ph(f, rate, who.length * 0.13), mirror: dir < 0, stride: 1.15, carry: ball ? hand : undefined }, ...extra }),
    ball: ball ? [{ kind: "ball", p: add(hand, dir * 0.04, 0, -0.14), yaw: 0 }] : [] }; };

/** a chariot at p heading yaw (0 = +x) having travelled `dist` metres: the team ahead, the driver standing on its floor with
 *  the reins in both hands. Seen side-on the driver is drawn in profile, otherwise face-on */
const chariot = (p: V3, yaw: number, dist: number, who: string, cam: Cam, expr: Expr = "set", gait: Gait = "gallop") => {
  const fx = Math.cos(yaw), fz = -Math.sin(yaw), hands = add(p, fx * 0.42, 1.68, fz * 0.42), dp = add(p, -fx * 0.12, 0.69, -fz * 0.12);
  const vx = cam.look[0] - cam.pos[0], vz = cam.look[2] - cam.pos[2], vl = Math.hypot(vx, vz) || 1, along = (fx * vx + fz * vz) / vl;
  const sideOn = Math.abs(along) < 0.55;
  const q: Person3 = sideOn ? P(who, dp, expr, 0, { onBoard: true, y0: 0.69, side: { phase: 0, mirror: fx < 0, stand: true, carry: hands } })
    : P(who, dp, expr, 0, { onBoard: true, y0: 0.69, heading: Math.atan2(fx, fz), hw: [add(hands, -fz * 0.12, 0, fx * 0.12), add(hands, fz * 0.12, 0, -fx * 0.12)] });
  return { team: { p, yaw, gait, phase: ph(dist / 6.8, 1), n: 4, hands }, fg: { kind: "chariot", p, yaw, ph: dist / 3.9, gait: 1 }, q,
    box: ["the chariot", add(p, -1.2, 0, -1.6), add(p, 1.2, 2.4, 1.6)] as [string, V3, V3], hands }; };

/** the far straight (z = LANE_FAR) in front of the grandstand, x along it */
const FAR = (x: number, dz = 0): V3 => Pk(x, 0, LANE_FAR + dz);

// ---------------- the shots ----------------
export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // The first Rose Bowl was such a blowout...: 1902, the field in front of the little bleachers: a Michigan runner (dark blue)
  // with the ball runs past a Stanford player (red) left behind (pill 49-0)
  hookA: (s, f) => { const u = u01(s, f), x = 2.4 - 4.4 * u, R0 = Pk(x, 0, 22), C0 = Pk(x + 1.6 - 0.6 * u, 0, 25);
    const r1 = runner("mich1", R0, -1, f, "smile", 0.1, true), r2 = runner("stan1", C0, -1, f, "nervous", 0.1);
    const cam = full({ pos: Pk(x + 0.2, 1.4, 16.2), look: Pk(x + 0.2, 1.45, 22) });
    return { light: "park", era: "1902", dof: 0.01, focus: head(R0), cam, people: [r1.q, r2.q], fg: [...r1.ball, { kind: "tufts", p: Pk(x - 0.4, 0, 18.6), w: 1 }],
      subjects: [["the runner", head(R0), 0.3], ["the ball", r1.ball[0].p, 0.1]] }; },
  // ...and turned to Roman chariot races instead.: a four-horse chariot galloping along the dirt straight, coming on at a slant,
  // the long grandstand full behind
  hookB: (s, f) => { const u = u01(s, f), x = 7 - 12 * u, p = FAR(x);
    const cam = move({ pos: Pk(x - 10.5, 1.1, 31.4), look: Pk(x - 2.6, 1.75, 36.3) }, { pos: Pk(x - 10.0, 1.1, 31.8), look: Pk(x - 2.6, 1.75, 36.3) }, f, s.a, s.b);
    const c = chariot(p, PI, 7 - x, "driver", cam, "set");
    return { light: "park", era: "chariot", dof: 0.01, focus: add(p, -2.5, 1.4, 0), cam, people: [c.q], teams: [c.team], fg: [c.fg, { kind: "stones", p: Pk(x - 8.6, 0, 32.6), w: 2 }],
      crop: ["the chariot"], subjects: [["the chariot", add(p, -0.2, 1.2, 0), 1.2], ["the lead horses", add(p, -3.8, 1.5, 0), 1.3]] }; },
  // The losing team gave up with 8 minutes on the clock.: the Stanford captain (red) tells the referee he's done; a Michigan
  // player waits; the little bleachers behind (pill 8 MINUTES LEFT)
  quit: (s, f) => { const Cp = Pk(0.6, 0, 22), Rf = Pk(-0.6, 0, 22.4), Mi = Pk(0.1, 0, 26.2);
    const cam = move({ pos: Pk(-0.15, 1.5, 16.6), look: Pk(-0.15, 1.3, 22.3) }, { pos: Pk(-0.15, 1.5, 17.0), look: Pk(-0.15, 1.3, 22.3) }, f, s.a, s.b);
    return { light: "park", era: "1902", dof: 0.01, focus: head(Cp), cam,
      people: [P("stan1", Cp, "nervous", -0.4, { heading: -PI / 2 - 0.4, headTilt: -0.1 }), P("referee", Rf, "set", 0.4, { heading: PI / 2 + 0.4 }), P("mich2", Mi, "smile", 0.3, { heading: PI })],
      subjects: [["the captain", head(Cp), 0.25], ["the referee", head(Rf), 0.25]] }; },
  // The field had about 1,000 seats,: the little wooden bleachers, packed (pill 1,000 SEATS)
  seats: (s, f) => { const cam = move({ pos: Pk(-2.8, 1.3, 38.0), look: Pk(-1.3, 2.5, 47) }, { pos: Pk(-2.4, 1.3, 38.8), look: Pk(-1.0, 2.5, 47) }, f, s.a, s.b);
    return { light: "park", era: "1902", dof: 0.005, focus: Pk(0, 2, 48), cam, crop: ["the bleachers"],
      fg: [{ kind: "stones", p: Pk(-2.3, 0, 40.4), w: 3 }],
      subjects: [["the bleachers", Pk(-1, 2.6, 48), 1]] }; },
  // and more than 7,000 fans stampeded for them.: fans running across the grass toward the bleachers
  stampede: (s, f) => { const u = u01(s, f), x0 = 4 - 5 * u;
    const rs = [runner("fan1", Pk(x0 + 0.5, 0, 22), -1, f, "smile", 0.1), runner("fan4", Pk(x0 + 1.6, 0, 24), -1, f, "smile", 0.1), runner("fan6", Pk(x0 + 0.1, 0, 26), -1, f, "smile", 0.1),
      runner("fan5", Pk(x0 + 2.4, 0, 27.5), -1, f, "smile", 0.1)];
    const cam = full({ pos: Pk(x0 + 1.1, 1.6, 15.2), look: Pk(x0 + 1.1, 1.7, 23) });
    return { light: "park", era: "1902", dof: 0.01, focus: head(rs[0].q.p), cam, people: rs.map((r) => r.q), crop: ["the bleachers"],
      subjects: [["the fans", head(rs[0].q.p), 0.3]] }; },
  // And football didn't come back for 14 years.: the empty field: the ball lying in the grass by a goal post (pill 14 YEARS)
  years: (s, f) => { const B: V3 = Pk(-47.2, 0.1, -1.4);
    const cam = move({ pos: Pk(-45.0, 1.15, -3.6), look: Pk(-47.9, -0.25, -0.5) }, { pos: Pk(-45.2, 1.1, -3.4), look: Pk(-47.9, -0.25, -0.5) }, f, s.a, s.b);
    return { light: "park", era: "1902", crowd: false, dof: 0.02, focus: B, cam, fg: [{ kind: "ball", p: B, yaw: 0.6 }, { kind: "tufts", p: Pk(-45.9, 0, -0.6), w: 3 }],
      subjects: [["the ball", add(B, 0, 0.05, 0), 0.25]] }; },
  // You see, Pasadena started its Tournament of Roses...: a carriage covered in roses rolls down a sunny street behind its
  // horse, palms and mountains behind; a lady and a boy watch (pill TOURNAMENT OF ROSES / PASADENA)
  float: (s, f) => { const u = u01(s, f), x = 2 - 3 * u, F = St(x, 0, 0.5);
    const cam = full({ pos: St(x - 1.4, 2.0, -15.2), look: St(x - 1.4, 1.3, 0.5) });
    return { light: "street", dof: 0.005, focus: add(F, 0, 1.4, 0), cam,
      horses: [{ p: add(F, -3.0, 0, 0), yaw: PI, gait: "walk", phase: ph(f, 0.022) }],
      people: [P("floatman", add(F, 0.75, 1.27, 0), "smile", 0, { extra: true, side: { phase: 0, mirror: true, sit: true, carry: add(F, -0.2, 1.55, 0) } })],
      fg: [{ kind: "float", p: F, yaw: PI, ph: (3 * u) / 3, gait: 1 }, { kind: "tufts", p: St(x - 2.4, 0, -8.6), w: 2 }, { kind: "tufts", p: St(x + 0.4, 0, -9.4), w: 5 }],
      wholes: [["the carriage", add(F, -1.7, 0, -1), add(F, 1.7, 2.7, 1)]],
      subjects: [["the carriage", add(F, 0, 1.6, -0.8), 0.8], ["the horse", add(F, -3.0, 1.6, 0), 0.8]] }; },
  // to snowed-in Easterners.: a snowy street back East: a man in a fur hood shovels snow, side-on
  shovel: (s, f) => { const M0 = Sn(0, 0, 2.5), k = Math.sin((f - s.a) * 0.18), hd = add(M0, -0.42, 1.12 - 0.12 * k, 0), hd2 = add(M0, -0.62, 0.82 - 0.12 * k, 0);
    const cam = std(s, f, M0, -0.3, 5.4, 0.4, 1.7, 1.4);
    return { light: "snow", dof: 0.01, focus: head(M0), cam,
      people: [P("east1", M0, "nervous", 0, { side: { phase: 0, mirror: true, stand: true, carry: hd, carry2: hd2 } })],
      fg: [{ kind: "shovel", p: add(hd, -0.05, 0.12, -0.05), roll: 0.35 + 0.08 * k }],
      subjects: [["the man", head(M0), 0.25]] }; },
  // "In New York, people are buried in snow,": a man up to his chest in a snow drift, face-on, snow banks and white roofs
  buried: (s, f) => { const M0 = Sn(-0.2, 0, 5.4);
    const cam = std(s, f, M0, 0.4, 4.4, 0.4, 1.45, 1.5);
    return { light: "snow", dof: 0.01, focus: head(M0), cam, likeOk: ["the drift"],
      people: [P("east2", M0, "nervous", 0.2, { heading: PI, headTilt: 0.08, hw: [add(M0, -0.34, 1.18, -0.3)] })],
      fg: [{ kind: "drift", p: add(M0, 0, 0, -0.75), w: 2 }, { kind: "shovel", p: add(M0, -0.36, 1.45, -0.32), roll: -0.15 }],
      subjects: [["the man", head(M0, 1.55), 0.25]] }; },
  // a founder said. "Here our flowers are blooming.": the founder in his straw hat on the sunny street with a bunch of roses
  founder: (s, f) => { const H0 = St(0, 0, 4.5), hand = add(H0, -0.28, 1.0, -0.25);
    const cam = std(s, f, H0, -0.5, 4.8, 0.45, 1.3, 1.5);
    return { light: "street", dof: 0.01, focus: head(H0), cam,
      people: [P("holder", H0, "smile", 0.15, { heading: PI, hw: [hand] })], grips: [],
      fg: [{ kind: "roses", p: hand }],
      subjects: [["the founder", head(H0), 0.25], ["the roses", add(hand, 0, 0.22, 0), 0.35]] }; },
  // Then, in 1902, the organizers tried something bigger: college football.: the two organizers on the empty field, one
  // holding up a football (pill 1902)
  organizers: (s, f) => { const A0 = Pk(0.55, 0, 20), B0 = Pk(-0.55, 0, 20.3), hand = add(A0, -0.25, 1.32, -0.22);
    const cam = move({ pos: Pk(-0.15, 1.5, 14.4), look: Pk(-0.15, 1.35, 20.1) }, { pos: Pk(-0.15, 1.5, 14.8), look: Pk(-0.15, 1.35, 20.1) }, f, s.a, s.b);
    return { light: "park", era: "1902", crowd: false, dof: 0.01, focus: head(A0), cam,
      people: [P("org1", A0, "smile", -0.3, { heading: PI - 0.3, hw: [hand] }), P("org2", B0, "smile", 0.4, { heading: PI + 0.3 })],
      fg: [{ kind: "ball", p: add(hand, 0, 0.08, -0.04), yaw: 0.3 }],
      subjects: [["the organizer", head(A0), 0.25], ["the ball", add(hand, 0, 0.08, 0), 0.3]] }; },
  // Michigan's team came from the snow...: three Michigan players (dark blue) walk single file down the snowy street
  snowteam: (s, f) => { const u = u01(s, f), x0 = 1.5 - 2.4 * u;
    const ws = [["mich1", 0.4, 1.0], ["mich2", 1.6, 2.2], ["mich3", 2.8, 3.4]] as [string, number, number][];
    const people = ws.map(([w, dx, z], i) => P(w, Sn(x0 + dx, 0, z), "set", 0, { side: { phase: ph(f, 0.045, i * 0.3), mirror: true, stride: 0.8 } }));
    const cam = full({ pos: Sn(x0 + 1.6, 1.7, -10.0), look: Sn(x0 + 1.6, 2.0, 2.2) });
    return { light: "snow", dof: 0.01, focus: head(people[0].p), cam, people,
      subjects: [["the players", head(people[0].p), 0.3]] }; },
  // and crushed Stanford, 49 to nothing.: a Michigan runner breaks through, a Stanford player sprawled on the grass behind
  // (pills MICHIGAN 49 / STANFORD 0)
  crush: (s, f) => { const u = u01(s, f), x = 1.6 - 3.6 * u, R0 = Pk(x, 0, 22);
    const r1 = runner("mich3", R0, -1, f, "smile", 0.1, true);
    const cam = full({ pos: Pk(x - 0.2, 1.3, 16.4), look: Pk(x - 0.2, 1.45, 22) });
    return { light: "park", era: "1902", dof: 0.01, focus: head(R0), cam,
      people: [r1.q, runner("stan2", Pk(x + 1.0, 0, 26.5), -1, f, "nervous", 0.1).q],
      fg: [...r1.ball], subjects: [["the runner", head(R0), 0.3]] }; },
  // With 8 minutes left, Stanford's captain offered to quit. Michigan agreed.: the two captains shake hands (pill 8 MINUTES LEFT)
  handshake: (s, f) => { const A0 = Pk(0.5, 0, 22), B0 = Pk(-0.5, 0, 22), mid = add(Pk(0, 0, 22), 0, 1.02 + 0.03 * Math.sin((f - s.a) * 0.5), -0.18);
    const cam = move({ pos: Pk(0.25, 1.5, 16.4), look: Pk(-0.15, 1.35, 22) }, { pos: Pk(-0.15, 1.5, 16.8), look: Pk(-0.15, 1.35, 22) }, f, s.a, s.b);
    return { light: "park", era: "1902", dof: 0.01, focus: mid, cam,
      people: [P("stan1", A0, "nervous", -0.5, { heading: -PI / 2 - 0.5, hw: [mid] }), P("mich1", B0, "smile", 0.5, { heading: PI / 2 + 0.5, hw: [mid] })], grips: [mid],
      subjects: [["the Stanford captain", head(A0), 0.25], ["the Michigan captain", head(B0), 0.25]] }; },
  // Organizers feared blowouts would keep crowds away.: the two organizers in front of the empty bleachers, worried
  worried: (s, f) => { const A0 = Pk(1.6, 0, 39), B0 = Pk(0.5, 0, 39.6);
    const cam = move({ pos: Pk(0.85, 1.4, 33.0), look: Pk(0.85, 1.45, 39.3) }, { pos: Pk(0.85, 1.4, 33.4), look: Pk(0.85, 1.45, 39.3) }, f, s.a, s.b);
    return { light: "park", era: "1902", crowd: false, dof: 0.01, focus: head(A0), cam, crop: ["the bleachers"],
      people: [P("org1", A0, "nervous", 0.2, { heading: PI + 0.2 }), P("org2", B0, "nervous", -0.3, { heading: PI - 0.2 })],
      subjects: [["the organizers", head(A0), 0.25]] }; },
  // So football was out,: the organizer tosses the ball away over his shoulder
  out: (s, f) => { const A0 = Pk(0.2, 0, 20), u = u01(s, f), bp = add(A0, 0.35 + 0.6 * u, 1.55 + 0.7 * Math.sin(u * PI * 0.8), 0.1);
    const cam = std(s, f, A0, 0.3, 4.8, 0.3, 1.3, 1.5);
    return { light: "park", era: "1902", crowd: false, dof: 0.01, focus: head(A0), cam,
      people: [P("org1", A0, "set", 0.3, { heading: PI, wave: 0.6 })],
      fg: [{ kind: "ball", p: bp, yaw: u * 6 }],
      subjects: [["the organizer", head(A0), 0.25]] }; },
  // and soon the big show was Roman chariot racing.: two chariots neck and neck down the straight, the grandstand packed
  // (pill ROMAN CHARIOT RACES)
  race: (s, f) => { const u = u01(s, f), x = 6 - 10 * u;
    const cam = full({ pos: Pk(x - 12.5, 1.5, 30.9), look: Pk(x - 2.2, 2.0, 37.5), fov: 50 });
    const a = chariot(FAR(x, -0.6), PI, 6 - x, "driver", cam, "set"), b = chariot(FAR(x + 2.2, 3.2), PI, 3.8 - x, "driver2", cam, "set");
    return { light: "park", era: "chariot", dof: 0.005, focus: add(a.fg.p, -1.5, 1.3, 0), cam, people: [a.q, b.q], teams: [a.team, b.team], fg: [a.fg, b.fg],
      crop: ["the chariot"], subjects: [["the near chariot", add(a.fg.p, 0, 1.3, 0), 1.2]] }; },
  // 4 horses to a chariot, thundering around a dirt track,: low and close in front of a team coming on at a slant (pill 4 HORSES)
  horses: (s, f) => { const u = u01(s, f), x = 8 - 9 * u, p = FAR(x);
    const cam = move({ pos: Pk(x - 9.8, 0.7, 31.0), look: Pk(x - 3.4, 1.6, 36.2) }, { pos: Pk(x - 9.6, 0.7, 31.2), look: Pk(x - 3.4, 1.6, 36.2) }, f, s.a, s.b);
    const c = chariot(p, PI, 8 - x, "driver", cam, "set");
    return { light: "park", era: "chariot", closeup: true, dof: 0.02, focus: add(p, -3.6, 1.4, 0), cam, people: [], teams: [{ ...c.team, hands: undefined }], fg: [c.fg, { kind: "stones", p: Pk(x - 8, 0, 33), w: 4 }],
      crop: ["the chariot"], subjects: [["the lead horses", add(p, -4.2, 1.5, 0), 1.3]] }; },
  // before crowds of more than 20,000.: the long grandstand packed to the roof, a chariot flashing past below (pill 20,000+ FANS)
  crowds: (s, f) => { const u = u01(s, f), x = 10 - 20 * u;
    const cam = move({ pos: Pk(-6, 3.4, 12), look: Pk(-2, 5.4, 52) }, { pos: Pk(-3, 3.4, 13.5), look: Pk(0, 5.4, 52) }, f, s.a, s.b);
    const c = chariot(FAR(x, 1.5), PI, 30 - x, "driver2", cam, "set");
    return { light: "park", era: "chariot", dof: 0.003, focus: Pk(0, 4, 52), cam, people: [c.q], teams: [c.team], fg: [c.fg], crop: ["the grandstand", "the chariot"],
      subjects: [["the grandstand", Pk(-1, 5.0, 52), 1]] }; },
  // Other years brought an ostrich race, where a bird threw its rider,: an ostrich runs with a jockey on its back; on "threw"
  // the jockey flies off (pill OSTRICH RACE)
  ostrich: (s, f) => { const u = u01(s, f), x = 3 - 6 * u, O: V3 = FAR(x, 2), tThrow = G("threw its"), k = clamp01((f - tThrow) / 22), thrown = f >= tThrow;
    const cam = full({ pos: Pk(x - 0.3, 1.7, 30.8), look: Pk(x - 0.3, 1.85, 38) });
    const seat = add(O, 0.1, 1.72, 0);
    const jk = thrown ? P("jockey", add(seat, 0.9 * k, -0.55 - 1.1 * k * k, -0.2), "shock" as Expr, 0, { air: true, tilt: -0.7 - 0.8 * k, heading: PI, onBoard: true })
      : P("jockey", seat, "smile", 0, { onBoard: true, side: { phase: 0, mirror: true, sit: true, carry: add(O, -0.45, 1.95, 0) } });
    return { light: "park", era: "chariot", dof: 0.005, focus: add(O, 0, 1.6, 0), cam, people: [jk],
      fg: [{ kind: "ostrich", p: O, yaw: PI, ph: ph(f, 0.11), gait: 1 }],
      subjects: [["the ostrich", add(O, 0.2, 1.5, 0), 0.8]] }; },
  // and an elephant racing a camel. The elephant won.: side by side down the straight; the elephant pulls ahead (pill
  // ELEPHANT VS. CAMEL)
  elephant: (s, f) => { const u = u01(s, f), x = 4 - 9 * u, lead = 2.4 * smooth((f - G("the elephant")) / 20 + 0.0), E: V3 = FAR(x + 1.5 - lead, 3.6), Cm: V3 = FAR(x, 0.2);
    const cam = full({ pos: Pk(x - 12.5, 1.8, 31.2), look: Pk(x - 0.5, 2.3, 37.8), fov: 50 });
    return { light: "park", era: "chariot", dof: 0.004, focus: add(E, 0, 2, 0), cam,
      fg: [{ kind: "elephant", p: E, yaw: PI, ph: ph(f, 0.06), gait: 1 }, { kind: "camel", p: Cm, yaw: PI, ph: ph(f, 0.075, 0.3), gait: 1 }],
      crop: ["the elephant"],
      subjects: [["the elephant", add(E, 0, 2.2, -0.9), 0.5], ["the camel", add(Cm, 0, 2.0, -0.6), 0.5]] }; },
  // But chariot teams were expensive, and dangerous.: a chariot tipped over on the track, a wheel off and lying in the dirt,
  // its driver on his feet beside it, dazed
  broken: (s, f) => { const Cp = FAR(0.9, 2.4), D0 = FAR(-0.6, 1.4);
    const cam = std(s, f, add(Cp, -0.75, 0, -0.6), 0, 7.4, 0.4, 1.4, 1.7);
    return { light: "park", era: "chariot", dof: 0.01, focus: head(D0), cam,
      people: [P("driver2", D0, "nervous", 0.4, { heading: PI + 0.3, headTilt: 0.1 })],
      fg: [{ kind: "chariot", p: add(Cp, 0, 0.0, 0.6), yaw: 0.35, roll: 0.5, off: 0 }, { kind: "wheel", p: add(Cp, 1.7, 0.03, -1.6), yaw: 0.5 }, { kind: "stones", p: add(Cp, -0.5, 0, -2.6), w: 5 }],
      crop: [], subjects: [["the driver", head(D0), 0.25], ["the chariot", add(Cp, 0, 0.8, 0.6), 1.0]] }; },
  // So in 1916, football came back to stay.: 1916, crimson and brown lines face each other on the field (pill 1916)
  y1916: (s, f) => { const xs = [1.4, 0.45, -0.5, -1.45];
    const st = (w: string, p: V3, m: boolean, e: Expr) => P(w, p, e, 0, { side: { phase: 0, mirror: m, stand: true } });
    const people = [st("wsu1", Pk(0.62, 0, 22), true, "set"), st("brown1", Pk(-0.62, 0, 22.2), false, "nervous"), st("wsu2", Pk(0.85, 0, 24.4), true, "set"), st("brown2", Pk(-0.7, 0, 24.6), false, "set")];
    void xs;
    const cam = move({ pos: Pk(0.1, 1.6, 15.6), look: Pk(0.1, 1.45, 23) }, { pos: Pk(0.1, 1.6, 16.2), look: Pk(0.1, 1.45, 23) }, f, s.a, s.b);
    return { light: "park", era: "1916", dof: 0.01, focus: head(people[0].p), cam, people, fg: [{ kind: "ball", p: Pk(0, 0.1, 22.1), yaw: 0 }],
      subjects: [["the players", head(people[0].p), 0.3]] }; },
  // Washington State beat Brown, 14 to nothing. Another shutout.: a Washington State runner (crimson) with the ball
  // (pills WASHINGTON STATE 14 / BROWN 0)
  wsu: (s, f) => { const u = u01(s, f), x = -1.6 + 3.6 * u, R0 = Pk(x, 0, 22);
    const r1 = runner("wsu1", R0, 1, f, "smile", 0.1, true), r2 = runner("brown2", Pk(x - 1.2 + 0.3 * u, 0, 26), 1, f, "nervous", 0.1);
    const cam = full({ pos: Pk(x + 0.1, 1.4, 16.2), look: Pk(x + 0.1, 1.45, 22) });
    return { light: "park", era: "1916", dof: 0.01, focus: head(R0), cam, people: [r1.q, r2.q], fg: [...r1.ball],
      subjects: [["the runner", head(R0), 0.3]] }; },
  // So when the Rose Bowl kicks off, remember:: a crimson player kicks off, the ball rising off the tee
  kickoff: (s, f) => { const K0 = Pk(0.3, 0, 22), u = u01(s, f), bp = add(K0, -0.45 - 1.1 * u, 0.12 + 2.1 * Math.sin(Math.min(1, u * 1.2) * PI * 0.5), -0.1);
    const cam = std(s, f, add(K0, -0.9, 0, 0), 0, 5.6, 0.4, 1.85, 1.4);
    return { light: "park", era: "1916", dof: 0.01, focus: head(K0), cam,
      people: [P("wsu2", K0, "set", 0, { side: { phase: 0.35, mirror: true, stride: 1.3 } })],
      fg: [{ kind: "ball", p: bp, yaw: u * 9 }],
      subjects: [["the kicker", head(K0), 0.25]] }; },
  // for years, its big show was a chariot race.: a chariot thunders past the packed grandstand, the camera panning with it
  chariotend: (s, f) => { const u = u01(s, f), x = 6 - 13 * u, p = FAR(x, 2.5);
    const cam = full({ pos: Pk(x - 4.5, 1.4, 31.0), look: Pk(x - 1.2, 2.0, 38.5), fov: 52 });
    const c = chariot(p, PI, 30 - x, "driver", cam, "set");
    return { light: "park", era: "chariot", dof: 0.005, focus: add(p, -1.8, 1.3, 0), cam, people: [c.q], teams: [c.team], fg: [c.fg],
      crop: ["the chariot"], subjects: [["the chariot", add(p, 0, 1.3, 0), 1.2]] }; },
  // Which would you rather watch: the game, or the chariots?: a football player and a chariot driver side by side on the
  // grass, right of centre; the mascot walks in on the left and smacks Subscribe (the end card)
  end: (s, f) => { const A0 = Pk(0.25, 0, 22), B0 = Pk(-0.3, 0, 23.0), hand = add(A0, 0.28, 1.0, -0.22);
    const cam = move({ pos: Pk(0.6, 1.7, 15.2), look: Pk(0.6, 1.75, 22) }, { pos: Pk(0.6, 1.7, 15.5), look: Pk(0.6, 1.75, 22) }, f, s.a, s.b);
    return { light: "park", era: "1916", dof: 0.01, focus: head(A0), cam,
      people: [P("wsu1", A0, "smile", 0.3, { heading: PI, hw: [hand] }), P("driver", B0, "smile", 0.3, { heading: PI })],
      fg: [{ kind: "ball", p: add(hand, 0, 0.06, -0.06), yaw: 0.2 }],
      subjects: [["the player", head(A0), 0.25], ["the driver", head(B0), 0.25]] }; },
};

/** framing trims from the local framing check: dx slides the camera sideways (metres, + = to its right), dy moves only its
 *  aim up or down, z widens the lens */
const TRIM: Record<string, { dx?: number; dy?: number; z?: number; like?: string[] }> = {};
const trim = (st: St3, g: string): St3 => { const t = TRIM[g]; if (!t) return st; const c = st.cam, r = camRight(c), dx = t.dx ?? 0;
  const pos = add(c.pos, r[0] * dx, 0, r[2] * dx), look = add(c.look, r[0] * dx, t.dy ?? 0, r[2] * dx);
  return { ...st, cam: { ...c, pos, look, fov: c.fov * (t.z ?? 1) }, likeOk: [...(st.likeOk ?? []), ...(t.like ?? [])] }; };
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = trim(SPECS[s.g](s, f), s.g), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0032 * Math.min(d, 60) * (st.closeup ? 0.3 : 1);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
/** a sideways blur on the cuts that whip, and on the cuts inside a shot */
const WHIP = new Set(["hookB", "race", "ostrich", "y1916", "chariotend"]);
/** cuts inside a shot (a new angle on the same moment), each on a caption group's start */
const INNER: Record<string, () => number> = {};
export const innerCuts = (g: string): number[] => { const k = INNER[g]; if (!k) return []; const f = k(); return f > 0 ? [f] : []; };
export const whipAt = (s: ShotDef, f: number) => { const inner = innerCuts(s.g);
  return Math.max(WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0, ...inner.map((w) => Math.max(0, 1 - Math.abs(f - (w + 1)) / 3)), 0); };


// ---------------- labels: every text is listed as verified in factcheck.md ("On-screen text") ----------------
export type Item = { strike?: boolean; noPop?: boolean; tail?: boolean; tailPx?: number; x?: number; key: string; kind: "stamp" | "pill" | "call"; text: string; sub?: string; f0: number; f1: number; y: number; rot?: number; bg?: string; fg?: string; size?: number };
const B = (g: string) => SHOTS.find((x) => x.g === g)!.b;
const S = (g: string) => SHOTS.find((x) => x.g === g)!.a;
/** the sub line's size */
export const SUB = 58;
export const ITEMS = (): Item[] => ([
  { key: "score1", kind: "pill", text: "49-0", f0: G("rose bowl"), f1: B("hookA"), y: 21, size: 90 },
  { key: "8min", kind: "pill", text: "8 MINUTES LEFT", f0: G("with 8 minutes"), f1: B("quit"), y: 21, size: 80 },
  { key: "seats", kind: "pill", text: "1,000 SEATS", f0: S("seats"), f1: B("seats"), y: 21, size: 90 },
  { key: "14y", kind: "pill", text: "14 YEARS", f0: G("for 14"), f1: B("years"), y: 21, size: 90 },
  { key: "roses", kind: "pill", text: "TOURNAMENT OF ROSES", sub: "PASADENA", f0: G("pasadena started"), f1: B("float"), y: 21, size: 70 },
  { key: "1902", kind: "pill", text: "1902", f0: G("in 1902"), f1: B("organizers"), y: 21, size: 90 },
  { key: "mich", kind: "pill", text: "MICHIGAN 49", f0: G("49 to"), f1: B("crush"), y: 21, size: 70 },
  { key: "stan", kind: "pill", text: "STANFORD 0", f0: G("49 to"), f1: B("crush"), y: 29.5, size: 70 },
  { key: "8min2", kind: "pill", text: "8 MINUTES LEFT", f0: S("handshake"), f1: G("stanford's captain"), y: 21, size: 80 },
  { key: "roman", kind: "pill", text: "ROMAN CHARIOT RACES", f0: G("roman chariot racing"), f1: B("race"), y: 21, size: 70 },
  { key: "4h", kind: "pill", text: "4 HORSES", f0: S("horses"), f1: B("horses"), y: 21, size: 90 },
  { key: "20k", kind: "pill", text: "20,000+ FANS", f0: G("crowds of"), f1: B("crowds"), y: 21, size: 80 },
  { key: "ostrich", kind: "pill", text: "OSTRICH RACE", f0: G("an ostrich"), f1: B("ostrich"), y: 21, size: 80 },
  { key: "elephant", kind: "pill", text: "ELEPHANT VS. CAMEL", f0: S("elephant"), f1: B("elephant"), y: 21, size: 70 },
  { key: "1916", kind: "pill", text: "1916", f0: S("y1916"), f1: B("y1916"), y: 21, size: 90 },
  { key: "wsu", kind: "pill", text: "WASHINGTON STATE 14", f0: G("14 to"), f1: B("wsu"), y: 21, size: 64 },
  { key: "brown", kind: "pill", text: "BROWN 0", f0: G("14 to"), f1: B("wsu"), y: 29.5, size: 64 },
] as Item[]).filter((i) => i.f0 >= 0 && i.f1 > i.f0)
  .map((i) => ({ ...i, f0: Math.max(i.f0, shotAt(i.f1 - 1).a) })).map((i) => ({ ...i, size: i.kind === "stamp" ? Math.min(i.size ?? 160, 900 / i.text.length) : i.kind === "call" ? Math.min(i.size ?? 130, 1150 / i.text.length) : i.size }))
  .map((i) => { const n = Math.max(i.text.length, (i.sub ?? "").length * 0.85), fit = i.kind === "stamp" ? Math.min(i.size ?? 160, 700 / (n * 0.75)) : i.kind === "pill" ? Math.min(i.size ?? 66, 840 / (i.text.length * 0.68)) : Math.min(i.size ?? 130, 960 / (n * 0.7));
    const halfPx = i.kind === "stamp" ? (fit + 80) / 2 + 24 : i.kind === "pill" ? (fit * 1.05 + (i.sub ? SUB * 1.1 : 0) + 60) / 2 : fit / 2;
    return { ...i, y: Math.max(i.y, 19.6 + (halfPx / 1920) * 100) }; });
/** caption groups whose words a label already says are left out of the captions */
const grp = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i]; };
const grpEnd = (a: number) => { const i = GROUP_STARTS.indexOf(snap(a)); return GROUP_STARTS[i + 1] ?? TOTAL; };
/** one frame early at both ends (a word starting in a frame's first half must not slip past the mute) */
const muteGroups = (g0: string, g1: string): [number, number] => [grp(G(g0)) - 1, grpEnd(G(g1)) - 1];
export const CAPTION_MUTE: [number, number][] = [
  muteGroups("with 8 minutes", "with 8 minutes"),
  muteGroups("about 1,000", "about 1,000"),
  muteGroups("for 14", "for 14"),
  muteGroups("pasadena started", "its tournament"),
  muteGroups("in 1902", "in 1902"),
  muteGroups("49 to", "49 to"),
  muteGroups("with 8 minutes left", "with 8 minutes left"),
  muteGroups("roman chariot racing", "roman chariot racing"),
  muteGroups("4 horses", "4 horses"),
  muteGroups("than 20,000", "than 20,000"),
  muteGroups("an ostrich", "an ostrich"),
  muteGroups("and an elephant", "racing a camel"),
  muteGroups("so in 1916", "so in 1916"),
  muteGroups("washington state", "beat brown"),
  muteGroups("14 to", "14 to"),
];
