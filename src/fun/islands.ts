import * as THREE from 'three';
import { scene, M, dash } from './scene';
import { V, mesh, cone, tree } from './ink';
import { placeLandmark, PAD_OFFSET } from './landmarks';
import type { LandmarkKey } from './landmarkKeys';
import { ISLAND_NAMES, type IslandName } from './names';
import { projects, skills, interests } from '../content';

export interface Island {
  name: IslandName;
  group: THREE.Group;
  radius: number;
  /** Where the lifter stands at each stop, in world space. Stop 0 is where he lands. */
  stops: THREE.Vector3[];
  /** Where each stop's hover label sits: just above the top of its landmark. */
  labelAt: THREE.Vector3[];
  /** Walking paths between consecutive stops. */
  legs: THREE.CatmullRomCurve3[];
}

interface IslandConfig {
  pos: [number, number, number];
  kind: 'cliff' | 'island';
  radius: number;          // island size (grows automatically if you add stops)
  ring: number;            // how far from the centre the stops sit
  landmarks: LandmarkKey[];
  trees: { r: number; angles: number[]; sizes: number[] };
}

// Where each island floats, and what stands on it. Stops come from content.ts.
const CONFIG: Record<IslandName, IslandConfig> = {
  cliff: { pos: [0, 0, 0], kind: 'cliff', radius: 5, ring: 0, landmarks: ['telescope'], trees: { r: 3.6, angles: [40, 110], sizes: [1.1, 0.9] } },
  projects: {
    pos: [17, -1, -4], kind: 'island', radius: 7.5, ring: 4.4,
    landmarks: [...projects.map(p => p.landmark), 'shelf'],               // the shelf holds the small builds
    trees: { r: 6.4, angles: [30, 105, 315], sizes: [0.9, 1.0, 0.8] },
  },
  skills: { pos: [13, 1.5, 13], kind: 'island', radius: 6.5, ring: 3.7, landmarks: skills.map(s => s.landmark), trees: { r: 5.6, angles: [30, 125, 300], sizes: [0.9, 0.8, 0.85] } },
  interests: { pos: [15.5, 3, 29], kind: 'island', radius: 6, ring: 3.5, landmarks: interests.map(i => i.landmark), trees: { r: 5.1, angles: [30, 125, 300], sizes: [0.9, 0.8, 0.85] } },
  contact: { pos: [29, 0, 7], kind: 'island', radius: 4.2, ring: 0, landmarks: ['mailbox'], trees: { r: 3.2, angles: [25, 100], sizes: [1.0, 0.8] } },
};

const FIRST_STOP_ANGLE = 210;   // degrees; the camera looks from about here, so stop 0 is nearest the viewer
const MIN_STOP_GAP = 3.8;       // keeps the paved spots from overlapping

export const islands = {} as Record<IslandName, Island>;

function place(name: IslandName, c: IslandConfig, radius: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...c.pos);
  g.userData.island = name;     // used when someone taps an island
  scene.add(g);
  if (c.kind === 'cliff') {
    g.add(mesh(new THREE.CylinderGeometry(radius, radius * 1.15, 18, 9), M.paper, 0, -9, 0));
  } else {
    g.add(mesh(new THREE.CylinderGeometry(radius, radius * 0.95, 1, 10), M.paper, 0, -0.5, 0));
    g.add(cone(radius * 0.95, radius * 1.2, 10, M.shade, 0, -1 - radius * 0.6, 0, true));
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.5;
      g.add(cone(radius * 0.18, radius * 0.5, 5, M.shade, Math.cos(a) * radius * 0.6, -1.15 - radius * 0.25, Math.sin(a) * radius * 0.6, true));
    }
  }
  return g;
}

export function buildWorld(): void {
  for (const name of ISLAND_NAMES) {
    const c = CONFIG[name];
    const n = c.landmarks.length;
    // Grow the ring (and island) only if there are too many stops to fit
    const ring = n > 1 ? Math.max(c.ring, MIN_STOP_GAP / (2 * Math.sin(Math.PI / n))) : 0;
    const radius = c.radius + (ring - c.ring);  // the island grows only if the ring had to
    const g = place(name, c, radius);

    // Stops evenly around the ring, so each paved spot is centred on the ring
    const local = c.landmarks.map((_, i) => {
      const a = THREE.MathUtils.degToRad(FIRST_STOP_ANGLE + (360 / n) * i);
      return [ring * Math.cos(a) - PAD_OFFSET.x, ring * Math.sin(a) - PAD_OFFSET.z] as const;
    });
    const props = c.landmarks.map((key, i) => placeLandmark(g, local[i][0], local[i][1], key, i));
    g.updateMatrixWorld(true);
    const labelAt = props.map(pg => {
      const box = new THREE.Box3().setFromObject(pg);
      return box.getCenter(new THREE.Vector3()).setY(box.max.y + 0.4);
    });
    c.trees.angles.forEach((deg, i) => {
      const a = THREE.MathUtils.degToRad(deg), tr = c.trees.r + (radius - c.radius);
      tree(g, tr * Math.cos(a), tr * Math.sin(a), c.trees.sizes[i] ?? 0.9);
    });

    const stops = local.map(([x, z]) => g.position.clone().add(V(x, 0, z)));
    const legs: THREE.CatmullRomCurve3[] = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const curve = new THREE.CatmullRomCurve3([stops[i], stops[i + 1]]);
      legs.push(curve);
      const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getSpacedPoints(120).map(p => p.clone().setY(p.y + 0.03))), dash);
      trail.computeLineDistances();
      scene.add(trail);
    }
    islands[name] = { name, group: g, radius, stops, labelAt, legs };
  }
}

export const islandGroups = () => ISLAND_NAMES.map(n => islands[n].group);
