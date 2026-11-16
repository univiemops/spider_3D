# Research assets

The local [Scientific 3D Viewer](../Sientific3DViewer/) uses this repository as its default dataset. Run `npm.cmd run dev` from the viewer folder. It reads photographs and the manifest under `data/` and generated models under `models/`. Edits to the CSV are stored in the browser and can be exported as a separate file.

The 2026-11-13 viewer check found 313 original photographs, 93 GLB files, and one CSV manifest. The viewer groups files by filename stem and displays 314 entries, including a model variant with no same-named photograph. A local Chrome smoke test checked rendering from Tripo and Pixel3d and editing and exporting the manifest. The viewer check did not evaluate model quality.

The viewer supports filters for photo availability, model availability, provider, and acceptance ratings from the open CSV. Rating filters reflect browser draft edits. For model inspection, the viewer offers an optional ground grid, four shading modes, and model statistics for vertex count, texture sizes, and PBR material presence. Both previews support fullscreen.

The arrows below the Specimens list move to the previous or next result in the current filtered list.
