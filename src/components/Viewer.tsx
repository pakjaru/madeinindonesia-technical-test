"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ModelPanel } from "./ModelPanel";
import { SceneLoader } from "./SceneLoader";
import { CameraToolbar } from "./CameraToolbar";
import { ErrorModal } from "./ErrorModal";
import { useModelStore } from "@/stores/useModelStore";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Viewer() {
  const loadDefaults = useModelStore((s) => s.loadDefaults);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadDefaults();
  }, [loadDefaults]);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <Scene />
      <SceneLoader />

      {/* Tap-outside-to-close backdrop, mobile-only, only while open. */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 z-10 bg-black/20 lg:hidden"
          aria-hidden="true"
        />
      )}

      <ModelPanel
        open={menuOpen}
        onOpen={() => setMenuOpen(true)}
        onClose={() => setMenuOpen(false)}
      />
      <CameraToolbar />
      <ErrorModal />
    </div>
  );
}
