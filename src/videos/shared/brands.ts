// Brand spots in the background (Daniel, Dec 10 2026: "can we subtly put my brands in the videos throughout the video
// in random ish spots?"). The three brands are the ones in sponsors.ts: Axon Learning Co, Healthcare Ready, Four Pines
// Digital. They appear the way real brands appear in a real place: a board on a stadium wall, a billboard, a parked van,
// a poster on an office wall, a shop sign. The rules:
//   - SUBTLE: part of the set, never the subject of a shot, never pointed at, never moving or flashing.
//   - 2-3 sightings a video (brandPicks chooses which spots are dressed for a given video, so it differs video to video).
//   - NEVER narrated, captioned or labelled, and nothing anywhere (video, description, comment) says whose brands they are.
//   - A video with a brand in it gets YouTube's "Includes paid promotion" box ticked ("paidPromotion": true in upload.json).
// The logos are the brands' own files (public/sponsors/<id>/logo.*), drawn onto painted boards. They load once, before
// the world is built: `await loadBrands()` (a kit does this next to loadKit, under delayRender). If a logo is missing the
// board carries the name in plain type instead.
import * as THREE from "three";
import { staticFile } from "remotion";
import { ctex } from "../bridge/paint";
import { Batch, boxGeo, V } from "../bridge/build";
import { M } from "../frozen/fsets";

export type BrandId = "axon" | "healthcareready" | "fourpines";
export const BRAND_IDS: BrandId[] = ["axon", "healthcareready", "fourpines"];
/** name: as written beside or under the logo; aspect: the logo file's width / height; hasName: the logo already says the name */
export const BRANDS: Record<BrandId, { name: string; logo: string; aspect: number; hasName: boolean; ink: string; accent: string; paper: string }> = {
  axon: { name: "Axon Learning Co", logo: "sponsors/axon/logo.svg", aspect: 1561 / 402, hasName: true, ink: "#0F1E45", accent: "#1E8A80", paper: "#ffffff" },
  healthcareready: { name: "Healthcare Ready", logo: "sponsors/healthcareready/logo.png", aspect: 1, hasName: false, ink: "#12306e", accent: "#1d4fb8", paper: "#ffffff" },
  fourpines: { name: "Four Pines Digital", logo: "sponsors/fourpines/logo.png", aspect: 1200 / 877, hasName: true, ink: "#1f3d26", accent: "#2f6b3a", paper: "#fbf8f0" },
};
const imgs: Partial<Record<BrandId, HTMLImageElement>> = {};
/** load the three logos (call once, before building a set that uses them) */
export const loadBrands = (): Promise<void> => Promise.all(BRAND_IDS.map((id) => new Promise<void>((res) => {
  if (imgs[id]) return res(); const im = new Image(); im.onload = () => { imgs[id] = im; res(); }; im.onerror = () => res(); im.src = staticFile(BRANDS[id].logo); }))).then(() => undefined);

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const fit = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string) => { let z = px; g.font = `800 ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 8) { z -= 2; g.font = `800 ${z}px ${SANS}`; }
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
/** shapes: "board" 4:1 (a stadium wall board, a shop sign), "bill" 2:1 (a billboard, a van's side), "poster" 3:4 */
export type BrandShape = "board" | "bill" | "poster";
const SIZE: Record<BrandShape, [number, number]> = { board: [1024, 256], bill: [1024, 512], poster: [600, 800] };
export const brandTex = (id: BrandId, shape: BrandShape) => { const b = BRANDS[id], im = imgs[id], [W, H] = SIZE[shape];
  return ctex(`brand_${id}_${shape}_${im ? 1 : 0}`, W, H, (g) => {
    g.fillStyle = b.paper; g.fillRect(0, 0, W, H); const e = Math.round(H * 0.035); g.fillStyle = b.accent; g.fillRect(0, H - e * 2, W, e * 2);
    g.strokeStyle = b.ink; g.lineWidth = e; g.strokeRect(e / 2, e / 2, W - e, H - e);
    const pad = H * 0.12, nameUnder = !b.hasName, boxW = W - pad * 2, boxH = (H - pad * 2 - e * 2) * (nameUnder && shape !== "board" ? 0.68 : 1);
    if (!im) { fit(g, b.name, W / 2, H / 2, H * 0.3, boxW, b.ink); return; }
    if (nameUnder && shape === "board") { // the mark at the left, the name beside it
      const s = boxH; g.drawImage(im, pad, pad, s * b.aspect, s); fit(g, b.name, pad + s * b.aspect + (W - pad * 2 - s * b.aspect) / 2 + pad * 0.3, H / 2 - e, H * 0.3, W - pad * 2.6 - s * b.aspect, b.ink); return; }
    const k = Math.min(boxW / b.aspect, boxH), w = k * b.aspect, h = k; g.drawImage(im, (W - w) / 2, pad + (boxH - h) / 2, w, h);
    if (nameUnder) fit(g, b.name, W / 2, pad + boxH + (H - pad * 2 - e * 2 - boxH) / 2 + e, H * 0.11, boxW, b.ink);
  }); };

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)));
const faceOn = (G: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, tex: THREE.Texture | null) => { const mat = new THREE.MeshLambertMaterial({ map: tex ?? undefined }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return mat; };
/** a brand spot: a group standing at the origin with its picture facing -z (the camera side); `show(id)` puts a brand on it */
export type BrandSpot = { group: THREE.Group; show: (id: BrandId | null) => void; shape: BrandShape };
const spot = (group: THREE.Group, mat: THREE.MeshLambertMaterial, shape: BrandShape, hideAll = true): BrandSpot => ({ group, shape,
  show: (id) => { if (hideAll) group.visible = !!id; if (id) { mat.map = brandTex(id, shape); mat.needsUpdate = true; } } });

/** a billboard on two posts: the board is w x w/2, its foot `up` above the ground */
export const billboard = (w = 9, up = 6): BrandSpot => { const G = new THREE.Group(), b = new Batch(), h = w / 2, post = M("brPost", "#5a5e66");
  for (const px of [-w * 0.3, w * 0.3]) b.add(B(px - 0.22, -1, 0.1, px + 0.22, up + h, 0.5), post);
  b.add(B(-w / 2 - 0.2, up - 0.2, -0.05, w / 2 + 0.2, up + h + 0.2, 0.14), M("brFrame", "#2a2c32")); b.add(B(-w / 2 - 0.3, up - 0.45, -0.3, w / 2 + 0.3, up - 0.2, 0.3), post); b.build(G, true);
  return spot(G, faceOn(G, w, h, 0, up + h / 2, -0.07, null), "bill"); };
/** a poster in a thin frame, flat on a wall (stand it 0.03 in front of the wall) */
export const poster = (w = 1.5): BrandSpot => { const G = new THREE.Group(), b = new Batch(), h = (w * 4) / 3; b.add(B(-w / 2 - 0.06, -0.06, 0, w / 2 + 0.06, h + 0.06, 0.05), M("brPosterFrame", "#3a2c1e")); b.build(G, false);
  return spot(G, faceOn(G, w, h, 0, h / 2, -0.02, null), "poster"); };
/** a wall board or a shop sign: w x w/4 on a dark backing. `backW` (default w) makes the dark backing wider than the picture, which
 *  then sits in its middle: a small brand on a full wall panel. */
export const adBoard = (w = 5, backW = w): BrandSpot => { const G = new THREE.Group(), b = new Batch(), h = w / 4, bh = backW / 4; b.add(B(-backW / 2 - 0.05, -0.05, 0, backW / 2 + 0.05, bh + 0.05, 0.08), M("brBoardBack", "#16121a")); b.build(G, false);
  return spot(G, faceOn(G, w, h, 0, bh / 2, -0.02, null), "board"); };
/** a parked delivery van, its long side to the camera with the brand on the panel */
export const van = (): BrandSpot => { const G = new THREE.Group(), b = new Batch(), white = M("brVan", "#f2f0ea"), dark = M("brVanDark", "#22242a"), glass = M("brVanGlass", "#5a6a78");
  b.add(B(-2.5, 0.55, -1.0, 1.3, 2.75, 1.0), white);                      // the box
  b.add(B(1.3, 0.55, -0.95, 2.6, 1.95, 0.95), white); b.add(B(1.3, 1.95, -0.9, 2.15, 2.45, 0.9), white); // the cab and its roof
  b.add(B(1.42, 1.5, -1.0, 2.1, 2.3, -0.9), glass); b.add(B(2.14, 1.55, -0.85, 2.2, 2.35, 0.85), glass); // side window, windscreen
  b.add(B(-2.55, 0.4, -1.02, 2.65, 0.6, 1.02), dark); b.add(B(2.58, 0.75, -0.7, 2.66, 0.95, 0.7), M("brVanLamp", "#f4e8b0"));
  for (const wx of [-1.5, 1.75]) for (const wz of [-0.95, 0.95]) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.3, 18).rotateX(Math.PI / 2).translate(wx, 0.46, wz), dark);
  for (const wx of [-1.5, 1.75]) b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 12).rotateX(Math.PI / 2).translate(wx, 0.46, -0.95), M("brVanHub", "#b8bcc4"));
  b.build(G, true);
  return spot(G, faceOn(G, 3.4, 1.7, -0.6, 1.72, -1.02, null), "bill"); };

/** which spots carry which brand in this video: `n` of the `slots` spots, chosen from the video's name so the same video
 *  always gets the same ones and different videos get different ones. Returns one entry per slot (null = left plain). */
export const brandPicks = (video: string, slots: number, n = 3): (BrandId | null)[] => {
  let h = 2166136261; for (let i = 0; i < video.length; i++) h = Math.imul(h ^ video.charCodeAt(i), 16777619) >>> 0;
  const rnd = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
  const order = Array.from({ length: slots }, (_, i) => i); for (let i = slots - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const first = Math.floor(rnd() * 3), out: (BrandId | null)[] = Array(slots).fill(null);
  order.slice(0, Math.min(n, slots)).forEach((s, k) => { out[s] = BRAND_IDS[(first + k) % 3]; });
  return out; };
