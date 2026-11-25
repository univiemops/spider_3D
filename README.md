# Research assets

See [REPORT.md](./REPORT.md) for the research report and process documentation.

The curated dataset contains 114 source photographs (`data/source_images/`), 114 Tripo GLB models (`data/models/tripo/`), the central manifest (`data/manifest.csv`), and human ratings (`data/preprocessed_human_ratings.csv`).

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

The viewer offers **Default** (side-by-side photo & 3D comparison) and **Gallery** (thumbnail explorer grid with `Photo`, `3D Model`, and `Photo + 3D` display modes and adjustable tile sizes) views, collapsible left **Specimens** and right **CSV metadata** sidebars, a **Human ratings** panel below CSV metadata showing mean (`M`) and standard deviation (`SD`) for `fear`, `disgust`, `approach_fear`, and `approach_avoidance`, sorting by the mean of each human rating variable, multi-version switching, keyboard shortcuts, and filters for image processing and notes. Edits to the CSV are stored in the browser and can be exported as a separate file.
