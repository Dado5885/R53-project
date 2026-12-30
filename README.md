# Cooper S, inside out

**[Open the live model](https://claude.ai/artifact/Ptv7GCAXWK82Q3hBjbxX6Y)**

[![Cutaway of the engine and gearbox, showing the pistons, valves and gears](images/2%20Engine%20cutaway.png)](https://claude.ai/artifact/Ptv7GCAXWK82Q3hBjbxX6Y)

Interactive 3D model of the R53 Cooper S engine (Tritec W11), Getrag six-speed gearbox and engine bay.

Rev it, shift through the gears, cut it open, explode it, and click any part to see what it does. Hold W to rev, E to upshift, Q to downshift.

| Folder | What it holds |
|---|---|
| `site/` | The live page as published on 2026-12-29: page, code, part data and 3D meshes. Phones load `mesh-lite.json`; computers load the full meshes. |
| `diorama/` | The whole car in a garage, built around this engine. Shares the meshes in `site/`. See its README to run it. |
| `cad/` | STEP export of the engine and gearbox, zipped (about 80 MB unpacked). Does not include the rest of the engine bay. `scripts/` holds rebuilt part scripts and the tool that converts CAD for the app. |
| `images/` | Screenshots of the page. `earlier/` holds previews of older versions, including the whole car view that was later removed. |

## Run it locally

    cd site
    python3 -m http.server 8000

Then open http://localhost:8000. It needs an internet connection, because three.js and the fonts load from the web. The "Install as app" button only appears inside the Claude desktop app.

## Change the parts

`cad/README.md` explains how to edit a part and put it into the app. Most of the original scripts that generated the parts were lost; 104 of 148 engine and gearbox parts have been rebuilt so far. The engine bay parts exist only as meshes.

Some positions and specs are estimated. Do not use this as a repair reference.

## License

The code is under the [MIT License](LICENSE). The 3D models, part data and pictures are under [CC BY 4.0](LICENSE-MODELS.md).

This is a fan project. It is not affiliated with, endorsed by or sponsored by MINI or BMW. Their names are used only to say which car the model shows.
