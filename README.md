# Research assets

See [REPORT.md](./REPORT.md) for the research report and process documentation.

The dataset contains 313 source photographs (`data/source_images/`), 224 GLB models (`data/models/tripo/` and `data/models/Pixel3d/`, including `_v2` version runs), and the central manifest (`data/manifest.csv`).

## Local 3D Viewer

The local [3D Viewer](./3DViewer/) uses this repository as its default dataset.

### Prerequisites
- [Node.js](https://nodejs.org/) (including `npm`)
- A modern browser with WebGL support

### Run locally
```bash
cd 3DViewer
npm install
npm run dev
```

Open the local URL printed in the terminal (by default `http://localhost:5173`).

The viewer offers **Default** (side-by-side photo & 3D comparison) and **Gallery** (thumbnail explorer grid with `Photo`, `3D Model`, and `Photo + 3D` display modes and adjustable tile sizes) views, collapsible left **Specimens** and right **CSV metadata** sidebars, multi-version (`v1`, `v2`) switching, keyboard shortcuts, and filters for photo availability, model availability, provider, acceptance rating, image processing, 3D model quality, and notes. Edits to the CSV are stored in the browser and can be exported as a separate file.
