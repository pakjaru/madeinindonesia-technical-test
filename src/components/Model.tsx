"use client";
import { useLoader, type ThreeEvent } from "@react-three/fiber";
import { STLLoader, mergeVertices } from "three-stdlib";
import { GLTFLoader } from "three-stdlib";
import { Outlines, Clone } from "@react-three/drei";
import { useMemo } from "react";
import type { ModelItem } from "@/types";
import { useSelectionStore } from "@/stores/useSelectionStore";

// Shared interaction wrapper: one place for visibility, click-to-select,
// hover cursor, and the selection outline — reused by both format paths.
function ModelShell({
  model,
  children,
}: {
  model: ModelItem;
  children: React.ReactNode;
}) {
  const selectedId = useSelectionStore((s) => s.selectedId);
  const toggle = useSelectionStore((s) => s.toggle);
  const isSelected = selectedId === model.id;

  return (
    <group
      visible={model.visible}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        toggle(model.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {children}
      {isSelected && (
        <Outlines
          thickness={1}
          color="#4ea1ff"
          screenspace
          transparent
          opacity={0.9}
        />
      )}
    </group>
  );
}

function StlModel({ model }: { model: ModelItem }) {
  const raw = useLoader(STLLoader, model.url);

  const geometry = useMemo(() => {
    if (model.type === "base") {
      const merged = mergeVertices(raw);
      merged.computeVertexNormals();
      return merged;
    }
    raw.computeVertexNormals();
    return raw;
  }, [raw, model.type]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={model.color}
        roughness={0.6}
        metalness={0.05}
      />
    </mesh>
  );
}

function GltfModel({ model }: { model: ModelItem }) {
  const gltf = useLoader(GLTFLoader, model.url);

  // GLTF ships its own scene graph with materials baked in, so we render it
  // as-is via Clone (which also lets the same file be instanced safely).
  // We deliberately do NOT override materials — unlike STL, GLTF authors
  // supply them, and clobbering would throw away the asset's intended look.
  return <Clone object={gltf.scene} />;
}

export function Model({ model }: { model: ModelItem }) {
  return (
    <ModelShell model={model}>
      {model.format === "gltf" ? (
        <GltfModel model={model} />
      ) : (
        <StlModel model={model} />
      )}
    </ModelShell>
  );
}
