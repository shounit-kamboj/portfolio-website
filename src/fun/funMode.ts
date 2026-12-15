import * as THREE from 'three';
import { renderer, scene, camera, canvas, CAM_DIR, FACE_CAMERA, applyThemeColors } from './scene';
import { V } from './ink';
import { buildWorld, islands, islandGroups } from './islands';
import { buildClouds, driftClouds } from './clouds';
import { createLifter } from './lifter';
import { renderPanels } from './panels';
import { timeline, at, smooth, easeInOutCubic, lerpAngle, trackHeightVh, progressForStop } from './timeline';
import { ISLAND_NAMES, ISLAND_LABELS, hashFor, type IslandName } from './names';
import { toTop, scrollToY, lockScroll, unlockScroll, reduceMotion } from '../scroll';

// Fun mode: everything that runs while the islands are on screen.
// This file (and Three.js) only downloads the first time someone opens Fun.

const root = document.documentElement;
const mobile = () => innerWidth <= 760;

/* ---------- build the world once ---------- */
applyThemeColors();
buildWorld();
buildClouds();
const lifter = createLifter();

const track = document.getElementById('track')!;
const hint = document.getElementById('hint')!;
const headerEl = document.querySelector<HTMLElement>('.top')!;
const subnavEl = document.querySelector<HTMLElement>('.subnav')!;
const { panels, enroute } = renderPanels(document.getElementById('panels')!);
const allPanels = [enroute, ...panels];
const navs = [...document.querySelectorAll<HTMLElement>('.subnav [data-go]')];

// Labels floating over each island (the about-me one last, so it sits on top)
const tagsEl = document.getElementById('tags')!;
const TAG_ORDER: IslandName[] = [...ISLAND_NAMES.filter(n => n !== 'cliff'), 'cliff'];
tagsEl.innerHTML = TAG_ORDER.map(n => `<button class="tag" data-tag="${n}">${ISLAND_LABELS[n]} ↗</button>`).join('');
const tags = [...tagsEl.querySelectorAll<HTMLButtonElement>('.tag')];
tags.forEach(t => t.addEventListener('click', () => goTo(t.dataset.tag as IslandName)));

// One label that appears over whichever stop on this island you hover (display only; click the stop itself)
const stopTag = document.createElement('span');
stopTag.className = 'tag stop-tag';
stopTag.hidden = true;
tagsEl.appendChild(stopTag);

/* ---------- state ---------- */
interface Frame { look: THREE.Vector3; h: number; }
interface Jump { name: IslandName; from: THREE.Vector3; to: THREE.Vector3; t: number; dur: number; hgt: number; f0: Frame; f1: Frame; }

let loc: IslandName = 'cliff';
let jump: Jump | null = null;
let trackH: number | null = null;   // set when a one-stop island needs extra scroll for a tall panel
let hoverStop: number | null = null;   // stop under the pointer on the current island
let activeStop = -1;                   // stop the lifter is standing at (-1 while walking)
const cur = { pos: V(0, 0, 0), look: V(0, 0, 0), h: 30 };
let cw = 0, ch = 0, last = performance.now(), speed = 0, phase = 0, landT = 1;
const prev = V(0, 0, 0), tmp = V(0, 0, 0), right = V(0, 0, 0), proj = V(0, 0, 0);

/** Where the camera looks, and how much it shows (h = visible height in world units), at stop i. */
function frameFor(name: IslandName, i: number): Frame {
  if (name === 'cliff') return { look: V(12, 0, 10), h: 43 };   // the opening view takes in every island
  const s = islands[name].stops[i];
  return { look: s.clone().setY(s.y + 0.8), h: islands[name].stops.length > 1 ? 13 : 12 };
}

function settle(name: IslandName): void {
  loc = name; jump = null; unlockScroll(); landT = 0; trackH = null;
  const n = islands[name].stops.length;
  track.style.height = `${trackHeightVh(n)}vh`;
  toTop(true);
  cur.pos.copy(islands[name].stops[0]);
  hint.textContent = name === 'cliff' ? 'Tap an island to jump' : n > 1 ? 'Scroll to walk the island' : '';
}

/** Jump the lifter to another island (or scroll back to the top of this one). */
export function goTo(name: IslandName): void {
  if (jump) return;
  const h = hashFor(name);
  if (location.hash.slice(1) !== h) location.hash = h;
  if (name === loc) { toTop(false); return; }
  if (reduceMotion) { settle(name); return; }
  const from = lifter.group.position.clone(), to = islands[name].stops[0].clone();
  const d = from.distanceTo(to);
  jump = { name, from, to, t: 0, dur: 1.4 + d * 0.045, hgt: 3 + d * 0.25, f0: { look: cur.look.clone(), h: cur.h }, f1: frameFor(name, 0) };
  lockScroll();
}

/** Walk to stop i on the current island by scrolling to it. */
export function goToStop(i: number): void {
  const n = islands[loc].stops.length;
  if (jump || n < 2 || i === activeStop) return;
  const max = track.offsetHeight - innerHeight;
  scrollToY(Math.round(progressForStop(n, i) * max));
}

/** Called when the address changes while Fun is already showing (back button, island links). */
export function show(name: IslandName): void {
  if (name !== loc && !(jump && jump.name === name)) goTo(name);
}

/** Opens Fun on an island. animated = start the camera wide and low, then ease in. */
export function enter(name: IslandName, animated: boolean): void {
  jump = null; settle(name);
  const f = frameFor(name, 0);
  if (animated) { cur.look.copy(f.look).add(V(0, -7, 0)); cur.h = f.h * 1.8; }
  else { cur.look.copy(f.look); cur.h = f.h; }
  lifter.group.position.copy(cur.pos); landT = 1;
}

/** Leaving Fun: drop any jump in progress. */
export function hide(): void { jump = null; }

export function refreshTheme(): void { applyThemeColors(); }

/* ---------- tap an island in the scene ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
interface Picked { island: IslandName; stop: number | null; }
function pick(e: MouseEvent): Picked | null {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  for (const hit of ray.intersectObjects(islandGroups(), true)) {
    let o: THREE.Object3D | null = hit.object, stop: number | null = null;
    while (o && !o.userData.island) { if (stop === null && typeof o.userData.stop === 'number') stop = o.userData.stop; o = o.parent; }
    if (o) return { island: o.userData.island as IslandName, stop };
  }
  return null;
}
/** A stop on the current island that can be walked to, or null. */
const stopOnHere = (p: Picked | null) =>
  p && p.island === loc && p.stop !== null && islands[loc].stops.length > 1 && p.stop !== activeStop ? p.stop : null;

canvas.addEventListener('click', e => {
  const p = pick(e);
  if (!p || jump) return;
  if (p.island !== loc) goTo(p.island);
  else { const s = stopOnHere(p); if (s !== null) goToStop(s); }
});
canvas.addEventListener('pointermove', e => {
  const p = pick(e);
  hoverStop = stopOnHere(p);
  canvas.style.cursor = p && (p.island !== loc || hoverStop !== null) ? 'pointer' : '';
});
canvas.addEventListener('pointerleave', () => { hoverStop = null; });

/* ---------- every frame ---------- */
function tick(now: number): void {
  requestAnimationFrame(tick);
  if (document.body.dataset.mode !== 'fun') { last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const r = canvas.getBoundingClientRect();
  if (r.width !== cw || r.height !== ch) { cw = r.width; ch = r.height; renderer.setSize(cw, ch, false); }
  let active = -1, lookT: THREE.Vector3, hT: number, k = 1 - Math.exp(-dt * 2.2);

  if (jump) {
    // Mid-jump: an eased arc between islands, the camera gliding with him
    jump.t += dt / jump.dur;
    const t = Math.min(1, jump.t), e = easeInOutCubic(t);
    const g = lifter.group;
    g.position.lerpVectors(jump.from, jump.to, e);
    g.position.y += Math.sin(Math.PI * e) * jump.hgt;
    tmp.subVectors(jump.to, jump.from);
    g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(tmp.x, tmp.z), 1 - Math.exp(-dt * 12));
    lifter.jump(t);
    lookT = jump.f0.look.clone().lerp(jump.f1.look, e);
    hT = jump.f0.h + (jump.f1.h - jump.f0.h) * e + Math.sin(Math.PI * t) * 9;
    k = 1 - Math.exp(-dt * 3.5);
    if (t >= 1) settle(jump.name);
  } else {
    // On an island: scroll position decides where he stands
    const I = islands[loc];
    const max = track.offsetHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    const st = at(timeline(I.stops.length), p);
    let target: THREE.Vector3;
    if (st.kind === 'hold') {
      target = I.stops[st.i]; active = st.i;
      const f = frameFor(loc, st.i); lookT = f.look; hT = f.h;
    } else {
      target = I.legs[st.i].getPointAt(smooth(st.u));
      active = st.u < 0.1 ? st.i : st.u > 0.9 ? st.i + 1 : -1;
      lookT = cur.pos.clone().setY(cur.pos.y + 0.8);
      hT = 13 + Math.sin(Math.PI * st.u) * 4;
    }
    prev.copy(cur.pos);
    cur.pos.lerp(target, 1 - Math.exp(-dt * 3.2));
    const mv = cur.pos.distanceTo(prev) / Math.max(dt, 1e-3);
    speed += (mv - speed) * (1 - Math.exp(-dt * 10));
    const moving = Math.min(1, speed / 1.5);
    const g = lifter.group;
    if (mv > 0.05) {
      tmp.subVectors(cur.pos, prev);
      g.rotation.y = lerpAngle(g.rotation.y, Math.atan2(tmp.x, tmp.z), 1 - Math.exp(-dt * 10));
    } else {
      // Standing still: on the cliff he looks out at the islands; elsewhere he turns mostly toward you
      const face = loc === 'cliff'
        ? Math.atan2(islands.projects.group.position.x - cur.pos.x, islands.projects.group.position.z - cur.pos.z)
        : FACE_CAMERA + 0.55;
      g.rotation.y = lerpAngle(g.rotation.y, face, 1 - Math.exp(-dt * 4));
    }
    phase += speed * dt * 3.2;
    lifter.walk(phase, moving);
    g.position.copy(cur.pos);
    g.position.y += Math.abs(Math.sin(phase)) * 0.08 * moving;
  }

  // Camera: fixed isometric angle; the subject sits right of centre on desktop to leave room for the panel
  cur.look.lerp(lookT, k);
  cur.h += (hT - cur.h) * k;
  const aspect = cw / ch, h = aspect < 1 ? cur.h * Math.min(1.9, 0.85 / aspect) : cur.h, w = h * aspect;
  camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
  camera.updateProjectionMatrix();
  right.set(-CAM_DIR.z, 0, CAM_DIR.x).normalize().multiplyScalar(mobile() ? 0 : w * 0.18);
  const look = cur.look.clone().add(right);
  camera.position.copy(look).addScaledVector(CAM_DIR, 120);
  camera.lookAt(look);
  if (!reduceMotion) driftClouds(now);
  // Soft landing: a small squash after each jump
  if (landT < 1 && !jump) { landT = Math.min(1, landT + dt / 0.45); lifter.land(landT); }
  renderer.render(scene, camera);

  // Island labels follow their islands on screen
  for (const t of tags) {
    const n = t.dataset.tag as IslandName, I = islands[n];
    proj.copy(I.group.position).setY(I.group.position.y + (n === 'cliff' ? 3.5 : I.radius * 0.55 + 2.2)).project(camera);
    t.style.left = `${r.left + ((proj.x + 1) / 2) * cw}px`;
    t.style.top = `${r.top + ((1 - proj.y) / 2) * ch}px`;
    t.hidden = !!jump || n === loc || (n === 'cliff' && loc !== 'contact');
  }
  activeStop = active;
  // Stop label: floats over the hovered stop's landmark
  if (hoverStop !== null && !jump && hoverStop !== activeStop) {
    const s = islands[loc].labelAt[hoverStop];
    if (s) {
      proj.copy(s).project(camera);
      stopTag.textContent = panels.find(el => el.dataset.island === loc && +el.dataset.stop! === hoverStop)?.getAttribute('aria-label') ?? '';
      stopTag.style.left = `${r.left + ((proj.x + 1) / 2) * cw}px`;
      stopTag.style.top = `${r.top + ((1 - proj.y) / 2) * ch}px`;
      stopTag.hidden = false;
    }
  } else stopTag.hidden = true;
  for (const el of panels) el.classList.toggle('on', !jump && el.dataset.island === loc && +el.dataset.stop! === active);
  enroute.classList.toggle('on', !jump && active === -1 && islands[loc].stops.length > 1);

  // Curtain: past the end of the island, the scene slides up to reveal the footer
  const liftPx = Math.max(0, scrollY - Math.max(0, track.offsetHeight - innerHeight));
  root.style.setProperty('--lift', `${liftPx}px`);

  // Tall panels start below the sub-header; on one-stop islands scrolling moves the panel so its end is reachable
  const activeEl = allPanels.find(el => el.classList.contains("on"));  // the en-route line counts too
  const single = islands[loc].stops.length === 1 && !jump;
  let ps = 0, down = 0;
  if (activeEl) {
    const hgt = activeEl.offsetHeight;
    const topLimit = headerEl.offsetHeight + subnavEl.offsetHeight + 12, bottomLimit = innerHeight - 24;
    const nTop = mobile() ? innerHeight * 0.6 + 64 : innerHeight / 2 - hgt / 2;
    down = Math.max(0, topLimit - nTop);
    const overflow = Math.max(0, nTop + down + hgt - bottomLimit);
    if (single) {
      const want = Math.round(innerHeight + overflow + (overflow ? 40 : 0));
      if (trackH !== want) { trackH = want; track.style.height = `${want}px`; }
      ps = Math.min(scrollY, overflow);
    }
  }
  for (const el of allPanels) el.style.marginTop = `${(el === activeEl ? down - ps : 0) - liftPx}px`;
  const hintBlocked = !!activeEl && activeEl.getBoundingClientRect().bottom > hint.getBoundingClientRect().top - 24;
  navs.forEach(b => b.setAttribute('aria-current', String(b.dataset.go === (jump ? jump.name : loc))));
  hint.style.opacity = jump || hintBlocked || scrollY > 20 ? '0' : '1';
}
requestAnimationFrame(tick);
