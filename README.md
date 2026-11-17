# Research assets

See [REPORT.md](./REPORT.md) for the research report and process documentation.

The local [3D Viewer](./3DViewer/) uses this repository as its default dataset. Run `npm.cmd run dev` from the `3DViewer` folder. It reads source photographs (`data/source_images/`), generated 3D models (`data/models/tripo/` and `data/models/Pixel3d/`), and the central manifest (`data/manifest.csv`). Edits to the CSV are stored in the browser and can be exported as a separate file.

The dataset contains 313 source photographs, 224 GLB models (221 from Tripo and 3 from Pixel3d, including `_v2` version runs), and `data/manifest.csv`.

The viewer offers **Default** (side-by-side photo & 3D comparison) and **Gallery** (thumbnail explorer grid with `Photo`, `3D Model`, and `Photo + 3D` display modes and adjustable tile sizes) views, collapsible left **Specimens** and right **CSV metadata** sidebars, multi-version (`v1`, `v2`) switching, keyboard shortcuts, and filters for photo availability, model availability, provider, acceptance rating, image processing, 3D model quality, and notes.
