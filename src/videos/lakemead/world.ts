// The Lake Mead world: two sets (lsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: the people, the B-29 (flying, hitting the water, floating, sinking), the engines torn off, the spray, the
// water (its level, the wake, the foam round the hull, the rings), the rafts and the boats, the altimeter, the wreck on the bed.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SET, SUN_DAY, lakeY, bedY, WATER_1948, WATER_NOW, WRECK_AXIS, CAB } from "./place";
import { rockGeo } from "../bridge/scenery";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildLake, buildDeep, buildCollar, FOUNDS, LakeSet, DeepSet, RING_U, triplanar } from "./lsets";
import { B29, LooseEngine, hullAt, musselTex } from "./b29";
import type { St3, Person3 } from "./story";
/** (Lake Mead fix 13) a soft round contact shadow for the foreground boulders */
const ctexFore = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // July 1948, about noon: hard desert sun, a pale hazy horizon (the shade kept warm and near neutral, never blue)
  lake: { ...D, fogNear: 300, fogFar: 3600, lit: [1.4, 1.32, 1.14], shade: [0.47, 0.45, 0.47], lift: [0.06, 0.06, 0.07], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#9a8462", fog: "#dfe0da" },
  // the same day, hours later: low gold light
  late: { ...D, fogNear: 280, fogFar: 3400, lit: [1.3, 1.04, 0.82], shade: [0.45, 0.39, 0.41], lift: [0.065, 0.052, 0.058], charTint: [1.06, 0.94, 0.86], sideTint: [0.9, 0.86, 0.9], hemiI: 0.62, sunI: 1.9, sunCol: "#ffc488", sky: "#8a86a8", ground: "#7a6048", fog: "#e0bc98" },
  // today: the lake far lower, the same hard sun
  today: { ...D, fogNear: 300, fogFar: 3600, lit: [1.4, 1.32, 1.16], shade: [0.47, 0.45, 0.48], lift: [0.06, 0.06, 0.07], charTint: [1.03, 0.98, 0.93], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.3, sunCol: "#fff2da", sky: "#a8cae6", ground: "#9a8462", fog: "#e2e2dc" },
  // inside the nose: the same day light through the glazing
  cabin: { ...D, fogNear: 300, fogFar: 3600, lit: [1.32, 1.26, 1.12], shade: [0.5, 0.48, 0.5], lift: [0.07, 0.07, 0.075], charTint: [1.02, 0.98, 0.93], sideTint: [0.92, 0.92, 0.95], hemiI: 0.8, sunI: 1.9, sunCol: "#fff0d4", sky: "#b0cce4", ground: "#8a7a62", fog: "#dfe0da" },
  // 280 feet down: dim green-blue, the light from straight above, the murk close
  deep: { ...D, fogNear: 12, fogFar: 125, lit: [0.95, 1.08, 1.05], shade: [0.42, 0.5, 0.5], lift: [0.05, 0.07, 0.07], charTint: [1, 1, 1], sideTint: [0.9, 0.95, 0.95], hemiI: 0.75, sunI: 1.0, sunCol: "#cfeee4", sky: "#5a9a96", ground: "#3a4a42", fog: "#123c40" },
  // about 100 feet down today: brighter, the surface shimmering overhead
  shallow: { ...D, fogNear: 14, fogFar: 170, lit: [1.1, 1.2, 1.12], shade: [0.46, 0.53, 0.52], lift: [0.06, 0.08, 0.08], charTint: [1, 1, 1], sideTint: [0.9, 0.95, 0.95], hemiI: 0.85, sunI: 1.4, sunCol: "#dff6ea", sky: "#7ab8b0", ground: "#4a5a50", fog: "#24605e" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { lake: "#dfe0da", late: "#e0bc98", today: "#e2e2dc", cabin: "#dfe0da", deep: "#123c40", shallow: "#24605e" };
const SUN: Record<Light, V3> = { lake: SUN_DAY, late: [-0.55, 0.3, 0.78], today: SUN_DAY, cabin: SUN_DAY, deep: [0.1, 1, 0.15], shallow: [0.15, 1, 0.2] };
type SetKey = "lake" | "deep";
const SETOF: Record<Light, SetKey> = { lake: "lake", late: "lake", today: "lake", cabin: "lake", deep: "deep", shallow: "deep" };
const LAMPLIT = new Set<Light>([]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const OUT: Record<string, Who> = {
  // the crew of 45-21847, July 1948: summer flying suits in different shades, one costume each; the suit is one piece, front
  // and side alike (Lake Mead review 4: seen from the front, Rico's open jacket over a tan shirt read as a second costume);
  // the sergeants wear their chevrons (Clark rule)
  // Capt. Robert Madison, the pilot: an officer's crush cap (dark olive, a band), a moustache
  madison: who({ jacket: "#6e6a4a", pants: "#6e6a4a", boots: "#3a2a1a", hat: "visor", bars: true, sideBars: true, cap: "#4a4a36", band: "#2a2a20", buttons: "#c8b060", noseOut: true, skin: "#f0d2b0", moustache: "#5a3a22", shirt: "#6e6a4a" }, 801, "madison"),
  // Lt. Paul Hesler, the co-pilot: bareheaded, dark hair
  hesler: who({ jacket: "#7e7654", pants: "#7e7654", boots: "#3a2a1a", hat: "hair", hair: "#3a2a1c", noParting: true, hairTop: 0.15, browY: 15, buttons: "#7e7654", noseOut: true, skin: "#f2d4b2", shirt: "#7e7654" }, 802, "hesler"),
  // Sgt. Frank Rico: black hair, an olive-drab suit a shade greener
  rico: who({ jacket: "#5e6646", pants: "#5e6646", boots: "#3a2a1a", hat: "hair", hair: "#1e1a16", noParting: true, hairTop: 0.15, browY: 15, buttons: "#5e6646", noseOut: true, skin: "#d8ae86", shirt: "#5e6646", chevrons: "#e8d070" } as Outfit, 803, "rico"),
  // SSgt. David Burns: auburn hair, a sand-khaki suit
  burns: who({ jacket: "#9a8a62", pants: "#9a8a62", boots: "#3a2a1a", hat: "hair", hair: "#8a4a26", noParting: true, hairTop: 0.15, browY: 15, buttons: "#9a8a62", noseOut: true, skin: "#f4d6b8", shirt: "#9a8a62", chevrons: "#3a3424" } as Outfit, 804, "burns"),
  // John Simeroth, the scientist: a civilian in shirt sleeves and a tie, glasses
  simeroth: who({ jacket: "#ecebe4", pants: "#5a5246", boots: "#2a2018", hat: "hair", hair: "#5a4a3a", noParting: true, hairTop: 0.15, browY: 15, buttons: "#ecebe4", noseOut: true, skin: "#f0d0ae", glasses: true, shirt: "#ffffff", tie: "#2a3a6a" }, 805, "simeroth"),
  // the sonar team, 2001: a man in a teal fleece at the screen (side-on), a woman in a white cap and a yellow jacket
  sonar1: who({ jacket: "#2a7a7a", pants: "#4a4a50", boots: "#2a2a2a", hat: "hair", hair: "#5a4030", noParting: true, hairTop: 0.15, browY: 15, buttons: "#2a7a7a", skin: "#f0d2b0", noseOut: true }, 806, "sonar1"),
  // (Lake Mead review 2: a white cap with dark stripes read as a head bandage: bareheaded, dark hair)
  sonar2: who({ jacket: "#e8c030", pants: "#3a4a6a", boots: "#2a2a2a", hat: "hair", hair: "#2a1e16", noParting: true, hairTop: 0.15, browY: 15, buttons: "#e8c030", skin: "#e8c09c" }, 807, "sonar2"),
  // a park ranger today: grey-green shirt, green trousers, the flat hat (level, brows kept under its brim)
  // (Lake Mead fix 7: in the 1948 boatman's fedora and grey-green jacket he read as the same man 70 years on) a different man:
  // a dark green ball cap, a khaki shirt, darker skin, no tie
  ranger: who({ jacket: "#c8a86a", pants: "#3e4a30", boots: "#2a2018", hat: "cap", cap: "#24402c", buttons: "#c8a86a", skin: "#b98660", shirt: "#c8a86a" }, 818, "ranger"),
  // the Park Service boatman of 1948 who brought the launch out: a ranger's flat hat, a grey-green shirt
  boatman: who({ jacket: "#9a9a84", pants: "#4a5a3a", boots: "#3a2a1a", hat: "fedora", cap: "#8a6a3a", buttons: "#e8c060", skin: "#e4b892", shirt: "#9a9a84", tie: "#2a3a2a", hatLevel: true, browUnderBrim: true }, 809, "boatman"),
  man: who({ jacket: "#5a5a5a", pants: "#3a3640", boots: "#4a3020", hat: "hair", hair: "#3a2a20", buttons: "#5a5a5a", skin: "#f0d2b0" }, 999, "man"),
};
// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }

/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;
const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

export class LmWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private lake: LakeSet; private deep: DeepSet;
  private plane = new B29(); private wreck = new B29(); private mirror = new B29(); private mirU = { uMir: { value: new THREE.Vector4(0, 0.3, 0, 1) }, uMirOn: { value: 0 } }; private collar: THREE.Mesh; private shade!: THREE.Group; private loose: LooseEngine[] = []; private fore: THREE.Mesh[] = []; private glow!: THREE.Sprite; private foreBare!: THREE.Material; private foreCrust!: THREE.Material; private foreDeep!: THREE.Material; private foreLake!: THREE.Material;
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0);

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.lake = buildLake(); this.deep = buildDeep();
    R.add(this.lake.group, this.deep.group);
    this.plane.g.visible = false; this.lake.group.add(this.plane.g);
    this.collar = buildCollar(); this.plane.body.add(this.collar);
    // the plane's mirror image in glassy water ("smooth as glass", Lake Mead review 3): a dim, blue-tinted copy flipped under the
    // surface, drawn over the water (the water is opaque) after everything else, never inked
    // (Lake Mead review 12: a pale see-through copy drawn over everything showed every part at once, wings through the body, as an
    // X of ghost glass bars) now solid: each part in its own colours, darker and bluer, the near parts hiding the far ones; its
    // depth is moved up onto the water's surface along the line of sight (same place on screen), so the water no longer hides it
    // but the plane itself, standing above the water, still does
    { const own = new Map<THREE.Material, THREE.Material>(), hide = new THREE.MeshBasicMaterial({ visible: false }), U_M = this.mirU;
      const mk = (src: THREE.Material) => { const a = src as THREE.MeshLambertMaterial; const m = new THREE.MeshLambertMaterial({ emissive: "#1c2a34", color: a.color ? a.color.clone() : new THREE.Color("#9aa0a8"), vertexColors: !!a.vertexColors, map: (a as unknown as { _tri?: boolean })._tri ? null : a.map ?? null, side: THREE.DoubleSide, fog: true });
        m.onBeforeCompile = (sh) => { sh.uniforms.uMir = U_M.uMir; sh.uniforms.uMirOn = U_M.uMirOn;
          sh.vertexShader = "uniform vec4 uMir; uniform float uMirOn;\n" + sh.vertexShader.replace("#include <project_vertex>", `vec4 mvPosition = vec4(transformed, 1.0); vec4 mwp = modelMatrix * mvPosition;
  float hY = uMir.x + 0.02 + uMir.y * clamp((uMir.w - distance(mwp.xyz, cameraPosition)) / max(uMir.w - uMir.z, 1.0), 0.0, 1.0);
  if (uMirOn > 0.5 && mwp.y < hY && cameraPosition.y > hY + 0.01) mwp.xyz = cameraPosition + (mwp.xyz - cameraPosition) * ((cameraPosition.y - hY) / (cameraPosition.y - mwp.y));
  mvPosition = viewMatrix * mwp; gl_Position = projectionMatrix * mvPosition;`);
          sh.fragmentShader = sh.fragmentShader.replace("#include <fog_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb * 0.62, vec3(0.18, 0.32, 0.44), 0.4);\n#include <fog_fragment>"); };
        m.customProgramCacheKey = () => "lmMirror1"; return m; };
      this.mirror.g.traverse((o) => { const m = o as THREE.Mesh; o.layers.set(NOINK); if (m.isMesh) { const src = m.material as THREE.Material; m.material = src.transparent ? hide : own.get(src) ?? own.set(src, mk(src)).get(src)!; m.userData.own = m.material; m.renderOrder = 5; m.castShadow = m.receiveShadow = false; } });
      this.mirror.g.visible = false; this.lake.group.add(this.mirror.g); }
    // (Lake Mead fix 12: the mirror image still read as a see-through ghost of a second plane under glass) the plane's shadow on
    // the water instead: one soft dark blur of its shape (body, wings, tailplane), no edges, never a second plane
    { const N = 128, d = new Uint8Array(N * N * 4), sm = (e: number) => { const k = Math.max(0, Math.min(1, (1.6 - e) / 1.3)); return k * k * (3 - 2 * k); };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -22 + 36 * i / (N - 1), z = -25 + 50 * j / (N - 1);
        const a = Math.max(sm(((x + 3.5) / 15.5) ** 2 + (z / 2.4) ** 2), 0.9 * sm(((x + 0.3) / 3.6) ** 2 + (z / 21.5) ** 2), 0.75 * sm(((x + 17) / 2.2) ** 2 + (z / 6.2) ** 2));
        d.set([255, 255, 255, Math.round(255 * a)], (j * N + i) * 4); }
      const tx = new THREE.DataTexture(d, N, N); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(36, 50).rotateX(-Math.PI / 2).translate(-4, 0, 0), new THREE.MeshBasicMaterial({ color: "#0b2230", map: tx, transparent: true, depthWrite: false, fog: true }));
      m.layers.set(NOINK); m.renderOrder = 4; m.castShadow = m.receiveShadow = false; this.shade = new THREE.Group(); this.shade.add(m); this.shade.visible = false; this.lake.group.add(this.shade); }
    for (let i = 0; i < 3; i++) { const e = new LooseEngine(); e.g.visible = false; this.lake.group.add(e.g); this.loose.push(e); }
    // the sun's glare blazing off the water ahead of the nose (Lake Mead fix 10: "with the glare, they couldn't tell where the water
    // was" showed clear sky and a sharp shore through the glazing): a big soft white bloom, drawn after the cabin's frame
    { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
      gr.addColorStop(0, "rgba(255,255,248,1)"); gr.addColorStop(0.22, "rgba(255,253,235,1)"); gr.addColorStop(0.5, "rgba(255,246,210,0.6)"); gr.addColorStop(1, "rgba(255,246,210,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      // a starburst of thin rays round the hot core, so it reads as the sun's glare and not as haze (Lake Mead fix 10)
      g.translate(128, 128); for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4 + (k % 2) * 0.12); const L = k % 2 ? 90 : 126, rg = g.createLinearGradient(0, 0, L, 0);
        rg.addColorStop(0, "rgba(255,250,215,1)"); rg.addColorStop(1, "rgba(255,250,215,0)"); g.fillStyle = rg; g.beginPath(); g.moveTo(0, -5); g.lineTo(L, 0); g.lineTo(0, 5); g.fill(); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); this.glow.layers.set(NOINK); this.glow.visible = false; this.lake.group.add(this.glow); }
    // the wreck on the bed: its belly on the silt, nose toward +z
    // the wreck keeps its ink outline: without it the crusted shape melted into the bed (Lake Mead review: unreadable as a bomber)
    this.deep.group.add(this.wreck.g);
    // foreground rocks (Lake Mead fix 6, dead ground): a low mound of stones near the lens, placed per shot (st.fore)
    { const fm = new THREE.MeshLambertMaterial({ color: "#d8c8a8", emissive: "#3a3226", map: musselTex() }); this.foreBare = new THREE.MeshLambertMaterial({ color: "#b0a488", emissive: "#2e2a20", flatShading: true }); /* (Lake Mead fix 9: smooth pale unlinked stones drew as flat see-through green blotches in the deep) faceted, darker, inked like the bed's small stones */ this.foreCrust = fm; this.foreLake = new THREE.MeshLambertMaterial({ color: "#d8bc98", emissive: "#5a4430", flatShading: true }); /* (Lake Mead fix 10: the end card's stones drew near-black on the sand) */ this.foreDeep = new THREE.MeshLambertMaterial({ color: "#d4c8aa", emissive: "#5a5242", map: musselTex() }); /* (Lake Mead fix 10: the deep's inked stones still read as flat see-through green discs) textured like the shallows' stones, darker, no ink */
      // (Lake Mead fix 13: squashed smooth stones under a flat glow read as hard flat brown blobs, mud patches or cow pats) round,
      // standing boulders: taller, lumpy with shell clusters, the crust mapped in world space at shell size, dark round their
      // sides and under them, pale silt on their tops, a soft dark contact shadow on the silt
      { const sh = ctexFore(), fd = this.foreDeep as THREE.MeshLambertMaterial; triplanar(fm, 3.5, "lmForeCrustTp"); triplanar(fd, 3.5, "lmForeDeepTp"); fm.emissive.set("#1c1812"); fd.emissive.set("#26221a"); fm.color.set("#f4d8b0"); fd.color.set("#f4d8b0");
        for (const [mm, key] of [[fm, "lmForeCrust13"], [fd, "lmForeDeep13"]] as [THREE.MeshLambertMaterial, string][]) { const prev = mm.onBeforeCompile;
          mm.onBeforeCompile = (sh2, r) => { prev.call(mm, sh2, r); sh2.fragmentShader = sh2.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  vec3 fNw = normalize(normal) * mat3(viewMatrix); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.33, 0.21), 0.3 * smoothstep(0.75, 0.97, fNw.y));`)
            .replace("#include <opaque_fragment>", `{ float fac = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
  outgoingLight *= mix(0.3, 1.0, smoothstep(0.04, 0.6, fac)) * mix(0.45, 1.1, smoothstep(-0.5, 0.75, fNw.y)); }
#include <opaque_fragment>`); }; mm.customProgramCacheKey = () => key; }
      for (let i = 0; i < 10; i++) { const g0 = new THREE.IcosahedronGeometry(1, 4); g0.deleteAttribute("uv"); g0.deleteAttribute("normal"); const g2 = mergeVertices(g0); { const pa = g2.attributes.position as THREE.BufferAttribute, q = new THREE.Vector3(); for (let k = 0; k < pa.count; k++) { q.fromBufferAttribute(pa, k).normalize(); const { x, y, z } = q, n = 0.84 + 0.12 * Math.sin(x * 2.6 + i) * Math.sin(z * 2.3 + 2 * i) + 0.06 * Math.sin(y * 3.4 + i) + 0.03 * Math.sin(x * 11 + i) * Math.sin(y * 13) * Math.sin(z * 12 + i); pa.setXYZ(k, x * n * (1 + 0.15 * Math.sin(i)), y * n * 0.82, z * n); } g2.computeVertexNormals(); }
        const m = new THREE.Mesh(g2, fm); m.layers.set(NOINK); m.visible = false; m.castShadow = m.receiveShadow = true;
        const cs = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000000", map: sh, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); cs.position.y = 0.33; /* above the bed's rise under it: a plane sunk into the slope drew hard wedges */ cs.layers.set(NOINK); cs.renderOrder = 1; m.add(cs);
        R.add(m); this.fore.push(m); } } }
  }

  /** the splash collar (Lake Mead recheck 5): its loop round the hull's waterline in the body's own frame, from the tail's
   *  contact forward round the front of the contact and back down the other side; strands rise and are thrown back, tall
   *  behind the wing, low under it (they never pass through the wing), a bow wave at the front */
  private poseCollar(q: import("./b29").PlanePose, lvl: number, k: number, t: number) {
    const p = q.pitch ?? 0, r = q.roll ?? 0, dh = lvl - q.p[1], X0 = -13, X1 = 8.5, NS = 40, NB = 16;
    const sst = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    const yw = (x: number, z: number) => ((dh - x * Math.sin(p)) / Math.cos(p) + z * Math.sin(r)) / Math.cos(r);
    const wid = (x: number, z: number) => { const [rad, yc] = hullAt(x), d = yw(x, z) - yc; return { w: Math.sqrt(Math.max(0, rad * rad - d * d)), deep: yw(x, z) - (yc - rad) }; };
    const Hp = (x: number) => 0.24 + 1.7 * sst(-13.5, -10, x) * (1 - sst(-4.4, -3.0, x)) + 1.0 * sst(3.1, 3.8, x) * (1 - 0.5 * sst(8.0, 9.8, x));
    const pts: [number, number, number][] = []; // x, z (side, signed), outward angle
    for (let i = 0; i <= NS; i++) { const x = X0 + (X1 - X0) * i / NS; pts.push([x, 1, Math.PI / 2]); }
    for (let i = 1; i < NB; i++) { const a = Math.PI / 2 - Math.PI * i / NB; pts.push([X1, Math.sin(a), a]); }
    for (let i = 0; i <= NS; i++) { const x = X1 - (X1 - X0) * i / NS; pts.push([x, -1, -Math.PI / 2]); }
    const N = Math.min(pts.length, (this.collar.geometry.attributes.position.count / 2) | 0), P = this.collar.geometry.attributes.position as THREE.BufferAttribute, UV = this.collar.geometry.attributes.uv as THREE.BufferAttribute;
    let len = 0, px = 0, pz = 0;
    for (let i = 0; i < N; i++) { const [x0, sg, a] = pts[i];
      const bow = i > NS && i < NS + NB, wz = hullAt(X1)[0];
      const z0 = bow ? sg * (wz + 0.15) : sg * (Math.max(wid(x0, sg).w, hullAt(x0)[0]) + 0.15) /* outside the hull's widest point, or the fuselage's bulge hides it */, x = bow ? X1 + Math.cos(a) * 1.4 : x0;
      // the bow wave takes its depth from just behind the front of the contact (the belly runs out of the water at the front)
      const ww = wid(bow ? X1 - 1 : x0, Math.sign(z0) || 1), c = sst(-0.3, 0.1, ww.deep) /* skimming at speed throws spray too */, H = Hp(x) * c * Math.sqrt(k) * (0.85 + 0.15 * Math.sin(x0 * 2.3 + t * 9 + sg));
      const y0 = yw(x, z0), ox = Math.cos(a), oz = Math.sin(a);
      P.setXYZ(i * 2, x, y0 - 0.12, z0); P.setXYZ(i * 2 + 1, x + ox * 0.5 * H - 0.6 * H, y0 + H, z0 + oz * 0.75 * H);
      if (i > 0) len += Math.hypot(x - px, z0 - pz); px = x; pz = z0;
      UV.setXY(i * 2, len / 4.5, 0.0); UV.setXY(i * 2 + 1, len / 4.5, H > 0.01 ? 0.97 : 0.25); }
    for (let i = N; i < P.count / 2; i++) { P.setXYZ(i * 2, px, -50, pz); P.setXYZ(i * 2 + 1, px, -50, pz); }
    P.needsUpdate = true; UV.needsUpdate = true; this.collar.geometry.computeBoundingSphere();
    (this.collar.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k * 1.2);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = light === "cabin" ? 0.04 : 0.1; cam.far = 6500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUN[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0 && SETOF[light] === "lake"; // no hard shadows on the lake bed
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT.has(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    const K = this.lake, Dd = this.deep;
    K.group.visible = set === "lake"; Dd.group.visible = set === "deep";
    if (set === "lake") {
      K.skies.day.visible = light !== "late"; K.skies.late.visible = light === "late";
      const lvl = st.level ?? (light === "today" ? WATER_NOW : WATER_1948), U = K.water.U;
      RING_U.uRingTan.value = st.ringTan ?? 0; K.waterMesh.position.y = lvl; U.uLevel.value = lvl; U.uTime.value = t; U.uSun.value.copy(sunDir); U.uRip.value = st.rip ?? 1; U.uGlare.value = st.glare ?? 1;
      const wk = st.wake; U.uWakeP.value.set(wk ? wk.w : 4, wk ? wk.s : 0, wk?.fresh ?? 0, 0); if (wk) U.uWake.value.set(wk.a[0], wk.a[1], wk.b[0], wk.b[1]);
      const hl = st.hull; U.uHullP.value.set(hl ? hl.r : 1.5, hl ? hl.s : 0, 0, 0); if (hl) U.uHull.value.set(hl.a[0], hl.a[1], hl.b[0], hl.b[1]);
      if (st.glareSun) U.uSun.value.set(...st.glareSun).normalize();
      U.uGhost.value.set(st.ghost ? st.ghost[0] : 0, st.ghost ? st.ghost[1] : 0, st.ghost ? st.ghost[2] : 0, 0);
      for (let k = 0; k < 3; k++) { const sp = st.splash?.[k]; (U.uSpl.value as THREE.Vector4[])[k].set(sp ? sp[0] : 0, sp ? sp[1] : 0, sp ? sp[2] : 1, sp ? sp[3] : 0); }
      U.uBank.value = st.bank ?? 1; if (K.rockMirror) K.rockMirror.visible = (st.bank ?? 1) > 0 && Math.abs(lvl) < 0.5; /* (Lake Mead fix 11) the outcrops' mirror image, on the 1948 water only */ (U.uVP.value as THREE.Matrix4).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      const rg = st.ring; U.uRing.value.set(rg ? rg.c[0] : 0, rg ? rg.c[1] : 0, rg ? rg.r : 1, rg ? rg.s : 0);
      // the plane, the engines torn off, the spray
      this.plane.g.visible = !!st.plane; if (st.plane) this.plane.pose(st.plane, t);
      this.shade.visible = !!st.plane && (st.shade ?? 0) > 0; if (st.plane && this.shade.visible) { this.shade.position.set(st.plane.p[0], lvl + 0.04, st.plane.p[2]); this.shade.rotation.set(0, st.plane.yaw, 0); ((this.shade.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = st.shade!; } // (Lake Mead fix 12)
      this.mirror.g.visible = !!st.plane && !!st.mirror; if (st.plane && st.mirror) { const mg = this.mirror.g; this.mirror.pose(st.plane, t);
        { const dP = cam.position.distanceTo(V(...st.plane.p)); this.mirU.uMir.value.set(lvl, 0.3, dP - 30, dP + 30); this.mirU.uMirOn.value = st.mirror === 1 ? 1 : 0; } // near parts lifted a little higher, so they win over the far ones
        if (st.mirror === 2) {
          // (Lake Mead recheck 5: the mirror image showed a different plane, wing spread, far below the waterline) the plane as
          // drawn, turned over on screen: reflected about the plane through the camera that holds the camera's right axis and
          // the point just under the plane's belly, so the copy is the picture's own vertical flip, starting right under the
          // plane where it meets its reflection on the glassy water
          mg.scale.set(1, 1, 1); mg.updateMatrix(); mg.matrixAutoUpdate = false;
          const Wp = V(st.plane.p[0], Math.max(lvl, st.plane.p[1] - 1.55), st.plane.p[2]), rg = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0).normalize();
          const n = V(0, 0, 0).crossVectors(rg, Wp.clone().sub(cam.position).normalize()).normalize(), dC = 2 * n.dot(cam.position);
          const Rm = new THREE.Matrix4().set(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, dC * n.x, -2 * n.y * n.x, 1 - 2 * n.y * n.y, -2 * n.y * n.z, dC * n.y, -2 * n.z * n.x, -2 * n.z * n.y, 1 - 2 * n.z * n.z, dC * n.z, 0, 0, 0, 1);
          mg.matrix.premultiply(Rm); mg.matrixWorldNeedsUpdate = true;
        } else { mg.matrixAutoUpdate = true; mg.scale.set(1, 1, 1); mg.position.y = 2 * lvl - st.plane.p[1]; mg.scale.y = -1; } }
      this.collar.visible = !!st.plane && (st.collar ?? 0) > 0.01; if (st.plane && this.collar.visible) this.poseCollar(st.plane, lvl, st.collar!, t);
      this.loose.forEach((e, i) => { const q = st.loose?.[i]; e.g.visible = !!q; if (q) { e.g.position.set(...q.p); e.g.rotation.set(q.r[0], q.r[1], q.r[2]); } });
      K.spray.forEach((m, i) => { const sp = st.spray?.[i]; m.visible = !!sp && sp.k > 0 && sp.k < 1; if (sp && m.visible) { const k = sp.k, rise = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5), fall = 1 - Math.max(0, (k - 0.55) / 0.45);
          m.position.set(sp.p[0], lvl - 0.2, sp.p[2]); m.rotation.set(0, sp.yaw, 0); m.scale.set(sp.r * (0.4 + 0.8 * k), sp.h * rise * (0.4 + 0.6 * fall), sp.r * (0.4 + 0.8 * k)); (m.material as THREE.MeshBasicMaterial).opacity = 0.9 * fall; } });
      this.glow.visible = !!st.glow; if (st.glow) { this.glow.position.set(...st.glow.p); this.glow.scale.setScalar(st.glow.r); }
      // the rafts and the boats
      K.rafts.forEach((r, i) => { const q = st.rafts?.[i]; r.visible = !!q; if (q) { r.position.set(...q.p); r.rotation.set(0, q.yaw, 0); } });
      K.launch.visible = !!st.launch; if (st.launch) { K.launch.position.set(...st.launch.p); K.launch.rotation.set(0, st.launch.yaw, 0); }
      K.sonar.visible = !!st.sonar; if (st.sonar) { K.sonar.position.set(...st.sonar.p); K.sonar.rotation.set(0, st.sonar.yaw, 0); } K.sonar.traverse((o) => { if (o.name === "towfish") o.visible = !st.noFish; }); /* (Lake Mead fix 10: in the close picture the towfish was cut by two edges) */
      // the altimeter: hundreds on the long hand, thousands on the short
      const ft = st.alt ?? 400; K.alt.hand.rotation.set(0, Math.PI, -((ft % 1000) / 1000) * Math.PI * 2); K.alt.small.rotation.set(0, Math.PI, -(ft / 10000) * Math.PI * 2);
      K.cabin.visible = !!st.cabin; K.cabShell.scale.x = st.cabinWide ?? 1; K.cabin.position.set(...(st.cabinAt ? [SET.lake[0] + st.cabinAt[0], st.cabinAt[1], st.cabinAt[2]] as V3 : [SET.lake[0] + CAB[0], CAB[1], CAB[2]] as V3)); K.console.visible = !!st.cabinWide && !st.noConsole; K.cabin.traverse((o) => { if (o.name === "bulkhead" || o.name === "seatback" || o.name === "navbox") o.visible = !st.noConsole; }); K.stool.visible = false; /* (Lake Mead fix 7) noConsole: the glare's over-the-shoulder camera stands behind the bulkhead and the seat backs */ // a dark block in the pilots' foreground otherwise
      K.cabin.traverse((o) => { if (o.name === "panel") o.visible = !st.noPanel; }); // (Lake Mead fix 11)
    }
    this.fore.forEach((m, i) => { const r = st.fore?.[i]; m.visible = !!r; m.material = st.wreck?.skin === "mussel" ? this.foreCrust : st.wreck ? this.foreDeep : set === "lake" ? this.foreLake : this.foreBare; m.layers.set(st.wreck ? NOINK : 0); if (r) { const [x, z, sc] = r, gy = set === "deep" ? bedY(x - SET.deep[0], z) : lakeY(x - SET.lake[0], z); m.position.set(x, gy - sc * 0.22, z); m.scale.setScalar(sc); m.rotation.set(0, i * 1.7, 0); } });
    if (set === "deep") {
      Dd.surface.visible = light === "shallow"; Dd.surfU.uTime.value = t; Dd.surfU.uFog.value.copy(this.bg); // fades into exactly the background (Lake Mead review 3: a hard line across the water above)
      const w = st.wreck ?? { skin: "mussel" as const, finDown: true };
      this.wreck.pose({ p: [SET.deep[0], bedY(0, 0) + WRECK_AXIS, 0], yaw: -Math.PI / 2 + 0.06, pitch: -0.025, roll: 0.03, prop: 0, skin: w.skin, engines: [false, false, true, false], finDown: w.finDown, macro: w.macro }, t);
    }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    // no blinks: a review still that lands on a blink reads as shut, bored eyes (Sinks review 3, shot 12)
    const blink = (seed: number) => { void seed; return 0; };
    const riders: Person3[] = [];
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: (w.o.moustache || w.o.beard) && (q0.expr === "shock" || q0.expr === "nervous") ? { ...q0, expr: "firm" as const } : q0, w }; }); // (Lake Mead fix 8: the nervous wavy mouth under a moustache read as a second moustache)
    // someone lying down is left out of the framing measurements (their card is turned on its side); they are checked by eye
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - 0.42, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.ride) {
        const pose = Math.round((q.ride.pose ?? 0) * 8) / 8, kkey = `RU|${w.key}|${q.expr}|${pose}|${bl}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "ride", seat: "upright", pose, expr: q.expr, blink: bl, light: lt, seed: w.seed }));
      } else if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const pw = q.side.point, py = pw ? onCard(V(...pw)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const c23 = q.side.carry2, cy2 = c23 ? onCard(V(...c23)) : null, carry2 = cy2 ? [300 + (mirror ? -cy2[0] : cy2[0]) / SUc, 975 - cy2[1] / SUc] as [number, number] : undefined;
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.sit ? "si" : q.side.stand ? "st" : ""}|${q.side.stride ?? 0.8}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: q.side!.sit ? "sit" : q.side!.stand ? "stand" : "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${q.sling ? "SL|" : ""}${q.bandage ? "BD" + q.bandage + "|" : ""}${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0, armSling: q.sling, slingHand: !!q.sling, bandage: q.bandage }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.ride ? q.ride.tilt ?? 0 : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air && !q.ride && !q.noCast; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride || q.side?.sit) continue; // no dark blob on a raft's floor under a seated man
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(q.mode === "sit" || q.mode === "kneel" || q.mode === "kneel2" ? 0.7 : 0.55, 0.42, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a2 of this.actors) if (a2.mesh.visible) a2.bind();
    for (const e3 of this.fxs) if (e3.mesh.visible) e3.bind();
    return focus;
  }
  /** framing checks for this frame (call right after update). Pure measurement, no drawing. */
  qa(st: St3, cam: THREE.PerspectiveCamera, f = -1): string[] {
    const out: string[] = [], right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), p = new THREE.Vector3();
    const box = (c: V3, x0: number, x1: number, y0: number, y1: number) => {
      let a = 9, b = -9, cc = 9, d = -9;
      for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
        p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx);
        if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return { frac: -1, h: 9, vcut: true, inX: true };
        p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y);
      }
      const ix = Math.max(0, Math.min(b, 1) - Math.max(a, -1)), iy = Math.max(0, Math.min(d, 1) - Math.max(cc, -1));
      return { frac: (ix * iy) / Math.max(1e-6, (b - a) * (d - cc)), h: d - cc, vcut: cc < -1 || d > 1, inX: b > -1 && a < 1 };
    };
    for (const q of this.lastPeople) {
      const k = q.s, head = box(q.p, -0.27 * k, 0.27 * k, 1.16 * k, 1.84 * k), body = box(q.p, -0.3 * k, 0.3 * k, (q.low ? 1.0 : 0.05) * k, 1.16 * k);
      if (head.frac < 0 && body.frac !== 0) out.push(`${q.name}: too close to the camera`);
      else if (head.frac > 0.02 && head.frac < 0.97) out.push(`${q.name}: head cut off by the frame edge (${Math.round(head.frac * 100)}% in shot)`);
      else if (head.frac <= 0.02 && body.frac > 0.12) out.push(`${q.name}: body in shot without the head`);
      if (head.frac > 0.02 && head.h > 1.6 && !st.closeup) out.push(`${q.name}: face fills the screen`);
      if (!q.extra && head.frac >= 0 && head.frac <= 0.02 && body.frac <= 0.12) out.push(`${q.name}: not in shot at all`);
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind (the camera is behind someone the shot is about; shoot from ahead or the side, or mark them extra)`);
    }
    // ---- the shared screen checks (bridge/checks.ts): labels on heads, the rope across a head or a body, heads under
    // YouTube's buttons, nobody big enough to read, the sit pose, labels that only repeat the caption ----
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true })); }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "lake" ? lakeY(x - SET.lake[0], z) : bedY(x - SET.deep[0], z);
    const lvl = st.level ?? (st.light === "today" ? WATER_NOW : WATER_1948);
    // anyone standing on dry ground stands on it (people in rafts, boats and the cabin are placed on those: onBoard)
    for (const q of st.people ?? []) { if (q.air || q.onBoard) continue; const g = ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); if (set === "lake" && g < lvl) out.push(`${q.who}: standing in the water`); }
    // the plane never flies through the hills (its wing tips, nose, tail and props over the ground)
    if (set === "lake" && st.plane) { this.plane.g.updateMatrixWorld(true); for (const [nm, lp] of [["nose", [15, 0, 0]], ["tail", [-15, 0, 0]], ["left tip", [0, 0, -21.5]], ["right tip", [0, 0, 21.5]], ["fin", [-13.5, 6, 0]]] as [string, V3][]) {
      const w = this.plane.body.localToWorld(V(...lp)); if (w.y < ground(w.x, w.z) + 0.3) out.push(`the B-29's ${nm}: inside the ground`); } }
    // the whole aircraft in frame (Lake Mead review 2: wingtips, a prop disc, the stabilizer and the fin cut by the frame edge):
    // every key point that is above the water is inside the frame with a margin, unless the shot is a deliberate close-up
    // on a part of it (planeCrop)
    if (!st.planeCrop && ((set === "lake" && st.plane) || (set === "deep" && st.wreck))) {
      const P = set === "lake" ? this.plane : this.wreck, en = set === "lake" ? st.plane!.engines : ([false, false, true, false] as [boolean, boolean, boolean, boolean]);
      P.g.updateMatrixWorld(true); const pts: [string, THREE.Vector3][] = B29.keyPoints(en).map(([nm, lp]) => [nm, P.body.localToWorld(V(...lp))]);
      for (const fp of B29.FIN_PTS) pts.push(["fin", P.fin.localToWorld(V(...fp))]);
      const vis = pts.filter(([, w]) => set === "deep" || w.y > lvl - 0.3);
      const fwd = cam.getWorldDirection(new THREE.Vector3()), seen = new Set<string>();
      for (const [nm, w] of vis) { if (w.clone().sub(cam.position).dot(fwd) < 0.2) { if (!seen.has(nm)) out.push(`the B-29's ${nm}: behind the camera`); seen.add(nm); continue; }
        const s2 = w.clone().project(cam); if ((Math.abs(s2.x) > 0.93 || Math.abs(s2.y) > 0.95) && !seen.has(nm)) { seen.add(nm); out.push(`the B-29's ${nm}: cut by the frame edge (${s2.x.toFixed(2)}, ${s2.y.toFixed(2)})`); }
        // (Lake Mead review 4: a wingtip and an engine sat in the Like/Share column) right of 84 %, 46-84 % down
        else if (s2.x > 0.66 && s2.y < 0.1 && s2.y > -0.7 && !seen.has(nm)) { seen.add(nm); out.push(`the B-29's ${nm}: in the Like/Share column (${s2.x.toFixed(2)}, ${s2.y.toFixed(2)})`); } } }
    // St. Thomas's foundations whole or fully out of the frame (Lake Mead recheck 5: wall pieces cut by the left and right edges)
    if (st.townWhole) for (const [cx, cz, w, d, h, ry] of FOUNDS) { let inn = 0, outn = 0; const c = Math.cos(ry), sn = Math.sin(ry);
      for (const [lx, lz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) { const x = cx + lx * c - lz * sn, z = cz + lx * sn + lz * c, y = lakeY(x, z);
        for (const yy of [y, y + h]) { const s2 = V(x + SET.lake[0], yy, z).project(cam); if (Math.abs(s2.x) < 0.97 && Math.abs(s2.y) < 0.97 && s2.z < 1) inn++; else outn++; } }
      if (inn > 0 && outn > 0) out.push(`St. Thomas foundation at ${cx.toFixed(0)}, ${cz.toFixed(0)}: cut by the frame edge`); }
    // the camera under the ground: terrain is single-sided, so from below it vanishes and rocks float in the sky
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); if (set === "lake" && c.y < lvl + 0.25) out.push(`camera: under the water (${(lvl - c.y).toFixed(2)} m)`); if (set === "deep" && st.light === "shallow" && c.y > 29.5) out.push("camera: above the surface"); }
    // world matrices must be current before any ray is cast (a mesh not drawn yet still sits at the origin)
    this.root.updateMatrixWorld(true);
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.48 && Math.abs(p.x) < 0.6) out.push(`${name}: under the subtitles`);
      const dir = v3.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => {
        const m = h.object as THREE.Mesh, mat = m.material as THREE.Material;
        if (!m.isMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type + "/" + ((hit.object as THREE.Mesh).material as THREE.Material).type + "/" + (hit.object.parent?.type ?? "") + "/" + hit.object.scale.toArray().map((x) => x.toFixed(2)).join(",")} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
