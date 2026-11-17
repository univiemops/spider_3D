# 3D Viewer

Local research workspace for browsing source photographs, inspecting generated 3D models, and editing CSV metadata.

## Prerequisites

- [Node.js](https://nodejs.org/) (including `npm`)
- A modern browser with WebGL support

## Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints. The viewer uses the parent repository folder (`../`) by default. To point it at another dataset, set `DATASET_ROOT` in `3DViewer/.env.local` (or `3DViewer/.env`) or in your shell before starting Vite.

```powershell
$env:DATASET_ROOT = 'C:\path\to\research-folder'
npm.cmd run dev
```

The server scans `data/` inside that folder (`data/source_images/`, `data/models/`, and `data/manifest.csv`). It supports JPEG, PNG, WebP, GLB, and CSV, including uppercase extensions. It groups media by base specimen stem (stripping version suffixes such as `_v2`). Additional versions (e.g. `Sp_010_v2.glb` or `Sp_010_v2.jpg`) are grouped under the same specimen (`Sp_010`), appear as versioned options (`tripo (v1)`, `tripo (v2)`) in the 3D model dropdown, and link to their corresponding version row in `data/manifest.csv` (`Sp_010.jpg` vs `Sp_010_v2.jpg`).

The header offers **Default** and **Gallery** view modes alongside a hover-to-reveal **Shortcuts** popup and the theme switch (which follows the system preference until a theme is chosen, then remembers that choice in the browser). **Default** mode places a side-by-side photo and 3D model comparison next to a collapsible right-hand **CSV metadata** sidebar (`M`) showing the selected specimen's columns stacked vertically. **Gallery** mode provides a thumbnail explorer grid with toolbar controls for content mode (`Photo`, `3D Model`, `Photo + 3D`), provider preference, and tile size (`S`, `M`, `L`, `XL`). The left **Specimens** sidebar can also be collapsed (`Ctrl + B` or `«`).

The compact Filters button opens controls for photo availability, model availability, provider, acceptance rating, image processing, 3D model quality, and notes. Active filters can be removed individually or reset together. The 3D preview has a Show grid checkbox (`G`) that stays selected when switching models. All CSV column filters reflect live browser draft edits.

Click the source photo or use Fullscreen 3D to expand a preview. The 3D viewer offers Lit (original materials), Unlit (base color and texture), Grey, and Wireframe shading. Hover, focus, or tap Model info to inspect the loaded mesh vertex count, distinct texture resolutions, and whether it uses a PBR material.

CSV edits are stored as browser drafts and can be exported as a new CSV. Standard columns (`Acceptance Rating`, `Image Processing`, and `3D Model Quality`) provide preset dropdown menus, and `Notes` provides a multiline field in the Gallery sidebar for research report documentation. The source files are served read-only. A draft is only restored when its source CSV matches the version it was edited against.

`npm.cmd run build` builds the frontend. Use `npm.cmd run preview` locally to serve the built frontend and the dataset API together. Static hosting of `dist/` requires a compatible dataset API.

## Structure

- `server/dataset.ts` discovers and streams local assets for Vite development and preview.
- `src/domain/` holds the dataset, CSV document, and Three.js scene classes.
- `src/hooks/` loads data and manages browser drafts.
- `src/components/` holds the reusable React controls and research views.
- `src/index.css` defines the shared Tailwind design tokens.

