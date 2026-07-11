"use client";
import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCameraStore } from "@/stores/useCameraStore";
import {
  VIEW_DIRECTIONS,
  fitDistance,
  getVisibleBounds,
} from "@/helpers/cameraView";

// Minimal shape of the camera-controls instance we use — avoids importing
// the `camera-controls` package directly (pnpm transitive-dep friendly).
type CamCtrls = {
  setLookAt: (
    px: number,
    py: number,
    pz: number,
    tx: number,
    ty: number,
    tz: number,
    t?: boolean,
  ) => Promise<void>;
  fitToSphere: (sphere: THREE.Sphere, t?: boolean) => Promise<void>;
  reset: (t?: boolean) => Promise<void>;
  saveState: () => void;
};

export function CameraRig({
  groupRef,
}: {
  groupRef: React.RefObject<THREE.Group | null>;
}) {
  const controls = useThree((s) => s.controls) as unknown as CamCtrls | null;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const command = useCameraStore((s) => s.command);
  const inited = useRef(false);

  const goToView = (dir: THREE.Vector3, transition: boolean) => {
    if (!controls || !groupRef.current) return false;
    const box = getVisibleBounds(groupRef.current);
    if (!box) return false;
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const dist = fitDistance(
      sphere.radius,
      camera.fov,
      size.width / size.height,
    );
    const pos = sphere.center.clone().add(dir.clone().multiplyScalar(dist));
    controls.setLookAt(
      pos.x,
      pos.y,
      pos.z,
      sphere.center.x,
      sphere.center.y,
      sphere.center.z,
      transition,
    );
    return true;
  };

  const fit = (transition: boolean) => {
    if (!controls || !groupRef.current) return false;
    const box = getVisibleBounds(groupRef.current);
    if (!box) return false;
    // fitToSphere keeps the current angle and only dollies to frame.
    controls.fitToSphere(box.getBoundingSphere(new THREE.Sphere()), transition);
    return true;
  };

  // Poll each frame until STL geometry has loaded and the group has real
  // bounds, then set the initial front framing and save it as reset state.
  useFrame(() => {
    if (inited.current || !controls) return;
    if (goToView(VIEW_DIRECTIONS.front, false)) {
      controls.saveState(); // controls.reset() returns here
      inited.current = true;
    }
  });

  useEffect(() => {
    if (!command || !controls || !inited.current) return;
    if (command.type === "view") goToView(VIEW_DIRECTIONS[command.view], true);
    else if (command.type === "fit") fit(true);
    else if (command.type === "reset") controls.reset(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command]);

  return null;
}
