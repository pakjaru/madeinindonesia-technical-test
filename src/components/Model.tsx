"use client";
import { useLoader, type ThreeEvent } from "@react-three/fiber";
import { STLLoader, mergeVertices, GLTFLoader } from "three-stdlib";
import { Clone } from "@react-three/drei";
import { useMemo } from "react";
import type { ModelItem } from "@/types";
import { useSelectionStore } from "@/stores/useSelectionStore";
import { ModelOutlines } from "./Outlines";

// Interaction wrapper: visibility, click-to-select, hover cursor. No outline
// here — Outlines needs a mesh parent (it reads the parent's geometry to build
// the hull), and a group has none. Each format path adds its own outline.
function ModelShell({
  model,
  children,
}: {
  model: ModelItem;
  children: React.ReactNode;
}) {
  const toggle = useSelectionStore((s) => s.toggle);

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
    </group>
  );
}

function StlModel({ model }: { model: ModelItem }) {
  const raw = useLoader(STLLoader, model.url);
  const isSelected = useSelectionStore((s) => s.selectedId === model.id);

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
      {/* Outlines lives INSIDE the mesh so it can read `geometry` above. */}
      {isSelected && <ModelOutlines />}
    </mesh>
  );
}

function GltfModel({ model }: { model: ModelItem }) {
  const gltf = useLoader(GLTFLoader, model.url);
  const isSelected = useSelectionStore((s) => s.selectedId === model.id);

  // A GLTF is a scene graph of many meshes, so there's no single mesh to hang
  // one Outlines on. When selected, inject an Outlines into every mesh via
  // Clone's inject prop — drei clones each child and adds the outline where
  // geometry exists.
  return (
    <Clone
      object={gltf.scene}
      inject={isSelected ? <ModelOutlines /> : undefined}
    />
  );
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
