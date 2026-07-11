"use client";
import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";
import { useModelStore } from "@/stores/useModelStore";

export function SceneLoader() {
  const { active, loaded } = useProgress();
  // The loading manager's own `total` climbs in waves (browser connection
  // limit), so it reports 17/17, then 34/34, etc. Use the store's model count
  // as the true denominator instead — that's the real number of files.
  const total = useModelStore((s) => s.models.length);
  const [visible, setVisible] = useState(true);

  // Clamp: `loaded` counts every item the manager has ever finished this
  // session, which can briefly exceed the current model count after uploads.
  const done = Math.min(loaded, total);
  const progress = total > 0 ? (done / total) * 100 : 0;

  useEffect(() => {
    if (active) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
      return;
    }
    const t = setTimeout(() => setVisible(false), 400);
    return () => clearTimeout(t);
  }, [active]);

  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-neutral-900/85 backdrop-blur-sm">
      <div className="text-sm font-medium text-neutral-100">
        Loading dental assembly…
      </div>
      <div className="h-1.5 w-64 overflow-hidden rounded-full bg-neutral-700">
        <div
          className="h-full bg-neutral-100 transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-xs text-neutral-400">
        {total > 0
          ? `${done} / ${total} models · ${Math.round(progress)}%`
          : "Preparing…"}
      </div>
    </div>
  );
}
