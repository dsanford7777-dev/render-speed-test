// Real artifacts as in-world props (Dec 9, 2026 workflow, Stage 5). A real public-domain photo, document, newspaper or map
// is never cut to full screen: it is a thing in our world (a paper someone holds, a framed photo on a wall, a poster on a
// street, a slide on a screen), lit like the rest of the set (twoTone), made at its real size so it reads right next to the people (world units are metres).
//
//   const tex = await loadArtifact("lakemead", "b29_crew_1948.jpg");          // public/lakemead/artifacts/<file>
//   const a = makeArtifact(tex, "photo");                                     // a cabinet card, 10.8 x 16.5 cm
//   a.group.position.set(...); scene.add(a.group);                            // in a hand: put the holder's hw on its edges
//   ...in qa(): screenChecks(...) plus artifactScreen("the crew photo", artifactRect(a, camera), true)
//
// Each file is logged in public/<folder>/artifacts/sources.json (scripts/plancheck.mjs checks the log): see PRODUCTION.md.
import * as THREE from "three";
import { staticFile } from "remotion";
import type { Rect } from "./checks";
import { twoTone } from "./shade";

/** real sizes, in metres: the long side of the sheet or picture, its paper colour (the back and any margin) and the border */
export const ARTIFACT_KINDS = {
  /** a cabinet card or snapshot held in the hand (4.25 x 6.5 in) */
  photo: { long: 0.165, paper: "#efe6d2", margin: 0.06 },
  /** a letter, a form, a certificate, a telegram on a desk or in a hand (US letter, 8.5 x 11 in) */
  letter: { long: 0.279, paper: "#f1ead8", margin: 0 },
  /** one broadsheet newspaper page held open (about 15 x 23 in) */
  newspaper: { long: 0.58, paper: "#e9e2cf", margin: 0 },
  /** a photo or document framed on a wall: the picture's long side; the frame is added around it */
  framed: { long: 0.4, paper: "#efe6d2", margin: 0.08 },
  /** a poster or broadside on a wall or a post (24 x 36 in) */
  poster: { long: 0.91, paper: "#e6dcc2", margin: 0 },
  /** a map pinned to a wall or spread on a table */
  map: { long: 1.2, paper: "#e8e0c8", margin: 0 },
  /** an open book's spread (two pages) */
  book: { long: 0.4, paper: "#efe8d6", margin: 0 },
  /** a slide on an in-world projector screen or TV wall */
  screen: { long: 2.4, paper: "#101010", margin: 0.03 },
} as const;
export type ArtifactKind = keyof typeof ARTIFACT_KINDS;

/** where a standing figure (scale 1) holds a paper in front of it, measured on the look-B cards (Dec 9): the middle of the
 *  chest is about 0.9 m up and the chin about 1.2 m, so a held paper is centred at HOLD_Y and its top stays under CHIN_Y
 *  (a newspaper held higher covers the face). Hands (hw) go on its two side edges. Scale both by the figure's s. */
export const HOLD_Y = 0.9, CHIN_Y = 1.2;

const loader = new THREE.TextureLoader();
/** the image file public/<folder>/artifacts/<file> as a texture (await it with the world's other assets, under delayRender) */
export const loadArtifact = async (folder: string, file: string) => {
  const t = await loader.loadAsync(staticFile(`${folder}/artifacts/${file}`));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};

export type Artifact = { group: THREE.Group; kind: ArtifactKind; w: number; h: number };
/** the artifact at its real size, facing +z, centred on the origin. The picture keeps its own proportions: its long side is
 *  the kind's real long side. A frame (framed) or a paper margin (photo) is added around it; the back is plain paper, so it
 *  never shows through. Do not scale the group: move people and cameras instead (artifactSize() fails a scaled one). */
export const makeArtifact = (tex: THREE.Texture, kind: ArtifactKind): Artifact => {
  const k = ARTIFACT_KINDS[kind], img = tex.image as { width: number; height: number }, asp = img.width / img.height;
  const w = asp >= 1 ? k.long : k.long * asp, h = asp >= 1 ? k.long / asp : k.long, m = k.long * k.margin;
  const G = new THREE.Group(); G.name = `artifact:${kind}`;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), twoTone(new THREE.MeshLambertMaterial({ map: tex })));
  face.position.z = 0.0015; G.add(face);
  const paper = twoTone(new THREE.MeshLambertMaterial({ color: k.paper }));
  if (kind === "framed") {
    // a dark wood frame 4 cm wide and 2 cm deep, a pale mat inside it
    const fw = 0.04, wood = twoTone(new THREE.MeshLambertMaterial({ color: "#4a3222" })), W = w + 2 * m, H = h + 2 * m;
    const mat = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.01), paper); mat.position.z = -0.004; G.add(mat);
    for (const [bw, bh, x, y] of [[W + 2 * fw, fw, 0, (H + fw) / 2], [W + 2 * fw, fw, 0, -(H + fw) / 2], [fw, H, (W + fw) / 2, 0], [fw, H, -(W + fw) / 2, 0]] as const) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.02), wood); b.position.set(x, y, 0.002); G.add(b);
    }
  } else {
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 2 * m, h + 2 * m, kind === "screen" ? 0.04 : 0.0012), paper);
    back.position.z = kind === "screen" ? -0.02 : 0; G.add(back);
  }
  G.userData.artifact = { kind, w, h };
  return { group: G, kind, w, h };
};

/** the artifact's real size check: its world size must match its kind (nobody scaled it up to read better) */
export const artifactSize = (a: Artifact): string[] => {
  const s = new THREE.Vector3(); a.group.getWorldScale(s);
  return Math.abs(s.x - 1) > 0.02 || Math.abs(s.y - 1) > 0.02 ? [`artifact (${a.kind}): scaled ${s.x.toFixed(2)} x ${s.y.toFixed(2)}; it must stay at its real size (move the camera in instead)`] : [];
};

/** its box on screen, in normalised device coordinates (x, y from -1 to 1, y up) */
export const artifactRect = (a: Artifact, cam: THREE.Camera): Rect => {
  a.group.updateWorldMatrix(true, false);
  const xs: number[] = [], ys: number[] = [], v = new THREE.Vector3();
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set((x * a.w) / 2, (y * a.h) / 2, 0).applyMatrix4(a.group.matrixWorld).project(cam); xs.push(v.x); ys.push(v.y); }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
