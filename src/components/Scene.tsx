"use client";
import { Suspense, useRef } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { CameraControls, GizmoHelper, GizmoViewcube } from "@react-three/drei";

import { useIsMobile } from "@/hooks/useIsMobile";
import { useModelStore } from "@/stores/useModelStore";
import { useSelectionStore } from "@/stores/useSelectionStore";

import { Model } from "./Model";
import { CameraRig } from "./CameraRig";
const MODEL_ROTATION: [number, number, number] = [-Math.PI / 2, 0, 0];

export default function Scene() {
  const models = useModelStore((s) => s.models);
  const isMobile = useIsMobile();
  const groupRef = useRef<THREE.Group>(null);

  return (
    <Canvas
      camera={{ position: [0, 0, 200], near: 1, far: 10000, fov: 45 }}
      dpr={[1, 2]}
      // Clicking empty 3D space (a "missed" pointer) clears selection.
      // getState() avoids subscribing Scene to selection changes.
      onPointerMissed={() => useSelectionStore.getState().clear()}
    >
      <color attach="background" args={["#1a1a1d"]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[50, 80, 50]} intensity={1.2} />
      <directionalLight position={[-50, -30, -50]} intensity={0.4} />

      <Suspense fallback={null}>
        <group ref={groupRef} rotation={MODEL_ROTATION}>
          {models.map((m) => (
            <Model key={m.id} model={m} />
          ))}
        </group>
      </Suspense>

      {/* smoothTime lowered 0.4 → 0.25 for faster, snappier transitions */}
      <CameraControls makeDefault smoothTime={0.25} />
      <CameraRig groupRef={groupRef} />

      {/* On mobile the bottom-center toolbar overlaps bottom-right, so the
          gizmo moves to top-right. margin is [x, y] px from the aligned corner. */}
      <GizmoHelper
        alignment={isMobile ? "top-right" : "bottom-right"}
        margin={isMobile ? [48, 48] : [72, 72]}
      >
        <GizmoViewcube />
      </GizmoHelper>
    </Canvas>
  );
}
