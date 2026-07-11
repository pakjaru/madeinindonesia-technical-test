# AI Usage Report

This document describes how AI assistance was used to build the dental assembly 3D
viewer, as required by the test brief.

## Tools

- **Claude (Anthropic)** — used interactively through the chat interface as a pair
  programmer. Development proceeded as a conversation: I set the direction and sequence,
  reviewed and tested each generated piece, reported results (including screenshots of the
  rendered scene), and diagnosed issues collaboratively before moving on.

No other AI tools were used.

## How AI was used

The work was built in the order I chose — scene/loader first, then the interaction UI,
then the camera system, then polish — with each stage verified in the browser before
starting the next. I directed the architecture and made the product decisions (list
structure, visibility granularity, feature sequencing, folder layout); Claude generated
the component implementations and helped diagnose the 3D-specific problems as they
surfaced. Styling refinements and several structural changes were made by me directly.

## Prompts

The prompts below are the substance of what was requested at each stage, paraphrased from
the working session.

### Prompt 1 — Scene and loader

> Set up a Next.js + TypeScript project and build the scene and STL loader first — I want
> to see the models render before anything else. Keep the ability to upload files.

Produced the project setup, a Zustand model store, an STL `Model` component, the `Scene`
(Canvas + lights + controls), the upload button, and the page wiring.

### Prompt 2 — Load the provided assets by default

> Load the 58 provided models on startup, and keep upload working. (Provided the list of
> FDI-named STL filenames.)

Produced a manifest that parses FDI notation into labels/arch/type, generates the default
file list from the naming pattern, and a single model factory shared by the default loader
and the upload path.

### Prompt 3 — Loading indicator and orientation

> Loading takes a while and needs a visible loader; the models don't face front; the
> camera looks down at the biting surfaces and I want the fronts of the teeth facing
> forward; and the loading overlay flickers during loading.

Added a custom progress overlay, diagnosed the data as Z-up and rotated the assembly `-π/2`
about X to stand it upright, and latched the loader's visibility so it stops blinking
between load waves.

### Prompt 4 — Interaction UI

> Build the UI as a flat searchable list of all models, with per-model visibility and
> delete, plus group-level toggles including hiding the bases.

Produced the model panel (search + group pills + per-row eye/trash), added group
visibility to the store, and changed model hiding to toggle the mesh `visible` flag
instead of unmounting (to keep camera framing stable).

### Prompt 5 — Camera system

> Build the camera feature: the seven preset views with smooth transitions, an orientation
> gizmo, fit-to-view, and reset.

Produced the view-direction definitions and fit-distance math, a camera command store, an
in-Canvas camera rig, the toolbar, and wired drei's `CameraControls` + `GizmoViewcube`.

### Prompt 6 — Selection, base smoothing, responsiveness, faster transitions

> Smooth the faceted bases; add click-to-select with an outline, a synced active list row,
> and a selected-name strip on the toolbar; make the panel responsive as a mobile drawer;
> make the camera transitions faster but still snappy.

Diagnosed the faceting as non-indexed STL geometry and fixed it by welding vertices on the
bases; added a selection store, click handlers, and a drei outline; made the panel a
responsive drawer; lowered `smoothTime`.

### Prompt 7 — Drawer motion and mobile layout

> Add open/close transition to the mobile drawer; move the in-Canvas gizmo to top-right on
> mobile so it isn't overlapped by the toolbar; wrap the Fit/Reset actions onto a second
> row on mobile instead of scrolling; add tap-outside-to-close; make the drawer morph from
> a button into the full panel.

Iterated on the drawer animation across several rounds to reach a single container that
morphs from a button into the panel, added a `useIsMobile` hook to reposition the in-Canvas
gizmo, and reworked the toolbar layout for mobile.

### Prompt 8 — Loader total, GLTF support, and error handling

> The loader total is wrong (shows 17/17 in waves); add GLTF/GLB upload alongside STL; add
> an error modal for invalid file uploads.

Fixed the loader to use the store's model count as the true denominator; added format
detection and a GLTF render path alongside STL; added a store-driven error modal for
rejected uploads.

### Prompt 9 — Drag-and-drop file loading

> Add drag-and-drop file loading (bonus item) — dropping files anywhere on the window
> should load them.

Added a window-wide drop overlay that routes dropped files through the existing `addFiles`
path, so format filtering and the error modal apply to dropped files too. Used an
enter/leave depth counter to keep the overlay from flickering over nested elements.

## Which parts were AI-assisted

Effectively all of the component and store code was generated with AI assistance. My own
contribution was the direction and review: choosing the build order, architecture, and
folder structure; running each iteration in the browser; confirming behavior against the
brief; empirically verifying the coordinate convention; and making several changes
directly (below).

## Modifications and decisions made directly

- **Reorganized the folder structure** from the AI's initial suggestion to my own
  conventions: `src/stores` (not `src/store`), a flat `src/types.ts` (not `src/lib/types`),
  `src/helpers/` for the manifest and camera-view modules, and a `components/ui/` subfolder
  separating the DOM overlay components from the scene/3D components — updating imports to
  match throughout.
- **Extracted a shared `Outlines` component.** Noticing both selection outlines passed the
  same drei `Outlines` props, I factored them into one component with default styling and a
  props spread, and simplified the call sites to pass only the overrides.
- **Tuned the outline** thickness down to `1` after finding the initial value too heavy.
- **Confirmed the coordinate convention by testing** each orientation branch in the browser
  rather than assuming it.
- **Chose the UI structure** (flat searchable list + group pills; per-model + per-group +
  hide-bases visibility) and the **feature sequence**.
- **Committed the work as logical, feature-by-feature slices** using explicit path staging.
- **Styling** adjustments throughout were done directly.

## Challenges encountered and how AI helped

- **STL has no materials or scene graph.** AI flagged that STL segments need a material
  assigned and must _not_ be recentered, since the segments share a world-space transform
  and recentering would collapse the assembly.
- **Model was Z-up, not Y-up.** The initial render showed the biting surfaces facing the
  camera. AI diagnosed this from the screenshots as a Z-up dataset and fixed it by rotating
  the assembly upright, which also keeps orbiting roll-free.
- **Loading overlay flicker.** AI traced the blink to the browser's concurrent-connection
  limit causing the loader's `active` flag to dip between load waves, and fixed it by
  latching visibility with a short delay.
- **Loader total counted in waves (17/17, then 34/34…).** AI identified that the Three.js
  loading manager only knows about queued items, and switched the denominator to the store's
  known model count.
- **Camera refitting on toggle.** Auto-fit-on-change would lurch the camera when hiding a
  model. AI switched hiding to the mesh `visible` flag (stable bounds) and made fit-to-view
  an explicit action.
- **Faceted bases.** AI explained that STL is non-indexed, so `computeVertexNormals` alone
  yields flat shading; welding coincident vertices on the low-poly bases first makes normals
  average across shared vertices and the surface read smooth.
- **Selection outline silently disappeared after the GLTF refactor.** AI identified that
  drei's `Outlines` must be a child of a mesh (it reads the parent geometry), and it had been
  moved onto a group during the refactor; the fix returns it to the mesh for STL and injects
  it per-mesh for GLTF.
- **pnpm strict dependency linking.** AI avoided importing the transitive `camera-controls`
  package directly (which pnpm would reject) by using a small local type.
- **Fit framing across viewport shapes.** AI derived the fit distance from the visible
  bounding sphere using the narrower of the horizontal/vertical FOVs.
