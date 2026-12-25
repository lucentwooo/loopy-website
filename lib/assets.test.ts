import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/* Every image path written as a literal anywhere in the pages and sections
   ('/loopy-logo.png') must be on disk. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
  });
}

describe('image paths', () => {
  const files = ['app', 'components', 'lib'].flatMap(sourceFiles);
  const paths = new Set(
    files.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/['"`](\/[\w./-]+\.(?:png|jpe?g|svg|webp))['"`]/g)].map((m) => m[1]),
    ),
  );

  it('finds the image paths', () => {
    expect(paths.has('/loopy-logo.png')).toBe(true);
  });

  it('every referenced image exists in public/', () => {
    for (const src of paths) expect(existsSync(join('public', src)), src).toBe(true);
  });
});

describe('brief template download', () => {
  it('ships the static Markdown file linked from TemplateTabs', () => {
    expect(existsSync(join(process.cwd(), 'public', 'ad-creative-brief-template.md'))).toBe(true);
  });
});
