// A range cow for the Bomber Mountain meadow: low-poly, toon-lit, inked like the horses. Built to read as cattle at phone
// size: a deep boxy barrel, short legs, a heavy head carried low, short horns, a white face (Hereford) or all black
// (Angus). Local frame: +x forward, +y up, origin on the ground under the barrel. Legs swing with the stride phase.
import * as THREE from "three";
import { lam } from "../bridge/build";

export type CowCoat = "hereford" | "angus";
export class Cow {
  g = new THREE.Group(); private legs: THREE.Group[] = []; private head = new THREE.Group();
  constructor(coat: CowCoat) {
    const body = lam("bmCow_" + coat, () => ({ color: coat === "hereford" ? "#8e3c22" : "#262022", flatShading: true }));
    const white = lam("bmCowW", () => ({ color: "#f0ebe0", flatShading: true })), horn = lam("bmHornC", () => ({ color: "#e8dcc4", flatShading: true })), hoof = lam("bmHoof", () => ({ color: "#2a2420" }));
    const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number]) => { const ms = new THREE.Mesh(geo, m); ms.position.set(...p); ms.castShadow = ms.receiveShadow = true; return ms; };
    const box = (w: number, h: number, d: number) => { const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = 1 - 0.12 * (Math.abs(x) / (w / 2)) * (Math.abs(y) / (h / 2)); p.setXYZ(i, x, y, z * r); } g.computeVertexNormals(); return g; };
    // barrel: deep and long; a belly patch on the Hereford
    this.g.add(mesh(box(1.7, 0.78, 0.74), body, [0, 0.98, 0]));
    this.g.add(mesh(box(0.5, 0.6, 0.66), body, [0.78, 1.02, 0]));
    if (coat === "hereford") this.g.add(mesh(box(1.1, 0.12, 0.6), white, [0.05, 0.62, 0]));
    // head on a short thick neck, carried low and forward
    this.head.position.set(1.02, 1.0, 0); this.g.add(this.head);
    this.head.add(mesh(box(0.42, 0.34, 0.4), body, [0.16, 0.0, 0]));
    this.head.add(mesh(box(0.34, 0.42, 0.32), coat === "hereford" ? white : body, [0.42, -0.14, 0]));
    this.head.add(mesh(box(0.14, 0.18, 0.26), lam("bmMuzzle", () => ({ color: "#d8a898" })), [0.6, -0.28, 0]));
    for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.04, 0.22, 6), horn, [0.32, 0.12, s * 0.2]); h.rotation.set(s * 1.25, 0, -0.3); this.head.add(h);
      const ear = mesh(box(0.08, 0.06, 0.16), body, [0.3, 0.02, s * 0.24]); this.head.add(ear); }
    // tail
    const tail = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.7, 6), body, [-0.88, 0.95, 0]); tail.rotation.z = -0.15; this.g.add(tail);
    // four short legs (pivot at the top)
    for (const fx of [0.62, -0.62]) for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(fx, 0.66, s * 0.24); this.g.add(l);
      l.add(mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.6, 8).translate(0, -0.3, 0), coat === "hereford" && fx < 0 ? white : body, [0, 0, 0]));
      l.add(mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.08, 8), hoof, [0, -0.62, 0])); this.legs.push(l); }
  }
  /** walking: phase 0..1 swings the legs in diagonal pairs; grazing: head 0 (up) .. 1 (down to the grass) */
  pose(walk: boolean, phase: number, graze: number) {
    this.legs.forEach((l, i) => { const ph = phase * Math.PI * 2 + (i === 0 || i === 3 ? 0 : Math.PI); l.rotation.z = walk ? 0.32 * Math.sin(ph) : 0; });
    this.head.rotation.z = -0.9 * graze; this.head.position.y = 1.0 - 0.18 * graze;
  }
}
