# Dental Assembly 3D Viewer

A web-based 3D viewer built with **Next.js + TypeScript + Three.js** that loads and
displays a multi-part dental assembly (a full human mouth reconstructed from 58
individual STL segments), with predefined camera views, an orientation gizmo, click-to-
select interaction, and per-model controls.

Built for the MadeIndonesia Frontend Developer (React/Next.js + Three.js) technical test.

---

## Features

| Requirement                 | Implementation                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Multiple model loading      | Loads all 58 provided STL segments simultaneously into one scene; more models can be added at runtime via upload.              |
| Supported formats           | **STL** (the provided dataset) and **GLTF/GLB** (upload). A per-model format field selects the correct loader and render path. |
| Camera presets              | Seven predefined views — Front, Back, Left, Right, Top, Bottom, Isometric — with smooth animated transitions.                  |
| Gizmo / orientation control | drei `GizmoViewcube`; clicking a face reorients the camera. Repositions to top-right on mobile to avoid the toolbar.           |
| Scene interaction           | Orbit / pan / zoom, Fit-to-view (frames only visible models), and Reset camera.                                                |
| UI                          | Upload, searchable list of all models, per-model visibility toggle and delete, group toggles, and the camera toolbar.          |

**Extras beyond the brief:** click-to-select with an outline highlight synced to the list
and a selected-name strip; a responsive panel that morphs from a button into the full
list on mobile; and an error modal for invalid uploads.

**Bonus items covered:** drag-and-drop file loading, React Three Fiber + Drei, Zustand
state management, smooth camera animations, model visibility toggle, and delete.

---

## Tech Stack

- **Next.js (App Router) + React 19 + TypeScript**
- **Three.js** via **@react-three/fiber** and **@react-three/drei**
- **three-stdlib** for `STLLoader`, `GLTFLoader`, and `mergeVertices`
- **Zustand** for model, camera, and selection state
- **Tailwind CSS** for the UI overlay
- **lucide-react** for icons

---

## Getting Started

### Prerequisites

- Node.js 18.18+ (or 20+)
- pnpm

### Install

```bash
pnpm install
```

If recreating from scratch, the project was scaffolded and set up with:

```bash
pnpm create next-app@latest dental-viewer --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm
cd dental-viewer
pnpm add three @react-three/fiber @react-three/drei three-stdlib zustand lucide-react
```

> `@types/three` is intentionally **not** installed — modern `three` ships its own types,
> and the DefinitelyTyped package clashes with `three-stdlib`.

### Add the 3D assets

Place all provided `.stl` files into:

```
public/models/
```

They are served statically (e.g. `/models/11.stl`) and auto-loaded on first render. The
default manifest is generated from the FDI naming pattern, so as long as the filenames
match the provided set (`11.stl … 47.stl`, their `*_alveolar.stl` counterparts, plus
`upper_base.stl` and `lower_base.stl`) no code changes are needed.

### Run

```bash
pnpm dev
```

Open http://localhost:3000. The assembly loads automatically; a progress overlay counts
the files up to the true total while they fetch and parse.

### Production build

```bash
pnpm build && pnpm start
```

Loading is noticeably faster in a production build than in dev.

---

## Usage

- **Rotate / pan / zoom** — drag, right-drag, and scroll in the viewport.
- **Select a model** — click it in the scene or in the list. The selected model gets an
  outline, its list row highlights, and its name shows above the camera toolbar. Click
  empty space or the same model again to deselect.
- **Camera presets** — the toolbar animates to any of the seven views.
- **Fit** — frames the currently _visible_ models (hiding the bases tightens the fit onto
  the teeth).
- **Reset** — returns the camera to the initial front framing.
- **View cube** — click a face to reorient.
- **Model list** — search by tooth number, name, type (`tooth` / `alveolar` / `base`), or
  arch. Toggle visibility (eye) or delete (trash) per model.
- **Group toggles** — bulk show/hide Upper, Lower, Teeth, Bone, or Bases.
- **Upload** — add more `.stl`, `.glb`, or `.gltf` files at runtime, either via the upload
  button or by dragging files anywhere onto the window. Invalid files raise an error modal;
  valid ones in the same selection still load.
- **Mobile** — the panel collapses into a "Models" button that expands into the full list.

> **Upload note on GLTF:** self-contained `.glb` files always work. A `.gltf` that
> references external `.bin`/texture files by relative path may not resolve those through
> a blob URL — prefer `.glb` for uploads. The provided dental assets are STL, so defaults
> are unaffected.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── favicon.ico
│   └── page.tsx                # Renders the Viewer
├── components/                 # Scene / 3D components
│   ├── Viewer.tsx              # App shell; dynamically imports Scene (ssr: false)
│   ├── Scene.tsx               # Canvas, lights, model group, CameraControls, gizmo
│   ├── Model.tsx               # Format dispatcher → STL / GLTF render paths + selection
│   ├── Outlines.tsx            # Shared selection-outline component with default styling
│   ├── CameraRig.tsx           # Executes camera commands inside the Canvas
│   └── ui/                     # DOM overlay UI
│       ├── ModelPanel.tsx      # Morphing panel: search, group toggles, list, visibility, delete
│       ├── UploadButton.tsx    # File input → store
│       ├── DropZone.tsx        # Window-wide drag-and-drop overlay → store
│       ├── SceneLoader.tsx     # Progress overlay (true total from the store)
│       ├── CameraToolbar.tsx   # Seven presets + Fit + Reset + selected-name strip
│       └── ErrorModal.tsx      # Store-driven error dialog
├── helpers/
│   ├── dentalManifest.ts       # FDI parsing, default file list, model factory, format detection
│   └── cameraView.ts           # View directions, fit-distance math, visible bounds
├── hooks/
│   └── useIsMobile.ts          # matchMedia breakpoint watcher (for in-Canvas layout)
├── stores/
│   ├── useModelStore.ts        # Models: add / remove / toggle / group visibility / error
│   ├── useSelectionStore.ts    # Selected model id
│   └── useCameraStore.ts       # Camera command bus (view / fit / reset)
└── types.ts                    # ModelItem and enums
public/
└── models/                     # Provided .stl files (58 segments)
```

---

## Architecture Notes

**FDI notation is parsed, not treated as opaque filenames.** The dataset uses FDI dental
notation (first digit = quadrant, second = tooth position). `dentalManifest.ts` parses
each name into a friendly label, an arch (upper/lower), and a type (tooth/alveolar/base),
and generates the default file list from the pattern rather than hardcoding 58 strings.
That derived metadata powers the search filter, the group toggles, and the tooth-vs-bone
coloring.

**Segments are never recentered.** The STL segments share one world-space coordinate
system; centering each mesh at the origin would collapse the assembly. Each is rendered at
its native transform, and framing is computed over the whole group.

**The scan is Z-up.** The provided data is Z-up, so the whole assembly is rotated `-π/2`
about X to stand upright as Y-up in world space. This keeps orbiting roll-free and makes
the camera presets reduce to clean direction vectors. The anatomical front faces +Z — the
single coordinate convention the camera system is built on.

**Visibility toggles the mesh flag instead of unmounting.** Hiding a model flips
`visible` rather than returning `null`, so the scene's bounding box stays stable and
toggling doesn't refit the camera. Fit-to-view is an explicit action instead.

**Format-aware rendering.** `Model.tsx` dispatches on the model's `format`: STL returns a
bare `BufferGeometry` (so a material is assigned, and the low-poly bases get welded
vertices via `mergeVertices` for smooth shading), while GLTF returns a full scene graph
that is rendered as-is with its authored materials. Selection, visibility, list, search,
and camera framing all key off the shared `ModelItem`, so both formats participate
identically.

**Camera control is a command bus.** UI actions push a nonce-tagged command into
`useCameraStore`; `CameraRig` (inside the Canvas, with access to the controls and camera)
consumes it. The nonce lets the same view re-fire, and it keeps all camera math on the R3F
side while the UI stays a thin dispatcher.

**Fit distance accounts for aspect ratio.** Camera distance is derived from the visible
bounding sphere using the narrower of the horizontal/vertical FOVs, so the assembly fits
on both wide and tall viewports.

---

## Known Limitations

- All models load under a single `Suspense` boundary, so a single missing/corrupt file
  would fail the group. A per-model error boundary is a reasonable next step. (Invalid
  _file types_ on upload are handled gracefully via the error modal; this limitation is
  about files that pass the filter but fail to parse.)
- `.gltf` with external dependencies may not resolve through blob URLs on upload; `.glb`
  is the reliable path.
