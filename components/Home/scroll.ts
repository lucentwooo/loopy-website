export const clamp = (n: number) => Math.min(1, Math.max(0, n));

export const stillMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 0 when the top of `el` is at `from` of the screen height, 1 when it has risen to `to`. */
export function risen(el: Element, from: number, to: number): number {
  const y = el.getBoundingClientRect().top / innerHeight;
  return clamp((from - y) / (from - to));
}

/** Calls `apply` with a value that glides after `target` as the page scrolls. Returns a stop function. */
export function glide(target: () => number, apply: (value: number) => void): () => void {
  let value = target();
  let frame = 0;
  let last = 0;

  const step = (now: number) => {
    const goal = target();
    value += (goal - value) * (1 - Math.exp(-Math.min(now - last, 50) / 90));
    last = now;
    if (Math.abs(goal - value) < 0.0005) value = goal;
    apply(value);
    frame = value === goal ? 0 : requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  apply(value);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('scroll', wake);
    removeEventListener('resize', wake);
  };
}
