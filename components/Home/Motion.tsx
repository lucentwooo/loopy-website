'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { glide, risen, stillMotion } from './scroll';

/** Sets `--p` from 0 to 1 as the element rises through the screen. CSS does the rest. */
export function Scrub({ as: Tag, className, from, to, children }: {
  as: 'h2' | 'section';
  className?: string;
  from: number;
  to: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || stillMotion()) return;
    return glide(
      () => risen(el, from, to),
      (p) => el.style.setProperty('--p', p.toFixed(4)),
    );
  }, [from, to]);
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

/** Marks its element `data-play="wait"`, then `"go"` once it is well on screen. */
export function Play({ className, role, label, children }: {
  className: string;
  role?: string;
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || stillMotion()) return;
    el.dataset.play = 'wait';
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.play = 'go';
        seen.disconnect();
      },
      { threshold: 0.4 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} role={role} aria-label={label}>
      {children}
    </div>
  );
}
