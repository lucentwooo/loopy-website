// node render.mjs <work folder>. See README.md.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const work = path.resolve(process.argv[2]);
const server = http.createServer((request, response) => {
  try {
    const file = path.join(work, request.url.split('?')[0]);
    response.setHeader('content-type', file.endsWith('.js') ? 'text/javascript' : 'text/html');
    response.end(fs.readFileSync(file));
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.log('ERR', error.message));
await page.goto(`http://127.0.0.1:${server.address().port}/scene.html`);
await page.waitForFunction('window.ready');

/** Where the knot starts and ends on the hero line, so the straight line gets matching distances. */
let umap;
for (const job of JSON.parse(fs.readFileSync(`${work}/jobs.json`))) {
  const layers = job.name.includes('hero') ? [false, true] : job.name.includes('steps') ? [false] : [];
  const extra = job.name.includes('straight') ? { umap } : {};
  const out = await page.evaluate((j) => window.maps(j), { ...job, k: 0.5, layers, ...extra });
  const save = (key, ext, data) => fs.writeFileSync(`${work}/${job.name}-${key}.${ext}`, Buffer.from(data, 'base64'));

  for (const key of ['top', 'E', 'E2', 'L', 'L2']) if (out[key]) save(key, 'f32', out[key]);
  for (const key of ['shade', 'full', 'Eimg', 'E2img', 'Limg', 'L2img']) {
    if (out[key]) save(key, 'png', out[key].split(',')[1]);
  }
  fs.writeFileSync(`${work}/${job.name}.json`, JSON.stringify({ len: out.len, path: out.path, rad: job.rad }));

  if (job.name === 's2c-hero') {
    const start = out.path.findIndex((point) => point[0] >= 0);
    const end = out.path.findLastIndex((point) => point[0] < 1330);
    umap = { x: out.path[end][0], u0: start / 800, u1: end / 800, len: out.len };
  }
}

await browser.close();
server.close();
