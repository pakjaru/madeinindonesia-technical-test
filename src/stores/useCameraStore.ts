import { create } from "zustand";
import type { ViewPreset } from "@/helpers/cameraView";

// Commands carry a nonce so clicking the same view twice still re-fires.
type Command =
  | { type: "view"; view: ViewPreset; nonce: number }
  | { type: "fit"; nonce: number }
  | { type: "reset"; nonce: number };

interface CameraStore {
  command: Command | null;
  currentView: ViewPreset | null;
  setView: (view: ViewPreset) => void;
  fitToView: () => void;
  reset: () => void;
}

let nonce = 0;

export const useCameraStore = create<CameraStore>((set) => ({
  command: null,
  currentView: "front",
  setView: (view) =>
    set({ command: { type: "view", view, nonce: ++nonce }, currentView: view }),
  fitToView: () => set({ command: { type: "fit", nonce: ++nonce } }),
  reset: () =>
    set({ command: { type: "reset", nonce: ++nonce }, currentView: "front" }),
}));
