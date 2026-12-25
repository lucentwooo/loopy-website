// @ts-expect-error Next ships this without types
import { pathToRegexp } from 'next/dist/compiled/path-to-regexp';
import nextConfig from '@/next.config';

// Matches the plain `source`, as Vercel does. `next start` adds its own /_next exception, which hides this.
async function redirectFor(path: string) {
  const redirects = await nextConfig.redirects!();
  return redirects.find((r) => pathToRegexp(r.source).test(path))?.destination;
}

it.each(['/', '/_next/static/chunks/a.css', '/_next/static/media/hero-1200.avif', '/_next/image', '/for/sodii', '/ingest/e/'])(
  'serves %s here',
  async (path) => expect(await redirectFor(path)).toBeUndefined(),
);

it.each(['/pricing', '/random/path', '/robots.txt', '/fortune'])('sends %s to the app', async (path) =>
  expect(await redirectFor(path)).toBe('https://app.tryloopy.io/start'),
);
