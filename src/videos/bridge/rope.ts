// A rope in 3D that reads as a rope: one smooth line through the points the story gives (no elbows), drawn as short
// pieces; its thickness follows the camera distance, so it reads at phone size without becoming a pole in a close-up.
// Rules for whoever uses it (production checklist, Dec 4): it ends at a knot, it never crosses a head, and it only
// crosses the body of someone who holds it with both hands or is tied into it. Pass ndc() to the framing check.
import * as THREE from "three";

export class RopeLine {
  private parts: THREE.Mesh[] = []; private pts: THREE.Vector3[] | null = null; private v = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0);
  constructor(root: THREE.Object3D, mat: THREE.Material, private n = 64, private radius = 0.03) {
    for (let i = 0; i < n; i++) { const g = new THREE.CylinderGeometry(radius, radius, 1, 7); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, mat); m.visible = false; root.add(m); this.parts.push(m); }
  }
  /** pose it through `points` (world), or hide it with null */
  set(points: [number, number, number][] | null | undefined, cam: THREE.Camera, shadow = true) {
    this.pts = points && points.length > 1 ? new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)), false, "centripetal", 0.5).getSpacedPoints(this.n) : null;
    this.parts.forEach((m, i) => { m.visible = !!this.pts; if (!this.pts) return; const a = this.pts[i], b = this.pts[i + 1];
      const d = this.v.copy(b).sub(a), len = d.length(), kr = THREE.MathUtils.clamp(cam.position.distanceTo(a) / 6.5, 0.5, 1.5);
      m.position.copy(a); m.scale.set(kr, Math.max(0.01, len * 1.04), kr); m.quaternion.setFromUnitVectors(this.up, d.normalize()); m.castShadow = shadow; });
  }
  /** the rope's points on screen (NDC), for the framing check; the last `skipEnd` points are left out (the knot) */
  ndc(cam: THREE.Camera, skipEnd = 2): [number, number][] {
    if (!this.pts) return []; const out: [number, number][] = [];
    for (let i = 0; i < this.pts.length - skipEnd; i++) { const p = this.v.copy(this.pts[i]).project(cam); if (p.z < 1) out.push([p.x, p.y]); }
    return out;
  }
}
