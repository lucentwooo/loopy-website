// Writes the sizes the page serves. Run from the repo root:
// node docs/line-art/sizes.mjs <folder with s2c-hero.png and s2c-steps.png>
import sharp from 'sharp';
const from = process.argv[2];
const to = 'components/Home/images';

await Promise.all(
  ['hero', 'steps'].flatMap((name) => [
    ...[1200, 1920, 2880].map((width) =>
      sharp(`${from}/s2c-${name}.png`).resize(width).avif({ quality: 55, effort: 6 }).toFile(`${to}/${name}-${width}.avif`),
    ),
    sharp(`${from}/s2c-${name}.png`).resize(1920).webp({ quality: 75 }).toFile(`${to}/${name}-1920.webp`),
  ]),
);
