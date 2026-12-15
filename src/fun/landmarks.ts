import * as THREE from 'three';
import { M, BACK, RIGHT, FACE_CAMERA } from './scene';
import { mesh, box, cyl, cone, ring, barbell } from './ink';
import type { LandmarkKey } from './landmarkKeys';

// The object drawn at each stop. Each builder draws in its own local space:
// +z faces the camera, +x is screen right, y is up, 1 unit is about the lifter's height.
// To add a new one: add its key to landmarkKeys.ts, add a builder here, then use the key in content.ts.

/** Where the paved spot's centre sits relative to the lifter's stop. */
export const PAD_OFFSET = new THREE.Vector3().addScaledVector(BACK, 0.55).addScaledVector(RIGHT, 0.75);
/** Where the landmark sits relative to the lifter's stop: behind him and to his right, so he never blocks it. */
const PROP_OFFSET = new THREE.Vector3().addScaledVector(BACK, 1.1).addScaledVector(RIGHT, 1.55);

const leg = (g: THREE.Group, x: number, z: number, h: number, tiltX = 0, tiltZ = 0, w = 0.06) => {
  const o = box(w, h, w, M.paper, x, h / 2, z);
  o.rotation.set(tiltX, 0, tiltZ);
  g.add(o);
  return o;
};

/** A round paved spot with one landmark, for a stop at (sx, sz) on island group g. */
export function placeLandmark(g: THREE.Group, sx: number, sz: number, key: LandmarkKey, stop = 0): THREE.Group {
  const pad = mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.06, 28), M.shade, sx + PAD_OFFSET.x, 0.03, sz + PAD_OFFSET.z);
  pad.userData.stop = stop;                 // lets a click on the paved spot find its stop
  g.add(pad);
  const pg = new THREE.Group();
  pg.position.set(sx + PROP_OFFSET.x, 0.06, sz + PROP_OFFSET.z);
  pg.rotation.y = FACE_CAMERA;
  pg.userData.stop = stop;                  // ...and a click on the landmark itself
  LANDMARKS[key](pg);
  g.add(pg);
  return pg;
}

export const LANDMARKS: Record<LandmarkKey, (g: THREE.Group) => void> = {
  telescope(g: THREE.Group) {                                                // about me: looking out at the islands
    leg(g, -0.25, 0.15, 1.2, 0.18, 0.2); leg(g, 0.25, 0.15, 1.2, 0.18, -0.2); leg(g, 0, -0.3, 1.2, -0.25, 0);
    const tube = cyl(0.12, 1.3, 12, M.paper, 0, 1.45, 0); tube.rotation.x = -1.2; g.add(tube);
    const lens = cyl(0.16, 0.22, 12, M.paper, 0, 1.68, -0.6); lens.rotation.x = -1.2; g.add(lens);
    const eye = cyl(0.06, 0.2, 10, M.ink, 0, 1.22, 0.6); eye.rotation.x = -1.2; g.add(eye);
  },
  powerRack(g: THREE.Group) {                                                // Collar PL
    [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]].forEach(([x, z]) => g.add(box(0.09, 2.2, 0.09, M.paper, x, 1.1, z)));
    g.add(box(1.6, 0.08, 0.08, M.paper, 0, 2.2, -0.35), box(1.6, 0.08, 0.08, M.paper, 0, 2.2, 0.35), box(0.08, 0.08, 0.78, M.paper, -0.75, 2.2, 0), box(0.08, 0.08, 0.78, M.paper, 0.75, 2.2, 0));
    g.add(box(0.12, 0.06, 0.16, M.ink, -0.75, 1.32, 0.42), box(0.12, 0.06, 0.16, M.ink, 0.75, 1.32, 0.42));
    barbell(g, 0, 1.42, 0.45);
    [0.05, 0.17, 0.29].forEach(y => g.add(cyl(0.34, 0.1, 18, M.paper, 1.45, y, 0.5)));
  },
  interview(g: THREE.Group) {                                                // MockPal: two chairs, a table, a speech bubble
    g.add(cyl(0.42, 0.05, 18, M.paper, 0, 0.75, 0), box(0.07, 0.72, 0.07, M.paper, 0, 0.36, 0));
    [[-0.95, 1], [0.95, -1]].forEach(([x, dir]) => {
      const c = new THREE.Group(); c.position.x = x; c.rotation.y = dir * Math.PI / 2; g.add(c);
      c.add(box(0.45, 0.06, 0.45, M.paper, 0, 0.48, 0), box(0.45, 0.55, 0.06, M.paper, 0, 0.78, -0.22));
      [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([lx, lz]) => c.add(box(0.05, 0.48, 0.05, M.paper, lx, 0.24, lz)));
    });
    const b = new THREE.Shape(); const w = 1.3, h = 0.75, r = 0.25;
    b.moveTo(-w / 2 + r, 0); b.lineTo(-0.1, 0); b.lineTo(-0.3, -0.3); b.lineTo(0.1, 0); b.lineTo(w / 2 - r, 0);
    b.quadraticCurveTo(w / 2, 0, w / 2, r); b.lineTo(w / 2, h - r); b.quadraticCurveTo(w / 2, h, w / 2 - r, h);
    b.lineTo(-w / 2 + r, h); b.quadraticCurveTo(-w / 2, h, -w / 2, h - r); b.lineTo(-w / 2, r); b.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
    const bub = mesh(new THREE.ExtrudeGeometry(b, { depth: 0.1, bevelEnabled: false }), M.paper, 0.15, 1.75, 0); g.add(bub);
    [-0.3, 0, 0.3].forEach(x => g.add(box(0.1, 0.1, 0.02, M.ink, 0.15 + x, 2.12, 0.11)));
  },
  hoopChart(g: THREE.Group) {                                                // NBA predictor: a hoop and a little bar chart
    g.add(box(0.1, 2.4, 0.1, M.paper, -0.55, 1.2, -0.2), box(0.08, 0.08, 0.45, M.paper, -0.55, 2.2, 0.02));
    g.add(box(0.95, 0.62, 0.06, M.paper, -0.55, 2.25, 0.25));
    ring(g, 0.2, -0.55, 2.02, 0.5);
    [[-0.17, 0.4], [0.17, 0.4], [0, 0.66], [0, 0.34]].forEach(([dx, dz]) => { const n = box(0.015, 0.3, 0.015, M.ink, -0.55 + dx * 0.9, 1.87, dz + 0.16); g.add(n); });
    g.add(mesh(new THREE.IcosahedronGeometry(0.22, 1), M.paper, -0.1, 0.22, 0.65));
    [[0.45, 0.5], [0.75, 0.85], [1.05, 1.25]].forEach(([x, hgt]) => g.add(box(0.22, hgt, 0.22, M.paper, x, hgt / 2, 0)));
  },
  serverRack(g: THREE.Group) {                                               // C server
    g.add(box(0.8, 1.9, 0.7, M.paper, -0.2, 0.95, 0));
    [0.45, 0.75, 1.05, 1.35, 1.65].forEach(y => g.add(box(0.56, 0.05, 0.02, M.ink, -0.2, y, 0.36)));
    g.add(box(0.03, 0.5, 0.03, M.paper, -0.2, 2.15, 0)); ring(g, 0.18, -0.2, 2.42, 0); ring(g, 0.34, -0.2, 2.42, 0);
    g.add(box(0.08, 0.7, 0.08, M.paper, 0.85, 0.35, 0.1), box(0.62, 0.42, 0.06, M.paper, 0.85, 0.9, 0.1), box(0.44, 0.04, 0.02, M.ink, 0.85, 0.95, 0.14), box(0.26, 0.04, 0.02, M.ink, 0.76, 0.85, 0.14));
  },
  books(g: THREE.Group) {                                                    // languages: a stack of books and a row of spines
    [[0, 0.1, 0.1], [0.05, 0.3, -0.12], [-0.04, 0.5, 0.2]].forEach(([x, y, r]) => { const b = box(0.95, 0.18, 0.65, M.paper, x - 0.45, y, 0); b.rotation.y = r; g.add(b); });
    [0, 1, 2, 3, 4].forEach(i => { const b = box(0.16, 0.75 + (i % 2) * 0.15, 0.55, M.paper, 0.35 + i * 0.19, 0.4 + (i % 2) * 0.075, 0); if (i === 4) { b.rotation.z = -0.28; b.position.x += 0.08; } g.add(b); });
    g.add(box(0.16, 0.05, 0.02, M.ink, 0.54, 0.6, 0.28), box(0.16, 0.05, 0.02, M.ink, 0.92, 0.65, 0.28));
  },
  scaffold(g: THREE.Group) {                                                 // frameworks: a scaffolding frame
    [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]].forEach(([x, z]) => g.add(box(0.07, 2.1, 0.07, M.paper, x, 1.05, z)));
    [0.7, 1.4, 2.1].forEach(y => g.add(box(1.68, 0.06, 0.06, M.paper, 0, y, 0.45), box(1.68, 0.06, 0.06, M.paper, 0, y, -0.45), box(0.06, 0.06, 0.96, M.paper, -0.8, y, 0), box(0.06, 0.06, 0.96, M.paper, 0.8, y, 0)));
    { const d = box(0.05, 1.0, 0.05, M.paper, 0, 1.05, 0.45); d.rotation.z = 1.15; d.scale.y = 1.85; g.add(d); }
    g.add(box(1.6, 0.05, 0.9, M.paper, 0, 1.43, 0));
    g.add(box(0.5, 0.35, 0.4, M.paper, -0.35, 1.63, 0), box(0.4, 0.3, 0.35, M.paper, 0.3, 0.86, 0.05));
  },
  pegboard(g: THREE.Group) {                                                 // tools: a board of tools
    g.add(box(0.06, 0.9, 0.06, M.paper, -0.85, 0.45, -0.1), box(0.06, 0.9, 0.06, M.paper, 0.85, 0.45, -0.1));
    g.add(box(1.9, 1.3, 0.06, M.paper, 0, 1.55, -0.1));
    g.add(box(0.06, 0.6, 0.03, M.ink, -0.55, 1.5, -0.05), box(0.3, 0.12, 0.03, M.ink, -0.55, 1.83, -0.05));      // hammer
    g.add(box(0.07, 0.55, 0.03, M.ink, 0, 1.45, -0.05)); ring(g, 0.1, 0, 1.8, -0.05);                              // wrench-ish
    g.add(box(0.05, 0.35, 0.03, M.ink, 0.5, 1.65, -0.05), box(0.12, 0.25, 0.03, M.ink, 0.5, 1.37, -0.05));        // screwdriver
    g.add(box(1.1, 0.42, 0.5, M.paper, 0.2, 0.21, 0.45), box(0.6, 0.05, 0.05, M.ink, 0.2, 0.5, 0.45));            // toolbox
  },
  shelf(g: THREE.Group) {                                                    // small builds: a shelf of little icons
    g.add(box(0.08, 1.6, 0.42, M.paper, -0.95, 0.8, 0), box(0.08, 1.6, 0.42, M.paper, 0.95, 0.8, 0));
    g.add(box(2, 0.06, 0.46, M.paper, 0, 0.65, 0), box(2, 0.06, 0.46, M.paper, 0, 1.35, 0));
    const scr = box(0.5, 0.36, 0.06, M.paper, -0.55, 0.86, 0); g.add(scr);                                        // a video screen
    const play = mesh(new THREE.CircleGeometry(0.09, 3), M.ink, -0.55, 0.86, 0.04); play.rotation.z = 0; g.add(play);
    [0, 0.04, 0.08].forEach((d, i) => g.add(box(0.36, 0.03, 0.44, M.paper, 0.05 + d, 0.7 + i * 0.03, -0.02 + d)));  // a stack of pages
    const card = box(0.3, 0.42, 0.02, M.paper, 0.6, 0.89, 0); card.rotation.z = -0.15; g.add(card);                // a playing card
    g.add(box(0.06, 0.06, 0.01, M.ink, 0.6, 0.92, 0.02));
    g.add(cyl(0.12, 0.2, 12, M.paper, -0.4, 1.48, 0), box(0.02, 0.3, 0.02, M.paper, -0.4, 1.73, 0), cone(0.1, 0.18, 5, M.paper, -0.4, 1.95, 0)); // a flower
    g.add(box(0.5, 0.3, 0.3, M.paper, 0.4, 1.53, 0));
  },
  benchPress(g: THREE.Group) {                                               // interests: a bench press
    g.add(box(0.4, 0.12, 1.4, M.paper, 0, 0.45, 0.2));
    [[-0.12, -0.35], [0.12, -0.35], [-0.12, 0.75], [0.12, 0.75]].forEach(([x, z]) => g.add(box(0.05, 0.4, 0.05, M.paper, x, 0.2, z)));
    g.add(box(0.09, 1.25, 0.09, M.paper, -0.65, 0.62, -0.45), box(0.09, 1.25, 0.09, M.paper, 0.65, 0.62, -0.45));
    g.add(box(0.12, 0.06, 0.16, M.ink, -0.65, 1.12, -0.38), box(0.12, 0.06, 0.16, M.ink, 0.65, 1.12, -0.38));
    barbell(g, 0, 1.22, -0.33);
  },
  hoopBalls(g: THREE.Group) {                                                // basketball
    g.add(box(0.1, 2.5, 0.1, M.paper, 0, 1.25, -0.3), box(0.08, 0.08, 0.45, M.paper, 0, 2.3, -0.08));
    g.add(box(1.0, 0.66, 0.06, M.paper, 0, 2.35, 0.17)); g.add(box(0.36, 0.26, 0.02, M.paper, 0, 2.22, 0.21));
    ring(g, 0.21, 0, 2.1, 0.42);
    [[-0.17, 0.42], [0.17, 0.42], [0, 0.6], [0, 0.25]].forEach(([dx, dz]) => g.add(box(0.015, 0.3, 0.015, M.ink, dx * 0.9, 1.95, dz)));
    g.add(mesh(new THREE.IcosahedronGeometry(0.22, 1), M.paper, 0.55, 0.22, 0.55));
  },
  golfGreen(g: THREE.Group) {                                                // golf
    g.add(box(0.035, 1.7, 0.035, M.paper, 0, 0.85, 0));
    const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.6, 0.18); f.lineTo(0, 0.36); f.lineTo(0, 0);
    g.add(mesh(new THREE.ExtrudeGeometry(f, { depth: 0.02, bevelEnabled: false }), M.paper, 0.02, 1.32, 0));
    { const h = mesh(new THREE.CircleGeometry(0.12, 16), M.ink, 0, 0.012, 0); h.rotation.x = -Math.PI / 2; g.add(h); }
    g.add(mesh(new THREE.IcosahedronGeometry(0.07, 1), M.paper, 0.45, 0.07, 0.4));
    { const club = box(0.03, 1.1, 0.03, M.paper, -0.6, 0.55, 0.3); club.rotation.z = 0.3; g.add(club); g.add(box(0.22, 0.08, 0.06, M.ink, -0.45, 0.04, 0.3)); }
  },
  mailbox(g: THREE.Group) {                                                  // contact
    g.scale.setScalar(1.35);
    g.add(box(0.1, 1.1, 0.1, M.paper, 0, 0.55, 0));
    g.add(box(0.5, 0.32, 0.8, M.paper, 0, 1.26, 0));
    const top = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.8, 14, 1, false, 0, Math.PI), M.paper, 0, 1.42, 0); top.rotation.x = Math.PI / 2; top.rotation.z = Math.PI / 2; g.add(top);
    g.add(box(0.03, 0.5, 0.03, M.paper, 0.28, 1.5, -0.15), box(0.03, 0.16, 0.2, M.ink, 0.28, 1.68, -0.05));
  },
};
