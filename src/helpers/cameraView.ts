import * as THREE from "three";

export type ViewPreset =
  | "front"
  | "back"
  | "left"
  | "right"
  | "top"
  | "bottom"
  | "iso";

// Unit directions from model center → camera, world space.
// Convention locked earlier: model is Y-up after the -π/2 X rotation,
// and the anatomical front faces +Z.
export const VIEW_DIRECTIONS: Record<ViewPreset, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0, 1),
  back: new THREE.Vector3(0, 0, -1),
  right: new THREE.Vector3(1, 0, 0),
  left: new THREE.Vector3(-1, 0, 0),
  top: new THREE.Vector3(0, 1, 0),
  bottom: new THREE.Vector3(0, -1, 0),
  iso: new THREE.Vector3(1, 0.9, 1).normalize(),
};

export const VIEW_LABELS: Record<ViewPreset, string> = {
  front: "Front",
  back: "Back",
  left: "Left",
  right: "Right",
  top: "Top",
  bottom: "Bottom",
  iso: "Isometric",
};

// Distance so a sphere of `radius` fits a perspective camera, accounting
// for aspect (the narrower of the two FOVs is the binding constraint).
export function fitDistance(
  radius: number,
  fovDeg: number,
  aspect: number,
  margin = 1.15,
): number {
  const vFov = (fovDeg * Math.PI) / 180;
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  return (
    Math.max(radius / Math.sin(vFov / 2), radius / Math.sin(hFov / 2)) * margin
  );
}

// World-space AABB over VISIBLE meshes only, so framing respects what's
// shown (e.g. hiding the bases tightens the fit onto the teeth).
export function getVisibleBounds(root: THREE.Object3D): THREE.Box3 | null {
  const box = new THREE.Box3();
  let has = false;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible || !mesh.geometry) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    mesh.updateWorldMatrix(true, false);
    box.union(
      mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld),
    );
    has = true;
  });
  return has ? box : null;
}
