import { create } from "zustand";

interface SelectionStore {
  selectedId: string | null;
  select: (id: string) => void;
  toggle: (id: string) => void;
  clear: () => void;
}

export const useSelectionStore = create<SelectionStore>((set, get) => ({
  selectedId: null,
  select: (id) => set({ selectedId: id }),
  toggle: (id) => set({ selectedId: get().selectedId === id ? null : id }),
  clear: () => set({ selectedId: null }),
}));
