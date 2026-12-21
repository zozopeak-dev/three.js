# Spatial Interface Lab

A small starter for interactive 3D web interfaces in the public MIT Three.js fork. The examples share a scene and rendering setup and use ordinary DOM controls for keyboard, mouse and touch. Rendering starts once on load and redraws when you interact or resize; the examples do not require an animation loop.

1. **Material picker:** select a finish using the HTML controls, or click or tap a swatch in the scene. `Raycaster` maps the canvas pick to the same selection as the buttons.
2. **Exploded view:** use the separation slider or a preset to spread three layers vertically. The slider works with the arrow keys.
3. **Layout configurator:** compare Gallery, Triangle and Cluster arrangements for the same three objects. Rotate or reset the viewpoint with the standard controls.

Clone and serve the feature branch from the repository root (Python 3 shown). The branch uses Three.js's existing checked-in `build/three.module.js`; nothing is downloaded at runtime. Serve the files over HTTP rather than opening the HTML via `file://`, which may block module imports.

```sh
git clone --single-branch --branch feature/spatial-ui-starter https://github.com/zozopeak-dev/three.js.git
cd three.js
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/3d-ui-starter.html` in your browser. WebGL 2 is needed for the canvas, but the DOM controls remain usable if WebGL is unavailable. The objects are decorative; the DOM selection text communicates the current state. No tracking, persistence, production data or live site is included. Upstream MIT license retained.
