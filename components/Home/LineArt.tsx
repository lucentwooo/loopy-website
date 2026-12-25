'use client';

import { useEffect, useRef } from 'react';
import { HERO, STEPS } from './line-data';
import { createLine, loadImage, type LineSource } from './line-gl';
import { Picture } from './Picture';
import { clamp, glide, risen, stillMotion } from './scroll';
import heroMap from './images/hero-map.png';
import heroShade from './images/hero-shade.png';
import heroUnder from './images/hero-under.webp';
import stepsMap from './images/steps-map.png';
import stepsShade from './images/steps-shade.png';
import stepsUnder from './images/steps-under.webp';
import styles from './Home.module.css';

const DRAW_MS = 2600;
/** Past this the picture has been up for too long to take it away and draw it. */
const TOO_LATE_MS = 2800;
const EYES = [0.6285, 0.801];
const EYE_Y = 0.405;

/** `still`: the picture. `live`: the canvas is over it, drawing part of the line. */
type ArtState = 'still' | 'live';

async function openLine(
  canvas: HTMLCanvasElement,
  picture: HTMLImageElement,
  files: { map: string; under: string; shade: string },
  shape: Omit<LineSource, 'picture' | keyof typeof files>,
) {
  const [map, under, shade] = await Promise.all([
    loadImage(files.map),
    loadImage(files.under),
    loadImage(files.shade),
    picture.decode(),
  ]);
  return createLine(canvas, { picture, map, under, shade, ...shape });
}

const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

function tipAt(along: number): [number, number] {
  return HERO.path[Math.round(clamp(along) * (HERO.path.length - 1))];
}

/** The hero line draws itself on load. Scrolling pulls the knot out, and the eyes watch it go. */
export function HeroArt() {
  const art = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = art.current!;
    const picture = el.querySelector('img')!;
    const balls = [...el.querySelectorAll<HTMLElement>('[data-ball]')];
    const show = (state: ArtState) => (el.dataset.art = state);
    if (stillMotion()) {
      show('still');
      return;
    }

    let gone = false;
    let stop = () => {};

    const look = (progress: number, tail: number) => {
      balls.forEach((ball, i) => {
        if (!progress) {
          ball.style.transform = '';
          ball.style.animation = '';
          return;
        }
        if (!ball.style.animation) {
          ball.style.transform = getComputedStyle(ball).transform;
          ball.style.animation = 'none';
          void ball.offsetWidth;
        }
        const [x, y] = tipAt(tail);
        const angle = Math.atan2((y - EYE_Y) * 0.264, x - EYES[i]);
        ball.style.transform =
          progress < 0.97 ? `translate(${Math.cos(angle) * 56}%, ${Math.sin(angle) * 34 - 4}%)` : 'translate(0, 34%)';
      });
    };

    openLine(canvas.current!, picture, { map: heroMap.src, under: heroUnder.src, shade: heroShade.src }, {
      underRows: 5,
      length: HERO.length,
      radius: 27,
      crop: [0, 1],
    })
      .then((draw) => {
        if (gone) return;
        if (!draw) return void show('still');

        const pull = () =>
          (stop = glide(
            () => {
              const box = el.getBoundingClientRect();
              const middle = box.top + scrollY + box.height / 2;
              return clamp(scrollY / Math.max(200, middle - innerHeight * 0.34));
            },
            (p) => {
              const tail = p * HERO.join;
              look(p, tail);
              // The straight line waits at the knot's edge, then runs across to meet the loops.
              const lead = Math.min(tipAt(tail)[0], 0.19) + clamp((p - 0.78) / 0.22) * 0.35;
              if (p) draw({ head: 1, tail, lead });
              show(p ? 'live' : 'still');
            },
          ));

        if (performance.now() > TOO_LATE_MS || scrollY > innerHeight * 0.5) return pull();

        const start = performance.now();
        el.dataset.eyes = 'wait';
        const step = (now: number) => {
          if (gone) return;
          const t = clamp((now - start) / DRAW_MS);
          draw({ head: easeInOut(t) });
          show('live');
          if (t > 0.86) el.dataset.eyes = 'go';
          if (t < 1) requestAnimationFrame(step);
          else pull();
        };
        requestAnimationFrame(step);
      })
      .catch(() => show('still'));

    return () => {
      gone = true;
      stop();
    };
  }, []);

  return (
    <div ref={art} className={styles.art}>
      <div className={styles.artFade}>
        <Picture
          name="hero"
          alt="A scrambled blue line that straightens out into two clean loops"
          sizes="(max-width: 700px) 126vw, 100vw"
          loading="eager"
          fetchPriority="high"
        />
        <canvas ref={canvas} className={styles.line} aria-hidden="true" />
      </div>
      {EYES.map((x) => (
        <span key={x} className={styles.eye} style={{ left: `${x * 100}%` }}>
          <span className={styles.ball} data-ball />
        </span>
      ))}
    </div>
  );
}

/** Scroll shares per step. The knot holds over half the line, so it gets more room, not half. */
const SHARES = [0, 0.42, 0.74, 1];

/** One third of the steps picture. The line runs on from the step before as you scroll. */
export function StepArt({ index, alt }: { index: number; alt: string }) {
  const art = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = art.current!;
    const step = el.parentElement!;
    if (stillMotion()) return;
    step.dataset.play = 'wait';

    let gone = false;
    const [from, to] = [STEPS.thirds[index], STEPS.thirds[index + 1]];

    const progress = () => {
      const stacked = matchMedia('(max-width: 700px)').matches;
      const p = stacked ? risen(el, 0.82, 0.3) : risen(el, 0.86, 0.26);
      if (stacked) return from + p * (to - from);
      const i = p < SHARES[1] ? 0 : p < SHARES[2] ? 1 : 2;
      const within = (p - SHARES[i]) / (SHARES[i + 1] - SHARES[i]);
      return STEPS.thirds[i] + within * (STEPS.thirds[i + 1] - STEPS.thirds[i]);
    };
    // The words follow the scroll whether or not the picture has loaded yet.
    let draw: ReturnType<typeof createLine> = null;
    const update = (head: number) => {
      if (head > from + (to - from) * 0.45) step.dataset.play = 'go';
      const done = head >= to && (to === 1 || head >= to + 0.05);
      if (draw && !done) draw({ head });
      el.dataset.art = draw && !done ? 'live' : 'still';
    };
    const stop = glide(progress, update);

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        openLine(
          canvas.current!,
          el.querySelector('img')!,
          { map: stepsMap.src, under: stepsUnder.src, shade: stepsShade.src },
          { underRows: 2, length: STEPS.length, radius: 24, crop: [index / 3, 1 / 3] },
        )
          .then((opened) => {
            if (gone) return;
            draw = opened;
            update(progress());
          })
          .catch(() => {});
      },
      { rootMargin: '900px' },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      stop();
    };
  }, [index]);

  return (
    <div ref={art} className={styles.stepArt}>
      <Picture
        name="steps"
        alt={alt}
        sizes="(max-width: 700px) 300vw, 100vw"
        loading="lazy"
        style={{ marginLeft: `${index * -100}%` }}
      />
      <canvas ref={canvas} className={styles.line} aria-hidden="true" />
    </div>
  );
}
