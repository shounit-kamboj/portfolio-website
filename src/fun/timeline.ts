// Turns scroll progress (0 to 1) into "standing at stop i" or "walking leg i, u of the way".

export interface Step { kind: 'hold' | 'walk'; i: number; len: number; }
export interface Position extends Step { u: number; }

// How much scroll each part takes, relative to the others. Bigger = you stay longer.
export const HOLD = 1.5;        // standing at a stop
export const LAST_HOLD = 3.2;   // the last stop, so you're not at the bottom the moment he arrives
export const WALK = 1.0;        // walking to the next stop

/** Scroll height for an island with n stops, in vh. */
export const trackHeightVh = (n: number) => (n > 1 ? 100 + (n - 1) * 220 + 160 : 100);

export function timeline(n: number): Step[] {
  const steps: Step[] = [];
  for (let i = 0; i < n; i++) {
    steps.push({ kind: 'hold', i, len: i === n - 1 ? LAST_HOLD : HOLD });
    if (i < n - 1) steps.push({ kind: 'walk', i, len: WALK });
  }
  return steps;
}

/** Scroll progress (0 to 1) that lands on stop i: a little into its hold, so its panel is showing. */
export function progressForStop(n: number, i: number): number {
  const steps = timeline(n), total = steps.reduce((s, t) => s + t.len, 0);
  let x = 0;
  for (const t of steps) {
    if (t.kind === 'hold' && t.i === i) return Math.min(1, (x + t.len * (i === n - 1 ? 0.25 : 0.45)) / total);
    x += t.len;
  }
  return 0;
}

export function at(steps: Step[], p: number): Position {
  const total = steps.reduce((s, t) => s + t.len, 0);
  let x = p * total;
  for (const t of steps) {
    if (x <= t.len) return { ...t, u: x / t.len };
    x -= t.len;
  }
  return { ...steps[steps.length - 1], u: 1 };
}

export const smooth = (u: number) => u * u * (3 - 2 * u);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function lerpAngle(a: number, b: number, t: number): number {
  const d = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return a + d * t;
}
