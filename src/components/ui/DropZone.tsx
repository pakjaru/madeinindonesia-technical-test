"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import { UploadCloud } from "lucide-react";
import { useModelStore } from "@/stores/useModelStore";

export function DropZone() {
  const addFiles = useModelStore((s) => s.addFiles);
  const [dragging, setDragging] = useState(false);

  // Drag events fire on every child element, so we count enter/leave depth to
  // know when the cursor has truly left the window. This counter never drives
  // rendering — only `dragging` does — so it lives in a ref, not state, to
  // avoid needless re-renders on every dragenter/dragleave.
  const depth = useRef(0);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      depth.current = 0;
      setDragging(false);
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) addFiles(Array.from(files));
    },
    [addFiles],
  );

  useEffect(() => {
    const onDragEnter = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer?.types.includes("Files")) {
        depth.current += 1;
        setDragging(true);
      }
    };
    const onDragOver = (e: DragEvent) => e.preventDefault();
    const onDragLeave = (e: DragEvent) => {
      e.preventDefault();
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setDragging(false);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [onDrop]);

  if (!dragging) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-sky-500/10 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-sky-400 bg-neutral-900/80 px-10 py-8 text-neutral-100">
        <UploadCloud className="h-10 w-10 text-sky-400" />
        <div className="text-sm font-medium">
          Drop STL, GLB, or GLTF files to load
        </div>
      </div>
    </div>
  );
}
