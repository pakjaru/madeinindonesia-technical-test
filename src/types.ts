export type ModelType = "tooth" | "alveolar" | "base" | "other";
export type Arch = "upper" | "lower" | "none";

export interface ModelItem {
  id: string;
  name: string; // original filename, e.g. "11_alveolar.stl"
  label: string; // friendly, e.g. "Tooth 11 · bone"
  url: string; // "/models/..." for defaults, blob: for uploads
  visible: boolean;
  color: string;
  type: ModelType;
  arch: Arch;
}
