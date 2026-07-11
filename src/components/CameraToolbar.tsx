"use client";
import { Maximize2, RotateCcw, X } from "lucide-react";
import { useCameraStore } from "@/stores/useCameraStore";
import { useSelectionStore } from "@/stores/useSelectionStore";
import { useModelStore } from "@/stores/useModelStore";
import { VIEW_LABELS, type ViewPreset } from "@/helpers/cameraView";

const ORDER: ViewPreset[] = [
  "front",
  "back",
  "left",
  "right",
  "top",
  "bottom",
  "iso",
];

export function CameraToolbar() {
  const setView = useCameraStore((s) => s.setView);
  const fitToView = useCameraStore((s) => s.fitToView);
  const reset = useCameraStore((s) => s.reset);
  const currentView = useCameraStore((s) => s.currentView);

  const selectedId = useSelectionStore((s) => s.selectedId);
  const clear = useSelectionStore((s) => s.clear);
  // Derive the selected model from the model store; if it was deleted, find
  // returns undefined and the strip simply hides — no stale-state cleanup needed.
  const selected = useModelStore((s) =>
    s.models.find((m) => m.id === selectedId),
  );

  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col overflow-hidden rounded-xl bg-black/70 text-neutral-200 backdrop-blur">
      {selected && (
        <div className="flex items-center justify-between gap-3 border-b border-neutral-700 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/40"
              style={{ backgroundColor: selected.color }}
            />
            <span className="truncate text-xs font-medium text-neutral-100">
              {selected.label}
            </span>
            <span className="truncate text-[10px] text-neutral-500">
              {selected.name}
            </span>
          </div>
          <button
            onClick={clear}
            className="shrink-0 rounded p-0.5 text-neutral-400 hover:bg-neutral-700 hover:text-neutral-100"
            aria-label="Clear selection"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Mobile: presets and actions stack in two rows. Desktop: one row.
          No horizontal scroll — presets wrap onto multiple lines instead. */}
      <div className="flex max-w-[calc(100vw-2rem)] flex-col gap-1.5 p-1.5 lg:flex-row lg:items-center lg:gap-1">
        {/* Direction presets */}
        <div className="flex flex-wrap justify-center gap-1 lg:flex-nowrap">
          {ORDER.map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                currentView === v
                  ? "bg-neutral-100 text-neutral-900"
                  : "hover:bg-neutral-700"
              }`}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>

        {/* Divider: full-width horizontal when stacked, short vertical when inline */}
        <div className="h-px w-full bg-neutral-700 lg:mx-1 lg:h-5 lg:w-px" />

        {/* Actions */}
        <div className="flex justify-center gap-1">
          <button
            onClick={fitToView}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs hover:bg-neutral-700"
          >
            <Maximize2 className="h-3.5 w-3.5" /> Fit
          </button>
          <button
            onClick={reset}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs hover:bg-neutral-700"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
