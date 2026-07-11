"use client";
import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useModelStore } from "@/stores/useModelStore";

export function ErrorModal() {
  const error = useModelStore((s) => s.error);
  const setError = useModelStore((s) => s.setError);
  const close = () => setError(null);

  // Esc-to-close, wired only while the modal is open.
  useEffect(() => {
    if (!error) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  if (!error) return null;

  return (
    // Backdrop. Clicking it closes; z-40 sits above the loader (z-30) so an
    // error is never hidden behind anything.
    <div
      onClick={close}
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="error-title"
    >
      {/* Dialog. stopPropagation so clicks inside don't bubble to the backdrop
          and close it. */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl border border-neutral-700 bg-neutral-900 p-5 text-neutral-100 shadow-2xl"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <h2 id="error-title" className="text-sm font-semibold">
              Upload error
            </h2>
          </div>
          <button
            onClick={close}
            className="rounded p-1 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-neutral-300">{error}</p>

        <div className="mt-5 flex justify-end">
          <button
            onClick={close}
            className="rounded-lg bg-neutral-100 px-4 py-1.5 text-sm font-medium text-neutral-900 hover:bg-white"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
