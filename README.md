# National Job Day 2026

Public Arabic presentation for the eighth season. Built with React, Three.js and Vite.

Use Node.js 22 LTS and run `npm ci`, then `npm run dev`. Use the mouse wheel, keyboard arrows or a swipe to move through scenes. The map button jumps directly to a scene.

Run `npm run build` to type-check and generate `dist/`, then `npm run preview` to review locally. Serve the output at the domain root. Route `/show` to `/index.html`. The standalone Arabic reader is available at `/read.html`.

Edit the Arabic copy in the JSON files under `src/`. The reader and still frames in `public/` are prebuilt and must be updated separately when the content changes. The public edition omits the private portrait and production materials.

Geographic data from [Natural Earth](https://www.naturalearthdata.com/). See `public/licenses/` for bundled notices.
