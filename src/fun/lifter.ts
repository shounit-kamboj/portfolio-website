import * as THREE from 'three';
import { scene, M } from './scene';
import { box } from './ink';

// The red figure. Limbs are groups pivoting at the hip and shoulder,
// so rotating them on x swings them like a walk.

export function createLifter() {
  const group = new THREE.Group();
  scene.add(group);
  group.add(box(0.62, 0.62, 0.34, M.lifter, 0, 0.98, 0), box(0.3, 0.3, 0.3, M.lifter, 0, 1.48, 0));

  const limb = (x: number, y: number, w: number, h: number, d: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    pivot.add(box(w, h, d, M.lifter, 0, -h / 2, 0));
    group.add(pivot);
    return pivot;
  };
  const legL = limb(-0.17, 0.66, 0.2, 0.66, 0.24);
  const legR = limb(0.17, 0.66, 0.2, 0.66, 0.24);
  const armL = limb(-0.42, 1.26, 0.16, 0.55, 0.18);
  const armR = limb(0.42, 1.26, 0.16, 0.55, 0.18);
  group.scale.setScalar(1.1);

  return {
    group,
    /** phase grows with distance walked; moving goes from 0 (still) to 1 (full stride). */
    walk(phase: number, moving: number) {
      const swing = Math.sin(phase) * 0.7 * moving;
      legL.rotation.x = swing; legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.7; armR.rotation.x = swing * 0.7;
    },
    /** t goes 0 to 1 over a jump: arms up and knees tucked at the top. */
    jump(t: number) {
      const tuck = Math.sin(Math.PI * t);
      armL.rotation.x = armR.rotation.x = -2.6 * tuck;
      legL.rotation.x = legR.rotation.x = -0.9 * tuck;
    },
    /** A small squash after landing; s goes 0 to 1. */
    land(s: number) {
      const sq = Math.sin(Math.PI * s) * 0.16;
      group.scale.set(1.1 * (1 + sq * 0.5), 1.1 * (1 - sq), 1.1 * (1 + sq * 0.5));
    },
  };
}
