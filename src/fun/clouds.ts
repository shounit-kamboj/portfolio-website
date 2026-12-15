import * as THREE from 'three';
import { scene, M, FACE_CAMERA } from './scene';
import { mesh } from './ink';

// Puffy outlined clouds, turned to face the camera, drifting on their own.

type Puff = [x: number, y: number, r: number];

function cloudGeometry(puffs: Puff[]): THREE.ExtrudeGeometry {
  const left = Math.min(...puffs.map(([x, , r]) => x - r)) + 0.05;
  const right = Math.max(...puffs.map(([x, , r]) => x + r)) - 0.05;
  const pts = [new THREE.Vector2(left, 0), new THREE.Vector2(right, 0)];
  for (let i = 0; i <= 48; i++) {
    const x = right - ((right - left) * i) / 48;
    let y = 0;
    for (const [cx, cy, r] of puffs) if (Math.abs(x - cx) < r) y = Math.max(y, cy + Math.sqrt(r * r - (x - cx) * (x - cx)));
    pts.push(new THREE.Vector2(x, y));
  }
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.3, bevelEnabled: false });
}

const SHAPES: Puff[][] = [
  [[-1.5, 0.35, 0.65], [-0.5, 0.6, 0.95], [0.6, 0.5, 0.85], [1.6, 0.35, 0.6]],
  [[-0.9, 0.3, 0.7], [0.2, 0.55, 1.0], [1.2, 0.3, 0.65]],
  [[-1.8, 0.25, 0.5], [-0.9, 0.45, 0.75], [0.2, 0.7, 1.05], [1.3, 0.45, 0.75], [2.1, 0.25, 0.5]],
];

// x, y, z, shape, scale
const CLOUDS: [number, number, number, number, number][] = [
  [6, -7, -9, 0, 1.3], [24, -8.5, 3, 1, 1.6], [9, -9.5, 21, 2, 1.4], [33, -6.5, -3, 1, 1.1],
  [-6, -5, 8, 2, 1.2], [27, 6.5, 30, 0, 1.0], [3, 7, 26, 1, 0.8],
];

const group = new THREE.Group();

export function buildClouds(): void {
  scene.add(group);
  CLOUDS.forEach(([x, y, z, shape, scale], i) => {
    const c = mesh(cloudGeometry(SHAPES[shape]), M.paper, x, y, z);
    c.rotation.y = FACE_CAMERA;
    c.scale.setScalar(scale);
    c.userData = { x, y, phase: i * 1.7, drift: 0.6 + (i % 3) * 0.35 };
    group.add(c);
  });
}

export function driftClouds(now: number): void {
  for (const c of group.children) {
    const u = c.userData as { x: number; y: number; phase: number; drift: number };
    c.position.x = u.x + Math.sin(now / 9000 + u.phase) * u.drift * 2;
    c.position.y = u.y + Math.sin(now / 4000 + u.phase) * 0.15;
  }
}
