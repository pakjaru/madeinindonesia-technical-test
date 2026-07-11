"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Trash2, Search, X, Menu } from "lucide-react";
import { useModelStore } from "@/stores/useModelStore";
import { useSelectionStore } from "@/stores/useSelectionStore";
import { UploadButton } from "./UploadButton";
import type { ModelItem } from "@/types";

const GROUPS: {
  key: string;
  label: string;
  match: (m: ModelItem) => boolean;
}[] = [
  { key: "upper", label: "Upper", match: (m) => m.arch === "upper" },
  { key: "lower", label: "Lower", match: (m) => m.arch === "lower" },
  { key: "teeth", label: "Teeth", match: (m) => m.type === "tooth" },
  { key: "bone", label: "Bone", match: (m) => m.type === "alveolar" },
  { key: "bases", label: "Bases", match: (m) => m.type === "base" },
];

export function ModelPanel({
  open,
  onOpen,
  onClose,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const models = useModelStore((s) => s.models);
  const toggleVisible = useModelStore((s) => s.toggleVisible);
  const removeModel = useModelStore((s) => s.removeModel);
  const setGroupVisibility = useModelStore((s) => s.setGroupVisibility);
  const showAll = useModelStore((s) => s.showAll);

  const selectedId = useSelectionStore((s) => s.selectedId);
  const toggleSelect = useSelectionStore((s) => s.toggle);

  const [query, setQuery] = useState("");
  const rowRefs = useRef(new Map<string, HTMLDivElement>());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return models;
    return models.filter((m) =>
      [m.name, m.label, m.type, m.arch].some((f) =>
        f.toLowerCase().includes(q),
      ),
    );
  }, [models, query]);

  const anyHidden = models.some((m) => !m.visible);

  useEffect(() => {
    if (selectedId) {
      rowRefs.current
        .get(selectedId)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedId]);

  return (
    // THE single morphing container. Collapsed (mobile) it's button-sized
    // (w-36, short max-h) and shows the trigger. Open it animates to full
    // width + height, revealing the panel. Desktop (lg:) is always full.
    // overflow-hidden clips the fixed-width inner content as the box grows.
    <div
      className={`absolute left-4 top-4 z-20 overflow-hidden rounded-xl bg-black/70 backdrop-blur transition-all duration-300 ease-out max-w-[calc(100vw-2rem)] lg:w-72 lg:max-h-[calc(100vh-2rem)] ${
        open ? "w-72 max-h-[calc(100vh-2rem)]" : "w-24 max-h-14"
      }`}
    >
      {/* COLLAPSED CONTENT — the "button". Shown only when closed on mobile;
          display-toggled (not faded) so it's the same box, just different
          content. lg:hidden because desktop is always expanded. */}
      <button
        onClick={onOpen}
        className={`${open ? "hidden" : "flex"} w-full items-center gap-2 px-3 py-2 text-sm font-medium text-neutral-100 lg:hidden`}
        aria-label="Open menu"
      >
        <Menu className="h-4 w-4 shrink-0" /> Models
      </button>

      {/* EXPANDED CONTENT — the panel. Fixed w-72 so it doesn't reflow while
          the outer box animates its width; the box just clips/reveals it. */}
      <div
        className={`${open ? "flex" : "hidden"} max-h-[calc(100vh-2rem)] w-72 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3 text-neutral-200 lg:flex`}
      >
        <div className="flex items-center justify-between">
          <UploadButton />
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-400">
              {models.length} models
            </span>
            <button
              onClick={onClose}
              className="rounded p-1 text-neutral-400 hover:bg-neutral-700 hover:text-neutral-100 lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search e.g. 11, alveolar, upper…"
            className="w-full rounded-md bg-neutral-800 py-1.5 pl-8 pr-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GROUPS.map(({ key, label, match }) => {
            const members = models.filter(match);
            if (members.length === 0) return null;
            const anyVisible = members.some((m) => m.visible);
            return (
              <button
                key={key}
                onClick={() => setGroupVisibility(match, !anyVisible)}
                className={`rounded-full px-2.5 py-0.5 text-xs transition ${
                  anyVisible
                    ? "bg-neutral-100 text-neutral-900"
                    : "border border-neutral-600 text-neutral-400 hover:border-neutral-400"
                }`}
                title={`${anyVisible ? "Hide" : "Show"} ${label.toLowerCase()} (${members.length})`}
              >
                {label}
              </button>
            );
          })}
          {anyHidden && (
            <button
              onClick={showAll}
              className="rounded-full px-2.5 py-0.5 text-xs text-neutral-400 underline-offset-2 hover:text-neutral-200 hover:underline"
            >
              Show all
            </button>
          )}
        </div>

        <div className="-mr-1 flex-1 space-y-0.5 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <p className="px-1 py-4 text-center text-xs text-neutral-500">
              {models.length === 0
                ? "Upload STL files to begin."
                : `No matches for “${query}”.`}
            </p>
          ) : (
            filtered.map((m) => {
              const isSelected = selectedId === m.id;
              return (
                <div
                  key={m.id}
                  ref={(el) => {
                    if (el) rowRefs.current.set(m.id, el);
                    else rowRefs.current.delete(m.id);
                  }}
                  onClick={() => toggleSelect(m.id)}
                  className={`group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 ${
                    isSelected
                      ? "bg-sky-500/20 ring-1 ring-sky-400/60"
                      : "hover:bg-neutral-800"
                  } ${m.visible ? "" : "opacity-50"}`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/40"
                    style={{ backgroundColor: m.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-neutral-100">
                      {m.label}
                    </div>
                    <div className="truncate text-[10px] text-neutral-500">
                      {m.name}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVisible(m.id);
                    }}
                    className="shrink-0 rounded p-1 text-neutral-400 hover:bg-neutral-700 hover:text-neutral-100"
                    title={m.visible ? "Hide" : "Show"}
                  >
                    {m.visible ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeModel(m.id);
                    }}
                    className="shrink-0 rounded p-1 text-neutral-400 hover:bg-neutral-700 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
