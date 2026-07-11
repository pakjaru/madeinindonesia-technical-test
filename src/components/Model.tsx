"use client";
import { useLoader, type ThreeEvent } from "@react-three/fiber";
import { STLLoader, mergeVertices } from "three-stdlib";
import { Outlines } from "@react-three/drei";
import { useMemo } from "react";
import type { ModelItem } from "@/types";
import { useSelectionStore } from "@/stores/useSelectionStore";

export function Model({ model }: { model: ModelItem }) {
  const raw = useLoader(STLLoader, model.url);
  const selectedId = useSelectionStore((s) => s.selectedId);
  const toggle = useSelectionStore((s) => s.toggle);
  const isSelected = selectedId === model.id;

  const geometry = useMemo(() => {
    // STL is non-indexed — every triangle carries its own vertex copies, so
    // computeVertexNormals alone yields flat (per-face) shading. On the dense
    // tooth/gum scans the facets are sub-pixel and read as smooth; the low-poly
    // bases show obvious faceting. For those, weld coincident vertices first so
    // normals can average across shared vertices and the surface reads smooth.
    if (model.type === "base") {
      const merged = mergeVertices(raw);
      merged.computeVertexNormals();
      return merged;
    }
    raw.computeVertexNormals();
    return raw;
  }, [raw, model.type]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation(); // pick only the front-most mesh under the cursor
    toggle(model.id);
  };

  return (
    <mesh
      geometry={geometry}
      visible={model.visible}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <meshStandardMaterial
        color={model.color}
        roughness={0.6}
        metalness={0.05}
      />
      {isSelected && (
        // drei Outlines = inverted-hull outline as a child mesh (no
        // postprocessing/EffectComposer needed). screenspace keeps the
        // outline a constant thickness regardless of zoom.
        <Outlines thickness={1} color="#ffffff" screenspace transparent />
      )}
    </mesh>
  );
}
