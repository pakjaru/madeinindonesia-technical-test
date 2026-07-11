export type ModelType = "tooth" | "alveolar" | "base" | "other";
export type Arch = "upper" | "lower" | "none";
export type ModelFormat = "stl" | "gltf";

export interface ModelItem {
  id: string;
  name: string;
  label: string;
  url: string;
  visible: boolean;
  color: string;
  type: ModelType;
  arch: Arch;
  format: ModelFormat; // NEW — drives which loader/render path to use
}
