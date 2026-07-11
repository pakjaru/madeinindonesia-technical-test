import { create } from "zustand";
import type { ModelItem } from "@/types";
import { DEFAULT_FILES, buildModel } from "@/helpers/dentalManifest";

interface ModelStore {
  models: ModelItem[];
  defaultsLoaded: boolean;
  error: string | null;
  loadDefaults: () => void;
  addFiles: (files: File[]) => void;
  removeModel: (id: string) => void;
  toggleVisible: (id: string) => void;
  setGroupVisibility: (
    match: (m: ModelItem) => boolean,
    visible: boolean,
  ) => void;
  showAll: () => void;
  clear: () => void;
  setError: (message: string | null) => void;
}

// Only blob: URLs from uploads need revoking; static /models paths don't.
const revokeIfBlob = (url: string) => {
  if (url.startsWith("blob:")) URL.revokeObjectURL(url);
};

export const useModelStore = create<ModelStore>((set, get) => ({
  models: [],
  defaultsLoaded: false,
  error: null,
  setError: (message) => set({ error: message }),

  loadDefaults: () => {
    // Guard against React 19 StrictMode running the mount effect twice.
    if (get().defaultsLoaded) return;
    const defaults = DEFAULT_FILES.map((f) => buildModel(f, `/models/${f}`));
    set({ models: [...defaults, ...get().models], defaultsLoaded: true });
  },

  addFiles: (files) => {
    const accepted = /\.(stl|glb|gltf)$/i;
    const valid: File[] = [];
    const rejected: string[] = [];

    files.forEach((f) =>
      accepted.test(f.name) ? valid.push(f) : rejected.push(f.name),
    );

    if (valid.length > 0) {
      const next = valid.map((f) => buildModel(f.name, URL.createObjectURL(f)));
      set({ models: [...get().models, ...next] });
    }

    if (rejected.length > 0) {
      const list = rejected.join(", ");
      set({
        error: `Unsupported file${rejected.length > 1 ? "s" : ""}: ${list}. Only .stl, .glb, and .gltf are accepted.`,
      });
    }
  },

  removeModel: (id) => {
    const target = get().models.find((m) => m.id === id);
    if (target) revokeIfBlob(target.url);
    set({ models: get().models.filter((m) => m.id !== id) });
  },

  toggleVisible: (id) =>
    set({
      models: get().models.map((m) =>
        m.id === id ? { ...m, visible: !m.visible } : m,
      ),
    }),

  clear: () => {
    get().models.forEach((m) => revokeIfBlob(m.url));
    set({ models: [], defaultsLoaded: false });
  },

  setGroupVisibility: (match, visible) =>
    set({
      models: get().models.map((m) => (match(m) ? { ...m, visible } : m)),
    }),

  showAll: () =>
    set({ models: get().models.map((m) => ({ ...m, visible: true })) }),
}));
