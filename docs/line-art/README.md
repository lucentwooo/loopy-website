# How the homepage line pictures are made

Only needed to change the line itself. The 3D scene and its approved renders came from the app
repo, `docs/handoff/2026-12-25-agency-homepage/` (`source/` and `art/`).

- `sizes.mjs` makes the sizes the page serves from the two approved renders.
- `render.mjs` and `pack.py` make the helper files the drawing code reads
  (`*-map.png`, `*-under.webp`, `*-shade.png`, see `components/Home/line-gl.ts`), plus
  `meta.json`, whose numbers are in `components/Home/line-data.ts`.

To rebuild the helpers, make a work folder with `scene.html`, three's `build/` and `examples/`
folders (0.187.0), and `jobs.json` from the app repo's `source/jobs12.py`. Add one more job to
that script, `s2c-straight`: the hero line with the knot replaced by
`[[-500,B,-120],[0,B,-110],[700,B,-100],[1330,B-9,-86]]`, same radius, `seg` 5000. Then run
`node render.mjs <work folder>` (needs `playwright`) and, from the work folder,
`python3 pack.py <repo>/components/Home/images` (needs numpy, scipy and Pillow).
