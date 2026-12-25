import type { ComponentProps } from 'react';
import hero1200 from './images/hero-1200.avif';
import hero1920 from './images/hero-1920.avif';
import hero2880 from './images/hero-2880.avif';
import heroWebp from './images/hero-1920.webp';
import steps1200 from './images/steps-1200.avif';
import steps1920 from './images/steps-1920.avif';
import steps2880 from './images/steps-2880.avif';
import stepsWebp from './images/steps-1920.webp';

/** Written out because Next reads every AVIF as 100 wide. */
const WIDTHS = [1200, 1920, 2880];

const FILES = {
  hero: { avif: [hero1200, hero1920, hero2880], webp: heroWebp },
  steps: { avif: [steps1200, steps1920, steps2880], webp: stepsWebp },
};

type Props = { name: keyof typeof FILES; alt: string; sizes: string } & Pick<
  ComponentProps<'img'>,
  'loading' | 'fetchPriority' | 'style'
>;

/** Sized ahead of time by docs/line-art/sizes.mjs instead of by next/image, so the page's main
 *  picture never waits for a server to make it. */
export function Picture({ name, alt, sizes, ...rest }: Props) {
  const { avif, webp } = FILES[name];
  return (
    <picture>
      <source type="image/avif" srcSet={avif.map((file, i) => `${file.src} ${WIDTHS[i]}w`).join(', ')} sizes={sizes} />
      <img src={webp.src} width={2880} height={760} alt={alt} {...rest} />
    </picture>
  );
}
