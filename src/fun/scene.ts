import * as THREE from 'three';

// Renderer, camera and the "ink" materials every shape uses.

export const canvas = document.getElementById('stage') as HTMLCanvasElement;
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

export const scene = new THREE.Scene();

// Orthographic = no perspective, which gives the isometric drawing look.
export const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);

// Fixed camera angle: turned around the world (TH) and tilted down (EL), in radians.
const TH = Math.PI + 0.55;
const EL = 0.6;
export const CAM_DIR = new THREE.Vector3(Math.cos(TH) * Math.cos(EL), Math.sin(EL), Math.sin(TH) * Math.cos(EL));
/** Away from the camera, along the ground. */
export const BACK = new THREE.Vector3(-CAM_DIR.x, 0, -CAM_DIR.z).normalize();
/** Screen right, along the ground. */
export const RIGHT = new THREE.Vector3(-BACK.z, 0, BACK.x);
/** Turn an object by this to face the camera. */
export const FACE_CAMERA = Math.atan2(CAM_DIR.x, CAM_DIR.z);

// polygonOffset pushes fills back slightly so the outlines draw cleanly on top.
const poly = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 };
export const M = {
  paper: new THREE.MeshBasicMaterial(poly),   // white fills
  shade: new THREE.MeshBasicMaterial(poly),   // slightly darker fills (undersides, paved stops)
  ink: new THREE.MeshBasicMaterial(poly),     // solid ink details
  lifter: new THREE.MeshBasicMaterial(poly),  // the red figure
};
export const line = new THREE.LineBasicMaterial();
export const dash = new THREE.LineDashedMaterial({ dashSize: 0.22, gapSize: 0.28 });

/** Reads the CSS colour variables so the scene matches light/dark mode. */
export function applyThemeColors(): void {
  const cs = getComputedStyle(document.documentElement);
  const paper = new THREE.Color(cs.getPropertyValue('--paper').trim());
  const ink = new THREE.Color(cs.getPropertyValue('--ink').trim());
  scene.background = paper;
  M.paper.color.copy(paper);
  M.shade.color.copy(paper).lerp(ink, 0.07);
  M.ink.color.copy(ink);
  M.lifter.color.set(cs.getPropertyValue('--accent').trim());
  line.color.copy(ink);
  dash.color.copy(ink);
}
