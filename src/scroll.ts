import Lenis from 'lenis';

// Smooth scrolling for both modes. With reduced motion turned on, the page scrolls natively.

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const lenis = reduceMotion ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.9 });

if (lenis) {
  const raf = (t: number) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

export function toTop(instant: boolean): void {
  if (lenis) lenis.scrollTo(0, { immediate: instant, duration: 1.4 });
  else scrollTo({ top: 0, behavior: instant || reduceMotion ? 'auto' : 'smooth' });
}

/** Smoothly scroll to a position in px (used when a stop is clicked). */
export function scrollToY(y: number): void {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
}

/** No scrolling mid-jump. */
export function lockScroll(): void {
  if (lenis) lenis.stop(); else document.documentElement.style.overflow = 'hidden';
}
export function unlockScroll(): void {
  if (lenis) lenis.start(); else document.documentElement.style.overflow = '';
}
