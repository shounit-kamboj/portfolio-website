import * as THREE from 'three';
import { M, line } from './scene';

// Small helpers for building ink-line props.
// Every paper/shade shape gets its edges drawn as thin lines; ink and lifter shapes stay solid.

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function inked<T extends THREE.Mesh>(o: T, angle = 20): T {
  o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, angle), line));
  return o;
}

export function mesh(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  return m === M.ink || m === M.lifter ? o : inked(o);
}

export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);

export const cyl = (r: number, h: number, seg: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);

export function cone(r: number, h: number, sides: number, m: THREE.Material, x = 0, y = 0, z = 0, pointDown = false) {
  const o = mesh(new THREE.ConeGeometry(r, h, sides), m, x, y, z);
  if (pointDown) o.rotation.x = Math.PI;
  return o;
}

/** A flat circle drawn as a line (rims, rings). */
export function ring(parent: THREE.Object3D, r: number, x: number, y: number, z: number): void {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    pts.push(V(x + Math.cos(a) * r, y, z + Math.sin(a) * r));
  }
  parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), line));
}

export function tree(parent: THREE.Object3D, x: number, z: number, s = 1): void {
  parent.add(
    box(0.18, 0.7, 0.18, M.paper, x, 0.35, z),
    cone(0.9 * s, 1.8 * s, 6, M.paper, x, 0.7 + 0.9 * s, z),
    cone(0.6 * s, 1.3 * s, 6, M.paper, x, 0.7 + 1.9 * s, z),
  );
}

export function barbell(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
  const b = new THREE.Group();
  b.position.set(x, y, z);
  b.rotation.y = rotY;
  parent.add(b);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), M.ink);
  shaft.rotation.z = Math.PI / 2;
  b.add(shaft);
  for (const px of [-1, -0.86, 0.86, 1]) {
    const plate = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 16), M.paper, px, 0, 0);
    plate.rotation.z = Math.PI / 2;
    b.add(plate);
  }
}

export const ball = (r: number, x: number, y: number, z: number) => mesh(new THREE.IcosahedronGeometry(r, 1), M.paper, x, y, z);

export const extruded = (shape: THREE.Shape, depth: number, m: THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), m, x, y, z);
